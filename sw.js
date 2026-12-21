/* Service worker: aplikasi tetap bisa dibuka tanpa internet. CV diganti setiap rilis (tools/version.py). */
const CV="iq-20261221140729";
const CORE=["./", "index.html", "common.css", "common.js", "kartu.css", "manifest.webmanifest", "version.json", "lib/adhan.js", "data/juzamma.json", "fonts/sch-400.woff2", "fonts/sch-700.woff2", "jilid4/fonts/sch-400.woff2", "jilid4/fonts/sch-700.woff2", "icons/icon-192.png", "icons/icon-512.png", "icons/icon-180.png", "jilid1/index.html", "jilid2/index.html", "jilid3/index.html", "jilid4/index.html", "menulis/index.html", "doa/index.html", "juzamma/index.html", "hafalan/index.html", "games/index.html", "buku/index.html"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CV).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==CV).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;const u=new URL(r.url);
 if(u.pathname.endsWith("/version.json"))return;
 const same=u.origin===location.origin,font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);
 if(!same&&!font)return;
 if(r.mode==="navigate"){e.respondWith(fetch(r).then(res=>{const cp=res.clone();caches.open(CV).then(c=>c.put(r,cp));return res}).catch(()=>caches.match(r,{ignoreSearch:true}).then(m=>m||caches.match("index.html"))));return}
 e.respondWith(caches.match(r).then(hit=>{const net=fetch(r).then(res=>{if(res&&(res.ok||res.type==="opaque")){const cp=res.clone();caches.open(CV).then(c=>c.put(r,cp))}return res}).catch(()=>hit);return hit||net}))});
