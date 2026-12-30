import {topics,search} from './assistant-topics.js?v=1';
import {route,navigatorFor} from './assistant-routes.js?v=1';

const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const icon=path=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>';
const arrow=icon('m14 6-6 6 6 6');
const help=icon('M8 19 3 22l1-5a9 9 0 1 1 4 2M9.5 9a2.5 2.5 0 1 1 4 2c-1 .7-1.5 1-1.5 2M12 16h.01');
const bedName=b=>['حوض '+b.number,b.name].filter(Boolean).join(' · ');
const needsBed=id=>id==='renameBed'||id==='countBed';
const canPick=id=>needsBed(id)||['workerLink','manual','paper','map'].includes(id);
const groups=['المواقع والخرائط','الجرد','المستندات والصور','حركة المخزون','أدوات اللوحة'];
const groupFor=t=>({14:0,6:1,11:1,9:2,12:3})[t.page]??4;
const details=t=>'<ol>'+t.steps.map(step=>'<li>'+esc(step)+'</li>').join('')+'</ol>';

export function mountAssistant(io){
 const options=()=>({admin:io.admin,tab:io.tab(),beds:io.beds(),site:io.site?.()||''});
 const list=()=>topics(options());
 const available=t=>{
  if(!io.alive()||!list().some(x=>x.id===t.id))return false;
  return !t.bed||io.beds().some(b=>b.id===t.bed.id&&b.number===t.bed.number&&b.name===t.bed.name);
 };
 const panel=document.createElement('dialog');
 panel.dir='rtl';panel.className='na-panel';panel.setAttribute('aria-labelledby','naTitle');
 panel.innerHTML=`<div class="na-head"><span>${help}</span><h2 id="naTitle">مساعد النسيم</h2>
  <button type="button" data-help="close" aria-label="إغلاق المساعد">×</button></div>
  <form class="na-search" autocomplete="off"><input type="search" maxlength="180" autocomplete="off" enterkeyhint="search" aria-label="اسأل مساعد النسيم" placeholder="كيف أقدر أساعدك؟">
  <button type="submit" aria-label="اسأل">${icon('M20 12H4m7 7-7-7 7-7')}</button></form>
  <div class="na-content"></div>
  <div class="na-foot">
   <button type="button" data-help="browse">كل المواضيع</button>
   <button type="button" data-help="tour">الجولة التعريفية</button>
   <button type="button" data-help="saved" hidden>أسئلتي</button>
  </div>`;
 document.body.append(panel);
 const q=s=>panel.querySelector(s),input=q('input'),content=q('.na-content');
 let activeTopic,rows=[],history=[],seq=0,loading=false;
 const guide=navigatorFor({...io,allowed:available,unavailable(){
  if(!io.alive()||document.querySelector('dialog[open]'))return;
  open();
  content.innerHTML='<p role="alert">تعذر الوصول إلى هذه الخطوة. تأكد من اكتمال تحميل القسم ثم حاول مجددا.</p>'+back();
 }});
 function back(){return '<button class="na-back" type="button" data-help="home">سؤال آخر</button>'}
 function draw(html){
  content.innerHTML=html;content.scrollTop=0;
  const saved=q('[data-help="saved"]');saved.hidden=!history.length;
 }
 function buttons(items){
  return items.map(t=>{
   const n=rows.push(t)-1;
   return '<button type="button" class="na-row" data-topic="'+n+'"><span>'+esc(t.title)+(t.bed?'<small>'+esc(bedName(t.bed))+'</small>':'')+'</span>'+arrow+'</button>';
  }).join('');
 }
 function showHome(){
  activeTopic=null;rows=[];input.value='';
  const all=list().filter(t=>t.id!=='tour');
  const near=all.filter(t=>t.page===(io.tab()===1?0:io.tab()));
  const picks=near.slice(0,4);
  for(const id of ['workerLink','renameBed','approvals','search','favorites','finance','notes']){
   const t=all.find(t=>t.id===id);
   if(t&&picks.length<4&&!picks.includes(t))picks.push(t);
  }
  input.placeholder=io.tab()===14?'مثلا كيف أغير اسم حوض 2؟':io.admin?'مثلا وين رابط الجرد؟':'مثلا كيف أقارن المبيعات؟';
  draw('<h3>'+(near.length?'مقترحات لهذه الصفحة':'أسئلة شائعة')+'</h3>'+buttons(picks));
 }
 function browse(){
  activeTopic=null;input.value='';rows=[];
  const all=list().filter(t=>t.id!=='tour');
  draw(groups.map((label,i)=>{
   const entries=all.filter(t=>groupFor(t)===i);
   return entries.length?'<details><summary>'+label+'<bdi>'+entries.length+'</bdi></summary>'+buttons(entries)+'</details>':'';
  }).join(''));
 }
 function results(submit){
  activeTopic=null;rows=[];
  const value=input.value.trim();
  if(!value){if(!input.value)showHome();return}
  const matches=search(value,options());
  if(submit&&matches.length)return answer(matches[0]);
  if(matches.length){
   draw('<h3>نتائج البحث</h3>'+buttons(matches));
  }else{
   draw('<div class="na-empty"><p role="status">لم أجد شرحا مطابقا. جرب اسم المهمة أو تصفح المواضيع.</p>'+
    (io.journal&&value.length>=4?'<button type="button" data-help="remember" class="na-menu">حفظ السؤال للمراجعة</button><small>يحفظ على هذا الجهاز فقط، ولا يرسل إلى أحد.</small>':'')+'</div>');
  }
 }
 function answer(t){
  if(!available(t)){showHome();return}
  activeTopic={...t};rows=[];
  const related=input.value.trim()?search(input.value,options()).filter(m=>m.id!==t.id).slice(0,2):[];
  let select='';
  if(canPick(t.id)){
   const beds=io.beds(),required=needsBed(t.id)||['ambiguous','unknown'].includes(t.bedStatus);
   const message=t.bedStatus==='ambiguous'?'يوجد أكثر من حوض محتمل. اختر المقصود.':t.bedStatus==='unknown'?'لم أجد هذا الحوض. اختر من الأحواض المتاحة.':'';
   if(beds.length){
    const site=io.site?.();
    select=(message?'<p class="na-warn">'+message+'</p>':'')+
     (site?'<small>'+esc(site)+'</small>':'')+'<label class="na-bed">الحوض<select id="naBed" aria-label="الحوض">'+
     '<option value="">'+(required?'اختر الحوض':t.id==='workerLink'?'تحديد الموقع في نموذج الرابط':'دون تخصيص حوض')+'</option>'+
     beds.map(b=>'<option value="'+esc(b.id)+'"'+(b.id===t.bed?.id?' selected':'')+'>'+esc(bedName(b))+'</option>').join('')+'</select></label>';
   }else if(required)select='<p class="na-warn">انتظر تحميل الخريطة ثم أعد البحث عن الحوض.</p>';
  }
  draw('<div class="na-answer"><h3 tabindex="-1">'+esc(t.title)+'</h3><p>'+esc(t.answer)+'</p>'+select+
   '<div class="na-actions"></div>'+
   (t.id==='tour'?'':'<details class="na-steps"><summary>قراءة الخطوات</summary>'+details(t)+'</details>')+
   '</div>'+(related.length?'<h3>مواضيع مرتبطة</h3>'+buttons(related):'')+back());
  input.blur();q('h3').focus({preventScroll:true});
  if(q('#naBed'))q('#naBed').onchange=e=>{
   activeTopic.bed=io.beds().find(b=>b.id===e.target.value);
   const message=q('.na-warn');if(message)message.hidden=!!activeTopic.bed;
   renderActions();
  };
  renderActions();
 }
 function renderActions(){
  const t=activeTopic,plan=route(t.id,t.bed);
  const disabled=!plan||(!t.bed&&['unknown','ambiguous'].includes(t.bedStatus));
  q('.na-actions').innerHTML='<button type="button" data-help="open" '+(disabled?'disabled':'')+'>'+esc(plan?.label||t.title)+arrow+'</button>'+
   (t.id==='tour'?'':'<button type="button" data-help="guide" '+(disabled?'disabled':'')+'>اشرح لي خطوة بخطوة</button>');
 }
 async function launch(t,guided=false){
  if(!t||loading||!io.alive())return;
  if(!available(t)){showHome();return}
  if(document.querySelector('.fm-drawing:not([hidden])')&&t.id!=='tour'){
   draw('<p role="alert">أكمل رسم الخريطة أو ألغ الرسم أولا حتى لا تفقد التعديل.</p>'+details(t)+back());return;
  }
  loading=true;panel.close();
  try{await guide.run(t,guided)}
  catch{guide.cancel();if(io.alive()&&!document.querySelector('dialog[open]')){open();draw('<p role="alert">تعذر فتح الأداة. جرب مجددا بعد تحميل الصفحة.</p>'+back())}}
  finally{loading=false}
 }
 function saved(){
  rows=[];input.value='';activeTopic=null;
  draw('<h3>أسئلة محفوظة على هذا الجهاز</h3>'+history.map((question,i)=>'<button type="button" class="na-row" data-question="'+i+'"><span>'+esc(question)+'</span>'+arrow+'</button>').join('')+
   '<button class="na-back" type="button" data-help="forget">مسح الأسئلة المحفوظة</button>');
 }
 async function remember(clear){
  const value=input.value.trim(),id=seq;
  if(!io.journal||(!clear&&value.length<4))return;
  try{
   const items=await io.journal.save(clear?'':value);
   if(id!==seq||!panel.open)return;
   history=items;
   if(clear)showHome();else saved();
  }catch{if(panel.open)draw('<p role="alert">تعذر حفظ التغيير على الجهاز.</p>'+back())}
 }
 function open(t,question=''){
  if(!io.alive()||document.querySelector('dialog[open]'))return;
  guide.cancel();loading=false;
  const id=++seq;
  panel.showModal();showHome();
  if(t){input.value=question;answer(t)}
  else if(matchMedia('(pointer:fine)').matches)input.focus();
  if(io.journal)io.journal.read().then(items=>{
   if(id!==seq||!panel.open)return;history=items;q('[data-help="saved"]').hidden=!items.length;
  }).catch(()=>{});
 }
 input.oninput=()=>results(false);
 q('form').onsubmit=e=>{e.preventDefault();results(true)};
 panel.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled)return;
  if(b.dataset.topic!=null)return answer(rows[+b.dataset.topic]);
  if(b.dataset.question!=null){input.value=history[+b.dataset.question];results(true);return}
  switch(b.dataset.help){
   case 'close':panel.close();break;
   case 'browse':browse();break;
   case 'home':showHome();input.focus();break;
   case 'tour':launch({id:'tour'});break;
   case 'saved':saved();break;
   case 'remember':remember(false);break;
   case 'forget':if(confirm('مسح أسئلتك المحفوظة من هذا الجهاز؟'))remember(true);break;
   case 'open':case 'guide':launch(activeTopic,b.dataset.help==='guide');break;
  }
 };
 panel.onclose=()=>{if(!panel.open){seq++;activeTopic=null;history=[];input.value='';content.replaceChildren()}};
 io.trigger.onclick=()=>open();
 return {
  suggest(text){
   if(!io.alive()||text.length<2)return [];
   return search(text,options()).slice(0,2).map(t=>({title:t.title,hint:t.bed?bedName(t.bed):'شرح وفتح الأداة',open:()=>open(t,text)}));
  },
  remove(){seq++;guide.cancel();panel.close();panel.remove();io.trigger.onclick=null}
 };
}
