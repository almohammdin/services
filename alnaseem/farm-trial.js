// A local planner for the demonstration map. No workspace or movement APIs.
import {exampleBlock,distributeExample} from './farm-example.js?v=6';
import {english,label} from './farm-plan.js?v=5';
import {esc as h} from './move/model.js?v=2';
import {fmt} from './count/units.js?v=3.7.0';

export function splitEvenly(total,numbers){
 if(!numbers.length||numbers.length>total)return [];
 return numbers.map((number,i)=>({number,qty:Math.floor(total/numbers.length)+(i<total%numbers.length?1:0)}));
}
const amount=raw=>/^\d+$/.test(english(raw))?Number(english(raw)):NaN;
export function planDistribution({samples,zones,preferred,modal,apply,undo}){
 const available=samples.waiting.filter(r=>r.qty>0);
 let item=available.find(r=>r.key===preferred)||available[0];
 if(!item){
  const empty=modal('ساحة الانتظار · تجربة التوزيع',`<div class="fy-list"><strong>تم توزيع كل الشتلات على الأحواض.</strong>
   <button type="button" class="fy-submit" data-back>تراجع عن آخر توزيع</button></div>`,'fy-dialog');
  empty.querySelector('[data-back]').onclick=()=>{empty.close();undo()};
  return empty;
 }
 const blocked=zones.filter(exampleBlock);
 const box=modal('ساحة الانتظار · تجربة التوزيع',`<form class="fy-list" novalidate>
  <p class="fy-note">تجربة مؤقتة داخل الخريطة. لن يتغير الجرد الفعلي.</p>
  <div class="fy-plants" role="group" aria-label="اختر النبات">${samples.waiting.map(r=>
   `<button type="button" data-kind="${h(r.key)}" ${r.qty?'':'disabled'}><span><strong>${h(r.name)}</strong><small>${h(r.spec)}</small></span><b>${r.qty?fmt(r.qty)+' شتلة':'تم التوزيع'}</b></button>`).join('')}</div>
  <div class="fy-head"><strong>اختر حوضا أو أكثر</strong><button type="button" data-equal>تقسيم بالتساوي</button></div>
  <div class="fy-grid" role="group" aria-label="أحواض التوزيع">${zones.map(z=>{
   const reason=exampleBlock(z),title=h(label(z)+(reason?' · '+reason:''));
   return `<button type="button" data-target="${h(z.number)}" aria-label="${title}" title="${title}" aria-pressed="false" ${reason?'disabled':''}>${h(z.number)}</button>`;
  }).join('')}</div>
  <small>${blocked.map(z=>h(z.number)+' · '+h(exampleBlock(z))).join(' ')}</small>
  <div class="fy-lines"></div>
  <footer>
   <div class="fy-sums" aria-live="polite"></div>
   <div class="fy-meter"><i></i></div>
   <p role="alert"></p>
   <div class="fy-actions"><button class="fy-submit" type="submit" disabled>تأكيد التوزيع</button><button type="button" data-cancel>إلغاء</button></div>
  </footer>
 </form>`,'fy-dialog');
 const q=s=>box.querySelector(s),form=q('form'),lines=q('.fy-lines'),send=q('[type=submit]'),error=q('[role=alert]');
 let parts=[],manual=false;
 function compute(){
  const valid=parts.every(p=>Number.isSafeInteger(p.qty)&&p.qty>0);
  const sum=parts.reduce((n,p)=>n+(Number.isSafeInteger(p.qty)?p.qty:0),0),left=item.qty-sum;
  const problem=!valid?'أدخل عددا صحيحا أكبر من صفر لكل حوض.':left<0?'الكمية أكبر من المتاح بمقدار '+fmt(-left)+' شتلة.':'';
  error.textContent=problem;
  q('.fy-sums').innerHTML='<span>للتوزيع <b>'+fmt(sum)+'</b> من '+fmt(item.qty)+'</span><span>'+(left<0?'الزيادة':'يبقى في الساحة')+' <b>'+fmt(Math.abs(left))+'</b></span>';
  q('.fy-meter i').style.width=Math.min(100,100*sum/item.qty)+'%';
  form.classList.toggle('fy-error',!!problem);
  q('[data-equal]').disabled=parts.length<2;
  send.disabled=!parts.length||!!problem;
  for(const b of form.querySelectorAll('[data-target]')){
   const z=zones.find(z=>z.number===b.dataset.target);
   const on=parts.some(p=>p.number===z.number);
   b.setAttribute('aria-pressed',String(on));
   b.disabled=!!exampleBlock(z)||(!on&&parts.length>=item.qty);
  }
 }
 function paint(){
  for(const b of form.querySelectorAll('[data-kind]'))b.setAttribute('aria-pressed',String(b.dataset.kind===item.key));
  lines.innerHTML=parts.length?parts.map(p=>{
   const z=zones.find(z=>z.number===p.number);
   return `<div class="fy-line">
    <label for="trial-${p.number}"><bdi>${p.number}</bdi> ${h(z.name||'حوض '+p.number)}</label>
    <input id="trial-${p.number}" aria-label="كمية حوض ${p.number}" data-qty="${p.number}" dir="ltr" type="text" inputmode="numeric" autocomplete="off" maxlength="5" value="${Number.isSafeInteger(p.qty)?p.qty:''}">
    <button type="button" data-rest="${p.number}" title="تخصيص باقي الكمية لهذا الحوض">الباقي</button>
    <button type="button" data-drop="${p.number}" aria-label="إزالة حوض ${p.number}">×</button>
   </div>`;
  }).join(''):'<p>توزع الكمية تلقائيا بين الأحواض المختارة. يمكنك تعديل نصيب كل حوض وترك الباقي في الساحة.</p>';
  compute();
 }
 function divide(){
  parts=splitEvenly(item.qty,parts.map(p=>p.number));manual=false;paint();
 }
 function rest(number){
  return Math.max(0,item.qty-parts.reduce((sum,p)=>sum+(p.number!==number&&Number.isSafeInteger(p.qty)?p.qty:0),0));
 }
 form.oninput=e=>{
  const p=parts.find(p=>p.number===e.target.dataset.qty);
  if(!p)return;
  p.qty=amount(e.target.value);manual=true;compute();
 };
 form.onfocusin=e=>{if(e.target.dataset.qty)e.target.select()};
 form.onclick=e=>{
  const b=e.target.closest('button');if(!b||b.disabled||b.type==='submit')return;
  const d=b.dataset;
  if('cancel' in d)return box.close();
  if(d.kind){
   if(item.key===d.kind)return;
   item=available.find(r=>r.key===d.kind);parts=[];manual=false;paint();return;
  }
  if('equal' in d)return divide();
  if(d.rest){
   const p=parts.find(p=>p.number===d.rest);
   p.qty=rest(p.number)||NaN;manual=true;paint();return;
  }
  const number=d.target||d.drop;
  if(!number)return;
  if(parts.some(p=>p.number===number))parts=parts.filter(p=>p.number!==number);
  else parts.push({number,qty:rest(number)||NaN});
  if(!parts.length)manual=false;
  if(!manual)divide();else paint();
 };
 form.onsubmit=e=>{
  e.preventDefault();
  if(send.disabled||!box.open)return;
  send.disabled=true;
  try{
   const after=distributeExample(samples,item.key,parts);
   box.close();
   apply({after,parts,name:item.name,key:item.key,qty:parts.reduce((n,p)=>n+p.qty,0)});
  }catch(err){error.textContent=err.message;send.disabled=false}
 };
 paint();
 return box;
}
