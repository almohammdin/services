import {gallery,choosePhotos,safePhotos,photoAr} from './photos.js?v=2';
export {choosePhotos,photoAr};
import * as U from '../count/units.js?v=3.7.0';
import {allowedEntry,entryMessage,toASCII} from '../count/entry.js?v=1';
import {randomId,validId,taskKey,seal,unseal,line,returnAddress} from '../count/format.js?v=3.7.0';
import {prefix,digits,esc as h,day,fold,openQty,receive,normalize,slim,balances,legs,affects,after,spec,isTrial,placeOf,inScope} from './model.js?v=5';
import {showTrace,totals} from './audit.js?v=2';
export {totals,guard,trace,showTrace} from './audit.js?v=2';
export {reconcile} from './reconcile.js?v=1';
export {isTrial,placeOf,balances,inScope};
export {farmPlan} from '../farm-plan.js?v=7';
export {legs,affects,after};
const fmt=U.fmt;
const unit=(item,n)=>fmt(n)+(U.area(item)?' م²':'');
const when=iso=>!iso?'':new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(iso));
const role='movements';
const issueError='تعذر إصدار الرابط. تحقق من الاتصال واسم المسؤول والموقع.';
const entryError=entryMessage('ar');
function assert(x,msg='البيانات غير مكتملة'){if(!x)throw Error(msg)}
function newEntry(value,max,required=false){
 const text=toASCII(line(value,max,required));
 assert(allowedEntry(text),entryError);
 return text;
}
const selected=(a,b)=>!b||fold(a)===fold(b);
// A branch product has three independent identifiers. Treat them as text
// so barcodes and product numbers keep any leading zeroes.
const productInfo=item=>item.retail?[
 ['رقم المنتج',item.productId],['الرقم التسلسلي',item.serial],['الباركود',item.barcode]
].filter(([,value])=>value).map(([label,value])=>label+' <bdi dir="ltr">'+h(value)+'</bdi>').join(' · '):'';
const printItem=r=>[h(r.item.name),h(spec({...r.item,plot:''})),r.plot?'حوض '+h(r.plot):'',productInfo(r.item)].filter(Boolean).join(' · ');
export function manager(io){
 const {storage,active,key,canonical,entries,stock,types,valid,siteNames,owner,changed}=io;
 let links=new Map(),review=[],error='',flight,dirty=false,full=false,view=null,unprepared=0;
 const good=()=>active()&&navigator.onLine;
 const synced=k=>io.saved(k).filter(r=>!r.void&&!isTrial(r));
 const listSites=()=>[...new Set([...siteNames(),...[...links.values()].filter(r=>r.active).map(r=>r.site)])].filter(s=>s&&s.length<=80&&!isTrial(s));
 const current=(site='',to=day(),onlySaved=false,trial=false)=>{
  const plan=io.plan();
  const rows=balances({site,to,moves:io.saved('move'),counts:io.saved('count'),key,canonical,plan,trial});
  if(!onlySaved)return rows;
  // A worker link is narrower than a supervisor's parent farm filter.
  return rows.filter(r=>!r.ambiguous&&r.key===placeOf(site,r.plot,plan).key);
 };
 const url=r=>new URL('move/#'+r.id+'.'+r.secret,io.root).href;
 function guide(site){
  const rows=current(site,day(),true);
  const book=io.catalog(),directory=book.directory||{rows:v=>v,hints:()=>({})};
  const stockRows=rows.map(r=>({...slim(r.item),plot:r.plot,balance:r.confirmed?r.available:null}));
  const items=directory.rows(stockRows.filter(a=>!a.retail)).concat(stockRows.filter(a=>a.retail)).sort((a,b)=>Number(b.balance>0)-Number(a.balance>0)||a.name.localeCompare(b.name,'ar'));
  const incoming=synced('move').filter(r=>r.receipts&&openQty(r)>0&&selected(r.toSite,site))
   .map(r=>({id:r.id,version:r.rev,site:r.site,date:r.date,item:slim(r.item),qty:openQty(r),toPlot:r.toPlot||''}));
  const known=new Set(items.map(key)),catalog=[];
  for(const it of book.items){
   const k=key(it);if(known.has(k))continue;
   known.add(k);catalog.push(slim(it));
  }
  const sites=listSites().filter(s=>!selected(s,site)).sort();
  const labels=directory.hints([...items,...catalog].map(r=>r.name));
  const g={items,incoming,sites,pots:book.choices.pot,catalog,hasCount:rows.some(r=>r.base),...labels};
  if(!items.length)g.items=g.catalog.splice(0);
  if(new TextEncoder().encode(JSON.stringify(g)).length>680000)g.catalog=[];
  return g;
 }
 async function issue(site,worker){
  worker=newEntry(worker,42,true);
  site=line(site,80,true);
  if(!listSites().includes(site))site=newEntry(site,80,true);
  assert(!isTrial(site)&&site!=='__yard__','اختر موقعا فعليا.');
  const id=prefix+randomId().slice(prefix.length),secret=randomId(),k=await taskKey(secret);
  const task={kind:role,worker,site,created:new Date().toISOString(),rows:[],bed:'',initial:guide(site)};
  const body=await seal(k,'task/'+id,task);
  assert(body.length<=700000,'حجم قائمة الأصناف كبير. أصدر رابطا لقسم محدد من الموقع.');
  const priv=await seal(await owner,'manager/'+id,{kind:role,secret,label:worker,created:task.created});
  assert(good()&&!stock.netError);await storage.issue(id,body,priv);
  const r={...task,k,id,secret,active:true,rev:0,last:JSON.stringify(task.initial)};
  links.set(id,r);view?.();return url(r);
 }
 async function load(snapshot){
  const privateKeys=new Map(snapshot.keys.map(r=>[r.id,r.box])),guides=new Map(snapshot.guides.map(r=>[r.id,r]));
  const result=new Map();
  for(const {id,active,box} of snapshot.links){
   if(!id.startsWith(prefix)||!privateKeys.has(id))continue;
   const old=links.get(id);
   if(old&&old.rev===(guides.get(id)?.rev||0)){
    result.set(id,{...old,active});continue;
   }
   const priv=await unseal(await owner,'manager/'+id,privateKeys.get(id));
   if(priv.kind!==role)continue;
   const k=await taskKey(priv.secret),task=await unseal(k,'task/'+id,box),g=guides.get(id);
   assert(task.kind===role&&priv.label===task.worker);
   const last=JSON.stringify(g?await unseal(k,'guide/'+id,g.box):task.initial);
   result.set(id,{...task,k,id,secret:priv.secret,active,rev:g?.rev||0,last});
  }
  links=result;
 }
 async function publish(){
  if(!stock.loaded||stock.netError||stock.pending.size){dirty=true;return}
  const cached=new Map();unprepared=0;
  for(const r of links.values()){
   if(!r.active||!good())continue;
   if(!cached.has(r.site))cached.set(r.site,guide(r.site));
   const requests=requestList(r).filter(a=>inbox.get(a.id)?.state==='pending')
    .map(a=>({...a,answered:!!review.find(v=>v.row.id===a.id)?.responded}));
   const g={...cached.get(r.site),requests,decisions:statusFor(r)},content=JSON.stringify(g);
   if(content===r.last)continue;
   try{
    const body=await seal(r.k,'guide/'+r.id,g);assert(body.length<=700000&&good());
    await storage.saveGuide(r.id,body,r.rev+1);
    r.rev++;r.last=content;
   }catch{unprepared++}
  }
 }
 async function decide(row,link,record){
  const rev=(record?.rev||0)+1;
  const saved=record?{...record,rev,token:io.uid(),updated:new Date().toISOString()}:null;
  const wire=saved?await io.pack(saved):null;
  const target=await returnAddress(link.secret,row.id);
  assert(good());await storage.decide(row.id,record?'approved':'rejected',wire,target.id);
  if(saved&&active()&&!stock.pending.has(saved.id)&&(stock.records.get(saved.id)?.rev||0)<rev)stock.records.set(saved.id,saved);
 }
 // Public links can only submit proposals. A review action in this authenticated
 // view is the only way to commit a proposal and mark its inbox record decided.
 let inbox=new Map(),deciding=false;
 async function readEnvelope(row,link){
  const suffix=row.link+'/'+row.id;
  try{return await unseal(link.k,'proposal/'+suffix,row.box)}
  catch{return unseal(link.k,'move/'+suffix,row.box)}
 }
 function requestList(link){return JSON.parse(link.last).requests||[]}
 function statusFor(link){
  const approved=new Map();
  for(const m of synced('move')){
   if(m.fieldSubmission)approved.set(m.fieldSubmission,m.qty);
   for(const a of m.receipts||[])approved.set(a.id,a.qty);
  }
  return [...inbox.values()].filter(r=>r.link===link.id&&r.state!=='pending')
   .sort((a,b)=>b.at.localeCompare(a.at)).slice(0,80)
   .map(r=>[r.id,r.state,approved.get(r.id)]);
 }
 // Recheck against current saved stock, including links issued before
 // product identifiers were included in the field guide.
 function proposal(link,p,cache=new Map()){
  if(p.type==='receive')return normalize(link,p);
  if(!cache.has(link.site))cache.set(link.site,current(link.site,day(),true).map(r=>r.item));
  return normalize({...link,initial:{items:cache.get(link.site)}},p);
 }
 async function ingest(rows){
  const next=[],replies=[],cache=new Map();
  for(const row of rows.sort((a,b)=>b.at.localeCompare(a.at))){
   const link=links.get(row.link);if(!link)continue;
   try{
    const p=await readEnvelope(row,link),photos=safePhotos(p.photos);
    if(p.type==='photoReply'){
     if(validId(p.parent)&&validId(p.ticket))replies.push({row,p,photos});
     continue;
    }
    const m=proposal(link,p,cache);
    const source=m.type==='receive'?io.get(m.transfer):null;
    const item=source?.item||m.item;
    const req=requestList(link).find(r=>r.id===row.id);
    next.push({row,link,m,source,item,version:p.version,req,photos:[...photos],photoIds:photos.length?[row.id]:[],answers:[]});
   }catch{next.push({row,link,invalid:true})}
  }
  const index=new Map(next.map(v=>[v.row.id,v]));
  for(const {row,p,photos} of replies){
   const entry=index.get(p.parent);
   if(!entry||entry.invalid||row.link!==entry.link.id)continue;
   const req=entry.req;
   if(!req||![req.ticket,...(req.previous||[])].includes(p.ticket))continue;
   if(!photos.length&&!p.unavailable)continue;
   if(photos.length){entry.photoIds.push(row.id);entry.photos.push(...photos)}
   entry.answers.push({ticket:p.ticket,unavailable:!photos.length});
  }
  for(const v of next)if(v.req){
   v.responded=v.answers.some(a=>a.ticket===v.req.ticket);
   if(!!v.req.answered!==v.responded)dirty=true;
  }
  review=next;
 }
 async function ask(entry,note){
  const link=links.get(entry.link.id);
  assert(link?.active&&good()&&!entry.invalid&&inbox.get(entry.row.id)?.state==='pending');
  const saved=JSON.parse(link.last),previous=entry.req?[...(entry.req.previous||[]),entry.req.ticket]:[];
  const request={id:entry.row.id,ticket:randomId(),previous:previous.slice(-8),note:line(note,160),name:entry.item?.name||'',type:entry.m.type,qty:entry.m.qty,date:entry.m.date};
  saved.requests=[...(saved.requests||[]).filter(a=>a.id!==entry.row.id),request];
  const body=await seal(link.k,'guide/'+link.id,saved);assert(body.length<=700000);
  await storage.saveGuide(link.id,body,link.rev+1);
  link.last=JSON.stringify(saved);link.rev++;entry.req=request;entry.responded=false;
 }
 async function approve(entry,edited){
  assert(!entry.invalid&&good());
  const {row,link,m,photoIds}=entry;
  const values=proposal(link,edited||m);
  assert(values.type===m.type&&values.at===m.at&&values.site===link.site);
  const reviewInfo={approvedAt:new Date().toISOString(),photoIds,
   ...(edited?{original:m}:{})};
  let record;
  if(m.type==='receive'){
   const source=io.get(m.transfer);
   assert(source&&!stock.pending.has(m.transfer)&&source.rev===entry.version,'تغيرت الكمية المتبقية. راجع سجل النقل.');
   record=receive(source,values,row.id);
   assert(!isTrial(record)&&!placeOf(record.toSite,record.receipts.at(-1).plot,io.plan()).ambiguous,'راجع وجهة النقل وحوض الاستلام.');
   Object.assign(record.receipts.at(-1),reviewInfo);
  }else{
   if(m.type==='transfer')assert(listSites().some(s=>selected(s,values.toSite))||selected(values.site,values.toSite));
   if(values.type==='transfer'&&values.receipts){
    const plan=io.plan(),src=placeOf(values.site,values.plot,plan),dest=placeOf(values.toSite,values.toPlot,plan);
    if(src.location===plan.profile.site&&dest.location===src.location)delete values.receipts;
   }
   const problem=valid(values,day())||io.guard(values);assert(!problem,problem);
   record={...values,...reviewInfo,kind:'move',rev:0,id:'z_n11_m_'+io.uid(),fieldSubmission:row.id};
  }
  await decide(row,link,record);
 }
 async function evidence(ids){
  const photos=[];
  for(const id of ids){
   const row=inbox.get(id);assert(row);
   photos.push(...safePhotos((await readEnvelope(row,links.get(row.link))).photos));
  }
  return photos;
 }
 async function act(entry,kind,value){
  if(deciding)return false;
  deciding=true;
  try{
   if(flight)await flight;
   const fresh=review.find(r=>r.row.id===entry.row.id);
   assert(good()&&fresh,'حدث الصفحة وراجع حالة الطلب.');
   if(kind==='ask')await ask(fresh,value);
   else{
    if(kind==='reject')await decide(fresh.row,fresh.link,null);
    else await approve(fresh,value);
    inbox.get(entry.row.id).state=kind==='reject'?'rejected':'approved';
    review=review.filter(r=>r!==fresh);
    dirty=true;
   }
   view?.();changed();
   return true;
  }finally{deciding=false;sync(true)}
 }
 function reviewBox(entry,modal){
  const {row,link,m,item,invalid,source}=entry;
  const title=invalid?'تعذر قراءة الطلب':(types[m.type]||'استلام')+' · '+(item?.name||'');
  const box=modal(title,'<form class="mv11-confirm m14-form m-review">'+
   '<div>'+h(link.site)+' · '+h(link.worker)+' <bdi>'+h(m?.date||row.at.slice(0,10))+'</bdi></div>'+
   (invalid?'':('<div class="m-summary"><strong>'+unit(item,m.qty)+'</strong><span>'+h(spec(item||{}))+(m.plot?' · حوض '+h(m.plot):'')+(m.toItem?' ← '+h(spec(m.toItem)):'')+(m.toSite?' ← '+h(m.toSite)+' '+h(m.toPlot):'')+(source?' · من '+h(source.site):'')+'</span></div>'+
    (item?.retail?'<p>'+productInfo(item)+'</p>':'')+
    (m.note?'<p>'+h(m.note)+'</p>':'')+
    (entry.req?'<small>'+(!entry.responded?'بانتظار الصور':entry.answers.find(a=>a.ticket===entry.req.ticket)?.unavailable?'تعذر على المسؤول إرفاق الصور':'وصل الرد')+' · '+h(entry.req.note)+'</small>':'')+
    '<div data-photos></div><div data-fields hidden></div>'))+
   '<div role="alert"></div><div class="r-actions">'+
   (!invalid?'<button type="submit" class="d7-primary" data-ok>اعتماد</button><button type="button" class="d7-text" data-edit>تعديل</button>'+
    (link.active&&(!entry.req||entry.responded)?'<button type="button" class="d7-text" data-ask>طلب صور</button>':''):'')+
   '<button type="button" class="d7-text" data-reject>استبعاد</button></div></form>');
  const q=s=>box.querySelector(s),fields=q('[data-fields]'),form=q('form'),ok=q('[data-ok]'),error=q('[role=alert]');
  let mode='approve',busy=false;
  if(!invalid)gallery(q('[data-photos]'),entry.photos,modal);
  const input=(n,label,v,max=34,attrs='')=>'<label>'+label+'<input name="'+n+'" value="'+h(v)+'" maxlength="'+max+'" '+attrs+'></label>';
  const buttons=()=>[q('[data-edit]'),q('[data-ask]'),q('[data-reject]')].filter(Boolean);
  function change(kind){
   mode=kind;error.textContent='';fields.hidden=kind==='approve';fields.innerHTML='';
   for(const b of buttons())b.hidden=kind!=='approve';
   ok.textContent=kind==='approve'?'اعتماد':kind==='ask'?'إرسال الطلب':'اعتماد التعديل';
   if(kind==='approve')return;
   fields.innerHTML=kind==='ask'?input('reason','ما المطلوب تصويره؟','',160,'placeholder="مثلا الشتلات التالفة والحوض"'):
    '<div class="m-pair">'+input('qty',U.area(item)?'المساحة م²':'العدد',m.qty,15,'inputmode="decimal" required')+input('plot','الحوض',m.plot)+'</div>'+
    (m.item&&!m.item.retail?input('plant','الصنف',m.item.name,96,'required')+
     (!U.area(item)?input('pot','الوعاء',m.item.pot,64)+'<div class="m-pair">'+input('dia','القطر',m.item.diameter,24)+input('height','الطول',m.item.height,24)+'</div>':''):'')+
    (m.toSite?'<label>إلى موقع<select name="destination">'+[...new Set([m.toSite,...listSites()])].map(s=>'<option>'+h(s)+'</option>').join('')+'</select></label>'+input('toPlot','إلى حوض',m.toPlot):'')+
    (m.type==='growth'?'<div class="m-pair">'+input('toDia','القطر الجديد',m.toItem.diameter,24)+input('toHeight','الطول الجديد',m.toItem.height,24)+'</div>':'')+
    (m.type==='repot'?input('toPot','الوعاء الجديد',m.toItem.pot,64):'')+input('note','السبب أو الملاحظة',m.note,160);
   fields.insertAdjacentHTML('beforeend','<button type="button" class="d7-text" data-back>رجوع</button>');
   q('[data-back]').onclick=()=>change('approve');
   fields.querySelector('input')?.focus();
  }
  if(!invalid)q('[data-edit]').onclick=()=>change('edit');
  if(q('[data-ask]'))q('[data-ask]').onclick=()=>change('ask');
  const value=n=>form.elements.namedItem(n)?.value.trim()||'';
  function edit(){
   const changed={...m,qty:Number(digits(value('qty'))),plot:value('plot'),note:value('note')};
   if(m.item&&!m.item.retail){
    const a=changed.item={...m.item,name:value('plant')};
    if(!U.area(a))Object.assign(a,{pot:value('pot'),diameter:digits(value('dia')),height:digits(value('height'))});
    if(key(m.item)!==key(a))a.barcode='';
    if(m.type==='growth')changed.toItem={...a,barcode:'',diameter:digits(value('toDia')),height:digits(value('toHeight'))};
    if(m.type==='repot')changed.toItem={...a,barcode:'',pot:value('toPot')};
   }
   if(m.type==='transfer')Object.assign(changed,{toSite:value('destination'),toPlot:value('toPlot')});
   return changed;
  }
  async function submit(kind){
   if(busy)return;
   busy=true;error.textContent='';
   for(const b of box.querySelectorAll('button'))b.disabled=true;
   try{
    if(await act(entry,kind,kind==='edit'?edit():kind==='ask'?value('reason'):null))box.close();
   }catch(e){
    error.textContent=e.message==='reviewed'||e.message==='conflict'?'تغير الطلب. حدث الصفحة.':/^[ء-ي]/.test(e.message)?e.message:'راجع الحقول والاتصال ثم حاول مجددا.';
   }finally{busy=false;for(const b of box.querySelectorAll('button'))b.disabled=false}
  }
  form.onsubmit=e=>{e.preventDefault();if(!invalid)submit(mode)};
  q('[data-reject]').onclick=()=>{if(confirm('استبعاد الطلب دون تغيير الرصيد؟'))submit('reject')};
  box.oncancel=e=>{if(busy)e.preventDefault()};
 }
 let nextPoll=0;
 async function cycle(all){
  if(!good()||!stock.loaded)return;
  error='';
  try{
   // One authenticated read from the existing field adapter, shared by
   // invitations, guides and pending submissions. Never list records as a guest.
   const snapshot=await storage.list();
   if(!good())return;
   nextPoll=Date.now()+Math.min(300000,Math.max(45000,snapshot.inbox.length*350));
   await load(snapshot);
   if(links.size){
    const rows=snapshot.inbox.filter(r=>r.state==='pending'&&links.has(r.link));
    inbox=new Map(snapshot.inbox.filter(r=>links.has(r.link)).map(r=>[r.id,r]));
    await ingest(rows);
    if(all||dirty||unprepared){dirty=false;await publish()}
   }else review=[];
  }catch{error='تعذر تحديث روابط المسؤولين. أعد المزامنة عند الاتصال.'}
  if(active()){view?.();changed()}
 }
 function sync(all=false){
  if(!good())return;
  if(deciding)return;
  if(flight){if(all)full=true;return flight}
  return flight=cycle(all).finally(()=>{flight=null;if(full){full=false;sync(true)}});
 }
 const poll=setInterval(()=>{
  if(!document.hidden&&good()&&Date.now()>=nextPoll&&(error||[...links.values()].some(l=>l.active)))sync(!!error);
 },15000);
 function stop(){clearInterval(poll);view=null}
 function mount(ctx){
  const {host,modal,selectedSite}=ctx;
  host.innerHTML='<div class="m-toolbar"><button class="d7-primary" data-record>＋ تسجيل حركة</button><button class="d7-text" data-mk>إصدار رابط حركة</button></div><div data-alert role="status"></div><details data-supervisors><summary>روابط المسؤولين <b></b></summary><div data-links></div></details><div data-review></div>';
  const find=s=>host.querySelector(s);
  const action=(attr,id,label)=>'<button class="d7-text" data-'+attr+'="'+h(id)+'">'+label+'</button>';
  function render(){
   if(!ctx.active())return;
   const list=[...links.values()].sort((a,b)=>Number(b.active)-Number(a.active)||b.created.localeCompare(a.created));
   find('summary b').textContent=' · '+fmt(list.filter(l=>l.active).length)+' نشط';
   find('[data-links]').innerHTML=list.map(r=>'<div class="mv11-detail"><span><b>'+h(r.site)+'</b> · '+h(r.worker)+'</span>'+(r.active?action('copy',r.id,'نسخ الرابط')+action('stop',r.id,'إيقاف'):'<small>متوقف</small>')+'</div>').join('')||'<p>لم تصدر روابط بعد.</p>';
   find('[data-alert]').textContent=error||(unprepared?'تعذر تحديث دليل بعض الروابط. أعد المزامنة.':!stock.loaded?'جار تحميل أرصدة المواقع…':'');
   find('details').hidden=!list.length;
   find('[data-review]').innerHTML=review.length?'<h3>بانتظار الاعتماد · '+fmt(review.length)+'</h3>'+review.map(v=>{
    const {row,link,m,item,invalid,req,responded,photos}=v;
    const label=invalid?'طلب غير مكتمل':(types[m.type]||'استلام')+' · '+h(item?.name)+' · '+unit(item,m.qty);
    const flag=responded?'وصل الرد':req?'بانتظار الصور':photos?.length?'صور مرفقة':'';
    return '<button class="m-ticket" data-review-id="'+row.id+'"><span><b>'+label+'</b><small>'+h(link.site)+' · '+h(link.worker)+' · '+h(m?.date||row.at.slice(0,10))+(flag?' · '+flag:'')+'</small></span><em>مراجعة</em></button>';
   }).join('') :'';
  }
  function showURL(value){
   const box=modal('رابط حركة المخزون','<div class="mv11-confirm m14-form"><p>أرسله للمسؤول فقط. يلزم الاتصال عند الفتح الأول.</p><input dir="ltr" aria-label="الرابط الخاص" readonly><button class="d7-primary">نسخ الرابط</button></div>');
   const input=box.querySelector('input');input.value=value;
   const btn=box.querySelector('.d7-primary');
   btn.onclick=async()=>{try{await navigator.clipboard.writeText(value);btn.textContent='تم نسخ الرابط'}catch{input.select();btn.textContent='حدد الرابط وانسخه'}};
  }
  function create(){
   const sites=listSites();
   const box=modal('إصدار رابط حركة','<form class="mv11-confirm m14-form"><label>الموقع<input name="site" list="sites-m14" value="'+h(selectedSite())+'" maxlength="80" required placeholder="اختر الموقع أو اكتب اسمه"></label><datalist id="sites-m14">'+sites.map(s=>'<option value="'+h(s)+'"></option>').join('')+'</datalist><label>اسم المسؤول<input name="worker" required maxlength="42" autocomplete="off"></label><div role="alert"></div><button class="d7-primary">إنشاء الرابط</button></form>');
   const form=box.querySelector('form'),btn=form.querySelector('button');
   form.onsubmit=async e=>{
    e.preventDefault();if(btn.disabled)return;
    btn.disabled=true;
    try{
     assert(stock.loaded&&good(),'انتظر اتصال اللوحة وتحميل الأرصدة.');
     const s=form.elements.site.value.trim(),name=toASCII(form.elements.worker.value).trim(),site=sites.find(v=>fold(v)===fold(s))||s;
     const currentLink=[...links.values()].find(r=>r.active&&selected(r.site,site)&&fold(r.worker)===fold(name));
     const value=currentLink?url(currentLink):await issue(site,name);
     if(!ctx.active())return;
     box.close();find('details').open=true;showURL(value);sync(true);
    }catch(err){btn.disabled=false;form.querySelector('[role=alert]').textContent=err.message===entryError||/^(حجم|انتظر)/.test(err.message)?err.message:issueError}
   };
  }
  host.onclick=async e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const a=b.dataset;
   if(a.mk!=null)return create();
   if(a.record!=null)return ctx.record();
   if(a.reviewId){const v=review.find(r=>r.row.id===a.reviewId);if(v)reviewBox(v,modal);return}
   const link=links.get(a.copy||a.stop);
   if(a.copy&&link?.active){
    try{await navigator.clipboard.writeText(url(link));b.textContent='تم النسخ'}catch{showURL(url(link))}
    return;
   }
   b.disabled=true;
   try{
    if(a.stop&&link&&confirm('إيقاف رابط '+link.worker+' في '+link.site+'؟ لن ترفع الحركات التي ما زالت على جهازه.')){
     await storage.revoke(link.id);link.active=false;render();sync(true);
    }
   }catch{find('[data-alert]').textContent='تعذر إتمام الطلب. حدث القائمة وحاول مجددا.'}
   finally{b.disabled=false}
  };
  view=render;render();
  return ()=>{if(view===render)view=null};
 }
 return {mount,issue,sync,current,stop,evidence,sites:listSites,publishIfDirty(){if(dirty&&!stock.pending.size)sync(true)},mark(){dirty=true},get links(){return links},get review(){return review}};
}
export {openQty,when as clock};
const metric=(k,n)=>'<div><small>'+k+'</small><bdi dir="ltr">'+n+'</bdi></div>';
const cmd=(k,label,id='')=>'<button type="button" class="d7-text" data-flow14="'+k+'" data-id="'+h(id)+'">'+label+'</button>';
const priceMap=ctx=>new Map(ctx.prices.map(p=>[ctx.key(p.item),p]));
const rowRef=(r,key)=>encodeURIComponent(JSON.stringify([r.key,key(r.item)]));
const unknown=r=>r.unconfirmed;
const stale=r=>r.qty>0&&r.age>=90;
function transit(ctx){
 return ctx.entries('move').filter(r=>r.receipts&&!r.void&&r.date<=ctx.to&&(inScope(r.site,ctx.site,r.plot,ctx.plan)||inScope(r.toSite,ctx.site,r.toPlot,ctx.plan))).map(r=>({...r,receipts:r.receipts.filter(v=>v.date<=ctx.to)})).filter(r=>openQty(r)>0);
}
function total(rows,value){return U.round(rows.reduce((a,r)=>a+value(r),0))}
export function insights(ctx,host,ship){
 const {stock,site,to,from,service}=ctx;
 const moving=transit(ctx),waiting=moving.filter(m=>!service.review.some(v=>v.m?.transfer===m.id));
 ship.hidden=!waiting.length||ctx.trial||to!==day();
 ship.innerHTML=!waiting.length?'':'<h2>نقل بانتظار الاستلام · '+fmt(waiting.length)+'</h2>'+waiting.map(m=>
 '<div class="mv11-detail"><span><b>'+printItem(m)+'</b><small>'+h(m.site)+' ← '+h(m.toSite)+' · '+h(m.worker)+' · '+h(m.date)+'</small><small>أرسل '+unit(m.item,m.qty)+' · استلم '+unit(m.item,U.round(m.qty-openQty(m)))+' · المتبقي '+unit(m.item,openQty(m))+'</small></span>'+(stock.pending.has(m.id)?'<small>بانتظار الرفع</small>':cmd('accept','تسجيل استلام',m.id))+'</div>').join('');
 if(!stock.loaded){host.innerHTML='<p class="mv11-note">بانتظار تحميل الأرصدة المعتمدة.</p>';return}
 const all=service.current(site,to,false,ctx.trial),sums=totals(all),rows=all.filter(r=>r.confirmed),plants=rows.filter(r=>!U.area(r.item)),areas=rows.filter(r=>U.area(r.item)),rates=priceMap(ctx);
 const priced=rows.filter(r=>r.qty>0&&rates.has(ctx.key(r.item)));
 const amount=total(priced,r=>r.qty*rates.get(ctx.key(r.item)).price);
 const review=sums.review;
 const events=ctx.entries('move').filter(m=>!m.void&&m.date>=from&&m.date<=to&&inScope(m.site,site,m.plot,ctx.plan)&&!U.area(m.item));
 const sum=type=>total(events.filter(m=>m.type===type),r=>+r.qty);
 const prev=from?new Date(Date.parse(from)-86400000).toISOString().slice(0,10):'';
 const opening=prev?service.current(site,prev,false,ctx.trial).filter(r=>!U.area(r.item)):[];
 const divisor=opening.some(unknown)?0:total(opening,r=>r.qty);
 const ratio=k=>divisor>0?(sum(k)/divisor*100).toLocaleString('en-US',{maximumFractionDigits:2})+'%':'—';
 const breakdown=new Map();
 for(const m of events.filter(r=>r.type==='loss')){
  const label=m.site+' · '+(m.note||'دون سبب مسجل');
  breakdown.set(label,(breakdown.get(label)||0)+m.qty);
 }
 const unsold=plants.filter(stale);
 const inTransit=total(moving.filter(m=>!U.area(m.item)),openQty);
 const noPrice=rows.filter(r=>r.qty>0).length-priced.length;
 const open=host.querySelector('details')?.open;
 host.innerHTML='<div class="mv11-line"><h3>'+(ctx.trial?'تجريبي سابق':'الرصيد المعتمد')+' · '+h(site==='__yard__'?'ساحة الانتظار':site||'كل المواقع')+' · <bdi>'+h(to)+'</bdi></h3></div>'+
  (rows.length?'<div class="m14-k">'+metric('الموجود',fmt(sums.qty))+metric('المحجوز',fmt(sums.held))+metric('المتاح',fmt(sums.available))+metric('المساحة م²',fmt(sums.area))+'</div>':'<p class="mv11-note">لا يوجد رصيد مؤكد في هذا النطاق.</p>')+
  (sums.area!=null?'<p class="mv11-note">المساحة المحجوزة '+fmt(sums.areaHeld)+' م² · المتاحة '+fmt(sums.areaFree)+' م²</p>':'')+
  (moving.length?'<p class="mv11-note">قيد النقل · '+fmt(inTransit)+' شتلة.</p>':'')+
  (review.length?'<div class="mv11-risk">للمراجعة · '+fmt(review.length)+' بند خارج الإجمالي المعتمد '+review.slice(0,3).map(r=>cmd('trace',h(r.item.name)+' <bdi dir="ltr">'+unit(r.item,r.qty)+'</bdi>',rowRef(r,ctx.key))).join(' ')+'</div>':'')+
  '<details class="m14-admin" '+(open?'open':'')+'><summary>الإنتاج والتالف والقيمة التقديرية</summary><div class="m14-k">'+metric('إنتاج الفترة',fmt(sum('production')))+metric('مشتريات',fmt(sum('purchase')))+metric('انتقال لمقاس أكبر',ratio('growth'))+metric('نسبة التالف',ratio('loss'))+'</div>'+
  '<p class="mv11-note">النسب من رصيد أول الفترة.</p>'+
  '<div class="mv11-detail"><span>القيمة التقديرية بالريال</span><bdi dir="ltr">'+(priced.length?amount.toLocaleString('en-US',{maximumFractionDigits:2})+' SAR':'—')+'</bdi></div><p class="mv11-note">'+fmt(noPrice)+' بند موجب دون سعر لم يدخل في التقدير.</p>'+
  '<h3>أسباب التالف</h3>'+([...breakdown].map(([k,n])=>'<div class="mv11-detail"><span>'+h(k)+'</span><bdi>'+fmt(n)+'</bdi></div>').join('')||'<small>لا يوجد تالف مسجل في الفترة.</small>')+
  '<h3>دون بيع منذ 90 يوما · '+fmt(unsold.length)+'</h3>'+unsold.slice(0,20).map(r=>'<div class="mv11-detail"><span>'+h(r.site)+' · '+printItem(r)+'</span><bdi>'+fmt(r.qty)+'</bdi></div>').join('')+'</details>';
}
export function balanceList(ctx,find,limit,more){
 const prices=priceMap(ctx);
 const rows=ctx.service.current(ctx.site,ctx.to,false,ctx.trial).filter(r=>ctx.match(r.site,r.item.name,r.item.barcode,r.plot,spec(r.item),...(r.item.retail?[r.item.productId,r.item.serial]:[]))).sort((a,b)=>Number(unknown(b))-Number(unknown(a))||a.item.name.localeCompare(b.item.name,'ar'));
 const count=rows.length;
 return (count?rows.slice(0,limit).map(r=>{
  const price=prices.get(ctx.key(r.item)),id=rowRef(r,ctx.key),refs=productInfo(r.item);
  const controls=ctx.trial||r.unconfirmed?'':cmd('rate',price?'سعر الوحدة · '+fmt(price.price)+' ريال':'تحديد سعر الوحدة',id)+cmd('sale','بيع',id)+cmd('hold','حجز',id)+(r.held?cmd('release','فك الحجز',id):'');
  const why=r.ambiguous?'موقع يحتاج مطابقة':r.base?'جرد '+h(r.base.date):r.derived?'رصيد منقول':'دون رصيد افتتاحي';
  return '<div class="ns-row"><details class="mv11-event"><summary><span><strong>'+h(r.item.name)+'</strong><small>'+[r.site,spec({...r.item,plot:r.plot})].filter(Boolean).map(h).join(' · ')+'</small>'+(refs?'<small>'+refs+'</small>':'')+'<small>'+why+(stale(r)?' · بطيء الحركة':'')+'</small></span><span><bdi dir="ltr" class="'+(unknown(r)?'diffMinus':'')+'">'+unit(r.item,r.qty)+'</bdi><small>'+(unknown(r)?'للمراجعة · خارج الإجمالي':'المتاح '+unit(r.item,r.available))+'</small></span></summary><div class="mv11-balance">'+metric('الجرد',r.base?fmt(r.start):'—')+metric('وارد',fmt(r.in))+metric('صادر',fmt(r.out))+metric('محجوز',fmt(r.held))+metric('المتاح',r.confirmed?fmt(r.available):'—')+'</div><div class="mv11-detail">'+controls+'</div></details>'+cmd('trace','تفاصيل الرصيد',id)+'</div>';
 }).join('')+more(count):'<p class="mv11-empty">لا توجد أرصدة مطابقة.</p>');
}
export async function handle(ctx,a){
 if(a.flow14==='photos'){
  const m=ctx.get(a.id);
  if(!m)return;
  const box=ctx.modal('صور الحركة','<div class="mv11-confirm">جار التحميل…</div>'),host=box.querySelector('.mv11-confirm');
  try{
   const ids=[...(m.photoIds||[]),...(m.receipts||[]).flatMap(r=>r.photoIds||[])];
   const photos=[...safePhotos(m.photos),...(m.receipts||[]).flatMap(r=>safePhotos(r.photos)),...await ctx.service.evidence(ids)];
   host.textContent=photos.length?'':'لا توجد صور';gallery(host,photos,ctx.modal);
  }catch{host.textContent='تعذر تحميل الصور. حدث اللوحة عند الاتصال.'}
  return;
 }
 const {flow14:kind,id}=a;
 const receipt=kind==='accept';
 const record=receipt?ctx.get(id):ctx.service.current(ctx.site,ctx.to,false,ctx.trial).find(r=>rowRef(r,ctx.key)===id);
 if(!record)return;
 if(kind==='trace')return showTrace(ctx,record);
 if(ctx.trial||record.unconfirmed||isTrial(record))return;
 if(!receipt&&kind!=='rate'){ctx.openEntry(kind,record);return}
 const price=priceMap(ctx).get(ctx.key(record.item));
 const box=ctx.modal(receipt?'تسجيل استلام النقل':'تقدير سعر الوحدة','<form class="mv11-confirm m14-form"><strong>'+printItem(record)+'</strong>'+
 (receipt?'<p>'+h(record.site)+' ← '+h(record.toSite)+' · المتبقي '+unit(record.item,openQty(record))+'</p><label>اسم المستلم<input name="worker" maxlength="42" required></label><label>حوض الوصول<input name="plot" maxlength="34" value="'+h(record.toPlot)+'"></label>':'<p>يطبق السعر على الصنف والمقاس نفسيهما في جميع المواقع.</p>')+
 '<label>'+(receipt?'الكمية المستلمة':'السعر التقديري بالريال')+'<input required name="amount" dir="ltr" inputmode="decimal" value="'+(receipt?openQty(record):price?.price??'')+'"></label><div role="alert"></div><button class="d7-primary">'+(receipt?'اعتماد الاستلام':'حفظ السعر')+'</button></form>');
 const form=box.querySelector('form'),btn=form.querySelector('button');
 const photos=[];let processing=0;
 if(receipt)btn.before(choosePhotos(photos,photoAr,()=>{},n=>{processing+=n;btn.disabled=!!processing}));
 form.onsubmit=async e=>{
  e.preventDefault();if(btn.disabled||!ctx.active())return;
  btn.disabled=true;
  try{
   const n=Number(digits(toASCII(form.elements.amount.value)));
   assert(Number.isFinite(n)&&n>0);
   if(receipt){
    assert(ctx.get(id)?.token===record.token&&!ctx.stock.pending.has(id));
    const plot=form.elements.plot.value===record.toPlot?record.toPlot:newEntry(form.elements.plot.value,34);
    const r=receive(record,{transfer:id,qty:n,worker:newEntry(form.elements.worker.value,42,true),plot,at:new Date().toISOString(),date:day(),site:record.toSite,note:''},randomId());
    r.receipts.at(-1).photos=photos;assert(!isTrial(r)&&!placeOf(r.toSite,r.receipts.at(-1).plot,ctx.plan).ambiguous,'راجع وجهة النقل وحوض الاستلام.');
    await ctx.queue(r);
   }else{
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ctx.key(record.item)));
    const pid='z_n11_v_'+Array.from(new Uint8Array(hash).slice(0,16),n=>n.toString(16).padStart(2,'0')).join('');
    const saved=await ctx.savePrice({id:pid,kind:'unitPrice',price:n,item:record.item,token:ctx.uid(),updated:new Date().toISOString()},price?.rev||0);
    ctx.stock.records.set(pid,saved);ctx.notify();
   }
   box.close();
  }catch(err){form.querySelector('[role=alert]').textContent=err.message===entryError?entryError:receipt?'راجع الكمية المتبقية واسم المستلم وحالة المزامنة.':'راجع السعر واتصالك، ثم حدث الأرصدة.';btn.disabled=false}
 };
}
