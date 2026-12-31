import {esc} from './move/model.js?v=4';
import {fmt} from './count/units.js?v=3.7.0';

// Pointer capture keeps a touch drag separate from the SVG pan and zoom gestures.
export function yard(frame,deliver){
 const dock=frame.querySelector('.yard-stock'),rail=dock.querySelector('.yard-rail'),tip=dock.querySelector('output');
 let rows=[],chosen=null,gesture=null,target=null;
 const text=r=>[r.name,r.spec].filter(Boolean).join(' · ');
 const amount=r=>fmt(r.available)+(r.area?' م²':' شتلة');
 function highlight(node){
  if(target===node)return;
  target?.classList.remove('yard-over');
  target=node;
  target?.classList.add('yard-over');
 }
 function choose(row){
  chosen=row;
  frame.classList.toggle('yard-moving',!!row);
  for(const b of rail.children)b.setAttribute('aria-pressed',String(rows[b.dataset.index]===row));
  tip.textContent=row?'اختر الحوض لنقل '+row.name:'اسحب الصنف إلى الحوض أو اضغط عليه ثم اختر الحوض';
  dock.querySelector('[data-stop]').hidden=!row;
 }
 function cancel(){
  const g=gesture;gesture=null;
  g?.badge?.remove();
  if(g&&rail.hasPointerCapture(g.id))rail.releasePointerCapture(g.id);
  highlight(null);choose(null);
 }
 function drop(id){
  if(!chosen)return false;
  const row=chosen;
  cancel();
  if(id)deliver(row,id);
  return true;
 }
 function update(available,enabled){
  cancel();
  rows=enabled?available:[];
  dock.hidden=!rows.length;
  rail.innerHTML=rows.map((r,i)=>`<button type="button" data-index="${i}" aria-pressed="false" title="${esc(text(r))}"><span aria-hidden="true">⠿</span><span><strong>${esc(r.name)}</strong><small>${esc(r.spec||'')}</small></span><bdi>${amount(r)}</bdi></button>`).join('');
  for(const b of dock.querySelectorAll('[data-step]'))b.hidden=rows.length<2;
  rail.scrollLeft=0;
 }
 function hit(e){
  const node=document.elementFromPoint(e.clientX,e.clientY)?.closest('[data-zone][data-bed]');
  return node&&frame.contains(node)?node:null;
 }
 rail.onpointerdown=e=>{
  const b=e.target.closest('[data-index]');
  if(!b||e.button!==0||!e.isPrimary||gesture)return;
  gesture={id:e.pointerId,x:e.clientX,y:e.clientY,row:rows[b.dataset.index]};
  rail.setPointerCapture(e.pointerId);
 };
 rail.onpointermove=e=>{
  const g=gesture;
  if(!g||g.id!==e.pointerId)return;
  if(!g.badge){
   if(Math.hypot(e.clientX-g.x,e.clientY-g.y)<5)return;
   choose(g.row);
   g.badge=document.createElement('div');g.badge.className='yard-ghost';
   frame.append(g.badge);
  }
  const node=hit(e);highlight(node);
  g.badge.textContent=g.row.name+' · '+(node?'حوض '+node.dataset.bed:amount(g.row));
  const rect=frame.getBoundingClientRect();
  g.badge.style.left=Math.max(80,Math.min(rect.width-80,e.clientX-rect.left))+'px';
  g.badge.style.top=(e.clientY-rect.top-16)+'px';
 };
 rail.onpointerup=e=>{
  const g=gesture;if(!g||g.id!==e.pointerId)return;
  if(g.badge)drop(hit(e)?.dataset.zone);
  else{gesture=null;choose(chosen===g.row?null:g.row)}
 };
 rail.onlostpointercapture=rail.onpointercancel=e=>{if(gesture?.id===e.pointerId)cancel()};
 dock.onclick=e=>{
  const b=e.target.closest('button');if(!b)return;
  if(b.hasAttribute('data-stop'))cancel();
  if(b.dataset.step)rail.scrollBy({left:Number(b.dataset.step)*(rail.firstElementChild.offsetWidth+6),behavior:'smooth'});
  if(e.detail===0&&b.dataset.index!=null){
   const r=rows[b.dataset.index];choose(chosen===r?null:r);
  }
 };
 frame.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()});
 return {update,drop,cancel};
}
