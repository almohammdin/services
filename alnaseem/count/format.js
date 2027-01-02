import {checkedBatches} from './batches.js?v=4.5.0';
import * as U from './units.js?v=3.7.0';
// Shared, versioned envelope. The URL fragment holds the task secret, never the
// manager's workspace key. Only ciphertext and opaque identifiers go to storage.
const enc=new TextEncoder(),dec=new TextDecoder();
export const hex=bytes=>Array.from(bytes,n=>n.toString(16).padStart(2,'0')).join('');
export const randomId=()=>hex(crypto.getRandomValues(new Uint8Array(32)));
export const validId=s=>typeof s==='string'&&/^[0-9a-f]{64}$/.test(s);
export function as64(bytes){
 let s='';
 for(let i=0;i<bytes.length;i+=8192)s+=String.fromCharCode(...bytes.subarray(i,i+8192));
 return btoa(s);
}
export const from64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
export async function taskKey(secret){
 if(!validId(secret))throw Error('الرابط غير صالح أو تم إيقافه.');
 const bytes=Uint8Array.from(secret.match(/../g),s=>parseInt(s,16));
 return crypto.subtle.importKey('raw',bytes,'AES-GCM',false,['encrypt','decrypt']);
}
const aad=purpose=>enc.encode('alnaseem/field/v1/'+purpose);
// Only the submitting device (its private receipt + the invitation secret)
// and the manager can locate a follow-up. Never publish it in shared hints.
export async function returnAddress(secret,receipt){
 ensure(validId(secret)&&validId(receipt));
 const material=await crypto.subtle.importKey('raw',enc.encode(secret),'HKDF',false,['deriveBits']);
 const bytes=new Uint8Array(await crypto.subtle.deriveBits({
  name:'HKDF',hash:'SHA-256',salt:enc.encode(receipt),info:aad('return')
 },material,512));
 return {id:hex(bytes.slice(0,32)),secret:hex(bytes.slice(32))};
}
// Only the assigned farm's numbers, labels and relative drawing coordinates
// travel in an invitation. Never include stock, usage, prices or manager notes.
export function normalizeBeds(value){
 if(value==null)return [];
 ensure(Array.isArray(value));
 const seen=new Set();
 return value.map(row=>{
  const number=line(row.number,8,true),name=line(row.name??'',96);
  ensure(/^[1-9]\d{0,7}$/.test(number)&&!seen.has(number));
  seen.add(number);
  ensure(Array.isArray(row.points)&&row.points.length>=3&&row.points.length<=24);
  const points=row.points.map(pair=>{
   ensure(Array.isArray(pair)&&pair.length===2);
   const [x,y]=pair;
   ensure(Number.isFinite(x)&&Number.isFinite(y)&&x>=0&&x<=840&&y>=0&&y<=600);
   return [x,y];
  });
  return {number,name,points};
 });
}
// The manager and the field form use the same public landing pages. Never
// derive a path from free text, a private label, an invitation id or a key.
const branchPages=new Map([
 ['الخيف','branch-khayf.html'],['الشرائع','branch-sharai.html'],['الراشدية','branch-rashidiyah.html']
]);
export function previewFile(task){
 if(task.followUp)return 'review.html';
 if(task.bed)return 'section.html';
 if(!task.retail)return 'general.html';
 const name=String(task.site||'').normalize('NFC').trim().replace(/^(?:فرع|مشتل)\s+/,'');
 return branchPages.get(name)||'branch.html';
}
export function unpackTask(task){
 // legacyBeds is a runtime hint added by the transport for pre-map drafts only.
 delete task.legacyBeds;
 if(task.farmBeds!=null){
  const beds=normalizeBeds(task.farmBeds);
  task.farmBeds=task.bed?beds.filter(b=>b.number===task.bed):beds;
  ensure(!beds.length||task.farmBeds.length>0);
 }
 if(task.retail===true){
  ensure(task.rows?.length===0&&!task.farmBeds?.length&&!task.followUp?.fixed);
  task.products=retailProducts(task.products);
  if(task.legacyProducts!=null)task.legacyProducts=mergeLegacyProducts(task.products,task.legacyProducts);
 }else ensure(task.retail==null||task.retail===false);
 const f=task.followUp;
 if(!f)return task;
 ensure(['edit','confirm'].includes(f.kind)&&validId(f.responseId));
 ensure(Number.isInteger(f.fixed)&&f.fixed>=0&&Array.isArray(f.data.rows)&&f.fixed<=f.data.rows.length);
 // Rebuild the original locked prefix without storing a second copy. Keep
 // the measured diameter and plot in the editable draft, not in the preset.
 const rows=f.data.rows.slice(0,f.fixed).map(r=>normalizeRow({...r,diameter:r.originalDiameter??r.diameter},true));
 const result={...task,rows};
 result.followUp={...f,note:line(f.note,360,true),data:cleanPayload(result,f.data)};
 return result;
}
export async function seal(key,purpose,data){
 const iv=crypto.getRandomValues(new Uint8Array(12));
 const body=await crypto.subtle.encrypt({name:'AES-GCM',iv,additionalData:aad(purpose)},key,enc.encode(JSON.stringify(data)));
 const out=new Uint8Array(12+body.byteLength);
 out.set(iv);out.set(new Uint8Array(body),12);return out;
}
export async function unseal(key,purpose,box){
 const data=await crypto.subtle.decrypt({name:'AES-GCM',iv:box.subarray(0,12),additionalData:aad(purpose)},key,box.subarray(12));
 return JSON.parse(dec.decode(data));
}
function ensure(ok){if(!ok)throw Error('تحقق من بيانات الجرد.')}
export function line(value,max,required=false){
 ensure(typeof value==='string'&&!/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(value));
 const s=value.normalize('NFC').trim().replace(/\s+/g,' ');
 ensure(s.length<=max&&(!required||s.length>0));return s;
}
export function normalizeRow(r,fixed){
 const name=line(r.name,96,true),pot=line(r.pot,64,!fixed),barcode=line(r.barcode,64);
 const height=line(r.height,24),diameter=line(r.diameter,24);
 if(U.area({pot})){
  ensure(!diameter&&!height&&(fixed||U.isTurf(name)));
  return {name:fixed?name:U.turf,pot:U.areaUnit,diameter:'',height:'',barcode,spec:'area',area:true};
 }
 ensure(r.spec!=='area'&&!r.area&&!/متر مربع|م²|m²/i.test(pot));
 if(!fixed)ensure(!U.invalidProduction(pot));
 if(!fixed)for(const v of [height,diameter])ensure(!v||(v.length<=10&&/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(v)));
 const spec=diameter?(height?'both':'diameter'):(height?'height':'pot');
 return {name,pot:fixed?pot:U.productionCode(pot)||pot,diameter,height,barcode,spec};
}
// Keep the source identifiers as text. A locally approved suggestion has
// only a local reference until the branch supplies a matching source record.
export function retailProducts(products){
 ensure(Array.isArray(products)&&products.length<=5000);
 const ids=new Set(),codes=new Set(),bars=new Set();
 return products.map(p=>{
  const productId=line(p.productId??'',64),localId=line(p.localId??'',64);
  const name=line(p.name,160,true),serial=line(p.serial??'',64),barcode=line(p.barcode??'',64);
  const id=productId||localId;
  ensure(productId?(!localId&&serial):(/^[a-f0-9]{32}$/.test(localId)&&!serial));
  ensure(!ids.has(id)&&(!serial||!codes.has(serial))&&(!barcode||!bars.has(barcode)));
  ids.add(id);if(serial)codes.add(serial);if(barcode)bars.add(barcode);
  return {productId,name,serial,barcode,...(localId?{localId,pot:line(p.pot??'',64)}:{})};
 });
}
// Historical submissions can have the same ID with a different label, code
// or barcode. Normalize each prior entry, retaining distinct versions only.
const identityOf=p=>JSON.stringify([p.productId,p.localId||'',p.name,p.serial,p.pot||'',p.barcode||'']);
export function mergeLegacyProducts(current,...formerLists){
 const seen=new Set(current.map(identityOf)),old=[];
 for(const list of formerLists){
  if(list==null)continue;
  ensure(Array.isArray(list)&&list.length<=15000);
  for(const value of list){
   const [p]=retailProducts([value]),id=identityOf(p);
   if(!seen.has(id)){seen.add(id);old.push(p)}
  }
 }
 ensure(old.length<=15000);
 return old;
}
export function productMatchesRow(product,row){
 return !!product&&product.productId===(row.productId||'')&&(product.localId||'')===(row.localId||'')&&
  product.name===row.name&&product.serial===(row.serial||'')&&(product.pot||'')===(row.pot||'')&&
  (!product.barcode||product.barcode===row.barcode);
}
// An authenticated v2 guide replaces only the directory. The assignment,
// private return and drafts retain their original fields and quantities.
export function applyRetailGuide(task,guide){
 if(!task.retail||!guide)return false;
 if(guide.kind==='retail-v2'){
  ensure(guide.site===task.site);
  const products=retailProducts(guide.products);
  ensure(products.some(p=>p.productId));
  const legacyProducts=mergeLegacyProducts(products,task.products,task.legacyProducts,guide.legacyProducts);
  Object.assign(task,{products,legacyProducts,upgradedRetail:true,retailV2:true});
  return true;
 }
 // v1 was an initial directory for empty, non-return assignments only.
 if(task.followUp||task.products.length||task.retailV2)return false;
 ensure(guide.kind==='retail-v1'&&guide.site===task.site);
 const products=retailProducts(guide.products);
 ensure(products.length&&products.every(p=>p.productId));
 task.products.push(...products);
 task.upgradedRetail=true;
 return true;
}
function retailRows(task,items){
 const products=retailProducts(task.products);
 const byId=new Map(products.map(p=>[p.productId||p.localId,p]));
 const previous=new Map();
 for(const p of task.legacyProducts||[]){
  const id=p.productId||p.localId;
  if(!previous.has(id))previous.set(id,[]);
  previous.get(id).push(p);
 }
 const bars=new Map(products.filter(p=>p.barcode).map(p=>[p.barcode,p.productId||p.localId]));
 const seen=new Set(),usedBars=new Set();
 let photos=0;
 return items.map(row=>{
  const productId=line(row.productId??'',64),localId=line(row.localId??'',64),serial=line(row.serial??'',64);
  const name=line(row.name,productId?160:128,true),id=productId||localId;
  const pot=line(row.pot??'',64),barcode=line(row.barcode??'',64);
  let legacy=false;
  if(id){
   const normalized={productId,localId,name,serial,pot,barcode};
   legacy=!productMatchesRow(byId.get(id),normalized);
   ensure(!row.photo&&(!legacy||previous.get(id)?.some(p=>productMatchesRow(p,normalized))));
  }else ensure(!serial);
  const identity=id?'id:'+id:'new:'+JSON.stringify([name,pot]).toLowerCase();
  ensure(!seen.has(identity));seen.add(identity);
  if(barcode){
   // A manual proposal may predate the directory. Keep it for review even
   // if its barcode now matches a product. Approval still checks duplicates.
   if(usedBars.has(barcode)||!legacy&&bars.has(barcode)&&bars.get(barcode)!==id&&(id||!task.upgradedRetail))
    throw Error('هذا الباركود يخص منتجا آخر. راجع الرقم.');
   usedBars.add(barcode);
  }
  ensure(typeof row.qty==='string'&&/^\d{1,9}$/.test(row.qty));
  const out={retail:true,productId,serial,name,pot,barcode,qty:String(Number(row.qty))};
  if(localId)out.localId=localId;
  if(row.photo){
   ensure(!id&&typeof row.photo==='string'&&row.photo.length<=40000&&
    /^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]+={0,2}$/.test(row.photo));
   photos+=row.photo.length;ensure(photos<=250000);out.photo=row.photo;
  }
  return out;
 });
}
// A retail installment contains only the rows counted since the last receipt.
// Its identity stays fixed through a return, even when an older form replies.
function retailBatch(task,p,worker,bed,date){
 const source=task.followUp?.data;
 const input=p.batch??source?.batch;
 if(input==null)return;
 ensure(validId(input.session)&&Number.isSafeInteger(input.index)&&input.index>0&&input.index<=999999&&typeof input.final==='boolean');
 const {session,index,final}=input;
 if(source){
  ensure(source.batch?.session===session&&source.batch.index===index&&source.batch.final===final);
  ensure(source.worker===worker&&source.bed===bed&&source.date===date);
 }
 return {session,index,final};
}
export function cleanPayload(task,p){
 ensure(p.site===task.site&&(!task.bed||p.bed===task.bed));
 const worker=line(p.worker,42,true),bed=line(p.bed,34),date=line(p.date,10,true);
 // An encrypted assignment with a map fixes the allowed bed numbers. A later
 // guide on an older invitation never invalidates its queued or historical rows.
 const mapped=task.farmBeds?.length&&!task.legacyBeds;
 if(mapped)ensure(p.bed===bed&&task.farmBeds.some(b=>b.number===bed));
 const today=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
 ensure(/^\d{4}-\d\d-\d\d$/.test(date)&&date<='9999-12-31'&&date<=today&&Number.isFinite(Date.parse(date))&&new Date(date).toISOString().slice(0,10)===date);
 ensure(Array.isArray(p.rows)&&p.rows.length<=1500);
 if(task.retail===true){
  ensure(new Date(date+'T12:00:00Z').toISOString().slice(0,10)===date);
  ensure(!bed.includes('/')&&!p.batches?.length);
  const batch=retailBatch(task,p,worker,bed,date);
  ensure(p.rows.length||(!task.followUp&&batch?.final&&batch.index>1));
  return {worker,site:task.site,bed,date,retail:true,rows:retailRows(task,p.rows),...(batch?{batch}:{})};
 }
 ensure(p.batch==null&&p.rows.length>=Math.max(1,task.rows.length));
 const rows=p.rows.map((r,i)=>{
  const preset=task.rows[i],row=normalizeRow(r,!!preset);
  if(preset){
   // The manager's assignment fixes the plant, vessel, height and barcode.
   // A new caliper is measured in the field. Derive spec and prior value here.
   ensure(['name','pot','height','barcode'].every(k=>row[k]===preset[k]));
   if(row.diameter!==preset.diameter){
    ensure(!row.diameter||row.diameter.length<=10&&/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(row.diameter));
    row.originalDiameter=preset.diameter;
   }
  }
  ensure(U.validQty(r.qty,U.area(row)));
  const plot=line(r.plot===undefined?'':r.plot,34);
  if(mapped)ensure(!plot);
  return {...row,...(plot?{plot}:{}),qty:String(Number(r.qty))};
 });
 const batches=checkedBatches(p.batches,rows);
 return {worker,site:task.site,bed,date,rows,...(batches.length?{batches}:{})};
}
