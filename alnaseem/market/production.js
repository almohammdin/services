import {forecast} from '../production-model.js?v=1';
import {mergeHistory} from './history.js?v=1';
import {edit,esc as h,fold,linkURL} from './inputs.js?v=1';

const day=86400000;
const date=v=>'<bdi dir="ltr">'+h(v||'—')+'</bdi>';
const btn=(act,text,i='',cls='')=>'<button type="button" data-mp="'+act+'" data-i="'+i+'" class="'+cls+'">'+h(text)+'</button>';
const muted=t=>'<p class="mp-muted">'+t+'</p>';
const badge=(t,tone='')=>'<span class="mp-badge '+tone+'">'+h(t)+'</span>';
const sourceKind={tender:'منافسة',opportunity:'فرصة',study:'مرجع'};
const nameKey=s=>fold(s).replace(/^ال/,'');
const expired=(s,today)=>s.closed||s.deadline&&s.deadline<today;
const dateOK=v=>typeof v==='string'&&/^\d{4}-\d\d-\d\d$/.test(v)&&Number.isFinite(Date.parse(v))&&new Date(v).toISOString().slice(0,10)===v;
export function validFeed(feed){
 return !!feed&&dateOK(feed.updated)&&Array.isArray(feed.sources)&&feed.sources.length>0&&
  new Set(feed.sources.map(s=>s?.id)).size===feed.sources.length&&feed.sources.every(s=>
   s&&typeof s.id==='string'&&/^[\w-]{1,100}$/.test(s.id)&&Object.hasOwn(sourceKind,s.kind)&&
   ['title','publisher','summary'].every(k=>typeof s[k]==='string'&&s[k].trim())&&
   (s.kind!=='tender'||dateOK(s.deadline))&&(!s.date||dateOK(s.date))&&(!s.deadline||dateOK(s.deadline))&&
   Array.isArray(s.plants)&&s.plants.every(p=>typeof p==='string')&&linkURL(s.url));
}
// Verification is a per-grade, current-view simulation, never a write to the ledger.
// Invalidate it on recount, new activity, change of date or interrupted synchronization.
export function signatures({balances,moves,today,notice},key){
 const groups=new Map();
 if(notice)return groups;
 const add=(i,v)=>{const k=key(i);if(!groups.has(k))groups.set(k,[]);groups.get(k).push(JSON.stringify(v))};
 for(const b of balances)add(b.item,[b.key,b.base?.id,b.base?.rev,b.base?.date,b.base?.updated,b.last,b.qty,b.available,b.held,b.confirmed,b.unconfirmed]);
 for(const m of moves)add(m.item,[m.id,m.rev,m.date,m.type,m.qty]);
 for(const [k,values] of groups)groups.set(k,JSON.stringify([today,values.sort()]));
 return groups;
}
export function monthlyMargin(p){
 const values=[p?.price,p?.cost,p?.density,p?.lead,p?.yieldPct];
 if(values.some(v=>!Number.isFinite(v)||v<0)||!p.density||!p.lead||!p.yieldPct||p.yieldPct>100)return null;
 return Math.round((p.price*p.yieldPct/100-p.cost)*p.density*30/p.lead*100)/100;
}
export function mountProduction(root,io){
 const {fmt,key,area}=io;
 const controller=new AbortController(),options={signal:controller.signal};
 const selected=new Map(),expanded=new Set();
 let view='plan',days=90,limit=25,feed=null,badFeed=false,loading=false,readAt=0;
 let data,rows=[],sources=[],orders=[],history,signs,skipped=0;
 root.innerHTML='<div class="mp-top"><div class="mp-tabs" role="group" aria-label="ذكاء السوق">'+
  [['plan','خطة الهيج'],['tenders','المناقصات والأوامر'],['studies','الدراسات'],['sales','المبيعات']].map(([k,t])=>btn(k,t)).join('')+
  '</div><label class="mp-horizon">مدة التوقع <select aria-label="مدة التوقع">'+[30,60,90,180].map(n=>'<option value="'+n+'" '+(n===days?'selected':'')+'>'+n+' يوم</option>').join('')+'</select></label></div>'+
  '<div class="mp-notice" role="status"></div><section class="mp-head"></section>'+
  '<div class="mp-actions"><input type="search" aria-label="بحث في القسم" placeholder="ابحث بالصنف أو المقاس"><div></div></div>'+
  '<div class="mp-body"></div><div class="mp-sync"><span></span>'+btn('refresh','تحديث الآن')+'</div>'+
  '<dialog class="mp-editor" aria-labelledby="mp-dialog-title"></dialog>';
 const q=s=>root.querySelector(s),search=q('[type=search]'),dialog=q('dialog'),body=q('.mp-body');
 const amount=(r,n)=>n==null?'—':fmt(n)+(r.area?' م²':' شتلة');
 const label=r=>[r.item.name,io.label(r.item)].filter(Boolean).join(' · ');
 const match=t=>fold(t).includes(fold(search.value));
 const article=s=>'<a target="_blank" rel="noopener noreferrer" referrerpolicy="no-referrer" href="'+h(linkURL(s.url))+'">'+h(s.title)+' ↗</a>';
 function hydrate(){
  const snapshot=io.snapshot();
  if(!snapshot)return;
  const records=snapshot.records.filter(r=>!r.deleted);
  const catalog=[...new Map([...snapshot.catalog,...snapshot.moves.map(m=>m.item),...snapshot.balances.map(b=>b.item),
   ...records.map(r=>r.item)].filter(i=>i?.name).map(i=>[key(i),i])).values()].sort((a,b)=>a.name.localeCompare(b.name,'ar'));
  history=records.find(r=>r.kind==='history');
  const merge=imported=>mergeHistory(snapshot.moves,imported,key);
  const merged=merge(history?.rows||[]);
  skipped=merged.ignored;
  data={...snapshot,moves:merged.moves,records,catalog,merge};
  signs=signatures(data,key);
  for(const [k,v] of selected)if(!v||signs.get(k)!==v)selected.delete(k);
  const privateSources=records.filter(r=>Object.hasOwn(sourceKind,r.kind)&&linkURL(r.url));
  sources=[...privateSources,...(feed?.sources||[])].map(s=>({...s,private:privateSources.includes(s)}));
  orders=records.filter(r=>r.kind==='order').sort((a,b)=>a.deadline.localeCompare(b.deadline));
  rows=forecast({...data,key,area,days,verified:k=>selected.has(k)});
  const evidence=new Map();
  for(const s of sources){
   if(expired(s,data.today))continue;
   for(const p of s.plants){
    const k=nameKey(io.plant(p));
    if(!evidence.has(k))evidence.set(k,new Set());
    evidence.get(k).add(s);
   }
  }
  for(const r of rows)r.references=[...evidence.get(nameKey(io.plant(r.item.name)))||[]];
  render();
 }
 function status(r){
  if(r.target==null)return badge('لا توجد مبيعات حديثة','soft');
  if(!r.target)return badge('لا زيادة حاليا','soft');
  if(!r.verified)return badge('تقدير أولي','warn');
  if(!r.gap)return badge('المتاح يكفي');
  if(r.status==='late')return badge('راجع موعد التسليم','warn');
  if(!r.yieldPct||r.lead==null)return badge('أكمل بيانات التجهيز','warn');
  if(monthlyMargin(r.plan)!=null&&monthlyMargin(r.plan)<=0)return badge('راجع الجدوى','warn');
  return badge(r.confidence==='low'&&!r.orders?'اختبر الطلب':'جاهز للمراجعة');
 }
 function recommendation(r){
  if(r.target==null)return 'راقب الصنف حتى يتوفر سجل بيع أو طلب مؤكد.';
  if(!r.target)return 'أوقف الزيادة مؤقتا. المرتجعات تغطي المبيعات المسجلة.';
  if(r.gap===0)return 'لبّ الطلب من المتاح المتحقق منه.';
  if(r.status==='late')return 'راجع مخزون المقاس الجاهز أو موعد التسليم. مدة التجهيز تتجاوز الوقت المتبقي.';
  const margin=monthlyMargin(r.plan);
  if(margin!=null&&margin<=0)return 'أعد التسعير قبل بدء الدفعة. هامش المساهمة لا يغطي التكلفة.';
  if(r.orders&&r.orders>=(r.forecast??0))return 'أعط الأولوية للأمر المؤكد. الكمية المتبقية تغطي كامل التوقع أو تتجاوزه.';
  if(r.confidence==='low')return 'اختبر تكرار الطلب قبل التوسع. المبيعات قليلة التكرار أو مركزة في أيام محدودة.';
  if(r.priorNet>0&&r.net<r.priorNet)return 'خفف الدفعة. صافي البيع أقل من الـ 90 يوم السابقة.';
  if(r.priorNet>0&&r.net>r.priorNet)return 'جهّز زيادة تدريجية. صافي البيع المتكرر تجاوز الـ 90 يوم السابقة.';
  return 'حافظ على توفر هذا المقاس لتكرر البيع خلال الفترة.';
 }
 const summary=(t,value,desc)=>'<div><small>'+t+'</small><strong>'+value+'</strong><small>'+desc+'</small></div>';
 function top(){
  if(view==='plan'||view==='sales'){
   const active=rows.filter(r=>r.sales||r.returns||r.orders);
   const total=(field)=>{
    const list=active.filter(r=>r[field]!=null);
    return [false,true].flatMap(a=>{
     const xs=list.filter(r=>r.area===a);return xs.length?[amount(xs[0],xs.reduce((n,r)=>n+r[field],0))]:[];
    }).join(' · ')||'—';
   };
   const count=active.filter(r=>r.target>0&&!r.verified).length;
   const end=new Date(Date.parse(data.today)+days*day).toISOString().slice(0,10);
   return '<div class="mp-summary">'+summary('صافي المبيعات',total('net'),'جميع المواقع · آخر 90 يوم')+
    summary('طلب متوقع من المبيعات',total('forecast'),'حتى '+date(end))+
    summary('بحاجة إلى تحقق',fmt(count),'صنف ومقاس قبل خصم الرصيد')+'</div>';
  }
  return '';
 }
 function facts(r,i){
  const qty=n=>amount(r,n);
  const margin=monthlyMargin(r.plan);
  const details=r.records.map(o=>h(o.ref)+' · '+qty(o.qty)+' · '+date(o.deadline)).join('<br>');
  const stock=data.balances.filter(b=>key(b.item)===r.id&&!b.trial).map(b=>
   '<li>'+h(b.site||b.location||'موقع')+(b.plot?' · '+h(b.plot):'')+' · '+date(b.base?.date)+' · '+
   (b.confirmed&&!b.unconfirmed?qty(b.available):'غير محسوم')+'</li>').join('');
  const trust=r.verified?'خصمنا المتاح بعد الحجز لهذا العرض فقط. تلغى المراجعة عند تغير الرصيد أو مغادرة القسم.':
   r.stale?'يوجد جرد أقدم من 90 يوما. أعد العد للتحقق.':!r.canVerify?'الرصيد ناقص أو غير مؤكد. راجع جرد هذا المقاس.':
   'المتاح معروض للمقارنة. تحقق من جميع المواقع ومن جاهزية الكمية للبيع قبل خصمها.';
  const advice=!r.target?'راجع الصنف عند تكرر البيع أو وجود أمر مؤكد.':
   !r.verified?'هدف التجهيز الأولي '+qty(r.target)+' دون خصم الجرد.':
   !r.gap?'لا حاجة لبدء دفعة جديدة.':
   'العجز '+qty(r.gap)+(r.start!=null?' ÷ '+fmt(r.yieldPct)+'% = '+qty(r.start)+' عند البداية.':' · أدخل نسبة النجاح لحساب كمية البداية.');
  return '<div class="mp-facts"><section><h3>لماذا هذا التقدير؟</h3>'+
   '<p>بيع '+qty(r.sales)+' − مرتجع '+qty(r.returns)+' = صافي '+qty(r.net)+'.</p>'+
   (r.forecast!=null?'<p>صافي البيع بحد أدنى صفر × '+days+' ÷ 90 = '+qty(r.forecast)+' متوقعة. آخر بيع '+date(r.lastSale)+'.</p>':'')+
   muted('صافي الـ 90 يوم السابقة '+qty(r.priorNet)+' · الفترة المقبلة قبل عام '+qty(r.seasonNet))+
   (r.concentrated?muted('تركز نصف المبيعات أو أكثر في يوم واحد. تحقق من تكرار الطلب.'):'')+
   (details?'<p>الكمية غير المغطاة من الأوامر</p>'+details+muted('نأخذ الأكبر بين التوقع والأوامر لتقليل التكرار.'):'')+
   '</section><section><h3>المتاح بعد الحجز</h3><p>'+qty(r.available)+' · المحجوز '+qty(r.held)+'</p>'+
   (stock?'<details><summary>الأرصدة حسب الموقع</summary><ul>'+stock+'</ul></details>':'')+muted(trust)+
   (r.canVerify&&r.target&&!data.notice?btn('trust',r.verified?'تجاهل الرصيد':'تحققت من المتاح فعليا · اخصمه',i):'')+
   '<button type="button" data-tab="6">الجرد</button></section>'+
   '<section><h3>قرار التجهيز</h3><p>'+advice+'</p>'+
   (!r.verified&&r.target>0&&r.yieldPct?muted('إذا كان المتاح صفرا، فتقدير البداية عند نجاح '+fmt(r.yieldPct)+'% هو '+qty(r.area?r.target*100/r.yieldPct:Math.ceil(r.target*100/r.yieldPct-1e-9))+'. تحقق من المتاح أولا.'):'')+
   (r.gap>0&&r.lead!=null?muted('مدة التجهيز '+fmt(r.lead)+' يوم · للموعد '+date(r.by)+' ابدأ في '+date(r.startBy)+
     (r.status==='late'?' · الموعد فات، ابحث عن جاهز أو عدّل موعد التسليم.':'')):'')+
   (margin!=null?muted('هامش المساهمة التقديري '+fmt(margin)+' ريال لكل م² في 30 يوما.'):'')+
   btn('profile',r.plan?'تعديل بيانات التجهيز':'مدة التجهيز ونسبة النجاح',i)+btn('order-row','تسجيل أمر',i)+'</section></div>'+
   (r.references.length?'<div class="mp-links">مصادر تخص النبات دون تحديد المقاس '+r.references.map(article).join('')+'</div>':'');
 }
 function grade(r,i){
  const unit=n=>amount(r,n);
  const evidence=r.references.length?' · '+fmt(r.references.length)+' مصادر':'';
  const estimate=r.verified&&r.gap===0?'لا زيادة':r.start!=null?unit(r.start):r.gap!=null?'عجز '+unit(r.gap):r.target?unit(r.target):'—';
  const note=r.verified&&r.start!=null?'كمية البداية':r.gap!=null?'بعد خصم المتاح':'هدف التجهيز';
  const strength={none:'بلا بيع حديث',low:'تكرار محدود',medium:'تكرار متوسط',high:'بيع متكرر'}[r.confidence];
  const col=(val,txt)=>'<div><small>'+txt+'</small><b>'+h(val)+'</b></div>';
  return '<details class="mp-grade" data-n="'+i+'" data-focus-id="'+h(r.id)+'" '+(expanded.has(r.id)?'open':'')+'><summary>'+
   '<div><strong>'+h(r.item.name)+'</strong> <span>'+h(io.label(r.item))+'</span><small>'+strength+' · '+fmt(r.saleDates)+' أيام بيع'+evidence+'</small>'+
   (r.orders?'<small>أوامر مؤكدة · '+unit(r.orders)+'</small>':'')+'</div>'+
   col(unit(r.net),'صافي البيع')+col(unit(r.forecast),'التوقع')+col(estimate,note)+'<div>'+status(r)+'<small>تفاصيل الحساب ‹</small></div>'+
   '<div class="mp-reason">'+h(recommendation(r))+'</div></summary><div class="mp-expanded">'+(expanded.has(r.id)?facts(r,i):'')+'</div></details>';
 }
 function watch(){
  const grouped=new Map();
  for(const s of sources.filter(s=>s.kind==='study'))for(const p of new Set(s.plants)){
   if(!grouped.has(p))grouped.set(p,[]);
   grouped.get(p).push(s);
  }
  const items=[...grouped].filter(([p,x])=>x.length>=2&&match(p)).sort((a,b)=>b[1].length-a[1].length).slice(0,5);
  return !items.length?'':'<section class="mp-panel mp-watch"><h3>أصناف تستحق دراسة الطلب</h3>'+
   muted('بحسب تكرار ذكرها في المراجع. لا تضيف كميات إلى التوقع.')+items.map(([p,list])=>
   '<details><summary>'+h(p)+' · '+list.length+' مراجع</summary><div class="mp-links">'+list.map(article).join('')+'</div></details>').join('')+'</section>';
 }
 function plans(){
  const list=rows.map((r,i)=>({r,i})).filter(({r})=>match(label(r))&&(r.sales||r.returns||r.orders||r.plan));
  const empty='<div class="mp-panel"><h3>'+(search.value?'لم نجد مقاسا مطابقا':'لا توجد حركات بيع حديثة أو أوامر ضمن المدة')+'</h3>'+
   muted('للتوقع نحتاج كميات مباعة حسب الصنف والمقاس. لا نحول قيمة المبيعات بالريال أو نقص الجرد إلى عدد شتلات.')+
   btn('import','استيراد مبيعات سابقة')+'</div>';
  return (list.length?'<div class="mp-list">'+list.slice(0,limit).map(({r,i})=>grade(r,i)).join('')+'</div>':empty)+
   (list.length>limit?btn('more','عرض المزيد'):'')+(!list.length?watch():'')+
   '<details class="mp-method"><summary>كيف تحسب الخطة؟</summary>'+
   muted('نحسب وتيرة صافي البيع لآخر 90 يوما ونمدها على المدة المختارة. نقص تسجيل الأيام يخفض التقدير. المبيعات الداخلية والتجريبية والملغاة والمعلقة خارج الحساب.')+
   muted('ترتب المقاسات بالكمية ضمن كل وحدة. تكرار البيع يقيس توزعه على الأيام وليس احتمال تحقق التوقع. الأوامر غير المسلمة وغير المحجوزة تضع حدا أدنى للهدف. لا تضيف الإعلانات أو الدراسات كميات.')+
   muted('نخصم المتاح فقط بعد التحقق. نقسم العجز على نسبة النجاح المقاسة ونقرب لأعلى للشتلات. هامش المساهمة يساوي سعر البيع مضروبا في نسبة النجاح ناقص التكلفة ثم نضرب بكثافة الغرس و30 ونقسم على مدة التجهيز بالأيام.')+
   muted('الخطة تقدير لاحتياج النسيم. تحقق من سعة الري والمساحة الجاهزة في الهيج قبل تخصيص الدفعة. لا ينشئ التحليل حركات مخزون.')+'</details>';
 }
 function sales(){
  const list=rows.filter(r=>(r.sales||r.returns||r.priorNet!=null||r.seasonNet!=null)&&match(label(r)));
  return '<section class="mp-panel"><h3>المبيعات حسب المقاس</h3>'+
   muted('الحركات المعتمدة من جميع المواقع. يحسم المرتجع من البيع وتستبعد التحويلات والتالف والتجارب.')+
   (history?muted('آخر استيراد '+date(history.updated.slice(0,10))+' · '+fmt(history.rows.length)+' حركة · استبعد '+fmt(skipped)+' للتداخل.')+
    btn('archive-history','إبعاد الاستيراد عن التحليل'):'')+
   (list.length?list.slice(0,limit).map(r=>'<div class="mp-sale"><b>'+h(label(r))+'</b><span>بيع '+amount(r,r.sales)+'</span><span>مرتجع '+amount(r,r.returns)+'</span><span>صافي '+amount(r,r.net)+'</span><span>آخر بيع '+date(r.lastSale)+'</span></div>').join(''):
    muted('لم نعثر على مبيعات مطابقة. أضف حركة بيع من المخزون أو استورد الكميات التاريخية.'))+
   (list.length>limit?btn('more','عرض المزيد'):'')+'</section>';
 }
 function orderList(){
  const items=orders.map((o,i)=>({o,i})).filter(({o})=>match([o.ref,label(o),o.sourceTitle].join(' ')));
  return '<section class="mp-panel"><h3>أوامر الشراء المؤكدة</h3>'+muted('أدخل المتبقي بعد التسليم والحجز. أغلق الأمر عند اكتماله وحدّثه عند التسليم الجزئي.')+
   (items.length?items.map(({o,i})=>{
    const state=o.deadline<data.today?'فات الموعد · راجعه':Date.parse(o.deadline)>Date.parse(data.today)+days*day?'بعد مدة التوقع':'ضمن التوقع';
    return '<div class="mp-order"><div><strong>'+h(o.ref)+' · '+h(label(o))+'</strong><small>'+h(o.sourceTitle||'طلب مباشر')+'</small></div><span>'+
     amount({area:area(o.item)},o.qty)+' · '+date(o.deadline)+'</span>'+badge(state,state==='ضمن التوقع'?'':'warn')+
     '<div>'+btn('edit-order','تعديل',i)+btn('close-order','إغلاق',i)+'</div></div>';
   }).join(''):muted('لا توجد أوامر مطابقة.'))+'</section>';
 }
 function references(){
  const research=view==='studies';
  const list=sources.map((s,i)=>({s,i})).filter(({s})=>(s.kind==='study')===research&&
   match([s.title,s.publisher,s.summary,s.id,...s.plants].join(' ')));
  const card=({s,i})=>{
   const closed=expired(s,data.today);
   return '<article class="mp-panel"><div class="mp-meta">'+badge(closed?'انتهت المهلة':sourceKind[s.kind],closed?'soft':'')+
    '<small>'+h(s.publisher)+(s.date?' · '+date(s.date):'')+'</small></div><h3>'+article(s)+'</h3><p>'+h(s.summary)+'</p>'+
    (s.plants.length?'<div class="mp-chips">'+s.plants.map(p=>badge(p,'soft')).join('')+'</div>':'')+
    (s.deadline?muted('آخر تقديم '+date(s.deadline)):'')+
    (research?'':btn('convert','ربط أمر مؤكد',i))+
    (s.private?btn('edit-source','تعديل',i)+btn('archive-source','إبعاد',i):'')+'</article>';
  };
  const past=list.filter(({s})=>expired(s,data.today));
  return (research?watch():orderList())+'<h3 class="mp-sub">'+(research?'الأبحاث والأدلة والتطبيقات':'منافسات وفرص للمتابعة')+'</h3>'+
   muted(research?'تطابق المصادر اسم النبات. يحدد المشتري المقاس والمواصفة.':'تتحدث حالة المهلة يوميا. الإعلان لا يرفع توقع المبيعات. طابق كراسة الشروط وسجل أمرا عند التأكيد فقط.')+
   '<div class="mp-sources">'+list.filter(({s})=>!expired(s,data.today)).map(card).join('')+'</div>'+
   (list.length?'':muted('لا توجد مراجع مطابقة.'))+
   (past.length?'<details class="mp-method"><summary>انتهت المهلة · '+past.length+'</summary><div class="mp-sources">'+past.map(card).join('')+'</div></details>':'');
 }
 function content(){
  if(!data.loaded&&['sales','plan'].includes(view)){
   body.innerHTML=watch();return;
  }
  body.innerHTML=view==='plan'?plans():view==='sales'?sales():references();
 }
 function render(){
  const focused=body.contains(document.activeElement)?document.activeElement.closest('[data-n]'):null;
  const open=focused?.dataset.focusId;
  const message=[data.notice,badFeed?'تعذر تحديث المراجع العامة. تحقق من تاريخ آخر إصدار.':''].filter(Boolean).join(' ');
  q('.mp-notice').textContent=message;
  q('.mp-head').innerHTML=data.loaded?top():'';
  for(const b of root.querySelectorAll('.mp-tabs button'))b.setAttribute('aria-pressed',String(b.dataset.mp===view));
  q('.mp-actions div').innerHTML=view==='plan'?'<button type="button" data-tab="12">حركة المخزون</button>'+btn('new-order','+ أمر مؤكد','','mp-primary'):
   view==='tenders'?btn('new-tender','+ مرجع سوق')+btn('new-order','+ أمر مؤكد','','mp-primary'):
   view==='studies'?btn('new-study','+ إضافة دراسة','','mp-primary'):
   '<button type="button" data-tab="12">حركة المخزون</button>'+btn('import','استيراد المبيعات','','mp-primary');
  search.placeholder=['tenders','studies'].includes(view)?'ابحث بالجهة أو الصنف أو المرجع':'ابحث بالصنف أو المقاس';
  q('.mp-sync span').textContent='مزامنة الحركة '+(data.lastSync?new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',hour:'2-digit',minute:'2-digit'}).format(new Date(data.lastSync)):'—')+
   ' · إصدار المراجع '+(feed?.updated||'—');
  content();
  if(open)body.querySelector('[data-n="'+rows.findIndex(r=>r.id===open)+'"] summary')?.focus({preventScroll:true});
 }
 async function updateFeed(){
  if(loading||!io.active())return;
  loading=true;
  try{
   const url=new URL('./signals.json',import.meta.url);
   const res=await fetch(url,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',signal:controller.signal});
   const next=res.ok&&await res.json();
   if(!validFeed(next))throw Error();
   feed=next;badFeed=false;readAt=Date.now();
  }catch{badFeed=true}
  finally{loading=false;if(io.active())hydrate()}
 }
 function show(tab){
  view=tab;search.value='';limit=25;render();
 }
 const toggle=e=>{
  const d=e.target;
  if(!d.classList.contains('mp-grade')||!d.isConnected)return;
  const i=+d.dataset.n,r=rows[i];
  if(d.open){
   expanded.add(r.id);
   if(!d.lastElementChild.childElementCount)d.lastElementChild.innerHTML=facts(r,i);
  }else expanded.delete(r.id);
 };
 body.addEventListener('toggle',toggle,{...options,capture:true});
 search.oninput=()=>{limit=25;content()};
 q('.mp-horizon select').onchange=e=>{days=Number(e.target.value);limit=25;hydrate()};
 root.addEventListener('click',e=>{
  const b=e.target.closest('[data-mp]');
  if(!b||!io.active())return;
  const act=b.dataset.mp,i=+b.dataset.i,r=rows[i],s=sources[i];
  const open=(kind,props={})=>edit(dialog,io,data,kind,{...props,done:record=>{
   if(record.kind==='order'&&!record.deleted){
    const beyond=Date.parse(record.deadline)>Date.parse(data.today)+days*day;
    show(beyond?'tenders':'plan');
   }
   else if(record.kind==='history'&&!record.deleted)show('plan');
   else hydrate();
  }});
  if(b.closest('.mp-tabs'))return show(act);
  if(act==='refresh'){io.reload();updateFeed();return}
  if(act==='trust'){
   if(!r?.canVerify||data.notice)return;
   if(selected.has(r.id))selected.delete(r.id);else selected.set(r.id,signs.get(r.id));
   hydrate();return;
  }
  if(act==='more'){limit+=25;content();return}
  if(act==='sales')return show('sales');
  if(!data.loaded){q('.mp-notice').textContent='انتظر اكتمال المزامنة لفتح السجل.';return}
  if(act==='profile')open('plan',{row:r,old:r.plan});
  if(act==='order-row')open('order',{row:r});
  if(act==='new-order')open('order');
  if(act==='convert')open('order',{source:s});
  if(act==='edit-order')open('order',{old:orders[i]});
  if(act==='close-order')open('archive',{old:orders[i]});
  if(act==='new-tender'||act==='new-study')open(act.slice(4));
  if(act==='edit-source')open(s.kind,{old:s});
  if(act==='archive-source')open('archive',{old:s});
  if(act==='import')open('history',{old:history});
  if(act==='archive-history')open('archive',{old:history});
 },options);
 function tick(){
  if(document.hidden||!io.active())return;
  if(Date.now()-readAt>=900000)updateFeed();
  if(navigator.onLine)io.reload();
  else hydrate();
 }
 const timer=setInterval(tick,90000);
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&Date.now()-readAt>=900000)updateFeed()},options);
 hydrate();updateFeed();
 return {refresh:hydrate,destroy(){
  clearInterval(timer);controller.abort();if(dialog.open)dialog.close();
  selected.clear();expanded.clear();root.replaceChildren();
 }};
}
