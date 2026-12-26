import * as U from '../count/units.js?v=3.7.0';
import {randomId,taskKey,seal,unseal,line,returnAddress} from '../count/format.js?v=3.7.0';
import {prefix,esc as h,day,fold,openQty,receive,normalize,balances,legs,affects,after,spec} from './model.js?v=1';
export {legs,affects,after};
const fmt=U.fmt;
const unit=(item,n)=>fmt(n)+(U.area(item)?' م²':'');
const when=iso=>!iso?'':new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(iso));
const role='movements';
const issueError='تعذر إصدار الرابط. تحقق من الاتصال واسم المسؤول والموقع.';
function assert(x,msg='البيانات غير مكتملة'){if(!x)throw Error(msg)}
const selected=(a,b)=>!b||fold(a)===fold(b);
const printItem=r=>[r.item.name,spec({...r.item,plot:''}),r.plot?'حوض '+r.plot:''].filter(Boolean).map(h).join(' · ');
function slim({name,pot,diameter,height,barcode}){
 return {name,pot,diameter,height,barcode};
}
const base=(a,items)=>JSON.stringify([fold(a.site),items(a.item),fold(a.plot)]);
export function manager(io){
 const {storage,active,key,canonical,entries,stock,types,valid,siteNames,owner,changed}=io;
 let links=new Map(),review=[],error='',flight,dirty=false,full=false,view=null,unprepared=0;
 const good=()=>active()&&navigator.onLine;
 const synced=k=>entries(k).filter(r=>!r.void&&!stock.pending.has(r.id));
 const listSites=()=>[...new Set([...siteNames(),...[...links.values()].filter(r=>r.active).map(r=>r.site)])].filter(s=>s&&s.length<=80);
 const current=(site='',to=day(),onlySaved=false)=>{
  const get=onlySaved?synced:entries;
  return balances({site,to,moves:get('move'),counts:get('count'),key,canonical});
 };
 const url=r=>new URL('move/#'+r.id+'.'+r.secret,io.root).href;
 function guide(site){
  const rows=current(site,day(),true);
  const items=rows.map(r=>({...slim(r.item),plot:r.plot,balance:r.base?r.available:null})).sort((a,b)=>Number(b.balance>0)-Number(a.balance>0)||a.name.localeCompare(b.name,'ar'));
  const incoming=synced('move').filter(r=>r.receipts&&openQty(r)>0&&selected(r.toSite,site))
   .map(r=>({id:r.id,version:r.rev,site:r.site,date:r.date,item:slim(r.item),qty:openQty(r),toPlot:r.toPlot||''}));
  const book=io.catalog(),known=new Set(items.map(key)),catalog=[];
  for(const it of book.items){
   const k=key(it);if(known.has(k))continue;
   known.add(k);catalog.push(slim(it));
  }
  const sites=listSites().filter(s=>!selected(s,site)).sort();
  const g={items,incoming,sites,pots:book.choices.pot,catalog,hasCount:rows.some(r=>r.base)};
  if(!items.length)g.items=g.catalog.splice(0);
  if(new TextEncoder().encode(JSON.stringify(g)).length>680000)g.catalog=[];
  return g;
 }
 async function issue(site,worker){
  site=line(site,80,true);worker=line(worker,42,true);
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
   const g=cached.get(r.site),content=JSON.stringify(g);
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
 async function ingest(rows){
  let wrote=false;
  review=[];
  for(const row of rows.sort((a,b)=>a.at.localeCompare(b.at))){
   if(!good())break;
   const link=links.get(row.link);if(!link)continue;
   let record,label='تعذر التحقق من بيانات الحركة';
   try{
    const payload=await unseal(link.k,'move/'+row.link+'/'+row.id,row.box);
    const m=normalize(link,payload);
    if(m.type==='receive'){
     const source=stock.records.get(m.transfer);
     label='استلام يحتاج مراجعة · '+(source?.item?.name||'')+' · '+fmt(m.qty);
     assert(!stock.pending.has(m.transfer));
     // A stale phone must not apply a second receipt against a different remaining balance.
     assert(payload.version===source?.rev);
     record=receive(source,m,row.id);
    }else{
     label=types[m.type]+' · '+m.item.name+' · '+unit(m.item,m.qty);
     if(m.type==='transfer')assert((listSites().some(s=>selected(s,m.toSite))||selected(m.site,m.toSite))&&m.toSite);
     assert(!valid(m,day()));
     record={...m,kind:'move',rev:0,id:'z_n11_m_'+io.uid(),fieldSubmission:row.id};
    }
   }catch{review.push({row,link,label});continue}
   try{await decide(row,link,record);wrote=true}
   catch(e){
    if(['conflict','reviewed'].includes(e.message)){io.refresh();continue}
    error='توجد حركات لم تدمج بعد. ستعاد المحاولة تلقائيا.';break;
   }
  }
  return wrote;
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
    if(await ingest(rows))dirty=true;
    if(all||dirty||unprepared){dirty=false;await publish()}
   }else review=[];
  }catch{error='تعذر تحديث روابط المسؤولين. أعد المزامنة عند الاتصال.'}
  if(active()){view?.();changed()}
 }
 function sync(all=false){
  if(!good())return;
  if(flight){if(all)full=true;return flight}
  return flight=cycle(all).finally(()=>{flight=null;if(full){full=false;sync(true)}});
 }
 const poll=setInterval(()=>{
  if(!document.hidden&&good()&&Date.now()>=nextPoll&&(error||[...links.values()].some(l=>l.active)))sync(!!error);
 },15000);
 function stop(){clearInterval(poll);view=null}
 function mount(ctx){
  const {host,modal,selectedSite}=ctx;
  host.innerHTML='<div class="mv11-line"><h2>مسؤولو المواقع</h2><button class="d7-primary" data-mk>إصدار رابط حركة</button></div><p class="mv11-note">رابط مستقل لكل مسؤول. يرفع الجوال الحركات عند الاتصال. تتحدث الأرصدة عند فتح لوحة المدير وأثناء عملها. يؤكد المستلم الكمية المنقولة.</p><div data-alert role="status"></div><details><summary>روابط المسؤولين <b></b></summary><div data-links></div></details><div data-review></div>';
  const find=s=>host.querySelector(s);
  const action=(attr,id,label)=>'<button class="d7-text" data-'+attr+'="'+h(id)+'">'+label+'</button>';
  function render(){
   if(!ctx.active())return;
   const list=[...links.values()].sort((a,b)=>Number(b.active)-Number(a.active)||b.created.localeCompare(a.created));
   find('summary b').textContent=' · '+fmt(list.filter(l=>l.active).length)+' نشط';
   find('[data-links]').innerHTML=list.map(r=>'<div class="mv11-detail"><span><b>'+h(r.site)+'</b> · '+h(r.worker)+'</span>'+(r.active?action('copy',r.id,'نسخ الرابط')+action('stop',r.id,'إيقاف'):'<small>متوقف</small>')+'</div>').join('')||'<p>لم تصدر روابط بعد.</p>';
   find('[data-alert]').textContent=error||(unprepared?'تعذر تحديث دليل بعض الروابط. أعد المزامنة.':!stock.loaded?'جار تحميل أرصدة المواقع…':'');
   find('[data-review]').innerHTML=review.map(({row,link,label})=>'<div class="mv11-risk">'+h(link.site)+' · '+h(link.worker)+' · '+h(label)+' · '+h(row.at.slice(0,10))+action('reject',row.id,'استبعاد بعد المراجعة')+'</div>').join('');
  }
  function showURL(value){
   const box=modal('رابط حركة المخزون','<div class="mv11-confirm m14-form"><p>أرسله للمسؤول فقط. يفتح الرابط أول مرة مع الإنترنت وينتظر ظهور «جاهز للعمل دون نت».</p><input dir="ltr" aria-label="الرابط الخاص" readonly><button class="d7-primary">نسخ الرابط</button></div>');
   const input=box.querySelector('input');input.value=value;
   const btn=box.querySelector('.d7-primary');
   btn.onclick=async()=>{try{await navigator.clipboard.writeText(value);btn.textContent='تم نسخ الرابط'}catch{input.select();btn.textContent='حدد الرابط وانسخه'}};
  }
  function create(){
   const sites=listSites();
   const box=modal('إصدار رابط حركة','<form class="mv11-confirm m14-form"><label>الموقع<input name="site" list="sites-m14" value="'+h(selectedSite())+'" maxlength="80" required placeholder="اختر الموقع أو اكتب اسمه"></label><datalist id="sites-m14">'+sites.map(s=>'<option value="'+h(s)+'"></option>').join('')+'</datalist><label>اسم المسؤول<input name="worker" required maxlength="42" autocomplete="off"></label><p>يسمح الرابط بتسجيل الحركات واستلام النقل لهذا الموقع، ويعرض أصنافه وآخر أرصدته فقط. التسويات للمدير.</p><div role="alert"></div><button class="d7-primary">إنشاء الرابط</button></form>');
   const form=box.querySelector('form'),btn=form.querySelector('button');
   form.onsubmit=async e=>{
    e.preventDefault();if(btn.disabled)return;
    btn.disabled=true;
    try{
     assert(stock.loaded&&good(),'انتظر اتصال اللوحة وتحميل الأرصدة.');
     const s=form.elements.site.value.trim(),name=form.elements.worker.value.trim(),site=sites.find(v=>fold(s)===fold(v))||s;
     const currentLink=[...links.values()].find(r=>r.active&&selected(r.site,site)&&fold(r.worker)===fold(name));
     const value=currentLink?url(currentLink):await issue(site,name);
     if(!ctx.active())return;
     box.close();find('details').open=true;showURL(value);sync(true);
    }catch(err){btn.disabled=false;form.querySelector('[role=alert]').textContent=/^(حجم|انتظر)/.test(err.message)?err.message:issueError}
   };
  }
  host.onclick=async e=>{
   const b=e.target.closest('button');if(!b||b.disabled)return;
   const a=b.dataset;
   if(a.mk!=null)return create();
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
    if(a.reject&&confirm('استبعاد الطلب دون تعديل الرصيد؟')){
     const entry=review.find(v=>v.row.id===a.reject);
     await decide(entry.row,entry.link,null);sync(true);
    }
   }catch{find('[data-alert]').textContent='تعذر إتمام الطلب. حدث القائمة وحاول مجددا.'}
   finally{b.disabled=false}
  };
  view=render;render();
  return ()=>{if(view===render)view=null};
 }
 return {mount,issue,sync,current,stop,sites:listSites,publishIfDirty(){if(dirty&&!stock.pending.size)sync(true)},mark(){dirty=true},get links(){return links},get review(){return review}};
}
export {openQty,when as clock};
const metric=(k,n)=>'<div><small>'+k+'</small><bdi dir="ltr">'+n+'</bdi></div>';
const cmd=(k,label,id='')=>'<button type="button" class="d7-text" data-flow14="'+k+'" data-id="'+h(id)+'">'+label+'</button>';
const priceMap=ctx=>new Map(ctx.prices.map(p=>[ctx.key(p.item),p]));
const rowRef=(r,key)=>encodeURIComponent(base(r,key));
const unknown=r=>r.qty<0||r.available<0||r.held<0;
const stale=r=>r.qty>0&&r.age>=90;
function transit(ctx){
 return ctx.entries('move').filter(r=>r.receipts&&!r.void&&openQty(r)>0&&(selected(r.site,ctx.site)||selected(r.toSite,ctx.site)));
}
function total(rows,value){return U.round(rows.reduce((a,r)=>a+value(r),0))}
export function insights(ctx,host,ship){
 const {stock,site,to,from,service}=ctx;
 const moving=transit(ctx);
 ship.hidden=!moving.length;
 ship.innerHTML=!moving.length?'':'<h2>نقل بانتظار الاستلام · '+fmt(moving.length)+'</h2>'+moving.map(m=>
 '<div class="mv11-detail"><span><b>'+printItem(m)+'</b><small>'+h(m.site)+' ← '+h(m.toSite)+' · '+h(m.worker)+' · '+h(m.date)+'</small><small>أرسل '+unit(m.item,m.qty)+' · استلم '+unit(m.item,U.round(m.qty-openQty(m)))+' · المتبقي '+unit(m.item,openQty(m))+'</small></span>'+(stock.pending.has(m.id)?'<small>بانتظار الرفع</small>':cmd('accept','تسجيل استلام',m.id))+'</div>').join('');
 if(!stock.loaded){host.innerHTML='<p class="mv11-note">بانتظار تحميل الأرصدة المعتمدة.</p>';return}
 const rows=service.current(site,to),plants=rows.filter(r=>!U.area(r.item)),areas=rows.filter(r=>U.area(r.item)),rates=priceMap(ctx);
 const priced=rows.filter(r=>r.qty>0&&rates.has(ctx.key(r.item)));
 const amount=total(priced,r=>r.qty*rates.get(ctx.key(r.item)).price);
 const partial=rows.filter(r=>!r.base&&r.qty!==0).length,bad=rows.filter(unknown).length;
 const events=ctx.entries('move').filter(m=>!m.void&&m.date>=from&&m.date<=to&&selected(m.site,site)&&!U.area(m.item));
 const sum=type=>total(events.filter(m=>m.type===type),r=>+r.qty);
 const prev=from?new Date(Date.parse(from)-86400000).toISOString().slice(0,10):'';
 const opening=prev?service.current(site,prev).filter(r=>!U.area(r.item)):[];
 const divisor=opening.some(r=>!r.base||unknown(r))?0:total(opening,r=>r.qty);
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
 host.innerHTML='<div class="mv11-line"><h3>الرصيد في المواقع · <bdi>'+h(to)+'</bdi></h3>'+cmd('balance','عرض الأصناف')+'</div>'+
  (rows.length?'<div class="m14-k">'+metric('الشتلات',fmt(total(plants,r=>r.qty)))+metric('المحجوز',fmt(total(plants,r=>r.held)))+metric('المتاح',fmt(total(plants,r=>r.available)))+metric('المساحة م²',fmt(total(areas,r=>r.qty)))+'</div>':'<p class="mv11-note">اعتمد جرد الموقع لبدء احتساب رصيده.</p>')+
  (moving.length?'<p class="mv11-note">قيد النقل حاليا · '+fmt(inTransit)+' شتلة خارج رصيد المواقع حتى الاستلام.</p>':'')+
  (partial||bad?'<div class="mv11-risk">الرصيد جزئي · '+fmt(partial)+' بند دون رصيد افتتاحي · '+fmt(bad)+' بند برصيد سالب يحتاج مراجعة</div>':'')+
  '<details class="m14-admin" '+(open?'open':'')+'><summary>الإنتاج والتالف والقيمة التقديرية</summary><div class="m14-k">'+metric('إنتاج الفترة',fmt(sum('production')))+metric('مشتريات',fmt(sum('purchase')))+metric('انتقال لمقاس أكبر',ratio('growth'))+metric('نسبة التالف',ratio('loss'))+'</div>'+
  '<p class="mv11-note">النسب من رصيد الشتلات أول الفترة. قد تمر الشتلة بأكثر من مقاس. تظهر النسب عند توفر رصيد افتتاحي موجب.</p>'+
  '<div class="mv11-detail"><span>القيمة التقديرية بالريال</span><bdi dir="ltr">'+(priced.length?amount.toLocaleString('en-US',{maximumFractionDigits:2})+' SAR':'—')+'</bdi></div><p class="mv11-note">حسب سعر الوحدة الذي يدخله المدير من الأرصدة. '+fmt(noPrice)+' بند موجب دون سعر لم يدخل في التقدير.</p>'+
  '<h3>أسباب التالف</h3>'+([...breakdown].map(([k,n])=>'<div class="mv11-detail"><span>'+h(k)+'</span><bdi>'+fmt(n)+'</bdi></div>').join('')||'<small>لا يوجد تالف مسجل في الفترة.</small>')+
  '<h3>دون بيع منذ 90 يوما · '+fmt(unsold.length)+'</h3>'+unsold.slice(0,20).map(r=>'<div class="mv11-detail"><span>'+h(r.site)+' · '+printItem(r)+'</span><bdi>'+fmt(r.qty)+'</bdi></div>').join('')+'</details>';
}
export function balanceList(ctx,find,limit,more){
 const prices=priceMap(ctx);
 const rows=ctx.service.current(ctx.site,ctx.to).filter(r=>ctx.match(r.site,r.item.name,r.item.barcode,r.plot,spec(r.item))).sort((a,b)=>Number(unknown(b))-Number(unknown(a))||a.item.name.localeCompare(b.item.name,'ar'));
 const count=rows.length;
 return '<p class="mv11-note">آخر جرد لكل بند حتى تاريخ النهاية مع الحركات اللاحقة. الحجز يخفض المتاح فقط.</p>'+
 (count?rows.slice(0,limit).map(r=>{
  const price=prices.get(ctx.key(r.item)),id=rowRef(r,ctx.key);
  return '<details class="mv11-event"><summary><span><strong>'+h(r.item.name)+'</strong><small>'+h(r.site)+' · '+h(spec({...r.item,plot:r.plot}))+'</small><small>'+(r.base?'جرد '+h(r.base.date):'دون رصيد افتتاحي')+(stale(r)?' · بطيء الحركة':'')+'</small></span><span><bdi class="'+(unknown(r)?'diffMinus':'')+'">'+unit(r.item,r.qty)+'</bdi><small>المتاح '+unit(r.item,r.available)+'</small></span></summary><div class="mv11-balance">'+metric('الجرد',r.base?fmt(r.start):'—')+metric('وارد',fmt(r.in))+metric('صادر',fmt(r.out))+metric('محجوز',fmt(r.held))+metric('المتاح',fmt(r.available))+'</div><div class="mv11-detail">'+cmd('rate',price?'سعر الوحدة · '+fmt(price.price)+' ريال':'تحديد سعر الوحدة',id)+cmd('sale','بيع',id)+cmd('hold','حجز',id)+(r.held?cmd('release','فك الحجز',id):'')+'</div></details>';
 }).join('')+more(count):'<p class="mv11-empty">لا توجد أرصدة مطابقة.</p>');
}
export function handle(ctx,a){
 const {flow14:kind,id}=a;
 if(kind==='balance'){document.querySelector('[data-mode11="balance"]')?.click();document.querySelector('.mv11-list')?.scrollIntoView({block:'start'});return}
 const receipt=kind==='accept';
 const record=receipt?ctx.stock.records.get(id):ctx.service.current(ctx.site,ctx.to).find(r=>rowRef(r,ctx.key)===id);
 if(!record)return;
 if(!receipt&&kind!=='rate'){ctx.openEntry(kind,record);return}
 const price=priceMap(ctx).get(ctx.key(record.item));
 const box=ctx.modal(receipt?'تسجيل استلام النقل':'تقدير سعر الوحدة','<form class="mv11-confirm m14-form"><strong>'+printItem(record)+'</strong>'+
 (receipt?'<p>'+h(record.site)+' ← '+h(record.toSite)+' · المتبقي '+unit(record.item,openQty(record))+'</p><label>اسم المستلم<input name="worker" maxlength="42" required></label><label>حوض الوصول<input name="plot" maxlength="34" value="'+h(record.toPlot)+'"></label>':'<p>يطبق السعر على الصنف والمقاس نفسيهما في جميع المواقع.</p>')+
 '<label>'+(receipt?'الكمية المستلمة':'السعر التقديري بالريال')+'<input required name="amount" dir="ltr" inputmode="decimal" value="'+(receipt?openQty(record):price?.price??'')+'"></label><div role="alert"></div><button class="d7-primary">'+(receipt?'تأكيد الاستلام':'حفظ السعر')+'</button></form>');
 const form=box.querySelector('form'),btn=form.querySelector('button');
 form.onsubmit=async e=>{
  e.preventDefault();if(btn.disabled||!ctx.active())return;
  btn.disabled=true;
  try{
   const n=Number(form.elements.amount.value);
   assert(Number.isFinite(n)&&n>0);
   if(receipt){
    assert(ctx.stock.records.get(id)?.token===record.token&&!ctx.stock.pending.has(id));
    const r=receive(record,{transfer:id,qty:n,worker:line(form.elements.worker.value,42,true),plot:line(form.elements.plot.value,34),at:new Date().toISOString(),date:day(),site:record.toSite,note:''},randomId());
    await ctx.queue(r);
   }else{
    const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(ctx.key(record.item)));
    const pid='z_n11_v_'+Array.from(new Uint8Array(hash).slice(0,16),n=>n.toString(16).padStart(2,'0')).join('');
    const saved=await ctx.savePrice({id:pid,kind:'unitPrice',price:n,item:record.item,token:ctx.uid(),updated:new Date().toISOString()},price?.rev||0);
    ctx.stock.records.set(pid,saved);ctx.notify();
   }
   box.close();
  }catch{form.querySelector('[role=alert]').textContent=receipt?'راجع الكمية المتبقية واسم المستلم وحالة المزامنة.':'راجع السعر واتصالك، ثم حدث الأرصدة.';btn.disabled=false}
 };
}
