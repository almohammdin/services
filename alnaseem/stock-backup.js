import {day,esc,isTrial} from './move/model.js?v=3';
import {area,fmt} from './count/units.js?v=3.7.0';

const sessions=new WeakMap(),encode=s=>new TextEncoder().encode(s);
const array=a=>Array.isArray(a)?a:[];
const active=io=>io.active()&&io.ready();
const dateString=v=>/^\d{4}-\d{2}-\d{2}$/.test(v||'');
const stamp=h=>Number.isFinite(Date.parse(h?.updated))?Date.parse(h.updated):0;
const dateOf=h=>[h?.today,h?.date].find(dateString)||(stamp(h)?day(new Date(stamp(h))):'');
const clock=new Intl.DateTimeFormat('ar-SA-u-nu-latn',{timeZone:'Asia/Riyadh',hour:'numeric',minute:'2-digit'});
const when=h=>[dateOf(h),stamp(h)?clock.format(new Date(stamp(h))):''].filter(Boolean).join(' · ');
const dataPresent=s=>array(s?.records).length>0||array(s?.balances).length>0;
const stateOf=io=>{
 const session=io.session||io;
 if(!sessions.has(session))sessions.set(session,{saved:'',writing:null});
 return sessions.get(session);
};
// Serialize automatic and manual writes within a workspace. The persisted
// daily header is checked again after each reload and on other devices.
async function save(io,manual){
 if(!active(io))return null;
 const state=stateOf(io);
 if(state.writing)return state.writing;
 const write=async()=>{
  const snapshot=await io.snapshot();
  if(!active(io)||!dataPresent(snapshot))return null;
  const today=dateString(snapshot.today)?snapshot.today:day();
  if(!manual){
   if(state.saved===today)return null;
   const list=await io.list();
   if(!Array.isArray(list))throw Error('تعذر التحقق من النسخ السابقة.');
   if(list.some(h=>dateOf(h)===today)){
    state.saved=today;return null;
   }
  }
  if(!active(io))return null;
  const header=await io.create({manual});
  if(header)state.saved=today;
  return header||null;
 };
 state.writing=write();
 try{return await state.writing}finally{state.writing=null}
}
export async function autoBackup(io){return save(io,false)}

const types={sale:'بيع',loss:'تالف',transfer:'نقل',growth:'تغيير مقاس',repot:'تغيير وعاء',production:'إنتاج',
 purchase:'شراء',return:'مرتجع عميل',issue:'صرف داخلي',receive:'استلام',hold:'حجز',release:'فك حجز',
 adjustUp:'تسوية زيادة',adjustDown:'تسوية نقص',in:'إضافة'};
const titles={balances:'الأرصدة',move:'الحركات',count:'الجرد'};
const scopeName=trial=>trial?'تجريبي':'فعلي';
const trialOf=r=>!!(r&&(r.trial||r.demo||isTrial(r)||isTrial(r.form)));
const confirmed=r=>!r.unconfirmed&&!r.ambiguous&&r.confirmed!==false;
const status=r=>r.void?'ملغى':'معتمد';
const exportedRows=(s,type,trial)=>{
 // Keep the existing farm CSV layout when no branch products are exported.
 const retail=type==='balances'
  ?array(s.balances).some(b=>trialOf(b)===trial&&(b.item||b).retail)
  :array(s.records).some(r=>r.kind===type&&(type==='count'
    ?array(r.rows).some(v=>v.retail&&(trialOf(r)||trialOf(v))===trial)
    :trialOf(r)===trial&&(r.item?.retail||r.toItem?.retail)));
 const columns=['الصنف',...(retail?['رقم المنتج','الرقم التسلسلي']:[]),'الباركود','الوعاء','الطول (سم)','قطر الساق (بوصة)','الوحدة'];
 const plant=item=>[item?.name,...(retail?(item?.retail?[item.productId,item.serial]:['','']):[]),
  item?.barcode,item?.pot,item?.height,item?.diameter,item&&(item.retail?'وحدة':area(item)?'م²':'شتلة')];
 const result=[];
 if(type==='balances'){
  result.push(['النطاق','حتى تاريخ','الموقع','الحوض','القسم الفرعي',...columns,'الرصيد','المحجوز','المتاح','حالة الرصيد']);
  for(const b of array(s.balances)){
   if(trialOf(b)!==trial)continue;
   result.push([scopeName(trial),s.today,b.location||b.site,b.section||b.bed,b.plot,...plant(b.item||b),
    b.qty,b.held,confirmed(b)?b.available:'',confirmed(b)?'مؤكد':'يحتاج مراجعة']);
  }
 }else if(type==='count'){
  result.push(['النطاق','تاريخ الجرد','الموقع','الحوض','القسم الفرعي',...columns,'الكمية','حالة النمو','القائم بالجرد','المراجع','الحالة','المصدر','ملاحظات']);
  for(const c of array(s.records)){
   if(c.kind!=='count')continue;
   for(const r of array(c.rows)){
    if((trialOf(c)||trialOf(r))!==trial)continue;
    result.push([scopeName(trial),c.date,c.location||c.site,c.bed,r.plot,...plant(r),r.qty,r.stage,c.counted,c.checked,status(c),c.source,r.notes]);
   }
  }
 }else if(type==='move'){
  result.push(['النطاق','التاريخ','نوع الحركة','الموقع','الحوض أو القسم',...columns,'كمية الحركة','الوجهة','حوض الوجهة',
   ...columns.map(x=>x+' بعد التغيير'),'الكمية المستلمة','المسؤول','الحالة','ملاحظات']);
  for(const m of array(s.records)){
   if(m.kind!=='move'||trialOf(m)!==trial)continue;
   const title=m.allocation?'توزيع من ساحة الانتظار':(Object.hasOwn(types,m.type)?types[m.type]:'حركة');
   result.push([scopeName(trial),m.date,title,m.site,m.plot,...plant(m.item),m.qty,m.toSite,m.toPlot,...plant(m.toItem),
    m.type==='transfer'&&!m.receipts?m.qty:'',m.worker,status(m),m.note]);
   for(const a of array(m.receipts))result.push([scopeName(trial),a.date,'استلام',m.site,m.plot,...plant(m.item),'',
    m.toSite,a.plot||m.toPlot,...plant(null),a.qty,a.worker,status(m),a.note]);
  }
 }else throw Error('اختر بيانات التصدير.');
 return result;
};
// Quoting alone does not stop a spreadsheet from executing a text formula.
function csvCell(v){
 let value=String(v??'').replace(/\0/g,'');
 if(typeof v==='string'&&/^(?:[\t\r\n]|[\s\u200b-\u200f\ufeff]*[=+\-@＝＋－＠])/.test(value))value="'"+value;
 return '"'+value.replaceAll('"','""')+'"';
}
export function csvExport(snapshot,type,trial=false){
 const rows=exportedRows(snapshot,type,trial);
 return {count:rows.length-1,name:[titles[type],scopeName(trial),snapshot.today].join(' - ')+'.csv',
  bytes:encode('\ufeff'+rows.map(r=>r.map(csvCell).join(',')).join('\r\n')+'\r\n')};
}

// Explicit fields for the readable export. The encrypted snapshot stored in
// the workspace remains the only source for a restore.
const itemFields='name pot diameter height barcode area spec qty plot stage notes observedAt line paperCode retail productId serial';
const recordFields='kind date updated at site location bed plot toSite toPlot qty type allocation note worker counted checked source void trial demo waiting fileName sheet stage mode';
function pick(r,fields){
 const out={};
 for(const key of fields.split(' '))if(['string','boolean','number'].includes(typeof r?.[key]))out[key]=r[key];
 return out;
}
function cleanRecord(r){
 const out=pick(r,recordFields);
 if(r.item)out.item=pick(r.item,itemFields);
 if(r.toItem)out.toItem=pick(r.toItem,itemFields);
 if(Array.isArray(r.rows))out.rows=r.rows.map(row=>pick(row,itemFields+' site bed kind cell rawQty'));
 if(Array.isArray(r.batches))out.batches=r.batches.map(b=>({
  ...pick(b,recordFields),rows:array(b.rows).map(row=>pick(row,itemFields+' kind cell rawQty sourceSite sourceBed number'))
 }));
 if(Array.isArray(r.receipts))out.receipts=r.receipts.map(a=>pick(a,'date at qty worker note plot'));
 if(r.form)out.form={...pick(r.form,recordFields),rows:array(r.form.rows).map(row=>pick(row,itemFields))};
 return out;
}
export function publicData(snapshot){
 return {today:dateString(snapshot.today)?snapshot.today:'',records:array(snapshot.records).map(cleanRecord),balances:array(snapshot.balances).map(b=>({
  ...pick(b,'site location bed section plot qty held available unconfirmed confirmed ambiguous trial date last'),
  item:pick(b.item||b,itemFields)
 }))};
}

const labels={
 trial:['تصفير التجريبي','تُخفى أرصدة التجربة وحركاتها ونماذجها. تبقى بيانات الجرد الفعلي كما هي.','تصفير التجريبي'],
 all:['تصفير الكل','تبدأ دورة فارغة. يُحتسب الرصيد من جديد بعد إخفاء كل الجرد والحركات والنماذج الفعلية والتجريبية.','بدء دورة جديدة'],
 restore:['استعادة النسخة','تعود بيانات الجرد والحركات والنماذج إلى حالة النسخة المحددة.','استعادة النسخة'],
 json:['','ملف البيانات الذي ستنزّله مقروء دون كلمة مرور. احتفظ به في مكان آمن. تتم الاستعادة من النسخ المحفوظة هنا.','تنزيل البيانات']
};
const keep='تبقى المستندات ودليل الأصناف وخرائط الأحواض والروابط الخارجية.';
const button=(action,title,style='')=>`<button type="button" class="${style}" data-sb="${action}">${title}</button>`;

export function manageBackups(io){
 const box=io.modal('النسخ الاحتياطية والتصدير',`<div class="sb" dir="rtl">
  <div class="sb-msg" role="status" aria-live="polite"></div>
  <div class="sb-main">
   <div class="sb-intro"><div><strong>نسخة تلقائية يوميًا</strong>
    <p>تُحفظ عند استخدام المنصة بعد المزامنة، إذا توفرت بيانات ولم تُحفظ نسخة اليوم.</p></div>
    ${button('create','حفظ نسخة الآن','sb-primary')}</div>
   <section><div class="sb-heading"><h3>النسخ المحفوظة <bdi class="sb-count"></bdi></h3>${button('refresh','تحديث')}</div>
    <div class="sb-list"></div></section>
   <section>
    <h3>تصدير البيانات الحالية</h3>
    <p>ملفات جداول CSV بالعربية. الأرصدة تخص الجرد الفعلي، وتظهر الأرصدة غير المؤكدة بعلامة مراجعة.</p>
    <div class="sb-export"><strong>الفعلي</strong>${button('balances','الأرصدة')}${button('count','الجرد')}${button('move','الحركات')}</div>
    <div class="sb-export"><strong>التجريبي</strong>${button('trial-count','الجرد')}${button('trial-move','الحركات')}</div>
   </section>
   <details class="sb-reset"><summary>تصفير التجربة أو بدء دورة جديدة</summary>
    <p>يمكنك الرجوع إلى البيانات السابقة من النسخ المحفوظة. ${keep}</p>
    <div class="sb-actions">${button('trial','تصفير التجريبي','sb-alert')}${button('all','تصفير الكل','sb-alert')}</div>
   </details>
  </div>
  <form class="sb-confirm" hidden autocomplete="off"></form>
 </div>`);
 box.classList.add('sb-modal');
 const q=s=>box.querySelector(s),msg=q('.sb-msg'),main=q('.sb-main'),form=q('.sb-confirm'),close=q('.d7-close');
 const live=()=>io.active()&&box.open!==false;
 let history=[],limit=5,busy=false,before;
 function say(message,problem=false){
  msg.textContent=message;msg.classList.toggle('sb-error',problem);
  if(message)msg.scrollIntoView?.({block:'nearest'});
 }
 function lock(value){
  busy=value;main.inert=form.inert=value;
  box.setAttribute('aria-busy',String(value));if(close)close.disabled=value;
 }
 box.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
 async function run(task,message){
  if(busy||!live())return;
  if(!io.ready()){say('انتظر اكتمال المزامنة واتصل بالإنترنت ثم أعد المحاولة.',true);return}
  lock(true);say(message);
  try{await task()}
  catch(e){if(live())say(/[ء-ي]/.test(e?.message)?e.message:'تعذر إكمال العملية. تحقق من المزامنة ثم أعد المحاولة.',true)}
  finally{if(live())lock(false)}
 }
 function list(){
  q('.sb-count').textContent=fmt(history.length);
  q('.sb-list').innerHTML=history.slice(0,limit).map((h,i)=>`<div class="sb-entry">
   <div><strong><bdi>${esc(when(h))}</bdi></strong><small>${h.manual?'يدوية':'تلقائية'}${h.count!=null?' · '+fmt(h.count)+' سجل':''}</small></div>
   <div class="sb-actions">${button('json-'+i,'تنزيل JSON')}${button('restore-'+i,'استعادة')}</div>
  </div>`).join('')+(history.length>limit?button('more','عرض المزيد'):'')||
   '<p>لا توجد نسخ محفوظة بعد.</p>';
 }
 async function refresh(){
  const items=await io.list();
  if(!live())return;
  if(!Array.isArray(items))throw Error('تعذر تحديث قائمة النسخ.');
  history=[...items].sort((a,b)=>stamp(b)-stamp(a)||dateOf(b).localeCompare(dateOf(a)));
  list();
 }
 function back(){
  main.hidden=false;form.hidden=true;form.onsubmit=null;form.replaceChildren();
  before?.focus?.();
 }
 function ask(action,header){
  const [phrase,description,title]=labels[action];
  say('');main.hidden=true;form.hidden=false;
  form.innerHTML=`<h3>${title}</h3>
   ${header?'<strong><bdi>'+esc(when(header))+'</bdi> · '+(header.manual?'يدوية':'تلقائية')+'</strong>':''}
   <p>${description}</p>
   ${phrase?`<p>تُحفظ البيانات السابقة للرجوع إليها. ${keep}</p>
    <label>اكتب «<strong>${phrase}</strong>» للتأكيد
     <input type="text" required maxlength="40" spellcheck="false" autocomplete="off"></label>`:''}
   <div class="sb-actions"><button type="submit" class="${action==='all'||action==='trial'?'sb-alert':'sb-primary'}" ${phrase?'disabled':''}>${title}</button>
    ${button('back','إلغاء')}</div>`;
  const input=q('.sb-confirm input'),submit=q('.sb-confirm [type=submit]');
  if(input){input.oninput=()=>{submit.disabled=input.value.trim()!==phrase};input.focus()}
  else q('[data-sb=back]').focus();
  form.onsubmit=e=>{
   e.preventDefault();
   if(busy||phrase&&input.value.trim()!==phrase)return;
   run(async()=>{
    if(action==='json'){
     const snapshot=await io.read(header.id);
     if(!live())return;
     if(!Array.isArray(snapshot?.records))throw Error('تعذّر قراءة النسخة.');
     await io.download(encode(JSON.stringify(publicData(snapshot),null,2)),'بيانات الجرد - '+dateOf(header)+'.json');
    }else if(action==='restore')await io.restore(header.id);
    else await io.reset(action);
    if(!live())return;
    back();
    if(action!=='json')await refresh();
    if(live())say(({json:'جُهّز ملف البيانات للتنزيل.',restore:'استُعيدت النسخة المحددة.',trial:'صُفّرت البيانات التجريبية.',all:'بدأت دورة جرد جديدة.'})[action]);
   },action==='json'?'جارٍ تجهيز البيانات…':action==='restore'?'جارٍ استعادة النسخة…':'جارٍ حفظ البيانات السابقة وبدء الدورة…');
  };
 }
 main.onclick=e=>{
  const target=e.target.closest('[data-sb]');if(!target||busy||!live())return;
  const k=target.dataset.sb;
  if(k==='more'){limit+=10;list();return}
  if(k==='refresh'){run(async()=>{await refresh();if(live())say('تم تحديث القائمة.')},'جارٍ تحديث القائمة…');return}
  if(k==='create'){
   run(async()=>{
    const h=await save(io,true);if(!live())return;
    if(!h){say('لا توجد بيانات جاهزة للنسخ. تأكد من اكتمال المزامنة.',true);return}
    await refresh();if(live())say('حُفظت النسخة · '+when(h));
   },'جارٍ حفظ النسخة…');return;
  }
  if(k==='trial'||k==='all'||/^(restore|json)-\d+$/.test(k)){
   before=target;const [action,index]=k.split('-');ask(action,history[Number(index)]);return;
  }
  run(async()=>{
   const snapshot=await io.snapshot();if(!live())return;
   const csv=csvExport(snapshot,k.replace(/^trial-/,''),k.startsWith('trial-'));
   if(!csv.count){say('لا توجد بنود من هذا النوع للتصدير.');return}
   await io.download(csv.bytes,csv.name);
   if(live())say('جُهّز ملف التصدير · '+fmt(csv.count)+' صف');
  },'جارٍ تجهيز الجدول…');
 };
 form.onclick=e=>{if(!busy&&e.target.closest('[data-sb=back]')){say('');back()}};
 run(async()=>{await refresh();if(live())say('')},'جارٍ جلب النسخ…');
 return box;
}

