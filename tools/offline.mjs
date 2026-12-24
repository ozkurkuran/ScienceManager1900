import { copyFileSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { join } from "node:path";
// Same rule as apps/web/vite.config.ts.
const base = (process.env.SITE_BASE ?? "").replace(/\/*$/, "") + "/";
const dir = "apps/web/dist/";
function walk(rel) {
  const out = [];
  for (const name of readdirSync(join(dir, rel))) {
    const next = rel + "/" + name;
    if (statSync(join(dir, next)).isDirectory()) out.push(...walk(next));
    else out.push(base + next);
  }
  return out;
}
const assets = walk("assets");
// Only link previews load the share image; players do not need it offline.
const page = base + "index.html";
const list = [base, page, ...assets.filter((name) => name !== base + "assets/share.png")];
// The cache name changes with every build because hashed asset names change.
const name = "sm-" + [...assets].sort().join(",").split("").reduce((h, c) => Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0, 2166136261).toString(36);
writeFileSync(
  dir + "sw.js",
  `
const cache=${JSON.stringify(name)}
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(${JSON.stringify(list)})).then(()=>self.skipWaiting()))
self.onactivate=e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('sm-')&&n!==cache).map(n=>caches.delete(n)))).then(()=>self.clients.claim()))
self.onfetch=e=>{
  const r=e.request
  if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return
  if(r.mode==='navigate'){
    // Page: network first so a new release is seen at once; the cached page keeps offline play working.
    // robots.txt, the sitemap and error pages must not replace that cached page.
    e.respondWith(fetch(r).then(res=>{if(!res.ok||!(res.headers.get('content-type')||'').includes('text/html'))return res;const copy=res.clone();caches.open(cache).then(c=>c.put(${JSON.stringify(page)},copy));return res}).catch(()=>caches.open(cache).then(c=>c.match(${JSON.stringify(page)}))))
    return
  }
  // Hashed assets never change: cache first.
  e.respondWith(caches.open(cache).then(async c=>await c.match(r,{ignoreSearch:true,ignoreVary:true})||fetch(r)))
}
`,
);

// A static host such as GitHub Pages has no rewrite rule for "/play".
mkdirSync(dir + "play", { recursive: true });
copyFileSync(dir + "index.html", dir + "play/index.html");
