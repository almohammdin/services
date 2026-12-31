'use strict';
// This store has no report keys, sign-in credentials or write capability.
// Only the opt-in, last verified account can open its read-only field copy.
window.NaseemDevice = function({root,client,logout,onLost,resync,retry,activity}) {
 const $=s=>document.querySelector(s);
 const pref='alnaseem.device.v1';
 const load=()=>{
  try{
   const entry=JSON.parse(localStorage.getItem(pref));
   if(entry?.uid && entry?.id)return entry;
  }catch{}
  return null;
 };
 let remembered=load(),revision=0,savedAt='',saveError=false,swReady=false,swFailed=false;
 let authorized=null,offline,dialog,notice,announce=false;
 const trusted=()=>!!remembered&&remembered.uid===client()?.uid()&&remembered.id===load()?.id;
 const standalone=matchMedia('(display-mode: standalone)').matches||navigator.standalone;
 const checkbox=document.createElement('label');
 checkbox.className='ns-personal';
 checkbox.innerHTML='<input type="checkbox" autocomplete="off"><span><strong>هذا جهازي الشخصي</strong><small>حفظ الدخول ونسخة للقراءة دون إنترنت</small></span>';
 const input=checkbox.querySelector('input');
 const install=document.createElement('button');
 install.type='button';install.className='ns-install';install.textContent='تثبيت تطبيق النسيم';
 install.hidden=!!standalone;
 install.onclick=()=>settings(false);
 $('#go').after(checkbox,install);
 function setupWorker(){
  if(!('serviceWorker' in navigator)){swFailed=true;return}
  const script=new URL('sw.js',root).href;
  navigator.serviceWorker.register(script,{scope:root.href,updateViaCache:'none'}).then(reg=>{
   const update=()=>{
    swReady=reg.active?.state==='activated'&&reg.active.scriptURL===script;
    swFailed=!swReady&&!reg.installing&&!reg.waiting&&!reg.active;
    report();
   };
   update();
   const worker=reg.installing||reg.waiting||reg.active;
   worker?.addEventListener('statechange',update);
   navigator.serviceWorker.ready.then(update);
  }).catch(()=>{swFailed=true;report()});
 }
 setupWorker();
 window.addEventListener('online',()=>{if(!swReady)setupWorker()});

 // Await the transaction, not just the individual write. Keep this store
 // independent of encrypted inventory drafts awaiting upload.
 function store(id,mode,value){
  return new Promise((resolve,reject)=>{
   const req=indexedDB.open('alnaseem-device-v1',1);
   req.onupgradeneeded=()=>req.result.createObjectStore('field');
   req.onerror=()=>reject(req.error);
   req.onsuccess=()=>{
    const db=req.result;
    try{
     const tx=db.transaction('field',mode==='get'?'readonly':'readwrite');
     const table=tx.objectStore('field');
     const job=mode==='put'?table.put(value,id):table[mode](id);
     tx.oncomplete=()=>resolve(job.result);
     tx.onabort=()=>reject(tx.error);
    }catch(e){reject(e)}
    finally{db.close()}
   };
  });
 }
 const bytes=s=>new TextEncoder().encode(s);
 const cipher=(iv,entry)=>({name:'AES-GCM',iv,additionalData:bytes(JSON.stringify([entry.id,entry.uid,entry.scope]))});
 async function save(snapshot){
  if(!trusted()||!authorized||!snapshot||snapshot.at===savedAt&&!saveError)return;
  const entry=remembered,seq=++revision;
  const active=()=>seq===revision&&trusted()&&!!authorized;
  try{
   const key=await crypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']);
   const iv=crypto.getRandomValues(new Uint8Array(12));
   const box=await crypto.subtle.encrypt(cipher(iv,entry),key,bytes(JSON.stringify(snapshot)));
   if(!active())return;
   await store(entry.id,'put',{key,iv,box});
   if(active()){savedAt=snapshot.at;saveError=false}
  }catch{if(active())saveError=true}
  report();
 }
 function clearView(){
  offline?.remove();offline=null;
  dialog?.remove();dialog=null;
 }
 function suspend(keepOffline=false){
  authorized=null;revision++;announce=false;notice?.remove();
  if(!keepOffline)clearView();
 }
 function forget(){
  const entry=remembered;
  suspend();remembered=null;input.checked=false;savedAt='';saveError=false;
  if(!entry)return;
  try{if(load()?.id===entry.id)localStorage.removeItem(pref)}catch{}
  store(entry.id,'delete').catch(()=>{});
 }
 function watch(){
  if(remembered&&remembered.id!==load()?.id){
   suspend();remembered=null;
   onLost();
  }
 }
 window.addEventListener('storage',e=>{if(e.key===pref||e.key===null)watch()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)watch()});
 const scopeOf=grant=>grant.canImport?'desk:'+(grant.workspaceId||grant.uid):'sites';
 async function enable(){
  const identity=authorized;
  if(!identity||identity.uid!==client()?.uid())return false;
  try{
   const entry={...identity,id:crypto.randomUUID()};
   if(load())throw Error('profile changed');
   await client().persist(true);
   if(authorized!==identity||client().uid()!==identity.uid||load())throw Error('profile changed');
   localStorage.setItem(pref,JSON.stringify(entry));
   remembered=entry;input.checked=true;announce=true;
   navigator.storage?.persist?.().catch(()=>{});
   return true;
  }catch{
   if(client()?.uid()===identity.uid)await client().persist(false).catch(()=>{});
   return false;
  }
 }
 async function accept(grant,selected){
  const scope=scopeOf(grant);
  if(remembered&&(!trusted()||remembered.scope!==scope)){
   forget();await client().persist(false);
  }
  authorized={uid:grant.uid,scope};
  if(selected&&!trusted())return enable();
  return true;
 }
 async function showOffline(){
  if(!trusted()||!window.NaseemOffline)return;
  if(offline){$('#gate').hidden=true;return}
  const entry=remembered,seq=revision;
  try{
   const record=await store(entry.id,'get');
   if(!record)return;
   const data=await crypto.subtle.decrypt(cipher(record.iv,entry),record.key,record.box);
   const snapshot=JSON.parse(new TextDecoder().decode(data));
   if(seq!==revision||!trusted()||offline||authorized||!$('#app').hidden)return;
   offline=document.createElement('section');offline.id='nsOffline';
   window.NaseemOffline(offline,snapshot,{retry:()=>{
    if(navigator.onLine)retry();
    else toast('الجهاز غير متصل. سنعيد الاتصال تلقائيا.');
   },logout});
   $('#gate').hidden=true;
   document.body.append(offline);
   document.title='النسيم | دون اتصال';
  }catch{offline?.remove();offline=null;$('#gate').hidden=false}
 }
 function toast(text){
  notice?.remove();
  const el=notice=document.createElement('div');
  el.className='ns-device-toast';el.setAttribute('role','status');el.textContent=text;
  document.body.append(el);
  setTimeout(()=>el.remove(),4500);
 }
 function report(){
  if(announce&&trusted()&&(swFailed||saveError||swReady&&savedAt)){
   announce=false;
   if(!dialog?.open)toast(swFailed||saveError?'الدخول محفوظ. تعذر تجهيز النسخة دون إنترنت.':'تم حفظ الدخول · النسيم جاهز دون إنترنت');
  }
  const msg=dialog?.querySelector('[data-device-state]');
  if(!msg)return;
  msg.textContent=swFailed?'تعذر تجهيز التطبيق دون إنترنت. أعد فتحه عند الاتصال.':
   !swReady?'جار تجهيز التطبيق…':!trusted()?'الحفظ متوقف. تنتهي الجلسة بعد 30 دقيقة من الخمول.':
   saveError?'الدخول محفوظ. تعذر تحديث النسخة على الجهاز.':!savedAt?'الدخول محفوظ. بانتظار المزامنة…':
   'جاهز دون إنترنت · '+new Date(savedAt).toLocaleString('ar-SA-u-ca-gregory-nu-latn',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Riyadh'});
 }
 function settings(signed,warning=''){
  if(dialog?.open)return;
  const panel=dialog=document.createElement('dialog');
  panel.className='ns-device-dialog';
  panel.setAttribute('aria-labelledby','ns-device-title');
  panel.innerHTML='<div class="ns-device-head"><img width="48" height="48" alt=""><h2 id="ns-device-title">تطبيق النسيم</h2><button type="button" aria-label="إغلاق">×</button></div>'+
   (signed?'<label class="ns-personal"><input type="checkbox"><span><strong>هذا جهازي الشخصي</strong><small>حفظ الدخول ونسخة للقراءة دون إنترنت</small></span></label><p data-device-state role="status"></p><p class="ns-device-error" role="alert"></p><p>تسجيل الخروج يمسح نسخة القراءة من هذا الجهاز.</p>':'')+
   (!standalone?'<h3>التثبيت من سفاري</h3><p><b>الآيفون</b> · من «مشاركة» اختر «إضافة إلى الشاشة الرئيسية» ثم شغل «فتح كتطبيق ويب» واضغط «إضافة».</p><p><b>الماك</b> · من «ملف» اختر «الإضافة إلى شريط الأيقونات» ثم «إضافة».</p><p>افتح الأيقونة وأنت متصل واختر «هذا جهازي الشخصي» عند الدخول.</p>':'');
  panel.querySelector('img').src=new URL('icon-180.png',root);
  panel.querySelector('button').onclick=()=>panel.close();
  panel.onclose=()=>{panel.remove();if(dialog===panel)dialog=null};
  document.body.append(panel);
  if(signed){
   const toggle=panel.querySelector('input'),error=panel.querySelector('[role=alert]');
   error.textContent=warning;
   toggle.checked=trusted();
   toggle.onchange=async()=>{
    toggle.disabled=true;error.textContent='';
    try{
     if(toggle.checked){
      if(await enable())resync();
      else error.textContent='تعذر حفظ الدخول. تحقق من السماح بالتخزين على جهازك.';
     }else{
      const identity=authorized;
      await client().persist(false);
      activity();
      forget();authorized=identity;
      return;
     }
    }catch{error.textContent='لم يتغير إعداد الحفظ. أعد المحاولة أو سجل الخروج.'}
    finally{toggle.checked=trusted();toggle.disabled=false;report()}
   };
   report();
  }
  panel.showModal();
 }
 function mount(area){
  const button=document.createElement('button');
  button.type='button';button.className='ns-device-link';
  button.innerHTML='<img width="23" height="23" alt=""><span>التطبيق وحفظ الدخول</span>';
  button.querySelector('img').src=new URL('icon-180.png',root);
  button.onclick=()=>settings(true);
  area.append(button);
 }
 return {clearView,owner:()=>remembered?.uid||'',trusted,accept,forget,suspend,showOffline,mount,save,
  selected:()=>input.checked,
  busy(value){
   checkbox.hidden=value||!!remembered;install.hidden=value||!!standalone;
   const btn=offline?.querySelector('.ns-off-status button');
   if(btn){btn.disabled=value;btn.textContent=value?'جار الاتصال…':'إعادة الاتصال'}
  },
  warn(){settings(true,'تعذر حفظ الدخول على هذا الجهاز. الجلسة الحالية مؤقتة.')},
  get savedAt(){return savedAt}
 };
};
