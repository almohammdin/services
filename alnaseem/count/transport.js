import {as64,from64,taskKey,randomId,seal,unseal,cleanPayload} from './format.js?v=3.5.1';
const root='projects/alnaseem-nurseries/databases/(default)/documents';
const endpoint='https://firestore.googleapis.com/v1/'+root;
const invalid='الرابط غير صالح أو تم إيقافه.',failStore='تعذر حفظ الجرد على الجهاز. لا تغلق الصفحة.';
const cred=/^#([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(location.hash);
const id=cred?.[1];
let key,flight,current,waiting=false,taskDB;
const notify=detail=>window.dispatchEvent(new CustomEvent('count-sync',{detail}));
function db(){
 return taskDB??=new Promise((resolve,reject)=>{
  const req=indexedDB.open('alnaseem-field-v1',1);
  req.onupgradeneeded=()=>req.result.createObjectStore('v1');
  req.onerror=req.onblocked=()=>reject(Error(failStore));
  req.onsuccess=()=>{req.result.onversionchange=()=>req.result.close();resolve(req.result)};
 });
}
async function local(op){
 const store=await db();
 return new Promise((resolve,reject)=>{
  const tx=store.transaction('v1','readwrite');
  const result=op(tx.objectStore('v1'),tx);
  tx.oncomplete=()=>resolve(result?.result);
  tx.onabort=tx.onerror=()=>reject(Error(failStore));
 });
}
const slot=k=>id+'/'+k;
async function read(k){
 const v=await local(s=>s.get(slot(k)));
 return v?unseal(key,slot(k),v):null;
}
const remove=k=>local(s=>s.delete(slot(k)));
async function remote(suffix,body,limit=14000){
 if(navigator.onLine===false)throw Error('offline');
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),limit);
 try{
  const r=await fetch(endpoint+suffix,{method:body?'POST':'GET',body:body?JSON.stringify(body):undefined,
   headers:body?{'Content-Type':'application/json'}:{},credentials:'omit',referrerPolicy:'no-referrer',
   cache:'no-store',redirect:'error',signal:controller.signal});
  if(!r.ok)throw Object.assign(Error(invalid),{status:r.status});
  return await r.json();
 }finally{clearTimeout(timeout)}
}
function permanent(e){return e.status>=400&&e.status<500&&![408,429].includes(e.status)}
// Guests may read only the guide for an active invitation. It can supply
// suggestions and images, never the site, assigned rows, quantities or state.
async function getGuide(){
 try{
  const doc=await remote('/countGuides/'+id,undefined,4800);
  const box=from64(doc.fields.box.bytesValue);
  const guide=await unseal(key,'guide/'+id,box);
  await local(s=>s.put(box,slot('guide'))).catch(()=>{});
  return guide;
 }catch(e){
  if(e.status===404)return null;
  try{
   const box=await local(s=>s.get(slot('guide')));
   if(box)return await unseal(key,'guide/'+id,box);
  }catch{}
  return null;
 }
}
async function getTemplate(){
 const hints=getGuide();
 let box,offline=false;
 try{
  const doc=await remote('/countLinks/'+id);
  if(!doc.fields?.active?.booleanValue)throw Object.assign(Error(invalid),{status:403});
  box=from64(doc.fields.box.bytesValue);
 }catch(e){
  if(permanent(e))throw Error(invalid);
  box=await local(s=>s.get(slot('template')));offline=true;
  if(!box)throw Error('افتح الرابط أول مرة مع اتصال بالإنترنت.');
 }
 let data;
 try{data=await unseal(key,'task/'+id,box)}catch{throw Error(invalid)}
 if(!offline)await local(s=>s.put(box,slot('template')));
 const guide=await hints;
 for(const k of ['plants','photos','sizes','calipers'])if(Array.isArray(guide?.[k]))data[k]=guide[k];
 return {...data,id,offline};
}
export async function openTask(){
 if(!cred)throw Error(invalid);
 key=await taskKey(cred[2]);
 if(navigator.serviceWorker){
  const sw=navigator.serviceWorker;
  let control=sw.controller;
  sw.addEventListener?.('controllerchange',()=>{
   if(control&&control!==sw.controller)window.dispatchEvent(new CustomEvent('count-update'));
   control=sw.controller;
  });
  sw.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(reg=>{
   let last=Date.now();
   const check=()=>{if(navigator.onLine&&!document.hidden&&Date.now()-last>60000){
    last=Date.now();reg.update().catch(()=>{});
   }};
   window.addEventListener('online',check);
   document.addEventListener('visibilitychange',check);
   setInterval(check,300000);
  }).catch(()=>{});
 }
 let pending;
 try{pending=await read('outbox')}catch{throw Error(failStore)}
 if(pending&&!pending.sent){
  current={id,pending:true,offline:!navigator.onLine};waiting=true;
  setTimeout(sync,50);
 }else{
  current=await getTemplate();current.sent=!!pending?.sent;current.completedId=pending?.rid;
 }
 return current;
}
export const loadDraft=()=>read('draft');
export async function saveDraft(task,draft){
 if(task!==current||task.pending||task.sent)return;
 const box=await seal(key,slot('draft'),draft);
 // A late save must not overwrite a queued count or repopulate a sent draft.
 await local(s=>{
  const marker=s.get(slot('marker'));
  marker.onsuccess=()=>{if(!marker.result)s.put(box,slot('draft'))};
 });
}
export const clearDraft=()=>remove('draft');
export async function newCount(task){
 const fresh=await getTemplate();
 let conflict=false;
 await local(s=>{
  const intent=s.get(slot('marker'));
  intent.onsuccess=()=>{
   if(!intent.result||intent.result!==task.completedId){conflict=true;return}
   s.delete(slot('draft'));s.delete(slot('outbox'));s.delete(slot('marker'));
  };
 });
 if(conflict)throw Error('أعد فتح الرابط لبدء جرد جديد.');
 Object.assign(task,fresh,{sent:false,pending:false});waiting=false;
}
function commit({rid,box}){
 return remote(':commit',{writes:[
  {update:{name:root+'/countInbox/'+rid,fields:{link:{stringValue:id},state:{stringValue:'pending'},box:{bytesValue:box}}},
   updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}},
  {update:{name:root+'/countReceipts/'+rid,fields:{stored:{booleanValue:true}}},currentDocument:{exists:false}}
 ]});
}
async function flush(){
 const record=await read('outbox');
 if(record?.sent)return {queued:false};
 if(!record)throw Error('أعد فتح الرابط لبدء جرد جديد.');
 if(!navigator.onLine)return {queued:true};
 try{await commit(record)}
 catch(e){
  if(!permanent(e))return {queued:true};
  let receipt;
  try{receipt=await remote('/countReceipts/'+record.rid)}
  catch(err){if(!permanent(err))return {queued:true}}
  if(!receipt?.fields?.stored?.booleanValue)throw Error(e.status===403?'تم إيقاف الرابط. تواصل مع المدير.':'تعذر الإرسال. حاول مرة أخرى.');
 }
 // Replace only the matching intent. A second tab cannot consume a newer one.
 const marker=await seal(key,slot('outbox'),{sent:true,rid:record.rid});
 await local(s=>{
  const check=s.get(slot('marker'));
  check.onsuccess=()=>{if(check.result===record.rid){s.put(marker,slot('outbox'));s.delete(slot('draft'))}};
 });
 Object.assign(current,{sent:true,pending:false,completedId:record.rid});waiting=false;
 return {queued:false};
}
const push=()=>flight??=(flush().finally(()=>{flight=null}));
async function sync(){
 if(!waiting||flight)return;
 try{const result=await push();waiting=result.queued;notify(result)}
 catch(e){waiting=false;notify({error:e.message})}
}
let lastGuide=Date.now(),refreshing=false;
async function refresh(){
 const task=current;
 if(refreshing||!navigator.onLine||!task||task.pending||task.sent||document.hidden)return;
 if(!task.offline&&Date.now()-lastGuide<60000)return;
 lastGuide=Date.now();refreshing=true;
 try{
  const fresh=await getTemplate();
  if(task!==current||task.pending||task.sent||fresh.offline)return;
  const keys=['plants','photos','sizes','calipers'];
  const changed=task.offline||keys.some(k=>JSON.stringify(task[k])!==JSON.stringify(fresh[k]));
  if(changed){
   for(const k of keys)task[k]=fresh[k];
   task.offline=false;
   window.dispatchEvent(new CustomEvent('count-hints'));
  }
 }catch{}finally{refreshing=false}
}
window.addEventListener('online',refresh);
document.addEventListener('visibilitychange',refresh);
window.addEventListener('online',sync);
window.addEventListener('pageshow',sync);
window.addEventListener('focus',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden&&navigator.onLine)sync()},16000);
export async function sendCount(task,data){
 if(current!==task||task.sent)throw Error('أعد فتح الرابط لبدء جرد جديد.');
 const payload=cleanPayload(task,data),rid=randomId();
 const box=await seal(key,'count/'+id+'/'+rid,payload);
 if(box.length>700000)throw Error('حجم الجرد كبير. قلل عدد البنود.');
 const pending=await seal(key,slot('outbox'),{rid,box:as64(box)});
 let exists=false;
 await local(s=>{
  const check=s.get(slot('outbox'));
  check.onsuccess=()=>{
   if(check.result){exists=true;return}
   s.put(pending,slot('outbox'));s.put(rid,slot('marker'));
  };
 });
 if(exists)throw Error('أعد فتح الرابط لبدء جرد جديد.');
 task.pending=true;
 const result=await push();waiting=result.queued;
 if(waiting&&navigator.onLine)setTimeout(sync,2500);
 return result;
}
// Following a second invitation in the same tab must switch tasks as well.
window.addEventListener('hashchange',()=>location.reload());
