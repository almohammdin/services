import * as U from './count/units.js?v=3.7.0';
// The printed assignment is immutable. The editable copy has a different id.
// Page boundaries and line numbers belong to the assignment, even for unused lines.
export const capacity=14, presetCapacity=12;
const fields=[
 ['name','الصنف','Plant',19,96],['pot','الوعاء / الوحدة','Container / unit',19,64],['potSize','المقاس','Size',9,24],
 ['diameter','القطر (بوصة)','Dia. (in)',10,10],['height','الطول (سم)','Height (cm)',10,10],
 ['plot','الحوض','Bed',8,34],['qty','الكمية','Qty',11,10],['notes','ملاحظات','Notes',10,58]
];
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const digits=s=>String(s).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[০-৯]/g,c=>String(c.charCodeAt(0)-2534));
const numeric=k=>['diameter','height','qty'].includes(k);
const unit=r=>r.spec==='area'||r.area===true;
// Codes are shorthand at the paper boundary only. The inventory keeps its
// existing container names, so a K 5 entry still matches a كيس 5 لتر record.
function splitVessel(text){
 const raw=digits(text||'').trim().replace(/٫/g,'.');
 const prod=/^(?:كيس\s*[إا]نتاج\s*P?|P)\s*(\d*)$/i.exec(raw);
 if(prod)return {type:'P',size:prod[1]};
 const match=/^(مركن|كيس|pot|bag|m|k)\s*(?:[-:]\s*)?(\d+(?:\.\d+)?(?:\s*[×xX]\s*\d+(?:\.\d+)?)?)?\s*(لتر|L)?$/iu.exec(raw);
 if(match&&(!match[3]||match[2])){
  const bag=/^(?:كيس|bag|k)$/i.test(match[1]);
  if(!bag&&match[3])return {type:raw,size:''};
  return {type:bag?'K':'M',size:match[2]||''};
 }
 if(/^\d+(?:\.\d+)?$/.test(raw))return {type:'M',size:raw};
 return {type:raw,size:''};
}
export function vessel(row){
 if(unit(row))return {type:'m²',size:''};
 return row.vessel||splitVessel(row.pot);
}
export function updateVessel(row,typeText,sizeText){
 const parsed=splitVessel(typeText);
 const type=parsed.type;
 let size=parsed.size||digits(sizeText).trim().replace(/٫/g,'.');
 if(type==='K')size=size.replace(/^(\d+(?:\.\d+)?)\s*(?:لتر|L)$/i,'$1');
 const name=type==='M'?'مركن':type==='K'?'كيس':type;
 const suffix=type==='K'&&/^\d+(?:\.\d+)?$/.test(size)?' لتر':'';
 row.vessel={type,size};
 row.pot=type==='P'?'P'+size:[name,size].filter(Boolean).join(' ')+suffix;
 return row.vessel;
}
export function vesselLabel(row){
 const {type,size}=vessel(row);
 if(type==='P')return 'P'+size;
 if(!['M','K'].includes(type))return row.pot||'';
 return [type,size,type==='K'&&/لتر$/u.test(row.pot)?'L':''].filter(Boolean).join(' ');
}
const codes=['M','K','P','m²'];
const circle=code=>'<b class="pc-code" dir="ltr">'+esc(code)+'</b>';
export const tickHint='ضع علامة ✓ على دائرة الرمز المناسب.';
export function codeChoices(row={},inline=false){
 const {type,size}=vessel(row);
 if(!type)return '<span class="pc-circles" dir="rtl">'+codes.map(circle).join('')+'<i></i></span>';
 if(!codes.includes(type))return '<bdi dir="auto">'+esc(inline?vesselLabel(row):type)+'</bdi>';
 const suffix=type==='K'&&/لتر$/u.test(row.pot)?' L':'';
 const measure=inline&&size?'<bdi dir="ltr">'+esc(size+suffix)+'</bdi>':'';
 return '<span class="pc-preset" dir="ltr">'+U.icon(type==='m²'?U.areaUnit:row.pot)+circle(type)+measure+'</span>';
}
export const keyHTML=`<div class="pc-key" dir="rtl">
 <span><b dir="ltr">M</b><span>مركن<small lang="en">Pot</small></span></span>
 <span><b dir="ltr">K</b><span>كيس<small lang="en">Bag</small></span></span>
 <span><b dir="ltr">P</b><span>كيس إنتاج<small lang="en">Grow bag</small></span><span class="pc-art">${U.icon('P8')}${U.icon('P25')}</span><bdi dir="ltr">P8 / P25</bdi></span>
 <span><b dir="ltr">m²</b>${U.icon(U.areaUnit)}<span>إنجيلة · م²<small lang="en">Turf · m²</small></span></span>
 <span><i></i><span>آخر<small lang="en">Other</small></span></span>
</div>`;
export function previewHTML(){
 return '<div class="pc-sample" dir="rtl"><span>#</span>'+fields.map(([,ar,en])=>'<span>'+ar+'<small lang="en">'+en+'</small></span>').join('')+'</div>';
}
const measure=s=>s.trim().replace(/٫/g,'.').replace(/\s*(?:إلى|الى|[–-])\s*/g,'–');
export function spec(r){
 return unit(r)?'area':r.diameter.trim()?(r.height.trim()?'both':'diameter'):r.height.trim()?'height':'pot';
}
export const draftId=id=>id.replace('_s_','_e_');
export const pageCount=(rows,blank=1)=>rows.length?Math.ceil(rows.length/presetCapacity):blank;
export function newCode(records){
 const existing=new Set(records.map(r=>r.code));
 let code;
 do{code=String(10000000+crypto.getRandomValues(new Uint32Array(1))[0]%90000000)}while(existing.has(code));
 return code;
}
export function snapshot({id,code,date,source,site,bed,countDate,rows,blankPages=1}){
 const pages=pageCount(rows,blankPages);
 if(!Number.isInteger(pages)||pages<1||(!rows.length&&pages>50))throw Error('pages');
 // Whitelist descriptive fields. Prior counts, costs, names of staff and notes never enter a new sheet.
 const lines=rows.map(r=>({
  name:String(r.name||'').trim(),pot:String(r.pot||'').trim(),diameter:String(r.diameter||'').trim(),
  ...(r.vessel?{vessel:{type:r.vessel.type,size:r.vessel.size}}:{}),
  height:String(r.height||'').trim(),plot:String(r.plot||'').trim(),barcode:String(r.barcode||'').trim(),area:unit(r)
 }));
 return {kind:'paper',id,code,date,source,site,bed,countDate,lines,pages,capacity,presetCapacity};
}
export function makeForm(doc){
 const {capacity:n,presetCapacity:m,code,id,pages}=doc;
 const rows=Array.from({length:pages*n},(_,i)=>{
  const slot=i%n,item=slot<m?doc.lines[Math.floor(i/n)*m+slot]:null;
  const r={name:'',pot:'',height:'',diameter:'',plot:'',barcode:'',...item,notes:'',qty:'',stage:'',override:'',line:i+1,seed:!!item};
  if(item)r.original={diameter:item.diameter,height:item.height,pot:item.pot};
  if(U.isTurf(r.name)&&!r.pot)Object.assign(r,{name:U.turf,area:true,pot:U.areaUnit,diameter:'',height:''});
  r.spec=spec(r);return r;
 });
 return {site:doc.site,bed:doc.bed,date:doc.countDate,counted:'',checked:'',source:'جرد ورقي · '+code,
  english:'Paper count · '+code,group:null,rows,paper:{id,code,pages,capacity:n,page:0,checks:{}}};
}
export function used(r){
 return !!r.seed||fields.some(([key])=>!!r[key]?.trim());
}
export function validate(r,complete){
 if(!used(r))return null;
 if(complete&&!r.name.trim())return ['name','أدخل اسم الشتلة.'];
 const {type,size}=vessel(r);
 if(type==='P'&&!U.production.includes('P'+size))return ['potSize','اختر مقاس كيس الإنتاج 8 أو 25.'];
 if(U.invalidProduction(r.pot))return ['pot','اكتب P8 أو P25 لكيس الإنتاج.'];
 if(complete&&!unit(r)&&!type&&(!r.seed||r.original?.pot||size))return ['pot','اكتب M للمركن أو K للكيس أو P للإنتاج أو اسم الوعاء الآخر.'];
 if(complete&&!unit(r)&&['M','K'].includes(type)&&!size&&(!r.seed||r.pot!==r.original?.pot))return ['potSize','أدخل مقاس الوعاء.'];
 if(!unit(r)&&/متر مربع|م²|m²/i.test(r.pot))return ['pot','أدخل وعاء الشتلة. المساحة لها وحدة مستقلة.'];
 for(const k of ['diameter','height']){
  if(r[k].trim()&&r[k]!==r.original?.[k]&&!/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(measure(r[k])))
   return [k,'اكتب المقاس بالأرقام دون الوحدة.'];
 }
 if(!r.qty.trim())return complete?['qty','انقل الكمية من الورقة. اكتب 0 فقط إذا تأكدت من عدم وجود الصنف.']:null;
 if(!(unit(r)?/^\d{1,10}(?:\.\d{1,4})?$/:/^\d{1,10}$/).test(r.qty.trim()))
  return ['qty',unit(r)?'أدخل المساحة بالمتر المربع.':'أدخل عددا صحيحا من 0 فأكثر.'];
 return null;
}
export function total(form,page){
 const n=form.paper.capacity,lines=form.rows.slice(page*n,(page+1)*n).filter(r=>!unit(r)&&used(r));
 const ok=lines.every(r=>/^\d{1,10}$/.test(r.qty.trim()));
 const sum=lines.reduce((a,r)=>a+(/^\d{1,10}$/.test(r.qty.trim())?Number(r.qty):0),0);
 const written=(form.paper.checks[page]||'').trim();
 const surfaces=form.rows.slice(page*n,(page+1)*n).filter(unit);
 const {metres,hasArea}=U.totals(surfaces.filter(r=>U.validQty(r.qty,true)));
 return {sum,ok,metres,hasArea,mismatch:!!written&&(!/^\d{1,14}$/.test(written)||ok&&Number(written)!==sum)};
}
export function bar(label,printIcon,editIcon){
 return `<div class="pc-steps">
  <strong>${label('الجرد الورقي','Paper count')}</strong>
  <button type="button" id="paperPrint" class="pc-start"><b>1</b>${printIcon}${label('تجهيز وطباعة','Prepare and print')}</button>
  <button type="button" id="paperEnter"><b>2</b>${editIcon}${label('إدخال من الورق','Enter from paper')}</button>
 </div>`;
}
export function navigation(p,label){
 const options=Array.from({length:p.pages},(_,i)=>`<option value="${i}">${i+1} / ${p.pages}</option>`).join('');
 return `<div class="pc-nav">
  <strong>${label('رقم النموذج','Sheet no.')} <bdi dir="ltr">${esc(p.code)}</bdi></strong>
  <div class="pc-seek"><button type="button" data-turn="-1">${label('السابق','Previous')}</button>
  <label>${label('الصفحة','Page')}<select dir="ltr" id="pcPage">${options}</select></label>
  <button type="button" data-turn="1">${label('التالي','Next')}</button></div>
  <button type="button" id="pcBack">${label('العودة لورقة الجرد','Back to forms')}</button>
 </div>${keyHTML}
 <div class="pc-columns"><span>#</span>${fields.map(([,a,b])=>label(a,b)).join('')}</div>`;
}
export function footer(label){
 return `<div class="pc-check">
  <span>${label('شتلات الصفحة','Plants on page')} <bdi id="pcSum" dir="ltr"></bdi></span>
  <span id="pcArea" hidden>${label('المساحة (م²)','Area (m²)')} <bdi dir="ltr"></bdi></span>
  <label>${label('مجموع الشتلات المكتوب (اختياري)','Written total (optional)')}<input id="pcWritten" inputmode="numeric" dir="ltr" maxlength="18"></label>
  <span id="pcMismatch" role="alert" hidden>${label('راجع المجموع','Check the total')}</span>
  <button type="button" data-turn="1">${label('الصفحة التالية','Next page')}</button>
 </div>`;
}
export function rowHTML(r,i,label){
 const area=unit(r),v=vessel(r);
 return `<div class="pc-row" data-idx="${i}"><bdi class="pc-number" dir="ltr">${i+1}</bdi>`+
 fields.map(([k,ar,en,,len])=>{
  if(area&&['potSize','diameter','height'].includes(k))return '<span class="pc-empty"></span>';
  const text=area&&k==='qty'?label('المساحة (م²)','Area (m²)'):label(ar,en);
  const value=k==='pot'?v.type:k==='potSize'?v.size:r[k];
  const attrs=k==='name'?'list="plants9"':k==='pot'?(area?'readonly':'list="pcTypes" placeholder="M / K / P"'):k==='potSize'?(v.type==='P'?'list="pcProduction"':'list="pcSizes"'):
   numeric(k)?'inputmode="'+(k==='qty'&&!area?'numeric':'decimal')+'"':'';
  return `<label class="pc-cell pc-${k}">${text}<input data-input9="${k}" dir="${numeric(k)?'ltr':'auto'}" ${attrs} maxlength="${area&&k==='qty'?15:len}" autocomplete="off" spellcheck="false" aria-label="${esc(ar)} · ${i+1}" value="${esc(value)}">${k==='name'&&r.barcode?'<small dir="ltr">'+esc(r.barcode)+'</small>':''}</label>`;
 }).join('')+'</div>';
}
// Body and headings use the very same field list as the transcription editor.
export function printHTML(form,label){
 const {pages,capacity:n,code}=form.paper;
 const field=(ar,en,v='')=>`<div>${label(ar,en)}<bdi dir="auto">${esc(v)}</bdi></div>`;
 const cell=(r,k)=>{
  let v=r[k]||'';
  if(k==='pot')return codeChoices(r);
  if(k==='potSize'){
   const {type,size}=vessel(r);
   v=size;
   if(type==='K'&&/لتر$/u.test(r.pot)&&size)v+=' L';
  }
  return `<bdi dir="${numeric(k)?'ltr':'auto'}" class="${v.length>27?'pc-long':''}">${esc(v)}</bdi>`+
    (k==='name'&&r.barcode?'<small dir="ltr">'+esc(r.barcode)+'</small>':'')+(k==='qty'&&unit(r)?' m²':'');
 };
 return Array.from({length:pages},(_,p)=>{
  const part=form.rows.slice(p*n,(p+1)*n);
  const {metres,hasArea}=total(form,p);
  const sum=part.some(r=>!unit(r)&&r.qty)?total(form,p).sum:'';
  return `<section class="f9-sheet pc-sheet" dir="rtl">
   <div class="f9-paper-title"><div><canvas width="180" height="180"></canvas><img class="brand-name" src="/services/alnaseem/brand.svg" alt="مشاتل بساتين النسيم الزراعية · Basaten Alnaseem Nurseries Agricultural"></div>
    <h2>${label('جرد النباتات','Plant inventory')}</h2>
    <div class="f9-page">${label('الصفحة','Page')}<bdi dir="ltr">${p+1} / ${pages}</bdi></div>
   </div>
   <div class="pc-ref"><strong>${label('رقم النموذج','Sheet no.')} <bdi dir="ltr">${esc(code)}</bdi></strong>
    ${label(tickHint+' اكتب المقاس، وللإنجيلة اكتب المساحة فقط.','Mark the chosen circle with ✓ and enter the size. For turf, enter area only.')}</div>
   <div class="f9-paper-meta">${field('الموقع','Site',form.site)}${field('الحوض أو القسم','Bed or section',form.bed)}${field('تاريخ الجرد','Count date',form.date)}</div>
   ${keyHTML}
   <table><colgroup><col style="width:4%">${fields.map(c=>'<col style="width:'+c[3]+'%">').join('')}</colgroup>
   <thead><tr><th>#</th>${fields.map(([k,a,b])=>'<th class="pc-'+k+'">'+label(a,b)+'</th>').join('')}</tr></thead>
   <tbody>${part.map((r,j)=>`<tr class="${!r.seed&&part[j-1]?.seed?'pc-spare':''}"><th scope="row">${p*n+j+1}</th>${fields.map(([k])=>'<td class="pc-'+k+'">'+cell(r,k)+'</td>').join('')}</tr>`).join('')}</tbody></table>
   <div class="f9-guidance">${label('اكتب 0 للصنف غير الموجود واترك غير المجرود فارغا.','Write 0 if absent. Leave uncounted items blank.')}${label('لكل مقاس وحوض صف مستقل. الطول اختياري.','Use a row for each size and bed. Height is optional.')}</div>
   <div class="f9-paper-sign">${field('عدد الشتلات','Plants',sum)}${field('المساحة (م²)','Area (m²)',hasArea?U.fmt(metres):'')}${field('القائم بالجرد','Counted by',form.counted)}${field('المراجع','Checked by',form.checked)}</div>
  </section>`;
 }).join('');
}

export function openRegister({modal,list,active,refresh,open,print,blank}){
 const dialog=modal('إدخال من الورق',`<div class="pc-list">
  <label>ابحث برقم النموذج المطبوع أو الموقع<input type="search" id="pcSearch" dir="auto" autocomplete="off" placeholder="رقم النموذج أو الموقع"></label>
  <div role="status" class="pc-message"></div><div class="pc-items"></div>
  <button type="button" class="d7-text" id="pcUnnumbered">إدخال ورقة بلا رقم</button>
 </div>`,'pc-modal');
 const query=s=>dialog.querySelector(s),search=query('#pcSearch'),items=query('.pc-items');
 let options=[];
 function draw(){
  if(!active()||!dialog.open)return;
  const term=digits(search.value).trim().toLowerCase();
  options=list().filter(({doc,site})=>doc.code.includes(term.replace(/[\s-]/g,''))||[site,doc.source].join(' ').toLowerCase().includes(term));
  items.innerHTML=options.map(({doc,site,approved,started,local},i)=>`<article>
   <div><strong><bdi dir="ltr">${esc(doc.code)}</bdi> · ${esc(site||doc.source)}</strong>
   <small><bdi dir="ltr">${esc(doc.date)}</bdi> · الصفحات ${doc.pages} · ${approved?'معتمد':started?'قيد الإدخال':'جاهز للإدخال'}${local?' · بانتظار المزامنة':''}</small></div>
   <div><button type="button" class="d7-text" data-print="${i}">${approved?'طباعة الجرد المعتمد':'إعادة الطباعة'}</button>
   ${approved?'':`<button type="button" class="d7-primary" data-entry="${i}">${started?'متابعة الإدخال':'إدخال الأعداد'}</button>`}</div>
  </article>`).join('')||'<p>لم أجد ورقة مطابقة. تحقق من الرقم ومن مزامنة جهاز الطباعة.</p>';
 }
 search.oninput=draw;dialog.addEventListener('paper-refresh',draw);
 items.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  const entry=b.hasAttribute('data-entry'),selected=options[Number(entry?b.dataset.entry:b.dataset.print)];
  if(!selected||!active())return;
  dialog.close();if(entry)open(selected.doc);else print(selected.doc);
 };
 query('#pcUnnumbered').onclick=()=>{dialog.close();blank()};
 search.focus();draw();
 if(navigator.onLine){
  const msg=query('.pc-message');msg.textContent='جار تحديث النماذج…';
  refresh().finally(()=>{if(dialog.open){msg.textContent='';draw()}});
 }
}
