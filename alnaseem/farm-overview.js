import {clean,english,label,stock,sameFarm,farmPlan,farmStock,sources,workbookRows} from './farm-plan.js?v=5';
import {esc as h} from './move/model.js?v=2';
import {fmt,totalLabel} from './count/units.js?v=3.7.0';

const valid=r=>r.qty>0&&!r.unconfirmed;
const total=rows=>totalLabel(rows.filter(valid));
const unit=(v,area)=>fmt(v)+(area?' م²':' شتلة');
function amount(r){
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
export function summary(s,io,groups=sources(s,io)){
 const plan=farmPlan(s.plan);
 const model=farmStock(plan,groups);
 const book=workbookRows(s.sheets,s.counts,s.pending,s.today,s.placements);
 const staged=book.filter(r=>!r.linked&&sameFarm(r.site,plan.profile.site));
 return {...model,plan,book,staged,sites:s.sites.slice(0,5),loaded:s.loaded,
  offline:!s.online,pending:[...s.pending.values()].some(r=>['count','move'].includes(r.kind))};
}

export function showFarm(el,m,io){
 const {plan,beds,assigned,waiting,loaded,book,archive,trial=[]}=m;
 const count=beds.length,rows=[...assigned,...waiting],problems=rows.filter(r=>r.unconfirmed).length;
 const ready=beds.filter(a=>a.automatic&&a.stock!=='check').length;
 const caption=list=>!loaded?'':list.some(valid)?total(list):list.some(r=>r.unconfirmed)?'للمراجعة':'0';
 const value=(list,known)=>loaded&&known?'<b>'+caption(list)+'</b>':'';
 const open=book.filter(r=>!r.linked&&!r.site),staged=m.staged;
 const extra=[trial.length&&fmt(trial.length)+' بنود تجريبية',archive.length&&fmt(archive.length)+' من الجرد السابق'].filter(Boolean).join(' · ');
 const tone=a=>!loaded?'':a.stock==='live'?'live':a.stock==='check'?'review':a.stock==='zero'?'zero':'';
 const tools=[['map','الخريطة'],['inventory','الجرد'],['sites','المواقع'],['files','ملف الجرد']];
 const html=`<div class="fs-top"><strong>${h(plan.profile.site)} <span>· ${fmt(count)} حوضا</span></strong>
 <div>${tools.filter(([k])=>k!==io.view).map(([k,t])=>path(t,k)).join('')}</div></div>
 <div class="fs-main"><div class="fs-status">
 <div class="fs-line"><span>الرصيد المعتمد${value(rows,rows.length||ready)}</span>
 <small>${loaded?'أحواض بجرد أو توزيع معتمد · '+fmt(ready)+' من '+fmt(count):m.offline?'لا يتوفر رصيد متزامن':'جار تحميل الأرصدة…'}</small></div>
 <div class="fs-beds" aria-label="الانتقال إلى حوض">${beds.map(a=>{
 const tip=h(label(a.z)+' · '+(!loaded?'جار التحديث':a.stock==='live'?a.total:stock[a.stock][0]));
 return `<button type="button" data-fs-bed="${h(a.z.id)}" class="${tone(a)}" aria-label="${tip}" title="${tip}">${h(a.z.number)}</button>`;
 }).join('')}</div>
 <div class="fs-legend"><span>داخل الأحواض${value(assigned,ready||assigned.length)}</span><span>أخضر · رصيد</span><span>رمادي · بلا جرد</span>${problems?'<span>للمراجعة · '+fmt(problems)+'</span>':''}</div></div>
 ${path(`<span>${waitingIcon} ساحة الانتظار <span>←</span></span>${value(waiting,waiting.length)}<small>${loaded?(waiting.length||staged.length?fmt(waiting.length+staged.length)+' بند دون حوض'+(staged.length?' · '+fmt(staged.length)+' بانتظار العد':''):'لا توجد بنود معلقة'):'بانتظار المزامنة'}${extra?' · '+extra+' خارج الرصيد':''}</small>`,'waiting','fs-wait')}
 </div>
 <div class="fs-source fs-workbook">${path('بانتظار تحديد المزرعة'+(loaded?' · '+fmt(open.length):''),'book')}<span>أوراق الجرد الحالية · جميع المزارع</span>${path('كل البنود · '+fmt(book.length)+' ←','all')}</div>
 ${m.pending||m.offline?'<small class="fs-warning">تظهر آخر أرصدة متزامنة. تحديث التوزيع متاح عند اكتمال المزامنة.</small>':''}`;
 if(el.innerHTML!==html)el.innerHTML=html;
 el.classList.add('fs-card');
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const {fs,fsBed}=b.dataset;
  if(fsBed)io.bed(fsBed);
  else if(fs==='all')showList(m,io,'book','','all');
  else if(fs==='waiting'||fs==='book')showList(m,io,fs);
  else if(fs)io.go(fs);
 };
}

export function rowMatches(r,words){
 const data=clean([r.name,r.spec,r.barcode,r.cell,r.site,r.section,r.plot,r.linked,r.book].join(' '));
 return words.every(w=>data.includes(w));
}
export function showList(m,io,mode,query='',initial='',exactRef=''){
 const paper=mode==='book',matches=paper?m.book:[...m.waiting,...m.staged];
 const unplaced=m.book.filter(r=>!r.linked&&!r.site).length;
 const box=io.modal(paper?'أوراق الجرد الحالية':'ساحة الانتظار · '+m.plan.profile.site,`
  <div class="fs-list">
   <p>${paper?'جرد الربع الرابع 2026 · اختر المزرعة للبند، ثم تحقق من العدد في الموقع. الرمز ∞ يعني كمية غير محددة، وعلامة + تعني حدا أدنى.':'التوزيع يحافظ على إجمالي رصيد المزرعة. بنود المستندات بانتظار العد لا تدخل في الرصيد حتى اعتماد الجرد.'}</p>
   <div class="fs-tools"><input type="search" aria-label="بحث في البنود" placeholder="الصنف، المقاس أو الباركود" value="${h(query)}"><select aria-label="تصفية البنود">
   ${paper?'<option value="open">بانتظار تحديد المزرعة</option><option value="placed">بانتظار العد</option><option value="exact">كمية محددة</option><option value="plus">كمية بعلامة +</option><option value="infinite">كمية غير محددة ∞</option><option value="linked">مرتبط بجرد معتمد</option><option value="all">كل البنود</option>'+m.sites.map((site,i)=>'<option value="site'+i+'">'+h(site)+'</option>').join(''):
    '<option value="waiting">دون حوض ('+fmt(matches.length)+')</option><option value="staged">بانتظار العد ('+fmt(m.staged.length)+')</option>'+(m.trial.length?'<option value="trial">سجلات تجريبية ('+fmt(m.trial.length)+')</option>':'')+(m.archive.length?'<option value="archive">جرد سابق ('+fmt(m.archive.length)+')</option>':'')}
   </select></div>
   ${paper?'<div class="fs-source">'+[...new Set(m.book.map(r=>r.index))].map(i=>path((i?'الشتلات':'الشجيرات')+' · '+h(m.book.find(r=>r.index===i).stamp),'sheet'+i)).join('')+'</div>':''}
   <div class="fs-count" role="status"></div><div class="fs-items"></div><div class="fs-pager"></div>
  </div>`,'fs-dialog');
 const q=s=>box.querySelector(s),search=q('input'),filter=q('select'),items=q('.fs-items');
 if(initial)filter.value=initial;
 let shown=[],limit=25;
 function draw(){
  const k=filter.value,words=clean(search.value).split(/\s+/);
  const base=paper||k==='waiting'?matches:m[k];
  const include=r=>!paper||k==='all'||(k==='linked'?!!r.linked:k==='open'?!r.linked&&!r.site:
   k==='placed'?!!r.site&&!r.linked:k.startsWith('site')?r.site===m.sites[+k.slice(4)]:r.kind===k);
  shown=base.filter(r=>(!exactRef||r.ref===exactRef)&&include(r)&&rowMatches(r,words));
  const live=shown.filter(r=>!r.original);
  const note=k==='trial'||k==='archive'?' · خارج الرصيد المعتمد':!paper&&live.some(valid)?' · '+total(live):'';
  q('.fs-count').textContent=fmt(shown.length)+' بند'+note;
  items.innerHTML=shown.slice(0,limit).map((r,i)=>{
   const from=r.original?[r.book,r.cell,r.linked?'معتمد · '+r.linked:r.site?r.site+' · بانتظار العد':'دون موقع محدد']:k==='archive'?[r.book,title(r)]:[title(r),r.date||r.last,r.held?'محجوز '+fmt(r.held):'',r.unconfirmed?'يحتاج مراجعة الرصيد':''];
   const ok=k==='waiting'&&!r.unconfirmed&&r.available>0&&m.loaded&&!m.pending&&!m.offline;
   const act=r.original?(r.linked?'عرض الجرد':r.site?'جرد البند':''):ok?'توزيع':k==='waiting'?'الحركة':'';
   return `<div class="fs-item"><div><strong>${h(r.name)}</strong> <small>${h(r.spec||'')}</small>
    <small>${h(from.filter(Boolean).join(' · '))}</small></div><bdi>${h(amount(r))}</bdi>
    ${r.original&&!r.linked?path(r.site?'تغيير الموقع':'تحديد المزرعة','loc'+i):''}${act?path(act,'row'+i):''}</div>`;
  }).join('')||'<p>'+(!m.loaded?'بانتظار تحميل الأرصدة.':search.value?'لا توجد بنود مطابقة.':k==='waiting'?'الساحة فارغة. تظهر هنا نباتات المزرعة الرئيسية التي لم يحدد لها حوض.':'لا توجد بنود بهذه الحالة.')+'</p>';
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
  if(r.original){
   if(r.linked){
    const preview=io.modal('الجرد المعتمد',`<div class="fs-pick"><strong>${h(r.name)} · ${h(r.spec)}</strong>
     <span>${h(r.linked)} · ${h(r.date)}</span><small>المصدر · ${h(r.book)} · ${h(r.cell)}</small>
     ${path('عرض حركة المخزون','movement')}</div>`,'fs-dialog');
    preview.querySelector('[data-fs="movement"]').onclick=()=>{preview.close();box.close();io.go('movement')};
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
  <label>المزرعة<select><option value="">بانتظار تحديد المزرعة</option>${m.sites.map(site=>`<option value="${h(site)}" ${site===row.site?'selected':''}>${h(site)}</option>`).join('')}</select></label>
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
function distribute(m,io,row,parent){
 const box=io.modal('توزيع على حوض',`<form class="fs-pick">
  <strong>${h(row.name)} · ${h(row.spec)}</strong>
  <span>المتاح ${unit(row.available,row.area)}${row.held?' · المحجوز '+fmt(row.held):''}</span>
  <label>الحوض<select required><option value="">اختر الحوض</option>${m.beds.map(a=>`<option value="${h(a.z.number)}">${h(label(a.z))}</option>`).join('')}</select></label>
  <label>${row.area?'المساحة بالمتر المربع':'العدد'}<input dir="ltr" required inputmode="${row.area?'decimal':'numeric'}" value="${row.available}"></label>
  <small>تسجل حركة نقل داخلية. تبقى الكمية غير الموزعة في ساحة الانتظار.</small>
  <span role="alert"></span><button class="d7-primary" type="submit">تأكيد التوزيع</button>
 </form>`,'fs-dialog');
 const form=box.querySelector('form'),submit=form.querySelector('button'),close=box.querySelector('.d7-close'),error=form.querySelector('[role=alert]');
 box.oncancel=e=>{if(submit.disabled)e.preventDefault()};
 form.onsubmit=async e=>{
  e.preventDefault();if(submit.disabled)return;
  const qty=english(form.querySelector('input').value).replace('٫','.'),number=form.querySelector('select').value;
  submit.disabled=close.disabled=true;error.textContent='';
  try{
   await io.assign({row,number,qty,rev:m.plan.rev||0});
   box.close();parent.close();
   io.bed(m.beds.find(a=>a.z.number===number).z.id);
  }catch(err){error.textContent=err.message;submit.disabled=close.disabled=false}
 };
}
