// checks/verify-live.mjs - this site's own real-use test (run by verify_live).
import { chromium, webkit } from "playwright";
import fs from "node:fs";
import path from "node:path";

const BASE = (process.env.SHIPSITE_URL || "").replace(/\/+$/, "");
const which = (process.env.SHIPSITE_BROWSER || "chromium").toLowerCase();
const launcher = which === "webkit" ? webkit : chromium;
const result = { controls: [], downloads: [], realInput: [], overflow: [], consoleErrors: [], failedRequests: [] };
let pass = true;

function R(name, ok, detail) {
  result.controls.push({ name, ok: Boolean(ok), detail: String(detail == null ? "" : detail).slice(0, 180) });
  if (!ok) pass = false;
  return Boolean(ok);
}

const SEL = {
  name: '[data-tool-input="med-name"]',
  dose: '[data-tool-input="dose"]',
  time: '[data-tool-input="dose-time"]',
  time2: ".time-extra input",
  add: ".time-add",
  primary: "[data-jtbd-action]",
  taken: "[data-taken]",
  skipped: "[data-skipped]",
  undo: "[data-undo]",
  remove: ".dose-remove",
  surface: '[data-capability="med-schedule"]',
  output: "[data-tool-output]",
  error: ".form-error"
};

function watch(page) {
  page.on("console", (m) => {
    if (m.type() !== "error") return;
    const t = m.text();
    if (/report-only/i.test(t)) return;
    result.consoleErrors.push(t.slice(0, 240));
  });
  page.on("pageerror", (e) => result.consoleErrors.push(String((e && e.message) || e).slice(0, 240)));
  page.on("requestfailed", (r) => {
    if (r.url().startsWith(BASE)) result.failedRequests.push((r.url() + " " + ((r.failure() && r.failure().errorText) || "")).slice(0, 200));
  });
  page.on("response", (r) => {
    if (r.url().startsWith(BASE) && r.status() >= 400) result.failedRequests.push((r.status() + " " + r.url()).slice(0, 200));
  });
}

async function overflow(page, where) {
  const m = await page.evaluate(() => ({ w: document.documentElement.scrollWidth, v: window.innerWidth }));
  if (m.w > m.v + 1) { result.overflow.push(where + " " + m.w + ">" + m.v); pass = false; }
  return m;
}

async function outputText(page) {
  const el = page.locator(SEL.output);
  const all = await el.allTextContents();
  return all.join(" ").replace(/\s+/g, " ").trim();
}

async function runTool(page, values) {
  await page.fill(SEL.name, values.name);
  await page.fill(SEL.dose, values.dose);
  await page.fill(SEL.time, values.time);
  await page.click(SEL.primary);
  await page.waitForFunction((s) => {
    const el = document.querySelector(s);
    if (!el) return false;
    const v = el.getAttribute("data-state");
    return v === "success" || v === "result";
  }, SEL.surface, { timeout: 120000 });
  return outputText(page);
}

async function homeFlow(page, tag) {
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector(SEL.surface, { timeout: 30000 });
  const m = await overflow(page, tag + " /");
  R(tag + " home fits the viewport", m.w <= m.v + 1, m.w + "/" + m.v);
  R(tag + " no result stands in before input", (await page.locator(SEL.output).count()) === 0, "result nodes before input");

  await page.click(SEL.primary);
  await page.waitForTimeout(300);
  const err = (await page.locator(SEL.error).count()) ? ((await page.textContent(SEL.error)) || "") : "";
  R(tag + " not-ready press names the first field", err.includes("药名"), err.slice(0, 60));

  const once = await runTool(page, { name: "二甲双胍", dose: "500 mg，1 片", time: "08:00" });
  R(tag + " schedule renders the dose", once.includes("二甲双胍") && once.includes("08:00"), once.replace(/\s+/g, " ").slice(0, 90));
  R(tag + " counter starts at zero", /0\/1/.test(once), once.replace(/\s+/g, " ").slice(0, 40));

  await page.click(SEL.taken);
  await page.waitForTimeout(250);
  R(tag + " taken counts up", /1\/1/.test(await outputText(page)), (await outputText(page)).replace(/\s+/g, " ").slice(0, 40));

  await page.click(SEL.undo);
  await page.waitForTimeout(250);
  R(tag + " undo returns the dose", /0\/1/.test(await outputText(page)), (await outputText(page)).replace(/\s+/g, " ").slice(0, 40));

  await page.click(SEL.skipped);
  await page.waitForTimeout(250);
  R(tag + " skip is recorded", /跳过/.test(await outputText(page)), (await outputText(page)).replace(/\s+/g, " ").slice(0, 40));
  await page.click(SEL.undo);

  const second = await page.locator(SEL.time2).count();
  R(tag + " a second time field is offered", second >= 1, second + " fields");
  if (second >= 1) {
    await page.fill(SEL.time2, "20:30");
    if (await page.locator(SEL.add).count()) await page.click(SEL.add);
    if (!(await page.inputValue(SEL.name))) await page.fill(SEL.name, "二甲双胍");
    if (!(await page.inputValue(SEL.dose))) await page.fill(SEL.dose, "500 mg，1 片");
    await page.click(SEL.primary);
    await page.waitForTimeout(500);
    const two = await outputText(page);
    R(tag + " the second time is scheduled", /20:30/.test(two), two.replace(/\s+/g, " ").slice(0, 100));
  }

  const box = await page.evaluate(() => {
    const bottom = (s) => { const el = document.querySelector(s); if (!el) return null; return Math.round(el.getBoundingClientRect().bottom); };
    return { input: bottom('[data-tool-input="med-name"]'), primary: bottom("[data-jtbd-action]"), output: bottom("[data-tool-output]"), h: window.innerHeight };
  });
  R(tag + " loop sits on the first screen", box.input !== null && box.primary !== null && box.primary <= box.h, JSON.stringify(box));
}

async function homeTail(page, tag) {
  await page.click(SEL.taken);
  await page.waitForTimeout(250);

  const trigger = page.locator("button:has-text('导出日历文件'), a:has-text('导出日历文件')").first();
  if (await trigger.count()) {
    const [dl] = await Promise.all([page.waitForEvent("download", { timeout: 20000 }), trigger.click()]);
    const file = "/tmp/verify-" + tag.replace(/\s+/g, "-") + ".ics";
    await dl.saveAs(file);
    const body = fs.readFileSync(file);
    const text = body.toString("utf8");
    const good = body.length > 80 && /BEGIN:VCALENDAR/.test(text) && /DTSTART/.test(text);
    result.downloads.push({ name: tag + " ics", ok: good, type: text.slice(0, 15).trim(), bytes: body.length });
    if (!good) pass = false;
    R(tag + " the calendar file carries the times", /DTSTART/.test(text) && /SUMMARY/.test(text), text.length + " bytes");
  } else {
    R(tag + " calendar export exists", false, "no trigger");
  }

  const printBtn = page.locator("button:has-text('打印历史摘要')").first();
  if (await printBtn.count()) {
    const before = await page.evaluate(() => window.__printed || 0);
    await printBtn.click();
    await page.waitForTimeout(500);
    const after = await page.evaluate(() => window.__printed || 0);
    R(tag + " print summary opens the print view", after > before, before + " -> " + after);
    R(tag + " the printed summary has content", (await page.locator("#printed-report").count()) > 0, "printed-report");
  } else {
    R(tag + " print summary exists", false, "no trigger");
  }

  let guard = 0;
  while ((await page.locator(SEL.remove).count()) > 0 && guard < 10) {
    await page.locator(SEL.remove).first().click();
    await page.waitForTimeout(150);
    guard += 1;
  }
  R(tag + " a medication can be removed", (await page.locator("[data-dose]").count()) === 0, guard + " removals");

  await page.fill(SEL.name, "");
  await page.fill(SEL.dose, "");
  await page.fill(SEL.time, "");
  await page.click(SEL.name);
  await page.keyboard.type("阿莫西林");
  await page.keyboard.press("Tab");
  await page.keyboard.type("0.5g，1 片");
  await page.keyboard.press("Tab");
  await page.keyboard.type("09:15");
  await page.keyboard.press("Enter");
  await page.waitForFunction((s) => {
    const el = document.querySelector(s);
    if (!el) return false;
    const v = el.getAttribute("data-state");
    return v === "success" || v === "result";
  }, SEL.surface, { timeout: 30000 });
  const kb = await outputText(page);
  R(tag + " keyboard alone runs the job", /阿莫西林/.test(kb) && /09:15/.test(kb), kb.replace(/\s+/g, " ").slice(0, 90));
}

async function contactFlow(page, tag) {
  await page.goto(BASE + "/contact/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector("form[data-shipsite-contact]", { timeout: 25000 });
  const m = await overflow(page, tag + " /contact/");
  R(tag + " contact page fits the viewport", m.w <= m.v + 1, m.w + "/" + m.v);
  await page.fill('form[data-shipsite-contact] input[type="email"]', "verify@example.com");
  await page.fill('form[data-shipsite-contact] textarea[name="message"]', "verify-live: 完整版能不能在一台新手机上接着用？");
  await page.click('form[data-shipsite-contact] button[type="submit"]');
  await page.waitForFunction(() => {
    const el = document.querySelector("[data-shipsite-status]");
    return el && (el.textContent || "").trim().length > 0;
  }, null, { timeout: 30000 });
  const status = ((await page.textContent("[data-shipsite-status]")) || "").trim();
  R(tag + " contact form reports the message", status.length > 0 && !/出错|失败|错误/.test(status), status.slice(0, 90));
}

async function sweep(page, tag) {
  const routes = ["/pricing/", "/privacy/", "/terms/"];
  for (const route of routes) {
    await page.goto(BASE + route, { waitUntil: "domcontentloaded" });
    const m = await overflow(page, tag + " " + route);
    R(tag + " " + route + " fits the viewport", m.w <= m.v + 1, m.w + "/" + m.v);
  }
  await page.goto(BASE + "/pricing/", { waitUntil: "domcontentloaded" });
  const body = ((await page.textContent("main")) || "").replace(/\s+/g, " ");
  const cta = await page.locator("a[href='/contact/'], a[href^='/api/pay/checkout']").count();
  R(tag + " pricing shows the paid prices", /3\.99/.test(body) && /39/.test(body), body.slice(0, 70));
  R(tag + " every paid tier has one call to action", cta >= 2, cta + " links");
}

async function realInput(browser) {
  const manifestPath = process.env.SHIPSITE_FIXTURES;
  if (!manifestPath) return;
  const note = (ok, detail, extra) => {
    result.realInput.push(Object.assign({ tool: "med-schedule", fixtures: [], ok: ok, finished: ok, seconds: 0, detail: String(detail).slice(0, 150) }, extra || {}));
    if (!ok) pass = false;
  };
  let manifest;
  try {
    manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  } catch (e) {
    note(false, "fixture manifest unreadable: " + String(e));
    return;
  }
  const assignment = (manifest.assignments || []).find((a) => a.tool === "med-schedule");
  const fixture = assignment && manifest.fixtures ? manifest.fixtures[assignment.fixture] : null;
  const file = fixture ? path.join(process.cwd(), manifest.dir, fixture.file) : "";
  if (!assignment || !file || !fs.existsSync(file)) {
    note(false, "fixture file missing: " + file);
    return;
  }
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } });
  const page = await ctx.newPage();
  watch(page);
  const started = Date.now();
  await page.goto(BASE + "/", { waitUntil: "domcontentloaded" });
  await page.waitForSelector(SEL.surface, { timeout: 30000 });
  const text = fs.readFileSync(file, "utf8");
  const name = text.replace(/\s+/g, " ").trim();
  await page.fill(SEL.name, name);
  await page.fill(SEL.dose, "1 片");
  await page.fill(SEL.time, "08:00");
  await page.click(SEL.primary);
  let finished = true;
  try {
    await page.waitForFunction((s) => {
      const el = document.querySelector(s);
      if (!el) return false;
      const v = el.getAttribute("data-state");
      return v === "success" || v === "result";
    }, SEL.surface, { timeout: 480000 });
  } catch (e) {
    finished = false;
  }
  const seconds = Math.round((Date.now() - started) / 1000);
  const out = (await outputText(page)).replace(/\s+/g, " ");
  const ok = finished && out.includes(name.slice(0, 16)) && out.indexOf("08:00") >= 0;
  note(ok, out.slice(0, 130), { fixtures: [assignment.fixture], finished: finished, seconds: seconds });
  await ctx.close();
}

const browser = await launcher.launch();
try {
  const desktop = await browser.newContext({ viewport: { width: 1440, height: 900 }, acceptDownloads: true });
  await desktop.addInitScript(() => { window.print = function () { window.__printed = (window.__printed || 0) + 1; }; });
  const page = await desktop.newPage();
  watch(page);
  await homeFlow(page, "desktop");
  await homeTail(page, "desktop");
  await contactFlow(page, "desktop");
  await sweep(page, "desktop");
  await desktop.close();

  if (which === "chromium") {
    const phone = await browser.newContext({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, acceptDownloads: true });
    await phone.addInitScript(() => {
      try { delete Navigator.prototype.gpu; } catch (e) { /* older engines */ }
      window.print = function () { window.__printed = (window.__printed || 0) + 1; };
    });
    const small = await phone.newPage();
    watch(small);
    await homeFlow(small, "phone");
    await homeTail(small, "phone");
    await contactFlow(small, "phone");
    await sweep(small, "phone");
    await phone.close();
    await realInput(browser);
  }
} catch (e) {
  pass = false;
  result.controls.push({ name: "script", ok: false, detail: String((e && e.stack) || e).slice(0, 300) });
}
await browser.close();
console.log("VERIFY_LIVE " + JSON.stringify(result));
process.exit(pass && result.consoleErrors.length === 0 && result.failedRequests.length === 0 ? 0 : 1);
