import {inviteHeading,inviteText,shareUrl} from './count-invite.js?v=3';
import * as U from './count/units.js?v=3.7.0';
import {inScope} from './move/model.js?v=5';
import {branchKey} from './count/branch-policy.js?v=1';
// Only managers see this module. A worker's submission is untrusted until reviewed.
const esc=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=value=>String(value??'').trim();
const norm=v=>clean(v).normalize('NFC').replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/\s+/g,' ').toLowerCase();
const number=value=>value==null||value===''||!Number.isFinite(+value)?'—':Number(value).toLocaleString('en-US',{maximumFractionDigits:4});
const time=new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
const stamp=value=>value&&Number.isFinite(+new Date(value))?time.format(new Date(value)):'—';
const place=r=>[r.site,r.bed].filter(Boolean).join(' / ');
const iso=value=>'<bdi dir="ltr">'+esc(value||'—')+'</bdi>';
const safe=value=>'<bdi>'+esc(value)+'</bdi>';
const errText=error=>error?.message||'تعذر إتمام العملية. تحقق من الاتصال وأعد المحاولة.';
const icon=path=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+path+'"/></svg>';
const icons={
 add:icon('M8 16l8-8M10 7l3-3a5 5 0 0 1 7 7l-3 3M7 10l-3 3a5 5 0 0 0 7 7l3-3'),
 inbox:icon('M3 13h5l2 3h4l2-3h5M3 13l3-9h12l3 9v7H3z'),
 refresh:icon('M20 10a8 8 0 1 0 0 5m0-11v6h-6'),
 farm:icon('M2 13c6 0 14 3 18 8M2 17c4 0 8 2 10 4M22 13c-4 0-7 1-10 2M22 17l-4 1M5 11V7l5-4 5 4v4M9 11V9h2v2M19 11V6m-2 2 2-3 2 3'),
 shop:icon('M3 10l2-7h14l2 7M3 10a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0M5 13v8h14v-8M10 21v-5h4v5'),
 copy:icon('M8 8h12v13H8zM4 15V3h11')
};
const refreshBtn='<button type="button" class="cm-refresh" aria-label="تحديث الروابط والطلبات" title="تحديث الروابط والطلبات">'+icons.refresh+'</button>';
const addBtn='<button type="button" class="d7-primary cm-new">'+icons.add+'إصدار رابط جرد</button>';
const alertBox='<p class="cm-error" role="alert"></p>';
const pending=r=>r.state==='pending'&&!r.finishedOnly;
const batchTitle=r=>r.finishedOnly?'إشعار إنهاء الجرد':r.batch?'الدفعة '+number(r.batch.index)+(r.batch.final?' · الأخيرة':' · جزئية'):'';
const fields=['name','pot','diameter','height','spec','barcode'];
// Don't pass quantities, prices, grower notes or signature fields into an invitation.
function namesOnly(rows){
 return (rows||[]).filter(r=>clean(r.name))
  .map(r=>Object.fromEntries(fields.map(key=>[key,clean(r[key])])));
}
function actionLabel(r){
 if(r.finishedOnly)return 'أنهى العامل الجرد';
 if(r.returned)return r.returned.response?'وصل الرد':r.returned.kind==='confirm'?'معاد للتأكيد':'معاد للتعديل';
 return r.state==='approved'?'معتمد':r.state==='rejected'?'مرفوض':r.invalid?'بيانات غير صالحة':'بانتظار المراجعة';
}
function rowSize(r){
 const pot=U.productionCode(r.pot)?'كيس إنتاج '+U.productionCode(r.pot):r.pot?.replace(/^مركن (\d+(?:\.\d+)?)$/,'مركن M$1').replace(/^كيس (\d+(?:\.\d+)?) لتر$/,'كيس K$1 لتر');
 const revised=Object.hasOwn(r,'originalDiameter');
 const current=r.diameter?r.diameter+' بوصة':'غير محدد';
 const prev=r.originalDiameter?r.originalDiameter+' بوصة':'غير محدد';
 return [pot,revised?'القطر المرسل '+current+' (الأصلي '+prev+')':r.diameter?'قطر '+current:'',r.height?'ارتفاع '+r.height+' سم':'',r.barcode?'باركود '+r.barcode:''].filter(Boolean).join(' · ');
}
function diameterNumbers(r){
 if(!r.diameter||U.area(r))return [];
 const value=norm(r.diameter).replace(/[٫,،]/g,'.').replace(/\s*(?:إلى|الى|[-–])\s*/g,'–').replace(/\s*(?:بوصة|″)$/,'');
 return /^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(value)?value.split('–').map(Number):[];
}
// A point grade at a range's upper endpoint belongs to the next grade.
// Do not reject a legacy catalogue or change any measurement in the sheet.
function gradeHint(rows){
 const groups=new Map();
 for(const r of rows){
  const values=diameterNumbers(r);
  if(!values.length)continue;
  const [lo,hi]=values,value=values.join('–');
  const label=[r.name,r.pot].filter(Boolean).join(' · ');
  if(lo<=0||hi!=null&&hi<=lo)return 'راجع حدود قطر الساق في '+label+' ('+value+' بوصة).';
  const key=JSON.stringify([norm(r.name),norm(r.pot)]);
  if(!groups.has(key))groups.set(key,new Map());
  groups.get(key).set([lo,hi].join('/'),{lo,hi,label,value});
 }
 for(const grades of groups.values()){
  const ordered=[...grades.values()].sort((a,b)=>a.lo-b.lo||(b.hi||0)-(a.hi||0));
  for(let i=1;i<ordered.length;i++){
   const a=ordered[i-1],b=ordered[i];
   if(a.hi!=null&&b.lo<a.hi)return 'يتداخل قطر '+a.value+' مع '+b.value+' بوصة في '+a.label+'. راجع الفئات في ورقة الجرد.';
  }
 }
 return '';
}
// A continuous cutting outline, with the slots open on the right. One SVG
// unit is one physical mm. Keep a complete slot together on the same sheet.
function gaugeSheets(rows){
 const values=new Set();
 for(const r of rows){
  const [lo,hi]=diameterNumbers(r);
  if(!(lo>0)||hi!=null&&hi<=lo)continue;
  values.add(lo);if(hi!=null)values.add(hi);
 }
 const pages=[],oversize=[];
 let y=0;
 for(const inches of [...values].sort((a,b)=>a-b)){
  const mm=Number((inches*25.4).toFixed(9));
  if(mm>214){oversize.push(inches);continue}
  if(!pages.length||y+mm+8>233){pages.push([]);y=11}
  pages.at(-1).push({inches,mm,y});
  y+=mm+10;
 }
 return {pages,oversize};
}
function gaugePage(slots,index,count){
 let outline='M 4 3 H 182',labels='';
 for(const {inches,mm,y} of slots){
  const x=182-Math.max(32,mm/2+10),mid=y+mm/2;
  outline+=' V '+y+' H '+x+' V '+(y+mm)+' H 182';
  labels+='<text x="32" y="'+(mid-0.4)+'" font-weight="bold" font-size="4.4">'+inches+'″</text>'+
   '<text x="32" y="'+(mid+3.3)+'" font-size="3.1">'+mm+' mm</text>';
 }
 const last=slots.at(-1);
 outline+=' V '+(last.y+last.mm+8)+' H 4 Z';
 return `<section>
   <header><strong>مشاتل النسيم · قالب قياس قطر الساق بالبوصة</strong><bdi dir="ltr">${index+1} / ${count}</bdi></header>
   <p>اطبع على <bdi>A4</bdi> بنسبة <bdi>100%</bdi> دون تحجيم أو ملاءمة. تحقق بالمسطرة من طول خط المعايرة.</p>
   <p>انقل القالب إلى لوح صلب، وقص على منتصف الخط المتصل. تحقق من عرض كل فتحة قبل القياس.</p>
   <div>خط المعايرة · 5 سم <svg width="54mm" height="6mm" viewBox="0 0 54 6" aria-label="خط معايرة بطول 5 سم"><path d="M2 1V5 M2 3H52 M52 1V5"/></svg></div>
   <svg dir="ltr" width="186mm" height="236mm" viewBox="0 0 186 236" aria-label="قالب فتحات قياس الساق">
    <path d="${outline}"/><g text-anchor="middle">${labels}</g>
   </svg>
  </section>`;
}
function printGauge(pages){
 const win=window.open('','_blank');
 if(!win)return false;
 win.opener=null;
 const doc=win.document;
 doc.documentElement.lang='ar';doc.documentElement.dir='rtl';
 // Nothing from the private assignment is printed except numeric diameters.
 doc.head.innerHTML=`<title>قالب قياس قطر الساق | مشاتل النسيم</title><style>
  @page{size:A4 portrait;margin:10mm}
  body{margin:0;font:3.5mm/1.6 Tahoma,Arial,sans-serif;color:#132d24}
  section{width:186mm;margin:auto;break-inside:avoid}
  section+section{break-before:page}
  header,div{display:flex;align-items:center;gap:4mm}
  header{font-size:4.6mm;justify-content:space-between}
  p{margin:1mm 0}
  svg{display:block}path{fill:none;stroke:#111;stroke-width:.22}
  button{font:inherit;padding:2mm 5mm}
  @media print{button{display:none}}
  @media screen{body{padding:4mm}section{margin-block:4mm;border-bottom:1px solid #bbb}}
 </style>`;
 doc.body.innerHTML='<button type="button">طباعة القالب</button>'+pages.map((page,i)=>gaugePage(page,i,pages.length)).join('');
 doc.querySelector('button').onclick=()=>win.print();
 win.focus();win.print();
 return true;
}
// Never reorder the submitted rows. Their original indices are used both by
// returned requests and by the previous-quantity comparison.
function groupedReview(rows,merge){
 const entries=new Map();
 rows.forEach((row,index)=>{
  const key=merge?JSON.stringify([row.name,row.pot,row.diameter,row.height,row.plot,row.barcode].map(norm)
   .concat([Object.hasOwn(row,'originalDiameter')?row.originalDiameter:null])):index;
  if(!entries.has(key))entries.set(key,{row,indices:[],total:0});
  const entry=entries.get(key);
  entry.indices.push(index);
  entry.total+=Number(row.qty);
 });
 return [...entries.values()];
}
function breakdown(rows,batches){
 const remaining=rows.map(r=>Number(r.qty));
 function line(index,n,label=''){
  const r=rows[index];
  const description=[r.name,r.plot,rowSize(r)].filter(Boolean).join(' · ');
  return `<div class="cm-meta">${label}${safe(description)} · <strong>${iso(number(n))} ${U.area(r)?'م²':'شتلة'}</strong></div>`;
 }
 const html=batches.map((b,i)=>{
  const grid=b.mode==='grid';
  const total=b.parts.reduce((sum,p)=>sum+p.qty,0);
  const progress=b.progress?'آخر صف مسجل '+number(b.progress):'';
  const stats=[grid?'عدد الصفوف '+number(b.lines):'',grid?'الأماكن في الصف '+number(b.slots):'',
   grid?'الفراغات '+number(b.gaps):'',progress].filter(Boolean).join(' · ');
  const parts=b.parts.map(({index,qty},j)=>{
   remaining[index]-=qty;
   return line(index,qty,grid&&b.parts.length>1?(j?'المختلف · ':'الأساسي · '):'');
  }).join('');
  const title='رصة '+number(i+1)+' · '+(grid?'صفوف منتظمة':'عد مباشر')+' · '+number(total)+' شتلة';
  return `<section class="cm-card"><strong>${title}</strong>${stats?'<div class="cm-meta">'+stats+'</div>':''}${parts}</section>`;
 }).join('');
 const extra=remaining.flatMap((n,i)=>n>0?[{...rows[i],index:i,qty:n}]:[]);
 return html+(extra.length?`<section class="cm-card"><strong>خارج الرصات · ${U.totalLabel(extra)}</strong>${extra.map(r=>line(r.index,r.qty)).join('')}</section>`:'');
}
// Always retain the index in the submitted payload. Missing products never
// acquire a quantity, even if another entry has the same name or barcode.
export function branchReview(rows,products=[]){
 const counts={stock:0,zero:0,fresh:0,missing:0},entries=[],seen=new Set();
 const add=(row,index,state)=>{
  counts[state]++;
  entries.push({row,index,state});
 };
 rows.forEach((row,i)=>{
  if(row.productId||row.localId)seen.add(row.productId||row.localId);
  add(row,i,row.proposal===true?'fresh':Number(row.qty)===0?'zero':'stock');
 });
 for(const product of products)if(!seen.has(product.productId||product.localId))add(product,-1,'missing');
 return {counts,entries};
}
const branchLabels={stock:'متوفر',zero:'رصيده صفر',fresh:'جديد للمراجعة',missing:'لم يجرد في الطلب'};
function productPhoto(row){
 if(!/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/.test(row.photo||''))return '';
 return '<details><summary>عرض صورة الصنف</summary><img loading="lazy" alt="صورة الصنف الجديد" src="'+esc(row.photo)+'"></details>';
}
function branchTable(host,report,batch){
 const {entries,counts}=report;
 const labels=batch?{...branchLabels,stock:'كمية مرسلة',zero:'صفر في الدفعة',missing:'خارج الدفعة'}:branchLabels;
 const lookup=v=>norm(v).replace(/[َ-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه');
 const items=entries.map(item=>{
  const r=item.row;
  return {...item,search:lookup([r.name,r.productId,r.serial,r.barcode,r.pot].join(' '))};
 });
 let state='',page=0,previous=null,additive=[];
 const limit=32;
 host.innerHTML=`<div class="cm-branch-filters" role="group" aria-label="تصفية منتجات هذا الطلب">
  ${Object.entries(labels).map(([key,label])=>`<button type="button" data-branch-state="${key}" aria-pressed="false"><b>${number(counts[key])}</b>${label}</button>`).join('')}
 </div>
 <input type="search" aria-label="بحث في منتجات الطلب" placeholder="الاسم أو رقم المنتج أو التسلسلي أو الباركود" autocomplete="off">
 <div class="cm-line"><span class="cm-meta" role="status"></span><button type="button" class="cm-branch-reset" hidden>عرض الكل</button></div>
 <div class="cm-branch-items"></div>
 <div class="cm-actions" hidden><button type="button">السابق</button><button type="button">التالي</button></div>`;
 const buttons=host.querySelectorAll('[data-branch-state]'),search=host.querySelector('input'),
  list=host.querySelector('.cm-branch-items'),meta=host.querySelector('.cm-meta'),
  reset=host.querySelector('.cm-branch-reset'),nav=host.querySelector('.cm-actions'),[back,next]=nav.querySelectorAll('button');
 function card({row:r,index,state}){
  const prior=previous?.[index];
  const adding=prior!=null&&additive[index];
  const codes=[['رقم المنتج',r.productId],['التسلسلي',r.serial],['الباركود',r.barcode]];
  return `<article class="cm-branch-item">
   <div class="cm-line"><strong>${index>=0?iso(index+1)+' · ':''}${safe(r.name)}${r.pot?' · '+safe(r.pot):''}</strong>
    <span class="cm-tag ${({stock:'cm-ok',zero:'cm-bad',fresh:'cm-wait'})[state]||''}">${labels[state]}</span></div>
   <div class="cm-references">${codes.map(([k,v])=>'<span>'+k+' '+iso(v)+'</span>').join('')}</div>
   ${adding?'<div class="cm-line"><span>المعتمد '+iso(number(prior))+'</span><span>الدفعة '+iso('+ '+number(r.qty))+'</span><strong class="cm-ok">بعد الاعتماد '+iso(number(Number(prior)+Number(r.qty)))+'</strong></div>':
    index>=0?'<div class="cm-line"><b>الكمية المرسلة '+iso(number(r.qty))+'</b>'+(prior!=null?'<span class="cm-warn">المعتمد لنفس اليوم '+iso(number(prior))+(batch?' · سيستبدل':'')+'</span>':'')+'</div>':''}
   ${state==='fresh'?productPhoto(r):''}
  </article>`;
 }
 function draw(){
  const query=lookup(search.value).split(' ');
  const matches=items.filter(item=>(!state||item.state===state)&&query.every(q=>item.search.includes(q)));
  const start=page*limit,visible=matches.slice(start,start+limit);
  for(const b of buttons)b.setAttribute('aria-pressed',String(state===b.dataset.branchState));
  list.innerHTML=visible.map(card).join('');
  meta.textContent=matches.length?number(start+1)+' – '+number(start+visible.length)+' من '+number(matches.length):'لا توجد منتجات مطابقة';
  reset.hidden=!state&&!search.value;nav.hidden=matches.length<=limit;
  back.disabled=!page;next.disabled=start+visible.length>=matches.length;
 }
 for(const b of buttons)b.onclick=()=>{state=state===b.dataset.branchState?'':b.dataset.branchState;page=0;draw()};
 search.oninput=()=>{page=0;draw()};
 reset.onclick=()=>{state=search.value='';page=0;draw()};
 const move=n=>{page+=n;draw();host.scrollIntoView({block:'start'})};
 back.onclick=()=>move(-1);next.onclick=()=>move(1);
 draw();
 return (prev,adds=[])=>{previous=prev;additive=adds;draw()};
}
function reviewKey(row,retail){
 if(retail)return row.productId||row.localId?'id:'+(row.productId||row.localId):JSON.stringify([row.name,row.pot].map(norm));
 return JSON.stringify([row.name,row.pot,row.diameter,row.height,row.plot].map(norm));
}
// The proposed rows retain their original indices, including when the user
// filters, paginates or groups the comparison table.
export function proposalPlan(rows,decisions={}){
 let rejected=0,pending=0,accepted=0;
 const included=rows.filter((row,index)=>{
  if(row.proposal!==true)return true;
  if(decisions[index]==='accept'){accepted++;return true}
  if(decisions[index]==='reject')rejected++;else pending++;
  return false;
 });
 return {included,accepted,rejected,pending,ready:!pending&&!!included.length};
}
function proposalPanel(items,editable,recorded={}){
 if(!items.length)return '';
 return `<section class="cm-proposals" aria-label="مراجعة الأصناف الجديدة">
  <strong>الأصناف الجديدة · ${number(items.length)}</strong>
  ${editable?'<p class="cm-meta">يضاف الصنف المقبول إلى دليل النسيم بعد اعتماد الجرد. لن يرسل شيء إلى دفترة.</p>':''}
  ${items.map(({row,index})=>{
   const status=recorded[index];
   const fields=editable?`<div class="cm-proposal-vote">
     <label><input type="radio" name="proposal-${index}" data-proposal="${index}" value="accept" required>قبول الصنف</label>
     <label><input type="radio" name="proposal-${index}" data-proposal="${index}" value="reject" required>رفض الصنف</label>
    </div>`:status==='accept'?'<span class="cm-tag cm-ok">مقبول</span>':status==='reject'?'<span class="cm-tag cm-bad">مرفوض</span>':'';
   return `<fieldset><legend>${iso(index+1)} · ${safe(row.name)}</legend>
    <div class="cm-line"><span>${safe([row.plot,rowSize(row)].filter(Boolean).join(' · '))}</span>
    <b>الكمية ${iso(number(row.qty))}${U.area(row)?' م²':''}</b></div>
    ${productPhoto(row)}${fields}</fieldset>`;
  }).join('')}
  <p class="cm-meta" role="status"></p></section>`;
}
function correctionPanel(rows,changes,editable){
 if(!changes?.length)return '';
 const blocked=changes.some(c=>c.reason);
 const product=r=>safe(r.name)+' · رقم '+iso(r.productId||'محلي')+' · '+iso(r.serial);
 return `<div class="cm-card" aria-label="مراجعة أرقام دفترة">
  <strong>${editable?'أرقام من دليل سابق':'تصحيح أرقام دفترة عند الاعتماد'} · ${number(changes.length)}</strong>
  ${changes.map(({index,to,reason,unifiedId})=>{
   const original=rows[index];
   return `<div class="cm-card">
    <b>البند ${iso(index+1)} · الكمية ${iso(number(original.qty))}</b>
    <span>المرسل · ${product(original)}</span>
    ${reason?'<span class="cm-warn">'+esc(reason)+'</span>':
     '<span class="cm-note">المعتمد في دليل المشتل · '+product(to)+' · '+iso(unifiedId)+'</span>'}
   </div>`;
  }).join('')}
  <p class="cm-meta">تبقى بيانات الإرسال الأصلية في السجل. يستخدم الجرد رقم المشتل وباركوده مع الكمية المرسلة.</p>
  ${editable&&!blocked?'<button type="button" aria-pressed="false" class="cm-accept-corrections">تأكيد استخدام أرقام المشتل</button>':''}
 </div>`;
}
// Show pending collisions separately from the recorded quantities returned by review().
function pendingOverlap(current,all){
 const key=row=>reviewKey(row,current.retail);
 const same=new Set(),additional=new Set();
 for(const other of all){
  if(!pending(other)||other.invalid||other.id===current.id||other.date!==current.date||norm(place(other))!==norm(place(current)))continue;
  const target=current.batch&&other.batch&&current.link===other.link?additional:same;
  for(const r of other.rows)target.add(key(r));
 }
 const overlaps=current.rows.filter(r=>same.has(key(r))).length;
 const batches=current.rows.filter(r=>additional.has(key(r))).length;
 return {overlaps,batches};
}
function withVersions(items){
 const versions=new Map();
 const sessionKey=r=>JSON.stringify([r.link,r.batch.session,place(r),r.date]);
 const finished=new Set(items.filter(r=>r.batch?.final&&!r.invalid).map(sessionKey));
 return [...items].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||String(a.id).localeCompare(String(b.id))).map(s=>{
  const version=(versions.get(s.link)||0)+1;
  versions.set(s.link,version);
  return {...s,version,sessionFinished:s.batch&&finished.has(sessionKey(s))};
 }).reverse();
}
function busy(dialog){
 const buttons=Array.from(dialog.querySelectorAll('button:enabled, input:enabled, select:enabled, textarea:enabled'));
 for(const b of buttons)b.disabled=true;
 const prevent=e=>e.preventDefault();
 dialog.addEventListener('cancel',prevent);
 dialog.setAttribute('aria-busy','true');
 return ()=>{
  dialog.removeEventListener('cancel',prevent);dialog.removeAttribute('aria-busy');
  for(const b of buttons)b.disabled=false;
 };
}
function previewText(h){
 return `<strong dir="rtl" lang="ar">${esc(h.ar)}</strong><span dir="ltr" lang="en">${esc(h.en)}</span><span dir="ltr" lang="bn">${esc(h.bn)}</span>`;
}
function inviteButtons(){
 return `<button class="d7-primary cm-copy" type="button">${icons.copy}نسخ مع العنوان</button>
  ${typeof navigator!=='undefined'&&navigator.share?'<button class="cm-share" type="button">مشاركة</button>':''}
  <button class="cm-plain" type="button">الرابط فقط</button>`;
}
async function shareInvite(button,url,heading,target){
 if(!url||!button||button.disabled)return;
 url=shareUrl(url,heading);
 const plain=button.classList.contains('cm-plain'),text=plain?url:inviteText(heading,url);
 target.textContent='';
 if(button.classList.contains('cm-share')){
  // A single text payload keeps the caption and URL together on mobile.
  try{await navigator.share({title:heading.ar,text});return}
  catch(e){if(e.name==='AbortError')return}
 }
 try{
  await navigator.clipboard.writeText(text);
  target.textContent=plain?'تم نسخ الرابط':'تم نسخ العنوان والرابط';
 }catch{
  target.textContent='حدد النص وانسخه يدويا.';
  const input=document.createElement('textarea');
  input.readOnly=true;input.dir='auto';input.rows=plain?3:7;input.value=text;input.setAttribute('aria-label','رسالة الجرد');
  input.onclick=()=>input.select();
  target.append(input);input.focus();input.select();
 }
}

// Only configured locations become buttons. Keep older free-text locations
// in the input list, and retain the ledger key behind every display name.
export function countPlaces(atlas,farmSites,retailSites,mapSite){
 const shops=[...new Set(retailSites.filter(Boolean))];
 const farms=[],seen=new Set(shops.map(norm));
 for(const value of [mapSite,...farmSites]){
  if(!clean(value))continue;
  const key=atlas.key(clean(value));
  if(!seen.has(norm(key))){farms.push(key);seen.add(norm(key))}
 }
 return {farms,shops};
}
function placeButtons(atlas,farms,shops){
 const group=(kind,title,items)=>items.length?
  `<section class="cm-place-group cm-${kind}" role="group" aria-label="${title}">
   <div class="cm-place-heading">${icons[kind]}${title}</div>
   <div class="cm-place-options">${items.map((s,i)=>
    '<button type="button" data-'+kind+'="'+i+'" aria-pressed="false">'+safe(kind==='farm'?atlas.title(s):s)+'</button>'
   ).join('')}</div>
  </section>`:'';
 return farms.length||shops.length?
  '<div class="cm-places" dir="rtl">'+group('farm','المزارع',farms)+group('shop','المشاتل',shops)+'</div>':'';
}
export function mount({host,active,modal,sites=[],farmSites=[],retailSites=[],branchCatalog,groups=[],mapSite='',getBeds=()=>[],recent=[],refreshRecent,sheet,snapshot,issue,revoke,review,decide,returnCount,compact=false,onPending=null,onRecords=null,inventorySite=null}){
 if(!active())return;
 const dialogs=new Set();
 let stopped=false,flight=null,revision=0,loaded=false,failed=false;
 let links=[],requests=[],hub=null,tab='waiting',selected='';
 const alive=()=>!stopped&&active();
 const live=dialog=>alive()&&dialog?.open;
 const atlas=window.NurseryAtlas;
 // Keep the full snapshot and its original indices for revisions, review and
 // revocation. The dialog can temporarily show all sites without changing the
 // inventory page, its badge or the site on an existing assignment.
 let allInHub=false;
 const pageSite=()=>clean(inventorySite?.());
 const hubSite=()=>live(hub)&&allInHub?'':pageSite();
 const siteKey=value=>{
  if(!value)return '';
  const [site,...rest]=norm(value).split(/\s*\/\s*/);
  return [atlas.key(site),...rest].join(' / ');
 };
 const inSite=site=>{
  const key=siteKey(site);
  return r=>!key||inScope(siteKey(r.site),key);
 };
 const bedsAt=value=>value?getBeds(atlas.key(clean(value)))||[]:[];
 const bedTitle=b=>['حوض '+b.number,b.name].filter(Boolean).join(' · ');
 const displayPlace=r=>{
  if(r.retail)return 'فرع '+place(r);
  const bed=r.bed&&bedsAt(r.site).find(b=>b.number===r.bed);
  return bed?[atlas.title(r.site),bedTitle(bed)].join(' / '):place(r);
 };
 function heading(r){
  const bed=!r.retail&&r.bed&&bedsAt(r.site).find(b=>b.number===r.bed);
  return inviteHeading(r,atlas.title(r.site),bed?bedTitle(bed):r.bed);
 }
 host.hidden=compact;
 host.innerHTML='<div class="cm-tools" dir="rtl">'+addBtn+'<button type="button" class="cm-open">'+icons.inbox+'روابط الجرد والطلبات <span class="cm-badge" aria-live="polite">…</span></button>'+refreshBtn+alertBox+'</div>';
 const tools=host.querySelector('.cm-tools'),badge=tools.querySelector('.cm-badge'),error=tools.querySelector('.cm-error');
 function show(title,body,wide=false){
  const box=modal(title,'<div dir="rtl" class="cm-wrap">'+body+'</div>',wide?'cm-dialog cm-wide':'cm-dialog');
  dialogs.add(box);
  box.addEventListener('close',()=>{dialogs.delete(box);if(hub===box)hub=null},{once:true});
  return box;
 }
 function cleanup(){
  if(stopped)return;
  stopped=true;revision++;
  for(const box of [...dialogs].reverse())if(box.open)box.close();
  dialogs.clear();hub=null;links=[];requests=[];
  tools.remove();
 }
 function setMessage(dialog,msg){
  if(!live(dialog))return;
  const p=dialog.querySelector('.cm-error');
  p.textContent=msg;
  if(msg)p.scrollIntoView?.({block:'nearest'});
 }
 // Snapshot also updates the service's active review context. Serialize reads
 // and repeat after a mutation, never showing a stale request for approval.
 function reload(changed=false){
  if(!alive())return Promise.resolve(false);
  if(changed)revision++;
  loaded=false;failed=false;error.textContent='';
  tools.querySelector('.cm-refresh').disabled=true;
  if(live(hub)){
   setMessage(hub,'');hub.querySelector('.cm-refresh').disabled=true;drawHub();
  }
  if(!flight)flight=(async()=>{
   let id;
   do{ id=revision;await refresh(id) }while(alive()&&id!==revision);
   return loaded;
  })().finally(()=>{
   flight=null;
   if(!alive())return;
   tools.querySelector('.cm-refresh').disabled=false;
   if(live(hub))hub.querySelector('.cm-refresh').disabled=false;
  });
  return flight;
 }
 async function refresh(id){
  try{
   const data=await snapshot(compact&&!live(hub)?'summary':'');
   if(!alive()||id!==revision)return;
   if(data.unsynced)error.textContent='تعذر تحديث بعض روابط الجرد. حدث القائمة لإعادة المحاولة.';
   links=[...data.links].sort((a,b)=>Number(b.active)-Number(a.active)||Date.parse(b.created)-Date.parse(a.created));
   requests=withVersions(data.submissions);
   loaded=true;
  }catch(e){
   if(!alive()||id!==revision)return;
   links=[];requests=[];loaded=false;failed=true;
   error.textContent=errText(e);
  }
  if(live(hub)){drawHub();setMessage(hub,error.textContent)}
  showPending();
 }
 function showPending(){
  const match=inSite(pageSite());
  const n=failed?null:requests.filter(r=>pending(r)&&match(r)).length;
  badge.textContent=number(n);badge.title=failed?'تعذر تحديث الطلبات':'بانتظار المراجعة';
  badge.classList.toggle('cm-hot',n>0);
  onPending?.(n);
 }
 function updateScope(){
  if(!alive())return;
  allInHub=false;selected='';
  if(loaded||failed||requests.length)showPending();
  if(live(hub))drawHub();
 }
 function create(scope){
  if(!alive())return;
  // A selection made on the map is a fixed assignment. Never fall back to
  // a general-link form or take rows from another bed's draft or history.
  const fixed=scope==null?null:{site:clean(scope.site),bed:norm(scope.bed).replace(/^حوض\s*/,'').replace(/^0+(?=\d)/,'')};
  const assigned=()=>fixed?.site&&fixed.bed&&
   bedsAt(fixed.site).find(b=>b.number===fixed.bed);
  const stale='تغير الموقع أو الحوض. افتح الخريطة واختر الحوض مجددا.';
  if(fixed&&!assigned())return show('إصدار رابط جرد','<p class="cm-error" role="alert">'+stale+'</p>');
  if(fixed)fixed.site=atlas.key(fixed.site);
  const draft=fixed||sheet();
  const suggested=!fixed&&!draft.site&&!draft.bed&&!draft.rows?.length&&hubSite();
  const current=suggested?{...draft,site:suggested}:draft;
  const sources=[{title:'نموذج فارغ',rows:[]},{title:'أصناف ومقاسات الورقة الحالية',rows:namesOnly(current.rows)},...groups.map(g=>({title:g.title,rows:namesOnly(g.rows)}))];
  const lastIndex=sources.length;
  const history=fixed?[]:[...(refreshRecent?.()??recent)].filter(r=>r.site&&r.rows?.length).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const {farms,shops}=fixed?{farms:[],shops:[]}:countPlaces(atlas,farmSites,retailSites,mapSite);
  const parts=fixed?[]:[...farms.map(s=>[s]),...shops.map(s=>[s]),...history.map(r=>[r.site,r.bed]),...sites.map(s=>s.split(' / '))];
  const list=values=>Array.from(new Set(values.filter(Boolean)),v=>'<option value="'+esc(v)+'"></option>').join('');
  const dialog=show('إصدار رابط جرد',`<form class="cm-form" autocomplete="off">
   ${placeButtons(atlas,farms,shops)}
   <div class="cm-pair"${fixed?' hidden':''}>
    <label>الموقع<input name="site" list="cm-sites" maxlength="42" value="${esc(atlas.title(current.site))}" placeholder="اختر من الأعلى أو اكتب الموقع" required></label>
    <label><span class="cm-area-name">الحوض أو القسم (اختياري)</span><input name="bed" list="cm-beds" maxlength="34" value="${esc(current.bed)}"></label>
    <label hidden>تخصيص حوض (اختياري)<select name="mappedBed" aria-describedby="cm-map-hint" disabled></select></label>
   </div>
   <p id="cm-map-hint" class="cm-map-hint" role="status" hidden></p>
   <datalist id="cm-sites">${list(parts.map(([site])=>atlas.title(site)))}</datalist><datalist id="cm-beds"></datalist>
   <div class="cm-beds" aria-label="أحواض بجرد سابق"></div>
   <section class="cm-shop-guide" hidden>
    <p class="cm-map-hint" role="status"></p>
    <button type="button" hidden>إعادة المحاولة</button>
   </section>
   <div class="cm-agriculture">
   <label>محتوى النموذج<select name="source"></select></label>
   <button type="button" class="cm-latest" hidden></button>
   <label hidden>تحديد صنف (اختياري)<select name="plant"></select></label>
   <p class="cm-note" role="status"></p>
   <p class="cm-warn cm-grade-hint" role="status" hidden></p>
   <details>
    <summary class="cm-note">تجهيز الحوض وتحديد فئات القطر</summary>
    <p>اجمع الشتلات المتشابهة عند الرص وافصل بين المقاسات. ${fixed?'اختر مجموعة الأصناف المناسبة للحوض.':'حدد قطر الساق لكل صنف ووعاء في ورقة الجرد، ثم اختر «أصناف ومقاسات الورقة الحالية».'} إذا كان القطر على الحد بين فئتين، سجله في الفئة الأعلى.</p>
    <p>استخدم مقياس فتحات مطابقا للفئات، وحدد موضع القياس نفسه لكل صنف. مر على الصفوف بالتناوب ذهابا وعودة، وضع علامة عند آخر صف مكتمل إذا توقفت.</p>
    <button type="button" class="cm-gauge">طباعة قالب مقياس القطر</button>
    <p class="cm-meta cm-gauge-info" role="status"></p>
   </details>
   <p>لإضافة نبات أو تعديل اسمه وصورته افتح <a href="${esc(new URL('./?section=documents&library=plants',import.meta.url).href)}" target="_blank" rel="noopener noreferrer">المستندات والصور ← أسماء النباتات وصورها</a>.</p>
   </div>
   <section class="cm-invite">
    <label>وصف الجرد للفريق (اختياري)<input name="shareTitle" dir="auto" maxlength="120" placeholder="مثلا جرد بداية السنة"></label>
    <span class="cm-meta">يظهر الوصف في معاينة الرابط لكل من يصله.</span>
    <div class="cm-preview" aria-label="معاينة رسالة المشاركة"></div>
    <details><summary>تعديل الإنجليزية والاسم الداخلي</summary>
     <label>العنوان بالإنجليزية<input name="shareEnglish" lang="en" dir="ltr" maxlength="280" placeholder="Inventory"></label>
     <label>اسم الرابط للإدارة فقط (اختياري)<input name="label" maxlength="42" placeholder="فريق الصباح"></label>
    </details>
   </section>
   <p class="cm-access-hint">كل من يملك الرابط يستطيع إرسال الجرد ${fixed?'لهذا الحوض فقط':'لهذا الموقع'}. لا تتغير الأرصدة حتى تعتمد الطلب.</p>
   ${alertBox}<button type="submit" class="d7-primary">إصدار الرابط</button></form>`);
  const form=dialog.querySelector('form'),{site,bed,mappedBed,label,source,plant}=form.elements;
  const mapHint=form.querySelector('#cm-map-hint');
  const submit=form.querySelector('button[type=submit]'),latest=form.querySelector('.cm-latest'),beds=form.querySelector('.cm-beds');
  const guide=form.querySelector('.cm-shop-guide'),shopNote=guide.querySelector('p'),retry=guide.querySelector('button');
  const farmOptions=form.querySelector('.cm-agriculture');
  const shopButtons=form.querySelectorAll('[data-shop]'),farmButtons=form.querySelectorAll('[data-farm]');
  const selectedShop=()=>shops.find(s=>norm(s)===norm(site.value).replace(/^(?:فرع|مشتل)\s+/,''))||'';
  let shop='',request=0,catalogId='';
  const {shareTitle,shareEnglish}=form.elements,preview=form.querySelector('.cm-preview');
  const invitation=()=>shop?{site:shop,bed:bed.value.trim(),retail:true}:fixed||{site:atlas.key(site.value.trim()),bed:mappedBed.disabled?bed.value.trim():mappedBed.value};
  let lastScope='',automatic='';
  function previewInvite(){
   const item=invitation(),scope=JSON.stringify([item.site,item.bed,item.retail]);
   const h=heading({...item,shareTitle:shareTitle.value});
   if(scope!==lastScope||shareEnglish.value===automatic){
    shareEnglish.value=h.en;
   }
   lastScope=scope;automatic=h.en;
   const manual=shareEnglish.value.trim();
   preview.innerHTML=previewText({...h,en:manual||h.en});
   const custom=shareTitle.value.trim()&&!h.suggested&&(!manual||manual===automatic);
   const summary=form.querySelector('.cm-invite summary');
   summary.textContent=custom?'أضف ترجمة الوصف بالإنجليزية أو اسما داخليا':'تعديل الإنجليزية والاسم الداخلي';
  }
  shareTitle.oninput=shareEnglish.oninput=previewInvite;
  shareEnglish.onblur=()=>{if(!shareEnglish.value.trim())shareEnglish.value=automatic};
  async function loadShop(name){
   const ticket=++request;
   catalogId='';
   submit.disabled=true;retry.hidden=true;
   shopNote.textContent='جار تجهيز أصناف الفرع…';
   try{
    const {products,catalogId:id,source}=await branchCatalog(name);
    if(!live(dialog)||request!==ticket)return;
    if(!Array.isArray(products)||!id)throw Error('تعذر تحميل أصناف الفرع.');
    if(branchKey(name)&&(!source?.trim()||!products.some(p=>p.productId)))throw Error('ارفع قائمة هذا المشتل في دليل المنتجات الموحد ثم أعد المحاولة.');
    shopNote.textContent=products.length
     ?number(products.length)+' منتج متاح للبحث في دليل '+name+'. تراجع الأصناف الجديدة قبل الاعتماد.'
     :'يكتب العامل الأصناف والكميات وتراجعها قبل الاعتماد.';
    catalogId=id;
    submit.disabled=false;
   }catch(e){
    if(!live(dialog)||request!==ticket)return;
    shopNote.textContent=errText(e);retry.hidden=false;
   }
  }
  retry.onclick=()=>loadShop(shop);
  for(const b of farmButtons)b.onclick=()=>{site.value=atlas.title(farms[Number(b.dataset.farm)]);suggest()};
  for(const b of shopButtons)b.onclick=()=>{site.value=shops[Number(b.dataset.shop)];suggest()};
  const rows=()=>sources[+source.value].rows.filter(r=>!plant.value||r.name===plant.value);
  const gauge=form.querySelector('.cm-gauge'),gaugeInfo=form.querySelector('.cm-gauge-info');
  gauge.onclick=()=>{
   const {pages}=gaugeSheets(rows());
   if(pages.length&&!printGauge(pages))gaugeInfo.textContent='اسمح بفتح نافذة الطباعة ثم أعد المحاولة.';
  };
  function summary(){
   const selected=rows(),n=selected.length;
   const {pages,oversize}=gaugeSheets(selected);
   gauge.disabled=!pages.length;
   gaugeInfo.textContent=oversize.length?'لا تتسع ورقة A4 للفتحات التالية بالبوصة، ولن تطبع ('+oversize.join('، ')+').':
    pages.length?'عدد الصفحات '+number(pages.length)+' · اطبع على A4 بنسبة 100% وتحقق من خط المعايرة بالمسطرة.':'اختر نموذجا يحتوي على أقطار الساق لطباعة القالب.';
   const warning=form.querySelector('.cm-grade-hint');
   warning.textContent=gradeHint(selected);warning.hidden=!warning.textContent;
   submit.disabled=n>1500;
   form.querySelector('.cm-note').textContent=n>1500?'اختر صنفا لتقليل البنود إلى 1,500 أو أقل.':n?'عدد البنود '+number(n)+' · تظهر الأصناف والمقاسات دون الكميات والأسعار.':'يضيف القائم بالجرد الأصناف والمقاسات أثناء العد.';
  }
  let chosen=null,prevSite=norm(atlas.key(site.value)),prevMatch,lastOptions='',previousMappedBed=null;
  function plantOptions(){
   const opts=Array.from(new Set(sources[+source.value].rows.map(r=>r.name)));
   plant.parentElement.hidden=opts.length<2;
   plant.innerHTML='<option value="">كل الأصناف</option>'+opts.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');
   summary();
  }
  function suggest(){
   updatePlace();previewInvite();
  }
  function updatePlace(){
   if(fixed)return;
   const branch=selectedShop(),value=norm(atlas.key(site.value.trim()));
   form.classList.toggle('cm-await-place',!value);
   for(const b of farmButtons)b.setAttribute('aria-pressed',String(!branch&&norm(farms[Number(b.dataset.farm)])===value));
   if(branch!==shop){
    if(shop||norm(branch)!==prevSite)bed.value='';
    shop=branch;request++;chosen=null;prevMatch=null;
    setMessage(dialog,'');
    for(const b of shopButtons)b.setAttribute('aria-pressed',String(shops[Number(b.dataset.shop)]===shop));
    form.querySelector('.cm-area-name').textContent=shop?'منطقة الجرد (اختياري)':'الحوض أو القسم (اختياري)';
    farmOptions.hidden=!!shop;guide.hidden=!shop;
    form.querySelector('.cm-access-hint').hidden=!!shop;
    if(shop){
     mappedBed.disabled=mappedBed.parentElement.hidden=mapHint.hidden=true;
     bed.disabled=bed.parentElement.hidden=false;
     beds.replaceChildren();form.querySelector('#cm-beds').replaceChildren();
     source.replaceChildren();prevSite=norm(shop);previousMappedBed=null;
     loadShop(shop);
    }
   }
   if(shop)return;
   const location=norm(atlas.key(site.value)),changed=location!==prevSite;
   const farm=bedsAt(site.value),mapped=farm.length>0;
   const options=!mapped&&location?parts.filter(([s])=>norm(s)===location).map(p=>p.slice(1).join(' / ')).filter(Boolean):[];
   if(changed){
    if(mapped||previousMappedBed!==null){bed.value='';chosen=null}
    else if(bed.value&&!options.some(b=>norm(b)===norm(bed.value)))bed.value='';
   }
   prevSite=location;
   mappedBed.parentElement.hidden=mappedBed.disabled=!mapped;
   bed.parentElement.hidden=bed.disabled=mapped;
   mapHint.hidden=!mapped;
   if(mapped){
    const choices='<option value="">يختار العامل الحوض</option>'+farm.map(b=>'<option value="'+esc(b.number)+'">'+esc(bedTitle(b))+'</option>').join('');
    if(choices!==lastOptions){mappedBed.innerHTML=choices;lastOptions=choices}
    const value=norm(bed.value).replace(/^حوض\s*/,'').replace(/^0+(?=\d)/,'');
    const selected=farm.find(b=>b.number===value);
    mappedBed.value=bed.value=selected?.number||'';
    mapHint.textContent=number(farm.length)+' حوض · '+(selected?'هذا الرابط مخصص لجرد '+bedTitle(selected)+' فقط.':'يختار العامل الحوض من الخريطة أو القائمة عند كل جرد. يشمل الإرسال أصناف الحوض المختار فقط.');
   }
   const mappedNumber=mapped?bed.value:null,bedChanged=previousMappedBed!==mappedNumber;
   previousMappedBed=mappedNumber;
   form.querySelector('#cm-beds').innerHTML=list(options);
   const here=location?history.filter(r=>norm(r.site)===location):[];
   const names=Array.from(new Set(here.map(r=>r.bed).filter(Boolean))).slice(0,3);
   beds.innerHTML=mapped||bed.value?'':names.map((v,i)=>'<button type="button" data-bed="'+i+'">'+safe(v)+'</button>').join('');
   beds.onclick=e=>{const b=e.target.closest('[data-bed]');if(b){bed.value=names[+b.dataset.bed];suggest()}};
   const match=mapped&&!bed.value?undefined:here.find(r=>norm(r.bed)===norm(bed.value));
   if(source.options.length&&!bedChanged&&match===prevMatch)return;
   prevMatch=match;
   const old=source.value;
   sources.length=lastIndex;
   if(match){
    const rows=namesOnly(match.rows);
    if(rows.length)sources.push({title:'آخر جرد '+(match.bed?'للحوض':'للموقع')+' · '+match.date,rows});
   }
   const last=sources[lastIndex];
   if(chosen===lastIndex&&!last)chosen=null;
   const order=[lastIndex,1,0,...groups.map((g,i)=>i+2)].filter(i=>i===0||sources[i]?.rows.length);
   source.innerHTML=order.map(i=>'<option value="'+i+'">'+esc(sources[i].title)+'</option>').join('');
   const sameSheet=!mapped||location===norm(current.site)&&norm(current.bed)===norm(bed.value);
   source.value=String(chosen??(sources[1].rows.length&&sameSheet?1:last?lastIndex:0));
   latest.hidden=!last||+source.value===lastIndex||chosen!==null;
   latest.textContent=last?'استخدام أصناف '+last.title:'';
   if(source.value!==old||+source.value===lastIndex)plantOptions();
  }
  source.onchange=()=>{chosen=+source.value;latest.hidden=true;plantOptions()};
  latest.onclick=()=>{source.value=String(lastIndex);source.onchange()};
  site.oninput=site.onchange=bed.oninput=bed.onchange=suggest;
  mappedBed.onchange=()=>{bed.value=mappedBed.value;suggest()};
  plant.onchange=summary;
  if(fixed){
   site.disabled=bed.disabled=true;
   mapHint.hidden=false;mapHint.textContent='رابط مخصص · '+displayPlace(fixed);
   source.innerHTML=sources.map((s,i)=>i===0||s.rows.length?'<option value="'+i+'">'+esc(s.title)+'</option>':'').join('');
   source.value='0';plantOptions();previewInvite();
  }else suggest();
  form.onsubmit=async e=>{
   e.preventDefault();
   if(!live(dialog)||submit.disabled)return;
   if(fixed&&!assigned()){setMessage(dialog,stale);return}
   if(!fixed&&!site.value.trim()){setMessage(dialog,'أدخل الموقع.');site.focus();return}
   if(selectedShop()!==shop){suggest();return}
   previewInvite();
   const data={...invitation(),label:label.value.trim(),shareTitle:shareTitle.value.trim(),rows:shop?[]:rows()};
   if(shop)data.catalogId=catalogId;
   if(data.shareTitle||shareEnglish.value.trim()!==automatic)data.shareEnglish=shareEnglish.value.trim()||automatic;
   const restore=busy(dialog);setMessage(dialog,'');submit.textContent='جار إصدار الرابط…';
   try{
    const result=await issue(data);
    if(!live(dialog))return;
    const h=heading(data);
    form.outerHTML=`<div class="cm-done"><h3>صدر رابط الجرد</h3>
     <div class="cm-preview">${previewText(h)}</div>
     <div class="cm-actions">${inviteButtons()}</div><div class="cm-status" role="status"></div>
     <p class="cm-meta">شارك الرابط مع فريق الجرد فقط. يمكنك إيقافه من سجل الروابط.</p></div>`;
    dialog.querySelector('.cm-actions').onclick=e=>shareInvite(e.target.closest('button'),result.url,h,dialog.querySelector('.cm-status'));
    dialog.querySelector('.cm-copy').focus();
    if(live(hub)){
     if(!inSite(hubSite())(data))allInHub=true;
     tab='links';selected='';
    }
    reload(true);
   }catch(err){setMessage(dialog,errText(err))}
   finally{restore();submit.textContent='إصدار الرابط'}
  };
  return dialog;
 }
 function confirmAction(title,text,action,run,message,detailBox=null,danger=false){
  const box=show(title,`<p class="cm-question">${esc(text)}</p>${alertBox}<div class="cm-actions"><button type="button" class="cm-yes ${danger?'cm-danger':'d7-primary'}">${esc(action)}</button><button type="button" class="cm-no">رجوع</button></div>`);
  box.querySelector('.cm-no').onclick=()=>box.close();
  const yes=box.querySelector('.cm-yes');
  yes.onclick=async()=>{
   if(!live(box)||yes.disabled)return;
   const restore=busy(box);yes.textContent='جار الحفظ…';setMessage(box,'');
   try{
    await run();
    if(!live(box))return;
    box.close();detailBox?.close();
    loaded=false;
    if(live(hub)){
     hub.querySelector('.cm-result').textContent=message;
     hub.querySelector('.cm-list').textContent='جار التحديث…';
    }
    reload(true);
   }catch(err){setMessage(box,errText(err))}
   finally{restore();yes.textContent=action}
  };
 }
 function linkCard(link,i){
  const n=requests.filter(s=>s.link===link.id).length;
  return `<article class="cm-card" data-link="${i}">
   <div class="cm-line"><strong>${safe(heading(link).ar)}</strong><span class="cm-tag ${link.active?'cm-ok':''}">${link.active?'نشط':'متوقف'}</span></div>
   ${link.label?'<div class="cm-meta">للإدارة فقط · '+safe(link.label)+'</div>':''}
   <div class="cm-meta">صدر ${iso(stamp(link.created))} · ${link.retail?(link.blocked?'بانتظار ربط دليل هذا المشتل':link.productCount?number(link.productCount)+' منتج':'دون منتجات'):link.count?'البنود '+number(link.count):'نموذج فارغ'}</div>
   ${link.blocked?'<p class="cm-warn">ارفع قائمة المشتل في دليل المنتجات الموحد ثم حدث الروابط. يبقى عنوان الرابط كما هو.</p>':''}
   <div class="cm-actions">
    ${link.active&&link.url?inviteButtons():''}
    <button class="cm-history" type="button">الطلبات (${number(n)})</button>
    ${link.active?'<button class="cm-danger cm-stop" type="button">إيقاف الرابط</button>':''}
   </div><div class="cm-status" role="status"></div></article>`;
 }
 function info(r){
  const link=links.find(l=>l.id===r.link);
  const prior=r.reply&&requests.find(p=>p.id===r.reply.parent);
  const response=r.returned?.response&&requests.find(p=>p.id===r.returned.response);
  const relation=prior?' · رد على الإرسال '+number(prior.version)+(r.reply.changed?' بعد التعديل':' بتأكيد البيانات'):response?' · الرد في الإرسال '+number(response.version):'';
  return `<div class="cm-line"><strong>${safe(displayPlace(r)||displayPlace(link||{})||'موقع غير محدد')}</strong><span class="cm-tag ${r.state==='approved'?'cm-ok':r.state==='rejected'||r.invalid?'cm-bad':r.finishedOnly?'':'cm-wait'}">${actionLabel(r)}</span></div>
   ${r.batch?'<div><strong>'+batchTitle(r)+'</strong>'+(!r.batch.final&&r.sessionFinished?' · أنهى العامل الجرد':'')+'</div>':''}
   <div>${safe(r.worker||'الاسم غير متاح')} · تاريخ الجرد ${iso(r.date)}</div>
   <div class="cm-meta">${link?.label?safe(link.label)+' · ':''}الإرسال رقم ${number(r.version)}${relation} · ${iso(stamp(r.at))}</div>`;
 }
 function openHub(view='waiting'){
  if(!alive())return;
  tab=['history','links'].includes(view)?view:'waiting';selected='';allInHub=false;
  if(live(hub)){drawHub();return hub}
  hub=show('روابط الجرد والطلبات',`<div class="cm-line">${addBtn}${refreshBtn}</div>
   ${inventorySite?'<select class="cm-site" aria-label="عرض روابط الجرد والطلبات حسب الموقع" hidden></select>':''}
   <nav class="cm-tabs" aria-label="عرض روابط الجرد والطلبات"></nav>
   ${onRecords?'<button class="cm-records" type="button" hidden>كل سجلات الجرد</button>':''}
   <div class="cm-result cm-status" role="status"></div>${alertBox}<div class="cm-list">جار التحديث…</div>`,true);
  const dialog=hub;
  hub.querySelector('.cm-refresh').onclick=()=>reload();
  hub.querySelector('.cm-new').onclick=()=>create();
  if(inventorySite)hub.querySelector('.cm-site').onchange=e=>{
   if(!live(dialog)||dialog!==hub)return;
   allInHub=e.target.value==='all';selected='';
   hub.querySelector('.cm-result').textContent='';drawHub();
  };
  if(onRecords)hub.querySelector('.cm-records').onclick=async()=>{
   if(!live(dialog)||dialog!==hub||tab!=='history')return;
   const site=hubSite();
   dialog.close();
   try{await onRecords(site)}catch(e){
    if(alive())setMessage(openHub('history'),errText(e));
   }
  };
  hub.querySelector('.cm-tabs').onclick=e=>{
   if(!live(dialog)||dialog!==hub)return;
   const t=e.target.closest('[data-view]');
   if(t){tab=t.dataset.view;selected='';hub.querySelector('.cm-result').textContent='';drawHub()}
  };
  hub.querySelector('.cm-list').onclick=e=>{
   if(!live(dialog)||dialog!==hub||!loaded)return;
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-request')){detail(requests[+b.dataset.request]);return}
   if(b.classList.contains('cm-back')){selected='';tab='links';drawHub();return}
   const card=b.closest('[data-link]');if(!card)return;
   const l=links[+card.dataset.link];
   if(l.active&&b.matches('.cm-copy,.cm-plain,.cm-share'))shareInvite(b,l.url,heading(l),card.querySelector('.cm-status'));
   if(b.classList.contains('cm-history')){tab='history';selected=l.id;drawHub()}
   if(b.classList.contains('cm-stop'))confirmAction('إيقاف رابط الجرد','سيتوقف استقبال طلبات جديدة عبر رابط «'+(l.label||displayPlace(l))+'». تبقى الطلبات السابقة في السجل.','تأكيد الإيقاف',()=>revoke(l.id),'تم إيقاف الرابط.',null,true);
  };
  reload();return dialog;
 }
 function drawHub(){
  const list=hub.querySelector('.cm-list');
  if(inventorySite){
   const picker=hub.querySelector('.cm-site'),site=pageSite();
   picker.hidden=!site;
   if(site){
    picker.innerHTML='<option value="site">'+esc(atlas.title(site))+'</option><option value="all">كل المواقع</option>';
    picker.value=allInHub?'all':'site';
   }
  }
  const match=inSite(hubSite());
  if(onRecords)hub.querySelector('.cm-records').hidden=tab!=='history';
  const views={waiting:'للمراجعة'+(loaded?' ('+number(requests.filter(r=>pending(r)&&match(r)).length)+')':''),links:'الروابط',history:'سجل الطلبات'};
  hub.querySelector('.cm-tabs').innerHTML=Object.entries(views).map(([key,v])=>'<button type="button" data-view="'+key+'" aria-pressed="'+(tab===key)+'">'+v+'</button>').join('');
  if(!loaded){list.textContent=failed?'':'جار التحديث…';return}
  const filter=links.find(l=>l.id===selected&&match(l));
  const lead=filter?'<div class="cm-line"><strong>'+safe(filter.label||displayPlace(filter))+'</strong><button class="cm-back" type="button">عودة للروابط</button></div>':'';
  const cards=tab==='links'?links.map((l,i)=>match(l)?linkCard(l,i):'').join(''):requests.map((r,i)=>{
   if(!match(r)||(tab==='waiting'&&!pending(r))||(selected&&r.link!==selected))return '';
   return `<article class="cm-card">${info(r)}<div class="cm-line"><span>${r.invalid?'تعذر قراءة البيانات':r.finishedOnly?'دون كميات جديدة':'البنود '+number(r.rows.length)}</span>
    <button type="button" data-request="${i}">${pending(r)?'مراجعة الطلب':'عرض التفاصيل'}</button></div></article>`;
  }).join('');
  const empty=tab==='links'?'لم تصدر روابط جرد بعد.':tab==='waiting'?'لا توجد طلبات بانتظار المراجعة.':'لا توجد طلبات حتى الآن.';
  list.innerHTML=lead+(cards||'<p class="cm-empty">'+empty+'</p>')+'<p class="cm-meta">الأوقات بتوقيت السعودية.</p>';
 }
 function returnForm(r,detailBox){
  const dialog=show('إرجاع طلب الجرد',`<form class="cm-form cm-return-form">
   <p>الإرسال رقم ${number(r.version)} · ${safe(r.worker)} · ${safe(displayPlace(r))}</p>
   <fieldset><legend>المطلوب من القائم بالجرد</legend>
    <label><input type="radio" name="kind" value="edit" checked>تعديل</label>
    <label><input type="radio" name="kind" value="confirm">تأكيد</label>
   </fieldset>
   <label>ملاحظتك له<textarea name="note" rows="3" dir="auto" required maxlength="360"></textarea></label>
   <p class="cm-meta">ستظهر الملاحظة مع بيانات الجرد للمرسل. يبقى المخزون كما هو حتى تعتمد الرد.</p>
   ${alertBox}<div class="cm-actions"><button type="submit" class="d7-primary">إرجاع الطلب</button><button type="button" class="cm-no">رجوع</button></div>
  </form>`);
  const form=dialog.querySelector('form'),{kind,note}=form.elements;
  const submit=form.querySelector('[type=submit]');
  form.querySelector('.cm-no').onclick=()=>dialog.close();
  const suggest=()=>{note.placeholder=kind.value==='edit'?'مثال، راجع كمية البند 3 وعدلها':r.retail?'مثال، تأكد من باركود البند 2':'مثال، تأكد من عدد الأشجار في الحوض 2'};
  form.onchange=suggest;suggest();
  form.onsubmit=async e=>{
   e.preventDefault();
   if(!live(dialog)||submit.disabled)return;
   if(!note.value.trim()){setMessage(dialog,'اكتب المطلوب في الملاحظة.');note.focus();return}
   const action=kind.value,comment=note.value.trim();
   const restore=busy(dialog);submit.textContent='جار الحفظ…';setMessage(dialog,'');
   try{
    const result=await returnCount(r.id,action,comment);
    if(!live(dialog))return;
    restore();detailBox.close();loaded=false;tab='history';
    form.outerHTML=`<div class="cm-done"><h3>أعيد الطلب ${action==='edit'?'للتعديل':'للتأكيد'}</h3>
     <p>اطلب من ${safe(r.worker)} فتح رابط الجرد على جهاز الإرسال. إذا بدأ جردا جديدا أو غير جهازه، أرسل له رابط المراجعة الخاص به.</p>
     <button type="button" class="cm-copy d7-primary">${icons.copy}نسخ رابط المراجعة</button><div class="cm-status" role="status"></div>
     <button type="button" class="cm-close">تم</button></div>`;
    dialog.querySelector('.cm-copy').onclick=e=>shareInvite(e.currentTarget,result.url,heading({...r,review:true}),dialog.querySelector('.cm-status'));
    dialog.querySelector('.cm-close').onclick=()=>dialog.close();
    reload(true);
   }catch(err){restore();submit.textContent='إرجاع الطلب';setMessage(dialog,errText(err))}
  };
 }
 function detail(r){
  if(r.finishedOnly){
   show('إنهاء الجرد',`<div class="cm-summary">${info(r)}</div>
    <p class="cm-note">أنهى العامل الجرد دون كميات إضافية. يبقى اعتماد الدفعات السابقة بيد المشرف.</p>`);
   return;
  }
  const canReview=pending(r)&&!r.invalid;
  const canReturn=canReview&&links.some(l=>l.id===r.link&&l.active);
  const feedback=r.returned||r.reply;
  const rows=r.invalid?[]:r.rows;
  const hasBatches=!!(!r.invalid&&r.batches?.length);
  const groups=groupedReview(rows,hasBatches);
  let report=r.retail&&!r.invalid?branchReview(rows,r.products):null;
  const totals=list=>report?number(list.reduce((n,row)=>n+Number(row.qty),0))+' وحدة':U.totalLabel(list);
  const proposed=rows.flatMap((row,index)=>row.proposal===true?[{row,index}]:[]);
  const decisions=canReview?{}:r.decisions||{};
  const additions=r.retail&&r.state==='approved'?proposed.filter(({index})=>decisions[index]==='accept').length:0;
  const qty=(item,n)=>iso(number(n))+(U.area(item)&&n!=null?' م²':'');
  const box=show(pending(r)?'مراجعة طلب الجرد':'تفاصيل طلب الجرد',`<div class="cm-summary">${info(r)}</div>
   ${r.invalid?'<p class="cm-warn">تعذر التحقق من بيانات الطلب. لا يمكن اعتماده.</p>':
    '<p class="cm-note">البنود المرسلة '+number(groups.length)+' · '+totals(rows)+'</p>'}
   ${hasBatches?'<details class="cm-batches"><summary class="cm-note">تفاصيل الرصات ('+number(r.batches.length)+')</summary><div class="cm-list"></div></details>':''}
   ${feedback?'<div class="cm-warn"><strong>ملاحظة المدير '+(feedback.kind==='edit'?'للتعديل':'للتأكيد')+'</strong><p>'+safe(feedback.note)+'</p></div>':''}
   ${r.returned?.url?'<button type="button" class="cm-copy-return">'+icons.copy+'نسخ رابط المراجعة الخاص بالمرسل</button><div class="cm-status" role="status"></div>':''}
   ${additions?'<div class="cm-actions"><button type="button" class="cm-additions d7-primary">تحميل صورة الأصناف المضافة ('+number(additions)+')</button></div>':''}
   ${proposalPanel(proposed,canReview,decisions)}
   ${report?'<div class="cm-corrections" hidden></div>':''}
   <div class="cm-impact" role="status"></div>
   <div class="cm-rows"></div>${alertBox}
   ${pending(r)?'<div class="cm-foot cm-actions">'+(canReview?'<button type="button" class="d7-primary cm-approve" disabled>'+(r.batch?'اعتماد الدفعة':'اعتماد الجرد')+'</button>':'')+(canReturn?'<button type="button" class="cm-return">إرجاع للمرسل</button>':'')+'<button type="button" class="cm-danger cm-reject">رفض الطلب</button></div>':''}`,true);
  if(additions)box.querySelector('.cm-additions').onclick=async e=>{
   const button=e.currentTarget;button.disabled=true;
   try{
    const {saveAdditions}=await import('./count-additions.js?v=1');
    if(live(box))await saveAdditions(r,()=>live(box));
   }catch{setMessage(box,'تعذر تجهيز صورة الأصناف. أعد فتح الطلب مع اتصال بالإنترنت.')}
   finally{button.disabled=false}
  };
  if(r.returned?.url)box.querySelector('.cm-copy-return').onclick=e=>shareInvite(e.currentTarget,r.returned.url,heading({...r,review:true}),box.querySelector('.cm-status'));
  if(hasBatches){
   const details=box.querySelector('.cm-batches'),list=details.querySelector('.cm-list');
   details.ontoggle=()=>{if(details.open&&!list.hasChildNodes())list.innerHTML=breakdown(rows,r.batches)};
  }
  if(canReturn)box.querySelector('.cm-return').onclick=()=>returnForm(r,box);
  const impact=box.querySelector('.cm-impact');
  const votes=box.querySelector('.cm-proposals');
  const revisions=box.querySelector('.cm-corrections');
  let comparison=null;
  function showCorrections(changes){
   if(!revisions)return;
   revisions.hidden=!changes?.length;
   revisions.innerHTML=correctionPanel(rows,changes,canReview);
   const confirm=revisions.querySelector('.cm-accept-corrections');
   if(confirm)confirm.onclick=()=>{
    comparison.confirmed=!comparison.confirmed;
    confirm.setAttribute('aria-pressed',String(comparison.confirmed));
    confirm.classList.toggle('d7-primary',comparison.confirmed);
    confirm.textContent=comparison.confirmed?'تم تأكيد أرقام المشتل · تراجع':'تأكيد استخدام أرقام المشتل';
    updateDecision();
   };
  }
  if(!canReview&&report)showCorrections(decisions.legacy);
  function updateDecision(){
   const reviewed=comparison?.rows||rows;
   const plan=proposalPlan(reviewed,decisions);
   if(votes){
    const status=votes.querySelector('[role=status]');
    if(canReview)status.textContent=plan.pending?'بانتظار قرارك في '+number(plan.pending)+' من الأصناف.':
     !plan.ready?'رفضت جميع البنود. اختر «رفض الطلب» أو أعده للمرسل.':
     'الإجمالي بعد القرارات · '+totals(plan.included);
    else if(r.state==='approved'&&plan.ready)status.textContent='الإجمالي المعتمد · '+totals(plan.included);
   }
   if(!canReview||!comparison)return;
   const {previous,remaining,confirmToken,additive}=comparison;
   const selected=plan.included;
   const keys=new Set(selected.map(row=>reviewKey(row,r.retail)));
   const {overlaps,batches}=pendingOverlap({...r,rows:selected},requests);
   const other=overlaps?'بنود مشتركة مع طلبات أخرى بانتظار المراجعة في الموقع والتاريخ نفسه ('+number(overlaps)+'). راجع الإرسال الأحدث.':'';
   const waiting=batches?'توجد دفعات بانتظار المراجعة تتضمن '+number(batches)+' من هذه البنود. تضاف كمياتها عند اعتمادها.':'';
   const replaced=previous.filter((v,i)=>v!=null&&!additive[i]&&keys.has(reviewKey(reviewed[i],r.retail))).length;
   const added=r.batch?'عند تطابق الصنف والرابط والمنطقة والتاريخ، تضاف كمية الدفعة إلى الرصيد المعتمد.':'';
   const sameDay=replaced?(r.batch?'تعذر ربط '+number(replaced)+' من البنود برصيد سابق من الرابط نفسه. سيحل العدد المرسل محل المعتمد لهذه البنود.':
    'سيستبدل الاعتماد الكميات المطابقة في '+(report?'الفرع والمنطقة':'الحوض')+' لهذا التاريخ ('+number(replaced)+').'):'';
   const keep=remaining?'تبقى بقية البنود المعتمدة لهذا اليوم كما هي.':'';
   const duplicates=selected.length-keys.size;
   const repeated=duplicates?(report?'تكرر المنتج في ':'تكرر الصنف والمقاس دون تمييز الحوض في ')+number(duplicates)+' من البنود. تجمع الكميات لكل وحدة على حدة.':'';
   const notice=[repeated,sameDay,added,other,waiting,keep,report?.counts.missing&&!r.batch?'تبقى كميات المنتجات غير المجردة دون تغيير.':'يبقى جرد التواريخ الأخرى محفوظا.'].filter(Boolean).join(' ');
   impact.classList.toggle('cm-warn',!!(replaced||overlaps||duplicates));impact.textContent=notice;
   approve.disabled=!plan.ready||!!comparison.changes.length&&!comparison.confirmed;
   approve.onclick=()=>{
    if(!plan.ready||approve.disabled)return;
    const response={...decisions};
    const changes=(votes?' الأصناف الجديدة المقبولة '+number(plan.accepted)+' والمرفوضة '+number(plan.rejected)+'.':'')+
     (comparison.confirmed?' ستستخدم أرقام المشتل المعتمدة في '+number(comparison.changes.length)+' من البنود.':'');
    confirmAction(r.batch?'اعتماد '+batchTitle(r):'اعتماد الجرد','سيعتمد جرد '+displayPlace(r)+' بتاريخ '+r.date+' بإجمالي '+totals(selected)+(r.batch?' في هذه الدفعة.':' في هذا الطلب.')+changes+' '+notice,
     'تأكيد الاعتماد',()=>decide(r.id,'approved',confirmToken,response,comparison.confirmed),'تم اعتماد الجرد وتسجيله في المخزون.',box);
   };
  }
  if(votes){
   if(canReview)votes.onchange=e=>{
    if(!e.target.matches('input[data-proposal]:checked'))return;
    decisions[e.target.dataset.proposal]=e.target.value;updateDecision();
   };
   updateDecision();
  }
  let compareProducts;
  function table(previous){
   if(report){
    const changes=canReview?comparison?.changes:decisions.legacy;
    if(!compareProducts||changes?.some(c=>c.to)){
     const preview=rows.slice();
     for(const {index,to} of changes||[])if(to)preview[index]={...rows[index],...to};
     report=branchReview(preview,r.products);
     compareProducts=branchTable(box.querySelector('.cm-rows'),report,r.batch);
    }
    if(previous)compareProducts(previous,comparison.additive);
    return;
   }
   if(!rows.length)return;
   box.querySelector('.cm-rows').innerHTML=`<table><thead><tr><th scope="col">البند والحوض والمقاس</th>${previous?'<th scope="col">المعتمد لنفس اليوم</th>':''}<th scope="col">الكمية المرسلة</th></tr></thead>
    <tbody>${groups.map(({row:item,indices,total})=>{
     const prior=indices.map(index=>previous?.[index]).find(n=>n!=null);
     const merged=indices.length>1?'<span>مجموع البنود '+iso(indices.map(index=>index+1).join(', '))+'</span>':'';
     return `<tr${prior!=null?' class="cm-overlap"':''}><th scope="row">${iso(indices[0]+1)} · ${safe(item.name)}${item.plot?'<span><strong>'+safe(item.plot)+'</strong></span>':''}<span>${U.icon(item.pot)}${safe(rowSize(item))}</span>${merged}</th>${previous?'<td>'+qty(item,prior)+'</td>':''}<td>${qty(item,U.area(item)?U.round(total):total)}</td></tr>`;
    }).join('')}</tbody></table>`;
  }
  table(null);
  if(!pending(r))return;
  box.querySelector('.cm-reject').onclick=()=>confirmAction('رفض طلب الجرد','سيحفظ الإرسال رقم '+r.version+' في السجل كمرفوض دون تغيير المخزون.','تأكيد الرفض',()=>decide(r.id,'rejected'),'تم رفض الطلب. بقي المخزون كما هو.',box,true);
  if(!canReview)return;
  const approve=box.querySelector('.cm-approve');
  async function compare(){
   setMessage(box,'');approve.disabled=true;impact.textContent='جار التحقق من جرد الموقع لهذا اليوم…';
   try{
    const {previous,remaining,confirmToken,changes=[],additive=[]}=await review(r.id);
    if(!live(box))return;
    if(!Array.isArray(previous)||previous.length!==rows.length||typeof confirmToken!=='string')throw Error('تعذر التحقق من الرصيد المعتمد.');
    if(r.batch&&(!Array.isArray(additive)||additive.length!==rows.length||additive.some(v=>typeof v!=='boolean')))throw Error('تعذر التحقق من كميات الدفعات. حدث الطلبات وأعد المحاولة.');
    const reviewed=rows.slice();
    for(const {index,to} of changes)if(to)reviewed[index]={...rows[index],...to};
    comparison={previous,remaining,confirmToken,changes,additive,confirmed:false,rows:reviewed};
    table(previous);
    showCorrections(changes);
    updateDecision();
   }catch(e){
    if(!live(box))return;
    setMessage(box,errText(e));
    impact.innerHTML='<button type="button">إعادة المقارنة</button>';
    impact.querySelector('button').onclick=compare;
   }
  }
  compare();
 }
 tools.querySelector('.cm-new').onclick=()=>create();
 tools.querySelector('.cm-open').onclick=()=>openHub();
 tools.querySelector('.cm-refresh').onclick=()=>reload();
 reload();
 return Object.assign(cleanup,{create,open:openHub,updateScope,reload:()=>reload()});
}
