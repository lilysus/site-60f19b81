import http from "node:http"; import fs from "node:fs"; import path from "node:path";
import { chromium } from "playwright";
const DIST = "dist";
const mime = {".html":"text/html",".css":"text/css",".js":"text/javascript",".mjs":"text/javascript",".json":"application/json",".png":"image/png",".jpg":"image/jpeg",".jpeg":"image/jpeg",".svg":"image/svg+xml",".webp":"image/webp",".ico":"image/x-icon",".txt":"text/plain",".xml":"application/xml",".wasm":"application/wasm",".woff2":"font/woff2"};
const srv = http.createServer((req,res)=>{
  const u = decodeURIComponent((req.url||"/").split("?")[0]);
  let f = path.join(DIST, u);
  try { if (fs.statSync(f).isDirectory()) f = path.join(f,"index.html"); } catch { f = path.join(DIST, u.replace(/\/$/,"")+".html"); }
  try { const b = fs.readFileSync(f); res.writeHead(200,{"content-type":mime[path.extname(f)]||"application/octet-stream"}); res.end(b); }
  catch { res.writeHead(404); res.end("nf"); }
});
await new Promise(r=>srv.listen(4459, r));
const b = await chromium.launch();
const shot = async (url,w,h,name,full=false)=>{
  const p = await b.newPage({viewport:{width:w,height:h}});
  await p.goto("http://127.0.0.1:4459"+url,{waitUntil:"networkidle"});
  await p.waitForTimeout(400);
  await p.screenshot({path:"shots/"+name, type:"jpeg", quality:72, fullPage:full});
  await p.close();
};
await shot("/",1440,900,"home-1440.jpg");
await shot("/",390,844,"home-390.jpg");
await shot("/",1440,900,"home-1440-full.jpg",true);
await shot("/pricing/",1440,900,"pricing-1440.jpg");
await b.close(); srv.close();
console.log("SHOTS_DONE");
