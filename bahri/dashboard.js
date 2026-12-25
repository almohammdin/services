(function mountBahri(){
'use strict';
globalThis.BahriUnmount?.();
globalThis.BahriMount=mountBahri;
const lifetime=new AbortController(),listenerOptions={signal:lifetime.signal};
const cloud=globalThis.BahriCloud;
if(!cloud?.uid||!cloud.role)return;
const {suggestedGoals,blank,calculate}=Bahri;
const $=s=>document.querySelector(s), screen=$('#screen'),dlg=$('#modal');
const format=new Intl.NumberFormat('en-US',{useGrouping:true,maximumFractionDigits:3});
const months='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');
const fmt=n=>n==null?'—':format.format(n), n=(v,s='')=>`<bdi class="n">${fmt(v)}${v==null?'':s}</bdi>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const glyph={
grid:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
wallet:'M20 9V6H5a2 2 0 0 1 0-4h12v4 M3 4v15a2 2 0 0 0 2 2h15v-5 M21 10h-5a3 3 0 0 0 0 6h5z M16 13h.2',
tune:'M3 7h3m5 0h10M3 17h10m5 0h3 M6 7a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0 M13 17a2.5 2.5 0 1 0 5 0 2.5 2.5 0 1 0-5 0',
edit:'M13 4H5a2 2 0 0 0-2 2v13a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2v-8 M16 6l3 3 M10 12l9-9 3 3-9 9-4 1z',
calendar:'M4 5h16a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1 M7 3v4m10-4v4M3 10h18M7 14h2m3 0h1m3 0h1M7 17h2m3 0h1',
info:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18M12 11v5m0-9v.3',
print:'M6 8V3h12v5 M6 17H3V8h18v9h-3 M6 14h12v7H6zM17 11h1',
down:'m6 9 6 6 6-6',left:'m15 6-6 6 6 6',right:'m9 6 6 6-6 6',
close:'M6 6l12 12M18 6 6 18',full:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18m-4-9 3 3 5-6',
half:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18M12 3v18m0-3a6 6 0 0 1 0-12',
miss:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18M12 8v5m0 3v.3',
empty:'M12 21a9 9 0 1 1 0-18 9 9 0 0 1 0 18M12 7v5l3 2',
sales:'M4 7h16l1 14H3L4 7zM8 10V6a4 4 0 0 1 8 0v4',
profit:'M3 3v18h18M6 15l5-6 4 3 6-8M16 4h5v5',
food:'M2 12c5-7 11-7 16 0-5 7-11 7-16 0zm16 0 4-4v8zM7 11h.2M11 7l3-4 2 6M11 17l3 4 2-6',
labor:'M3 21v-3a5 5 0 0 1 5-5h3a5 5 0 0 1 5 5v3M9.5 10a3.5 3.5 0 1 1 0-7 3.5 3.5 0 1 1 0 7M16 3a3.5 3.5 0 0 1 0 7m1 3q5 0 5 7',
fees:'M6 2h12a1 1 0 0 1 1 1v18a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1V3a1 1 0 0 1 1-1M10 19h4M9 14l6-6M9 8h.1M15 14h.1',
quality:'M12 2l8 3v7q0 6-8 10-8-4-8-10V5zM8 11l3 3 5-6',
reports:'M5 3h10l4 4v14H5zM14 3v5h5M9 12h6M9 16h4',
plan:'M3 21V4q4-3 9 0t9 0v11q-4 3-9 0t-9 0',
plus:'M12 4v16M4 12h16',trash:'M3 6h18M9 3h6M6 6l1 15h10l1-15M10 10v7m4-7v7'
};
const icon=k=>`<svg class="i ${k==='left'?'end':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="${Object.hasOwn(glyph,k)?glyph[k]:glyph.grid}"/></svg>`;
document.querySelectorAll('#dashboard [data-icon]').forEach(b=>b.insertAdjacentHTML('afterbegin',icon(b.dataset.icon)));
const status={full:'محقق',half:'جزئي',miss:'غير محقق',empty:'ناقص'};
const tag=r=>`<span class="tag ${r.status}">${icon(r.status)}${status[r.status]}</span>`;
const monthName=m=>months[+m.slice(5)-1]+' '+m.slice(0,4);
const pct=r=>['pct','ratio'].includes(r.unit);
const sar='<svg class="sar" role="img" aria-label="ريال سعودي" viewBox="0 0 1124.14 1256.39" fill="currentColor"><path d="M699.62,1113.02h0c-20.06,44.48-33.32,92.75-38.4,143.37l424.51-90.24c20.06-44.47,33.31-92.75,38.4-143.37l-424.51,90.24Z"/><path d="M1085.73,895.8c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.33v-135.2l292.27-62.11c20.06-44.47,33.32-92.75,38.4-143.37l-330.68,70.27V66.13c-50.67,28.45-95.67,66.32-132.25,110.99v403.35l-132.25,28.11V0c-50.67,28.44-95.67,66.32-132.25,110.99v525.69l-295.91,62.88c-20.06,44.47-33.33,92.75-38.42,143.37l334.33-71.05v170.26l-358.3,76.14c-20.06,44.47-33.32,92.75-38.4,143.37l375.04-79.7c30.53-6.35,56.77-24.4,73.83-49.24l68.78-101.97v-.02c7.14-10.55,11.3-23.27,11.3-36.97v-149.98l132.25-28.11v270.4l424.53-90.28Z"/></svg>';
const amount=v=>v==null?n(v):`<span class="amount">${n(v)}${sar}</span>`;
const display=(r,v)=>pct(r)?n(v,'%'):r.unit==='count'?n(v):amount(v);
const unit=r=>pct(r)?'%':r.unit==='count'?'عدد':sar;
const condition=(r,v)=>display(r,v)+' '+(r.dir==='min'?'فأكثر':'فأقل');
const date=new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit'}).formatToParts(new Date());
let year=date.find(p=>p.type==='year').value,m=year+'-'+date.find(p=>p.type==='month').value;
let annual=false,page,filter='all',timer,edit,templateEditor=null;
// Retain the exact record revisions displayed during an edit. The server rejects
// stale revisions even when another device has changed the period in the meantime.
let shown={},saving=false;
const periodKey=()=>annual?year:m;
const roles={admin:'الإدارة',owner:'رئيس مجلس الإدارة',manager:'المدير التنفيذي',employee:'الموظف',viewer:'مشاهد'};
const roleLabel=()=>Object.hasOwn(roles,cloud.role)?roles[cloud.role]:'حسابي';
const personal=!!(cloud?.workspace&&cloud.workspace!=='main');
const canRead=()=>(Object.hasOwn(roles,cloud.role)&&
 (cloud.role==='admin'||(personal?cloud.role==='employee':cloud.role!=='employee')));
const configures=()=>['admin','owner'].includes(cloud?.role);
const enters=()=>['employee','manager'].includes(cloud?.role);
const author=personal?'الموظف':'المدير التنفيذي', reviewer=personal?'الإدارة':'رئيس مجلس الإدارة';
const planning=!personal&&['owner','admin','manager'].includes(cloud.role);
let plans={},planner;
const planLabel=k=>planner?.status(plans[k]?.status);
const libraryOnly=()=>planning&&(!sharedRecord()||!!plans[periodKey()]);
const showSettings=()=>may('rules')||(canManageTemplate()&&libraryOnly());
const previewNotice='هذه معاينة فقط. لن تحفظ التغييرات.';
const sourceRecords=()=>cloud.preset?{}:cloud.records||{};
const complete=()=>annual?annualState().ready:!!current()&&!calculate(current()).missing;

const sharedRecord=(key=periodKey())=>canRead()?shown[key]:null;
const protectedYear=()=>!annual&&['submitted','closed'].includes(sharedRecord(m.slice(0,4))?.status);
const closedMonths=()=>months.reduce((s,_,i)=>s+(sharedRecord(year+'-'+String(i+1).padStart(2,'0'))?.status==='closed'?1:0),0);
function may(op){
 
 if(!canRead()||protectedYear())return false;
 const phase=sharedRecord()?.status;
 if(configures()){
  if(op==='rules')return !libraryOnly()&&(!phase||phase==='draft');
  if(op==='return')return phase==='submitted';
  if(op==='close')return phase==='submitted'&&complete();
  if(op==='reopen')return phase==='closed';
 }
 if(enters()&&phase==='draft'){
  if(op==='results')return !annual||sharedRecord().body.items.some(isManual);
  if(op==='submit')return complete();
 }
 return false;
}
function defaultTemplate(){
 if(personal)return personalTemplate(annual);
 return annual?BahriYear.defaults():suggestedGoals();
}
function previousKey(){
 const key=periodKey();
 return Object.keys(shown).filter(k=>k.length===key.length&&k<key).sort().pop();
}
function personalTemplate(isYear){
 const titles=isYear?['جودة العمل خلال السنة','تحقيق أهداف التطوير','إنجاز المبادرات']:['جودة العمل','إنجاز المهام','الالتزام بالمواعيد'];
 return {cap:0,items:titles.map((name,i)=>({
   id:(isYear?'annual':'added')+(6101+i),name,unit:'pct',dir:'min',weight:[40,30,30][i],
   target:95,partial:85,value:null,note:'',decision:false,hint:''
 }))};
}
const stages={draft:'مسودة',submitted:'بانتظار الاعتماد',closed:'معتمد ومقفل'};
const actions={submit:'رفع للاعتماد',return:'إعادة للتصحيح',close:'اعتماد وإقفال',reopen:'إعادة فتح'};
const actionNote={
 submit:'ترفع النتائج للمراجعة. يتوقف التعديل حتى تعاد إليك.',
 return:'ستعود الفترة إلى المسودات ليتمكن '+author+' من تصحيح النتائج ورفعها مرة أخرى.',
 close:'سيتم اعتماد النتائج والحافز وإيقاف التعديل حتى تعيد فتح الفترة.',
 reopen:'ستعود الفترة إلى المسودات، ويلزم رفع النتائج واعتمادها من جديد.'
};
function brief(){
 const row=sharedRecord(),phase=row?.status;
 const tools=[];
 let note='';
 if(page==='settings')note=cloud.preview?previewNotice:row?'يمكنك تعديل الأهداف حتى رفع النتائج للاعتماد.':'ابدأ من الصفر أو اختر النموذج الاسترشادي. تظهر الأهداف للفريق بعد حفظ المؤشرات.';
 else if(!row)note=configures()?'حدد الأهداف والأوزان وسقف الحافز لبدء هذه الفترة.':'بانتظار إعداد المؤشرات.';
 else if(protectedYear())note='للتعديل على الشهر يجب إعادة السنة إلى المسودة أولا.';
 else if(phase==='draft'){
  const count=annual?closedMonths():null;
  const missing=annual?annualState().result.missing:calculate(current()).missing;
  if(annual&&count<12)note='تم اعتماد '+count+' من 12 شهرا. يتاح رفع السنة بعد اعتماد الأشهر كلها.';
  else if(missing)note='نتائج ناقصة في '+missing+' من المؤشرات.';
  else note=enters()?'اكتملت النتائج. ارفعها للاعتماد.':'اكتملت النتائج بانتظار رفعها من '+author+'.';
 }else if(phase==='submitted'){
  if(!complete())note=annual?'يتطلب الاعتماد إقفال 12 شهرا واكتمال نتائج السنة.':'أعد النتائج لاستكمال المؤشرات الناقصة.';
  else note=configures()?'راجع النتائج والحافز ثم اعتمدها أو أعدها للتصحيح.':'تم رفع النتائج للمراجعة.';
 }
 else if(phase==='closed')note='تم اعتماد النتائج والحافز.';
 if(page!=='settings'&&row){
  for(const op of Object.keys(actions)){
   if(may(op))tools.push(`<button type="button" data-flow="${op}" class="${['submit','close'].includes(op)?'primary':''}">${actions[op]}</button>`);
  }
 }
 if(page!=='settings'&&!row&&may('rules'))tools.push(`<a class="btn primary" href="${annual?'#annual-settings':'#settings'}">${icon('tune')} إعداد المؤشرات</a>`);
 if(row)tools.push(`<button type="button" class="link" data-flow="history">${icon('empty')} سجل التعديلات</button>`);
 return `<section class="panel flow-strip">
 <div class="flow-copy"><b class="flow-${phase||'empty'}">${stages[phase]||'لم تحدد الأهداف'}</b><span>${note}</span></div>
 ${tools.length?'<div class="flow-buttons">'+tools.join('')+'</div>':''}</section>`;
}
function emptyMonth(){
 return `<section class="panel flow-empty"><span class="mark">${icon('calendar')}</span>
 <h2>لا توجد نتائج لشهر ${monthName(m)}</h2><p>اختر شهرا آخر للاطلاع على الفترات المسجلة.</p>
 <button type="button" data-flow="calendar">${icon('calendar')} اختيار الشهر</button></section>`
}
function flowAction(op){
 if(saving||lifetime.signal.aborted)return;
 if(op==='team')return cloud.openTeam();
 if(!canRead())return;
 if(op==='calendar')return periods();
 if(op==='history'&&sharedRecord()){
  return cloud.openHistory(periodKey());
 }
 if(!Object.hasOwn(actions,op)||!may(op)||page==='settings')return;
 const total=annual?annualState().result.earned:calculate(current()).earned;
 openModal(actions[op]+' · '+(annual?year:monthName(m)),
   `<p>${actionNote[op]}</p><div class="hrow metricLine separate"><span>الحافز المحتسب</span><b>${amount(total)}</b></div>`,
   buttons(actions[op]),()=>writeCloud(op,{}));
}
function resultBody(values){
 return {items:values.items.filter(r=>!annual||isManual(r)).map(r=>({id:r.id,value:r.value,note:r.note||'',decision:!!r.decision}))};
}
function rulesBody(values){
 return {cap:values.cap,items:values.items.map(({id,name,unit,target,partial,dir,weight,hint})=>
   ({id,name,unit,target,partial,dir,weight,hint:hint||''}))};
}
async function writeCloud(op,body){
 if(saving||!may(op)||lifetime.signal.aborted)return;
 const period=periodKey(),version=sharedRecord()?.version||0;
 const button=dlg.open?dlg.querySelector('[data-ok]'):$('#rules button[type="submit"]');
 const label=button?.textContent;
 const root=dlg.open?dlg:screen;
 const error=root.querySelector('.flow-error');
 if(error)error.remove();
 const fail=message=>{
  const target=dlg.open?dlg.querySelector('.dlgFoot'):$('#rules .summary');
  if(target)target.insertAdjacentHTML('afterbegin',`<p role="alert" class="flow-error">${esc(message)}</p>`);
  else toast(message);
 };
 if(cloud.preview||cloud.preset)return fail(previewNotice);
 if(annual&&['submit','close'].includes(op)&&months.some((_,i)=>{
  const key=year+'-'+String(i+1).padStart(2,'0');
  return cloud.records[key]?.version!==shown[key]?.version||cloud.records[key]?.status!=='closed';
 }))return fail('تغيرت نتائج شهر أثناء المراجعة. أغلق النافذة وراجع النتائج مجددا.');
 saving=true;
 const fields=Array.from(root.querySelectorAll('button:not(:disabled),input:not(:disabled),textarea:not(:disabled),select:not(:disabled)'));
 fields.forEach(el=>el.disabled=true);
 if(button)button.textContent='جار الحفظ…';
 let message='';
 try{
  await cloud.save(period,op,version,body);
 }catch(e){message=e?.message||'تعذر الحفظ. تحقق من الاتصال ثم حاول من جديد.'}
 finally{
  saving=false;
  fields.forEach(el=>el.disabled=false);
  if(button)button.textContent=label;
 }
 if(lifetime.signal.aborted)return;
 if(message)return fail(message);
 if(dlg.open)dlg.close();
 filter='all';
 if(op==='rules')location.hash=annual?'annual-bonus':'home';
 render();toast(({rules:'تم حفظ المؤشرات',results:'تم حفظ النتائج',submit:'رفعت النتائج للاعتماد',return:'أعيدت النتائج للتصحيح',close:'تم اعتماد النتائج والحافز',reopen:'أعيد فتح الفترة'})[op]);
}
function setupCloud(){
 const admin=cloud.role==='admin';
 $('#info').innerHTML=icon('labor')+(admin?' الإدارة':' حسابي');
 $('#info').title=admin?'العودة للإدارة':'الحساب والصلاحيات';
 $('#info').onclick=()=>{
  if(saving)return;
  if(cloud.preview)return openModal('حسابي',`<b>${esc(cloud.name||roleLabel())}</b><p>${roleLabel()}</p><bdi dir="ltr">${esc(cloud.preset?'':cloud.email)}</bdi>`);
  cloud.openTeam();
 };
 if(cloud.preview){
  $('#dashboard header').insertAdjacentHTML('beforebegin',`<section class="flow-preview"><div class="wrap">
   <div><b>معاينة ${roleLabel()}${!cloud.preset&&cloud.name&&cloud.name!==roleLabel()?' · '+esc(cloud.name):''}</b><small>${cloud.preset?'معاينة الصلاحيات دون بيانات':'لن تحفظ التغييرات أثناء المعاينة'}</small></div>
   <button type="button" data-flow="team">${icon('right')} العودة للإدارة</button>
  </div></section>`);
 }
 dlg.addEventListener('cancel',e=>{if(saving)e.preventDefault()});
 dlg.addEventListener('close',()=>{
  if(lifetime.signal.aborted||globalThis.BahriBusy())return;
  if(Object.keys(plans).length!==Object.keys(cloud.plans||{}).length||Object.keys(plans).some(k=>plans[k].version!==cloud.plans?.[k]?.version)||Object.keys(shown).length!==Object.keys(sourceRecords()).length||
   Object.keys(shown).some(k=>shown[k]?.version!==sourceRecords()[k]?.version))render();
 });
 globalThis.BahriBusy=()=>Boolean(saving||dlg.open||page==='settings'||planner?.busy());
 globalThis.BahriRefresh=()=>{
  if(!canRead()){if(dlg.open)dlg.close();edit=null;shown={}}
  else if(globalThis.BahriBusy())return false;
  render();return true;
 };
}
// Reject malformed records rather than trusting document fields in rendered markup.
function validRecord([key,row]){
 const body=row?.body;
 return /^20\d{2}(-(0[1-9]|1[0-2]))?$/.test(key)&&Object.hasOwn(stages,row?.status)&&
  Number.isSafeInteger(row.version)&&row.version>0&&Number.isFinite(body?.cap)&&body.cap>=0&&
  Array.isArray(body.items)&&body.items.length>0&&body.items.length<=50&&
  body.items.every(item=>typeof item?.id==='string'&&typeof item.name==='string'&&
   Number.isFinite(item.weight)&&item.weight>0&&Number.isFinite(item.target)&&
   (item.value==null||Number.isFinite(item.value))&&(item.partial==null||Number.isFinite(item.partial))&&
   ['min','max'].includes(item.dir)&&
   (personal?['pct','count','money']:['sales','pct','count','money','ratio']).includes(item.unit))&&
  new Set(body.items.map(item=>item.id)).size===body.items.length&&
  body.items.reduce((sum,item)=>sum+Math.round(item.weight*100),0)===10000;
}
function renderAccess(){
 const readable=canRead()&&Object.entries(shown).every(validRecord);
 for(const s of ['#dashboard nav','#dashboard .actions','#print']){
  const part=$(s);if(part)part.style.display=readable?'':'none';
 }
 if(!readable){
  page='home';shown={};$('#title').textContent='تعذر فتح اللوحة';$('#subtitle').textContent='مطاعم بحري';
  $('#entry').style.display='none';$('#saved').textContent='';
  screen.innerHTML=`<section class="panel flow-empty"><span class="mark">${icon('labor')}</span>
  <h2>${canRead()?'تحتاج البيانات إلى مراجعة':'لا تملك صلاحية الوصول'}</h2>
  <button type="button" class="primary" data-flow="team">${cloud.role==='admin'||cloud.preview?'العودة للإدارة':'الحساب والصلاحيات'}</button></section>`;
  return false;
 }
 return true;
}

function annualRules(){return sharedRecord(year)?.body||{cap:null,items:[]}}
function annualSummary(y=year){return BahriYear.summarize(y,get,{personal})}
function years(base=Math.min(2088,Math.max(2000,+year-4))){
 if(!canRead()||saving)return;
 const opts=Array.from({length:12},(_,i)=>{
  const y=String(base+i),k=annualSummary(y).count;
  return `<button type="button" data-year="${y}" class="${y===year?'primary':''}">${y}<small>${k?k+' من 12':planLabel(y)||'لا توجد نتائج'}</small></button>`;
 }).join('');
 openModal('اختر السنة',`<div class="hrow"><button class="icon" id="prev" aria-label="سنوات سابقة" ${base===2000?'disabled':''}>${icon('right')}</button><b class="n">${base} – ${base+11}</b><button class="icon" id="next" aria-label="سنوات لاحقة" ${base===2088?'disabled':''}>${icon('left')}</button></div><div class="monthGrid">${opts}</div>`);
 $('#prev').onclick=()=>years(Math.max(2000,base-12));$('#next').onclick=()=>years(Math.min(2088,base+12));
 dlg.querySelectorAll('[data-year]').forEach(btn=>btn.onclick=()=>{year=btn.dataset.year;dlg.close();render()});
}
function annualState(){
 const summary=annualSummary(), rules=annualRules(), result=calculate(BahriYear.hydrate(rules,summary));
 const ready=summary.count===12&&result.missing===0&&!!sharedRecord(year)&&closedMonths()===12;
 return {summary,rules,result,ready};
}
function yearTiles(s){
 const list=personal||(s.count>0&&s.sales==null&&s.profit==null)?[
  ['calendar','الأشهر المكتملة',n(s.count)],['full','الأشهر المعتمدة',n(closedMonths())],
  ['plan','المؤشرات المقاسة',n(s.rows.length)],['quality','متوسط التقييم الشهري',n(s.average,'%')]
 ]:[['sales','صافي المبيعات',amount(s.sales)],['profit','صافي الربح',amount(s.profit)],['fees','هامش الربح',n(s.margin,'%')],['quality','متوسط التقييم الشهري',n(s.average,'%')]];
 return list.map(([key,title,value])=>`<div class="panel fig"><div class="label">${title}<span class="mark">${icon(key)}</span></div><div class="money"><b>${value}</b></div></div>`).join('');
}
function yearCalendar(s){
 return `<section class="panel year-calendar"><div class="hrow"><h2>نتائج الأشهر</h2><span class="badge">${s.count} من 12</span></div>
 <p class="small">اختر شهرا لمراجعة نتائجه أو استكمالها.</p>
 <div class="year-months">${s.months.map((v,i)=>`<button data-open-month="${v.key}" class="mon-${v.state}"><span>${months[i]}</span>${v.state==='complete'?'<b>'+n(v.score,'%')+'</b><small>'+amount(v.earned)+'</small>':'<small>'+(v.state==='partial'?'غير مكتمل':'لم يدخل')+'</small>'}</button>`).join('')}</div>
 </section>`;
}
function yearIntro(a,focus){
 const {summary:s,result:r,rules,ready}=a;
 const month=`<div class="year-slab ${focus?'':'sea'}"><div class="hrow"><span>${icon('wallet')} مجموع الحوافز الشهرية</span><span class="year-pill">${s.count} من 12</span></div>
 <strong>${amount(s.paid)}</strong><div class="year-line">${s.count?'من '+amount(s.cap)+' للأشهر المكتملة':'بانتظار نتائج أول شهر'}</div>
 <div class="yr-progress" aria-hidden="true">${s.months.map(v=>'<i class="mon-'+v.state+'"></i>').join('')}</div>
 ${focus?'<a class="yr-jump" href="#annual">عرض ملخص السنة '+icon('left')+'</a>':''}</div>`;
 const configured=!!sharedRecord(year);
 const setup=may('rules')?`<a class="yr-jump" href="#annual-settings">ضبط أهداف السنة وأوزانها ${icon('left')}</a>`:'';
 const bonus=`<div class="year-slab ${focus?'sea':''}"><div class="hrow"><span>${icon('plan')} الحافز السنوي المستقل</span><span class="year-pill">${ready?n(r.score,'%'):configured?'قيد المتابعة':'غير محدد'}</span></div>
 <strong class="${ready?'':'awaiting'}">${!configured?'لم تحدد أهداف السنة':ready?amount(r.earned):s.count<12?'بانتظار اكتمال السنة':closedMonths()<12?'بانتظار إقفال الأشهر':'بانتظار نتائج المؤشرات'}</strong>
 <div class="year-line">${configured?'سقف الحافز السنوي '+amount(rules.cap):'أهداف السنة وأوزانها مستقلة عن الأشهر.'}</div>
 ${focus||!configured?setup:`<a class="yr-jump" href="#annual-bonus">عرض التقييم السنوي ${icon('left')}</a>`}</div>`;
 return `<section class="yr-top">${focus?bonus+month:month+bonus}</section>`
}
function yearHome(a){
 const s=a.summary;
 const summaries=s.rows.map(v=>`<tr><td><b>${esc(v.name)}</b>${v.avgOnly?'<span class="small"> · متوسط</span>':''}</td><td data-l="الفعلي">${display(v,v.actual)}</td><td data-l="الأشهر المحققة">${n(v.hits)} من ${n(v.count)}</td></tr>`).join('');
 return `${yearIntro(a,false)}<p class="year-caption">${s.count===12?'اكتملت بيانات الأشهر كلها.':'الملخص يشمل الأشهر المكتملة فقط. الأشهر الناقصة لا تحسب صفرا.'} الحافز السنوي منفصل عن مجموع الحوافز الشهرية.</p>
 <div class="year-tiles">${yearTiles(s)}</div>
 <div class="year-lower"><section class="panel"><div class="tableHead"><h2>أداء المؤشرات خلال السنة</h2></div>
 ${summaries?`<table class="year-summary"><thead><tr><th>المؤشر</th><th>النتيجة</th><th>أشهر تحقق الهدف</th></tr></thead><tbody>${summaries}</tbody></table>
 <p class="year-note">${personal?'نعرض متوسط النسب ومجموع الأعداد والمبالغ للأشهر المكتملة.':'نحسب نسب الربح والتكاليف من مجموع المبيعات للفترة نفسها. ونحسب متوسط النسب التشغيلية من الأشهر التي سجلت فيها.'}</p>`:'<p class="blank">أكمل بيانات شهر لعرض النتائج هنا.</p>'}
 </section>${yearCalendar(s)}</div>`
}
function isManual(r){return r.id.startsWith('annual')}
function sourceName(r){return isManual(r)?'إدخال سنوي':r.unit==='ratio'?'نسبة من مجموع المبيعات':r.unit==='pct'?'متوسط الأشهر':'مجموع الأشهر'}
function annualBonus(a){
 const {summary:s,result:r,ready}=a;
 if(!sharedRecord(year))return yearIntro(a,true);
 const pending=closedMonths()<12?'يعتمد حساب الحافز السنوي على إقفال الأشهر كلها واكتمال نتائج مؤشرات السنة.':s.count<12?'تظهر النتائج المتاحة حتى الآن. يحسب الحافز السنوي بعد اكتمال 12 شهرا وجميع المؤشرات السنوية.':'أكمل المؤشرات الناقصة لاحتساب الحافز السنوي.';
 const entries=r.rows.map(row=>`<tr class="tap" data-year-item="${esc(row.id)}">
  <td><button class="rowbtn"><b>${esc(row.name)}</b></button><small class="source">${sourceName(row)}</small></td>
  <td data-l="هدف السنة"><bdi dir="ltr">${row.dir==='min'?'≥':'≤'} ${display(row,row.target)}</bdi></td>
  <td data-l="الفعلي"><b>${display(row,row.actual)}</b></td><td data-l="الوزن">${n(row.weight,'%')}</td>
  <td data-l="الحصة">${amount(row.possible)}</td><td data-l="المحتسب">${ready?amount(row.earned):'—'}</td>
  <td class="state">${ready?tag(row):row.actual==null?'<span class="tag empty">ناقص</span>':'<span class="small">قيد المتابعة</span>'}</td></tr>`).join('');
 return `${yearIntro(a,true)}
 <p class="year-caption">${ready?'تعتمد النتيجة على أهداف السنة وأوزانها فقط. لا يضاف مجموع الحوافز الشهرية إلى هذا المبلغ.':pending}</p>
 <section class="panel"><div class="tableHead"><h2>مؤشرات التقييم السنوي</h2>${may('rules')?`<a href="#annual-settings" class="link">${icon('tune')} إعدادات السنة</a>`:''}</div>
 <table class="annual-details"><thead><tr><th>المؤشر</th><th>هدف السنة</th><th>الفعلي حتى الآن</th><th>الوزن</th><th>الحصة الكاملة</th><th>المحتسب</th><th>الحالة</th></tr></thead><tbody>${entries}</tbody></table>
 <p class="year-note">اضغط على المؤشر لمعرفة مصدر النتيجة وحدود الاستحقاق. حصة المؤشر تساوي وزنه من سقف الحافز السنوي.</p></section>`
}
function yearDetail(id){
 const {result,summary,ready}=annualState(),r=result.rows.find(q=>q.id===id);if(!r)return;
 const coverage=summary.rows.find(q=>q.id===id)?.count||0;
 const pairs=[['مصدر النتيجة',sourceName(r)],['الفعلي حتى الآن',display(r,r.actual)],['الهدف السنوي',condition(r,r.target)],['حد نصف الحصة',r.partial==null?'غير مفعل':condition(r,r.partial)],['الوزن السنوي',n(r.weight,'%')],['الحصة الكاملة',amount(r.possible)],['الحافز المحتسب',ready?amount(r.earned):'قيد المتابعة']];
 const writable=isManual(r)&&may('results');
 if(isManual(r))pairs.push(['ملاحظة '+author,esc(r.note)||'—'],['يحتاج قرار '+reviewer,r.decision?'نعم':'لا']);
 openModal(esc(r.name),`<p class="tip">${isManual(r)?'تسجل نتيجة هذا المؤشر مرة في السنة.':'تتوفر بيانات هذا المؤشر في '+coverage+' من '+summary.count+' من الأشهر المكتملة. لتصحيح القيم افتح الشهر المعني.'}</p>${pairs.map(([k,v])=>`<div class="hrow metricLine"><span class="sub">${k}</span><b>${v}</b></div>`).join('')}`, writable?'<button id="manualEntry" class="primary">إدخال النتائج السنوية</button>':'<a class="btn primary" href="#annual">استعراض الأشهر</a>');
 if(writable)$('#manualEntry').onclick=annualEntry;
}
function annualEntry(){
 if(!annual||saving||!may('results'))return;
 const rules=structuredClone(annualRules()),items=rules.items.filter(isManual);
 const note='تنتقل نتائج المؤشرات المرتبطة بالأشهر تلقائيا. يمكنك إضافة مؤشرات تقاس مرة في السنة من إعدادات السنة.';
 if(!items.length){
   openModal('نتائج سنة '+year,`<p>${note}</p>`,'<a class="btn" href="#annual" id="toMonths">استعراض الأشهر</a><a class="btn primary" href="#annual-settings">إضافة مؤشر سنوي</a>');
   $('#toMonths').onclick=()=>dlg.close();return;
 }
 openModal('نتائج سنة '+year,`<p class="tip">أدخل نتائج المؤشرات السنوية المستقلة فقط. أدخل المبالغ دون الضريبة.</p>
 <form class="fields" id="manualYear">${items.map((r,i)=>`<label class="field"><span>${esc(r.name)}<small>${r.unit==='pct'?'%':r.unit==='count'?'عدد':r.unit==='ratio'?'مبلغ':' '}</small></span>${inputNum(r.value,`name="a${i}" data-min="0" data-max="${r.unit==='pct'?100:999999999999}"`,false,!['pct','count'].includes(r.unit))}</label><label class="field wide">ملاحظة ${author}<textarea name="note${i}" maxlength="550" rows="2">${esc(r.note)}</textarea></label><label class="check wide"><input name="decision${i}" type="checkbox" ${r.decision?'checked':''}>يحتاج قرار ${reviewer}</label>`).join('')}</form>`,buttons('حفظ نتائج السنة'),()=>{
   const form=$('#manualYear');items.forEach((r,i)=>r.value=numericValue(form.elements['a'+i]));if(!form.reportValidity())return;
   items.forEach((r,i)=>{r.note=form.elements['note'+i].value.trim();r.decision=form.elements['decision'+i].checked});
   return writeCloud('results',resultBody(rules));
 });
 const form=$('#manualYear');form.onsubmit=e=>e.preventDefault();form.oninput=e=>{if(e.target.classList.contains('numeric')){editNumber(e);numericValue(e.target)}}
}

function get(k){return sharedRecord(k)?.body}
function current(){return get(m)}
function toast(t){clearTimeout(timer);$('#toast').textContent=t;$('#toast').classList.add('show');timer=setTimeout(()=>$('#toast').classList.remove('show'),3300)}
function go(k){m=k;year=m.slice(0,4);filter='all';dlg.close();render()}
function openModal(title,html,foot='',ok=null){
  dlg.innerHTML=`<div class="hrow dlgHead"><h2 id="modalTitle">${title}</h2><button class="icon" data-close aria-label="إغلاق">${icon('close')}</button></div><div class="dlgBody">${html}</div>${foot?'<div class="flex dlgFoot">'+foot+'</div>':''}`;
  if(!dlg.open)dlg.showModal();
  dlg.querySelectorAll('[data-close]').forEach(el=>el.onclick=()=>dlg.close());
  if(ok)dlg.querySelector('[data-ok]').onclick=ok;
}
const buttons=label=>`<button data-close>إلغاء</button><button class="primary" data-ok>${label}</button>`;
function periods(y=+m.slice(0,4)){
 if(!canRead()||saving)return;
  const opts=months.map((name,i)=>{let key=y+'-'+String(i+1).padStart(2,'0'),v=get(key);return `<button data-month="${key}" class="${key===m?'primary':''}">${name}<small>${v?stages[sharedRecord(key).status]:planLabel(key)||'شهر جديد'}</small></button>`}).join('');
  openModal('اختر الشهر',`<div class="hrow"><button class="icon" id="prev" aria-label="السنة السابقة" ${y<=2000?'disabled':''}>${icon('right')}</button><b class="n">${y}</b><button class="icon" id="next" aria-label="السنة التالية" ${y>=2099?'disabled':''}>${icon('left')}</button></div><div class="monthGrid">${opts}</div><p class="small separate">اختر الشهر المطلوب لعرض خطته ونتائجه.</p>`);
  $('#prev').onclick=()=>periods(y-1);$('#next').onclick=()=>periods(y+1)
}
$('#period').onclick=()=>annual?years():periods();
$('#print').onclick=()=>{if(page==='settings'){location.hash=annual?'annual':'home';setTimeout(()=>window.print(),180)}else window.print()};
function incentiveLabel(){
 return sharedRecord()?.status!=='closed'?'الحافز التقديري':'الحافز المستحق';
}
function hero(c){
 const s=c.score, t=c.rows.length, waves=Array.from({length:22},(_,i)=>`<path d="M-20 ${36+i*5} C105 ${33+i*6} 103 ${265-i*4} 265 ${223-i} S515 ${104+i*6} 780 ${240+i*4}"/>`).join('');
 return `<section class="hero panel">
  <svg class="waves" aria-hidden="true" viewBox="0 0 760 230" preserveAspectRatio="none"><defs><linearGradient id="tide"><stop stop-color="#73fcf2" stop-opacity=".34"/><stop offset=".55" stop-color="#7debf4" stop-opacity=".07"/><stop offset="1" stop-color="#b7eeff" stop-opacity=".04"/></linearGradient></defs><g fill="none" stroke="url(#tide)" stroke-width="1">${waves}</g></svg>
  <div class="dial"><svg viewBox="0 0 160 160" aria-hidden="true"><circle cx="80" cy="80" r="72" fill="none" stroke="#ffffff2b" stroke-width="11"/><circle cx="80" cy="80" r="72" pathLength="100" fill="none" stroke="#43ded1" stroke-width="11" stroke-linecap="round" stroke-dasharray="${s||0} 100"/></svg><strong>${n(s,'%')}</strong><span>${s===null?'بانتظار النتائج':'تقييم الأداء'}</span></div>
  <div class="hero-copy"><span>${incentiveLabel()}</span><div class="flex bigrow"><div class="money"><b class="big">${amount(c.earned)}</b></div><span class="outof">من ${amount(current().cap)}</span></div>
  <div class="flex stats"><span>${icon('full')}${n(c.full)} من ${n(t)} محققة</span><span>${c.missing?'ينقصك '+n(c.missing)+' من المؤشرات':amount(c.lost)+' غير مكتسبة'}</span></div></div></section>`
}
function watch(c){
 const list=c.rows.filter(r=>r.decision||r.status!=='full').sort((a,b)=>Number(b.decision)-Number(a.decision)||(b.lost||0)-(a.lost||0));
 return `<section class="watch panel"><div class="hrow"><h2>يحتاج متابعة</h2><span class="badge">${list.length}</span></div>${list.slice(0,2).map(r=>`<button class="issue" data-id="${esc(r.id)}"><span class="mark ${r.status}">${icon(r.id)}</span><div><b>${esc(r.name)}</b>${r.decision?' <span class="note">· قرار '+reviewer+'</span>':''}<em>${r.status==='empty'?'بانتظار إدخال البيانات':'الفعلي '+display(r,r.actual)+' · الهدف '+display(r,r.target)}</em></div>${icon('left')}</button>`).join('')||'<div class="blank good">'+icon('full')+' تحققت جميع الأهداف</div>'}${list.length>2?`<button class="link" id="watchAll">جميع مواضيع المتابعة (${list.length})</button>`:''}</section>`
}
function chart(){
 const series=Array.from({length:6},(_,i)=>{let d=new Date(+m.slice(0,4),+m.slice(5)-6+i,1),key=d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0'),v=get(key);return {key,label:months[d.getMonth()],score:v?calculate(v).score:null}});
 let coords=series.map((d,i)=>[25+i*54,133-(d.score||0)*1.06]),lines='',points='',fill='';
 series.forEach((d,i)=>{if(d.score==null)return;let [x,y]=coords[i];if(i&&series[i-1].score!=null){let [a,b]=coords[i-1],q=`M${a} ${b} C${a+24} ${b} ${x-24} ${y} ${x} ${y}`;lines+=q;fill+=q+` V133 H${a}Z`}
 points+=`<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#119fa8" stroke-width="2.4"/><text x="${x}" y="${y-12}" text-anchor="middle" font-family="Arial" font-size="13" font-weight="bold" fill="#134474">${fmt(d.score)}%</text>`});
 return `<section class="chart panel"><div class="hrow"><h2>تطور التقييم</h2><span class="small">آخر 6 أشهر</span></div><svg role="img" direction="ltr" aria-label="${series.map(d=>d.label+' '+fmt(d.score)).join('، ')}" class="plot" viewBox="0 0 320 142"><defs><linearGradient id="water" x2="0" y2="1"><stop stop-color="#14bdbf" stop-opacity=".24"/><stop offset="1" stop-color="#14bdbf" stop-opacity=".015"/></linearGradient></defs>${[27,80,133].map(y=>`<path d="M8 ${y}h304" stroke="#e0ebf0" stroke-dasharray="4 4"/>`).join('')}<path d="${fill}" fill="url(#water)"/><path d="${lines}" stroke="#119fa8" stroke-width="3" fill="none"/>${points}</svg><div class="ticks">${series.map(d=>`<button data-month="${d.key}" class="${d.key===m?'current':''}" title="${monthName(d.key)}" ${!get(d.key)?'disabled':''}>${d.label}</button>`).join('')}</div></section>`;
}
function moneyPane(c){
 const getVal=id=>c.rows.find(r=>r.id===id)?.value;
 const info=personal||!c.rows.some(r=>['sales','profit'].includes(r.id))?[['full','أهداف محققة',n(c.full)],['empty','نتائج ناقصة',n(c.missing)]]:
  [['sales','صافي المبيعات',amount(getVal('sales'))],['profit','صافي الربح',amount(getVal('profit'))]];
 info.push(['wallet','الحافز غير المكتسب',amount(c.lost)],['reports','قرارات مطلوبة',n(c.rows.filter(r=>r.decision).length)]);
 return `<section class="fin">${info.map(([key,title,value])=>`<div class="panel fig"><div class="label">${title}<span class="mark">${icon(key)}</span></div><div class="money"><b>${value}</b></div></div>`).join('')}</section>`
}

function table(c,bonus=false){
 const rows=c.rows.filter(r=>bonus||filter==='all'||r.status!=='full'||r.decision);
 return `<section class="panel" id="results">
 <div class="hrow tableHead"><h2>${bonus?'توزيع الحافز':'مؤشرات الأداء'}</h2>${bonus?'':`<div class="switch"><button data-filter="all" class="${filter==='all'?'on':''}">الكل (${c.rows.length})</button><button data-filter="watch" class="${filter==='watch'?'on':''}">للمتابعة</button></div>`}</div>
 <table class="${bonus?'bonusTable':''}"><thead><tr><th>المؤشر</th>${bonus?'<th>الوزن</th><th>المتاح</th><th>المستحق</th><th>غير المكتسب</th>':'<th>الهدف</th><th>الفعلي</th><th>الحافز</th>'}<th>الحالة</th></tr></thead><tbody>
 ${rows.map(r=>`<tr class="tap" data-id="${esc(r.id)}"><td><button class="rowbtn"><span class="flex item"><span class="mark">${icon(r.id)}</span><b>${esc(r.name)}</b></span></button>${r.decision?' <span class="small" style="color:var(--amber)">· قرار '+reviewer+'</span>':''}</td>
 ${bonus?`<td data-l="الوزن">${n(r.weight,'%')}</td><td data-l="المتاح">${amount(r.possible)}</td><td data-l="المستحق" class="good">${amount(r.earned)}</td><td data-l="غير المكتسب">${amount(r.lost)}</td>`:`<td data-l="الهدف"><bdi dir="ltr">${r.dir==='min'?'≥':'≤'} ${display(r,r.target)}</bdi></td><td data-l="الفعلي"><b>${display(r,r.actual)}</b></td><td data-l="الحافز">${amount(r.earned)}</td>`}
 <td class="state"><div class="line">${tag(r)}${icon('left')}</div></td></tr>`).join('')}</tbody></table>
 ${!rows.length?'<div class="blank good">لا توجد مؤشرات تحتاج متابعة</div>':''}
 <div class="hrow footline"><span class="small">اضغط على المؤشر لعرض تفاصيله.</span>${bonus?'<button data-print class="link">'+icon('print')+' طباعة الكشف</button>':'<a href="#bonus" class="link">عرض كشف الحافز</a>'}</div></section>`
}
function bonusView(c){
 return `<section class="panel overview">${[['تقييم الأداء',n(c.score,'%')],['الحد الأعلى',amount(current().cap)],[incentiveLabel(),amount(c.earned)],['غير المكتسب',amount(c.lost)]].map(([k,v],i)=>`<div class="${i===2?'green':''}"><span class="sub">${k}</span><strong>${v}</strong></div>`).join('')}</section>
 ${c.missing?'<p class="tip">لا يظهر الإجمالي حتى تكتمل نتائج الشهر.'+(may('results')?' اضغط على إدخال النتائج لاستكمال البيانات.':'')+'</p>':''}
 ${table(c,true)}
 <section class="panel details separate"><h3>كيف حسبنا الحافز؟</h3><p>لكل مؤشر حصة من الحافز حسب وزنه. عند تحقيق الهدف تحصل على كامل الحصة. عند بلوغ الحد الجزئي فقط تحصل على نصفها، وفيما دون ذلك لا يضاف حافز لهذا المؤشر. إذا تركت الحد الجزئي فارغا يشترط تحقيق الهدف كاملا.</p><p class="separate">تعتمد المقارنة على القيم قبل التقريب. تعرض النسب حتى منزلتين عشريتين${personal?'.':'، وتحسب التكاليف والربح كنسبة من صافي المبيعات دون الضريبة.'}</p></section>
 ${c.rows.some(r=>r.note||r.decision)?'<section class="panel details separate"><h3>المتابعة والقرارات</h3>'+c.rows.filter(r=>r.note||r.decision).map(r=>`<p class="separate"><b>${esc(r.name)} ${r.decision?'· قرار مطلوب من '+reviewer:''}</b><br>${esc(r.note||'لا توجد تفاصيل إضافية.')}</p>`).join('')+'</section>':''}`
}
function detail(id){
 if(annual||!current()||saving)return;
 const r=calculate(current()).rows.find(r=>r.id===id);if(!r)return;
 const pairs=[['النتيجة',tag(r)],['الفعلي',display(r,r.actual)+(r.unit==='ratio'?' من المبيعات':'')],['الهدف الكامل',condition(r,r.target)],['حد نصف الحافز',r.partial==null?'غير مفعل':condition(r,r.partial)],['الوزن',n(r.weight,'%')],['حصة المؤشر',amount(r.possible)],[incentiveLabel(),amount(r.earned)],['غير المكتسب',amount(r.lost)]];
 if(!may('results')){
  pairs.push(['يحتاج قرار '+reviewer,r.decision?'نعم':'لا']);
  const hint=r.hint?'<p class="tip">'+esc(r.hint)+'</p>':'';
  if(r.unit==='ratio')pairs.splice(2,0,['القيمة المدخلة',amount(r.value)]);
  openModal(esc(r.name),hint+pairs.map(([label,x])=>`<div class="hrow metricLine"><span class="sub">${label}</span><b>${x}</b></div>`).join('')+`<p class="flow-note"><b>ملاحظة ${author}</b> ${esc(r.note)||'لا توجد ملاحظة.'}</p>`);
  return;
 }
 openModal(esc(r.name),`<p class="tip">${esc(r.hint)}${r.unit==='ratio'?'<br>القيمة المدخلة '+amount(r.value)+'.':''}</p>${pairs.map(([label,x])=>`<div class="hrow metricLine"><span class="sub">${label}</span><b>${x}</b></div>`).join('')}
 <label class="field separate">ملاحظة ${author} وخطوة المعالجة<textarea id="note" maxlength="550" rows="3" placeholder="ما السبب؟ ما الإجراء ومتى تتم المراجعة؟">${esc(r.note)}</textarea></label>
 <label class="check"><input id="decision" type="checkbox" ${r.decision?'checked':''}>يحتاج قرار ${reviewer}</label>`,buttons('حفظ المتابعة'),()=>{
 const copy=structuredClone(current()),item=copy.items.find(i=>i.id===id);
 item.note=$('#note').value.trim();item.decision=$('#decision').checked;return writeCloud('results',resultBody(copy))})
}
// Native number inputs may redraw Latin values using the browser's local digits.
function inputNum(v,attr='',signed=false,money=false){
 const field=`<input class="numeric" type="text" inputmode="${signed?'text':'decimal'}" lang="en" dir="ltr" autocomplete="off" spellcheck="false" value="${esc(groupedNumber(v))}" ${attr}>`;
 return money?`<span class="money-input">${field}${sar}</span>`:field;
}
function normalizedNumber(value){
 const s=value.trim().replace(/[\u061C\u200E\u200F]/g,'')
   .replace(/[٠-٩۰-۹]/g,ch=>String(ch.charCodeAt(0)&15)).replace(/٫/g,'.').replace(/−/g,'-');
 // Strip thousands separators only if the entire grouping is valid.
 return /^-?\d{1,3}(?:[,٬]\d{3})+(?:\.\d*)?$/.test(s)?s.replace(/[,٬]/g,''):s;
}
// Only the displayed text is grouped. Keep the fractional digits as typed.
function groupedNumber(value){
 if(value==null)return '';
 if(String(value).length>40)return String(value);
 return String(value).replace(/^(-?)(\d+)/,(_,sign,whole)=>sign+whole.replace(/\B(?=(\d{3})+(?!\d))/g,','));
}
function updateField(input,value){
 const shown=groupedNumber(value);
 if(input.value===shown)return;
 const pos=input.selectionStart;
 const start=input.value.slice(0,pos).replace(/[,٬\s\u061C\u200E\u200F]/g,'').length;
 input.value=shown;
 if(pos==null||document.activeElement!==input)return;
 let caret=0,consumed=0;
 while(caret<shown.length&&consumed<start){if(shown[caret++]!==',')consumed++}
 input.setSelectionRange(caret,caret);
}
// The previous grouping can be temporarily out of place after an insertion or deletion.
function editNumber(event){
 const field=event?.target;
 if(!field?.classList.contains('numeric'))return;
 const simpleEdit=event.inputType?.startsWith('delete')||
   (event.inputType==='insertText'&&event.data!=null&&!/[,٬]/.test(event.data));
 if(simpleEdit)updateField(field,normalizedNumber(field.value.replace(/[,٬]/g,'')));
}
document.addEventListener('beforeinput',event=>{
 const field=event.target;
 if(!field.classList.contains('numeric')||field.selectionStart!==field.selectionEnd)return;
 const pos=field.selectionStart;
 if(event.inputType==='deleteContentBackward'&&field.value[pos-1]===',')field.setSelectionRange(pos-2,pos);
 if(event.inputType==='deleteContentForward'&&field.value[pos]===',')field.setSelectionRange(pos,pos+2);
},listenerOptions);
function numericValue(input){
 const value=normalizedNumber(input.value);
 updateField(input,value);
 let error='';
 const number=value===''?null:Number(value);
 if(value===''){if(input.required)error='أدخل قيمة لهذا الحقل.'}
 else if(!/^-?(?:\d+(?:\.\d{0,2})?|\.\d{1,2})$/.test(value)||!Number.isFinite(number))error='أدخل رقما صحيحا أو عشريا بمنزلتين كحد أقصى.';
 else if(number<Number(input.dataset.min))error='الحد الأدنى '+groupedNumber(input.dataset.min)+'.';
 else if(number>Number(input.dataset.max))error='الحد الأعلى '+groupedNumber(input.dataset.max)+'.';
 input.setCustomValidity(error);
 return error?null:number;
}
function entry(){
 if(annual||saving||!may('results')||!current())return;
 const v=current();
 openModal('نتائج '+monthName(m),`<p class="tip">${personal?'أدخل نتيجة كل مؤشر حسب وحدة القياس.':'أدخل المبالغ بالريال دون الضريبة. تحسب اللوحة نسب الربح والتكلفة تلقائيا.'} اترك الحقل فارغا إذا لم يصلك الرقم.</p>
 <form id="values" class="fields">${v.items.map((r,i)=>`<label class="field"><span>${esc(r.id==='profit'?'صافي الربح':r.name)}${['pct','count'].includes(r.unit)?'<small>'+unit(r)+'</small>':''}</span>${inputNum(r.value,`name="v${i}" ${r.id==='profit'?'data-min="-999999999999"':'data-min="0"'} data-max="${r.unit==='pct'?100:999999999999}" placeholder="لم يدخل"`,r.id==='profit',!['pct','count'].includes(r.unit))}</label>`).join('')}</form>
 ${personal?'':'<p class="small separate">سجل الخسارة بالسالب في صافي الربح. لا تحسب النسب عند غياب المبيعات أو إذا كانت صفرا.</p>'}<div class="hrow summary separate" id="preview" aria-live="polite"></div>`,buttons('حفظ النتائج'),()=>{
 const form=$('#values');const copy=readValues();if(!form.reportValidity())return;return writeCloud('results',resultBody(copy));
 });
 function readValues(){let copy=structuredClone(v);copy.items.forEach((r,i)=>{r.value=numericValue($('#values').elements['v'+i])});return copy}
 function preview(){const c=calculate(readValues());$('#preview').innerHTML=c.missing?`<span>مؤشرات بانتظار البيانات</span><b>${c.missing}</b>`:`<span>تقييم الأداء <b>${n(c.score,'%')}</b></span><b>${amount(c.earned)}</b>`}
 $('#values').oninput=event=>{editNumber(event);preview()};$('#values').onsubmit=e=>e.preventDefault();preview()
}
$('#entry').onclick=()=>annual?annualEntry():entry();
const canManageTemplate=()=>!cloud.preview&&!cloud.preset&&configures()&&typeof cloud.loadTemplate==='function'&&typeof cloud.saveTemplate==='function';
const hasResults=()=>sharedRecord()?.body.items.some(r=>r.value!=null||r.note||r.decision);
function settings(initial=sharedRecord()?.body??{cap:null,items:[]}){
 edit=structuredClone(initial);
 const model=!!templateEditor,scope=annual?'السنوي':'الشهري';
 if(!model&&libraryOnly())return `<section class="panel pad" id="rules"><h2>النموذج الاسترشادي ${scope}</h2>
 <p class="bp-sub">عدّل النموذج أو احذفه دون تغيير أي خطة معتمدة. يمكن لرئيس مجلس الإدارة استخدامه عند إدخال المؤشرات مباشرة.</p>
 <div class="template-options"><button type="button" id="open-template">${icon('tune')} نموذج استرشادي</button>
 <a class="btn" href="${annual?'#annual':'#home'}">العودة للخطة</a></div></section>`;
 const earlier=!model&&!sharedRecord()?previousKey():null;
 const period=annual?year:monthName(m);
 const title=model?'النموذج الاسترشادي '+scope:'أهداف '+period;
 const sub=model?'حفظ النموذج أو حذفه لا يغير مؤشرات الفترات ولا نتائجها.':(annual?'هذه الأهداف مستقلة عن الأهداف الشهرية.':'تطبق التعديلات على هذا الشهر فقط.');
 const actions=model?
  `<button type="button" id="use-template" class="primary" ${hasResults()?'disabled':''}>استخدام ${annual?'لهذه السنة':'لهذا الشهر'}</button>
   <button type="button" id="delete-template" class="remove">${icon('trash')} حذف النموذج</button>
   <button type="button" class="link" id="back-to-period">العودة إلى ${period}</button>`:
  `${canManageTemplate()?'<button type="button" id="open-template">'+icon('tune')+' نموذج استرشادي</button>':''}
   ${earlier?'<button type="button" id="copy-goals">نسخ أهداف '+(annual?earlier:monthName(earlier))+'</button>':''}`;
 return `<form id="rules" class="panel settings${model?' template-mode':''}">
 <div class="hrow control"><div><h2>${title}</h2><p class="sub">${sub} اجعل مجموع الأوزان 100%.</p></div><label class="field">سقف الحافز ${scope}${inputNum(edit.cap,'id="cap" data-min="0" data-max="99999999" required',false,true)}</label></div>
 ${actions.trim()?'<div class="template-options">'+actions+'</div>':''}
 ${model?'<p class="template-note">'+(libraryOnly()?'يمكن استخدام النموذج من شاشة الخطة عند بدء فترة جديدة.':hasResults()?'هذه الفترة لها نتائج مسجلة. يمكنك تعديل النموذج واستخدامه لفترة جديدة.':'انسخ الأهداف والأوزان وسقف الحافز إلى '+period+'، ثم راجعها واضغط «حفظ المؤشرات».')+'</p>':''}
 <p class="tip separate">${annual?'تنتقل نتائج المؤشرات المرتبطة بالأشهر المكتملة تلقائيا. أضف مؤشرا سنويا لإدخال نتيجته يدويا. ':''}اضبط الهدف الكامل، ثم الحد الذي يمنح نصف حصة المؤشر. يمكن ترك حد النصف فارغا.${personal?'':' النسب المالية محسوبة من المبيعات.'}</p>
 <div id="configs"></div><button type="button" id="add" class="link separate">${icon('plus')} ${annual?'إضافة مؤشر سنوي':'إضافة مؤشر'}</button>
 <div class="summary hrow separate"><b id="weightSum"></b><div class="flex"><button type="button" id="cancel">${model?'العودة':'تراجع'}</button><button type="submit" class="primary">${model?'حفظ النموذج':'حفظ المؤشرات'}</button></div></div></form>`
}
function showConfig(values,editor=null){
 templateEditor=editor;
 screen.innerHTML=(editor?'':brief())+settings(values);
 activateConfig();
 $('#rules').scrollIntoView({block:'start'});
}
function copyGoals(source,original){
 if(hasResults()||libraryOnly())return;
 const apply=()=>{
  if(dlg.open)dlg.close();
  showConfig(blank(rulesBody(source)));
  toast('تم نسخ الأهداف. راجعها ثم اضغط «حفظ المؤشرات».');
 };
 if(!original.items.length&&original.cap==null)return apply();
 openModal('نسخ الأهداف','<p>ستستبدل الأهداف والأوزان وسقف الحافز في شاشة الإعدادات. لن يتغير شيء في اللوحة حتى تحفظ المؤشرات.</p>',buttons('نسخ الأهداف'),apply);
}
async function manageTemplate(form,action){
 if(saving||!form.isConnected||!canManageTemplate()||!showSettings()||lifetime.signal.aborted)return;
 const kind=annual?'annual':'monthly',loading=action==='open';
 const model=templateEditor;
 if(!loading&&model?.kind!==kind)return;
 saving=true;
 form.inert=true;
 form.setAttribute('aria-busy','true');
 const btn=form.querySelector(loading?'#open-template':action==='delete'?'#delete-template':'button[type=submit]');
 const content=btn.innerHTML;
 btn.textContent=loading?'جار الفتح…':'جار الحفظ…';
 form.querySelector('.flow-error')?.remove();
 try{
  const row=loading?await cloud.loadTemplate(kind):await cloud.saveTemplate(kind,model.version,action==='delete'?null:rulesBody(edit));
  if(!form.isConnected||lifetime.signal.aborted||!showSettings())return;
  if(loading){
   if(!Number.isSafeInteger(row.version)||row.version<0||(row.body&&(!validRecord([periodKey(),{...row,status:'draft'}])||
      !row.body.items.every(r=>/^[a-zA-Z][a-zA-Z0-9_-]{0,60}$/.test(r.id)&&r.name.trim()&&r.name.length<=100&&(!r.hint||typeof r.hint==='string')))))
     throw new Error('تعذر قراءة النموذج. راجع الإعدادات.');
   const open=()=>{
    if(!form.isConnected||lifetime.signal.aborted)return;
    if(dlg.open)dlg.close();
    showConfig(blank(row.body||defaultTemplate()),{version:row.version,kind,original:structuredClone(edit)});
   };
   if(row.version&&!row.body){
    openModal('النموذج محذوف','<p>يمكنك استعادة الأهداف المقترحة وتعديلها. اضغط «حفظ النموذج» للاحتفاظ بها.</p>',buttons('استعادة النموذج'),open);
   }else open();
  }else if(action==='delete'){
   showConfig(model.original);
   toast('حذف النموذج وبقيت الفترات المحفوظة كما هي.');
  }else{
   model.version=row.version;
   toast('تم حفظ النموذج الاسترشادي.');
  }
 }catch(e){
  if(form.isConnected&&!lifetime.signal.aborted){
   const target=loading||action==='delete'?form.querySelector('.template-options'):form.querySelector('.summary');
   target.insertAdjacentHTML('afterbegin','<p class="flow-error" role="alert">'+esc(e?.message||'تعذر الاتصال. حاول مجددا.')+'</p>');
  }
 }finally{
  saving=false;
  form.inert=false;
  form.removeAttribute('aria-busy');
  btn.innerHTML=content;
 }
}
function configs(){
 $('#configs').innerHTML=edit.items.map((r,i)=>`<div class="config">
 <div class="first">${(isManual(r)||(!annual&&r.id.startsWith('added')))?`<label class="field">اسم المؤشر<input required maxlength="42" data-key="name" value="${esc(r.name)}"></label>`:'<b>'+esc(r.name)+'</b>'}${annual?'<div class="caption">'+sourceName(r)+' · '+unit(r)+'</div>':pct(r)||r.unit==='count'?'<div class="caption">'+unit(r)+(r.unit==='ratio'?' من المبيعات':'')+'</div>':''}</div>
 <label class="field">نوع الهدف<select data-key="dir"><option value="min" ${r.dir==='min'?'selected':''}>حد أدنى</option><option value="max" ${r.dir==='max'?'selected':''}>حد أقصى</option></select></label>
 <label class="field">الهدف الكامل${inputNum(r.target,`required data-key="target" data-max="${r.unit==='pct'?100:999999999999}" data-min="0"`,false,!pct(r)&&r.unit!=='count')}</label>
 <label class="field">حد النصف${inputNum(r.partial,`data-key="partial" data-max="${r.unit==='pct'?100:999999999999}" data-min="0" placeholder="اختياري"`,false,!pct(r)&&r.unit!=='count')}</label>
 <label class="field">الوزن %${inputNum(r.weight,'required data-key="weight" data-min="0.01" data-max="100"')}</label>
 <button type="button" class="icon remove" aria-label="حذف ${esc(r.name)}" data-remove="${i}">${icon('trash')}</button></div>`).join('');
 syncConfig();
}
function syncConfig(){
 edit.cap=numericValue($('#cap'));
 document.querySelectorAll('.config').forEach((el,i)=>{
 const r=edit.items[i];el.querySelectorAll('[data-key]').forEach(input=>{let key=input.dataset.key;r[key]=input.classList.contains('numeric')?numericValue(input):input.value.trim()});
 const invalid=r.target!=null&&r.partial!=null&&(r.dir==='min'?r.partial>=r.target:r.partial<=r.target);
 if(invalid)el.querySelector('[data-key="partial"]').setCustomValidity('يجب أن يكون حد النصف أسهل من الهدف الكامل.');
 const name=el.querySelector('[data-key="name"]');if(name)name.setCustomValidity(!r.name||edit.items.some((other,j)=>j!==i&&other.name===r.name)?'اكتب اسما مختلفا للمؤشر':'');
 });
 const sum=edit.items.reduce((s,r)=>s+Math.round(r.weight*100),0)/100;
 $('#weightSum').innerHTML='مجموع الأوزان '+n(sum,'%');$('#weightSum').className=sum===100?'good':'bad';return sum===100;
}
function activateConfig(){
 const form=$('#rules');
 if(!templateEditor&&libraryOnly()){$('#open-template').onclick=()=>manageTemplate(form,'open');return}
 configs();form.oninput=event=>{editNumber(event);syncConfig()};
 function validGoals(){
  const balanced=syncConfig();
  if(!edit.items.length){toast('أضف مؤشرا أو اختر نموذجا.');return false}
  if(!form.reportValidity())return false;
  if(!balanced){toast('يجب أن يساوي مجموع الأوزان 100%');return false}
  if(edit.items.some(r=>r.unit==='ratio')&&!edit.items.some(r=>r.id==='sales'&&r.unit==='sales')){
   toast('أضف مؤشر المبيعات لحساب النسب المالية.');return false;
  }
  return true;
 }
 form.onsubmit=e=>{
  e.preventDefault();
  if(saving||!validGoals())return;
  if(templateEditor)return manageTemplate(form,'save');
  return writeCloud('rules',rulesBody(edit));
 };
 $('#cancel').onclick=()=>templateEditor?showConfig(templateEditor.original):render();
 if(templateEditor){
  $('#back-to-period').onclick=$('#cancel').onclick;
  if(libraryOnly())$('#use-template').style.display='none';
  $('#use-template').onclick=()=>{if(validGoals())copyGoals(edit,templateEditor.original)};
  $('#delete-template').onclick=()=>openModal('حذف النموذج '+(annual?'السنوي':'الشهري'),
    '<p>سيحذف النموذج من إعدادات هذه اللوحة. تبقى مؤشرات الفترات ونتائجها كما هي.</p>',buttons('حذف النموذج'),
    ()=>{dlg.close();return manageTemplate(form,'delete')});
 }else{
  if($('#open-template'))$('#open-template').onclick=()=>manageTemplate(form,'open');
  if($('#copy-goals'))$('#copy-goals').onclick=()=>copyGoals(sharedRecord(previousKey()).body,edit);
 }
 $('#add').onclick=()=>{
 if(edit.items.length>=50){toast('الحد الأعلى 50 مؤشرا لكل فترة.');return}
 const sources=annual?annualSummary().rows.slice():[];
 if(!personal)for(const row of defaultTemplate().items)if(!sources.some(r=>r.id===row.id))sources.push(row);
 const choices=sources.filter(row=>!edit.items.some(item=>item.id===row.id||item.name===row.name));
 const source=choices.length?`<label class="field wide">${annual?'مصدر النتيجة':'اختر مؤشرا'}<select id="source"><option value="">${annual?'إدخال سنوي مستقل':'مؤشر جديد'}</option>${choices.map((row,i)=>'<option value="'+i+'">'+esc(row.name)+(annual?' · من الأشهر':'')+'</option>').join('')}</select></label>`:'';
 openModal(annual?'إضافة مؤشر سنوي':'إضافة مؤشر',`<div class="fields">${source}<label class="field wide">اسم المؤشر<input id="newName" maxlength="42" required placeholder="مثال، رضا العملاء"></label><label class="field wide">وحدة القياس<select id="newUnit"><option value="pct">نسبة مئوية</option><option value="count">عدد</option><option value="money">ريال سعودي</option>${personal?'':'<option value="ratio">مبلغ يحسب كنسبة من المبيعات</option>'}</select></label></div>`,buttons('إضافة'),()=>{
 const sourceIndex=$('#source')?.value;
 if(sourceIndex){
  const row=choices[Number(sourceIndex)];
  edit.items.push({name:row.name,id:row.id,dir:row.dir||'min',unit:row.unit,value:null,target:null,weight:null,partial:null,note:'',decision:false,hint:row.hint||''});
  dlg.close();configs();$('#add').scrollIntoView({block:'center'});return;
 }
 const el=$('#newName'),name=el.value.trim();if(!name||edit.items.some(r=>r.name===name)){el.setCustomValidity('اكتب اسما جديدا للمؤشر');el.reportValidity();el.oninput=()=>el.setCustomValidity('');return}
 edit.items.push({name,id:(annual?'annual':'added')+Date.now(),dir:'min',unit:$('#newUnit').value,value:null,target:null,weight:null,partial:null,note:'',decision:false,hint:annual?'مؤشر سنوي مستقل.':'مؤشر مضاف لهذا الشهر.'});dlg.close();configs();$('#add').scrollIntoView({block:'center'})
 });
 if(choices.length)$('#source').onchange=()=>{
   const selected=$('#source').value!=='';
   for(const key of ['#newName','#newUnit'])$(key).closest('label').style.display=selected?'none':'';
 };
 };
 form.onclick=e=>{let b=e.target.closest('[data-remove]');if(!b)return;let i=+b.dataset.remove;openModal('حذف المؤشر',`<p>سيحذف مؤشر «${esc(edit.items[i].name)}» ${templateEditor?'من النموذج عند حفظه.':'ونتيجته من '+(annual?'هذه السنة':'هذا الشهر')+' عند حفظ المؤشرات.'}</p>`,buttons('حذف من القائمة'),()=>{edit.items.splice(i,1);dlg.close();configs()})}
}
function render(){
 if(lifetime.signal.aborted)return;
 templateEditor=null;
 planner?.reset();plans=planning?structuredClone(cloud.plans||{}):{};
 shown=canRead()?structuredClone(sourceRecords()):{};
 if(!renderAccess())return;
 const hash=location.hash.slice(1);
 annual=['annual','annual-bonus','annual-settings'].includes(hash);
 page=['annual-bonus','bonus'].includes(hash)?'bonus':['annual-settings','settings'].includes(hash)?'settings':'home';
 if(page==='settings'&&!showSettings()){
  page='home';
  if(globalThis.history?.replaceState)history.replaceState(null,'',annual?'#annual':'#home');
 }
 const destinations=annual?['annual','annual-bonus','annual-settings']:['home','bonus','settings'];
 const labels=annual?['ملخص السنة','الحافز السنوي','المؤشرات']:['نظرة عامة','كشف الحافز','المؤشرات'];
 if(libraryOnly())labels[2]='النماذج';
 document.querySelectorAll('nav a').forEach((a,i)=>{
   a.style.display=i===2&&!showSettings()?'none':'';
   a.href='#'+destinations[i];a.innerHTML=icon(a.dataset.icon)+labels[i];
   const selected=page===['home','bonus','settings'][i];a.classList.toggle('active',selected);
   if(selected)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current')
 });
 const yearlyHash=page==='home'?'annual':'annual-'+page;
 $('#frequency').innerHTML=`<a href="#${page}" ${annual?'':'aria-current="true"'}>شهري</a><a href="#${yearlyHash}" ${annual?'aria-current="true"':''}>سنوي</a>`;
 $('#title').textContent=(annual?{home:'ملخص السنة',bonus:'التقييم والحافز السنوي',settings:'مؤشرات السنة'}:{home:personal?'أداء الموظف':'أداء المدير التنفيذي',bonus:'كشف الحافز الشهري',settings:'إدارة المؤشرات الشهرية'})[page];
 if(page==='settings'&&libraryOnly())$('#title').textContent='النماذج الاسترشادية';
 if(page==='home'&&planning&&!sharedRecord())$('#title').textContent=annual?'خطة السنة':'خطة الشهر';
 const period=annual?year:monthName(m);
 $('#subtitle').textContent='مطاعم بحري   /   '+(personal?(cloud.preset?'لوحة الموظف':cloud.name||'لوحة الموظف'):'جميع الفروع')+'   ·   '+period;
 $('#period').innerHTML=icon('calendar')+period+icon('down');
 $('#entry').style.display=page==='settings'||!may('results')?'none':'';
 $('#entry').innerHTML=icon('edit')+(annual?'نتائج السنة':'إدخال النتائج');
 $('#saved').textContent=roleLabel()+(cloud.preview?' · معاينة فقط':' · الحفظ السحابي');
 const bar=brief();
 if(page==='settings'){screen.innerHTML=(libraryOnly()?'':bar)+settings();activateConfig();return}
 const key=periodKey(),waiting=planning&&!sharedRecord();
 const tasks=planning?planner.tasks(plans,shown,key):'';
 const planActive=planning&&page==='home'&&(waiting||plans[key]);
 let results='';
 if(annual){const a=annualState();results=page==='bonus'?annualBonus(a):yearHome(a)}
 else if(!current()){results=planActive?'':emptyMonth()}
 else{
  const c=calculate(current());
  results=page==='bonus'?bonusView(c):`<div class="grid">${hero(c)}${watch(c)}${table(c)}<aside class="stack">${moneyPane(c)}${chart()}</aside></div>`;
 }
 const empty=page==='bonus'&&waiting?`<div class="panel flow-strip"><span>يتاح الحافز بعد اعتماد الخطة.</span><a class="btn primary" href="${annual?'#annual':'#home'}">العودة للخطة</a></div>`:'';
 screen.innerHTML=tasks+(waiting?empty:bar)+(planActive?'<div id="planning"></div>':'')+results;
 if(planActive)planner.start({key,plans,records:shown,locked:protectedYear(),previous:sharedRecord(previousKey())?.body,annualRows:annual?annualSummary().rows:[]});
}
document.addEventListener('click',e=>{
 if(saving)return;
 const jump=e.target.closest('[data-jump-plan]');
 if(jump&&planning){
  const key=jump.dataset.jumpPlan;
  if(!plans[key]&&!shown[key])return;
  year=key.slice(0,4);m=key.length===4?year+'-'+m.slice(-2):key;filter='all';
  const destination=key.length===4?'#annual':'#home';
  if(location.hash!==destination)location.hash=destination;else {render();window.scrollTo(0,0)}
  return;
 }
 const flow=e.target.closest('[data-flow]');
 if(flow)return flowAction(flow.dataset.flow);
 if(!canRead())return;
 const btn=e.target.closest('[data-open-month],[data-year-item],[data-month],[data-id],[data-filter],#watchAll,[data-print]');if(!btn)return;
 if(btn.dataset.openMonth){go(btn.dataset.openMonth);location.hash='home'}
 else if(btn.dataset.yearItem)yearDetail(btn.dataset.yearItem);
 else if(btn.dataset.month)go(btn.dataset.month);
 else if(btn.dataset.id)detail(btn.dataset.id);
 else if(btn.hasAttribute('data-print'))window.print();
 else{filter=btn.dataset.filter||'watch';render();$('#results').scrollIntoView({block:'nearest'})}
},listenerOptions);
globalThis.BahriUnmount=()=>{
 lifetime.abort();
 clearTimeout(timer);
 if(dlg.open)dlg.close();
 window.onhashchange=null;
 delete globalThis.BahriRefresh;
 delete globalThis.BahriBusy;
 delete globalThis.BahriUnmount;
};
if(planning)planner=BahriPlanner({
 cloud,screen,dlg,esc,icon,amount,n,unit,inputNum,editNumber,numericValue,monthName,openModal,buttons,toast,condition,display,
 pending:v=>{saving=v},busy:()=>saving,aborted:()=>lifetime.signal.aborted,refresh:render,
 validTemplate:body=>validRecord([periodKey(),{body,version:1,status:'draft'}])
});
setupCloud();
window.onhashchange=()=>{dlg.close();filter='all';render();window.scrollTo(0,0)};
render();
})();
