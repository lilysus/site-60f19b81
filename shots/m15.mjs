// Scratch measurement for the first screen and the contact page (not shipped).
import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { chromium } from "playwright";

const root = process.cwd();
const dist = path.join(root, "dist");
const types = { ".html": "text/html;charset=utf-8", ".js": "text/javascript", ".css": "text/css", ".png": "image/png", ".jpg": "image/jpeg", ".svg": "image/svg+xml", ".webp": "image/webp", ".woff2": "font/woff2", ".json": "application/json", ".txt": "text/plain", ".ics": "text/calendar" };
const server = http.createServer((req, res) => {
  const url = decodeURIComponent((req.url || "/").split("?")[0]);
  let file = path.join(dist, url);
  if (url.endsWith("/")) file = path.join(file, "index.html");
  if (!fs.existsSync(file) && fs.existsSync(file + ".html")) file += ".html";
  if (!fs.existsSync(file) || fs.statSync(file).isDirectory()) {
    const notFound = path.join(dist, "404.html");
    res.writeHead(404, { "content-type": "text/html;charset=utf-8" });
    res.end(fs.existsSync(notFound) ? fs.readFileSync(notFound) : "not found");
    return;
  }
  res.writeHead(200, { "content-type": types[path.extname(file)] || "application/octet-stream" });
  res.end(fs.readFileSync(file));
});
await new Promise((r) => server.listen(4391, r));

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
await page.goto("http://localhost:4391/", { waitUntil: "networkidle" });
await page.waitForTimeout(400);

const home = await page.evaluate(() => {
  const r = (el) => { const b = el.getBoundingClientRect(); return { x: Math.round(b.x), y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bottom: Math.round(b.bottom) }; };
  const card = document.querySelector(".tool-card");
  const head = document.querySelector("header");
  const h1 = document.querySelector("h1");
  const heroCopy = document.querySelector(".hero-copy");
  const media = document.querySelector(".hero-media");
  const primary = document.querySelector("[data-tool-primary]");
  const out = {};
  if (card) {
    const b = card.getBoundingClientRect();
    const below = window.innerHeight - (head ? head.getBoundingClientRect().height : 0);
    out.tool = r(card);
    out.share = +(((b.width * b.height) / (window.innerWidth * below)) * 100).toFixed(1);
  }
  out.headH = head ? Math.round(head.getBoundingClientRect().height) : 0;
  out.h1 = h1 ? { ...r(h1), size: getComputedStyle(h1).fontSize, lines: Math.round(h1.getBoundingClientRect().height / parseFloat(getComputedStyle(h1).lineHeight)) } : null;
  out.copy = heroCopy ? r(heroCopy) : null;
  out.media = media ? r(media) : null;
  out.primary = primary ? r(primary) : null;
  out.docH = document.documentElement.scrollHeight;
  out.screens = +(document.documentElement.scrollHeight / 900).toFixed(2);
  out.sections = [...document.querySelectorAll("main section")].map((s) => ({ cls: s.className, x: Math.round(s.getBoundingClientRect().x), top: Math.round(s.getBoundingClientRect().top + window.scrollY), h: Math.round(s.getBoundingClientRect().height) }));
  return out;
});
console.log("HOME", JSON.stringify(home));

await page.screenshot({ path: "shots/home-1440.jpg", type: "jpeg", quality: 70, fullPage: false });
await page.screenshot({ path: "shots/home-1440-full.jpg", type: "jpeg", quality: 62, fullPage: true });

await page.goto("http://localhost:4391/contact/", { waitUntil: "networkidle" });
await page.waitForTimeout(300);
const contact = await page.evaluate(() => {
  const lineX = (el) => { const b = el.getBoundingClientRect(); return Math.round(b.x); };
  const textX = (el) => { const b = el.getBoundingClientRect(); const style = getComputedStyle(el); return Math.round(b.x + parseFloat(style.paddingLeft) + parseFloat(style.borderLeftWidth)); };
  const wrapFirst = (sel) => { const s = document.querySelector(sel); if (!s) return null; const first = s.querySelector("h2, p, h3, label"); return first ? { text: first.textContent.trim().slice(0, 20), x: Math.round(first.getBoundingClientRect().x) } : null; };
  const grid = document.querySelector(".contact-grid");
  const split = document.querySelector(".contact-split");
  return {
    sections: [...document.querySelectorAll("main section")].map((s) => ({ cls: s.className, x: Math.round(s.getBoundingClientRect().x), first: wrapFirst("." + s.classList[0] + " > .s") })),
    gridCols: grid ? getComputedStyle(grid).gridTemplateColumns + " gap " + getComputedStyle(grid).columnGap : null,
    splitCols: split ? getComputedStyle(split).gridTemplateColumns + " gap " + getComputedStyle(split).columnGap : null,
    grid2: grid ? lineX(grid.children[1]) : null,
    split2: split ? lineX(split.children[1]) : null,
    formHead: (() => { const h = document.querySelector("#contact-form-title"); return h ? { text: h.textContent.trim(), x: Math.round(h.getBoundingClientRect().x) } : null; })(),
    docW: document.documentElement.scrollWidth,
  };
});
console.log("CONTACT", JSON.stringify(contact));
await page.screenshot({ path: "shots/contact-1440.jpg", type: "jpeg", quality: 70 });

const phone = await browser.newPage({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
await phone.goto("http://localhost:4391/", { waitUntil: "networkidle" });
await phone.waitForTimeout(300);
const ph = await phone.evaluate(() => {
  const r = (el) => { const b = el.getBoundingClientRect(); return { y: Math.round(b.y), w: Math.round(b.width), h: Math.round(b.height), bottom: Math.round(b.bottom) }; };
  const card = document.querySelector(".tool-card");
  const primary = document.querySelector("[data-tool-primary]");
  return {
    tool: card ? r(card) : null,
    primary: primary ? r(primary) : null,
    docW: document.documentElement.scrollWidth,
    vw: window.innerWidth,
    h1: (() => { const h = document.querySelector("h1"); return h ? r(h) : null; })(),
  };
});
console.log("PHONE", JSON.stringify(ph));
await phone.screenshot({ path: "shots/home-390.jpg", type: "jpeg", quality: 70 });

await browser.close();
server.close();
