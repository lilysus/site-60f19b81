import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { chromium } from "playwright";
const ROOT = path.resolve("dist"); const PORT = 4494;
const MIME = { ".html":"text/html",".js":"text/javascript",".css":"text/css",".json":"application/json",".jpg":"image/jpeg",".png":"image/png",".svg":"image/svg+xml",".webp":"image/webp",".txt":"text/plain",".ics":"text/calendar",".woff2":"font/woff2" };
const srv = http.createServer((req,res)=>{ let u=decodeURIComponent(req.url.split("?")[0]);
  let f=path.join(ROOT,u); if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,"index.html");
  if(!fs.existsSync(f)){ res.writeHead(404,{"content-type":"text/html"}); return res.end("<h1>404</h1>"); }
  res.writeHead(200,{"content-type":MIME[path.extname(f)]||"application/octet-stream"}); fs.createReadStream(f).pipe(res); });
await new Promise(r=>srv.listen(PORT,r));
const b = await chromium.launch(); const pg = await b.newPage({ viewport:{width:1440,height:900} });
const out = {};
for (const r of ["/","/pricing/","/contact/","/privacy/","/terms/"]) {
  await pg.goto(`http://localhost:${PORT}${r}`, { waitUntil:"networkidle" });
  const d = await pg.evaluate(()=>{
    const seen = new Map(); const dups=[];
    document.querySelectorAll("p,li,dd,blockquote").forEach(el=>{
      if (el.closest("table,form,[data-tool-output],.foot,footer,nav,script")) return;
      const t=(el.innerText||"").replace(/\s+/g," ").trim(); if(t.length<12) return;
      const k=t.toLowerCase(); if(seen.has(k)) dups.push(t.slice(0,70)); else seen.set(k,1);
    });
    return { dups: [...new Set(dups)], docW: document.documentElement.scrollWidth, h: document.documentElement.scrollHeight };
  });
  out[r] = d;
}
await pg.goto(`http://localhost:${PORT}/pricing/`, { waitUntil:"networkidle" });
const pricing = await pg.evaluate(()=>{
  const vis = el => el && el.offsetParent !== null;
  const cards = [...document.querySelectorAll(".plan")].map(el=>({hidden:el.hidden, vis:vis(el), big:(el.querySelector(".plan-price,.price-figure,.price")||{}).textContent}));
  const fig = [...document.querySelectorAll(".plan-price,.price-figure,.price")].filter(vis).map(e=>({t:e.innerText.replace(/\s+/g," "), fs:getComputedStyle(e).fontSize}));
  const seg = [...document.querySelectorAll("button")].filter(e=>/月付|年付/.test(e.innerText)).map(e=>e.innerText+":"+vis(e));
  const cols = getComputedStyle(document.querySelector(".plans")).gridTemplateColumns;
  return { cards, fig, seg, cols };
});
await pg.screenshot({ path:"/tmp/pricing-1440.jpg", type:"jpeg", quality:70 });
await pg.setViewportSize({width:390,height:844}); await pg.goto(`http://localhost:${PORT}/pricing/`, { waitUntil:"networkidle" });
await pg.screenshot({ path:"/tmp/pricing-390.jpg", type:"jpeg", quality:70 });
console.log(JSON.stringify({out, pricing}, null, 1));
await b.close(); srv.close();
