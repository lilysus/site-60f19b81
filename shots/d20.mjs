import { chromium } from "playwright";
const BASE = "http://localhost:4392";
const routes = ["/", "/pricing/", "/contact/", "/privacy/", "/terms/"];
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
for (const r of routes) {
  await p.goto(BASE + r, { waitUntil: "load" });
  const out = await p.evaluate(() => {
    const norm = (s) => s.replace(/\s+/g, " ").trim();
    const paras = [...document.querySelectorAll("p, li")]
      .filter((el) => !el.closest("[data-tool-output], form, table, nav, footer, aside"))
      .map((el) => norm(el.innerText))
      .filter((t) => t.length > 12);
    const seen = new Map();
    const dups = [];
    for (const t of paras) { if (seen.has(t)) dups.push(t.slice(0, 90)); else seen.set(t, 1); }
    return dups;
  });
  console.log("DUP", r, JSON.stringify(out));
}
await p.goto(BASE + "/pricing/", { waitUntil: "load" });
const pr = await p.evaluate(() => {
  const txt = (el) => (el ? el.innerText.replace(/\s+/g, " ").trim() : null);
  const cards = [...document.querySelectorAll("[data-plan], .plan-card, article")].slice(0, 4).map((c) => ({
    id: c.getAttribute("data-plan") || c.className,
    text: c.innerText.replace(/\s+/g, " ").slice(0, 200),
  }));
  const big = [...document.querySelectorAll("*")].filter((e) => e.children.length === 0 && /^\$/.test(e.textContent.trim())).map((e) => ({ t: e.textContent.trim(), fs: getComputedStyle(e).fontSize }));
  return { cards, big, h1: txt(document.querySelector("h1")) };
});
console.log("PRICING", JSON.stringify(pr));
await p.goto(BASE + "/", { waitUntil: "load" });
const home = await p.evaluate(() => {
  const last = [...document.querySelectorAll("section.section")].pop();
  const link = last ? last.querySelector("a") : null;
  return { lastId: last?.id, lastLink: link ? { text: link.innerText, href: link.getAttribute("href") } : null };
});
console.log("HOME", JSON.stringify(home));
await b.close();
