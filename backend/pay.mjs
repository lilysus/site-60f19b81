// Payments. The checkout, the return trip, the billing portal and the webhook
// run on the owner's payment platform, named by PAYMENT_PROVIDER; with no
// provider configured every entry answers as "not connected yet" instead of
// pretending to sell. Purchase and refund events are written only here.
const PLANS = ["pro", "pro-annual"];

const TIERS = {
  pro: { amount: 399, interval: "month", label: "完整版（按月）" },
  "pro-annual": { amount: 3990, interval: "year", label: "完整版（按年）" },
};

// The pricing contract's limits, tier by tier, so /api/pay/plan states the
// same numbers the pricing page prints.
const FREE_LIMITS = {
  medications: 6,
  devices: 1,
  caregivers: 0,
  care_profiles: 1,
  history_days: 7, // the free history the tool really shows and prints (matches the pricing page's 最近 7 天)
  cloud_push_per_month: 0,
  pdf_reports_per_month: 0,
};

const PAID_LIMITS = {
  medications: 40,
  devices: 8,
  caregivers: 4,
  care_profiles: 3,
  history_months: 36,
  cloud_push_per_month: 600,
  pdf_reports_per_month: 30,
};

function limitsFor(env) {
  if (!env.PLAN_LIMITS) return { free: FREE_LIMITS, pro: PAID_LIMITS, "pro-annual": PAID_LIMITS };
  try {
    const parsed = JSON.parse(env.PLAN_LIMITS);
    return { free: parsed.free || FREE_LIMITS, pro: parsed.pro || PAID_LIMITS, "pro-annual": parsed["pro-annual"] || PAID_LIMITS };
  } catch {
    return { free: FREE_LIMITS, pro: PAID_LIMITS, "pro-annual": PAID_LIMITS };
  }
}

const providerBase = (env) => (env.PAYMENT_API_BASE || "").replace(/\/+$/, "");
const providerReady = (env) => Boolean(providerBase(env) && env.PAYMENT_API_KEY);

async function tierOf(env, accountId) {
  if (!accountId) return "free";
  const row = await env.DB.prepare(
    "SELECT tier FROM orders WHERE account_id = ? AND status IN ('active','trialing','past_due') ORDER BY created_at DESC LIMIT 1",
  )
    .bind(accountId)
    .first();
  return row ? row.tier : "free";
}

export async function handlePay(request, env, url, ctx) {
  const { currentAccount, sitePage } = ctx;
  const { pathname } = url;
  const method = request.method.toUpperCase();
  const wantsHtml = (request.headers.get("Accept") || "").includes("text/html");
  const limits = limitsFor(env);

  const notConnectedPage = () =>
    sitePage(
      "支付通道还没接上",
      `<p>这个站点还没接上收款通道，所以现在点购买不会扣钱，页面上的价格也还收不了款。</p>
       <p>排药、提醒、导出日历和打印摘要都不需要付款，随时能用。</p>
       <p>想第一时间开通完整版，在<a href="/contact/">联系我们</a>留一句，开通后我们回信给你。</p>`,
      200,
    );

  if (pathname === "/api/pay/plan") {
    const account = await currentAccount(request, env);
    let tier = "free";
    let used = { doses: 0, reports: 0 };
    if (account) {
      tier = await tierOf(env, account.id);
      const monthStart = new Date();
      monthStart.setUTCDate(1);
      monthStart.setUTCHours(0, 0, 0, 0);
      const doses = await env.DB.prepare("SELECT COUNT(*) AS n FROM dose_logs WHERE account_id = ? AND taken_at >= ?")
        .bind(account.id, monthStart.toISOString())
        .first();
      used = { doses: doses ? doses.n : 0, reports: 0 };
    }
    const active = limits[tier] || limits.free;
    return ctx.json({
      paid: tier !== "free",
      plan: tier,
      limits: {
        ...active,
        used_doses_per_month: used.doses,
        used_reports_per_month: used.reports,
      },
      plans: PLANS.map((plan) => ({ plan, limits: limits[plan] })),
      offers: [],
    });
  }

  if (pathname === "/api/pay/checkout") {
    const plan = url.searchParams.get("plan") || "";
    if (!PLANS.includes(plan)) return ctx.json({ ok: false, error: "invalid_plan" }, 400);
    if (!providerReady(env)) return wantsHtml ? notConnectedPage() : ctx.json({ ok: false, error: "payments_not_connected" }, 503);
    const account = await currentAccount(request, env);
    if (!account) {
      const next = `/api/pay/checkout?plan=${encodeURIComponent(plan)}`;
      if (wantsHtml) {
        return new Response(null, {
          status: 302,
          headers: { Location: `/api/auth/google/start?next=${encodeURIComponent(next)}` },
        });
      }
      return ctx.json({ ok: false, error: "not_signed_in" }, 401);
    }
    const tier = TIERS[plan];
    const body = new URLSearchParams({
      mode: "subscription",
      customer_email: account.email,
      client_reference_id: account.id,
      "line_items[0][quantity]": "1",
      "line_items[0][price_data][currency]": "usd",
      "line_items[0][price_data][unit_amount]": String(tier.amount),
      "line_items[0][price_data][recurring][interval]": tier.interval,
      "line_items[0][price_data][product_data][name]": `吃药提醒 ${tier.label}`,
      "metadata[shipsite_project_id]": String(env.SHIPSITE_PROJECT_ID || ""),
      "metadata[shipsite_tier_id]": plan,
      "subscription_data[metadata][shipsite_tier_id]": plan,
      "subscription_data[metadata][account_id]": account.id,
      success_url: `${url.origin}/api/pay/return?status=success&plan=${encodeURIComponent(plan)}&landing=${encodeURIComponent("/pricing/")}`,
      cancel_url: `${url.origin}/pricing/`,
    });
    const response = await fetch(`${providerBase(env)}/v1/checkout/sessions`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${env.PAYMENT_API_KEY}`,
        "content-type": "application/x-www-form-urlencoded",
      },
      body,
    });
    if (!response.ok) return ctx.json({ ok: false, error: "provider_error" }, 502);
    const session = await response.json();
    if (session.url) return new Response(null, { status: 302, headers: { Location: session.url } });
    return ctx.json({ ok: false, error: "provider_error" }, 502);
  }

  if (pathname === "/api/pay/return") {
    const landing = url.searchParams.get("landing") || "/pricing/";
    const safe = landing.startsWith("/") && !landing.startsWith("//") ? landing : "/pricing/";
    const status = url.searchParams.get("status") === "success" ? "paid=1" : "paid=0";
    return new Response(null, { status: 302, headers: { Location: `${safe}?${status}` } });
  }

  if (pathname === "/api/pay/portal") {
    if (!providerReady(env)) return wantsHtml ? notConnectedPage() : ctx.json({ ok: false, error: "payments_not_connected" }, 503);
    const account = await currentAccount(request, env);
    if (!account) {
      if (wantsHtml) return new Response(null, { status: 302, headers: { Location: "/api/auth/google/start?next=%2Fpricing%2F" } });
      return ctx.json({ ok: false, error: "not_signed_in" }, 401);
    }
    const order = await env.DB.prepare(
      "SELECT provider_customer_id FROM orders WHERE account_id = ? AND provider_customer_id IS NOT NULL ORDER BY created_at DESC LIMIT 1",
    )
      .bind(account.id)
      .first();
    if (!order) return ctx.json({ ok: false, error: "no_subscription" }, 404);
    const body = new URLSearchParams({
      customer: order.provider_customer_id,
      return_url: `${url.origin}/pricing/`,
    });
    const response = await fetch(`${providerBase(env)}/v1/billing_portal/sessions`, {
      method: "POST",
      headers: { Authorization: `Bearer ${env.PAYMENT_API_KEY}`, "content-type": "application/x-www-form-urlencoded" },
      body,
    });
    if (!response.ok) return ctx.json({ ok: false, error: "provider_error" }, 502);
    const session = await response.json();
    if (session.url) return new Response(null, { status: 302, headers: { Location: session.url } });
    return ctx.json({ ok: false, error: "provider_error" }, 502);
  }

  if (pathname === "/api/pay/webhook") {
    if (method !== "POST") return ctx.json({ ok: false, error: "method_not_allowed" }, 405);
    if (!providerReady(env) || !env.PAYMENT_WEBHOOK_SECRET) {
      return ctx.json({ ok: false, error: "payments_not_connected" }, 503);
    }
    const raw = await request.text();
    const signature = request.headers.get("stripe-signature") || "";
    const verified = await verifyStripeSignature(raw, signature, env.PAYMENT_WEBHOOK_SECRET);
    if (!verified) return ctx.json({ ok: false, error: "invalid_signature" }, 400);
    let event = {};
    try {
      event = JSON.parse(raw);
    } catch {
      return ctx.json({ ok: false, error: "invalid_body" }, 400);
    }
    const type = String(event.type || "");
    const object = (event.data && event.data.object) || {};
    const now = new Date().toISOString();
    if (type === "checkout.session.completed" || type === "invoice.paid") {
      const accountId = (object.metadata && object.metadata.account_id) || object.client_reference_id || "";
      const tier = (object.metadata && object.metadata.shipsite_tier_id) || "pro";
      const amount = typeof object.amount_total === "number" ? object.amount_total / 100 : typeof object.amount_paid === "number" ? object.amount_paid / 100 : TIERS[tier] ? TIERS[tier].amount / 100 : 0;
      if (accountId) {
        await env.DB.prepare(
          `INSERT INTO orders (id, account_id, provider_customer_id, provider_order_id, tier, amount_usd, status, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, 'active', ?, ?)
           ON CONFLICT(provider_order_id) DO UPDATE SET status = 'active', updated_at = excluded.updated_at`,
        )
          .bind(
            `ord_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`,
            accountId,
            String(object.customer || ""),
            String(object.id || event.id || ""),
            tier,
            amount,
            now,
            now,
          )
          .run();
        await writeEvent(env, "purchase", { plan: tier, amount_usd: amount, offer: "" });
      }
    } else if (type === "customer.subscription.deleted") {
      await env.DB.prepare("UPDATE orders SET status = 'canceled', updated_at = ? WHERE provider_customer_id = ?")
        .bind(now, String(object.customer || ""))
        .run();
    } else if (type === "charge.refunded") {
      const refundId = String(object.id || event.id || "");
      await env.DB.prepare("UPDATE orders SET status = 'refunded', updated_at = ? WHERE provider_order_id = ?")
        .bind(now, refundId)
        .run();
      const amount = typeof object.amount_refunded === "number" ? object.amount_refunded / 100 : 0;
      const tier = (object.metadata && object.metadata.shipsite_tier_id) || "pro";
      await writeEvent(env, "refund", { plan: tier, amount_usd: -Math.abs(amount) });
    }
    return ctx.json({ ok: true, received: true });
  }

  return ctx.json({ ok: false, error: "not_found" }, 404);
}

async function writeEvent(env, name, props) {
  await env.DB.prepare("INSERT INTO shipsite_events (id, name, props, visit, occurred_at) VALUES (?, ?, ?, ?, ?)")
    .bind(`evs_${crypto.randomUUID().replace(/-/g, "").slice(0, 16)}`, name, JSON.stringify(props), "server", new Date().toISOString())
    .run();
}

async function verifyStripeSignature(raw, header, secret) {
  const parts = header.split(",").map((piece) => piece.trim());
  const timestamp = parts.find((piece) => piece.startsWith("t="));
  const signature = parts.find((piece) => piece.startsWith("v1="));
  if (!timestamp || !signature) return false;
  const key = await crypto.subtle.importKey(
    "raw",
    new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  const mac = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(`${timestamp.slice(2)}.${raw}`));
  const expected = Array.from(new Uint8Array(mac))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");
  const given = signature.slice(3);
  if (given.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < given.length; i += 1) diff |= given.charCodeAt(i) ^ expected.charCodeAt(i);
  return diff === 0;
}
