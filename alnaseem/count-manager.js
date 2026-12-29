import * as U from './count/units.js?v=3.7.0';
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
 copy:icon('M8 8h12v13H8zM4 15V3h11')
};
const refreshBtn='<button type="button" class="cm-refresh" aria-label="تحديث الروابط والطلبات" title="تحديث الروابط والطلبات">'+icons.refresh+'</button>';
const addBtn='<button type="button" class="d7-primary cm-new">'+icons.add+'إصدار رابط جرد</button>';
const alertBox='<p class="cm-error" role="alert"></p>';
const pending=r=>r.state==='pending';
const fields=['name','pot','diameter','height','spec','barcode'];
// Don't pass quantities, prices, grower notes or signature fields into an invitation.
function namesOnly(rows){
 return (rows||[]).filter(r=>clean(r.name))
  .map(r=>Object.fromEntries(fields.map(key=>[key,clean(r[key])])));
}
function actionLabel(r){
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
// Show pending collisions separately from the recorded quantities returned by review().
function pendingOverlap(current,all){
 const key=row=>JSON.stringify([row.name,row.pot,row.diameter,row.height,row.plot].map(norm));
 const same=new Set();
 for(const other of all){
  if(!pending(other)||other.invalid||other.id===current.id||other.date!==current.date||norm(place(other))!==norm(place(current)))continue;
  for(const r of other.rows)same.add(key(r));
 }
 return current.rows.filter(r=>same.has(key(r))).length;
}
function withVersions(items){
 const versions=new Map();
 return [...items].sort((a,b)=>Date.parse(a.at)-Date.parse(b.at)||String(a.id).localeCompare(String(b.id))).map(s=>{
  const version=(versions.get(s.link)||0)+1;
  versions.set(s.link,version);
  return {...s,version};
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
async function copyUrl(url,target){
 target.textContent='';
 try{
  await navigator.clipboard.writeText(url);
  target.textContent='تم نسخ الرابط';
 }catch{
  target.textContent='حدد الرابط وانسخه يدويا.';
  const input=document.createElement('input');
  input.readOnly=true;input.dir='ltr';input.value=url;input.setAttribute('aria-label','رابط الجرد');
  input.onclick=()=>input.select();
  target.append(input);input.focus();input.select();
 }
}

export function mount({host,active,modal,sites,groups,mapSite='',getBeds=()=>[],recent=[],refreshRecent,sheet,snapshot,issue,revoke,review,decide,returnCount}){
 if(!active())return;
 const mainSite=value=>!!mapSite&&(norm(value)===norm(mapSite)||!!getBeds(value)?.length);
 const bedsAt=value=>value&&(!mapSite||mainSite(value))?getBeds(mapSite||clean(value))||[]:[];
 const bedTitle=b=>['حوض '+b.number,b.name].filter(Boolean).join(' · ');
 const displayPlace=r=>{
  const bed=r.bed&&bedsAt(r.site).find(b=>b.number===r.bed);
  return bed?[r.site,bedTitle(bed)].join(' / '):place(r);
 };
 host.innerHTML='<div class="cm-tools" dir="rtl">'+addBtn+'<button type="button" class="cm-open">'+icons.inbox+'روابط الجرد والطلبات <span class="cm-badge" aria-live="polite">…</span></button>'+refreshBtn+alertBox+'</div>';
 const badge=host.querySelector('.cm-badge');
 const show=(title,body,wide=false)=>modal(title,'<div dir="rtl" class="cm-wrap">'+body+'</div>',wide?'cm-dialog cm-wide':'cm-dialog');
 let links=[],requests=[],hub=null,tab='waiting',selected='',revision=0,loaded=false;
 const live=dialog=>active()&&dialog?.open;
 function setMessage(dialog,msg){
  if(!live(dialog))return;
  const p=dialog.querySelector('.cm-error');
  p.textContent=msg;
  if(msg)p.scrollIntoView?.({block:'nearest'});
 }
 async function reload(){
  const id=++revision;
  const error=host.querySelector('.cm-error');
  error.textContent='';
  if(live(hub))setMessage(hub,'');
  const controls=[host.querySelector('.cm-refresh'),hub?.querySelector('.cm-refresh')].filter(Boolean);
  for(const b of controls)b.disabled=true;
  try{
   const data=await snapshot();
   if(!active()||id!==revision)return;
   if(data.unsynced)error.textContent='تعذر تحديث بعض روابط الجرد. حدث القائمة لإعادة المحاولة.';
   links=[...data.links].sort((a,b)=>Number(b.active)-Number(a.active)||Date.parse(b.created)-Date.parse(a.created));
   requests=withVersions(data.submissions);
   loaded=true;
   const n=requests.filter(pending).length;
   badge.textContent=number(n);badge.title='بانتظار المراجعة';
   badge.classList.toggle('cm-hot',n>0);
   if(live(hub))drawHub();
  }catch(e){
   if(!active()||id!==revision)return;
   badge.textContent='—';
   error.textContent=errText(e);
   if(live(hub)){
    setMessage(hub,error.textContent);
    if(!loaded)hub.querySelector('.cm-list').textContent='';
   }
  }finally{
   if(id===revision)for(const b of controls)b.disabled=false;
  }
 }
 function create(){
  const current=sheet();
  const sources=[{title:'نموذج فارغ',rows:[]},{title:'أصناف ومقاسات الورقة الحالية',rows:namesOnly(current.rows)},...groups.map(g=>({title:g.title,rows:namesOnly(g.rows)}))];
  const lastIndex=sources.length;
  const history=[...(refreshRecent?.()??recent)].filter(r=>r.site&&r.rows?.length).sort((a,b)=>String(b.date).localeCompare(String(a.date)));
  const parts=[[mapSite],...history.map(r=>[r.site,r.bed]),...sites.map(s=>s.split(' / '))];
  const list=values=>Array.from(new Set(values.filter(Boolean)),v=>'<option value="'+esc(v)+'"></option>').join('');
  const dialog=show('إصدار رابط جرد',`<form class="cm-form" autocomplete="off">
   ${mapSite?`<button type="button" class="cm-choose-map">اختيار ${safe(mapSite)} · ${number(bedsAt(mapSite).length)} حوضا</button>`:''}
   <div class="cm-pair">
    <label>الموقع<input name="site" list="cm-sites" maxlength="42" value="${esc(current.site)}" placeholder="اختر الموقع أو اكتبه" required></label>
    <label>الحوض أو القسم (اختياري)<input name="bed" list="cm-beds" maxlength="34" value="${esc(current.bed)}"></label>
    <label hidden>تخصيص حوض (اختياري)<select name="mappedBed" aria-describedby="cm-map-hint" disabled></select></label>
   </div>
   <p id="cm-map-hint" class="cm-map-hint" role="status" hidden></p>
   <datalist id="cm-sites">${list(parts.map(([site])=>site))}</datalist><datalist id="cm-beds"></datalist>
   <div class="cm-beds" aria-label="أحواض بجرد سابق"></div>
   <label>محتوى النموذج<select name="source"></select></label>
   <button type="button" class="cm-latest" hidden></button>
   <label hidden>تحديد صنف (اختياري)<select name="plant"></select></label>
   <p class="cm-note" role="status"></p>
   <p>لإضافة نبات أو تعديل اسمه وصورته افتح <a href="${esc(new URL('./?section=documents&library=plants',import.meta.url).href)}" target="_blank" rel="noopener noreferrer">المستندات والصور ← أسماء النباتات وصورها</a>.</p>
   <label>اسم الرابط للإدارة فقط (اختياري)<input name="label" maxlength="42" placeholder="فريق الصباح"></label>
   <p>كل من يملك الرابط يستطيع إرسال الجرد لهذا الموقع. لا تتغير الأرصدة حتى تعتمد الطلب.</p>
   ${alertBox}<button type="submit" class="d7-primary">إصدار الرابط</button></form>`);
  const form=dialog.querySelector('form'),{site,bed,mappedBed,label,source,plant}=form.elements;
  const pick=form.querySelector('.cm-choose-map'),mapHint=form.querySelector('#cm-map-hint');
  const submit=form.querySelector('button[type=submit]'),latest=form.querySelector('.cm-latest'),beds=form.querySelector('.cm-beds');
  const rows=()=>sources[+source.value].rows.filter(r=>!plant.value||r.name===plant.value);
  function summary(){
   const n=rows().length;
   submit.disabled=n>1500;
   form.querySelector('.cm-note').textContent=n>1500?'اختر صنفا لتقليل البنود إلى 1,500 أو أقل.':n?'عدد البنود '+number(n)+' · تظهر الأصناف والمقاسات دون الكميات والأسعار.':'يضيف القائم بالجرد الأصناف والمقاسات أثناء العد.';
  }
  let chosen=null,prevSite=norm(site.value),prevMatch,lastOptions='',previousMappedBed=null;
  function plantOptions(){
   const opts=Array.from(new Set(sources[+source.value].rows.map(r=>r.name)));
   plant.parentElement.hidden=opts.length<2;
   plant.innerHTML='<option value="">كل الأصناف</option>'+opts.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');
   summary();
  }
  function suggest(){
   const location=norm(site.value),changed=location!==prevSite;
   const farm=bedsAt(site.value),mapped=farm.length>0;
   const options=!mapped&&location?parts.filter(([s])=>norm(s)===location).map(p=>p.slice(1).join(' / ')).filter(Boolean):[];
   if(changed){
    if(mapped||previousMappedBed!==null){bed.value='';chosen=null}
    else if(bed.value&&!options.some(b=>norm(b)===norm(bed.value)))bed.value='';
   }
   prevSite=location;
   if(pick)pick.hidden=mainSite(site.value);
   mappedBed.parentElement.hidden=mappedBed.disabled=!mapped;
   bed.parentElement.hidden=bed.disabled=mapped;
   mapHint.hidden=!mapped;
   if(mapped){
    const choices='<option value="">يختار العامل الحوض</option>'+farm.map(b=>'<option value="'+esc(b.number)+'">'+esc(bedTitle(b))+'</option>').join('');
    if(choices!==lastOptions){mappedBed.innerHTML=choices;lastOptions=choices}
    const value=norm(bed.value).replace(/^حوض\s*/,'').replace(/^0+(?=\d)/,'');
    const selected=farm.find(b=>b.number===value);
    mappedBed.value=bed.value=selected?.number||'';
    mapHint.textContent=number(farm.length)+' حوضا · '+(selected?'هذا الرابط مخصص لجرد '+bedTitle(selected)+' فقط.':'يختار العامل الحوض من الخريطة أو القائمة عند كل جرد. يشمل الإرسال أصناف الحوض المختار فقط.');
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
  if(pick)pick.onclick=()=>{site.value=mapSite;suggest();(mappedBed.disabled?bed:mappedBed).focus()};
  plant.onchange=summary;suggest();
  form.onsubmit=async e=>{
   e.preventDefault();
   if(!live(dialog)||submit.disabled)return;
   if(!site.value.trim()){setMessage(dialog,'أدخل الموقع.');site.focus();return}
   const target=mainSite(site.value)?mapSite:site.value.trim();
   const data={site:target,bed:mappedBed.disabled?bed.value.trim():mappedBed.value,label:label.value.trim(),rows:rows()};
   const restore=busy(dialog);setMessage(dialog,'');submit.textContent='جار إصدار الرابط…';
   try{
    const result=await issue(data);
    if(!live(dialog))return;
    form.outerHTML=`<div class="cm-done"><h3>صدر رابط الجرد</h3><strong>${safe(displayPlace(data))}</strong>
     ${mapHint.hidden?'':'<p class="cm-map-hint">'+esc(mapHint.textContent)+'</p>'}
     <p>أرسل الرابط للعامل. تصله تحديثات النموذج على الرابط نفسه، ويمكنك إيقافه من «روابط الجرد والطلبات».</p>
     <button class="d7-primary cm-copy" type="button">${icons.copy}نسخ الرابط</button><div class="cm-status" role="status"></div></div>`;
    const copy=dialog.querySelector('.cm-copy');
    copy.onclick=()=>copyUrl(result.url,dialog.querySelector('.cm-status'));
    copy.focus();
    if(live(hub)){tab='links';selected=''}
    reload();
   }catch(err){setMessage(dialog,errText(err))}
   finally{restore();submit.textContent='إصدار الرابط'}
  };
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
    reload();
   }catch(err){setMessage(box,errText(err))}
   finally{restore();yes.textContent=action}
  };
 }
 function linkCard(link,i){
  const n=requests.filter(s=>s.link===link.id).length;
  return `<article class="cm-card" data-link="${i}">
   <div class="cm-line"><strong>${safe(link.label||displayPlace(link))}</strong><span class="cm-tag ${link.active?'cm-ok':''}">${link.active?'نشط':'متوقف'}</span></div>
   ${link.label?'<div>'+safe(displayPlace(link))+'</div>':''}
   <div class="cm-meta">صدر ${iso(stamp(link.created))} · ${link.count?'البنود '+number(link.count):'نموذج فارغ'}</div>
   <div class="cm-actions">
    ${link.active&&link.url?'<button class="cm-copy" type="button">'+icons.copy+'نسخ الرابط</button>':''}
    <button class="cm-history" type="button">الطلبات (${number(n)})</button>
    ${link.active?'<button class="cm-danger cm-stop" type="button">إيقاف الرابط</button>':''}
   </div><div class="cm-status" role="status"></div></article>`;
 }
 function info(r){
  const link=links.find(l=>l.id===r.link);
  const prior=r.reply&&requests.find(p=>p.id===r.reply.parent);
  const response=r.returned?.response&&requests.find(p=>p.id===r.returned.response);
  const relation=prior?' · رد على الإرسال '+number(prior.version)+(r.reply.changed?' بعد التعديل':' بتأكيد البيانات'):response?' · الرد في الإرسال '+number(response.version):'';
  return `<div class="cm-line"><strong>${safe(displayPlace(r)||displayPlace(link||{})||'موقع غير محدد')}</strong><span class="cm-tag ${r.state==='approved'?'cm-ok':r.state==='rejected'||r.invalid?'cm-bad':'cm-wait'}">${actionLabel(r)}</span></div>
   <div>${safe(r.worker||'الاسم غير متاح')} · تاريخ الجرد ${iso(r.date)}</div>
   <div class="cm-meta">${link?.label?safe(link.label)+' · ':''}الإرسال رقم ${number(r.version)}${relation} · ${iso(stamp(r.at))}</div>`;
 }
 function openHub(){
  tab='waiting';selected='';
  hub=show('روابط الجرد والطلبات',`<div class="cm-line">${addBtn}${refreshBtn}</div><nav class="cm-tabs" aria-label="عرض روابط الجرد والطلبات"></nav>
   <div class="cm-result cm-status" role="status"></div>${alertBox}<div class="cm-list">جار التحديث…</div>`,true);
  hub.querySelector('.cm-refresh').onclick=reload;
  hub.querySelector('.cm-new').onclick=create;
  hub.querySelector('.cm-tabs').onclick=e=>{
   const t=e.target.closest('[data-view]');
   if(t){tab=t.dataset.view;selected='';hub.querySelector('.cm-result').textContent='';drawHub()}
  };
  hub.querySelector('.cm-list').onclick=e=>{
   const b=e.target.closest('button');if(!b)return;
   if(b.hasAttribute('data-request')){detail(requests[+b.dataset.request]);return}
   if(b.classList.contains('cm-back')){selected='';tab='links';drawHub();return}
   const card=b.closest('[data-link]');if(!card)return;
   const l=links[+card.dataset.link];
   if(b.classList.contains('cm-copy'))copyUrl(l.url,card.querySelector('.cm-status'));
   if(b.classList.contains('cm-history')){tab='history';selected=l.id;drawHub()}
   if(b.classList.contains('cm-stop'))confirmAction('إيقاف رابط الجرد','سيتوقف استقبال طلبات جديدة عبر رابط «'+(l.label||displayPlace(l))+'». تبقى الطلبات السابقة في السجل.','تأكيد الإيقاف',()=>revoke(l.id),'تم إيقاف الرابط.',null,true);
  };
  drawHub();reload();
 }
 function drawHub(){
  const list=hub.querySelector('.cm-list');
  const views={waiting:'للمراجعة ('+number(requests.filter(pending).length)+')',links:'الروابط',history:'سجل الطلبات'};
  hub.querySelector('.cm-tabs').innerHTML=Object.entries(views).map(([key,v])=>'<button type="button" data-view="'+key+'" aria-pressed="'+(tab===key)+'">'+v+'</button>').join('');
  if(!loaded){list.textContent='جار التحديث…';return}
  const filter=links.find(l=>l.id===selected);
  const lead=filter?'<div class="cm-line"><strong>'+safe(filter.label||displayPlace(filter))+'</strong><button class="cm-back" type="button">عودة للروابط</button></div>':'';
  const cards=tab==='links'?links.map(linkCard).join(''):requests.map((r,i)=>{
   if((tab==='waiting'&&!pending(r))||(selected&&r.link!==selected))return '';
   return `<article class="cm-card">${info(r)}<div class="cm-line"><span>${r.invalid?'تعذر قراءة البيانات':'البنود '+number(r.rows.length)}</span>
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
  const suggest=()=>{note.placeholder=kind.value==='edit'?'مثال، راجع كمية البند 3 وعدلها':'مثال، تأكد من عدد الأشجار في الحوض 2'};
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
    dialog.querySelector('.cm-copy').onclick=()=>copyUrl(result.url,dialog.querySelector('.cm-status'));
    dialog.querySelector('.cm-close').onclick=()=>dialog.close();
    reload();
   }catch(err){restore();submit.textContent='إرجاع الطلب';setMessage(dialog,errText(err))}
  };
 }
 function detail(r){
  const canReview=pending(r)&&!r.invalid;
  const canReturn=canReview&&links.some(l=>l.id===r.link&&l.active);
  const feedback=r.returned||r.reply;
  const rows=r.invalid?[]:r.rows;
  const total=U.totalLabel(rows);
  const qty=(item,n)=>iso(number(n))+(U.area(item)&&n!=null?' م²':'');
  const box=show(pending(r)?'مراجعة طلب الجرد':'تفاصيل طلب الجرد',`<div class="cm-summary">${info(r)}</div>
   ${r.invalid?'<p class="cm-warn">تعذر التحقق من بيانات الطلب. لا يمكن اعتماده.</p>':
    '<p class="cm-note">البنود '+number(rows.length)+' · '+total+'</p>'}
   ${feedback?'<div class="cm-warn"><strong>ملاحظة المدير '+(feedback.kind==='edit'?'للتعديل':'للتأكيد')+'</strong><p>'+safe(feedback.note)+'</p></div>':''}
   ${r.returned?.url?'<button type="button" class="cm-copy-return">'+icons.copy+'نسخ رابط المراجعة الخاص بالمرسل</button><div class="cm-status" role="status"></div>':''}
   <div class="cm-impact" role="status"></div>
   <div class="cm-rows"></div>${alertBox}
   ${pending(r)?'<div class="cm-foot cm-actions">'+(canReview?'<button type="button" class="d7-primary cm-approve" disabled>اعتماد الجرد</button>':'')+(canReturn?'<button type="button" class="cm-return">إرجاع للمرسل</button>':'')+'<button type="button" class="cm-danger cm-reject">رفض الطلب</button></div>':''}`,true);
  if(r.returned?.url)box.querySelector('.cm-copy-return').onclick=()=>copyUrl(r.returned.url,box.querySelector('.cm-status'));
  if(canReturn)box.querySelector('.cm-return').onclick=()=>returnForm(r,box);
  const impact=box.querySelector('.cm-impact');
  function table(previous){
   if(!rows.length)return;
   box.querySelector('.cm-rows').innerHTML=`<table><thead><tr><th scope="col">البند والحوض والمقاس</th>${previous?'<th scope="col">المعتمد لنفس اليوم</th>':''}<th scope="col">الكمية المرسلة</th></tr></thead>
    <tbody>${rows.map((item,i)=>`<tr${previous?.[i]!=null?' class="cm-overlap"':''}><th scope="row">${iso(i+1)} · ${safe(item.name)}${item.plot?'<span><strong>'+safe(item.plot)+'</strong></span>':''}<span>${U.icon(item.pot)}${safe(rowSize(item))}</span></th>${previous?'<td>'+qty(item,previous[i])+'</td>':''}<td>${qty(item,item.qty)}</td></tr>`).join('')}</tbody></table>`;
  }
  table(null);
  if(!pending(r))return;
  box.querySelector('.cm-reject').onclick=()=>confirmAction('رفض طلب الجرد','سيحفظ الإرسال رقم '+r.version+' في السجل كمرفوض دون تغيير المخزون.','تأكيد الرفض',()=>decide(r.id,'rejected'),'تم رفض الطلب. بقي المخزون كما هو.',box,true);
  if(!canReview)return;
  const approve=box.querySelector('.cm-approve');
  async function compare(){
   setMessage(box,'');approve.disabled=true;impact.textContent='جار التحقق من جرد الموقع لهذا اليوم…';
   try{
    const {previous,remaining,confirmToken}=await review(r.id);
    if(!live(box))return;
    if(!Array.isArray(previous)||previous.length!==rows.length||typeof confirmToken!=='string')throw Error('تعذر التحقق من الرصيد المعتمد.');
    table(previous);
    const overlaps=pendingOverlap(r,requests);
    const other=overlaps?'بنود مشتركة مع طلبات بانتظار المراجعة في الموقع والتاريخ نفسه ('+number(overlaps)+'). راجع الإرسال الأحدث.':'';
    const replaced=previous.filter(v=>v!=null).length;
    const sameDay=replaced?'سيستبدل الاعتماد الكميات المطابقة في الحوض نفسه لهذا الموقع والتاريخ ('+number(replaced)+').':'';
    const keep=remaining?'تبقى بقية البنود المعتمدة لهذا اليوم ('+number(remaining)+') كما هي.':'';
    const duplicates=rows.length-new Set(rows.map(row=>JSON.stringify([row.name,row.pot,row.diameter,row.height,row.plot].map(norm)))).size;
    const repeated=duplicates?'تكرر الصنف والمقاس دون تمييز الحوض في '+number(duplicates)+' من البنود. تجمع الكميات لكل وحدة على حدة.':'';
    const notice=[repeated,other,sameDay,keep,'يبقى جرد التواريخ الأخرى محفوظا.'].filter(Boolean).join(' ');
    impact.classList.toggle('cm-warn',!!(replaced||overlaps||duplicates));impact.textContent=notice;
    approve.disabled=false;
    approve.onclick=()=>confirmAction('اعتماد الجرد','سيعتمد جرد '+displayPlace(r)+' بتاريخ '+r.date+' بإجمالي '+total+' في هذا الطلب. '+notice,'تأكيد الاعتماد',()=>decide(r.id,'approved',confirmToken),'تم اعتماد الجرد وتسجيله في المخزون.',box);
   }catch(e){
    if(!live(box))return;
    setMessage(box,errText(e));
    impact.innerHTML='<button type="button">إعادة المقارنة</button>';
    impact.querySelector('button').onclick=compare;
   }
  }
  compare();
 }
 host.querySelector('.cm-new').onclick=create;
 host.querySelector('.cm-open').onclick=openHub;
 host.querySelector('.cm-refresh').onclick=reload;
 reload();
}
