// Only the short seasonal reading is rendered until the disclosure opens.
(() => {
 'use strict';
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const effects=()=>!reduce.matches&&!!Element.prototype.animate&&!document.hidden;
 const svgPath=(points,attr)=>'<path d="'+points+'" '+attr+'/>';
 function curve(values){
  const max=Math.max(...values),span=max-Math.min(...values)||1;
  const pts=values.map((v,i)=>[4+i*8,4+20*(max-v)/span]);
  let path='M'+pts[0];
  for(let n=1;n<pts.length;n++){
   const [x,y]=pts[n];
   path+=' C'+(x-4)+','+pts[n-1][1]+' '+(x-4)+','+y+' '+x+','+y;
  }
  const top=pts[values.indexOf(max)];
  return '<svg aria-hidden="true" viewBox="0 0 96 30" class="sn-trend">'+
   svgPath(path+' V30 H4Z','fill="currentColor" opacity=".08"')+
   svgPath(path,'fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round"')+
   '<circle cx="'+top[0]+'" cy="'+top[1]+'" r="3.4" fill="currentColor"/></svg>';
 }
 const strip=n=>Object.is(n,-0)?0:n;
 const sign=(n,d=0)=>n==null?'—':(Number(n.toFixed(d))>0?'+':'')+strip(Number(n.toFixed(d)))+'%';
 function tone(n,kind,peak){
  if(n==null)return 'na';
  if(kind==='sales')return n===0?'still':'t'+Math.max(1,Math.min(5,Math.ceil(n/peak*5)));
  return n>25?'t5':n>8?'t3':n< -25?'down2':n< -8?'down1':'still';
 }
 function mount(node,config){
  const {model,months,scope,year,start,end,num,amount,money,glyph,safe,excluded,buildingOnly}=config;
  const {rows,baseYears,top,low,hits,profile,share,spikes,commonIds,restricted}=model;
  const years=baseYears.length;
  const $=sel=>node.querySelector(sel), body=$('.sn-body'), glance=$('.sn-glance');
  const formatNames=ids=>ids.map(i=>months[i]).join('، ');
  const peak=Math.max(1,...rows.flatMap(r=>r.cells.map(c=>c.sales??0)));
  const summary=buildingOnly?'الهيج تحت الإنشاء':!years?'بانتظار سنة مكتملة':
   !top.length?'لا توجد ذروة محددة':'الذروة '+months[top[0]];
  glance.innerHTML='<span>'+summary+'</span>'+(top.length?'<bdi>'+sign(profile[top[0]])+'</bdi>'+curve(profile):'');
  if(buildingOnly&&!rows.some(row=>row.cells.some(c=>c.sales!=null))){
   body.innerHTML='<p class="sn-note">لا توجد مبيعات مسجلة للهيج حتى الآن. يبدأ تحليل الموسم بعد بدء التشغيل وتوفر بيانات كافية.</p>';
   return ()=>{};
  }
  const chartYears=rows.filter(r=>baseYears.includes(r.year));
  const typical={year:null,cells:profile.map(strength=>({strength}))};
  let mode=years?'strength':'sales', chosen=start===end?start:top[0]??start;
  let selected=years>1?null:years?baseYears[0]:year,shown=[],offset=0,built=false,windowSize=0;
  let digits,motion;
  const group=()=>mode==='strength'?(years>1?[...chartYears,typical]:chartYears):rows;
  const yearName=row=>row.year??(years>1?'المعتاد':'المؤشر');
  const number=n=>n==null?'—':mode==='sales'?n>0&&n<1000?'&lt;1':num(n/1000):sign(n);
  const dataRange=()=>baseYears.join('، ');
  const dateLabel=(y,m)=>months[m]+' '+y;
  const heading=()=>mode==='strength'?'مقارنة بمتوسط كل سنة':mode==='sales'?'ألف ريال':'مقارنة بالشهر نفسه من العام السابق';
  function section(id,title,icon){
   return '<details class="sn-extra" data-sn="'+id+'"><summary>'+glyph(icon)+'<span>'+title+'</span>'+glyph('ChevronLeft')+'</summary><div class="sn-inside"></div></details>';
  }
  function bind(){
   built=true;
   if(effects()){
    import('./vendor/motion-mini-15.0.4.js').then(m=>motion=m.animate).catch(()=>{});
    import('./vendor/number-flow-0.6.2.js').then(m=>digits=m.canAnimate).catch(()=>{});
   }
   body.innerHTML='<div class="sn-toolbar"><div class="sn-modes" role="group" aria-label="عرض موسمية المبيعات">'+
    [['strength','قوة الموسم'],['sales','المبيعات'],['growth','النمو السنوي']].map(([id,text])=>
     '<button type="button" data-sn-mode="'+id+'" '+(id==='strength'&&!years||id==='growth'&&(buildingOnly||rows.length<2)?'disabled':'')+'>'+text+'</button>').join('')+
    '</div><span class="sn-scope">'+safe(scope)+'</span></div>'+
    '<div class="sn-reading"><div aria-live="polite" aria-atomic="true"><div class="sn-point"></div><div class="sn-caption"></div></div>'+
    '<button type="button" class="sn-drill" aria-expanded="false" aria-controls="snSites">'+glyph('MapPin')+'توزيع المبيعات</button></div>'+
    '<div class="sn-sites" id="snSites" hidden></div>'+
    '<div class="sn-guide"><span></span><div class="sn-years"><button type="button" data-shift="-1" aria-label="السنوات الأقدم">'+glyph('ChevronRight')+'</button><bdi></bdi><button type="button" data-shift="1" aria-label="السنوات الأحدث">'+glyph('ChevronLeft')+'</button></div></div>'+
    '<div class="sn-grid" role="group" aria-label="المبيعات حسب السنة والشهر"></div>'+
    '<div class="sn-legend"></div><p class="sn-note"></p>'+
    (years?section('insight','قراءة الموسم','TrendingUp'):'')+
    (config.hasStock&&!buildingOnly?section('hijri','المواسم الهجرية','CalendarDays')+section('stock','تجهيز المخزون','Sprout'):'');
   if(buildingOnly)$('.sn-toolbar').hidden=true;
   for(const btn of body.querySelectorAll('[data-sn-mode]'))btn.onclick=()=>{
    if(mode===btn.dataset.snMode)return;
    mode=btn.dataset.snMode;
    if(mode==='strength'&&!baseYears.includes(selected))selected=null;
    if(mode!=='strength'&&selected==null)selected=year;
    draw(true);
   };
   for(const b of body.querySelectorAll('[data-shift]'))b.onclick=()=>{
    const list=group();
    offset=Math.max(0,Math.min(list.length-windowSize,offset+Number(b.dataset.shift)));
    if(!list.slice(offset,offset+windowSize).some(r=>r.year===selected))selected=list[offset+(b.dataset.shift==='1'?windowSize-1:0)].year;
    matrix(true);
   };
   $('.sn-drill').onclick=()=>{
    const box=$('.sn-sites');
    box.hidden=!box.hidden;
    $('.sn-drill').setAttribute('aria-expanded',String(!box.hidden));
    if(!box.hidden)sites();
   };
   $('.sn-grid').onclick=e=>{
    const b=e.target.closest('[data-mon]');if(!b)return;
    select(b);
   };
   $('.sn-grid').onkeydown=e=>{
    if(!['ArrowLeft','ArrowRight','ArrowUp','ArrowDown'].includes(e.key))return;
    const b=e.target.closest('[data-mon]');if(!b)return;
    e.preventDefault();
    const vertical=$('.sn-grid').offsetWidth<790;
    const monthMove=vertical?['ArrowDown','ArrowUp'].includes(e.key):['ArrowLeft','ArrowRight'].includes(e.key);
    const step=['ArrowDown','ArrowLeft'].includes(e.key)?1:-1;
    const target=$('.sn-grid [data-mon="'+(+b.dataset.mon+(monthMove?step:0))+'"][data-row="'+(+b.dataset.row+(monthMove?0:step))+'"]');
    if(target){select(target);target.focus({preventScroll:true})}
   };
   const insight=$('[data-sn=insight] .sn-inside');
   if(insight)insight.innerHTML=analysis();
   for(const detail of body.querySelectorAll('.sn-extra'))detail.addEventListener('toggle',()=>{
    if(!detail.open)return;
    for(const other of body.querySelectorAll('.sn-extra'))if(other!==detail)other.open=false;
    if(detail.dataset.sn!=='insight')operations(detail);
   });
   draw(false);
   if('ResizeObserver' in window){
    const observer=new ResizeObserver(()=>{
     if(!node.isConnected){observer.disconnect();return}
     if(node.open&&capacity()!==windowSize)draw(false);
    });
    observer.observe(body);
   }
  }
  function analysis(){
   const line=(title,text)=>'<div><span>'+title+'</span><strong>'+text+'</strong></div>';
   const few=years===1?'سنة مكتملة فقط. تتضح المواسم المتكررة عند توفر سنوات إضافية.':'';
   return '<div class="sn-analysis">'+
    (top.length?line('أقوى الأشهر',formatNames(top)):'')+(low.length?line('أضعف الأشهر',formatNames(low)):'')+
    (share==null?'':line('متوسط حصة أشهر الذروة من مبيعات السنة','<bdi>'+num(share,1)+'%</bdi>'))+
    spikes.map(s=>line('ذروة لم تتكرر',dateLabel(s.year,s.month)+' · <bdi>'+sign(s.strength,1)+'</bdi>')).join('')+
    '</div><p>'+few+' نقارن مبيعات كل شهر بمتوسط أشهر سنته، ثم نأخذ وسيط النسب في '+dataRange()+'. نستخدم آخر 3 سنوات مكتملة متاحة حتى '+year+
    ' لنفس المواقع. نحسب حصة أقوى 3 أشهر من إجمالي كل سنة ثم نأخذ متوسط الحصص.</p>'+
    (restricted?'<p>المواقع المحتسبة'+(commonIds.length?' · '+config.sites(baseYears[0],0,commonIds).map(r=>safe(r.name)).join('، '):'')+'.</p>':'')+
    (years===3?'<p>تظهر الذروة الاستثنائية إذا دخل الشهر ضمن أقوى 3 أشهر في سنة وكان دون المتوسط في السنتين الأخريين.</p>':'');
  }
  const capacity=()=>$('.sn-grid').offsetWidth<470?4:Infinity;
  function draw(animate){
   const list=group();
   windowSize=capacity();
   if(!list.some(r=>r.year===selected))selected=list.at(-1).year;
   const pos=list.findIndex(r=>r.year===selected);
   offset=Math.max(0,Math.min(pos,list.length-windowSize));
   const buttons=[...body.querySelectorAll('[data-sn-mode]')];
   for(const btn of buttons)btn.setAttribute('aria-pressed',String(mode===btn.dataset.snMode));
   $('.sn-modes').style.setProperty('--sn-index',buttons.findIndex(b=>b.dataset.snMode===mode));
   $('.sn-guide>span').textContent=heading();
   const negative=mode==='growth'?'تراجع':'دون المتوسط';
   const positive=mode==='growth'?'نمو':'فوق المتوسط';
   const keys=mode==='sales'?[['t1','أقل'],['t5','أعلى']]:[['down2',negative],['still',mode==='growth'?'تغير طفيف':'قرب المتوسط'],['t5',positive]];
   $('.sn-legend').innerHTML=keys.map(([key,label])=>'<span><i class="sn-'+key+'"></i>'+label+'</span>').join('')+
    (mode!=='strength'?'<span><i class="sn-na"></i>غير متاح</span>':'');
   const notes=[];
   if(mode==='strength')notes.push((years>1?'المعتاد هو وسيط النسب في ':'المصدر سنة مكتملة فقط · ')+dataRange()+(restricted?' للمواقع المشتركة':'')+'.');
   if(mode==='sales'&&rows.some(r=>r.cells.some(c=>c.partial)))notes.push('* مبيعات جزئية.');
   if(mode==='growth'&&rows.some(r=>r.cells.some(c=>c.subset&&c.growth!=null)))notes.push('* للمواقع المشتركة فقط.');
   if(!years&&!buildingOnly)notes.push('لا تتوفر سنة مكتملة بمبيعات موجبة لقياس الموسم.');
   if(excluded.length)notes.push(buildingOnly?'تظهر المبيعات المسجلة فقط. يبدأ تحليل الموسم بعد التشغيل.':'الهيج تحت الإنشاء ومستبعدة من تحليل الموسم والنمو والتجهيز.');
   $('.sn-note').textContent=notes.join(' ');
   matrix(animate);
  }
  function matrix(animate){
   const list=group(),grid=$('.sn-grid');
   shown=list.slice(offset,offset+windowSize);
   const pager=$('.sn-years');
   pager.hidden=list.length<=windowSize;
   pager.querySelector('bdi').textContent=yearName(shown[0])+' – '+yearName(shown.at(-1));
   pager.querySelector('button').disabled=offset===0;
   pager.querySelector('button:last-child').disabled=offset+windowSize>=list.length;
   const pos=(m,i)=>'style="--sn-x:'+(m+2)+';--sn-y:'+(i+2)+'"';
   grid.style.setProperty('--sn-count',shown.length);
   let html='<span class="sn-label" '+pos(-1,-1)+'>'+(mode==='sales'?'ألف ﷼':'%')+'</span>';
   html+=months.map((m,i)=>'<span class="sn-label" data-m="'+i+'" '+pos(i,-1)+'>'+m+'</span>').join('');
   shown.forEach((r,i)=>{
    html+='<span class="sn-label sn-year" data-y="'+i+'" '+pos(-1,i)+'>'+yearName(r)+'</span>';
    r.cells.forEach((cell,m)=>{
     const n=cell[mode], mark=n!=null&&(mode==='sales'&&cell.partial||mode==='growth'&&cell.subset);
     const txt=number(n);
     const label=months[m]+' '+yearName(r)+'، '+(n==null?(mode==='growth'?cell.reason:'غير مسجل'):mode==='sales'?amount(n)+' ريال':sign(n,1))+
      (mark?(mode==='sales'?'، مبيعات جزئية':'، مواقع مشتركة'):'');
     html+='<button type="button" class="sn-cell sn-'+tone(n,mode,peak)+(r.year==null?' sn-avg':'')+(r.year===year&&m>=start&&m<=end&&!(start===0&&end>=10)?' sn-period':'')+
      '" '+pos(m,i)+' data-row="'+i+'" data-mon="'+m+'" aria-label="'+safe(label)+'" title="'+safe(label)+'"><bdi dir="ltr">'+txt+'</bdi>'+(mark?'<sup>*</sup>':'')+'</button>';
    });
   });
   grid.innerHTML=html;
   read(animate);
   if(animate&&effects()&&motion){
    for(let i=0;i<shown.length;i++){
     const cells=[...grid.querySelectorAll('[data-row="'+i+'"]')];
     motion(cells,{opacity:[.45,1],transform:['translateY(6px)','none']},{duration:.26,delay:i*.035,ease:[.21,.78,.21,1]});
    }
   }
  }
  function select(button){
   const row=shown[+button.dataset.row];
   if(selected===row.year&&chosen===+button.dataset.mon)return;
   selected=row.year;chosen=+button.dataset.mon;
   read(true);
  }
  function point(el,text,value,suffix,animated){
   const old=el.dataset.value,oldKind=el.dataset.kind;
   el.dataset.value=value??'';el.dataset.kind=mode;
   el.textContent=text;
   if(value==null)return;
   const output=document.createElement('bdi');
   output.dir='ltr';
   output.textContent=suffix==='%'?sign(value,1):amount(value);
   el.append(output,suffix==='%'?'':' ريال');
   if(!animated||!digits||!effects()||oldKind!==mode||!old||Number(old)===value)return;
   const flow=document.createElement('number-flow');
   flow.setAttribute('aria-hidden','true');flow.locales='en-US';
   flow.format={maximumFractionDigits:suffix==='%'?1:2,signDisplay:suffix==='%'?'exceptZero':'auto'};
   flow.numberSuffix=suffix;
   flow.transformTiming={duration:380,easing:'cubic-bezier(.2,.75,.18,1)'};
   flow.opacityTiming={duration:150,easing:'ease-out'};
   const clear=()=>{flow.remove();output.classList.remove('sn-roll')};
   try{
    output.append(flow);flow.update(Number(old));
    if(!flow.computedAnimated)return clear();
    output.classList.add('sn-roll');
    flow.addEventListener('animationsfinish',clear,{once:true});
    flow.update(value);
    setTimeout(clear,510);
   }catch{clear()}
  }
  function read(animate){
   const i=shown.findIndex(r=>r.year===selected);
   const cell=shown[i].cells[chosen],n=cell[mode];
   for(const b of body.querySelectorAll('.sn-cell')){
    const on=+b.dataset.mon===chosen&&+b.dataset.row===i;
    b.tabIndex=on?0:-1;
    b.setAttribute('aria-pressed',String(on));
   }
   for(const label of body.querySelectorAll('.sn-label'))label.classList.toggle('sn-on',+label.dataset.m===chosen||+label.dataset.y===i);
   const caption=$('.sn-caption');
   const label=months[chosen]+(selected?' '+selected:'');
   point($('.sn-point'),label+' · '+(n==null?'غير متاح':''),n,mode==='sales'?'':'%',animate);
   if(mode==='strength'){
    const rank='ضمن أقوى 3 أشهر في '+hits[chosen]+' من '+years+' سنوات';
    caption.textContent=selected?amount(cell.strengthSales)+' ريال · متوسط الشهر '+amount(shown[i].strengthTotal/12)+' ريال':
      (years>1?rank:'سنة مكتملة فقط')+' · '+(n>0?'فوق المتوسط':n<0?'دون المتوسط':'عند المتوسط');
   }else if(mode==='sales')caption.textContent=cell.sales==null?(cell.closed?'لا توجد مبيعات مسجلة':'خارج الفترة المسجلة'):
      (cell.partial?'مبيعات جزئية':buildingOnly?'مبيعات مسجلة':cell.growth==null?cell.reason:'النمو السنوي '+sign(cell.growth,1)+(cell.subset?' للمواقع المشتركة':''));
   else caption.textContent=n==null?cell.reason:amount(cell.compared)+' مقابل '+amount(cell.prior)+' ريال'+(cell.subset?' · للمواقع المشتركة':'');
   const drill=$('.sn-drill');
   drill.hidden=selected!=null&&(cell.sales==null||mode==='growth'&&cell.growth==null);
   if(drill.hidden){$('.sn-sites').hidden=true;drill.setAttribute('aria-expanded','false')}
   if(!$('.sn-sites').hidden)sites();
   const stock=$('[data-sn=stock]');
   if(stock){
    stock.querySelector('summary span').textContent='تجهيز المخزون · '+months[chosen];
    if(stock.open&&stock.dataset.month!==String(chosen))operations(stock);
   }
  }
  function sites(){
   const y=selected??baseYears.at(-1);
   const row=rows.find(r=>r.year===y);
   const last=rows.find(r=>r.year===y-1);
   const ids=mode==='strength'?commonIds:mode==='growth'?
    row.siteIds.filter(id=>!excluded.includes(id)&&last?.siteIds.includes(id)):row.siteIds;
   const entries=config.sites(y,chosen,ids).sort((a,b)=>(b.sales??-Infinity)-(a.sales??-Infinity));
   const den=entries.reduce((s,r)=>s+Math.max(0,r.sales||0),0);
   const target=$('.sn-sites');
   target.innerHTML='<div class="sn-head"><strong>مبيعات '+dateLabel(y,chosen)+'</strong><button type="button">تفاصيل الشهر '+glyph('ChevronLeft')+'</button></div>'+
    entries.map(r=>'<div class="sn-site"><span>'+safe(r.name)+'</span><i aria-hidden="true"><u style="width:'+(den?Math.max(0,r.sales||0)*100/den:0)+'%"></u></i><b>'+(r.sales==null?'غير مسجل':money(r.sales))+'</b></div>').join('');
   target.querySelector('button').onclick=()=>config.openMonth(y,chosen);
  }
  function operations(detail){
   const stock=detail.dataset.sn==='stock';
   const provider=stock?window.NaseemSeasonStock:window.NaseemSeasonHijri;
   const area=detail.querySelector('.sn-inside');
   const model=config.source(stock);
   detail.dataset.month=chosen;
   if(model.notice||!provider){area.textContent=model.notice||'تعذر تحميل التفاصيل.';return}
   provider.render(area,{...model,month:chosen});
  }
  node.addEventListener('toggle',()=>{
   if(!node.open)return;
   if(!built)bind();
   else for(const detail of body.querySelectorAll('.sn-extra[open]:not([data-sn=insight])'))operations(detail);
  });
  if(node.open)bind();
  return ()=>{
   if(!node.isConnected||!built||!node.open)return;
   for(const detail of body.querySelectorAll('.sn-extra[open]:not([data-sn=insight])')){
    if(!detail.contains(document.activeElement))operations(detail);
   }
  };
 }
 globalThis.NaseemSeason={mount};
})();
