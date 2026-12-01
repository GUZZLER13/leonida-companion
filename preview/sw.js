/* Version replaced by server with hash of the full app shell. */
const VERSION="__LEONIDA_BUILD__",CACHE="leonida-shell-"+VERSION,DATA="leonida-data-v1";
const SHELL=["/","/index.html","/companion-app.js","/point-guide.js","/manifest.webmanifest","/icon-192.png","/icon-512.png","/icon-palm-v1-192.png","/icon-palm-v1-512.png","/manual-map-model.js","/manual-map-app.js","/nearby-model.js","/money-journal.js","/circuit-model.js","/personal-store.js","/vector-map.js","/neon-map.js","/pwa.js","/art-hero.webp","/art-vehicles.webp","/art-secrets.webp","/art-weapons.webp","/art-collection.webp","/art-money.webp","/art-activities.webp","/art-credits.json"];
const MEDIA="leonida-media-v1",MEDIA_LIMIT=120;
const CATALOGS=["/landmark-catalog.json","/activity-catalog.json","/geography.json","/game-tiles/manifest.json","/media-catalog.json"];
self.addEventListener("install",e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL.map(x=>new Request(x,{cache:"reload"}))))));
self.addEventListener("activate",e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith("leonida-shell-")&&k!==CACHE)await caches.delete(k);await self.clients.claim()})()));
self.addEventListener("message",e=>{if(e.data?.type==="activate")self.skipWaiting()});
self.addEventListener("fetch",e=>{
 const r=e.request,u=new URL(r.url);if(r.method!=="GET"||u.origin!==self.location.origin||r.headers.has("Range"))return;
 if(r.mode==="navigate"||SHELL.includes(u.pathname)){e.respondWith((async()=>{let c=await caches.open(CACHE);return await c.match(r.mode==="navigate"?"/":u.pathname)||fetch(r)})());return}
 if(/^\/media\/[a-f0-9]{64}\.(webp|jpg|png)$/.test(u.pathname)){e.respondWith((async()=>{const c=await caches.open(MEDIA),cached=await c.match(r);if(cached)return cached;const response=await fetch(r);if(response.ok&&/^image\//.test(response.headers.get("content-type")||"")){try{await c.put(r,response.clone());const keys=await c.keys();for(const key of keys.slice(0,Math.max(0,keys.length-MEDIA_LIMIT)))await c.delete(key)}catch{}}return response})());return}
 if(CATALOGS.includes(u.pathname))e.respondWith((async()=>{let c=await caches.open(DATA);try{let response=await fetch(r,{cache:"no-store"});if(!response.ok)throw Error("HTTP");await c.put(u.pathname,response.clone());return response}catch{return await c.match(u.pathname)||Response.error()}})());
});
