import {randomId,taskKey,seal,unseal,line,normalizeRow,cleanPayload} from './count/format.js';
import {mount} from './count-manager.js?v=14';
const invalid='تحقق من بيانات الجرد.';
function assert(ok,msg=invalid){if(!ok)throw Error(msg)}
function accessible(e){
 if(/[\u0600-\u06ff]/.test(e?.message))return e;
 if(e?.message==='reviewed')return Error('سبق اتخاذ قرار في هذا الطلب. حدث القائمة.');
 if(e?.message==='conflict')return Error('تغير رصيد الموقع. راجع الأعداد من جديد.');
 if(e?.code==='permission-denied')return Error('إدارة روابط الجرد متاحة لحساب المدير فقط.');
 return Error('تعذر الاتصال بالمنصة. تحقق من الإنترنت ثم حدث القائمة.');
}
export function service({active,storage,ownerKey,baseURL,stock,prepare,keyOf,groups=[],getSales=()=>[],getPhotos=()=>[]}){
 const inbox=new Map(),previews=new Map();
 const check=()=>assert(active(),'أعد فتح قسم النماذج.');
 function guarded(fn){return async(...a)=>{
  try{check();return await fn(...a)}catch(e){throw accessible(e)}
 }}
 const url=(id,secret)=>new URL('count/?v=3.2#'+id+'.'+secret,baseURL).href;
 const issue=guarded(async ({site,bed,label,rows})=>{
  const id=randomId(),secret=randomId(),key=await taskKey(secret);
  const task={site:line(site,42,true),bed:line(bed||'',34),rows:rows.map(r=>normalizeRow(r,true))};
  assert(task.rows.length<=1500,'اختر أصنافا أقل. الحد 1,500 بند لكل رابط.');
  // Limit a prefilled assignment to its own names. An empty form gets
  // names only from the plant catalog, never history, balances or prices.
  const source=task.rows.length?task.rows:groups.flatMap(g=>g.rows);
  const photos=getPhotos();
  task.plants=[...new Set(source.map(r=>line(r.name,96,true)))];
  if(!task.rows.length)for(const {name} of photos)if(!task.plants.includes(name))task.plants.push(name);
  const allowed=new Set(task.plants);
  const attached=photos.filter(p=>p.src&&allowed.has(p.name)).map(p=>[p.name,p.src]);
  if(attached.length)task.photos=attached;
  // Only the order of permitted dimensions goes into the encrypted form.
  // No sale amounts, prices, quantities or transactions are shared.
  const catalogue=groups.flatMap(g=>g.rows);
  const dimensions=new Map(),freq=new Map(),sold=new Map();
  const grade=v=>String(v??'').trim().replace(/\s*(?:إلى|الى|[-–])\s*/g,'–').split('–').map(t=>/^\d+(?:\.\d+)?$/.test(t)?String(Number(t)):t).join('–');
  const valid=v=>/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(v)&&v.split('–').every(t=>+t>0&&+t<=8);
  for(const plant of catalogue){
   const g=grade(plant.diameter);
   if(valid(g))freq.set(g,(freq.get(g)||0)+1);
   if(!allowed.has(plant.name))continue;
   const hint=[plant.name,String(plant.pot||''),valid(g)?g:''];
   if(hint[1]||hint[2])dimensions.set(JSON.stringify(hint),hint);
  }
  const place=[task.site,task.bed].filter(Boolean).join(' / ').toLowerCase();
  for(const m of getSales()){
   const loc=String(m.site||'').trim().toLowerCase(),g=grade(m.item?.diameter);
   if(!freq.has(g)||!allowed.has(m.item?.name)||!(Number(m.qty)>0))continue;
   if(loc!==place&&(task.bed||!loc.startsWith(place+' / ')))continue;
   sold.set(g,(sold.get(g)||0)+Number(m.qty));
  }
  if(freq.size)task.calipers=[...freq.keys()].sort((a,b)=>(sold.get(b)||0)-(sold.get(a)||0)||freq.get(b)-freq.get(a)||parseFloat(a)-parseFloat(b));
  if(dimensions.size)task.sizes=[...dimensions.values()];
  let body=await seal(key,'task/'+id,task);
  if(body.length>700000&&task.sizes){
   delete task.sizes;body=await seal(key,'task/'+id,task);
  }
  const priv=await seal(await ownerKey,'manager/'+id,{label:line(label||'',42),secret,created:new Date().toISOString()});
  assert(body.length<=700000,'حجم النموذج كبير. اختر مجموعة أصغر من الأصناف والصور.');
  check();await storage.issue(id,body,priv);check();return {url:url(id,secret)};
 });
 const revoke=guarded(async id=>{await storage.revoke(id);check()});
 const snapshot=guarded(async ()=>{
  const {links,keys,inbox:rows}=await storage.list(),privateDocs=new Map(keys.map(x=>[x.id,x]));
  const found=new Map(),tasks=new Map(),owner=await ownerKey;
  const list=[];
  for(const {id,box,active} of links){
   if(!privateDocs.has(id))continue;
   const {label,secret,created}=await unseal(owner,'manager/'+id,privateDocs.get(id).box);
   const key=await taskKey(secret),task=await unseal(key,'task/'+id,box);
   tasks.set(id,{task,key});
   list.push({id,label,created,active,site:task.site,bed:task.bed,count:task.rows.length,url:active?url(id,secret):''});
  }
  for(const {id,link,box,at,state} of rows){
   const config=tasks.get(link);
   const item={id,link,at,state};
   try{
    const payload=await unseal(config.key,'count/'+link+'/'+id,box);
    const data=cleanPayload(config.task,payload);
    // Aggregate repeated plant/size rows once, before comparing and applying.
    const combined=new Map();
    for(const r of data.rows){
     const k=keyOf(r),prior=combined.get(k);
     if(prior){
      prior.qty=String(Number(prior.qty)+Number(r.qty));assert(prior.qty.length<=10);
      if(prior.barcode!==r.barcode)prior.barcode='';
     }else combined.set(k,{...r});
    }
    found.set(id,{...item,...data,rows:[...combined.values()]});
   }catch{
    found.set(id,{...item,invalid:true,site:config?.task.site||'',bed:config?.task.bed||'',date:'',worker:'',rows:[]});
   }
  }
  check();inbox.clear();for(const [id,r] of found)inbox.set(id,r);
  return {links:list.sort((a,b)=>b.created.localeCompare(a.created)),
   submissions:[...found.values()].sort((a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id))};
 });
 const pending=id=>{
  const sub=inbox.get(id);assert(sub?.state==='pending','حدث القائمة وراجع حالة الطلب.');return sub;
 };
 const review=guarded(async id=>{
  const sub=pending(id);assert(!sub.invalid);
  const context=await stock(sub);check();
  const old=context.previous&&!context.previous.void?context.previous.rows:[];
  const incoming=new Set(sub.rows.map(keyOf)),counts=new Map();
  for(const row of old)counts.set(keyOf(row),(counts.get(keyOf(row))||0)+Number(row.qty));
  const other=old.filter(r=>!incoming.has(keyOf(r)));
  const confirmToken=randomId();
  previews.set(id,{confirmToken,context,other});
  return {previous:sub.rows.map(r=>counts.get(keyOf(r))??null),remaining:other.length,confirmToken};
 });
 const decide=guarded(async(id,state,confirmToken)=>{
  const sub=pending(id);let record;
  if(state==='approved'){
   const p=previews.get(id);
   assert(!sub.invalid&&p&&p.confirmToken===confirmToken,'راجع الطلب أولا.');
   record=await prepare(sub,p.context,p.other);
  }else assert(state==='rejected');
  check();
  await storage.decide(id,state,record?.wire);
  previews.delete(id);sub.state=state;record?.done();return true;
 });
 return {snapshot,issue,revoke,review,decide};
}
export function mountDesk(params){
 return mount({...params,...service(params)});
}
