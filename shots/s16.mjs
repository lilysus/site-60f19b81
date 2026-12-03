import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const ROOT = "dist";
const PORT = 4471;
const MIME = { ".html": "text/html", ".js": "text/javascript", ".css": "text/css", ".json": "application/json", ".jpg": "image/jpeg", ".png": "image/png", ".svg": "image/svg+xml", ".webp": "image/webp", ".txt": "text/plain", ".woff2": "font/woff2", ".ics": "text/calendar" };

const server = http.createServer((req, res) => {
  let p = decodeURIComponent(req.url.split("?")[0]);
  if (p.endsWith("/")) p += "index.html";
  const file = path.join(ROOT, p);
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    res.writeHead(404, { "content-type": "text/html" }); res.end("<h1>404</h1>"); return;
  }
  res.writeHead(200, { "content-type": MIME[path.extname(file)] || "application/octet-stream" });
  fs.createReadStream(file).pipe(res);
});
await new Promise((r) => server.listen(PORT, r));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
const base = `http://127.0.0.1:${PORT}`;

await page.goto(base + "/", { waitUntil: "networkidle" });
const home = await page.evaluate(() => {
  const r = (el) => (el ? el.getBoundingClientRect() : null);
  const tool = document.querySelector("[data-tool]");
  const t = r(tool);
  const h1 = document.querySelector("h1");
  const h1s = h1 ? { text: h1.textContent.trim().slice(0, 40), x: Math.round(r(h1).x), w: Math.round(r(h1).width), h: Math.round(r(h1).height), fs: getComputedStyle(h1).fontSize } : null;
  const media = r(document.querySelector(".hero-media"));
  const primary = r(document.querySelector(".hero-tool .btn-primary, .hero-tool [data-tool-primary]"));
  const sections = [...document.querySelectorAll("main section, main > div > section")].map((s) => ({ cls: s.className, id: s.id, top: Math.round(r(s).top + window.scrollY), h: Math.round(r(s).height) }));
  return { h1: h1s, tool: t ? { x: Math.round(t.x), w: Math.round(t.width), h: Math.round(t.height) } : null, share: +(t ? (t.width * t.height) / (1440 * (900 - 68)) : 0).toFixed(3), media: media ? { x: Math.round(media.x), y: Math.round(media.y), w: Math.round(media.width), h: Math.round(media.height) } : null, primary: primary ? { y: Math.round(primary.y), b: Math.round(primary.bottom) } : null, docH: document.documentElement.scrollHeight, sections };
});
console.log("HOME", JSON.stringify(home));

// duplicate sentence scan
const dupReport = {};
for (const route of ["/", "/pricing/", "/contact/", "/privacy/", "/terms/"]) {
  await page.goto(base + route, { waitUntil: "networkidle" });
  const dups = await page.evaluate(() => {
    const paras = [...document.querySelectorAll("main p, main li")].map((p) => p.textContent.replace(/\s+/g, " ").trim()).filter((t) => t.length > 12);
    const counts = new Map();
    for (const t of paras) counts.set(t, (counts.get(t) || 0) + 1);
    return [...counts.entries()].filter(([, n]) => n >= 2).map(([t, n]) => n + "x " + t.slice(0, 60));
  });
  dupReport[route] = dups;
}
console.log("DUPS", JSON.stringify(dupReport));

await page.goto(base + "/", { waitUntil: "networkidle" });
await page.screenshot({ path: "shots/home-1440.jpg", type: "jpeg", quality: 72 });
await page.setViewportSize({ width: 390, height: 844 });
await page.goto(base + "/", { waitUntil: "networkidle" });
await page.screenshot({ path: "shots/home-390.jpg", type: "jpeg", quality: 72 });
const phone = await page.evaluate(() => {
  const r = (sel) => { const el = document.querySelector(sel); if (!el) return null; const b = el.getBoundingClientRect(); return { y: Math.round(b.y), b: Math.round(b.bottom), w: Math.round(b.width) }; };
  return { docW: document.documentElement.scrollWidth, primary: r(".hero-tool .btn-primary, .hero-tool [data-tool-primary]"), tool: r("[data-tool]") };
});
console.log("PHONE", JSON.stringify(phone));
await browser.close();
server.close();
