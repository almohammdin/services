// Exclusively the standalone guest form. No Firebase response, link or
// authenticated dashboard document belongs in this offline cache.
const version='alnaseem-field-v3.2',gallery='alnaseem-count-photos';
const root=new URL('./',self.location.href),shell=new URL('./?v=3.2',root);
const files=['./field.css?v=3','./field.js?v=3.2','./transport.js','./format.js','./smart.js?v=3.2','./plants.css?v=3.2','./plants.js?v=3.2','./plant-data.js?v=3','./credits.html','../mark.png','../../assets/hatta/fonts/sans-bold.woff2'];
const urls=new Set(files.map(path=>new URL(path,self.location.href).href));
const photos=new Set(["p0505d2fc4019","p09b22870f404","p0a70e8b6576c","p0ab24011c419","p0ddc9cd31743","p0eb7e33b9403","p0ee60f714ff9","p101a872af46c","p10b78295fdde","p126c8e898b72","p13a26d5b2bc7","p142e824b50f5","p17531c152117","p185078f2fea3","p1b4935eb7c21","p1d5aa179b1e5","p21c6ca30f005","p22458f93a243","p227aba21454d","p22a412138484","p22c2124c8098","p23563938854e","p27fb8e60c62b","p2973bb4d0e96","p2bd4ae32d76e","p322a5d1f7683","p344dac4a50e9","p38c80895012f","p3a175ed7217f","p40cabc6cc484","p42c724e22f43","p44fdb313b80a","p45a18db58153","p472cc1b73a5a","p4fbb0a2938c0","p5156cdfcde08","p52be7e89cdb6","p55bfb1bb7c6a","p571ed72abed7","p5784c3cd78e1","p5d8fb9bb0864","p5f8f7f90a93f","p601de1deed51","p60f559722bca","p631adc7d149c","p656439f1c60d","p657fffca72f7","p65f02ce783a5","p663530e2016b","p68385ff5014b","p6be65f261594","p6d5295a28871","p6d6481ec977d","p71f612a8f36c","p7b21937774cb","p7bf73093a668","p7d0f83096f03","p7fd52b040755","p8133ff73044d","p8283ba930ab2","p82da44f404d9","p82e2b082684b","p83d852738539","p8674786fa3c1","p86ec082cddb3","p87881a4f6e6a","p88dd22828c0b","p89f6bad09bd5","p8b28e00f9a50","p8cc0519de9a2","p8dddf574699b","p906d94b397e5","p924c606cb2cf","p92709d3c25fd","p937c9efdcb87","p952ab19af6d5","p970ef1045122","p971437632b07","p97a7c5183603","p9a0054624944","p9c45dfb98044","p9c8b7acfdda9","p9d2b2e7bf675","p9e41d1a05f24","p9f410e8728d1","p9f4a9e180c7a","pa3abaff1deb8","pa3b6185e1921","pa41079b9b441","pa68e492a05f4","pa82df9c3466b","pb2a167e8c6da","pb323e170cf96","pb44bef766f9a","pb47245f6b913","pb477f6161627","pb8bfb746413b","pbaedffa8f3fa","pbe8721816330","pc0e5be326f22","pc8ba47bd0403","pc951ee2c1af8","pc9b586bbf4ec","pceb73d7b11e2","pd058c030e113","pd1cc2f8f3e6e","pd65c2354203e","pd9a9bea94f57","pdd96005c1999","pdf5610e3153a","pdfae8af7b518","peb0ec619c171","pec24d43a9ca8","ped02234b1c38","pf09d4aca91cb","pf1486e64ec36","pf205b02f31d2","pf25d9b981aff","pf4f4db1793bf","pf65e5c4b585b","pf9714e813fd3","pfafdf411845a","pfb91b79173ac","pfd72f7d15c6e","pfe0d6ffe4acf"].map(id=>new URL('./photos/'+id+'.webp',self.location.href).href));
// Stage one known-good shell for both old and new invitations. A CDN may
// still return the previous document while the new modules propagate.
const currentHTML=html=>['./field.js?v=3.2','./field.css?v=3','./plants.css?v=3.2'].every(path=>html.includes('"'+path+'"'));
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(version);
 await cache.addAll([shell.href,...urls].map(url=>new Request(url,{cache:'reload'})));
 const read=async path=>(await cache.match(new URL(path,root).href)).text();
 const [html,entry,picker]=await Promise.all([read(shell.href),read('./field.js?v=3.2'),read('./plants.js?v=3.2')]);
 if(!currentHTML(html)||!entry.includes('./plants.js?v=3.2')||![entry,picker].every(js=>js.includes('./smart.js?v=3.2'))){
  throw Error('Incomplete count form release');
 }
 await self.skipWaiting();
})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 // Older workers stored the photos alongside the HTML. Move only known,
 // immutable photos. If storage is full, leave the original cache readable.
 for(const k of await caches.keys()){
  if(!k.startsWith('alnaseem-field-v')||k===version)continue;
  try{
   const old=await caches.open(k),guide=await caches.open(gallery);
   await Promise.all((await old.keys()).filter(req=>photos.has(req.url)).map(async req=>{
    if(await guide.match(req.url))return;
    const image=await old.match(req);
    if(image?.ok)await guide.put(req.url,image);
   }));
   await caches.delete(k);
  }catch{}
 }
 await self.clients.claim();
})()));
let warming;
self.addEventListener('message',e=>{
 if(e.data!=='cache-plant-photos')return;
 e.waitUntil(warming??=warmPhotos().finally(()=>{warming=null}));
});
async function warmPhotos(){
 // Cache the small public guide separately. A missing photo must never
 // prevent installation or interrupt saving a draft on a slow connection.
 const cache=await caches.open(gallery),queue=[...photos];
 async function preload(){
  while(queue.length){
   const url=queue.shift();
   try{if(!(await caches.match(url)))await cache.add(new Request(url,{referrerPolicy:'no-referrer'}))}catch{}
  }
 }
 await Promise.all(Array.from({length:5},preload));
}
async function navigation(url){
 const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),3000);
 try{
  const response=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:controller.signal});
  if(response.ok&&currentHTML(await response.clone().text()))return response;
 }catch{}finally{clearTimeout(timer)}
 // Never replace just the cached HTML with a document from another release.
 return (await caches.open(version)).match(shell.href);
}
self.addEventListener('fetch',e=>{
 const u=new URL(e.request.url);u.hash='';
 if(e.request.method!=='GET')return;
 if(u.origin===root.origin&&(u.pathname===root.pathname||u.pathname===root.pathname+'index.html')&&(!u.search||u.search===shell.search)){
  e.respondWith(navigation(u.href));return;
 }
 if(photos.has(u.href)){
  e.respondWith((async()=>{
   const cache=await caches.open(gallery),saved=await caches.match(u.href);
   if(saved)return saved;
   const response=await fetch(e.request);
   if(response.ok)await cache.put(u.href,response.clone()).catch(()=>{});
   return response;
  })());return;
 }
 if(!urls.has(u.href))return;
 e.respondWith(caches.open(version).then(async c=>await c.match(u.href)||fetch(e.request)));
});
