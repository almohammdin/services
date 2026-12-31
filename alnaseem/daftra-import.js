import {readCsv,parseRows} from './daftra-csv.js?v=1';
import {inspectRows} from './daftra-model.js?v=1';
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:4});
const labels={product:'المنتجات',qty:'العدد بالمخزون',unit:'اسم الوحدة الأكبر',productId:'رقم المنتج',serial:'الرقم التسلسلي',barcode:'الباركود',location:'المستودع أو الفرع'};
const msg=e=>/[\u0600-\u06ff]/.test(e?.message)?e.message:'تعذرت قراءة الملف. راجع الصيغة أو الاتصال.';
const productName=r=>r.product||r.productId||r.serial||r.barcode;
const option=(v,name)=>'<option value="'+esc(v)+'">'+esc(name)+'</option>';
export function showImport(io){
 const box=io.modal('استيراد من دفترة',`<form class="df-content" dir="rtl">
  <div class="df-pair"><label>الموقع<select name="site" required><option value="">اختر الموقع</option>${io.sites.map(s=>option(s.name,s.title)).join('')}</select></label>
  <label>تاريخ الجرد<input type="date" name="date" value="${io.today()}" max="${io.today()}" required></label></div>
  <label class="df-zone" hidden>منطقة الجرد (اختياري)<input name="zone" maxlength="34" placeholder="اتركها فارغة لجرد الفرع"></label>
  <label class="df-bed" hidden>الحوض<select name="bed"></select></label>
  <label class="df-file">ورقة الجرد من دفترة · CSV<input type="file" accept=".csv,text/csv" name="sheet"></label>
  <div class="df-sub"><span>استخدم العدد الفعلي في المستودع</span><button type="button" class="df-link">طريقة الاستيراد</button></div>
  <details class="df-map" hidden><summary>مطابقة الأعمدة</summary><div class="df-pair"></div></details>
  <div class="df-state" role="status"></div><div class="df-preview"></div>
  <p class="df-error" role="alert" hidden></p>
  <div class="df-actions df-commit" hidden><button type="button" class="df-primary df-approve">اعتماد الجرد</button></div>
 </form>`,'df-dialog df-import');
 const q=s=>box.querySelector(s),f=q('form'),{site,date,zone,bed,sheet}=f.elements;
 const state=q('.df-state'),preview=q('.df-preview'),error=q('.df-error'),actions=q('.df-commit'),mapping=q('.df-map');
 const live=()=>box.open&&io.live();
 let file,parsed,lines,context,result,current,paging=0,revision=0,choices=new Map(),saving=false;
 function problem(s){error.textContent=s;error.hidden=!s}
 function reset(){
  revision++;problem('');preview.replaceChildren();state.replaceChildren();actions.hidden=true;
  result=null;context=null;paging=0;choices.clear();
 }
 function location(){
  const siteInfo=io.sites.find(s=>s.name===site.value);
  const beds=siteInfo&&!siteInfo.retail?io.beds(site.value):[];
  q('.df-zone').hidden=!siteInfo?.retail;
  q('.df-bed').hidden=!beds.length;
  bed.innerHTML=option('','ساحة الانتظار')+beds.map(b=>option(b.number,'حوض '+b.number+(b.name?' · '+b.name:''))).join('');
  zone.value='';
 }
 function input(){
  return {site:site.value,date:date.value,bed:q('.df-bed').hidden?zone.value.trim():bed.value};
 }
 const mapOf=()=>Object.fromEntries([...mapping.querySelectorAll('select')].map(el=>[el.dataset.field,Number(el.value)]));
 function setMap(){
  const options=option(-1,'غير محدد')+parsed.headers.map((v,i)=>option(i,v||'العمود '+(i+1))).join('');
  mapping.querySelector('div').innerHTML=Object.entries(labels).map(([k,title])=>`<label>${title}<select data-field="${k}">${options}</select></label>`).join('');
  for(const el of mapping.querySelectorAll('select'))el.value=String(parsed.mapping[el.dataset.field]??-1);
  mapping.hidden=false;mapping.open=false;
 }
 async function check(){
  if(saving||!live())return;
  reset();const ticket=revision;
  const source=sheet.files[0];if(!source)return;
  try{
   if(file!==source){
    mapping.hidden=true;parsed=null;
    if(!/\.csv$/i.test(source.name))throw Error('صدّر ورقة الجرد بصيغة CSV. إذا فتحتها في Excel اختر حفظ باسم ثم CSV UTF-8.');
    if(source.size>5*1024*1024)throw Error('اختر ملف CSV أصغر من 5 ميغابايت.');
    const bytes=new Uint8Array(await source.arrayBuffer());
    if(!live()||ticket!==revision)return;
    parsed=readCsv(bytes);file=source;setMap();
   }
   let inputRows;
   try{inputRows=parseRows(parsed,mapOf())}
   catch(e){mapping.open=true;throw e}
   if(!inputRows.some(r=>r.qty!==''))throw Error('ورقة الجرد خالية من الأعداد الفعلية. اكتب العدد الفعلي لكل صنف جردته.');
   if(!site.value||!date.value){state.textContent='اختر الموقع وتاريخ الجرد لمعاينة الكميات.';return}
   const spec=input();
   state.textContent='جار مطابقة الأصناف…';
   const snapshot=await io.context(spec);
   if(!live()||ticket!==revision)return;
   current=spec;context=snapshot;lines=inputRows;
   showRows();
  }catch(e){
   if(!live()||ticket!==revision)return;
   state.replaceChildren();problem(msg(e));actions.hidden=true;
   if(e.code==='catalog'){
    const go=document.createElement('button');go.type='button';go.className='df-link';go.textContent='فتح المستندات لربط المنتجات';
    go.onclick=()=>{box.close();io.documents()};preview.append(go);
   }
  }
 }
 function table(items){
  return `<div class="df-scroll"><table class="df-table"><thead><tr><th>الصنف</th><th>الرصيد</th><th>الفعلي</th></tr></thead><tbody>${items.map(({item,from,qty,unit})=>
    `<tr><td>${esc(item.name)}<small>${esc([io.describe(item),unit].filter(Boolean).join(' · '))}</small></td><td>${from==null?'—':fmt(from)}</td><td><bdi>${fmt(qty)}</bdi></td></tr>`).join('')}</tbody></table></div>`;
 }
 function issue({r,options,error,fresh,needsPot}){
  let content='';
  if(options)content=`<select data-which="${r.line}" aria-label="تحديد مقاس ${esc(r.product)}">${option('','اختر الصنف المطابق')}${options.map(({id,item})=>option(id,[item.name,io.describe(item)].filter(Boolean).join(' · '))).join('')}</select>`;
  if(fresh)content=`${needsPot?'<input aria-label="مقاس الوعاء" placeholder="الوعاء، مثلا مركن 12" maxlength="64" data-pot="'+r.line+'">':''}<button type="button" data-add="${r.line}">قبول صنف جديد</button>`;
  return `<div class="df-issue"><strong>${esc(productName(r))} · ${fmt(r.qty)} ${esc(r.unit)}</strong><small>السطر ${r.line} · ${esc(error|| (fresh?'غير موجود في أصناف الموقع':'يوجد أكثر من تطابق'))}</small>${content}</div>`;
 }
 function showRows(){
  problem('');result=inspectRows(lines,context,choices);
  const {stock,skipped,issues,ready,newCount,units}=result;
  const total=stock.length+issues.length,pages=Math.ceil(total/24);
  paging=Math.max(0,Math.min(paging,pages-1));
  const start=paging*24,withIssues=issues.slice(start,start+24),good=stock.slice(Math.max(0,start-issues.length),Math.max(0,start+24-issues.length));
  state.innerHTML=`<p class="df-note">${fmt(stock.length)} بند جاهز${issues.length?' · '+fmt(issues.length)+' للمراجعة':''}${newCount?' · '+fmt(newCount)+' صنف جديد':''}${skipped.length?' · '+fmt(skipped.length)+' بلا عدد، سيبقى رصيدها كما هو':''}</p>`;
  preview.innerHTML=withIssues.map(issue).join('')+(good.length?table(good):'')+
   (pages>1?`<div class="df-pager"><button type="button" data-page="-1" ${paging?'':'disabled'}>السابق</button><bdi>${paging+1} / ${pages}</bdi><button type="button" data-page="1" ${paging+1<pages?'':'disabled'}>التالي</button></div>`:'')+
   (units.length?`<label class="df-unit"><input type="checkbox">وحدات دفترة (${esc(units.join('، '))}) تساوي وحدات العد في النسيم دون تحويل.</label>`:'')+
   (issues.length?'':`<p class="df-sub">ستحل الأعداد الفعلية محل كميات الأصناف المطابقة في هذا الموقع والتاريخ. لن تجمع مع الرصيد السابق.</p>`);
  actions.hidden=!ready;
  if(!ready&&issues.some(r=>r.error))problem('صحح الأسطر المحددة في الملف ثم اختره مجددا.');
 }
 preview.onchange=e=>{
  const el=e.target.closest('[data-which]');if(!el||!el.value)return;
  choices.set(Number(el.dataset.which),{id:el.value});showRows();
 };
 preview.onclick=e=>{
  const b=e.target.closest('button');if(!b||!context||saving)return;
  if(b.dataset.add){
   const pot=q('[data-pot="'+b.dataset.add+'"]');
   if(pot&&!pot.value.trim()){pot.focus();problem('أدخل مقاس الوعاء.');return}
   choices.set(Number(b.dataset.add),{accept:true,pot:pot?.value||''});
  }else if(b.dataset.page)paging+=Number(b.dataset.page);else return;
  showRows();
 };
 f.onsubmit=e=>e.preventDefault();
 site.onchange=()=>{location();check()};
 sheet.onchange=()=>{file=null;check()};
 date.onchange=zone.onchange=bed.onchange=mapping.onchange=check;
 zone.oninput=date.oninput=()=>{reset();if(file)state.textContent='أكمل التعديل لمعاينة الكميات.'};
 q('.df-link').onclick=()=>io.help().catch(()=>problem('تعذر فتح التعليمات.'));
 q('.df-approve').onclick=()=>{
  if(!live()||saving||!result?.ready||!f.reportValidity())return;
  const units=q('.df-unit input');
  if(units&&!units.checked){units.focus();return problem('تحقق من تطابق الوحدات. حوّل الكميات قبل الاستيراد عند اختلافها.')}
  if(JSON.stringify(input())!==JSON.stringify(current))return check();
  const ticket=revision;
  const place=[context.title,context.bed&&(context.retail?'منطقة ':'حوض ')+context.bed,current.date].filter(Boolean).join(' · ');
  const prompt=io.modal('تأكيد اعتماد الجرد',`<div class="df-content" dir="rtl"><strong>${esc(place)}</strong>
   <p>سيحفظ في النسيم ${fmt(result.stock.length)} بند${result.newCount?' منها '+fmt(result.newCount)+' صنف جديد':''}${result.stock.some(r=>r.qty==='0')?'، بما فيها الأعداد المسجلة بصفر':''}. تبقى بقية الأصناف كما هي.</p>
   <p class="df-note">لن يتغير شيء في دفترة.</p>
   <div class="df-actions"><button type="button" class="df-primary df-confirm">تأكيد الاعتماد</button><button type="button" class="df-back">رجوع</button></div></div>`,'df-dialog df-question');
  prompt.querySelector('.df-back').onclick=()=>prompt.close();
  prompt.querySelector('.df-confirm').onclick=async()=>{
   if(ticket!==revision||!live()||saving||!prompt.open)return;
   saving=true;
   for(const b of prompt.querySelectorAll('button'))b.disabled=true;
   prompt.oncancel=e=>e.preventDefault();
   prompt.querySelector('.df-confirm').textContent='جار الحفظ…';
   try{
    const total=await io.save(current,context,{lines,choices});
    if(!live())return;
    f.innerHTML=`<div role="status" class="df-success"><strong>تم اعتماد ${fmt(total)} بند في النسيم</strong><p>${esc(place)}</p></div><button type="button" class="df-primary">تم</button>`;
    f.querySelector('button').onclick=()=>box.close();
   }catch(e){
    if(live()){problem(msg(e));actions.hidden=true;
     const retry=document.createElement('button');retry.className='df-link';retry.type='button';retry.textContent='تحديث المعاينة';retry.onclick=check;
     preview.replaceChildren(retry);error.scrollIntoView({block:'nearest'})}
   }finally{saving=false;prompt.close()}
  };
 };
 site.value=io.sites.some(s=>s.name===io.selected())?io.selected():'';
 location();
 return box;
}
