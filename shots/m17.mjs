import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = path.resolve("dist");
const TYPES = { ".html": "text/html; charset=utf-8", ".css": "text/css", ".js": "text/javascript", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".json": "application/json", ".txt": "text/plain", ".ico": "image/x-icon", ".webp": "image/webp", ".woff2": "font/woff2" };
const server = http.createServer((req, res) => {
  let p = decodeURIComponent((req.url || "/").split("?")[0]);
  let file = path.join(ROOT, p);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) file = path.join(ROOT, p.replace(/\/$/, ""), "index.html");
  if (!fs.existsSync(file)) file = path.join(ROOT, p + ".html");
  if (!fs.existsSync(file)) { res.writeHead(404); return res.end("no"); }
  res.writeHead(200, { "content-type": TYPES[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(4471, r));
const base = "http://localhost:4471";
const browser = await chromium.launch();
const out = {};

async function measure(width, route, label, shot) {
  const ctx = await browser.newContext({ viewport: { width, height: width === 390 ? 844 : 900 }, deviceScaleFactor: 1, hasTouch: width === 390, isMobile: width === 390 });
  const page = await ctx.newPage();
  const errs = [];
  page.on("console", (m) => { if (m.type() === "error") errs.push(m.text()); });
  await page.goto(base + route, { waitUntil: "load" });
  await page.waitForTimeout(600);
  const d = await page.evaluate(() => {
    const r = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), b: Math.round(b.bottom) }; };
    const h1 = document.querySelector("h1");
    const sb = h1 ? h1.getBoundingClientRect() : null;
    return {
      docW: document.documentElement.scrollWidth,
      h1: sb ? { x: Math.round(sb.x), y: Math.round(sb.y), w: Math.round(sb.width), h: Math.round(sb.height), text: h1.textContent.slice(0, 30), fs: getComputedStyle(h1).fontSize } : null,
      tool: r("#tool, .tool-card"),
      primary: r("[data-tool-primary]"),
      aside: r(".aside-card"),
      email: r("#contact-email"),
      formCard: r(".form-card"),
    };
  });
  d.errs = errs.slice(0, 3);
  out[label] = d;
  if (shot) await page.screenshot({ path: shot, type: "jpeg", quality: 70 });
  await ctx.close();
}
await measure(1440, "/", "HOME1440", "shots/home-1440.jpg");
await measure(390, "/", "HOME390", "shots/home-390.jpg");
await measure(1440, "/contact/", "CONTACT1440", "shots/contact-1440.jpg");
await measure(390, "/contact/", "CONTACT390", "shots/contact-390.jpg");
console.log(JSON.stringify(out));
await browser.close();
server.close();
