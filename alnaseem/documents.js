// The project files and their encrypted metadata have separate lifecycles.
// Filtering or archiving the workbook never alters an inventory observation.
const h=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fold=value=>String(value??'').normalize('NFKC').toLowerCase()
 .replace(/[٠-٩۰-۹]/g,n=>String(n.charCodeAt(0)&15)).replace(/[\u064b-\u065f\u200e\u200f\u2066-\u2069ـ]/g,'')
 .replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/\s+/g,' ').trim();
const num=n=>Number(n).toLocaleString('en-US');
const size=n=>n>=1048576?(n/1048576).toFixed(2)+' MB':n>=1024?Math.ceil(n/1024)+' KB':num(n||0)+' B';
const types={sheet:'جداول',pdf:'PDF',word:'Word',pic:'صور',other:'أخرى'};
const kind=ext=>['xlsx','xls','xlsm','csv','tsv'].includes(ext)?'sheet':ext==='pdf'?'pdf':
 ['png','jpg','jpeg','gif','webp','avif'].includes(ext)?'pic':['docx','doc'].includes(ext)?'word':'other';
const colors={'الكل':'all','جرد':'stock','مالية':'cash','عمالة':'staff','سجلات ورخص':'permit','عقود':'contract','خرائط':'map','تشغيل':'work'};
const color=cat=>Object.hasOwn(colors,cat)?colors[cat]:'other';
const day=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh'});
const archiveIcon='<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><rect x="3" y="4" width="18" height="4" rx="1"/><path d="M5 8v11q0 1 1 1h12q1 0 1-1V8M10 12h4"/></svg>';
const option=(key,value,selected)=>`<option value="${h(key)}"${key===selected?' selected':''}>${h(value)}</option>`;

export function mountDocuments({el,files,categories,preview,download,upload,reload,active,warning,icon,thumbnail,saveMeta,openStock,sheets=[],initialCategory,importStock}){
 const cats=[...new Set(['الكل',...categories,...files.map(f=>f.cat).filter(Boolean)])];
 function entry(f,index){
  const ext=(/\.([A-Za-z0-9]{1,9})$/.exec(f.name)||[])[1]?.toLowerCase()||'';
  const type=kind(ext),title=f.title||f.name,created=Date.parse(f.created);
  const stock=f.stockSource??(!!f.seed&&f.cat==='جرد'&&type==='sheet');
  return {index,file:f,cat:f.cat||'أخرى',archived:!!f.archived,ext,type,title,stock,created,
   search:fold([title,f.name,f.info,f.expiry,types[type],Number.isFinite(created)?day.format(created):'',
    stock?sheets.map(s=>[s.name,s.title,s.update].join(' ')).join(' '):''].join(' '))};
 }
 const items=files.map(entry);
 const canImport=item=>!!importStock&&item.cat==='جرد'&&item.type==='sheet'&&!item.archived&&!item.stock;
 let review;
 const q=selector=>el.querySelector(selector);
 let archive=initialCategory==='الأرشيف',category=cats.includes(initialCategory)?initialCategory:'الكل',expanded=null,editing=null,stopped=false;
 const live=()=>!stopped&&active();
 el.innerHTML=`<section class="nd panel" aria-label="مستندات المشروع" dir="rtl">
  <div class="nd-tools">
   <label class="nd-search">${icon('SearchCheck')}<input type="search" id="docSearch" aria-label="بحث في المستندات وأوراق الجرد" placeholder="ابحث باسم الملف أو الوصف أو ورقة الجرد" autocomplete="off"></label>
   <select id="ndType" aria-label="نوع الملف">${option('','كل الأنواع')}${Object.entries(types).map(([k,t])=>option(k,t)).join('')}</select>
   <select id="ndSort" aria-label="ترتيب المستندات">${option('new','الأحدث')}${option('name','الاسم')}${option('size','الأكبر حجما')}${option('expiry','الأقرب انتهاء')}</select>
   <button id="reload7" type="button" aria-label="تحديث المستندات" title="تحديث المستندات">${icon('RotateCcw')}</button>
   <button id="attach7" type="button" class="d7-primary">${icon('ArrowUpLeft')}رفع ملف</button>
  </div>
  <div class="nd-filters"><div id="cats7" role="group" aria-label="تصنيف المستندات"></div>
   <div class="nd-scope" role="group" aria-label="حالة المستندات">
    <button type="button" data-nd-view="live">الحالية <bdi></bdi></button>
    <button type="button" data-nd-view="archive">${archiveIcon}الأرشيف <bdi></bdi></button>
   </div>
  </div>
  ${warning?`<p class="d7-alert" role="alert">${h(warning)}</p>`:''}
  <div id="note7" role="status"></div>
  <div class="nd-grid nd-head"><span>المستند <bdi id="total7" role="status"></bdi></span><span>التصنيف</span><span>الحجم</span><span>الإجراءات</span></div>
  <div id="docList"></div>
 </section>`;
 const list=q('#docList'),filters=q('#cats7'),search=q('#docSearch'),type=q('#ndType'),sort=q('#ndSort'),message=q('#note7');
 const note=(text='',error=false)=>{message.textContent=text;message.classList.toggle('nd-error',error)};
 const observer=thumbnail&&typeof IntersectionObserver==='function'?new IntersectionObserver(changes=>{
  for(const {target,isIntersecting} of changes){
   if(!isIntersecting||!live()||!target.isConnected)continue;
   observer.unobserve(target);
   const item=items[+target.dataset.ndPhoto];
   item.thumb??=Promise.resolve().then(()=>thumbnail(item.file)).catch(()=>'');
   item.thumb.then(url=>{
    if(!live()||!target.isConnected||!url?.startsWith('blob:'))return;
    const img=new Image();img.alt='';img.decoding='async';
    img.onload=()=>{if(live()&&target.isConnected)target.replaceChildren(img)};
    img.src=url;
   });
  }
 },{rootMargin:'100px'}):null;
 const sheetList=()=>`<div class="nd-sheets" role="group" aria-label="أوراق الجرد">${sheets.map((s,i)=>
  `<button type="button" data-nd-sheet="${i}" class="${i<2?'nd-current':''}"><strong>${h(s.name)}</strong><small>${i<2?'حالية':'للمرجع'} · ${h(s.update||'')}${s.count!=null?' · '+num(s.count)+' بند':''}</small>${icon('ChevronLeft')}</button>`).join('')}</div>`;
 function row(item){
  const {file:f,stock,ext,title,cat,archived,created,busy,index:i}=item,name=h(f.name||title);
  const meta=[Number.isFinite(created)?`<bdi dir="ltr">${day.format(created)}</bdi>`:'',
   f.expiry?`<span class="${f.expiry<day.format(Date.now())?'nd-expired':''}">${f.expiry<day.format(Date.now())?'انتهى':'ينتهي'} <bdi dir="ltr">${h(f.expiry)}</bdi></span>`:'',
   f.seed&&/محجوب/.test(f.name)&&!/محجوب/.test(title+' '+(f.info||''))?'نسخة محجوبة':'',
   stock?'مصدر الجرد':h(f.info)].filter(Boolean).join(' · ');
  const disabled=busy?' disabled':'',action=archived?'استعادة':'أرشفة';
  return `<article class="nd-item" data-nd-index="${i}" data-tone="${color(cat)}">
   <div class="nd-grid">
    <div class="nd-title">
     <button type="button" data-nd-act="preview" class="nd-name" aria-label="معاينة ${name}" title="${name}">
      <span aria-hidden="true" class="nd-mark nd-${item.type}"${item.type==='pic'?' data-nd-photo="'+i+'"':''}>${icon(item.type==='sheet'?'FileChartColumn':'FileSearch')}<bdi>${h(ext.toUpperCase().slice(0,5)||'FILE')}</bdi></span>
      <span class="nd-caption"><strong dir="auto">${h(title)}</strong><small><bdi class="nd-inline-size" dir="ltr">${size(f.size)}</bdi>${meta}</small></span>
     </button>
     ${stock&&sheets.length?`<div class="nd-links"><button type="button" data-nd-sheet="0">${icon('Sprout')}عرض في الجرد</button><button type="button" class="nd-stock" data-nd-act="sheets" aria-expanded="${expanded===item}">${icon('Layers3')}الأوراق ${num(sheets.length)} ${icon('ChevronLeft')}</button></div>`:''}
     ${canImport(item)?`<div class="nd-links"><button type="button" data-nd-act="import" aria-label="مراجعة استيراد الجرد من ${name}">${icon('Sprout')}مراجعة استيراد الجرد</button></div>`:''}
    </div>
    <button type="button" class="nd-cat" data-nd-act="edit" aria-label="تغيير تصنيف ${name}، ${h(cat)}" aria-expanded="${editing===item}" title="تغيير التصنيف"${disabled}>${icon('Tag')}${h(cat)}</button>
    <bdi class="nd-size" dir="ltr">${size(f.size)}</bdi>
    <div class="nd-actions">
     <button type="button" data-nd-act="preview">${icon('BookOpen')}معاينة</button>
     <button type="button" data-nd-act="download" aria-label="تحميل ${name}">${icon('ArrowDown')}تحميل</button>
     <button type="button" data-nd-act="archive" aria-label="${action} ${name}"${disabled}>${archived?icon('RotateCcw'):archiveIcon}${action}</button>
    </div>
   </div>
   ${editing===item?`<div class="nd-edit"><select aria-label="تصنيف الملف"${disabled}>${cats.filter(k=>k!=='الكل').map(k=>option(k,k,cat)).join('')}</select>
    <button type="button" data-nd-act="save" class="d7-primary"${disabled}>${icon('Check')}حفظ</button><button type="button" data-nd-act="cancel"${disabled}>إلغاء</button></div>`:''}
   ${expanded===item?sheetList():''}
  </article>`;
 }
 function render(){
  if(!live())return;
  const terms=fold(search.value).split(' ');
  const matched=items.filter(r=>(!type.value||r.type===type.value)&&terms.every(t=>r.search.includes(t)||fold(r.cat).includes(t)));
  const scope=matched.filter(r=>r.archived===archive);
  for(const b of el.querySelectorAll('[data-nd-view]')){
   const a=b.dataset.ndView==='archive';
   b.setAttribute('aria-pressed',String(a===archive));
   b.querySelector('bdi').textContent=num(matched.filter(r=>r.archived===a).length);
  }
  filters.innerHTML=cats.filter(c=>c==='الكل'||c===category||items.some(r=>r.cat===c)).map(c=>
   `<button data-nd-cat="${h(c)}" type="button" data-tone="${color(c)}" aria-pressed="${c===category}">${h(c)} <bdi>${num(c==='الكل'?scope.length:scope.filter(r=>r.cat===c).length)}</bdi></button>`).join('');
  const shown=scope.filter(r=>category==='الكل'||r.cat===category);
  const by={new:(a,b)=>(b.created||0)-(a.created||0)||Number(b.stock)-Number(a.stock),size:(a,b)=>b.file.size-a.file.size,
   name:(a,b)=>a.title.localeCompare(b.title,'ar',{numeric:true}),expiry:(a,b)=>(a.file.expiry||'9999').localeCompare(b.file.expiry||'9999')};
  shown.sort(by[sort.value]);
  q('#total7').textContent=num(shown.length);
  observer?.disconnect();
  const filtered=category!=='الكل'||search.value||type.value;
  list.innerHTML=shown.map(row).join('')||`<p class="nd-empty">${filtered?'لا توجد ملفات مطابقة. <button type="button" data-nd-act="clear">مسح التصفية</button>':archive?'الأرشيف فارغ.':'لا توجد مستندات حالية.'}</p>`;
  if(observer)for(const mark of list.querySelectorAll('[data-nd-photo]'))observer.observe(mark);
 }
 function reset(){
  search.value=type.value='';category='الكل';editing=expanded=null;note();
 }
 function filter(){
  editing=expanded=null;note();render();
 }
 filters.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  category=b.dataset.ndCat;filter();filters.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
 };
 q('.nd-scope').onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  archive=b.dataset.ndView==='archive';category='الكل';filter();
 };
 search.oninput=type.onchange=sort.onchange=filter;
 q('#reload7').onclick=()=>reload();
 q('#attach7').onclick=()=>upload((file,reviewNow)=>{
  if(!live()||!file)return;
  const item=entry(file,items.length);
  items.push(item);archive=false;sort.value='new';reset();render();
  if(reviewNow&&canImport(item)){reviewFile(item);return}
  note(canImport(item)?'حُفظ المستند دون تغيير الرصيد. اختر «مراجعة استيراد الجرد» من صف الملف لنقل البنود.':'حُفظ الملف في مستندات المشروع.');
 },category);
 async function reviewFile(item){
   if(!canImport(item)||review)return;
   const ctrl=review=new AbortController();
   try{
    const {openStockImport}=await import('./stock-import.js?v=1');
    if(!live()||ctrl.signal.aborted)return;
    const batch=await openStockImport({...item.file,cat:item.cat},importStock,ctrl.signal);
    if(batch&&live())note(batch.stage?'حُفظت البنود للمتابعة دون تغيير الرصيد.':'نُقلت البنود إلى مسودة الجرد.');
   }catch{if(live())note('تعذر فتح مراجعة الجرد. حدّث المستندات وحاول مجددًا.',true)}
   finally{review=null}
   return;
  }
 list.onclick=async e=>{
  const button=e.target.closest('button');if(!button||button.disabled)return;
  const {ndAct:action,ndSheet:sheet}=button.dataset;
  if(action==='clear'){reset();render();search.focus();return}
  if(sheet!=null){openStock(+sheet);return}
  const target=button.closest('[data-nd-index]'),i=target?.dataset.ndIndex,item=items[i];
  if(!item)return;
  const focus=selector=>q('[data-nd-index="'+i+'"] '+selector)?.focus({preventScroll:true});
  note();
  if(action==='sheets'){
   expanded=expanded===item?null:item;editing=null;render();focus('[data-nd-act=sheets]');return;
  }
  if(action==='edit'||action==='cancel'){
   editing=action==='edit'&&editing!==item?item:null;expanded=null;render();focus(editing?'select':'[data-nd-act=edit]');return;
  }
  if(action==='preview'){await preview({...item.file,cat:item.cat});return}
  if(action==='import')return reviewFile(item);
  if(action==='download'){
   button.disabled=true;
   try{await download(item.file)}catch{if(live())note('تعذر تحميل الملف. تحقق من الاتصال وحاول مجددا.',true)}
   finally{button.disabled=false}
   return;
  }
  if(item.busy||!['archive','save'].includes(action))return;
  const next=action==='archive'?{cat:item.cat,archived:!item.archived}:{cat:target.querySelector('select').value,archived:item.archived};
  if(next.cat===item.cat&&next.archived===item.archived){editing=null;render();focus('[data-nd-act=edit]');return}
  item.busy=true;
  for(const control of target.querySelectorAll('select,button'))control.disabled=true;
  try{
   await saveMeta(item.file,next);
   if(!live())return;
   Object.assign(item,next);
   if(editing===item)editing=null;
   if(expanded===item)expanded=null;
   note(action==='save'?'تغير التصنيف إلى «'+next.cat+'».':next.archived?
    'نقل الملف إلى الأرشيف.'+(item.stock?' تبقى بيانات الجرد مرتبطة.':''):'عاد الملف إلى المستندات الحالية.');
  }catch(err){
   if(live())note(err?.message==='conflict'?'تغير الملف من جهاز آخر. حدث المستندات ثم أعد المحاولة.':'تعذر حفظ التعديل. تحقق من الاتصال والصلاحية.',true);
  }finally{
   item.busy=false;
   if(live()){render();focus('[data-nd-act=edit]')}
  }
 };
 render();
 return ()=>{stopped=true;observer?.disconnect();review?.abort()};
}
