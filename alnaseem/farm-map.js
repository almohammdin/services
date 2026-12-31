export {sameFarm} from './farm-plan.js?v=7';
import {yard} from './farm-yard.js?v=1';
import {survey} from './farm-measures.js?v=1';
import {summary as farmSummary,showFarm,showList,distribute,rowMatches} from './farm-overview.js?v=10';
import {W,H,farmPlan,isBed,outline,paths,pointString,center,validShape,clean,english,label,layers,uses,usage,sources,analyze,stats,isLive} from './farm-plan.js?v=7';
import {example} from './farm-example.js?v=7';
import {planDistribution} from './farm-trial.js?v=2';
import {esc as h,fold} from './move/model.js?v=4';
import {fmt} from './count/units.js?v=3.7.0';
const layersAr={use:'الأحواض والمرافق',stock:'أماكن النباتات',space:'المساحات المتاحة',plan:'خطة التوزيع'};
const hints={
 use:'اختر الحوض أو المرفق لعرض التفاصيل.',
 stock:'ابحث عن النبات أو اختر اسمه من القائمة لتظهر أماكنه على الخريطة.',
 space:'راجع المساحات الفارغة والمتاحة جزئيا، مرتبة من الأكبر إلى الأصغر.',
 plan:'اختر مساحة لمقارنة ما فيها الآن بالاستخدام المقترح لها.'
};
const modes={
 use:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z',
 stock:'M4 19Q10 9 16 8M6 16C0 2 17 6 21 2Q22 21 6 16Z M4 21h16',
 space:'M3 10V3h7m4 0h7v7m0 4v7h-7m-4 0H3v-7M8 8h8v8H8Z',
 plan:'M3 6l6-3 6 3 6-3v15l-6 3-6-3-6 3zM9 3v15m6-12v15'
};
function mapUrl(input){
 if(!input||input.length>1200)return '';
 try{
  const u=new URL(input);
  if(u.protocol!=='https:'||u.port||u.username||u.password)return '';
  const ok=u.hostname==='maps.app.goo.gl'&&/^\/[\w-]{8,72}\/?$/.test(u.pathname)||
   ['google.com','www.google.com','maps.google.com'].includes(u.hostname)&&/^\/maps(?:\/|$)/.test(u.pathname)||
   u.hostname==='maps.google.com'&&u.pathname==='/'&&u.searchParams.has('q');
  return ok?u.href:'';
 }catch{return ''}
}
const remaining=a=>a.z.area>0?(a.space==='free'?a.z.area:a.space==='part'&&a.z.percent>0&&a.z.percent<100?Math.round(a.z.area*(100-a.z.percent))/100:null):null;
const area=n=>n==null?'—':fmt(n)+' م²';
const dot=color=>`<i class="fm-dot" style="background:${color}"></i>`;
const opt=(v,t,sel,disabled=false)=>`<option value="${h(v)}" ${sel===v?'selected':''} ${disabled?'disabled':''}>${h(t)}</option>`;
const options=(o,sel)=>Object.entries(o).map(([k,[t]])=>opt(k,t,sel)).join('');
const icon=(p)=>`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${p}"/></svg>`;
const glass=icon('M17 17l5 5 M19 11a8 8 0 1 1-16 0 8 8 0 1 1 16 0');
const edit=icon('M15 5l4 4 M4 16L17 3q1-1 2 0l2 2q1 1 0 2L8 20l-5 1z');
const fit=icon('M3 9V4h5m8 0h5v5M3 15v5h5m8 0h5v-5');
// The yard is a staging list, outside the surveyed beds and their numbering.
const yardMark=`<button type="button" class="fm-yard" data-do="yard" aria-haspopup="dialog">
 <svg viewBox="0 0 112 45" aria-hidden="true">
  <path d="M2 34 34 23H99L83 42H16Z" fill="#edc677" opacity=".62"/>
  <g stroke="#925719" stroke-linejoin="round">
   ${[15,38,61].map((x,i)=>`<g transform="translate(${x} ${i===1?0:4})">
    <path d="M0 22h17l-3 12H3z" fill="#d88348"/><rect x="-1" y="20" width="19" height="4" rx="1.5" fill="#f1b376"/>
    <path d="M8 20V9" stroke="#37654a" stroke-width="2"/>
    <path d="M8 17Q-2 18-3 7Q7 7 8 17" fill="#639655" stroke="#426c37"/>
    <path d="M8 13Q7 2 19 2Q19 12 8 13" fill="#31845f" stroke="#286341"/>
   </g>`).join('')}
  </g>
  <circle cx="94" cy="22" r="15" fill="#fffcf0" stroke="#a36616" stroke-width="2.5"/>
  <path d="M94 13v9l6 4" fill="none" stroke="#8b5007" stroke-width="3" stroke-linecap="round"/>
 </svg>
 <span>ساحة الانتظار</span>
</button>`;
const planSvg=`<svg class="fm-svg" viewBox="0 0 ${W} ${H}" dir="ltr" role="group" aria-label="مخطط المزرعة التفاعلي" xmlns="http://www.w3.org/2000/svg">
 <defs>
  <pattern id="fmRow" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(-21)"><path d="M0 3h10" stroke="#356e57" stroke-opacity=".14" stroke-width="1.35"/></pattern>
  <pattern id="fmDot" patternUnits="userSpaceOnUse" width="11" height="11" patternTransform="rotate(-21)"><circle cx="5" cy="5" r="2.2" fill="#0f533c" fill-opacity=".24"></circle></pattern>
  <pattern id="fmWater" patternUnits="userSpaceOnUse" width="18" height="9"><path d="M0 4q4 -4 9 0t9 0" stroke="#287ca1" stroke-width="1.5" fill="none" opacity=".36"></path></pattern>
  <pattern id="fmGlass" patternUnits="userSpaceOnUse" width="16" height="10" patternTransform="rotate(-23)"><path d="M0 0v10h16V0" fill="none" stroke="white" stroke-width="2.5" opacity=".53"></path></pattern>
 </defs>
 <g class="fm-world">
  <g class="fm-ground" stroke-linejoin="round">
   <polygon points="${outline}" fill="#a48a57" opacity=".18" transform="translate(3 5)" stroke="#a48a57" stroke-width="6"></polygon>
   <polygon points="${outline}" fill="#eee5d1" stroke="#b4a67d" stroke-width="2"></polygon>
   <path d="${paths}" stroke="#d6cbaf" stroke-width="10" fill="none"/>
   <path d="${paths}" stroke="#fffcf0" stroke-width="7" fill="none"/>
  </g>
  <g class="fm-vacant" pointer-events="none"></g><g class="fm-shapes"></g><g class="fm-captions" aria-hidden="true" pointer-events="none"></g><g class="fm-handles"></g>
 </g>
</svg>`;
const turn=(a,b,p)=>(b[0]-a[0])*(p[1]-a[1])-(p[0]-a[0])*(b[1]-a[1]);
function within(p,ring){
 let inside=false;
 for(let i=0;i<ring.length;i++){
  const a=ring[i],b=ring[(i+1)%ring.length];
  if((a[1]>p[1])!==(b[1]>p[1])&&p[0]<(b[0]-a[0])*(p[1]-a[1])/(b[1]-a[1])+a[0])inside=!inside;
 }
 return inside;
}
function intersectsEdges(p,q){
 return p.some((a,i)=>q.some((c,j)=>{
  const b=p[(i+1)%p.length],d=q[(j+1)%q.length];
  return turn(a,b,c)*turn(a,b,d)<0&&turn(c,d,a)*turn(c,d,b)<0;
 }));
}
function crossesBed(points,zones){
 return zones.some(z=>isBed(z)&&(intersectsEdges(points,z.points)||points.some(p=>within(p,z.points))||z.points.some(p=>within(p,points))));
}
export function mount(host,io){
 const el=document.createElement('div');el.className='fm';
 const sketch=io.sketch,layout=sketch&&window.NurseryAtlas.layout[sketch.site];
 const [ox,oy,w,hgt]=sketch?.box||[0,0,840,600],unit=sketch?Math.min(810/w,580/hgt):1;
 const W=sketch?w*unit+20:840,H=sketch?hgt*unit+20:600;
 const project=([x,y])=>[10+(x-ox)*unit,10+(y-oy)*unit];
 host.replaceChildren(el);
 el.innerHTML=`<section class="fm-title panel">
  <div class="fm-identity"><h1 id="farmTitle"></h1><span class="fm-building" hidden>الهيج تحت الإنشاء</span><p class="fm-desc"></p></div>
  <div class="fm-line"><div class="fm-location"></div><button data-do="profile" class="fm-text">${edit} بيانات المزرعة</button><button class="fm-sync" data-do="refresh"></button></div>
  <div class="fm-data" hidden></div>
 </section>
 <div class="fm-overview" hidden></div>
 <div class="fm-work">
  <section class="fm-board">
   <div class="fm-top">
    <div class="fm-modes" role="group" aria-label="عرض الخريطة">${Object.entries(layersAr).map(([k,t])=>`<button data-layer="${k}">${icon(modes[k])}<span>${t}</span></button>`).join('')}</div>
    <div class="fm-row">
     <label class="fm-search">${glass}<input type="search" placeholder="رقم الحوض، اسمه، المحتوى أو الصنف" aria-label="بحث في الخريطة"></label>
    </div>
    <div class="fm-legend" role="group" aria-label="تصفية المساحات"></div>
    <div class="fm-receipt" hidden aria-live="polite"></div>
   </div>
   <div class="fm-measures" hidden></div>
   <div class="fm-frame"><div class="fm-canvas">
    ${planSvg}
    ${yardMark}
    <div class="fm-zoom"><button data-do="in" aria-label="تكبير">+</button><button data-do="out" aria-label="تصغير">−</button><button data-do="fit" aria-label="عرض المخطط كاملا">${fit}</button></div>
    <span class="fm-stamp">حدود تقريبية</span>
    <div class="fm-drawing" hidden></div>
    <button class="fm-preview" data-do="detail" hidden></button>
   </div>
   <div class="yard-tray"><div class="fm-staging fs-card" hidden></div>
   <div class="yard-stock" hidden>
    <div><output aria-live="polite"></output><button data-stop type="button" hidden>إلغاء</button></div>
    <div><button data-step="1" aria-label="الصنف السابق" type="button">›</button><div class="yard-rail"></div><button data-step="-1" aria-label="الصنف التالي" type="button">‹</button></div>
   </div></div></div>
   <p class="fm-hint" hidden>اختر ساحة الانتظار لتجربة التوزيع. تعود الكميات الافتراضية عند إعادة تحميل الصفحة.</p>
  </section>
  <aside class="fm-side">
   <section class="panel fm-detail" tabindex="-1"></section>
   <section class="panel fm-report"></section>
   <section class="panel fm-picker">
    <div class="fm-head"><h3>المساحات <bdi id="farmMatches"></bdi></h3></div>
    <div class="fm-list"></div>
   </section>
  </aside>
 </div>
 <div class="fm-message" role="status" aria-live="polite"></div>`;
 const q=s=>el.querySelector(s),svg=q('.fm-svg'),world=q('.fm-world'),shapes=q('.fm-shapes'),handles=q('.fm-handles'),detail=q('.fm-detail'),report=q('.fm-report');
 const legend=q('.fm-legend'),search=q('input'),notice=q('.fm-message'),drawing=q('.fm-drawing');
 let filter='';
 if(sketch){
  el.classList.add('fm-secondary');
  svg.setAttribute('viewBox','0 0 '+W+' '+H);
  const ground=q('.fm-ground');
  ground.setAttribute('transform','translate('+(10-ox*unit)+' '+(10-oy*unit)+') scale('+unit+')');
  ground.innerHTML=`<polygon points="${sketch.border}" fill="#eee5d1" stroke="#a39b7c" stroke-width="${2/unit}"/><path d="${sketch.roads}" fill="none" stroke="#fffdf5" stroke-width="${layout.radius*.42}" stroke-linecap="round"/><g fill="#c5b99c">${sketch.other}${window.NurseryAtlas.surroundings(sketch)}</g>`;
 }
 let totals,current,plan,groups,all,model,shown=[],layer='use',selected='',draft=null,timer,removed=false;
 const trials=io.sampleHistory||[];
 let samples=trials.at(-1)?.after||example(),planner;
 let demo=!sketch&&new URL(location.href).searchParams.get('sample')==='1',focusPlant='',pin=mapUrl(io.suggestion),removing=false;
 function modeUrl(){
  if(typeof history==='undefined'||!active())return;
  const url=new URL(location.href);
  if(demo)url.searchParams.set('sample','1');else url.searchParams.delete('sample');
  if(url.href!==location.href)history.replaceState(history.state,'',url);
 }
 const active=()=>!removed&&io.active();
 const status=t=>{clearTimeout(timer);notice.textContent=t;timer=setTimeout(()=>{notice.textContent=''},4900)};
 const get=()=>all.find(v=>v.z.id===selected);
 const readOnly=()=>!!(io.readOnly||current?.readOnly);
 function canCount(a){
  if(!a||demo||readOnly()||typeof io.count!=='function')return false;
  const {z,g}=a;
  if(z.demo||z.readOnly||g?.trial||g?.readOnly)return false;
  if(isBed(z))return !!plan.profile.site&&plan.profile.site.length<=42;
  return (isLive(g)||(!z.link&&z.number))&&(!g||g.location.length<=42);
 }
 const filtered=()=>search.value.trim()||filter;
 function plantRows(a){
  return (isLive(a.g)||a.z.demo)?a.valid.filter(r=>!r.unconfirmed&&clean(r.name)===clean(focusPlant)):[];
 }
 function stockLabel(a){
  if(!focusPlant)return a.total;
  const rows=plantRows(a),qty=rows.reduce((sum,r)=>sum+r.qty,0);
  return rows.length?(rows[0].area?area(qty):fmt(qty)+' شتلة'):'';
 }
 function matches(a){
  if(focusPlant&&layer==='stock')return (!filter||filter===a.stock)&&plantRows(a).length>0;
  const terms=layer==='stock'?a.stockTerms:a.terms;
  return (!filter||filter===a[layer])&&clean(search.value).split(/\s+/).every(w=>terms.includes(w));
 }
 function reset(){focusPlant=search.value=filter=''}
 function update(){
  if(!active())return;
  current=io.state();
  plan=farmPlan(current.plan);
  if(plan.exampleRemoved&&trials.length){trials.length=0;samples=example()}
  if(plan.exampleRemoved&&demo){planner?.close();demo=false;reset();selected='';transform(1,0,0);modeUrl()}
  // Examples use only the drawing, private bed labels and local fixtures.
  // Real counts, movements, photos and capacities are never passed to the example.
  if(demo){
   const zones=samples.plan.zones.map(z=>{
    const label=plan.zones.find(v=>v.id===z.id)?.name;
    return label?{...z,name:label}:z;
   });
   model=null;q('.fm-staging').hidden=true;q('.fm-staging').replaceChildren();q('.fm-overview').hidden=true;q('.fm-overview').replaceChildren();q('.fm-overview').onclick=null;
   groups=new Map();all=analyze({...samples.plan,zones},samples.groups);
  }else{
   groups=sources(current,io);model=farmSummary(current,io,groups);all=model.all;
   const overview=q('.fm-overview');overview.hidden=false;
   showFarm(overview,model,{...io.actions,searchYard:()=>openYard(clean(search.value)&&yardItems(search.value).length?search.value:''),
    go(key){
     if(!active()||demo)return;
     if(key==='inventory'&&io.forms)return io.forms();
     io.actions.go?.(key);
    },
    bed(id){if(!draft&&!demo){reset();layer='stock';pick(id,true,true)}}
   });
   const staging=q('.fm-staging');
   staging.replaceChildren(overview.querySelector('.yard-card'));
   staging.hidden=false;
   staging.onclick=e=>{
    if(draft)return status('أكمل الرسم أو ألغ التعديل أولا.');
    overview.onclick(e);
   };
  }
  totals=demo?null:survey(sketch,unit,project,plan,all,(p,zones)=>zones.some(z=>intersectsEdges(p,z.points)||p.some(v=>within(v,z.points))||z.points.some(v=>within(v,p))));
  const panel=q('.fm-measures');
  panel.hidden=!totals;
  if(totals){
   const stat=(t,n,color)=>`<span>${dot(color)}${t}<bdi>${area(n)}</bdi></span>`;
   panel.innerHTML=stat(plan.profile.area?'المزرعة (يدوي)':'المزرعة',totals.land,'#ad9160')+stat('الأحواض',totals.beds,uses.grow[1])+
    (totals.glass?stat('محمية ضمن الأحواض',totals.glass,'#268999'):'')+
    (totals.bare?stat('أرض خالية',totals.bare,'#e4b44f'):'')+
    '<small>تقديرات من صور Google Earth وحدود الرسم. الأولوية للقياس اليدوي.</small>';
  }
  el.classList.toggle('fm-demo',demo);
  const exampleAction=demo&&!readOnly()?'<button data-do="delete-example">حذف البيانات الافتراضية</button>':'';
  const switchMode=sketch||plan.exampleRemoved?'':`<div><button data-do="toggle-demo"${demo?'':' aria-label="تجربة بيانات افتراضية"'}>${demo?'عرض البيانات الفعلية':'تجربة<span> بيانات افتراضية</span>'}</button>${exampleAction}</div>`;
  const count=all.filter(a=>isBed(a.z)).length;
  q('.fm-data').hidden=!switchMode;
  q('.fm-data').innerHTML=(demo?'<strong>بيانات افتراضية مستقلة عن الجرد الفعلي</strong>':'')+switchMode;
  q('.fm-line > [data-do=profile]').hidden=demo||readOnly();
  q('.fm-hint').hidden=!demo;

  const p=plan.profile;
  io.siteReport?.(p.site,demo);
  const site=window.NurseryAtlas.title(p.site),name=window.NurseryAtlas.title(p.title||p.site);
  const title=q('#farmTitle');
  title.textContent=(name!==site?name+' · ':'')+fmt(count)+' حوض';
  title.dataset.site=name===site?name+' · ':'';
  title.setAttribute('aria-label',name+' · '+fmt(count)+' حوض');
  q('.fm-building').hidden=(sketch?.site||p.site)!=='مزرعة الهيج';
  const url=mapUrl(p.mapUrl)||pin;
  q('.fm-location').innerHTML=url?`<a href="${h(url)}" target="_blank" rel="noopener noreferrer">${icon('M20 10q0 5-8 12Q4 15 4 10a8 8 0 0 1 16 0M15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0')} خرائط Google</a>${!p.mapUrl?'<button class="fm-text" data-do="save-pin">حفظ موقع المزرعة</button>':''}`:'';
  q('.fm-desc').textContent=demo?'':[p.info,!totals&&p.area?'المساحة المدخلة '+area(p.area):'',p.entry?'الوصول من '+p.entry:''].filter(Boolean).join(' · ');
  q('.fm-sync').hidden=demo;
  q('.fm-sync').innerHTML=!current.online?'دون اتصال · إعادة المحاولة':!current.loaded?'جار تحديث البيانات…':'<span>تحديث</span> ↻';
  q('.fm-sync').setAttribute('aria-label',current.online&&current.loaded?'تحديث البيانات':q('.fm-sync').textContent);
  if((demo||readOnly())&&q('[data-do=save-pin]'))q('[data-do=save-pin]').hidden=true;
  if(!draft)render();
 }
 function yardItems(query){
  const rows=demo?samples.waiting.filter(r=>r.qty>0):[...model.waiting,...model.staged];
  const words=clean(query).split(/\s+/);
  return rows.filter(r=>rowMatches(r,words));
 }
 function transferActions(preferredBed){
  return {...io.actions,preferredBed,bed(id){if(active()&&!demo){reset();layer='stock';pick(id,true,true)}}};
 }
 const draggable=()=>!demo&&!draft&&!readOnly()&&model?.loaded&&!model.pending&&!model.offline&&!!io.actions.assign;
 const stockDock=yard(q('.fm-frame'),(row,id)=>{
  if(!active()||!draggable()||!model.waiting.includes(row))return;
  const bed=model.beds.find(a=>a.z.id===id);
  if(bed)distribute(model,transferActions(bed.z.number),row);
  else status('اختر حوضا مرقما للتوزيع.');
 });
 function openYard(query='',preferredBed=''){
  stockDock.cancel();
  if(draft){status('أكمل رسم المساحة أو ألغ الرسم لفتح ساحة الانتظار.');return}
  if(!demo)return showList(model,transferActions(preferredBed),'waiting',query,preferredBed?'ready':'waiting');
  if(planner?.open)return;
  planner=planDistribution({samples,zones:all.map(a=>a.z),preferred:yardItems(query)[0]?.key,modal:io.actions.modal,
   apply(entry){if(active()&&demo){trials.push(entry);replayTrial()}},undo:()=>undoTrial(false)});
 }
 function replayTrial(){
  samples=trials.at(-1)?.after||example();
  reset();selected='';layer=trials.length?'stock':'use';transform(1,0,0);update();
  q('.fm-board').scrollIntoView({block:'nearest'});
 }
 function undoTrial(restart){
  if(!active()||!demo||!trials.length)return;
  if(restart)trials.length=0;else trials.pop();
  replayTrial();
  status(restart?'عادت الشتلات الافتراضية إلى ساحة الانتظار.':'تراجعت عن آخر توزيع تجريبي.');
 }
 function receipt(){
  const panel=q('.fm-receipt'),last=demo&&trials.at(-1);
  panel.hidden=!last;
  if(!last){panel.replaceChildren();return}
  const left=samples.waiting.find(r=>r.key===last.key).qty;
  panel.innerHTML=`<div><strong>تم توزيع ${fmt(last.qty)} شتلة · ${h(last.name)}</strong><span>المتبقي من الصنف في الساحة ${fmt(left)}</span></div>
   <div>${last.parts.map(p=>`<button type="button" data-jump="main-${p.number}">حوض ${p.number} <bdi>+${fmt(p.qty)}</bdi></button>`).join('')}</div>
   <div><button type="button" data-do="trial-more">العودة للساحة</button>
   <button type="button" data-do="trial-undo">تراجع عن آخر توزيع</button>
   ${trials.length>1?'<button type="button" data-do="trial-reset">إعادة التجربة</button>':''}</div>`;
 }
 function render(){
  receipt();
  shown=all.filter(matches);
  search.placeholder=layer==='stock'?'اسم النبات أو رقم الحوض':layer==='plan'?'الاستخدام المقترح أو الحوض':'رقم الحوض، اسمه أو محتواه';
  if(!shown.some(r=>r.z.id===selected))selected='';
  for(const b of el.querySelectorAll('[data-layer]'))b.setAttribute('aria-pressed',String(layer===b.dataset.layer));
  const set=layers[layer];
  const kinds=Object.keys(set).filter(k=>all.some(a=>a[layer]===k)||k===filter);
  const buttons=kinds.length===1&&!filter?`<span>${dot(set[kinds[0]][1])}${set[kinds[0]][0]} <bdi>${all.length}</bdi></span>`:
   ['',...kinds].map(k=>`<button type="button" data-filter="${k}" aria-pressed="${filter===k}">${k?dot(set[k][1])+set[k][0]:'الكل'} <bdi>${k?all.filter(a=>a[layer]===k).length:all.length}</bdi></button>`).join('');
  if(legend.innerHTML!==buttons){
   const focus=legend.contains(document.activeElement);
   legend.innerHTML=buttons;
   if(focus)legend.querySelector('[aria-pressed=true]')?.focus({preventScroll:true});
  }
  drawShapes();paintDetails();paintStats();
  q('#farmMatches').textContent=shown.length+(filtered()?' / '+all.length:'');
  q('.fm-list').innerHTML=shown.map(a=>`<button data-pick="${h(a.z.id)}" aria-pressed="${selected===a.z.id}">${dot(set[a[layer]][1])}<strong>${h(label(a.z))}</strong><small>${h(summary(a))}${a.metres?'<br><bdi>'+measure(a)+'</bdi>':''}</small></button>`).join('')||'<p>لا توجد مساحة مطابقة. <button data-do="clear" class="fm-text">مسح البحث</button></p>';
  const pending=!draft&&clean(search.value)?yardItems(search.value):[];
  const ready=(model?.waiting||[]).filter(r=>!r.unconfirmed&&r.available>0);
  stockDock.update(pending.length?ready.filter(r=>pending.includes(r)):ready,draggable());
  const yard=q(demo?'.fm-yard':'.fm-staging .yard-card');
  if(!demo){
   let badge=yard.querySelector('.yard-match');
   if(!badge){badge=document.createElement('strong');badge.className='yard-match';yard.querySelector('.fs-wait').append(badge)}
   badge.textContent=pending.length?'عرض نتائج البحث · '+fmt(pending.length):'';
  }
  yard.classList.toggle('has-hit',!!pending.length);
  yard.title=pending.length?'بنود مطابقة في ساحة الانتظار · '+fmt(pending.length):demo?'توزيع الشتلات الافتراضية على الأحواض':'عرض نباتات المزرعة التي لم يحدد لها حوض';
  if(pending.length)detail.insertAdjacentHTML('afterbegin','<button class="fm-text" data-do="waiting">في ساحة الانتظار · '+fmt(pending.length)+' بند ←</button>');
  q('.fm-stamp').textContent=(filtered()?shown.length+' / '+all.length+' · ':'')+'حدود تقريبية';
 }
 function measure(a){return a.metres?(a.estimate?'≈ ':'')+area(a.metres):''}
 function summary(a){
  if(layer==='use'&&a.covered)return 'زراعة وبيوت محمية';
  if(layer==='use'&&a.bare)return 'أرض خالية';
  if(demo&&layer==='use')return a.z.scenario?.title||uses[a.use][0];
  if(layer==='stock'&&a.valid.length&&a.stock!=='check')return stockLabel(a);
  if(layer==='space'&&remaining(a)!=null)return area(remaining(a))+' متاحة';
  if(layer==='plan'&&a.z.next)return a.z.next;
  return layers[layer][a[layer]][0];
 }
 function captions(){
  if(sketch)return;
  const result=[];
  const slots=[[8,369,85],[4,527,179],[2,688,302],[10,98,386],[12,200,506],[14,618,548]];
  const short=(v,n)=>v.length>n?v.slice(0,n-1)+'…':v;
  for(const [number,tx,ty] of slots){
   const a=shown.find(a=>a.z.id==='main-'+number);
   if(!a)continue;
   const z=a.z;
   if(!z.name&&!a.g&&!z.next&&a.use==='?'&&a.space==='?')continue;
   const [x,y]=center(z.points);
   const top=focusPlant||(layer==='stock'&&a.valid.length===1?a.valid[0].name:z.name||label(z));
   const text=layer==='use'&&a.use==='open'&&remaining(a)!=null?summarySpace(a)+' متاحة':layer==='use'&&a.valid.length&&a.stock!=='check'?a.total:layer==='use'&&a.use==='?'?'حوض '+z.number:summary(a);
   const angle=Math.atan2(ty-y,tx-x);
   result.push(`<g><path d="M${x+Math.cos(angle)*21} ${y+Math.sin(angle)*21} L${tx} ${ty}" fill="none" stroke="#648e77" stroke-width="1.6"></path>
    <g transform="translate(${tx} ${ty})">
     <rect x="-91" y="-32" width="182" height="64" rx="15" fill="#fff" stroke="#cadbcf"></rect>
     <rect x="81" y="-17" width="5" height="34" rx="2.5" fill="${layers[layer][a[layer]][1]}"></rect>
     <text direction="rtl" text-anchor="middle" font-size="18" font-weight="700" fill="#173f33" y="-5">${h(short(top,16))}</text>
     <text direction="rtl" text-anchor="middle" font-size="16" fill="#366c55" y="19">${h(short(text,19))}</text>
    </g></g>`);
  }
  q('.fm-captions').innerHTML=result.join('');
 }
 function drawShapes(){
  const order=all.filter(a=>a.z.id!==draft?.id);
  const tiles=order.map(a=>{
   const z=a.z,k=a[layer],color=layers[layer][k][1],on=selected===z.id,hit=shown.includes(a),[x,y]=center(z.points);
   const pos=Number(z.number)-1,anchor=layout?.anchors&&layout.labels[pos];
   const [lx,ly]=anchor?project(anchor):[x,y];
   const tagScale=sketch?Math.min(1,layout.radius*unit/21):1;
   const code=z.number||z.code,unverified=!z.number,wide=Math.min(86,Math.max(41,code.length*15+10));
   const received=demo&&trials.at(-1)?.parts.find(p=>p.number===z.number);
   const desc=h(label(z)+' · '+summary(a)+(a.metres?' · '+measure(a):'')+(received?' · من الساحة '+received.qty+' شتلة':''));
   const points=pointString(z.points);
   return `<g data-zone="${h(z.id)}" ${isBed(z)?'data-bed="'+h(z.number)+'"':''} role="button" tabindex="${hit&&!draft?'0':'-1'}" aria-label="${desc}" aria-pressed="${on}" class="fm-zone${hit?'':' dim'}${received&&hit&&layer==='stock'?' fm-received':''}">
    <title>${desc}</title>
    <polygon points="${points}" fill="${color}" class="fm-shape"></polygon>
    <polygon points="${points}" fill="url(#${a.use==='water'?'fmWater':a.use==='shade'?'fmGlass':a.use==='grow'||a.use==='prop'?'fmDot':'fmRow'})" stroke="none"></polygon>
    ${layer==='use'&&a.roofs?a.roofs.map(r=>`<polygon points="${pointString(r)}" fill="#298a99" stroke="white" stroke-width="1.4"/><polygon points="${pointString(r)}" fill="url(#fmGlass)"/>`).join(''):''}
    ${anchor?`<path d="M${x} ${y}L${lx} ${ly}" fill="none" stroke="#245c49" stroke-width="1.2" pointer-events="none"/><circle cx="${x}" cy="${y}" r="2.2" fill="#245c49"/>`:''}
    <g transform="translate(${lx} ${ly}) scale(${tagScale})" class="fm-tag"><rect x="${-wide/2}" y="-20" width="${wide}" height="40" rx="18" ${unverified?'stroke-dasharray="3 2"':''}></rect>
    <text text-anchor="middle" y="9" font-size="${code.length>5?16:25}" font-weight="700">${h(code)}</text></g>
   </g>`;
  });
  q('.fm-vacant').innerHTML=totals&&layer==='use'&&!draft&&!filtered()?totals.vacant.map(r=>`<polygon points="${pointString(r)}" fill="#f5d884" stroke="#b2832d" stroke-dasharray="4 3"/>`).join(''):'';
  shapes.innerHTML=tiles.join('');captions();
  shapes.style.opacity=draft?'.52':'1';
 }
 function manageMap(a){
  if(demo||readOnly())return '';
  const z=a?.z,bed=z&&isBed(z),retired=plan.retired?.length||0;
  const open=detail.querySelector('.fm-bed-tools[open]')?.dataset.zoneId===(z?.id||'');
  return `<details class="fm-bed-tools" data-zone-id="${h(z?.id||'')}" ${open?'open':''}>
   <summary>${icon('M4 7h8m4 0h4M4 17h3m4 0h9M16 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0M11 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0')} إدارة الخريطة</summary>
   <div class="fm-actions">
    ${z&&!z.readOnly?`${bed?'':'<button type="button" data-do="edit">'+edit+(z.changed?' تعديل البيانات':' تعريف المساحة')+'</button>'}
     <button type="button" data-do="shape">تعديل الحدود</button>
     ${bed?'<button type="button" data-do="retire" class="fm-delete">حذف الحوض</button>':''}`:''}
    <button type="button" data-do="newBed">＋ إضافة حوض</button>
    <button type="button" data-do="draw">＋ رسم مساحة</button>
    ${retired?'<button type="button" data-do="restoreBeds">استعادة حوض ('+retired+')</button>':''}
   </div>
  </details>`;
 }
 function paintDetails(){
  const a=get(),preview=q('.fm-preview');
  preview.hidden=!a;
  if(!a){
   const picks=demo&&layer==='use'?shown:[];
   const important=demo||layer!=='use'?[]:shown.filter(a=>isBed(a.z)&&(a.z.name||a.automatic)).sort((a,b)=>(b.last||'').localeCompare(a.last||'')).slice(0,4);
   const hint=layer==='use'&&shown.some(canCount)?'اختر رقم الحوض لعرض رصيده أو بدء الجرد.':hints[layer];
   detail.innerHTML=`<div class="fm-head"><h3>${layersAr[layer]}</h3></div>
    <p>${shown.length?hint:'لا توجد نتائج مطابقة على المخطط.'}</p>
    ${manageMap()}
    ${picks.length?`<div class="fm-quick fm-cases">${picks.map(a=>`<button data-jump="${a.z.id}">${dot(layers.stock[a.stock][1])}<bdi>${a.z.number}</bdi><span>${h(a.z.scenario?.title||a.z.name)}</span><small>${h(a.total!=='—'?a.total:a.space==='free'?summarySpace(a):layers.stock[a.stock][0])}</small></button>`).join('')}</div>`:''}
    ${important.length?'<div class="fm-quick">'+important.map(a=>`<button data-jump="${h(a.z.id)}">${dot(layers.stock[a.stock][1])}${h(label(a.z))}<small>${h(a.automatic&&a.stock==='live'?a.total:layers.stock[a.stock][0])}</small></button>`).join('')+'</div>':''}`;
   return;
  }
  const {z,g,rows}=a;
  const bed=isBed(z),countable=canCount(a),editable=!demo&&!readOnly()&&!z.readOnly;
  preview.textContent=label(z)+' · '+(a.valid.length&&layer==='use'&&a.stock!=='check'?a.total:summary(a))+(a.metres?' · '+measure(a):'')+' ‹';
  detail.innerHTML=`<div class="fm-head"><h3>${h(label(z))}</h3>${bed&&editable?'<button type="button" data-do="edit" class="fm-text fm-rename" aria-haspopup="dialog">'+edit+' تعديل الحوض</button>':''}<button data-do="close" aria-label="إغلاق التفاصيل" class="fm-close">×</button></div>
  ${bed&&countable?`<button type="button" class="fm-start-count" data-do="count" aria-haspopup="dialog" aria-label="بدء جرد الحوض ${h(z.number)}">${icon('M8 5H5v16h14V5h-3M9 3h6v4H9zM8 13l3 3 5-5')} بدء جرد الحوض</button>`:''}
  ${bed&&!demo&&model.waiting.some(r=>!r.unconfirmed&&r.available>0)?'<button type="button" data-do="yardToBed" class="yard-allocate">توزيع من الساحة إلى حوض '+h(z.number)+'</button>':''}
  ${manageMap(a)}
  <div class="fm-tags"><span>${dot(uses[a.use][1])}${(a.bare?'أرض خالية':uses[a.use][0])}</span><span>${dot(usage[a.space][1])}${usage[a.space][0]}${a.space==='part'&&z.percent?' · '+h(z.percent)+'%':''}</span>${a.metres?'<span>'+(a.estimate?'تقديري ':'مدخل يدويا ')+area(a.metres)+'</span>':z.area?'<span>'+area(z.area)+'</span>':''}</div>
  ${a.visual?'<small>حسب الصورة · '+(a.covered?a.roofs.length+' بيوت محمية ≈ '+area(a.covered)+' ضمن الحوض':a.bare?'أرض خالية':uses[a.use][0])+' · يحتاج تحقق ميداني</small>':''}
  ${demo&&z.scenario?`<section class="fm-scenario"><strong>${h(z.scenario.title)}</strong><p>${h(z.scenario.detail)}</p><div>${z.scenario.facts.map(([text,value])=>`<span>${h(text)}<bdi>${h(value)}</bdi></span>`).join('')}</div></section>`:''}
  ${a.space==='check'?'<p class="fm-alert">راجع حالة المساحة، يوجد رصيد أو حركة تحتاج إلى تحقق.</p>':''}
  ${z.content?'<p><strong>المحتوى الحالي</strong> '+h(z.content)+'</p>':''}
  ${z.next?'<p><strong>الاستخدام المقترح</strong> '+h(z.next)+'</p>':''}
  ${remaining(a)!=null?'<p><strong>المتاح للاستخدام</strong> '+area(remaining(a))+'</p>':''}
  <div class="fm-stockhead"><strong>${demo?'محتوى المثال':'النباتات في الحوض'}</strong>${demo?'<small>بيانات افتراضية</small>':bed||!editable?'':`<button class="fm-text" data-do="link">${z.link?'تعديل الربط':'ربط بالجرد'}</button>`}</div>
  ${demo?(g?'':'<small>لا توجد نباتات في هذه المساحة.</small>'):a.automatic?'':g?`<p>${h(g.location)} · ${h(g.title)} ${g.book?'· جرد سابق من '+h(g.book):''}</p>`:
  '<p>'+ (z.link?'راجع الربط السابق في بيانات المساحة.':isBed(z)?'بانتظار اعتماد جرد هذا الحوض.':'لم يربط بجرد حتى الآن.')+'</p>'}
  ${a.automatic?'<small class="fm-linked">متصل بالجرد المعتمد وحركة المخزون</small>':''}
  ${a.last?'<small>آخر سجل في '+h(a.last)+'</small>':''}
  ${a.stock==='check'&&g?'<p class="fm-alert">توجد حركة بلا جرد أساس أو فروقات تحتاج إلى مراجعة.</p>':''}
  ${rows.length?`<div class="fm-stockrows">${rows.map((r,i)=>{
   const src=io.photo(r.name,demo);
   const trace=!demo&&isLive(g)&&r.item&&io.actions.balance?`<button type="button" class="fm-text" data-do="balance" data-row="${i}" aria-label="تفاصيل الرصيد · ${h(r.name)} · ${h(r.spec)}">تفاصيل الرصيد</button>`:'';
   return `<div>${src?'<img alt="" loading="lazy" src="'+h(src)+'">':''}<span>${h(r.name)}<small>${h(r.spec)}${r.held&&!r.unconfirmed?' · محجوز '+fmt(r.held):''}</small>${trace}</span><bdi>${r.unconfirmed?'للمراجعة':r.qty==null?a.stock==='waiting'?'بانتظار الاعتماد':'غير محدد':r.area?area(r.qty):fmt(r.qty)}</bdi></div>`;
  }).join('')}</div>`:''}
  ${!bed&&countable?'<button type="button" class="fm-text" data-do="count">فتح نموذج الجرد ←</button>':''}
  ${z.changed?'<small>آخر تعديل للمساحة · '+h(z.changed)+'</small>':''}`;
 }
 function paintStats(){
  const m=stats(all),known=all.filter(a=>a.use!=='?'),links=all.filter(a=>isBed(a.z)&&isLive(a.g)).length;
  const keys=Object.keys(uses).filter(k=>known.some(a=>a.use===k));
  const available=all.filter(a=>a.space==='free'||a.space==='part').sort((a,b)=>(remaining(b)||0)-(remaining(a)||0));
  const proposals=all.filter(a=>a.plan==='proposed'),noPlan=available.filter(a=>a.plan==='opportunity');
  const row=(a,desc)=>`<button class="fm-use fm-slot" data-pick="${h(a.z.id)}">${dot(layers[layer][a[layer]][1])}<span>${h(label(a.z))}</span><bdi>${h(desc)}</bdi></button>`;
  const heading=text=>`<div class="fm-head"><h3>${text}</h3></div>`;
  const linked=demo?'<small>أرقام افتراضية لتجربة الخريطة</small>':`<small>${links} من ${all.filter(a=>isBed(a.z)).length} من الأحواض مرتبطة بالجرد${model.pending?' · بانتظار المزامنة، تظهر الأرصدة المعتمدة فقط':''}</small>`;
  if(layer==='plan'){
   report.innerHTML=heading('الاستخدامات المقترحة · '+proposals.length)+`<div class="fm-index">${proposals.map(a=>row(a,a.z.next)).join('')||'<p>لتسجيل خطة، اختر المساحة ثم أدخل الاستخدام المقترح في بياناتها.</p>'}</div>`+
    (noPlan.length?heading('متاحة بلا خطة · '+noPlan.length)+noPlan.map(a=>row(a,summarySpace(a))).join(''):'');
   return;
  }
  if(layer==='stock'){
   const index=new Map();
   for(const a of all){
    if(!demo&&(!isBed(a.z)||!isLive(a.g)))continue;
    for(const r of a.valid){
     if(r.unconfirmed)continue;
     const key=JSON.stringify([clean(r.name),!!r.area]);
     if(!index.has(key))index.set(key,{name:r.name,area:r.area,qty:0,ids:new Set()});
     const entry=index.get(key);entry.qty+=r.qty;entry.ids.add(a.z.id);
    }
   }
   const list=[...index.values()].sort((a,b)=>Number(!!a.area)-Number(!!b.area)||b.qty-a.qty);
   report.innerHTML=heading('دليل النباتات · '+list.length)+
    (list.length?`<small>${demo?'كميات افتراضية':'الأرصدة المعتمدة فقط، دون الجرد السابق'} · اختر الاسم لإظهار الأحواض</small>
    <div class="fm-index">${list.map(v=>`<button class="fm-use" data-plant="${h(v.name)}" aria-pressed="${clean(focusPlant)===clean(v.name)}">
    <span>${h(v.name)}</span><small>${v.ids.size>1?v.ids.size===2?'حوضان':v.ids.size+' أحواض':''}</small><bdi>${v.area?area(v.qty):fmt(v.qty)}</bdi></button>`).join('')}</div>`:
    '<p>تظهر النباتات وكمياتها تلقائيا بعد اعتماد جرد الحوض.</p>')+linked;
   return;
  }
  const meter=m.known?`<div class="fm-bar" aria-hidden="true"><div style="width:${m.used}%"></div></div>
   <p>المستغل <bdi>${fmt(m.used)}%</bdi> من ${area(m.known)} مقيمة. المتبقي ${area(m.available)}.</p>`:'<p>تحتسب النسبة للمساحات التي سجلت مساحتها ودرجة استغلالها فقط.</p>';
  report.innerHTML=heading(layer==='use'?'ملخص المزرعة':'المتاح للاستخدام')+`
   <div class="fm-nums"><div><bdi>${known.length}/${all.length}</bdi>محدد الاستخدام</div><div><bdi>${m.free}</bdi>فارغة</div><div><bdi>${m.partial}</bdi>متاحة جزئيا</div></div>
   ${meter}
   ${!demo&&plan.profile.area&&m.measured>plan.profile.area?'<p class="fm-alert">مجموع المساحات المدخلة يتجاوز مساحة المزرعة.</p>':''}
   ${layer==='space'?'<div class="fm-index">'+(available.map(a=>row(a,summarySpace(a))).join('')||'<p>لم تسجل مساحات متاحة حتى الآن.</p>')+'</div>':
    keys.map(k=>{const arr=known.filter(a=>a.use===k),sum=arr.reduce((t,a)=>t+Number(a.metres||a.z.area||0),0);
     return `<button class="fm-use" data-use="${k}">${dot(uses[k][1])}${uses[k][0]}<bdi>${arr.length}${sum?' · '+(arr.some(a=>a.estimate)?'≈ ':'')+area(sum):''}</bdi></button>`}).join('')}
   ${linked}`;
 }
 function summarySpace(a){return remaining(a)!=null?area(remaining(a)):usage[a.space][0]}

 const field=(t,name,value='',opts='')=>`<label>${t}<input name="${name}" value="${h(value)}" ${opts}></label>`;
 const base=()=>({version:2,profile:plan.profile,zones:plan.zones,retired:plan.retired||[],...(plan.exampleRemoved?{exampleRemoved:true}:{}),...(plan.previousLayout?{previousLayout:plan.previousLayout}:{})});
 async function deleteExample(button){
  if(!demo||removing||!canEdit())return;
  if(!confirm('حذف البيانات الافتراضية من خريطة الفريق؟ تبقى الأحواض والجرد والحركات الفعلية محفوظة. يمكن استعادة المثال من بيانات المزرعة.'))return;
  removing=true;button.disabled=true;
  try{
   // Only this preference belongs in the encrypted farm profile.
   await io.save({...base(),exampleRemoved:true},plan.rev||0);
   if(active()){demo=false;reset();selected='';modeUrl();update();status('حذفت البيانات الافتراضية. لم يتغير الجرد الفعلي.')}
  }catch(err){if(active())status(reason(err))}
  finally{removing=false;button.disabled=false}
 }
 function canEdit(){
  if(readOnly())return false;
  if(current.loaded&&current.online)return true;
  status(current.online?'انتظر اكتمال جلب البيانات.':'يلزم الاتصال لتحديث الخريطة.');return false;
 }
 function editor(title,body,save,start){
  const box=io.modal(title,`<form class="fm-form" autocomplete="off">${body}
   <div role="alert" class="fm-error"></div><div class="fm-foot"><button type="submit" class="fm-green">حفظ التعديلات</button><button type="button" data-exit>إلغاء</button></div></form>`);
  const form=box.querySelector('form'),error=form.querySelector('[role=alert]');
  const get=k=>form.elements.namedItem(k),val=k=>get(k).value.trim();
  const commit=form.querySelector('[type=submit]'),close=box.querySelector('.d7-close');
  form.querySelector('[data-exit]').onclick=()=>box.close();
  box.oncancel=e=>{if(commit.disabled)e.preventDefault()};
  function busy(v){commit.disabled=close.disabled=form.querySelector('[data-exit]').disabled=v}
  form.onsubmit=async e=>{
   e.preventDefault();if(commit.disabled)return;
   busy(true);error.textContent='';
   try{
    const msg=await save(val);
    if(msg){error.textContent=msg;return}
    box.close();if(active())status('حفظت التعديلات في خريطة المزرعة.');
   }catch(err){error.textContent=reason(err)}
   finally{busy(false)}
  };
  if(start)start(get,form,box);
 }
 function reason(err){
  return err.message==='conflict'?'عدلت الخريطة من جهاز آخر. أغلق التعديل وحدث البيانات ثم أعد المحاولة.':err.code==='permission-denied'?'لا يملك هذا الحساب صلاحية الحفظ.':'تعذر تأكيد الحفظ. تحقق من الاتصال وأعد المحاولة.';
 }
 function editProfile(){
  if(!canEdit())return;
  const p=plan.profile,rev=plan.rev||0;
  const sites=[...new Set([p.site,...current.sites,...[...groups.values()].map(g=>g.location)].filter(v=>v&&v.length<=42))];
  editor('بيانات المزرعة',`${field('اسم المزرعة','title',window.NurseryAtlas.title(p.title),'required maxlength="54"')}
  ${field('النشاط والمحتوى الرئيسي','info',p.info,'maxlength="140" placeholder="مثلا إنتاج شتلات الزينة وتجهيز الطلبات"')}
  ${field('المساحة الكلية بالمتر المربع','area',p.area,'type="number" min="0.01" max="100000000" step="0.01"')}
  ${field('رابط الموقع في خرائط Google','mapUrl',p.mapUrl||pin||'','type="url" maxlength="1200" dir="ltr" placeholder="https://maps.app.goo.gl/…"')}
  ${field('وصف الوصول إلى المزرعة','entry',p.entry,'maxlength="150" placeholder="الطريق والبوابة أو أقرب معلم"')}
  <label>موقع المزرعة في الجرد<select name="site" disabled>${sites.map(m=>opt(m,window.NurseryAtlas.title(m),p.site)).join('')}</select></label>
  ${plan.exampleRemoved?'<label>البيانات الافتراضية<select name="restore"><option value="">محذوفة</option><option value="yes">استعادة المثال عند الحفظ</option></select></label>':''}
  <small>هذا هو اسم الموقع في نموذج العامل. يربط اعتماده النباتات برقم الحوض تلقائيا.</small>`,async val=>{
   if(!val('title'))return 'اكتب اسم المزرعة.';
   const site=val('site');
   if(val('mapUrl')&&!mapUrl(val('mapUrl')))return 'أدخل رابط مشاركة صحيحا من خرائط Google.';
   if(!site||!sites.includes(site))return 'اختر موقع الجرد.';
   if(site!==p.site&&(model?.waiting.length||model?.book.some(r=>r.site===p.site)||plan.zones.some(z=>z.link)||!demo&&all.some(a=>a.automatic)||demo&&analyze(plan,groups).some(a=>a.automatic)))return 'المزرعة مرتبطة بأرصدة. لا يمكن نقلها إلى موقع آخر.';
   const next=base();
   if(plan.exampleRemoved&&val('restore')==='yes')delete next.exampleRemoved;
   await io.save({...next,profile:{...p,title:val('title'),info:val('info'),area:Number(val('area'))||'',entry:val('entry'),mapUrl:mapUrl(val('mapUrl')),site}},rev);
   pin='';io.clearSuggestion?.();if(active())update();
  });
 }
 async function savePin(b){
  if(!canEdit()||!pin||plan.profile.mapUrl||b.disabled)return;
  b.disabled=true;
  try{
   await io.save({...base(),profile:{...plan.profile,mapUrl:pin}},plan.rev||0);
   pin='';io.clearSuggestion?.();if(active())status('حفظ موقع المزرعة.');
  }catch(err){if(active()){b.disabled=false;status(reason(err))}}
 }
 function editArea(linkFirst){
  if(!canEdit()||!get())return;
  const z=get().z,rev=plan.rev||0;
  const taken=new Set(all.filter(a=>a.z.id!==z.id).flatMap(a=>[a.g?.id,a.z.link,...(a.g?.ids||[])]));
  const sites=[...new Set([...groups.values()].map(g=>g.location).concat(plan.profile.site||[]))];
  const site=plan.profile.site||get().g?.location||'';
  const hasOther=!!plan.profile.site;
  editor((isBed(z)?'تعديل ':'بيانات المساحة · ')+label(z),`<div class="fm-pair">
   ${field('رقم الحوض','number',z.number,isBed(z)?'readonly':'maxlength="8" dir="auto" placeholder="الرقم الفعلي"')}
   ${field(isBed(z)?'اسم الحوض':'الاسم الخاص','name',z.name,'maxlength="46" placeholder="اختياري"')}
  </div>
  <label>الاستخدام الحالي<select name="use">${options(uses,z.use||'?')}</select></label>
  ${field('ماذا يوجد هنا؟','content',z.content,'maxlength="185" placeholder="مثل شتلات السدر أو معدات الري"')}
  <div class="fm-pair">
   ${field('المساحة بالمتر المربع','area',z.area,'type="number" step="0.01" min="0.01" max="100000000" placeholder="'+(get().metres?'تقديري '+get().metres:'اختياري')+'" ')}
   <label>حالة الاستغلال<select name="space">${options(Object.fromEntries(Object.entries(usage).filter(([k])=>k!=='check')),z.space||'?')}</select></label>
  </div>
  ${field('النسبة المستغلة %','percent',z.percent,'type="number" step="0.1" min="0.1" max="99.9" placeholder="اختياري"')}
  ${field('الاستخدام المقترح','next',z.next,'maxlength="185" placeholder="مثلا نقل شتلات أو توسعة الإنتاج"')}
  ${isBed(z)?'<small>رقم الحوض ثابت في الخريطة والجرد. يظهر الاسم الاختياري بجانبه في نموذج العامل.</small>':''}
  <details ${isBed(z)&&!z.link?'hidden':''} ${linkFirst||z.link?'open':''}><summary>الربط بالجرد</summary>
   <label>الموقع المسجل للمزرعة<select name="site" ${hasOther?'disabled':''}>${opt('','اختر الموقع',site)}${sites.map(v=>opt(v,v,site)).join('')}</select></label>
   <label>الحوض أو القسم في الجرد<select name="link"></select></label>
   <small>يرتبط الرسم بالسجل الذي تختاره فقط. الأرصدة المعتمدة تشمل الحركات، والجرد السابق للرجوع إليه فقط.</small>
  </details>`,async val=>{
   const number=isBed(z)?z.number:english(val('number')),areaVal=val('area'),link=isBed(z)&&!z.link?'':val('link'),space=val('space'),use=val('use');
   if(number&&plan.zones.some(r=>r.id!==z.id&&fold(r.number).replace(/^0+(?=\d)/,'')===fold(number).replace(/^0+(?=\d)/,'')))return 'رقم الحوض مستخدم في مساحة أخرى.';
   if(link&&link!==z.link&&(!groups.has(link)||fold(groups.get(link).location)!==fold(val('site'))))return 'حدث سجلات الموقع ثم اختر الحوض من جديد.';
   if(link&&taken.has(link))return 'الحوض مرتبط بمساحة أخرى.';
   const linked=get()?.automatic?get().g:groups.get(link);
   if(isLive(linked)&&(use==='open'||space==='free')&&linked.rows.some(r=>r.qty>0||r.unconfirmed))return 'يوجد رصيد أو حركة لهذا الحوض. راجع الجرد قبل تسجيله فارغا.';
   if(use==='open'&&space!=='free')return 'اختر حالة «فارغ» للأرض المتاحة أو غير الاستخدام.';
   const changed={...z,number,name:val('name'),use,content:val('content'),next:val('next'),area:areaVal?Number(areaVal):'',space,percent:space==='part'&&val('percent')?Number(val('percent')):'',link,changed:current.today};
   const profile={...plan.profile};
   const next={...base(),profile,zones:plan.zones.map(r=>r.id===z.id?changed:r)};
   await io.save(next,rev);
   if(active()){reset();selected=z.id;render()}
  },(get,form)=>{
   const siteInput=get('site'),links=get('link'),space=get('space'),percent=get('percent');
   function partial(){
    percent.disabled=space.value!=='part';
    percent.closest('label').hidden=percent.disabled;
   }
   function choices(){
    const list=[...groups.values()].filter(g=>fold(g.location)===fold(siteInput.value)&&(g.section||g.plot)&&!/^نموذج تجريبي(?: |$)/.test(clean(g.section)));
    const missing=z.link&&!groups.has(z.link)&&siteInput.value===site;
    links.innerHTML=opt('','بدون ربط',z.link)+(missing?opt(z.link,'ارتباط سابق غير متاح',z.link):'')+list.map(g=>opt(g.id,[g.title,g.book?'جرد سابق · '+g.book:'رصيد المخزون',taken.has(g.id)?'مرتبط':''].filter(Boolean).join(' · '),z.link,taken.has(g.id))).join('');
    form.querySelector('details small').textContent=!list.length?'اختر موقعا فيه جرد معتمد يحدد رقم الحوض أو اسمه. يمكنك حفظ بيانات المساحة الآن دون جرد.':'الأرصدة تشمل الحركات المعتمدة. الجرد السابق للرجوع إليه فقط.';
   }
   get('use').onchange=()=>{if(get('use').value==='open'){space.value='free';partial()}};
   space.onchange=partial;partial();
   siteInput.onchange=choices;choices();
   if(linkFirst)requestAnimationFrame(()=>{if(form.isConnected)(siteInput.value?links:siteInput).focus()});
  });
 }
 let zoom=1,tx=0,ty=0;
 const clamp=(n,a,b)=>Math.min(b,Math.max(n,a));
 function transform(scale,x,y){
  zoom=clamp(scale,1,6);svg.classList.toggle('is-zoom',zoom>1);
  tx=clamp(x,W*(1-zoom),0);ty=clamp(y,H*(1-zoom),0);
  world.setAttribute('transform',`translate(${tx} ${ty}) scale(${zoom})`);
  if(draft)drawHandles();
 }
 function magnify(f,x=W/2,y=H/2){
  const next=clamp(zoom*f,1,6),r=next/zoom;
  transform(next,x-(x-tx)*r,y-(y-ty)*r);
 }
 function pick(key,focus=false,scroll=false){
  if(draft)return;
  selected=key;let a=get();
  if(a&&!matches(a))reset();
  if(a&&focus){
   const [x,y]=center(a.z.points);transform(2.5,W/2-x*2.5,H/2-y*2.5);
  }
  render();
  // The map and details stack on phones. Reveal the action with minimal motion.
  const start=detail.querySelector('.fm-start-count');
  if(start&&matchMedia('(max-width:850px)').matches)start.scrollIntoView({block:'nearest'});
  else if(scroll&&a&&focus)q('.fm-board').scrollIntoView({block:'start',behavior:'smooth'});
 }
 // Edit a separate geometry draft. No changes reach the workspace until Save.
 function restoreBed(){
  if(!canEdit()||!plan.retired?.length)return;
  const original=base(),rev=plan.rev||0;
  editor('استعادة حوض',`<label>الحوض المحذوف<select name="restore">${original.retired.map(z=>opt(z.id,label(z),'')).join('')}</select></label>`,async val=>{
   const z=original.retired.find(z=>z.id===val('restore'));
   if(!z||original.zones.some(r=>r.id===z.id||r.number===z.number))return 'رقم الحوض مستخدم.';
   if(crossesBed(z.points,original.zones))return 'تشغل حدود حوض آخر جزءا من هذه المساحة. عدلها أولا.';
   await io.save({...original,zones:[...original.zones,z],retired:original.retired.filter(v=>v.id!==z.id)},rev);
   if(active())pick(z.id,true);
  });
 }
 async function retireBed(){
  const a=get();
  if(!canEdit()||!isBed(a?.z)||a.z.readOnly||demo||removing)return;
  if(a.rows.some(r=>r.qty||r.held||r.unconfirmed)||a.z.link||model.pending)return status('راجع الرصيد والربط وأكمل نقل الكميات والمزامنة قبل حذف الحوض.');
  if(!confirm('حذف '+label(a.z)+' من الخريطة والجرد الجديد؟ يبقى السجل السابق ويمكن استعادة الحوض برقمه.'))return;
  const next=base();removing=true;
  try{
   await io.save({...next,zones:next.zones.filter(z=>z.id!==a.z.id),retired:[...next.retired,a.z]},plan.rev||0);
   if(active()){selected='';transform(1,0,0);render();status('حذف الحوض. يمكنك استعادته من إدارة الخريطة.')}
  }catch(e){if(active())status(reason(e))}finally{removing=false}
 }
 function begin(newZone,bed=false){
  stockDock.cancel();
  if(!canEdit()||(!newZone&&(!get()||get().z.readOnly)))return;
  const z=newZone?null:get()?.z;
  draft={bed,id:z?.id,points:z?z.points.map(p=>[...p]):[],snapshot:base(),rev:plan.rev||0,busy:false,stack:[]};
  if(z){const [x,y]=center(z.points);transform(2.6,W/2-2.6*x,H/2-2.6*y)}
  selected='';drawing.hidden=false;
  el.classList.add('is-drawing');q('.fm-preview').hidden=true;
  drawing.innerHTML=`<span>${z?'اسحب النقاط لضبط الحدود.':bed?'حدد زوايا الحوض على الخريطة ثم احفظ.':'حدد الزوايا بالترتيب على الرسم.'}</span>
   <button data-do="save" class="fm-green">حفظ</button><button data-do="undo">تراجع</button><button data-do="cancel">إلغاء</button>${z&&!isBed(z)?'<button class="fm-remove" data-do="remove">إزالة الرسم</button>':''}`;
  for(const node of [q('.fm-top'),q('.fm-side'),q('.fm-legend'),q('.fm-title'),q('.fm-overview')])node.inert=true;
  drawShapes();drawHandles();q('.fm-board').scrollIntoView({block:'start'});
 }
 function drawHandles(){
  const points=draft.points;
  handles.innerHTML=`<polygon points="${pointString(points)}" fill="#8cc5a2" fill-opacity=".8" stroke="#095535" stroke-width="2"></polygon>`+points.map(([x,y],i)=>`<circle data-drag="${i}" cx="${x}" cy="${y}" r="${11/zoom}" fill="white" stroke="#06472f" stroke-width="${3/zoom}"></circle>`).join('');
 }
 function finish(key){
  draft=null;drawing.hidden=true;handles.replaceChildren();el.classList.remove('is-drawing');
  for(const node of [q('.fm-top'),q('.fm-side'),q('.fm-legend'),q('.fm-title'),q('.fm-overview')])node.inert=false;
  reset();selected=key;render();
 }
 async function saveShape(remove){
  if(!draft||draft.busy)return;
  const {id,snapshot,points,rev}=draft;
  if(!remove&&!validShape(points))return status('حدد 3 زوايا على الأقل دون تقاطع الأضلاع أو تلاصق النقاط.');
  if(!remove&&(draft.bed||isBed(snapshot.zones.find(z=>z.id===id)))){
   if(crossesBed(points,snapshot.zones.filter(z=>z.id!==id)))return status('يتداخل الرسم مع حوض آخر. عدل الحدود ثم احفظ.');
   const fence=(sketch?.border||outline).split(' ').map(pair=>pair.split(',').map(Number)).map(p=>sketch?project(p):p);
   if(points.some(p=>!within(p,fence))||intersectsEdges(points,fence))return status('حدد حدود الحوض داخل المزرعة.');
  }
  if(remove&&(!id||isBed(snapshot.zones.find(z=>z.id===id))||!confirm('إزالة هذه المساحة وبياناتها من الرسم؟ تبقى سجلات الجرد والحركات محفوظة.')))return;
  let next=id,zones=snapshot.zones;
  if(remove)zones=zones.filter(z=>z.id!==id);
  else if(id)zones=zones.map(z=>z.id!==id?z:{...z,points});
  else if(draft.bed){
   const number=String(Math.max(0,...[...zones,...snapshot.retired].map(z=>Number(z.number)||0))+1);
   if(number.length>8)return status('تعذر تخصيص رقم جديد.');
   next='main-'+number;
   zones=[...zones,{id:next,number,code:number,name:'',points}];
  }else{
   next=crypto.randomUUID();const code=String(Math.max(0,...zones.map(z=>+z.code))+1);
   zones=[...zones,{id:next,code,points}];
  }
  draft.busy=true;
  try{
   await io.save({...snapshot,zones},rev);
   if(active()){finish(remove?'':next);if(!remove&&!id)editArea(false);else status('حفظت الخريطة.')}
  }catch(e){if(active()){draft.busy=false;status(reason(e))}}
 }


 const pointers=new Map();
 let drag=null;
 const coords=e=>{
  const p=new DOMPoint(e.clientX,e.clientY).matrixTransform(svg.getScreenCTM().inverse());
  return [p.x,p.y];
 };
 const local=([x,y])=>[Math.round(clamp((x-tx)/zoom,0,W)),Math.round(clamp((y-ty)/zoom,0,H))];
 function pair(){
  const [[a,b],[c,d]]=[...pointers.values()];
  return [(a+c)/2,(b+d)/2,Math.max(1,Math.hypot(a-c,b-d))];
 }
 svg.onpointerdown=e=>{
  if(e.button!==0||draft?.busy||pointers.size>=2)return;
  const pt=coords(e);pointers.set(e.pointerId,pt);
  svg.setPointerCapture(e.pointerId);
  if(pointers.size===2){drag={pinch:pair(),moved:true};return}
  drag={x:e.clientX,y:e.clientY,point:pt,zone:e.target.closest('[data-zone]')?.dataset.zone,index:e.target.dataset.drag};
  if(drag.index!=null)draft.stack.push(draft.points.map(p=>[...p]));
 };
 svg.onpointermove=e=>{
  if(!drag||!pointers.has(e.pointerId)||draft?.busy)return;
  const pt=coords(e);pointers.set(e.pointerId,pt);
  if(pointers.size===2){
   const [x,y,w]=pair(),[a,b,d]=drag.pinch;
   const next=clamp(zoom*w/d,1,6),ratio=next/zoom;
   transform(next,x-(a-tx)*ratio,y-(b-ty)*ratio);drag.pinch=[x,y,w];return;
  }
  if(!drag.moved&&Math.hypot(e.clientX-drag.x,e.clientY-drag.y)<5)return;
  drag.moved=true;
  if(drag.index!=null&&draft){draft.points[+drag.index]=local(pt);drawHandles()}
  else transform(zoom,tx+pt[0]-drag.point[0],ty+pt[1]-drag.point[1]);
  drag.point=pt;
 };
 function end(e){
  if(!pointers.delete(e.pointerId)||!drag)return;
  if(pointers.size){drag={moved:true,point:[...pointers.values()][0]};return}
  const d=drag;drag=null;
  if(e.type!=='pointerup'||d.moved||draft?.busy)return;
  if(draft){
   if(!draft.id&&d.index==null&&draft.points.length<24){
    const p=coords(e);if(p[0]<0||p[0]>W||p[1]<0||p[1]>H)return;
    draft.stack.push([...draft.points]);draft.points.push(local(p));drawHandles();
   }
  }else if(!stockDock.drop(d.zone)&&d.zone)pick(d.zone);
 }
 svg.onpointerup=svg.onpointercancel=svg.onlostpointercapture=end;
 // Picking on pointerup may scroll a different button under the finger.
 // The SVG uses pointer events for taps, pinch and drag, not synthesized clicks.
 svg.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});
 svg.addEventListener('wheel',e=>{
  if(zoom===1&&!e.ctrlKey&&!e.metaKey)return;
  e.preventDefault();magnify(e.deltaY>0?.84:1.19,...coords(e));
 },{passive:false});
 svg.onkeydown=e=>{
  const zone=e.target.closest('[data-zone]');
  if(!zone||draft||!['Enter',' '].includes(e.key))return;
  e.preventDefault();if(stockDock.drop(zone.dataset.zone))return;pick(zone.dataset.zone);detail.focus();
 };
 function selectLayer(k,filterBy=''){
  if(focusPlant&&layer!==k)reset();
  layer=k;filter=filterBy;
  if(filterBy)search.value='';
  legend.scrollLeft=0;
  render();transform(1,0,0);
 }
 search.oninput=()=>{if(!draft){focusPlant='';render();transform(1,0,0)}};
 el.onclick=e=>{
  const b=e.target.closest('button');if(!b||draft?.busy)return;
  const d=b.dataset;
  if(d.do==='in'||d.do==='out')return magnify(d.do==='in'?1.45:1/1.45);
  if(d.do==='fit')return transform(1,0,0);
  if(draft){
   if(d.do==='undo'&&draft.stack.length){draft.points=draft.stack.pop();drawHandles()}
   if(d.do==='cancel')finish(draft.id||'');
   if(d.do==='save'||d.do==='remove')saveShape(d.do==='remove');
   return;
  }
  if(removing)return;
  if(d.do==='delete-example')return deleteExample(b);
  if(d.do==='toggle-demo'&&!plan.exampleRemoved){
   demo=!demo;reset();selected='';transform(1,0,0);modeUrl();update();return;
  }
  if(demo&&['profile','save-pin','refresh','forms'].includes(d.do))return;
  if(d.do==='save-pin')return savePin(b);
  if(!demo&&d.do==='newBed')return begin(true,true);
  if(!demo&&d.do==='restoreBeds')return restoreBed();
  if(!demo&&d.do==='retire')return retireBed();
  if(demo&&['link','shape','draw','edit','count'].includes(d.do))return;
  if(d.plant){
   const off=focusPlant===d.plant;reset();focusPlant=search.value=off?'':d.plant;
   selected='';render();transform(1,0,0);q('.fm-board').scrollIntoView({block:'start'});return;
  }
  if(d.jump)return pick(d.jump,true,true);
  if(d.layer)return selectLayer(d.layer);
  if(d.use){selectLayer('use',d.use);q('.fm-board').scrollIntoView({block:'start'});return}
  if(d.filter!=null){filter=filter===d.filter?'':d.filter;render();transform(1,0,0);return}
  if(d.pick)return pick(d.pick,true,true);
  switch(d.do){
   case 'trial-more':if(demo)openYard();break;
   case 'trial-undo':undoTrial(false);break;
   case 'trial-reset':undoTrial(true);break;
   case 'yardToBed':if(!demo&&get())openYard('',get().z.number);break;
   case 'yard':openYard(b.classList.contains('has-hit')?search.value:'');break;
   case 'waiting':openYard(search.value);break;
   case 'balance':{
    const a=get(),r=a?.rows[Number(d.row)];
    if(!demo&&isLive(a?.g)&&r?.item)io.actions.balance(r.site||plan.profile.site,r.item.name||r.name,io.key(r.item),!!r.trial);
    break;
   }
   case 'refresh':io.refresh();break;
   case 'profile':editProfile();break;
   case 'edit':case 'link':editArea(d.do==='link');break;
   case 'close':pick('');break;
   case 'clear':reset();render();break;
   case 'detail':detail.focus();detail.scrollIntoView({block:'start',behavior:'smooth'});break;
   case 'draw':case 'shape':begin(d.do==='draw');break;
   case 'count':{
    const a=get();if(!active()||!canCount(a))break;
    io.count(isBed(a.z)?{location:plan.profile.site,section:a.z.number,plot:''}:a.g||{location:plan.profile.site,section:a.z.number,plot:''});break;
   }
  }
 };
 update();
 if(io.focusBed&&!demo&&all.some(a=>a.z.id===io.focusBed)){layer='stock';pick(io.focusBed,true,true)}
 return {update,remove(){stockDock.cancel();removed=true;clearTimeout(timer);pointers.clear()}};
}
