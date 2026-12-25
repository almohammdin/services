// Shared monthly/yearly restaurant planning. Nothing here is stored outside the authenticated board.
globalThis.BahriPlanner=function createPlanner(ctx){
 'use strict';
 const {cloud,screen,dlg,esc,icon,amount,n,unit,inputNum,editNumber,numericValue,monthName,openModal,buttons,toast}=ctx;
 const owner=cloud.role==='owner',manager=cloud.role==='manager';
 const label=k=>k.length===4?'سنة '+k:monthName(k);
 const stepNames=['التوجهات','المؤشرات','اعتماد الخطة'];
 const quick=['نمو مبيعات الفروع القائمة','نمو صافي الربح','خطة التوسع'];
 const states={directions:'توجهات مرسلة',draft:'مسودة مقترح',returned:'للتعديل',review:'للمراجعة',approved:'خطة معتمدة',invalid:'تعذر العرض'};
 const announce={send:'أرسلت التوجهات للمدير التنفيذي.',draft:'حفظت المسودة. أكملها ثم ارفع المقترح.',propose:'رفع المقترح لرئيس مجلس الإدارة.',return:'أعيد المقترح للمدير التنفيذي مع الملاحظة.',approve:'اعتمدت الخطة. يمكن للمدير التنفيذي الآن تسجيل النتائج.'};
 const customId=isYear=>(isYear?'annual':'added')+Date.now()+'_'+Math.random().toString(36).slice(2,8);
 const fix=r=>r.unit==='sales'||r.unit==='money';
 const units={pct:'نسبة %',money:'مبلغ بالريال',count:'عدد',sales:'المبيعات دون الضريبة',ratio:'نسبة من المبيعات'};
 const plain=(r,topic)=>({id:r.id,name:r.name,dir:r.dir,unit:r.unit,target:r.target??null,partial:r.partial??null,hint:r.hint||'',topic});
 const all=(el,s)=>Array.from(el.querySelectorAll(s));
 const inYear=k=>k.length===4;
 let dirty=false;
 function tasks(plans,records,key){
  const next=[];
  for(const k of new Set([...Object.keys(plans),...Object.keys(records)])){
   if(k===key||!/^[0-9]{4}(-[0-9]{2})?$/.test(k))continue;
   const p=plans[k],r=records[k];
   if(owner&&r?.status==='submitted')next.push([k,'اعتماد النتائج']);
   else if(!r&&owner&&p?.status==='review')next.push([k,'مراجعة الخطة']);
   else if(!r&&manager&&['directions','draft','returned'].includes(p?.status))
    next.push([k,({directions:'توجهات جديدة',draft:'إكمال المقترح',returned:'تعديل المقترح'})[p.status]]);
   else if(manager&&r?.status==='draft'&&p?.status==='approved'&&(!inYear(k)||r.body.items.some(x=>x.id.startsWith('annual'))))next.push([k,'نتائج الخطة']);
   else if(!owner&&!manager&&p&&p.status!=='approved')next.push([k,states[p.status]]);
  }
  return next.length?`<section class="panel bp-tasks"><b>${icon('calendar')} ${owner||manager?'بانتظارك':'خطط قيد الإعداد'}</b>${next.sort(([a],[b])=>b.localeCompare(a)).map(([k,v])=>`<button type="button" data-jump-plan="${k}">${label(k)} · ${v} ${icon('left')}</button>`).join('')}</section>`:'';
 }
 function start({key,plans,records,locked,previous,annualRows}){
  const plan=plans[key],record=records[key],annual=inYear(key),period=label(key);
  const root=screen.querySelector('#planning');
  const get=s=>root.querySelector(s);
  const set=(s,cb)=>{const e=get(s);if(e)e.onclick=cb};
  const focus=el=>{el?.scrollIntoView({block:'nearest'});el?.focus({preventScroll:true})};
  const preview=!!(cloud.preview||cloud.preset);
  const status=plan?.status||'new';
  const topics=plan?.directions||['مؤشرات الفترة'];
  const version=plan?.version||0;
  let lines=plan?.directions.slice()||[''],rows=structuredClone(plan?.items||[]),editingDirections=false;
  const blank=t=>plain({id:customId(annual),name:'',unit:'pct',dir:'min'},t);
  const enabled=()=>root.isConnected&&!ctx.busy()&&!ctx.aborted();
  function feedback(){
   return plan?.feedback&&status!=='approved'?`<aside class="bp-feedback"><b>${status==='review'?'ملاحظة المراجعة السابقة':'ملاحظة رئيس مجلس الإدارة'}</b><p>${esc(plan.feedback)}</p></aside>`:'';
  }
  function layout(step,title,note,body,tag=''){
   const list=stepNames.map((s,i)=>`<li class="${i<step?'passed':i===step?'here':''}" ${i===step?'aria-current="step"':''}><span>${i<step?'✓':i+1}</span>${s}</li>`).join('');
   root.innerHTML=`<section class="panel bp-box"><ol class="bp-steps" aria-label="مراحل الخطة">${list}</ol>
    <div class="bp-main"><div class="bp-line"><h2>${title}</h2><small>${tag||period}</small></div><p class="bp-sub">${note}</p>
    ${feedback()}${body}<div class="bp-msg" role="alert"></div></div></section>`;
  }
  function fail(s,el){
   const dest=get('.bp-msg');
   if(dest){dest.textContent=s;dest.scrollIntoView({block:'nearest'})}
   if(el){if(el.closest('details'))el.closest('details').open=true;focus(el)}
  }
  async function save(op,payload){
   if(!enabled())return;
   if(preview||typeof cloud.savePlan!=='function')return fail('هذه معاينة فقط. لم تحفظ أي تغييرات.');
   const wasOpen=dlg.open;
   const box=wasOpen?dlg:root;
   const target=wasOpen?dlg.querySelector('[data-ok]'):get('.bp-actions .primary');
   const text=target?.textContent;
   ctx.pending(true);box.inert=true;box.setAttribute('aria-busy','true');
   if(target)target.textContent='جار الحفظ…';
   let error;
   try{await cloud.savePlan(key,op,version,payload)}catch(e){error=e?.message||'تعذر الحفظ. أعد المحاولة.'}
   finally{ctx.pending(false);box.inert=false;box.removeAttribute('aria-busy');if(target)target.textContent=text}
   if(!root.isConnected||ctx.aborted())return;
   if(error){
    if(wasOpen&&dlg.open){
      dlg.querySelector('.flow-error')?.remove();
      dlg.querySelector('.dlgBody').insertAdjacentHTML('beforeend','<p role="alert" class="flow-error">'+esc(error)+'</p>');
    }else fail(error);
    if(cloud.plans?.[key]?.version!==plan?.version||cloud.records?.[key]){
     const dest=wasOpen&&dlg.open?dlg.querySelector('.dlgBody'):get('.bp-msg');
     const b=document.createElement('button');b.type='button';b.textContent='عرض آخر تحديث';b.onclick=()=>{dlg.close();ctx.refresh()};dest.append(b);
    }
    return;
   }
   dirty=false;
   if(dlg.open)dlg.close();
   ctx.refresh();window.scrollTo(0,0);
   toast(op==='propose'&&owner?'حدد الأوزان والحافز لاعتماد الخطة.':announce[op]);
  }
  const list=()=>`<ol class="bp-topics">${topics.map(d=>`<li>${esc(d)}</li>`).join('')}</ol>`;
  const action=(id,name,primary=false)=>`<button type="button" id="${id}" class="${primary?'primary':''}">${name}</button>`;
  function newDirections(){
   editingDirections=true;
   const choices=quick.map((v,i)=>`<button type="button" data-example="${i}">+ ${v}</button>`).join('');
   const copy=!annual&&plans[key.slice(0,4)]?.directions?.length?action('copy-year','نسخ توجهات السنة'):'';
   const body=`<div class="bp-chips">${choices}${copy}</div><div id="bp-directions"></div>
    <button type="button" id="add-direction" class="link">${icon('plus')} إضافة توجه</button>
    <div class="bp-actions">${action('send-plan',plan?'تحديث التوجهات':'إرسال للمدير التنفيذي',true)}${plan?action('cancel-edit','إلغاء'):action('direct-plan','إدخال المؤشرات مباشرة')}</div>`;
   layout(0,'ما الذي تريد تحقيقه؟','اكتب توجهاتك أو اختر منها. سيقترح المدير التنفيذي مؤشرات تقيس كل توجه.'+(plan?'':' ويمكنك إدخال المؤشرات بنفسك.'),body);
   const draw=()=>{
    get('#bp-directions').innerHTML=lines.map((t,i)=>`<div class="bp-direction"><label class="field">التوجه ${i+1}<textarea data-direction maxlength="240" rows="2" placeholder="مثال، زيادة مبيعات الفروع القائمة">${esc(t)}</textarea></label>
    ${lines.length>1?`<button type="button" class="icon remove" aria-label="حذف التوجه ${i+1}" data-del-line="${i}">${icon('trash')}</button>`:''}</div>`).join('');
    all(root,'[data-del-line]').forEach(b=>b.onclick=()=>{lines.splice(+b.dataset.delLine,1);dirty=true;draw()});
    get('#add-direction').disabled=lines.length>=12;
   };
   const read=()=>lines=all(root,'[data-direction]').map(t=>t.value.trim());
   function add(values){
    const next=Array.from(new Set([...read().filter(Boolean),...values]));
    if(next.length>12)return fail('يمكن إضافة 12 توجها كحد أقصى.');
    lines=next;dirty=true;draw();
   }
   get('#bp-directions').oninput=read;
   draw();
   all(root,'[data-example]').forEach(b=>b.onclick=()=>add([quick[+b.dataset.example]]));
   set('#copy-year',()=>add(plans[key.slice(0,4)].directions));
   set('#add-direction',()=>{read();if(lines.length<12)lines.push('');draw();focus(all(root,'[data-direction]').at(-1))});
   set('#cancel-edit',ctx.refresh);
   set('#direct-plan',()=>{
    const typed=read().filter(Boolean);
    topics.splice(0,topics.length,...(typed.length?typed:['مؤشرات الفترة']));
    if(new Set(topics).size!==topics.length)return fail('احذف التوجه المكرر.');
    rows=[];newItems();
   });
   set('#send-plan',()=>{
    const directions=read().filter(Boolean);
    if(!directions.length)return fail('اكتب توجها أو اختر من المقترحات.',get('[data-direction]'));
    return save('send',{directions});
   });
  }
  const options=(choices,v)=>Object.entries(choices).map(([x,s])=>`<option value="${esc(x)}" ${v===x?'selected':''}>${esc(s)}</option>`).join('');
  const catalog=(annual?BahriYear.defaults():Bahri.suggestedGoals()).items;
  if(annual)for(const r of annualRows)if(!catalog.some(a=>a.id===r.id))catalog.push({...r,dir:'min'});
  function rowHTML(r,i){
   const fixed=annual?!r.id.startsWith('annual'):!r.id.startsWith('added');
   const extra=!!r.hint||r.partial!=null;
   const opt={pct:units.pct,money:units.money,count:units.count};if(r.unit==='ratio')opt.ratio=units.ratio;
   const unitLabel=fix(r)?'بالريال':r.unit==='count'?'بالعدد':'%';
   const num=(val,k)=>inputNum(val,`data-kpi="${k}" data-min="0" data-max="${r.unit==='pct'?100:999999999999}" placeholder="${k==='partial'?'اختياري':'أدخل رقما'}"`,false,fix(r));
   return `<div class="bp-kpi" data-row="${i}">
    <div class="bp-fields">
     <label class="field bp-name">اسم المؤشر<input type="text" data-kpi="name" maxlength="42" placeholder="مثال، مبيعات الفرع" value="${esc(r.name)}" ${fixed?'readonly':''}></label>
     <label class="field">الوحدة<select data-kpi="unit" ${fixed?'disabled':''}>${options(fixed?units:opt,r.unit)}</select></label>
     <label class="field">المستهدف ${unitLabel}${num(r.target,'target')}</label>
    </div>
    <div class="bp-line bp-below"><details ${extra&&!fixed?'open':''}><summary>تفاصيل المؤشر · ${r.dir==='max'?'حد أقصى':'حد أدنى'}</summary>
     <div class="bp-fields"><label class="field">نوع الهدف<select data-kpi="dir">${options({min:'حد أدنى',max:'حد أقصى'},r.dir)}</select></label>
     <label class="field">حد نصف الحافز ${num(r.partial,'partial')}</label>
     <label class="field bp-name">طريقة القياس أو خطة التنفيذ<textarea rows="2" data-kpi="hint" maxlength="300" placeholder="اختياري">${esc(r.hint)}</textarea></label></div>
    </details><button type="button" class="icon remove" data-remove-kpi="${i}" aria-label="حذف المؤشر ${i+1}">${icon('trash')}</button></div>
    ${annual?`<small class="bp-source">${fixed?'يحسب تلقائيا من نتائج الأشهر المكتملة.':'تدخل النتيجة السنوية يدويا.'}</small>`:''}
   </div>`;
  }
  function readRows(){
   let error;
   for(const el of all(root,'[data-row]')){
    const r=rows[+el.dataset.row];
    for(const f of all(el,'[data-kpi]')){
     const k=f.dataset.kpi;
     if(f.classList.contains('numeric')){
      r[k]=numericValue(f);
      if(!f.validity.valid&&!error)error=f;
     }else r[k]=f.value.trim();
    }
   }
   if(error){fail(error.validationMessage,error);return false}
   return true;
  }
  function newItems(){
   editingDirections=false;
   for(let t=0;t<topics.length;t++)if(!rows.some(r=>r.topic===t)&&rows.length<20)rows.push(blank(t));
   const buttonsBar=`<div class="bp-actions">${action('propose-plan',owner?'متابعة إلى الأوزان والحافز':'رفع المقترح للاعتماد',true)}
    ${manager?action('save-draft','حفظ مسودة'):action('back-directions','العودة للتوجهات')}</div>`;
   const direct=!plan&&topics.length===1&&topics[0]==='مؤشرات الفترة';
   const helpers=`<div class="bp-chips">${direct?action('quick-plan','المبيعات والأرباح والتوسع'):''}${direct&&previous?action('last-plan','نسخ مؤشرات الفترة السابقة'):''}
    ${direct&&owner?action('preset-plan','استخدام النموذج الاسترشادي'):''}</div>`;
   const fields=topics.map((d,t)=>`<section class="bp-topic">
    ${direct?'':`<h3><span>${t+1}</span> ${esc(d)}</h3>`}
    <div data-topic="${t}">${rows.map((r,i)=>r.topic===t?rowHTML(r,i):'').join('')}</div>
    <div class="bp-more"><button type="button" class="link" data-new-row="${t}">${icon('plus')}إضافة مؤشر</button>
    <label class="field"><select data-catalog="${t}" aria-label="اختيار مؤشر جاهز للتوجه ${t+1}"><option value="">${annual?'ربط بمؤشر شهري':'مؤشر جاهز'}</option>${catalog.map((r,i)=>`<option value="${i}" ${rows.some(x=>r.id===x.id)?'disabled':''}>${esc(r.name)}</option>`).join('')}</select></label></div>
   </section>`).join('');
   layout(1,status==='returned'?'عدّل المقترح وأعد رفعه':owner?'أدخل مؤشرات الخطة':'اقترح المؤشرات والمستهدفات',
    owner?'حدّد ما تريد قياسه. في الخطوة التالية تختار الأوزان والحافز.':
    (plan?'اكتب اسم المؤشر وحدد وحدته والرقم المطلوب.':'تقدر تبدأ مباشرة. اكتب اسم المؤشر ووحدته والرقم المطلوب.')+' يحدد رئيس مجلس الإدارة الأوزان والحافز.',helpers+fields+buttonsBar,status==='draft'?'مسودة محفوظة':period);
   set('#back-directions',newDirections);
   function replace(items){
    if(!items?.length||items.length>20)return fail('اختر من 1 إلى 20 مؤشرا للخطة.');
    const apply=()=>{if(dlg.open)dlg.close();rows=items.map(r=>plain(r,0));dirty=true;newItems()};
    if(rows.some(r=>r.name||r.target!=null||r.hint||r.partial!=null))openModal('استبدال المؤشرات','<p>ستستبدل الحقول الحالية في هذه الشاشة. لن تحفظ التغييرات حتى تتابع.</p>',buttons('استبدال'),apply);
    else apply();
   }
   set('#quick-plan',()=>{
    if(!readRows())return;
    replace(['مبيعات الفروع القائمة','صافي الربح','عدد الفروع الجديدة'].map((name,i)=>({...blank(0),name,unit:i===2?'count':'money'})));
   });
   set('#last-plan',()=>{if(readRows())replace(previous.items)});
   set('#preset-plan',async()=>{
    if(!readRows())return;
    if(!cloud.loadTemplate||preview)return fail('النموذج غير متاح في المعاينة.');
    const trigger=get('#preset-plan');trigger.disabled=true;
    try{
     const example=await cloud.loadTemplate(annual?'annual':'monthly');
     if(!trigger.isConnected)return;
     if(example.version&&!example.body)return fail('النموذج محذوف. يمكنك استعادته من النماذج.');
     const preset=example.body||(annual?BahriYear.defaults():Bahri.suggestedGoals());
     if(!ctx.validTemplate(preset))return fail('راجع النموذج الاسترشادي أولا.');
     if(readRows())replace(preset.items);
    }catch(e){fail(e.message)}finally{trigger.disabled=false}
   });
   all(root,'[data-new-row]').forEach(b=>b.onclick=()=>addRow(+b.dataset.newRow));
   all(root,'[data-catalog]').forEach(b=>b.onchange=()=>{
    if(b.value==='')return;
    const ref=catalog[+b.value];b.value='';
    if(!ref)return;
    addRow(+b.dataset.catalog,{...ref,target:null,partial:null});
   });
   function addRow(topic,source){
    if(!readRows())return;
    const r=source?plain(source,topic):blank(topic);
    const empty=rows.findIndex(x=>x.topic===topic&&!x.name&&x.target==null&&x.partial==null&&!x.hint);
    if(source&&empty>=0)rows.splice(empty,1,r);
    else if(rows.length<20)rows.push(r);else return fail('الحد الأعلى 20 مؤشرا.');
    dirty=true;newItems();focus(get(`[data-row="${rows.indexOf(r)}"] [data-kpi="${source?'target':'name'}"]`));
   }
   all(root,'[data-remove-kpi]').forEach(b=>b.onclick=()=>{
    const i=+b.dataset.removeKpi,topic=rows[i].topic;
    if(!readRows())return;
    if(rows.filter(x=>x.topic===topic).length===1)rows[i]=blank(topic);
    else rows.splice(i,1);
    dirty=true;newItems();
   });
   all(root,'[data-kpi=unit]').forEach(b=>b.onchange=()=>{
    const i=+b.closest('[data-row]').dataset.row;
    if(!readRows())return;
    dirty=true;newItems();focus(get(`[data-row="${i}"] [data-kpi=target]`));
   });
   function submit(op){
    if(!readRows())return;
    if(op==='propose'){
     for(let i=0;i<rows.length;i++){
      const r=rows[i];
      const field=k=>get(`[data-row="${i}"] [data-kpi="${k}"]`);
      if(!r.name)return fail('اكتب اسم كل مؤشر أو احذف الحقل الفارغ.',field('name'));
      if(r.target==null)return fail('أدخل المستهدف لكل مؤشر.',field('target'));
      if(r.partial!=null&&(r.dir==='min'?r.partial>=r.target:r.partial<=r.target))return fail('يجب أن يكون حد النصف أسهل من المستهدف.',field('partial'));
     }
    }
    const items=rows.slice().sort((a,b)=>a.topic-b.topic);
    return save(op,plan?{items}:{items,directions:topics});
   }
   set('#save-draft',()=>submit('draft'));set('#propose-plan',()=>submit('propose'));
  }
  function summarize(review=false){
   return topics.map((s,t)=>`<div class="bp-topic"><h3><span>${t+1}</span> ${esc(s)}</h3>${rows.map((r,i)=>{
    if(r.topic!==t)return '';
    const approved=record?.body.items.find(x=>x.id===r.id);
    const target=ctx.condition(r,r.target);
    return `<div class="bp-review-row"><div><b>${esc(r.name)}</b><p>المستهدف ${target}
      ${r.partial!=null?' · حد النصف '+ctx.display(r,r.partial):''}</p>
      ${r.hint?`<p class="bp-sub">${esc(r.hint)}</p>`:''}
      ${annual?`<small>${r.id.startsWith('annual')?'إدخال سنوي مستقل':'مرتبط بنتائج الأشهر'}</small>`:''}</div>
     ${review?`<label class="field">الوزن % ${inputNum(null,`data-weight="${i}" data-min="0.01" data-max="100" required aria-label="وزن ${esc(r.name)}"`)}</label>`:
     approved?`<b>الوزن ${n(approved.weight,'%')}</b>`:''}</div>`;
   }).join('')}</div>`).join('');
  }
  function review(){
   layout(2,'مراجعة المؤشرات واعتمادها','حدد سقف الحافز ووزن كل مؤشر. يمكنك إعادة المقترح للمدير التنفيذي مع ملاحظتك.',
    `<div class="bp-cap"><label class="field">سقف الحافز ${annual?'السنوي':'الشهري'}${inputNum(null,'id="plan-cap" data-min="0" data-max="99999999" placeholder="0 إذا لم يوجد حافز" required',false,true)}</label>
     <div class="bp-chips">${action('split-weights','توزيع بالتساوي')}${!preview?action('model-weights','أوزان النموذج'):''}</div></div>
     ${summarize(true)}
     <div class="bp-total" role="status"></div>
     <div class="bp-actions">${action('approve-plan','اعتماد الخطة',true)}${action('return-plan','إعادة للتعديل')}</div>`);
   const fields=all(root,'[data-weight]').sort((a,b)=>+a.dataset.weight- +b.dataset.weight);
   const cap=get('#plan-cap');
   function calc(){
    const weights=fields.map(f=>numericValue(f)),total=weights.reduce((s,w)=>s+Math.round((w||0)*100),0);
    const e=get('.bp-total');
    e.classList.toggle('complete',total===10000);
    e.innerHTML='مجموع الأوزان '+n(total/100,'%')+' · '+(total===10000?'مكتمل':(total>10000?'الزائد ':'المتبقي ')+n(Math.abs(10000-total)/100,'%'));
    return {total,weights,limit:numericValue(cap)};
   }
   fields.forEach(f=>f.oninput=calc);cap.oninput=calc;calc();
   set('#split-weights',()=>{
    for(let i=0;i<fields.length;i++)fields[i].value=String((Math.floor(10000/fields.length)+(i<10000%fields.length?1:0))/100);
    dirty=true;calc();
   });
   set('#model-weights',async()=>{
    const b=get('#model-weights');b.disabled=true;
    try{
     const m=await cloud.loadTemplate(annual?'annual':'monthly');
     if(!b.isConnected)return;
     if(m.version&&!m.body)return fail('النموذج محذوف. يمكنك استعادته من النماذج.');
     const draft=m.body||(annual?BahriYear.defaults():Bahri.suggestedGoals());
     const mapped=rows.map(r=>draft.items.find(x=>x.id===r.id&&x.unit===r.unit&&x.name===r.name));
     if(!ctx.validTemplate(draft)||draft.items.length!==rows.length||mapped.some(r=>!r))return fail('المؤشرات تختلف عن النموذج. وزع الأوزان يدويا أو بالتساوي.');
     fields.forEach((f,i)=>f.value=String(mapped[i].weight));cap.value=String(draft.cap);calc();dirty=true;get('.bp-msg').textContent='';
    }catch(e){fail(e.message)}finally{b.disabled=false}
   });
   set('#return-plan',()=>openModal('إعادة المقترح للتعديل',
    '<label class="field">ما المطلوب تعديله؟<textarea id="return-note" rows="4" maxlength="500" placeholder="اكتب ملاحظتك للمدير التنفيذي" required></textarea></label><p class="bp-sub">ستعود المؤشرات المقترحة للمدير. لن ترسل الأوزان أو الحافز.</p>',
    buttons('إرسال الملاحظة'),()=>{
     const f=dlg.querySelector('#return-note');const note=f.value.trim();
     f.setCustomValidity(note?'':'اكتب ملاحظة للمدير التنفيذي.');if(!f.reportValidity())return;
     return save('return',{feedback:note});
    }));
   set('#approve-plan',()=>{
    const {total,limit,weights}=calc();
    if(total!==10000||weights.includes(null))return fail('حدد وزنا لكل مؤشر بحيث يساوي المجموع 100%.');
    if(limit===null)return fail('أدخل سقف الحافز أو اكتب 0 إذا لم يوجد حافز.',cap);
    openModal('اعتماد خطة '+period,
     `<p>ستثبت المستهدفات والأوزان وسقف الحافز لهذه الفترة، ويمكن للمدير التنفيذي تسجيل النتائج. لم تعتمد النتائج بعد.</p>
     <div class="bp-confirm"><b>سقف الحافز ${amount(limit)}</b>${rows.map((r,i)=>`<div class="metricLine hrow"><span>${esc(r.name)}</span><b>${n(weights[i],'%')}</b></div>`).join('')}</div>`,
     buttons('تأكيد الاعتماد'),()=>save('approve',{cap:limit,weights}));
   });
  }
  function draw(){
   dirty=false;
   if(status==='invalid'){root.innerHTML='<p class="flow-error">تعذر عرض الخطة. راجع إدارة المنصة.</p>';return}
   if(record&&status==='approved'){
    root.innerHTML=`<details class="panel bp-summary"><summary>الخطة المعتمدة · ${rows.length} مؤشرات</summary>${summarize()}</details>`;return;
   }
   if(locked){root.innerHTML='<section class="panel pad">السنة مقفلة أو بانتظار الاعتماد.</section>';return}
   if(status==='approved'){root.innerHTML='<p class="tip">اعتمدت الخطة. جار تحديث النتائج…</p>';return}
   if(owner&&status==='new')return newDirections();
   if(manager&&['new','draft','returned','directions'].includes(status))return newItems();
   if(owner&&status==='review')return review();
   const info={
    new:['بدء الخطة','يستطيع رئيس مجلس الإدارة إرسال التوجهات أو إدخال المؤشرات بنفسه. ويستطيع المدير التنفيذي تقديم مقترح مباشرة.'],
    directions:['بانتظار مقترح المدير التنفيذي','أرسلت التوجهات. بعد رفع المقترح يحدد رئيس مجلس الإدارة الأوزان والحافز ويعتمد الخطة.'],
    draft:['المدير التنفيذي يعد المقترح','ستظهر المؤشرات بعد رفع المقترح للمراجعة.'],
    returned:['أعيد المقترح للتعديل','بانتظار إعادة رفعه من المدير التنفيذي.'],
    review:['بانتظار اعتماد رئيس مجلس الإدارة','بعد اعتماد الخطة ستتاح نتائج الفترة للمدير التنفيذي.']
   }[status];
   layout(status==='new'?0:status==='review'?2:1,...info,(status==='new'?'':status==='review'||status==='returned'?summarize():list())+
    (owner&&status==='directions'?action('edit-directions','تعديل التوجهات'):''));
   set('#edit-directions',newDirections);
  }
  root.oninput=e=>{dirty=true;editNumber(e);const msg=get('.bp-msg');if(msg)msg.textContent='';if(e.target.classList.contains('numeric')&&!e.target.matches('[data-weight],#plan-cap'))numericValue(e.target)};
  draw();
 }
 return {tasks,start,status:k=>states[k]||'',busy:()=>dirty,reset:()=>{dirty=false}};
};
