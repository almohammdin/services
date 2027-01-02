import {previewFile,as64,from64,taskKey,randomId,seal,unseal,cleanPayload,returnAddress,unpackTask,normalizeBeds,applyRetailGuide,productMatchesRow} from './format.js?v=4.6.0';
import {acceptsCatalog,branchKey} from './branch-policy.js?v=1';
const root='projects/alnaseem-nurseries/databases/(default)/documents';
const endpoint='https://firestore.googleapis.com/v1/'+root;
const invalid='الرابط غير صالح أو تم إيقافه.',failStore='تعذر حفظ الجرد على الجهاز. لا تغلق الصفحة.';
const cred=/^#([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(location.hash);
const id=cred?.[1];
let key,flight,current,waiting=false,taskDB,generation;
// Session receipts are local to this invitation and never travel in the guide.
// Rotate the generation after a delivery to fence off stale edits from a second tab.
const stale='أعد فتح الرابط لبدء جرد جديد.';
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
  return {guide,box,rev:Number(doc.fields.rev?.integerValue)||0};
 }catch{return null}
}
async function cachedGuide(){
 try{
  const box=await local(s=>s.get(slot('guide')));
  if(box)return await unseal(key,'guide/'+id,box);
 }catch{}
 return null;
}
// Never replace a working offline directory with a malformed refresh, or
// an older revision returned by a second tab. Keep the original cipher slot.
async function cacheGuide({box,rev}){
 let newer=false;
 await local(s=>{
  const get=s.get(slot('guideRev'));
  get.onsuccess=()=>{
   if(get.result>rev){newer=true;return}
   s.put(box,slot('guide'));
   s.put(rev,slot('guideRev'));
  };
 }).catch(()=>{});
 return !newer;
}
function upgraded(data,guide){
 if(!guide)return;
 try{
  const copy={...data,products:[...data.products]};
  if(applyRetailGuide(copy,guide)&&acceptsCatalog(copy.site,copy.products))return copy;
 }catch{} // A malformed guide cannot invalidate an issued task or a draft.
}
// Geometry can refresh without changing the site, a fixed assignment or the
// set of assignable numbers. Old forms may already contain free-text plots.
function applyBeds(data,guide){
 const issued=normalizeBeds(data.farmBeds);
 let current=[];
 if(!data.followUp){
  try{current=normalizeBeds(guide?.farmBeds)}catch{} // A malformed refresh cannot erase the original.
 }
 const byNumber=new Map(current.map(b=>[b.number,b]));
 const choices=issued.length?issued.map(b=>byNumber.get(b.number)||b):current;
 data.farmBeds=choices.filter(b=>!data.bed||data.bed===b.number);
 data.legacyBeds=!issued.length&&!!data.farmBeds.length;
 if(issued.length&&!data.farmBeds.length)throw Error(invalid);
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
 try{data=unpackTask(await unseal(key,'task/'+id,box))}catch{throw Error(invalid)}
 if(!offline)await local(s=>s.put(box,slot('template')));
 const update=await hints;
 if(data.retail){
  const refreshed=upgraded(data,update?.guide);
  if(refreshed&&await cacheGuide(update))data=refreshed;
  else data=upgraded(data,await cachedGuide())||data;
  // Pre-split assignments may contain the other branch's entire catalog.
  // Hide it even when offline. Never discard a draft or an existing outbox.
  const blockedRetail=!acceptsCatalog(data.site,data.products)||
   (!!branchKey(data.site)&&!data.products.some(p=>p.productId));
  if(blockedRetail)data.products=[];
  return {...data,id,offline,blockedRetail};
 }
 const guide=update&&await cacheGuide(update)?update.guide:await cachedGuide();
 applyBeds(data,guide);
 for(const k of ['plants','photos','sizes','calipers','plantLabels','hiddenPlants'])if(Array.isArray(guide?.[k]))data[k]=guide[k];
 return {...data,id,offline};
}
async function received(rid){
 try{return !!(await remote('/countReceipts/'+rid,undefined,4500)).fields?.stored?.booleanValue}
 catch{return false}
}
// A shared link never lists other people's returns. Look up only the receipt
// stored on this device. A private review URL also works on another phone.
export async function findReturn(task){
 if(task!==current||!task.sent||!task.completedId)return null;
 const found=await lookupReturn(task.completedId);
 if(found||!task.earlier?.length)return found;
 // Check one earlier installment per pass, without slowing down long counts.
 const i=(task.returnCursor??task.earlier.length)-1;
 task.returnCursor=i||task.earlier.length;
 return lookupReturn(task.earlier[i]);
}
async function lookupReturn(receipt){
 let secret=cred[2];
 for(let depth=0;depth<12;depth++){
  const next=await returnAddress(secret,receipt);
  const cacheKey=next.id+'/template';
  let box;
  try{
   const doc=await remote('/countLinks/'+next.id,undefined,4800);
   if(!doc.fields?.active?.booleanValue)return null;
   box=from64(doc.fields.box.bytesValue);
  }catch(e){
   if(permanent(e))return null;
   box=await local(s=>s.get(cacheKey));
   if(!box)return null;
  }
  const childKey=await taskKey(next.secret);
  const f=unpackTask(await unseal(childKey,'task/'+next.id,box)).followUp;
  if(!f)return null;
  await local(s=>s.put(box,cacheKey)).catch(()=>{});
  const sent=await local(s=>s.get(next.id+'/outbox'));
  const answered=sent?(await unseal(childKey,next.id+'/outbox',sent)).sent:await received(f.responseId);
  if(answered){
   secret=next.secret;receipt=f.responseId;continue;
  }
  return {kind:f.kind,note:f.note,hash:'#'+next.id+'.'+next.secret};
 }
 return null;
}
// First visits arrive through a static preview. Restore its public path after
// validating the assignment so copying the address also works for legacy links.
function restorePreview(task){
 if(!task.site||location.hash!==cred?.[0])return;
 const url=new URL(previewFile(task),location.href);
 url.hash=location.hash;
 if(location.href!==url.href){
  try{history.replaceState(history.state,'',url.href)}catch{} // Some embedded browsers restrict History.
 }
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
 try{
  generation=await local(s=>s.get(slot('generation')));
  pending=await read('outbox');
 }catch{throw Error(failStore)}
 if(pending&&!pending.sent){
  current={id,pending:true,retail:!!pending.retail,offline:!navigator.onLine,followUp:!!pending.followUp};waiting=true;
  setTimeout(sync,50);
 }else{
  current=await getTemplate();current.sent=!!pending?.sent;current.completedId=pending?.rid;current.earlier=pending?.earlier;
  if(current.followUp&&!current.sent&&await received(current.followUp.responseId)){
   current.sent=true;current.completedId=current.followUp.responseId;
  }
 }
 restorePreview(current);
 return current;
}
export const loadDraft=()=>read('draft');
export async function saveDraft(task,draft){
 if(task!==current||task.pending||task.sent)return;
 const expected=generation,box=await seal(key,slot('draft'),draft);
 // A late save must not overwrite a queued count or repopulate a sent draft.
 let staleTab=false;
 await local(s=>{
  const marker=s.get(slot('marker')),version=s.get(slot('generation'));
  version.onsuccess=()=>{
   if(version.result!==expected){staleTab=true;return}
   if(!marker.result)s.put(box,slot('draft'));
  };
 });
 if(staleTab)throw Error(stale);
}
export const clearDraft=()=>remove('draft');
export async function newCount(task){
 if(task.followUp)throw Error(invalid);
 const fresh=await getTemplate(),nextGeneration=randomId();
 restorePreview(fresh);
 let conflict=false;
 await local(s=>{
  const intent=s.get(slot('marker'));
  intent.onsuccess=()=>{
   if(!intent.result||intent.result!==task.completedId){conflict=true;return}
   s.delete(slot('draft'));s.delete(slot('outbox'));s.delete(slot('marker'));
   s.delete(slot('sequence'));s.put(nextGeneration,slot('generation'));
  };
 });
 if(conflict)throw Error('أعد فتح الرابط لبدء جرد جديد.');
 if(fresh.retail)for(const k of ['retailV2','upgradedRetail','legacyProducts'])delete task[k];
 generation=nextGeneration;
 Object.assign(task,fresh,{sent:false,pending:false,earlier:[],returnCursor:0,completedId:undefined});waiting=false;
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
 // Rotate the encrypted outbox AND empty next draft in a single transaction.
 // A crash before rotation retries the same receipt. A crash after it resumes
 // with only the new quantities, including after a successful offline replay.
 const {rid,next,earlier=[]}=record;
 const value=next?await seal(key,slot('draft'),next):await seal(key,slot('outbox'),{sent:true,rid,earlier});
 const sequence=next?await seal(key,slot('sequence'),{...next,earlier:[...earlier,rid]}):null;
 let consumed=false;
 await local(s=>{
  const check=s.get(slot('marker'));
  check.onsuccess=()=>{
   if(check.result!==rid)return;
   consumed=true;
   s.put(rid,slot('generation'));
   if(next){
    s.put(value,slot('draft'));s.put(sequence,slot('sequence'));
    s.delete(slot('outbox'));s.delete(slot('marker'));
   }else{
    s.put(value,slot('outbox'));s.delete(slot('draft'));s.delete(slot('sequence'));
   }
  };
 });
 waiting=false;
 if(!consumed)throw Error(stale);
 generation=rid;
 if(next){
  Object.assign(current,{sent:false,pending:false});
  return {queued:false,continued:true,draft:next,reopen:!Array.isArray(current.products)};
 }
 Object.assign(current,{sent:true,pending:false,completedId:rid,earlier});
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
 if(!task.offline&&Date.now()-lastGuide<(task.blockedRetail?15000:60000))return;
 lastGuide=Date.now();refreshing=true;
 try{
  const fresh=await getTemplate();
  if(task!==current||task.pending||task.sent||fresh.offline)return;
  if(task.retail){
   // The original assignment must not undo a guide on a network failure.
   if(task.upgradedRetail&&!fresh.upgradedRetail||task.retailV2&&!fresh.retailV2)return;
   const keys=['products','legacyProducts','upgradedRetail','retailV2','blockedRetail'];
   const upgrade=keys.some(k=>JSON.stringify(task[k])!==JSON.stringify(fresh[k]));
   if(upgrade)for(const k of keys)task[k]=fresh[k];
   if(task.offline||upgrade){
    task.offline=false;
    window.dispatchEvent(new CustomEvent('count-hints'));
   }
   return;
  }
  const keys=['plants','photos','sizes','calipers','plantLabels','hiddenPlants','farmBeds','legacyBeds'];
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
// A worker may leave the first form open while the supervisor syncs the
// branch. Recheck foreground retail links without reloading an active editor.
setInterval(()=>{if(current?.retail&&current.blockedRetail)refresh()},20000);
setInterval(()=>{if(current?.retail&&!current.blockedRetail)refresh()},180000);
window.addEventListener('online',sync);
window.addEventListener('pageshow',sync);
window.addEventListener('focus',sync);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden&&navigator.onLine)sync()},16000);
export async function sendCount(task,data){
 if(current!==task||task.sent||task.pending)throw Error(stale);
 const expected=generation;
 if(task.retail){
  const currentProducts=new Map(task.products.map(p=>[p.productId||p.localId,p]));
  if(task.blockedRetail||data.rows.some(r=>(r.productId||r.localId)&&
    !productMatchesRow(currentProducts.get(r.productId||r.localId),r)))throw Error('تحقق من بيانات الجرد.');
 }
 // One receipt per returned request, even across devices and offline retries.
 const payload=cleanPayload(task,data),rid=task.followUp?.responseId||randomId();
 const box=await seal(key,'count/'+id+'/'+rid,payload);
 if(box.length>700000)throw Error('حجم الجرد كبير. قلل عدد البنود.');
 let next,earlier=[];
 if(task.retail&&!task.followUp){
  const seq=await read('sequence'),b=payload.batch;
  if(seq){
   if(seq.batch.session!==b?.session||seq.batch.index!==b.index||
      ['worker','site','date','bed'].some(k=>payload[k]!==seq[k]))throw Error(stale);
   earlier=seq.earlier;
  }else if(b?.index>1)throw Error(stale);
  if(b&&!b.final){
   const {worker,site,bed,date,rows}=payload,progress=seq?.batchProgress;
   const units=rows.reduce((n,r)=>n+Number(r.qty),progress?.units||0);
   if(!Number.isSafeInteger(units)||b.index>=999999)throw Error('تحقق من بيانات الجرد.');
   next={worker,site,bed,date,rows:[],batch:{session:b.session,index:b.index+1},
    batchProgress:{lines:(progress?.lines||0)+rows.length,units}};
  }
 }
 const pending=await seal(key,slot('outbox'),{rid,box:as64(box),retail:!!task.retail,followUp:!!task.followUp,next,earlier});
 let exists=false;
 await local(s=>{
  const check=s.get(slot('outbox')),version=s.get(slot('generation'));
  version.onsuccess=()=>{
   if(check.result||version.result!==expected){exists=true;return}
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
