importScripts('./queue.js?v=2');
const version='alnaseem-move-11',photoCache='alnaseem-move-photos';
const url=p=>new URL(p,self.location.href).href;
const files=[
 '../count/smart.js?v=4.2.4','../count/batches.js?v=4.2.4',
 '../count/smart.js?v=4.2.3','../count/batches.js?v=4.2.3',
 '../count/smart.js?v=4.2.2','../count/batches.js?v=4.2.2',
 '../count/smart.js?v=4.2.1','../count/batches.js?v=4.2.1',
 '../count/smart.js?v=4.2.0','../count/batches.js?v=4.2.0',
 '../count/field.css?v=3.7.0','../count/plants.css?v=4.1.0','../count/plants.js?v=4.1.0',
 '../count/product-match.js?v=1','../count/smart.js?v=4.1.0','../count/batches.js?v=4.1.0','../count/smart.js?v=3.7.0','../count/smart.js?v=4.0.4','../count/batches.js?v=4.0.4','../count/smart.js?v=4.0.5','../count/batches.js?v=4.0.5','../count/beds.js?v=1','../count/turf.webp','../count/grow-bags.webp','./photos.js?v=2','./photos.css?v=2',
 './','./screen.css?v=2','./mobile.js?v=3','./queue.js?v=2','./model.js?v=5','./words.js?v=2','../count/format.js?v=3.7.0','../count/units.js?v=3.7.0','../count/plant-data.js?v=3','../mark.png','../../assets/hatta/fonts/sans-bold.woff2',
 '../surface.css?v=1','../transitions.js?v=1','../vendor/motion-mini-15.0.4.js'].map(url);
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll(files.map(x=>new Request(x,{cache:'reload',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer'})));
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const k of await caches.keys())if(/^alnaseem-move-\d+$/.test(k)&&k!==version)await caches.delete(k);
 await self.clients.claim();
})()));
self.addEventListener('fetch',e=>{
 const r=e.request,u=new URL(r.url);
 if(r.method!=='GET'||u.origin!==self.location.origin)return;
 u.hash='';
 if(r.mode==='navigate'&&[url('./'),url('./index.html')].includes(u.origin+u.pathname))u.href=url('./');
 const photo=u.href.startsWith(url('../count/photos/'))&&/\/p[a-f0-9]+\.webp$/.test(u.pathname);
 if(!files.includes(u.href)&&!photo)return;
 e.respondWith((async()=>{
  const cache=await caches.open(photo?photoCache:version),cached=await cache.match(u.href);
  if(cached)return cached;
  const res=await fetch(r);
  if(res.ok&&photo)await cache.put(u.href,res.clone()).catch(()=>{});
  return res;
 })());
});
self.addEventListener('sync',e=>{
 if(e.tag==='alnaseem-movement-sync')e.waitUntil(self.moveQueue.flush().finally(async()=>{
  for(const c of await self.clients.matchAll({type:'window'}))if(c.url.startsWith(url('./')))c.postMessage('move-sync');
 }));
});
