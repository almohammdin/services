import {clean,english,label,stock,sameFarm,farmPlan,farmStock,sources,workbookRows,bedMatch} from './farm-plan.js?v=7';
import {esc as h,isTrial,placeOf} from './move/model.js?v=4';
import {validQty,fmt,totalLabel,area as isArea} from './count/units.js?v=3.7.0';

const valid=r=>r.qty>0&&!r.unconfirmed;
const total=rows=>totalLabel(rows.filter(valid));
const unit=(v,area)=>fmt(v)+(area?' م²':' شتلة');
function amount(r){
 if(r.kind==='unknown')return 'غير محدد';
 if(r.kind==='infinite')return '∞ غير محدد';
 if(r.kind==='plus'){
  const n=Number(english(r.qty).replace(/[,+٬]/g,''));
  return Number.isFinite(n)&&n>0?fmt(n)+'+':String(r.qty);
 }
 return r.qty==null?'غير محدد':unit(r.qty,r.area);
}
const path=(t,k,cls='')=>`<button type="button" class="${cls}" data-fs="${k}">${t}</button>`;
const waitingIcon='<svg aria-hidden="true" width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8"><circle cx="12" cy="12" r="9"/><path d="M12 6v6l4 2"/></svg>';
const title=r=>[r.section,r.plot].filter(Boolean).join(' / ')||'دون حوض';
// A reference points to one source row. It is never itself a stock entry.
function sourceBook(s,io,plan,sites){
 const counts=s.counts.filter(c=>!c.void&&!isTrial(c)&&!s.pending.has(c.id)&&c.date<=s.today);
 const book=workbookRows(s.sheets,counts,s.pending,s.today,s.placements);
 const placements=new Map((s.placements||[]).map(p=>[p.ref,p]));
 const imported=new Map();
 for(const batch of s.imports||[]){
  if(batch.void||s.pending.has(batch.id))continue;
  for(const row of batch.rows){
   const ref=row.importRef;
   if(!ref||!row.name||imported.has(ref))continue;
   const placement=placements.get(ref),site=placement?.site??batch.site??'';
   const bed=sameFarm(site,batch.site)?batch.bed||'':'';
   const {fileName,sheet}=batch;
   imported.set(ref,{imported:true,fileName,sheet,book:[fileName,sheet].filter(Boolean).join(' · '),
    original:row,ref,importRef:ref,cell:row.cell,name:row.name,barcode:row.barcode,
    spec:io.spec(row),kind:row.kind,qty:row.qty,area:isArea(row),site,bed,rev:placement?.rev||0,linked:''});
  }
 }
 const rank=r=>r.site?sites.findIndex(site=>sameFarm(site,r.site))+1:0;
 book.push(...[...imported.values()].sort((a,b)=>rank(a)-rank(b)));
 const byRef=new Map(book.map(r=>[r.ref,r]));
 const seen=new Map();
 for(const c of counts){
  const direct=new Map();
  for(const row of c.rows){
   if(isTrial(row))continue;
   for(const ref of [row.sourceCell,row.importRef])if(ref)direct.set(ref,row);
  }
  for(const ref of new Set([...(c.sourceRefs||[]),...direct.keys()])){
   const r=byRef.get(ref);
   if(!r)continue;
   const prior=seen.get(ref);
   if(prior&&(prior.date>c.date||prior.date===c.date&&prior.updated>=c.updated))continue;
   seen.set(ref,c);
   // Same-day merges may retain only sourceRefs. Never infer the grade
   // from the plant name alone when several sizes share that name.
   const item=direct.get(ref)||c.rows.find(row=>!isTrial(row)&&io.key(row)===io.key(r.original));
   const pos=placeOf(c.site,item?.plot,plan,c);
   r.linked=pos.site||c.site;r.date=c.date;r.item=item;
   r.traceSite=!window.NurseryAtlas.sites.has(plan.profile.site)&&sameFarm(pos.location,plan.profile.site)&&(pos.ambiguous||!pos.section&&!pos.plot)?'__yard__':pos.site;
  }
 }
 return book;
}
export function summary(s,io,groups=sources(s,io)){
 const plan=farmPlan(s.plan);
 const model=farmStock(plan,groups);
 const sites=s.sites.slice(0,5),book=sourceBook(s,io,plan,sites);
 const zones=model.beds.map(a=>a.z);
 const staged=book.filter(r=>!r.linked&&sameFarm(r.site,plan.profile.site)&&!bedMatch(zones,r.bed));
 return {...model,plan,book,staged,sites,loaded:s.loaded,
  offline:!s.online,pending:!!s.syncingStock||[...s.pending.values()].some(r=>['count','move'].includes(r.kind))};
}

export function showFarm(el,m,io){
 const {plan,beds,assigned,waiting,loaded,book,archive,trial=[]}=m;
 const count=beds.length,rows=[...assigned,...waiting],problems=rows.filter(r=>r.unconfirmed).length;
 const ready=beds.filter(a=>a.automatic&&a.stock!=='check').length;
 const confirmed=rows.filter(valid);
 const subtotal=field=>confirmed.length?totalLabel(confirmed.map(r=>({area:r.area,qty:r[field]}))):'0';
 const caption=list=>!loaded?'':list.some(valid)?total(list):list.some(r=>r.unconfirmed)?'للمراجعة':'0';
 const value=(list,known)=>loaded&&known?'<b>'+caption(list)+'</b>':'';
 const open=book.filter(r=>!r.linked&&!r.site),staged=m.staged;
 const readyRows=waiting.filter(r=>!r.unconfirmed&&r.available>0);
 const extra=[trial.length&&fmt(trial.length)+' بنود تجريبية',archive.length&&fmt(archive.length)+' من الجرد السابق'].filter(Boolean).join(' · ');
 const tone=a=>!loaded?'':a.stock==='live'?'live':a.stock==='check'?'review':a.stock==='zero'?'zero':'';
 const onMap=io.view==='map';
 const balance='الرصيد المعتمد'+value(rows,rows.length||ready);
 const tools=io.view==='inventory'?[['map','الخريطة'],['sites','أداء المواقع'],['files','ملف الجرد']]:[['inventory','الجرد'],['files','مستندات الجرد']];
 const html=`<div class="fs-top"><strong>${onMap?balance:h(window.NurseryAtlas.title(plan.profile.site))+' <span>· '+fmt(count)+' حوض</span>'}</strong>
 <div>${tools.filter(([k])=>k!==io.view).map(([k,t])=>path(t,k)).join('')}</div></div>
 <div class="fs-main"><div class="fs-status">
 <div class="fs-line">${onMap?'':'<span>'+balance+'</span>'}
 <small>${loaded?'أحواض بجرد أو توزيع معتمد · '+fmt(ready)+' من '+fmt(count):m.offline?'لا يتوفر رصيد متزامن':'جار تحميل الأرصدة…'}</small></div>
 ${loaded&&(confirmed.length||ready)?'<div class="fs-line"><span>المحجوز <strong>'+subtotal('held')+'</strong></span><span>المتاح <strong>'+subtotal('available')+'</strong></span></div>':''}
 <div class="fs-beds" aria-label="الانتقال إلى حوض">${beds.map(a=>{
 const tip=h(label(a.z)+' · '+(!loaded?'جار التحديث':a.stock==='live'?a.total:stock[a.stock][0]));
 return `<button type="button" data-fs-bed="${h(a.z.id)}" class="${tone(a)}" aria-label="${tip}" title="${tip}">${h(a.z.number)}</button>`;
 }).join('')}</div>
 <div class="fs-legend"><span>داخل الأحواض${value(assigned,ready||assigned.length)}</span><span>أخضر · رصيد</span><span>رمادي · بلا جرد</span>${problems?'<span>للمراجعة · '+fmt(problems)+'</span>':''}</div></div>
 <div class="yard-card" data-empty="${!waiting.length&&!staged.length}"><button type="button" data-fs="waiting" class="fs-wait"><span>${waitingIcon} ساحة الانتظار${onMap?'':' · '+h(window.NurseryAtlas.title(plan.profile.site))} <span>←</span></span>${value(waiting,true)}<small>${loaded?(waiting.length||staged.length?fmt(waiting.length+staged.length)+' بند دون حوض'+(staged.length?' · '+fmt(staged.length)+' بانتظار العد':''):'لا توجد بنود معلقة'):'بانتظار المزامنة'}${extra?' · '+extra+' خارج الرصيد':''}</small></button><div>${path('متاح للتوزيع · '+fmt(readyRows.length),'ready')}${path('بانتظار العد · '+fmt(staged.length),'staged')}</div></div>
 </div>
 ${onMap?'':`<div class="fs-source fs-workbook">${path('بانتظار تحديد المزرعة'+(loaded?' · '+fmt(open.length):''),'book')}<span>أوراق الجرد الحالية · جميع المزارع</span>${path('كل البنود · '+fmt(book.length)+' ←','all')}</div>`}
 ${m.pending||m.offline?'<small class="fs-warning">تظهر آخر أرصدة متزامنة. تحديث التوزيع متاح عند اكتمال المزامنة.</small>':''}`;
 if(el.innerHTML!==html)el.innerHTML=html;
 el.classList.add('fs-card');
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {fs,fsBed}=b.dataset;
  if(fsBed)io.bed(fsBed);
  else if(fs==='waiting'&&io.searchYard)io.searchYard();
  else if(fs==='ready'||fs==='staged')showList(m,io,'waiting','',fs);
  else if(fs==='all')showList(m,io,'book','','all');
  else if(fs==='waiting'||fs==='book')showList(m,io,fs);
  else if(fs)io.go(fs);
 };
}

export function rowMatches(r,words){
 const data=clean([r.name,r.spec,r.barcode,r.cell,r.site,r.section,r.bed,r.plot,r.linked,r.book].join(' '));
 return words.every(w=>data.includes(w));
}
export function showList(m,io,mode,query='',initial='',exactRef=''){
 const paper=mode==='book',matches=paper?m.book:[...m.waiting,...m.staged];
 const unplaced=m.book.filter(r=>!r.linked&&!r.site).length;
 const originals=paper?[...new Set(m.book.filter(r=>!r.imported&&Number.isInteger(r.index)).map(r=>r.index))]:[];
 const box=io.modal(paper?'أوراق الجرد الحالية':'ساحة الانتظار · '+window.NurseryAtlas.title(m.plan.profile.site),`
  <div class="fs-list">
   <p>${paper?'اختر المزرعة للبند ثم تحقق من الكمية في الموقع. الرمز ∞ يعني كمية غير محددة، وعلامة + تعني حدا أدنى. تدخل الكمية في الرصيد بعد اعتماد الجرد.':'التوزيع يحافظ على إجمالي رصيد المزرعة. بنود المستندات بانتظار العد لا تدخل في الرصيد حتى اعتماد الجرد.'}</p>
   <div class="fs-tools"><input type="search" aria-label="بحث في البنود" placeholder="الصنف، المقاس أو الباركود" value="${h(query)}"><select aria-label="تصفية البنود">
   ${paper?'<option value="open">بانتظار تحديد المزرعة</option><option value="placed">بانتظار العد</option><option value="exact">كمية محددة</option><option value="plus">كمية بعلامة +</option><option value="infinite">كمية غير محددة ∞</option><option value="unknown">كمية تحتاج تحقق</option><option value="linked">مرتبط بجرد معتمد</option><option value="all">كل البنود</option>'+m.sites.map((site,i)=>'<option value="site'+i+'">'+h(window.NurseryAtlas.title(site))+'</option>').join(''):
    '<option value="waiting">دون حوض ('+fmt(matches.length)+')</option><option value="ready">متاح للتوزيع</option><option value="staged">بانتظار العد ('+fmt(m.staged.length)+')</option>'+(m.trial.length?'<option value="trial">سجلات تجريبية ('+fmt(m.trial.length)+')</option>':'')+(m.archive.length?'<option value="archive">جرد سابق ('+fmt(m.archive.length)+')</option>':'')}
   </select></div>
   ${originals.length?'<div class="fs-source">'+originals.map(i=>path((i?'الشتلات':'الشجيرات')+' · '+h(m.book.find(r=>r.index===i).stamp),'sheet'+i)).join('')+'</div>':''}
   <div class="fs-count" role="status"></div><div class="fs-items"></div><div class="fs-pager"></div>
  </div>`,'fs-dialog');
 const q=s=>box.querySelector(s),search=q('input'),filter=q('select'),items=q('.fs-items');
 if(initial)filter.value=initial;
 let shown=[],limit=25;
 function draw(){
  const k=filter.value,words=clean(search.value).split(/\s+/);
  const base=paper||k==='waiting'?matches:k==='ready'?m.waiting.filter(r=>r.available>0&&!r.unconfirmed):m[k];
  const include=r=>!paper||k==='all'||(k==='linked'?!!r.linked:k==='open'?!r.linked&&!r.site:
   k==='placed'?!!r.site&&!r.linked:k.startsWith('site')?sameFarm(r.site,m.sites[+k.slice(4)]):r.kind===k);
  shown=base.filter(r=>(!exactRef||r.ref===exactRef)&&include(r)&&rowMatches(r,words));
  const live=shown.filter(r=>!r.original);
  const note=k==='trial'||k==='archive'?' · خارج الرصيد المعتمد':!paper&&live.some(valid)?' · '+total(live):'';
  q('.fs-count').textContent=fmt(shown.length)+' بند'+note;
  items.innerHTML=shown.slice(0,limit).map((r,i)=>{
   const location=[window.NurseryAtlas.title(r.site),r.bed].filter(Boolean).join(' / ');
   const from=r.original?[r.book,r.cell,r.linked?'معتمد · '+r.linked:r.site?location+' · بانتظار العد':'دون موقع محدد']:k==='archive'?[r.book,title(r)]:[title(r),r.date||r.last,r.held&&!r.unconfirmed?'محجوز '+unit(r.held,r.area):'',r.unconfirmed?'يحتاج مراجعة الرصيد':''];
   const ok=(k==='waiting'||k==='ready')&&!r.unconfirmed&&r.available>0&&m.loaded&&!m.pending&&!m.offline;
   const trace=!!(io.balance&&io.key&&r.item&&(!r.original||r.linked));
   const act=r.original?(r.linked?'عرض الجرد':r.site?'جرد البند':''):ok?(io.preferredBed?'توزيع للحوض '+h(io.preferredBed):'توزيع'):!trace&&k==='waiting'?'الحركة':'';
   return `<div class="fs-item"><div><strong>${h(r.name)}</strong> <small>${h(r.spec||'')}</small>
    <small>${h(from.filter(Boolean).join(' · '))}</small></div><bdi>${h(amount(r))}</bdi>
    ${trace?path('تفاصيل الرصيد','src'+i):''}
    ${r.original&&!r.linked?path(r.site?'تغيير الموقع':'تحديد المزرعة','loc'+i):''}${act?path(act,'row'+i):''}</div>`;
  }).join('')||'<p>'+(!m.loaded?'بانتظار تحميل الأرصدة.':search.value?'لا توجد بنود مطابقة.':k==='waiting'?'الساحة فارغة. تظهر هنا نباتات هذه المزرعة التي لم يحدد لها حوض.':'لا توجد بنود بهذه الحالة.')+'</p>';
  q('.fs-pager').innerHTML=(shown.length>limit?path('عرض المزيد','more'):'')+(paper?path('فتح مستند الجرد','files'):path(m.loaded&&unplaced?'بانتظار تحديد المزرعة · '+fmt(unplaced):'أوراق الجرد الحالية','book'));
 }
 search.oninput=filter.onchange=()=>{limit=25;exactRef='';draw()};
 q('.fs-list').onclick=e=>{
  const k=e.target.closest('button')?.dataset.fs;if(!k)return;
  if(k==='more'){limit+=25;draw();return}
  if(k==='book'){box.close();return showList(m,io,'book')}
  if(k==='files'){box.close();return io.go('files')}
  if(k.startsWith('sheet')){box.close();return io.sheet(+k.slice(5))}
  const r=shown[+k.slice(3)];if(!r)return;
  if(k.startsWith('loc'))return place(m,io,r,box);
  if(k.startsWith('src')&&r.item){
   const site=['waiting','ready'].includes(filter.value)&&!window.NurseryAtlas.sites.has(m.plan.profile.site)?'__yard__':r.traceSite||r.site||m.plan.profile.site;
   box.close();return io.balance(site,r.item.name||r.name,io.key(r.item),!!r.trial);
  }
  if(r.original){
   if(r.linked){
    const preview=io.modal('الجرد المعتمد',`<div class="fs-pick"><strong>${h(r.name)} · ${h(r.spec)}</strong>
     <span>${h(r.linked)} · ${h(r.date)}</span><small>المصدر · ${h(r.book)} · ${h(r.cell)}</small>
     ${path('عرض حركة المخزون','movement')}</div>`,'fs-dialog');
    preview.querySelector('[data-fs="movement"]').onclick=()=>{
     preview.close();box.close();
     if(io.balance)return io.balance(r.traceSite||r.site||m.plan.profile.site,r.item?.name||r.name,r.item?io.key(r.item):'');
     io.go('movement');
    };
   }
   else if(io.prepare(r))box.close();
  }else if(!r.unconfirmed&&r.available>0&&!m.offline&&m.loaded&&!m.pending){
   distribute(m,io,r,box);
  }else{box.close();io.go('movement')}
 };
 draw();
}
function place(m,io,row,parent){
 const box=io.modal('تحديد المزرعة',`<form class="fs-pick"><strong>${h(row.name)} · ${h(row.spec)}</strong>
  <span>كمية الورقة · <bdi>${h(amount(row))}</bdi></span>
  <label>المزرعة<select><option value="">بانتظار تحديد المزرعة</option>${m.sites.map(site=>`<option value="${h(site)}" ${site===row.site?'selected':''}>${h(window.NurseryAtlas.title(site))}</option>`).join('')}</select></label>
  <small></small><span role="alert"></span><button class="d7-primary" type="submit">حفظ الموقع</button></form>`,'fs-dialog');
 const form=box.querySelector('form'),submit=form.querySelector('button'),close=box.querySelector('.d7-close'),error=form.querySelector('[role=alert]'),select=form.querySelector('select');
 const hint=()=>{
  submit.disabled=select.value===row.site;
  form.querySelector('small').textContent=sameFarm(select.value,m.plan.profile.site)?'سينتقل البند إلى ساحة انتظار الأحواض. يتحدث الرصيد بعد العد والاعتماد.':select.value?'سيظهر في قائمة المزرعة بانتظار العد والاعتماد.':'يبقى البند خارج أرصدة المزارع.';
 };
 select.onchange=hint;hint();
 box.oncancel=e=>{if(close.disabled)e.preventDefault()};
 form.onsubmit=async e=>{
  e.preventDefault();if(submit.disabled)return;
  const site=select.value;
  select.disabled=submit.disabled=close.disabled=true;error.textContent='';
  try{await io.place(row,site);box.close();parent.close();io.located(site)}
  catch(err){error.textContent=err.message;select.disabled=submit.disabled=close.disabled=false}
 };
}
export function distribute(m,io,row,parent){
 const direct=!parent;
 const box=io.modal('توزيع على حوض · '+window.NurseryAtlas.title(m.plan.profile.site),`<form class="fs-pick">
  <strong>${h(row.name)} · ${h(row.spec)}</strong>
  <span>المتاح ${unit(row.available,row.area)}${row.held?' · المحجوز '+fmt(row.held):''}</span>
  <label>الحوض<select required><option value="">اختر الحوض</option>${m.beds.map(a=>`<option value="${h(a.z.number)}">${h(label(a.z))}</option>`).join('')}</select></label>
  <label>${row.area?'كم متر مربع تريد نقله؟':'كم شتلة تريد نقلها؟'}<input dir="ltr" required inputmode="${row.area?'decimal':'numeric'}" placeholder="0" value="${direct?'':row.available}"></label>
  <button type="button" class="yard-all">نقل الكل · ${unit(row.available,row.area)}</button>
  <div class="yard-split"><progress max="100" value="100"></progress><output aria-live="polite"></output></div>
  <small>تسجل حركة نقل داخلية في ${h(window.NurseryAtlas.title(m.plan.profile.site))}. يبقى المحجوز في الساحة.</small>
  <span role="alert"></span><button class="d7-primary" type="submit">تأكيد التوزيع</button>
 </form>`,'fs-dialog');
 const form=box.querySelector('form'),submit=form.querySelector('[type=submit]'),close=box.querySelector('.d7-close'),error=form.querySelector('[role=alert]');
 if(io.preferredBed)form.querySelector('select').value=io.preferredBed;
 const amountBox=form.querySelector('input'),meter=form.querySelector('progress'),preview=form.querySelector('output');
 function project(){
  const value=english(amountBox.value).replace('٫','.'),n=Number(value),ok=validQty(value,row.area)&&n>0&&n<=row.available;
  submit.disabled=!ok;
  meter.value=ok?100*n/row.available:0;
  preview.textContent=ok?'للحوض '+unit(n,row.area)+' · المتبقي في الساحة '+unit(row.qty-n,row.area):value?'أدخل كمية ضمن المتاح':'المتبقي في الساحة '+unit(row.qty,row.area);
 }
 const takeAll=form.querySelector('.yard-all');
 takeAll.onclick=()=>{amountBox.value=row.available;project()};
 amountBox.oninput=project;project();
 if(direct)amountBox.focus();
 box.oncancel=e=>{if(close.disabled)e.preventDefault()};
 form.onsubmit=async e=>{
  e.preventDefault();if(submit.disabled)return;
  const qty=english(form.querySelector('input').value).replace('٫','.'),number=form.querySelector('select').value;
  const lock=value=>{submit.disabled=close.disabled=takeAll.disabled=amountBox.disabled=form.querySelector('select').disabled=value};
  lock(true);error.textContent='';
  try{
   await io.assign({row,number,qty,rev:m.plan.rev||0});
   box.close();parent?.close();
   io.bed(m.beds.find(a=>a.z.number===number).z.id);
  }catch(err){error.textContent=err.message;lock(false)}
 };
}
