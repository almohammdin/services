// Exclusively the standalone guest form. No Firebase response, link or
// authenticated dashboard document belongs in this offline cache.
const version='alnaseem-field-v2.1';
const files=['./','./index.html','./field.css?v=2.1','./field.js?v=2.1','./transport.js','./format.js','./smart.js?v=2','../mark.png','../../assets/hatta/fonts/sans-bold.woff2'];
const urls=new Set(files.map(path=>new URL(path,self.location.href).href));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(files.map(path=>new Request(new URL(path,self.location.href),{cache:'reload'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(k.startsWith('alnaseem-field-')&&k!==version)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);u.hash='';
 if(e.request.method!=='GET')return;
 if(!urls.has(u.href))return;
 e.respondWith(caches.open(version).then(async c=>await c.match(u.href)||fetch(e.request)));
});
