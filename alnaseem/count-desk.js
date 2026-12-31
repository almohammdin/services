import {randomId,taskKey,seal,unseal,line,normalizeRow,cleanPayload,returnAddress,unpackTask,normalizeBeds,retailProducts,applyRetailGuide} from './count/format.js?v=4.2.3';
import {productText,exactProduct} from './count/product-match.js?v=1';
import {mount} from './count-manager.js?v=32';
import {inviteUrl} from './count-invite.js?v=1';
const invalid='تحقق من بيانات الجرد.';
function assert(ok,msg=invalid){if(!ok)throw Error(msg)}
function accessible(e){
 if(/[\u0600-\u06ff]/.test(e?.message))return e;
 if(e?.message==='reviewed')return Error('سبق اتخاذ قرار في هذا الطلب. حدث القائمة.');
 if(e?.message==='conflict')return Error('تغير رصيد الموقع. راجع الأعداد من جديد.');
 if(e?.code==='permission-denied')return Error('إدارة روابط الجرد متاحة لحساب المدير فقط.');
 return Error('تعذر الاتصال بالمنصة. تحقق من الإنترنت ثم حدث القائمة.');
}
// Only manager-side data may decide which names need a separate approval.
// Read the root assignment on private returns, not its worker-provided text.
export function markProposals(task,rows){
 if(task.retail){
  for(const row of rows)if(!row.productId&&!row.localId)row.proposal=true;
  return;
 }
 const known=new Set([...(task.plants||[]),...task.rows.map(r=>r.name),'إنجيلة'].map(productText));
 for(const row of rows)if(!known.has(productText(row.name)))row.proposal=true;
}
export function reviewedRows(sub,decisions={}){
 const accepted=[],reviewed={};
 sub.rows.forEach((r,i)=>{
  if(!r.proposal){accepted.push(r);return}
  const decision=decisions?.[i];
  assert(decision==='accept'||decision==='reject','حدد قبول أو رفض كل صنف مقترح.');
  reviewed[i]=decision;
  if(decision==='accept'){
   accepted.push({...r,localApproved:true});
  }
 });
 assert(accepted.length,'لا توجد بنود مقبولة. ارفض الطلب أو أعده للتصحيح.');
 return {rows:accepted,decisions:reviewed};
}
// An older link can still be in use when the supervisor approves a second
// request or replaces the source file. Never merge by approximate name.
function validateDirectory(sub,accepted,current,unmatched=[]){
 const changed='تغير دليل الفرع. راجع الصنف وأصدر رابطا محدثا عند الحاجة.';
 const byId=new Map(current.map(p=>[p.productId||p.localId,p]));
 const barKey=s=>s.toLowerCase().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
 const bars=new Map(current.filter(p=>p.barcode).map(p=>[barKey(p.barcode),p.productId||p.localId]));
 const proposals=[];
 return accepted.map(row=>{
  const id=row.productId||row.localId;
  const existing=byId.get(id);
  if(id){
   assert(existing&&existing.productId===row.productId&&existing.serial===row.serial&&
    existing.name===row.name&&(existing.pot||'')===row.pot,changed);
   assert(!row.barcode||!existing.barcode||existing.barcode===row.barcode,changed);
  }else{
   assert(![sub.products,current,proposals].some(list=>exactProduct(list,row.name,row.barcode,row.pot)),
    'يوجد منتج مطابق. ارفض المقترح المكرر أو أعد الطلب لاختيار المنتج من الدليل.');
   proposals.push(row);
  }
  const barcode=row.barcode||existing?.barcode||'';
  assert(!exactProduct(unmatched,row.name,barcode,row.pot),
   'للصنف '+row.name+' رصيد سابق بمعرف مختلف. راجع رصيده قبل اعتماده بالمعرف الجديد.');
  if(barcode){
   const k=barKey(barcode);
   assert(!bars.has(k)||id&&bars.get(k)===id,'الباركود يخص منتجا آخر. راجع الصنف.');
   bars.set(k,id);
  }
  return {...row,barcode};
 });
}
export function service({active,storage,ownerKey,baseURL,stock,prepare,keyOf,retailSites=[],branchCatalog,reviewHistory=()=>new Map(),localFarmNames=()=>[],groups=[],getBeds,mapSite='',directory=()=>({id:n=>n,active:n=>n,rows:v=>v,hints:()=>({})}),getSales=()=>[],getPhotos=()=>[],guidePhotos=()=>[],listedNames=()=>[],photosReady=()=>true}){
 const inbox=new Map(),previews=new Map(),assignments=new Map();
 const check=()=>assert(active(),'أعد فتح قسم الجرد.');
 function guarded(fn){return async(...a)=>{
  try{check();return await fn(...a)}catch(e){throw accessible(e)}
 }}
 const url=(id,secret,task)=>inviteUrl(baseURL,id,secret,task);
 // Never send another site's plan, stock, usage or profile. Locked invitations
 // and private returns carry only the geometry of their assigned bed.
 const siteBeds=site=>getBeds?normalizeBeds(getBeds(site)):[];
 function assignedBeds(task){
  if(mapSite&&task.site!==mapSite&&!task.farmBeds?.length)return [];
  const current=siteBeds(task.site);
  // Updates may relabel and redraw a bed. A new number requires a new invitation.
  const beds=task.farmBeds?.length
   ?task.farmBeds.map(b=>current.find(row=>row.number===b.number)||b)
   :current;
  return task.bed?beds.filter(b=>b.number===task.bed):beds;
 }
 // The assignment is immutable. Updates are a separate encrypted guide,
 // scoped to that assignment and never used as a source for identity fields.
 function guideFor(assignment,available){
  const {site,bed,rows}=assignment,task={site,bed,rows};
  // Limit a prefilled assignment to its own names. An empty form gets
  // names only from the plant catalog, never history, balances or prices.
  const index=directory(),fixed=!!task.rows.length;
  const source=fixed?task.rows:index.rows(groups.flatMap(g=>g.rows));
  const photos=new Map(available.filter(p=>p.src&&index.active(p.name)).map(p=>[index.id(p.name),p.src]));
  task.plants=[...new Set(source.map(r=>line(r.name,96,true)))];
  if(!fixed)for(const value of [...photos.keys(),...listedNames(),...localFarmNames(site)]){
   const name=index.active(value);
   if(name&&!task.plants.includes(name))task.plants.push(name);
  }
  const allowed=new Set(task.plants);
  const attached=task.plants.filter(n=>photos.has(index.id(n))).map(n=>[n,photos.get(index.id(n))]);
  if(attached.length)task.photos=attached;
  Object.assign(task,index.hints(allowed));
  // Only the order of permitted dimensions goes into the encrypted form.
  // No sale amounts, prices, quantities or transactions are shared.
  const catalogue=index.rows(groups.flatMap(g=>g.rows));
  const dimensions=new Map(),freq=new Map(),sold=new Map();
  const grade=v=>String(v??'').trim().replace(/\s*(?:إلى|الى|[-–])\s*/g,'–').split('–').map(t=>/^\d+(?:\.\d+)?$/.test(t)?String(Number(t)):t).join('–');
  const valid=v=>/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(v)&&v.split('–').every(t=>+t>0&&+t<=8);
  // Prefer the manager's chosen grades for this plant and vessel only.
  // Keep all other vessels and size hints from the existing catalogue.
  const selected=new Set(),pair=r=>JSON.stringify([r.name,r.pot]);
  for(const plant of rows){
   const g=grade(plant.diameter);
   if(!plant.pot||!valid(g))continue;
   selected.add(pair(plant));
   const hint=[plant.name,plant.pot,g];
   dimensions.set(JSON.stringify(hint),hint);
   if(!freq.has(g))freq.set(g,0);
  }
  for(const plant of catalogue){
   const g=grade(plant.diameter);
   if(valid(g))freq.set(g,(freq.get(g)||0)+1);
   if(!allowed.has(plant.name)||selected.has(pair(plant)))continue;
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
  return hints(task);
 }
 function hints(t){
  return {plants:t.plants||[],photos:t.photos||[],sizes:t.sizes||[],calipers:t.calipers||[],plantLabels:t.plantLabels||[],hiddenPlants:t.hiddenPlants||[],...(t.farmBeds?.length?{farmBeds:t.farmBeds}:{})};
 }
 async function updateGuide(id,key,task,saved,mode){
  const prior=saved?await unseal(key,'guide/'+id,saved.box):hints(task);
  let guide;
  if(mode==='beds'){
   guide={...prior};
  }else{
   guide=plantGuide(task,prior,mode==='photos');
  }
  const beds=getBeds?assignedBeds(task):prior.farmBeds;
  if(beds?.length)guide.farmBeds=beds;
  else delete guide.farmBeds;
  if(JSON.stringify(prior)===JSON.stringify(guide))return;
  const box=await seal(key,'guide/'+id,guide);
  assert(box.length<=700000);
  check();assert(photosReady());
  await storage.saveGuide(id,box,(saved?.rev||0)+1);
 }
 function plantGuide(task,prior,photosOnly){
  // Keep historical private pictures within their original invitations.
  // Only photos saved with the live-links notice can extend that set.
  const index=directory();
  const photos=new Map((task.photos||[]).map(([name,src])=>[index.id(name),src]));
  for(const {name,src} of guidePhotos()){
   if(src)photos.set(name,src);else photos.delete(name);
  }
  const guide=guideFor(task,Array.from(photos,([name,src])=>({name,src})));
  if(photosOnly){
   // A photo edit must never change the sale dimensions or their ordering.
   guide.sizes=task.rows.length?prior.sizes:(prior.sizes||[]).flatMap(([name,...v])=>index.active(name)?[[index.active(name),...v]]:[]);
   guide.calipers=prior.calipers;
  }
  return guide;
 }
 const issue=guarded(async ({site,bed,label,shareTitle,shareEnglish,rows,retail=false,catalogId})=>{
  assert(photosReady(),'انتظر تحديث بيانات الجرد أو أعد المحاولة عند الاتصال.');
  const id=randomId(),secret=randomId(),key=await taskKey(secret);
  const task={site:line(site,42,true),bed:line(bed||'',34),rows:[]};
  if(shareTitle)task.shareTitle=line(shareTitle,120);
  if(shareEnglish)task.shareEnglish=line(shareEnglish,280);
  const norm=v=>v.normalize('NFC').trim().replace(/^فرع\s+/,'').replace(/\s+/g,' ').toLowerCase();
  const shop=retailSites.find(name=>norm(name)===norm(task.site));
  assert(!!shop===retail,'اختر الموقع من القائمة لتحديد نوع الجرد.');
  if(shop){
   assert(!task.bed.includes('/'),'اكتب اسم المنطقة دون علامة /');
   assert(!rows?.length&&branchCatalog);
   const catalog=await branchCatalog(shop);check();
   // A verified empty branch is ready for proposals. Never issue a link
   // on a failed lookup or with another branch's product list.
   assert(catalogId&&catalogId===catalog.catalogId,
    'تغيرت أصناف الفرع. افتح نموذج الرابط مجددا.');
   // Only this branch’s item references travel with its invitation, frozen at issue.
   task.site=shop;task.retail=true;
   task.products=retailProducts(catalog.products);
  }else{
   const current=directory().rows(rows);
   assert(current.length===rows.length,'تغيرت قائمة النباتات. افتح نموذج الرابط مجددا.');
   task.rows=current.map(r=>normalizeRow(r,true));
   assert(task.rows.length<=1500,'اختر أصنافا أقل. الحد 1,500 بند لكل رابط.');
   const beds=siteBeds(task.site);
   if(beds.length){
    task.farmBeds=task.bed?beds.filter(b=>b.number===task.bed):beds;
    assert(task.farmBeds.length,'اختر رقم الحوض من قائمة المزرعة.');
   }
   Object.assign(task,guideFor(task,getPhotos()));
  }
  let body=await seal(key,'task/'+id,task);
  if(body.length>700000&&task.sizes){
   delete task.sizes;body=await seal(key,'task/'+id,task);
  }
  const priv=await seal(await ownerKey,'manager/'+id,{label:line(label||'',42),secret,created:new Date().toISOString()});
  assert(body.length<=700000,'حجم النموذج كبير. اختر مجموعة أصغر من الأصناف والصور.');
  check();await storage.issue(id,body,priv);check();return {url:url(id,secret,task)};
 });
 const revoke=guarded(async id=>{
  await storage.revoke(id);check();
  // Stop every private return for this link, including returns issued on another device.
  const {links,keys}=await storage.list(),activeIds=new Set(links.filter(l=>l.active).map(l=>l.id));
  const owner=await ownerKey;
  for(const item of keys){
   if(!activeIds.has(item.id))continue;
   const priv=await unseal(owner,'manager/'+item.id,item.box);
   if(priv.root===id){check();await storage.revoke(item.id)}
  }
 });
 async function officialGuide(site){
  check();
  const catalog=await branchCatalog(site);
  check();
  // A branch can contain locally approved items without a linked source.
  // The upgrade is reserved for the official product list, never local stock.
  if(!catalog?.source?.trim())return null;
  const products=retailProducts(catalog.products.filter(p=>p.productId));
  return products.length?{kind:'retail-v1',site,products}:null;
 }
 const snapshot=guarded(async (mode='',onlySite='')=>{
  const retailOnly=mode==='retail',guidesOnly=retailOnly||mode==='photos'||mode==='beds';
  const {links,keys,inbox:rows,guides=[]}=await storage.list(),privateDocs=new Map(keys.map(x=>[x.id,x]));
  if(guidesOnly)assert(photosReady(),'تعذر تحديث الروابط. تحقق من الاتصال.');
  const found=new Map(),tasks=new Map(),owner=await ownerKey,history=guidesOnly?null:reviewHistory();
  const list=[],guidesById=new Map(guides.map(g=>[g.id,g]));
  const catalogs=new Map();
  let unsynced=0,updated=0;
  for(const {id,box,active} of links){
   if(guidesOnly&&!active)continue;
   if(!privateDocs.has(id))continue;
   const {label,secret,created,root,parent,kind}=await unseal(owner,'manager/'+id,privateDocs.get(id).box);
   if(kind==='movements')continue;
   const key=await taskKey(secret),task=unpackTask(await unseal(key,'task/'+id,box));
   tasks.set(id,{task,key,secret,active,root:root||id,parent});
   if(task.followUp)continue;
   if(task.retail){
    if(!task.products.length&&(!guidesOnly||retailOnly)&&(!onlySite||onlySite===task.site)){
     const saved=guidesById.get(id);
     try{
      // Always read the original upgrade, even for a revoked link. Its
      // historical submissions depend on these exact product identities.
      if(saved){
       applyRetailGuide(task,await unseal(key,'guide/'+id,saved.box));
      }else if(active&&(retailOnly||mode==='')&&branchCatalog&&retailSites.includes(task.site)){
       if(!catalogs.has(task.site))catalogs.set(task.site,officialGuide(task.site));
       const guide=await catalogs.get(task.site);
       if(guide){
        const encrypted=await seal(key,'guide/'+id,guide);
        check();assert(photosReady()&&storage.saveGuide&&encrypted.length<=700000);
        await storage.saveGuide(id,encrypted,1);
        applyRetailGuide(task,guide);updated++;
       }
      }
     }catch{unsynced++}
    }
    if(!guidesOnly)list.push({id,label,created,active,shareTitle:task.shareTitle,shareEnglish:task.shareEnglish,site:task.site,bed:task.bed,count:0,retail:true,productCount:task.products.length,url:active?url(id,secret,task):''});
    continue;
   }
   if(retailOnly)continue;
   if(mode==='beds'&&(!getBeds||mapSite&&task.site!==mapSite&&!task.farmBeds?.length))continue;
   if(active&&guidesOnly&&(!storage.saveGuide||!photosReady())){unsynced++;continue}
   if(mode!=='summary'&&active&&storage.saveGuide&&photosReady()){
    try{await updateGuide(id,key,task,guidesById.get(id),mode)}catch{unsynced++}
   }
   list.push({id,label,created,active,shareTitle:task.shareTitle,shareEnglish:task.shareEnglish,site:task.site,bed:task.bed,count:task.rows.length,url:active?url(id,secret,task):''});
  }
  if(retailOnly){check();return {updated,unsynced}}
  if(guidesOnly)return {unsynced};
  for(const {id,link,box,at,state} of rows){
   const config=tasks.get(link);
   if(!config)continue;
   const follow=config?.task.followUp;
   const item={id,link:config?.root||link,at,state};
   try{
    const payload=await unseal(config.key,'count/'+link+'/'+id,box);
    const data=cleanPayload(config.task,payload);
    if(follow){
     assert(id===follow.responseId);
     item.reply={parent:config.parent,note:follow.note,kind:follow.kind,changed:JSON.stringify(data)!==JSON.stringify(follow.data)};
    }
    // The review, the approval and its history retain all submitted rows.
    markProposals(tasks.get(config.root)?.task||config.task,data.rows);
    found.set(id,{...item,...data,...(config.task.retail?{products:config.task.products}:{}),
     ...(history?.has(id)?{decisions:history.get(id)}:{})});
   }catch{
    found.set(id,{...item,invalid:true,site:config?.task.site||'',bed:config?.task.bed||'',date:'',worker:'',rows:[]});
   }
  }
  // A private invitation is the durable return record. It never writes a rejection
  // or a stock decision. Group every revision under its original link in history.
  for(const [id,config] of tasks){
   const f=config.task.followUp,parent=found.get(config.parent);
   if(!f||!parent||parent.link!==config.root||parent.state!=='pending')continue;
   const answered=found.get(f.responseId)?.reply?.parent===parent.id;
   parent.state='returned';
   parent.returned={kind:f.kind,note:f.note,response:answered?f.responseId:'',
    url:!answered&&config.active&&tasks.get(config.root)?.active?url(id,config.secret,config.task):''};
  }
  check();inbox.clear();assignments.clear();
  for(const [id,r] of found)inbox.set(id,r);
  for(const {id,link} of rows)if(tasks.has(link))assignments.set(id,{...tasks.get(link),link});
  return {unsynced,links:list.sort((a,b)=>b.created.localeCompare(a.created)),
   submissions:[...found.values()].sort((a,b)=>b.at.localeCompare(a.at)||b.id.localeCompare(a.id))};
 });
 const pending=id=>{
  const sub=inbox.get(id);assert(sub?.state==='pending','حدث القائمة وراجع حالة الطلب.');return sub;
 };
 const returnCount=guarded(async(id,kind,note)=>{
  const sub=pending(id),config=assignments.get(id);
  assert(config&&!sub.invalid&&['edit','confirm'].includes(kind));
  assert(config.active,'هذا الرابط متوقف.');
  note=line(note.replace(/[\r\n\t]+/g,' '),360,true);
  const target=await returnAddress(config.secret,id);
  const data=cleanPayload(config.task,sub);
  const revision={site:config.task.site,bed:config.task.bed,rows:[],
   followUp:{kind,note,data,fixed:config.task.rows.length,responseId:randomId()}};
  if(config.task.retail){
   revision.retail=true;
   revision.products=config.task.products;
   if(config.task.upgradedRetail)revision.upgradedRetail=true;
   revision.bed=data.bed;
  }else{
   // A return is private to the submission. Do not reopen the whole site.
   // Preserve older free-text drafts that used different plots on each row.
   if(data.bed&&!data.rows.some(r=>r.plot)){
    const bed=assignedBeds(config.task).find(b=>b.number===data.bed);
    if(bed){revision.bed=data.bed;revision.farmBeds=[bed]}
   }
   // Keep the review scoped to submitted varieties, including any farm thumbnails
   // from the invitation. Drop suggestions first if the payload is near the limit.
   const names=new Set([...(config.task.plants||[]),...sub.rows.filter(row=>!row.proposal).map(row=>row.name)]);
   const suggestions=hints(config.task);
   revision.plants=[...names];
   revision.photos=suggestions.photos.filter(([name])=>names.has(name));
   revision.sizes=suggestions.sizes.filter(([name])=>names.has(name));
   revision.calipers=suggestions.calipers;
   Object.assign(revision,directory().hints(names));
  }
  const key=await taskKey(target.secret);
  let body=await seal(key,'task/'+target.id,revision);
  if(body.length>700000){
   for(const field of ['plants','photos','sizes','calipers'])delete revision[field];
   body=await seal(key,'task/'+target.id,revision);
  }
  assert(body.length<=700000,'تجاوز حجم الطلب الحد المسموح. اختصر الملاحظة.');
  const priv=await seal(await ownerKey,'manager/'+target.id,{
   label:'مراجعة جرد',created:new Date().toISOString(),secret:target.secret,parent:id,root:config.root
  });
  check();await storage.returnCount(id,config.link,config.root,target.id,body,priv);check();
  previews.delete(id);sub.state='returned';
  return {url:url(target.id,target.secret,revision)};
 });
 const review=guarded(async id=>{
  const sub=pending(id);assert(!sub.invalid);
  const context=await stock(sub);check();
  const old=context.previous&&!context.previous.void?context.previous.rows:[];
  const grade=r=>keyOf(r,sub);
  const incoming=new Set(sub.rows.map(grade)),counts=new Map();
  for(const row of old)counts.set(grade(row),(counts.get(grade(row))||0)+Number(row.qty));
  const other=old.filter(r=>!incoming.has(grade(r)));
  const confirmToken=randomId();
  previews.set(id,{confirmToken,context,old,sub});
  // Show a prior subtotal once, even for repeated entries in the same bed.
  const previous=sub.rows.map(r=>{
   const k=grade(r),n=counts.get(k)??null;counts.delete(k);return n;
  });
  return {previous,remaining:other.length,confirmToken};
 });
 const decide=guarded(async(id,state,confirmToken,decisions)=>{
  const sub=pending(id);let record;
  if(state==='approved'){
   const p=previews.get(id);
   assert(!sub.invalid&&p&&p.confirmToken===confirmToken,'راجع الطلب أولا.');
   assert(p.sub===sub,'تغير الطلب. افتح المراجعة مجددا.');
   const result=reviewedRows(sub,decisions);
   if(sub.retail){
    const catalog=await branchCatalog(sub.site);check();
    result.rows=validateDirectory(sub,result.rows,retailProducts(catalog.products),catalog.unmatched);
   }
   // A rejected suggestion never erases a previous approved count, even on the same day.
   const incoming=new Set(result.rows.map(row=>keyOf(row,sub)));
   const keep=p.old.filter(row=>!incoming.has(keyOf(row,sub)));
   record=await prepare({...sub,...result},p.context,keep);
  }else assert(state==='rejected');
  check();
  const config=assignments.get(id);
  assert(config);
  const target=await returnAddress(config.secret,id);
  check();await storage.decide(id,state,record?.wire,target.id);
  previews.delete(id);sub.state=state;record?.done();return true;
 });
 return {snapshot,issue,revoke,review,decide,returnCount,syncPhotos:()=>snapshot('photos'),syncBeds:()=>snapshot('beds'),syncRetail:(site='')=>snapshot('retail',site)};
}
export function mountDesk(params){
 return mount({...params,...service(params)});
}
