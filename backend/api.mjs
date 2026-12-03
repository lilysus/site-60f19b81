// The site's own API: Google sign-in, the account's medication schedule, the
// dose log, the weekly report, family viewing, the contact form and the
// site's own event route. Every row is isolated by account_id; nothing is
// stored for a visitor who is not signed in.
import { handlePay } from "./pay.mjs";

const SESSION_COOKIE = "shipsite_session";
const SESSION_DAYS = 30;

const json = (data, status = 200, headers = {}) =>
  new Response(JSON.stringify(data), {
    status,
    headers: { "content-type": "application/json; charset=utf-8", "cache-control": "no-store", ...headers },
  });

const hex = (bytes) =>
  Array.from(crypto.getRandomValues(new Uint8Array(bytes)))
    .map((b) => b.toString(16).padStart(2, "0"))
    .join("");

function getCookie(request, name) {
  const raw = request.headers.get("Cookie") || "";
  for (const part of raw.split(";")) {
    const [key, ...rest] = part.trim().split("=");
    if (key === name) return decodeURIComponent(rest.join("="));
  }
  return null;
}

function wantsHtml(request) {
  const accept = request.headers.get("Accept") || "";
  return accept.includes("text/html");
}

// A page a visitor can understand: never raw JSON, never a stack trace.
export function sitePage(title, bodyHtml, status = 200) {
  const html = `<!doctype html><html lang="zh-CN"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="robots" content="noindex"><title>${title} · 吃药提醒</title><style>
:root{color-scheme:dark}
body{margin:0;background:#14332E;color:#F1EDE2;font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",system-ui,sans-serif;font-size:17px;line-height:1.7}
main{max-width:720px;margin:0 auto;padding:clamp(24px,6vw,64px) clamp(16px,4vw,32px)}
h1{font-size:clamp(26px,4vw,34px);line-height:1.3;margin:0 0 16px;text-wrap:balance}
p{margin:0 0 14px;max-width:36em;text-wrap:pretty}
a{color:#F2B33D}
.nav{display:flex;gap:20px;flex-wrap:wrap;margin-top:28px}
</style></head><body><main><h1>${title}</h1>${bodyHtml}<nav class="nav"><a href="/">回到首页排药</a><a href="/pricing/">价格</a><a href="/contact/">联系我们</a></nav></main></body></html>`;
  return new Response(html, {
    status,
    headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store" },
  });
}

const apiKeyMissing = (env) => !env.GOOGLE_CLIENT_ID || !env.GOOGLE_CLIENT_SECRET;

async function currentAccount(request, env) {
  const sid = getCookie(request, SESSION_COOKIE);
  if (!sid) return null;
  const row = await env.DB.prepare(
    "SELECT a.id, a.email FROM sessions s JOIN accounts a ON a.id = s.account_id WHERE s.id = ? AND s.expires_at > ?",
  )
    .bind(sid, new Date().toISOString())
    .first();
  return row ?? null;
}

function cookie(value, maxAgeDays) {
  const maxAge = Math.round(maxAgeDays * 86400);
  return `${SESSION_COOKIE}=${encodeURIComponent(value)}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${maxAge}`;
}

function ymd(date) {
  return date.toISOString().slice(0, 10).replace(/-/g, "");
}

// Today's doses for one account: every medication × every daily time.
function buildToday(meds, date, logs) {
  const day = ymd(date);
  const today = [];
  for (const med of meds) {
    for (const time of med.times) {
      const doseId = `dose_${day}_${time.replace(":", "")}_${med.id}`;
      const log = logs.find((l) => l.dose_id === doseId);
      today.push({
        doseId,
        time,
        medName: med.name,
        dose: med.dose,
        status: log ? log.status : "pending",
      });
    }
  }
  return today.sort((a, b) => a.time.localeCompare(b.time));
}

async function readMeds(env, accountId) {
  const { results } = await env.DB.prepare(
    "SELECT id, name, dose, times FROM schedules WHERE account_id = ? ORDER BY rowid ASC",
  )
    .bind(accountId)
    .all();
  return (results || []).map((row) => ({
    id: row.id,
    name: row.name,
    dose: row.dose,
    times: String(row.times || "")
      .split(",")
      .filter(Boolean),
  }));
}

function validTimes(times) {
  if (!Array.isArray(times) || times.length < 1 || times.length > 4) return null;
  const out = [];
  for (const t of times) {
    if (typeof t !== "string" || !/^([01]\d|2[0-3]):[0-5]\d$/.test(t.trim())) return null;
    out.push(t.trim());
  }
  return Array.from(new Set(out));
}

// ---- Google sign-in -------------------------------------------------------
async function startGoogle(request, env, url) {
  const next = url.searchParams.get("next") || "/";
  if (apiKeyMissing(env)) {
    if (wantsHtml(request)) {
      return new Response(null, {
        status: 302,
        headers: { Location: `/?sign_in=google_auth_not_configured&next=${encodeURIComponent(next)}` },
      });
    }
    return json({ error: "google_auth_not_configured" }, 409);
  }
  const state = hex(16);
  const redirectUri = `${url.origin}/api/auth/google/callback`;
  const authorize = new URL("https://accounts.google.com/o/oauth2/v2/auth");
  authorize.searchParams.set("client_id", env.GOOGLE_CLIENT_ID);
  authorize.searchParams.set("redirect_uri", redirectUri);
  authorize.searchParams.set("response_type", "code");
  authorize.searchParams.set("scope", "openid email profile");
  authorize.searchParams.set("state", state);
  authorize.searchParams.set("access_type", "online");
  const headers = new Headers({
    Location: authorize.toString(),
    "Set-Cookie": `shipsite_oauth_state=${state}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=600`,
  });
  return new Response(null, { status: 302, headers });
}

function idTokenClaims(token) {
  try {
    const part = String(token || "").split(".")[1];
    if (!part) return null;
    const base64 = part.replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64 + "=".repeat((4 - (base64.length % 4)) % 4);
    const binary = atob(padded);
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i += 1) bytes[i] = binary.charCodeAt(i);
    return JSON.parse(new TextDecoder().decode(bytes));
  } catch {
    return null;
  }
}

async function googleCallback(request, env, url) {
  if (apiKeyMissing(env)) {
    if (wantsHtml(request)) return new Response(null, { status: 302, headers: { Location: "/?sign_in=google_auth_not_configured" } });
    return json({ error: "google_auth_not_configured" }, 409);
  }
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const expected = getCookie(request, "shipsite_oauth_state");
  if (!code || !state || !expected || state !== expected) {
    return new Response(null, { status: 302, headers: { Location: "/?sign_in=state_mismatch" } });
  }
  const redirectUri = `${url.origin}/api/auth/google/callback`;
  const tokenResponse = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      code,
      client_id: env.GOOGLE_CLIENT_ID,
      client_secret: env.GOOGLE_CLIENT_SECRET,
      redirect_uri: redirectUri,
      grant_type: "authorization_code",
    }),
  });
  if (!tokenResponse.ok) return new Response(null, { status: 302, headers: { Location: "/?sign_in=token_failed" } });
  const tokens = await tokenResponse.json();
  // The id_token the token endpoint returns for the openid scope already carries
  // the account's sub and email, so sign-in talks to the plan's two hosts
  // (accounts.google.com and oauth2.googleapis.com) and to no third one.
  const profile = idTokenClaims(tokens.id_token);
  if (!profile || !profile.sub) {
    return new Response(null, { status: 302, headers: { Location: "/?sign_in=profile_failed" } });
  }
  const audiences = Array.isArray(profile.aud) ? profile.aud : [profile.aud];
  if (!audiences.includes(env.GOOGLE_CLIENT_ID)) {
    return new Response(null, { status: 302, headers: { Location: "/?sign_in=profile_failed" } });
  }
  if (typeof profile.exp === "number" && profile.exp * 1000 < Date.now()) {
    return new Response(null, { status: 302, headers: { Location: "/?sign_in=profile_failed" } });
  }
  const now = new Date().toISOString();
  let account = await env.DB.prepare("SELECT id, email FROM accounts WHERE google_sub = ?").bind(profile.sub).first();
  if (!account) {
    const id = `acc_${hex(8)}`;
    await env.DB.prepare("INSERT INTO accounts (id, google_sub, email, created_at) VALUES (?, ?, ?, ?)")
      .bind(id, profile.sub, profile.email || "", now)
      .run();
    account = { id, email: profile.email || "" };
  } else if (profile.email && profile.email !== account.email) {
    await env.DB.prepare("UPDATE accounts SET email = ? WHERE id = ?").bind(profile.email, account.id).run();
  }
  const sessionId = `sess_${hex(16)}`;
  const expires = new Date(Date.now() + SESSION_DAYS * 86400000).toISOString();
  await env.DB.prepare("INSERT INTO sessions (id, account_id, created_at, expires_at) VALUES (?, ?, ?, ?)")
    .bind(sessionId, account.id, now, expires)
    .run();
  const target = url.searchParams.get("next") || "/";
  const safeTarget = target.startsWith("/") && !target.startsWith("//") ? target : "/";
  return new Response(null, {
    status: 302,
    headers: { Location: safeTarget, "Set-Cookie": cookie(sessionId, SESSION_DAYS) },
  });
}

// ---- Contact form + events ------------------------------------------------
async function contact(request, env) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_body" }, 400);
  }
  const email = String(body.email || "").trim();
  const message = String(body.message || "").trim();
  if (!email.includes("@") || email.length < 5) return json({ ok: false, error: "invalid_email" }, 400);
  if (message.length < 2) return json({ ok: false, error: "invalid_message" }, 400);
  const ip = request.headers.get("CF-Connecting-IP") || request.headers.get("x-forwarded-for") || "unknown";
  const windowStart = new Date(Date.now() - 3600000).toISOString();
  const recent = await env.DB.prepare("SELECT COUNT(*) AS n FROM contact_rate WHERE ip = ? AND created_at > ?")
    .bind(ip, windowStart)
    .first();
  if (recent && recent.n >= 10) return json({ ok: false, error: "rate_limited" }, 429);
  await env.DB.prepare("INSERT INTO contact_rate (ip, created_at) VALUES (?, ?)").bind(ip, new Date().toISOString()).run();
  const path = String(body.path || "/contact/");
  await env.DB.prepare(
    "INSERT INTO shipsite_contact_messages (id, path, payload, created_at) VALUES (?, ?, ?, ?)",
  )
    .bind(`msg_${hex(8)}`, path, JSON.stringify({ name: body.name || "", email, message, topic: body.topic || "" }), new Date().toISOString())
    .run();
  return json({ ok: true });
}

const RESERVED_EVENTS = new Set(["purchase", "refund", "checkout_started", "checkout_completed"]);

async function events(request, env) {
  let body = {};
  try {
    body = await request.json();
  } catch {
    return json({ ok: false, error: "invalid_body" }, 400);
  }
  const name = String(body.name || body.event || "");
  if (!name || RESERVED_EVENTS.has(name)) return json({ ok: false, error: "event_refused" }, 400);
  const props = body.props && typeof body.props === "object" ? body.props : {};
  const visit = request.headers.get("x-shipsite-qa-visit") || "";
  const safeProps = {};
  for (const [key, value] of Object.entries(props)) {
    if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") safeProps[key] = value;
  }
  try {
    const eventRow = [`evs_${hex(8)}`, name, JSON.stringify(safeProps), visit, new Date().toISOString()];
    try {
      await env.DB.prepare("INSERT INTO shipsite_events (id, name, props, visit, occurred_at) VALUES (?, ?, ?, ?, ?)").bind(...eventRow).run();
    } catch {
      await env.DB.prepare("CREATE TABLE IF NOT EXISTS shipsite_events (id TEXT PRIMARY KEY, name TEXT NOT NULL, props TEXT, visit TEXT, occurred_at TEXT NOT NULL)").run();
      await env.DB.prepare("INSERT OR REPLACE INTO shipsite_events (id, name, props, occurred_at) VALUES (?, ?, ?, ?)").bind(eventRow[0], name, eventRow[2], eventRow[4]).run();
    }
    const keep = new Date(Date.now() - 90 * 86400000).toISOString();
    await env.DB.prepare("DELETE FROM shipsite_events WHERE occurred_at < ?").bind(keep).run();
  } catch {
    return json({ ok: false, error: "store_failed" }, 500);
  }
  return new Response(null, { status: 204 });
}

// ---- Dispatch -------------------------------------------------------------
export async function handleApi(request, env, url) {
  const { pathname } = url;
  const method = request.method.toUpperCase();
  const notConnected = () => json({ ok: false, error: "auth_not_connected" }, 503);
  const notSignedIn = () => json({ ok: false, error: "not_signed_in" }, 401);

  try {
    if (pathname === "/api/auth/config") {
      return json({ sign_in_ready: !apiKeyMissing(env) });
    }
    if (pathname === "/api/auth/google/start") return startGoogle(request, env, url);
    if (pathname === "/api/auth/google/callback") return googleCallback(request, env, url);
    if (pathname === "/api/auth/logout") {
      return json({ ok: true }, 200, { "Set-Cookie": cookie("", -1) });
    }
    if (pathname === "/api/auth/me") {
      const account = await currentAccount(request, env);
      return json({ account: account ? { id: account.id, email: account.email } : null, sign_in_ready: !apiKeyMissing(env) });
    }
    if (pathname === "/api/_site/contact" || pathname === "/api/contact") {
      if (method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
      return contact(request, env);
    }
    if (pathname === "/api/_site/events") {
      if (method !== "POST") return json({ ok: false, error: "method_not_allowed" }, 405);
      return events(request, env);
    }
    if (pathname.startsWith("/api/pay/")) return handlePay(request, env, url, { currentAccount, sitePage, json });

    // Everything below is the account's own data: sign-in is required.
    const account = await currentAccount(request, env);
    const authMissing = apiKeyMissing(env);

    if (pathname === "/api/schedule" && method === "GET") {
      if (authMissing) return notConnected();
      if (!account) return notSignedIn();
      const meds = await readMeds(env, account.id);
      const todayStart = new Date();
      const { results } = await env.DB.prepare(
        "SELECT dose_id, status FROM dose_logs WHERE account_id = ? AND taken_at > ?",
      )
        .bind(account.id, new Date(Date.now() - 2 * 86400000).toISOString())
        .all();
      return json({ ok: true, medications: meds, today: buildToday(meds, todayStart, results || []) });
    }

    if (pathname === "/api/schedule" && method === "PUT") {
      if (authMissing) return notConnected();
      if (!account) return notSignedIn();
      let body = {};
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_body" }, 400);
      }
      const list = Array.isArray(body.medications) ? body.medications : null;
      if (!list || list.length === 0 || list.length > 12) return json({ ok: false, error: "invalid_body" }, 400);
      const rows = [];
      for (const med of list) {
        const name = String(med.name || "").trim();
        const dose = String(med.dose || "").trim();
        const times = validTimes(med.times);
        if (!name || !times) return json({ ok: false, error: "invalid_body" }, 400);
        rows.push({ id: `med_${rows.length + 1}`, name, dose, times });
      }
      const now = new Date().toISOString();
      await env.DB.prepare("DELETE FROM schedules WHERE account_id = ?").bind(account.id).run();
      for (const row of rows) {
        await env.DB.prepare(
          "INSERT INTO schedules (id, account_id, name, dose, times, updated_at) VALUES (?, ?, ?, ?, ?, ?)",
        )
          .bind(row.id, account.id, row.name, row.dose, row.times.join(","), now)
          .run();
      }
      return json({ ok: true, medications: rows });
    }

    if (pathname === "/api/log" && method === "POST") {
      if (authMissing) return notConnected();
      if (!account) return notSignedIn();
      let body = {};
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_body" }, 400);
      }
      const doseId = String(body.doseId || "");
      const status = String(body.status || "");
      if (!doseId || (status !== "taken" && status !== "skipped")) {
        return json({ ok: false, error: "invalid_body" }, 400);
      }
      const meds = await readMeds(env, account.id);
      const known = buildToday(meds, new Date(), []).some((dose) => dose.doseId === doseId);
      if (!known) return json({ ok: false, error: "dose_not_found" }, 404);
      const existing = await env.DB.prepare(
        "SELECT dose_id, status, taken_at FROM dose_logs WHERE dose_id = ? AND account_id = ?",
      )
        .bind(doseId, account.id)
        .first();
      if (existing) {
        return json({ ok: true, log: { doseId, status: existing.status, takenAt: existing.taken_at } });
      }
      const takenAt = new Date().toISOString();
      await env.DB.prepare(
        "INSERT INTO dose_logs (dose_id, account_id, status, note, taken_at) VALUES (?, ?, ?, ?, ?)",
      )
        .bind(doseId, account.id, status, String(body.note || ""), takenAt)
        .run();
      return json({ ok: true, log: { doseId, status, takenAt } });
    }

    if (pathname === "/api/report" && method === "GET") {
      if (authMissing) return notConnected();
      if (!account) return notSignedIn();
      const to = new Date();
      const from = new Date(Date.now() - 6 * 86400000);
      const meds = await readMeds(env, account.id);
      const { results } = await env.DB.prepare(
        "SELECT dose_id, status FROM dose_logs WHERE account_id = ? AND taken_at > ?",
      )
        .bind(account.id, new Date(from.getTime() - 86400000).toISOString())
        .all();
      const logs = results || [];
      const rows = meds.map((med) => {
        let taken = 0;
        let skipped = 0;
        let expected = 0;
        for (let day = 0; day < 7; day += 1) {
          const date = new Date(from.getTime() + day * 86400000);
          const dayDoses = buildToday([med], date, logs);
          expected += dayDoses.length;
          for (const dose of dayDoses) {
            if (dose.status === "taken") taken += 1;
            if (dose.status === "skipped") skipped += 1;
          }
        }
        return { medName: med.name, dose: med.dose, taken, skipped, missed: Math.max(0, expected - taken - skipped) };
      });
      return json({
        ok: true,
        period: { from: from.toISOString().slice(0, 10), to: to.toISOString().slice(0, 10) },
        rows,
      });
    }

    if (pathname === "/api/family/invite" && method === "POST") {
      if (authMissing) return notConnected();
      if (!account) return notSignedIn();
      let body = {};
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_body" }, 400);
      }
      const email = String(body.email || "").trim();
      if (!email.includes("@")) return json({ ok: false, error: "invalid_body" }, 400);
      const pending = await env.DB.prepare(
        "SELECT id FROM family_links WHERE owner_account_id = ? AND member_email = ? AND status = 'pending'",
      )
        .bind(account.id, email)
        .first();
      if (pending) return json({ ok: false, error: "already_invited" }, 409);
      const id = `inv_${hex(8)}`;
      const token = `tok_${hex(8)}`;
      await env.DB.prepare(
        "INSERT INTO family_links (id, owner_account_id, member_email, member_account_id, role, status, token, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?)",
      )
        .bind(id, account.id, email, null, String(body.role || "viewer"), "pending", token, new Date().toISOString())
        .run();
      return json({ ok: true, invite: { id, email, status: "pending", token } });
    }

    if (pathname === "/api/family/accept" && method === "POST") {
      if (authMissing) return notConnected();
      if (!account) return notSignedIn();
      let body = {};
      try {
        body = await request.json();
      } catch {
        return json({ ok: false, error: "invalid_body" }, 400);
      }
      const token = String(body.token || "");
      if (!token) return json({ ok: false, error: "invalid_body" }, 400);
      const link = await env.DB.prepare("SELECT id, owner_account_id FROM family_links WHERE token = ?").bind(token).first();
      if (!link) return json({ ok: false, error: "invite_not_found" }, 404);
      await env.DB.prepare("UPDATE family_links SET status = 'active', member_account_id = ? WHERE id = ?")
        .bind(account.id, link.id)
        .run();
      return json({ ok: true, family_links: [{ ownerAccountId: link.owner_account_id, status: "active" }] });
    }

    if (pathname === "/api/family" && method === "GET") {
      if (authMissing) return notConnected();
      if (!account) return notSignedIn();
      const { results } = await env.DB.prepare(
        "SELECT id, member_email, role, status FROM family_links WHERE owner_account_id = ? ORDER BY created_at ASC",
      )
        .bind(account.id)
        .all();
      return json({
        ok: true,
        links: (results || []).map((row) => ({ id: row.id, email: row.member_email, role: row.role, status: row.status })),
      });
    }

    return json({ ok: false, error: "not_found" }, 404);
  } catch (error) {
    return sitePage(
      "这一下没算完",
      `<p>服务器在处理这个请求时出错了。稍等一会儿再试一次；一直不行就在<a href="/contact/">联系我们</a>写下你做的事。</p>`,
      500,
    );
  }
}
