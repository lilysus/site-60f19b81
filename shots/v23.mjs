import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { chromium } from "playwright";
const ROOT = path.resolve("dist");
const mime = { ".html":"text/html; charset=utf-8", ".js":"text/javascript", ".css":"text/css", ".json":"application/json", ".svg":"image/svg+xml", ".png":"image/png", ".jpg":"image/jpeg", ".webp":"image/webp", ".woff2":"font/woff2", ".txt":"text/plain", ".xml":"application/xml", ".ico":"image/x-icon" };
const srv = http.createServer((req,res)=>{ let p = decodeURIComponent(req.url.split("?")[0]); if (p.endsWith("/")) p += "index.html"; let f = path.join(ROOT,p); if (!fs.existsSync(f) || fs.statSync(f).isDirectory()) { f = path.join(ROOT,"404.html"); res.writeHead(404,{"content-type":"text/html"}); return res.end(fs.existsSync(f)?fs.readFileSync(f):"404"); } res.writeHead(200,{"content-type":mime[path.extname(f)]||"application/octet-stream"}); res.end(fs.readFileSync(f)); });
await new Promise(r=>srv.listen(4407,r));
const b = await chromium.launch();
for (const [w,h,tag] of [[1440,900,"1440"],[390,844,"390"]]) {
  const pg = await b.newPage({viewport:{width:w,height:h}});
  await pg.goto("http://localhost:4407/pricing/",{waitUntil:"networkidle"});
  await pg.screenshot({path:`shots/pricing-${tag}.jpg`, type:"jpeg", quality:70, fullPage: tag==="1440"?false:true});
  const info = await pg.evaluate(()=>{
    const q=s=>document.querySelector(s);
    const priceBig=[...document.querySelectorAll(".plan:not([hidden]) *")].filter(e=>/\$/.test(e.textContent||"") && e.children.length===0).map(e=>({t:e.textContent.trim().slice(0,40),fs:getComputedStyle(e).fontSize,cls:e.className}));
    const toggle=[...document.querySelectorAll("button")].filter(x=>/月付|年付|按月|按年/.test(x.textContent||"")).map(x=>({t:x.textContent.trim(),cls:x.className,aria:x.getAttribute("aria-pressed")}));
    return {priceBig, toggle, docW:document.documentElement.scrollWidth};
  });
  console.log(tag, JSON.stringify(info));
  await pg.close();
}
await b.close(); srv.close();
