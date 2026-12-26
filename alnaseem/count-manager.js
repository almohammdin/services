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

export function mount({host,active,modal,sites,groups,recent=[],refreshRecent,sheet,snapshot,issue,revoke,review,decide,returnCount,getPhotos,setPhoto}){
 if(!active())return;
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
   if(data.unsynced)error.textContent='تعذر تحديث اقتراحات بعض الروابط. حدث القائمة لإعادة المحاولة.';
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
  const parts=[...history.map(r=>[r.site,r.bed]),...sites.map(s=>s.split(' / '))];
  const list=values=>Array.from(new Set(values.filter(Boolean)),v=>'<option value="'+esc(v)+'"></option>').join('');
  const dialog=show('إصدار رابط جرد',`<form class="cm-form" autocomplete="off">
   <div class="cm-pair">
    <label>الموقع<input name="site" list="cm-sites" maxlength="42" value="${esc(current.site)}" placeholder="اختر الموقع أو اكتبه" required></label>
    <label>الحوض أو القسم (اختياري)<input name="bed" list="cm-beds" maxlength="34" value="${esc(current.bed)}"></label>
   </div>
   <datalist id="cm-sites">${list(parts.map(([site])=>site))}</datalist><datalist id="cm-beds"></datalist>
   <div class="cm-beds" aria-label="أحواض بجرد سابق"></div>
   <label>محتوى النموذج<select name="source"></select></label>
   <button type="button" class="cm-latest" hidden></button>
   <label hidden>تحديد صنف (اختياري)<select name="plant"></select></label>
   <p class="cm-note" role="status"></p>
   <details class="cm-pictures">
    <summary>صور المزرعة (اختياري)</summary>
    <p>اختر الصنف ثم أضف صورة له. عند الحفظ تظهر الصورة على الروابط النشطة التي تشمل الصنف عند فتحها مجددا.</p>
    <label>اسم الشتلة<input class="cm-name" list="cm-plant-names" maxlength="42" placeholder="ابحث أو اكتب الاسم"></label>
    <datalist id="cm-plant-names"></datalist>
    <img hidden width="154" height="154" style="object-fit:contain" alt="معاينة صورة الشتلة">
    <label>من الكاميرا أو المعرض<input type="file" accept="image/*" disabled></label>
    <p role="status"></p>
    <button type="button" class="cm-save" disabled>حفظ الصورة</button>
    <button type="button" class="cm-clear" hidden>إزالة صورة المزرعة</button>
   </details>
   <label>اسم الرابط للإدارة فقط (اختياري)<input name="label" maxlength="42" placeholder="فريق الصباح"></label>
   <p>كل من يملك الرابط يستطيع إرسال الجرد لهذا الموقع. لا تتغير الأرصدة حتى تعتمد الطلب.</p>
   ${alertBox}<button type="submit" class="d7-primary">إصدار الرابط</button></form>`);
  const form=dialog.querySelector('form'),{site,bed,label,source,plant}=form.elements;
  const submit=form.querySelector('button[type=submit]'),latest=form.querySelector('.cm-latest'),beds=form.querySelector('.cm-beds');
  managePhotos(dialog,sources.flatMap(s=>s.rows),getPhotos,setPhoto,live);
  const rows=()=>sources[+source.value].rows.filter(r=>!plant.value||r.name===plant.value);
  function summary(){
   const n=rows().length;
   submit.disabled=n>1500;
   form.querySelector('.cm-note').textContent=n>1500?'اختر صنفا لتقليل البنود إلى 1,500 أو أقل.':n?'عدد البنود '+number(n)+' · تظهر الأصناف والمقاسات دون الكميات والأسعار.':'يضيف القائم بالجرد الأصناف والمقاسات أثناء العد.';
  }
  let chosen=null,prevSite=norm(site.value),prevMatch;
  function plantOptions(){
   const opts=Array.from(new Set(sources[+source.value].rows.map(r=>r.name)));
   plant.parentElement.hidden=opts.length<2;
   plant.innerHTML='<option value="">كل الأصناف</option>'+opts.map(v=>'<option value="'+esc(v)+'">'+esc(v)+'</option>').join('');
   summary();
  }
  function suggest(){
   const location=norm(site.value);
   const options=location?parts.filter(([s])=>norm(s)===location).map(p=>p.slice(1).join(' / ')).filter(Boolean):[];
   if(location!==prevSite&&bed.value&&!options.some(b=>norm(b)===norm(bed.value)))bed.value='';
   prevSite=location;
   form.querySelector('#cm-beds').innerHTML=list(options);
   const here=location?history.filter(r=>norm(r.site)===location):[];
   const names=Array.from(new Set(here.map(r=>r.bed).filter(Boolean))).slice(0,3);
   beds.innerHTML=bed.value?'':names.map((v,i)=>'<button type="button" data-bed="'+i+'">'+safe(v)+'</button>').join('');
   beds.onclick=e=>{const b=e.target.closest('[data-bed]');if(b){bed.value=names[+b.dataset.bed];suggest()}};
   const match=here.find(r=>norm(r.bed)===norm(bed.value));
   if(source.options.length&&match===prevMatch)return;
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
   source.value=String(chosen??(sources[1].rows.length?1:last?lastIndex:0));
   latest.hidden=!last||+source.value===lastIndex||chosen!==null;
   latest.textContent=last?'استخدام أصناف '+last.title:'';
   if(source.value!==old||+source.value===lastIndex)plantOptions();
  }
  source.onchange=()=>{chosen=+source.value;latest.hidden=true;plantOptions()};
  latest.onclick=()=>{source.value=String(lastIndex);source.onchange()};
  site.oninput=site.onchange=bed.oninput=bed.onchange=suggest;
  plant.onchange=summary;suggest();
  form.onsubmit=async e=>{
   e.preventDefault();
   if(!live(dialog)||submit.disabled)return;
   if(!site.value.trim()){setMessage(dialog,'أدخل الموقع.');site.focus();return}
   const data={site:site.value.trim(),bed:bed.value.trim(),label:label.value.trim(),rows:rows()};
   const restore=busy(dialog);setMessage(dialog,'');submit.textContent='جار إصدار الرابط…';
   try{
    const result=await issue(data);
    if(!live(dialog))return;
    form.outerHTML=`<div class="cm-done"><h3>صدر رابط الجرد</h3><strong>${safe(place(data))}</strong>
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
   <div class="cm-line"><strong>${safe(link.label||place(link))}</strong><span class="cm-tag ${link.active?'cm-ok':''}">${link.active?'نشط':'متوقف'}</span></div>
   ${link.label?'<div>'+safe(place(link))+'</div>':''}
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
  return `<div class="cm-line"><strong>${safe(place(r)||place(link||{})||'موقع غير محدد')}</strong><span class="cm-tag ${r.state==='approved'?'cm-ok':r.state==='rejected'||r.invalid?'cm-bad':'cm-wait'}">${actionLabel(r)}</span></div>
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
   if(b.classList.contains('cm-stop'))confirmAction('إيقاف رابط الجرد','سيتوقف استقبال طلبات جديدة عبر رابط «'+(l.label||place(l))+'». تبقى الطلبات السابقة في السجل.','تأكيد الإيقاف',()=>revoke(l.id),'تم إيقاف الرابط.',null,true);
  };
  drawHub();reload();
 }
 function drawHub(){
  const list=hub.querySelector('.cm-list');
  const views={waiting:'للمراجعة ('+number(requests.filter(pending).length)+')',links:'الروابط',history:'سجل الطلبات'};
  hub.querySelector('.cm-tabs').innerHTML=Object.entries(views).map(([key,v])=>'<button type="button" data-view="'+key+'" aria-pressed="'+(tab===key)+'">'+v+'</button>').join('');
  if(!loaded){list.textContent='جار التحديث…';return}
  const filter=links.find(l=>l.id===selected);
  const lead=filter?'<div class="cm-line"><strong>'+safe(filter.label||place(filter))+'</strong><button class="cm-back" type="button">عودة للروابط</button></div>':'';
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
   <p>الإرسال رقم ${number(r.version)} · ${safe(r.worker)} · ${safe(place(r))}</p>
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
  const suggest=()=>{note.placeholder=kind.value==='edit'?'مثال، راجع عدد البند 3 وعدل رقم الحوض':'مثال، تأكد من عدد الأشجار في الحوض 2'};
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
    approve.onclick=()=>confirmAction('اعتماد الجرد','سيعتمد جرد '+place(r)+' بتاريخ '+r.date+' بإجمالي '+total+' في هذا الطلب. '+notice,'تأكيد الاعتماد',()=>decide(r.id,'approved',confirmToken),'تم اعتماد الجرد وتسجيله في المخزون.',box);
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

// Re-encode only the selected image, dropping camera location and other metadata.
// Keep the private thumbnail small enough to include in an encrypted count link.
async function thumbnail(file){
 if(!/^image\/(jpeg|jpg|png|webp|heic|heif|avif)$/i.test(file.type)||file.size>26000000)throw Error('اختر صورة من الكاميرا أو المعرض بحجم أقل من 26 ميغابايت.');
 const image=new Image(),url=URL.createObjectURL(file);
 try{
  image.src=url;await image.decode();
  const canvas=document.createElement('canvas');
  const ctx=canvas.getContext('2d');
  for(const [side,quality] of [[320,.77],[248,.68],[192,.55],[144,.45],[112,.42]]){
   const ratio=Math.min(1,side/Math.max(image.naturalWidth,image.naturalHeight));
   canvas.width=Math.max(1,Math.round(image.naturalWidth*ratio));
   canvas.height=Math.max(1,Math.round(image.naturalHeight*ratio));
   ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
   ctx.drawImage(image,0,0,canvas.width,canvas.height);
   let src=canvas.toDataURL('image/webp',quality);
   if(!src.startsWith('data:image/webp;'))src=canvas.toDataURL('image/jpeg',quality);
   if(src.length<4800&&src.startsWith('data:image/'))return src;
  }
  throw Error('جرب صورة أقرب للشتلة.');
 }finally{URL.revokeObjectURL(url)}
}
function managePhotos(dialog,items,getPhotos,setPhoto,live){
 const box=dialog.querySelector('.cm-pictures');
 if(!setPhoto||!getPhotos){box.remove();return}
 const find=s=>box.querySelector(s),name=find('.cm-name'),file=find('input[type=file]'),preview=find('img'),note=find('[role=status]');
 const save=find('.cm-save'),clear=find('.cm-clear'),names=[...new Set(items.map(p=>p.name).concat(U.turf,getPhotos().map(p=>p.name)))];
 find('datalist').innerHTML=names.sort((a,b)=>a.localeCompare(b,'ar')).map(n=>'<option value="'+esc(n)+'"></option>').join('');
 let pending='',revision=0;
 function show(src,text){
  preview.hidden=!src;
  if(src)preview.src=src;else preview.removeAttribute('src');
  note.textContent=text;
 }
 const value=()=>name.value.trim().normalize('NFC').replace(/\s+/g,' ');
 async function render(){
  const id=++revision,n=value(),own=getPhotos().find(p=>p.name===n);
  pending='';file.value='';file.disabled=!n;save.disabled=true;clear.hidden=!own;
  if(!n)return show('','');
  if(own)return show(own.src,'صورة المزرعة المحفوظة');
  show('','يمكنك إضافة صورة لهذا الصنف.');
  try{
   const {lookupPlant}=await import('./count/plant-data.js?v=3');
   const p=U.isTurf(n)?U.turfPlant:lookupPlant(n);
   if(live(dialog)&&id===revision&&p?.src)show(new URL(p.src,new URL('./count/',import.meta.url)).href,'صورة مرجعية للتوضيح');
  }catch{}
 }
 name.oninput=render;
 name.onkeydown=e=>{if(e.key==='Enter')e.preventDefault()};
 file.onchange=async()=>{
  const selected=file.files?.[0];if(!selected)return;
  const id=++revision;pending='';save.disabled=true;
  try{
   const src=await thumbnail(selected);
   if(!live(dialog)||id!==revision)return;
   pending=src;show(src,'اضغط حفظ الصورة لتحديث روابط الصنف النشطة.');save.disabled=false;
  }catch(e){if(id===revision)note.textContent=e.name==='Error'?e.message:'تعذر فتح الصورة، جرب صورة أخرى.'}
 };
 async function change(src){
  const n=value();if(!n||/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(n))return;
  if(!src&&!window.confirm('إزالة صورة المزرعة لهذا الصنف من الروابط النشطة؟'))return;
  const restore=busy(dialog);
  try{
   const result=await setPhoto(n,src);
   if(!live(dialog))return;
   restore();await render();
   note.textContent=result?.unsynced?'حفظت الصورة. حدث قائمة الروابط لإعادة محاولة المزامنة.':src?'حفظت الصورة للروابط النشطة.':'تمت إزالة الصورة من الروابط النشطة.';
  }catch{restore();note.textContent='تعذر حفظ الصورة. تحقق من الاتصال وحدث الصفحة.'}
 }
 save.onclick=()=>{if(pending)change(pending)};
 clear.onclick=()=>change('');
 render();
}
