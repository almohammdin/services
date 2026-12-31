// Only dated, approved sale movements supplied by the current workspace.
// Currency is never inferred from stock prices or an allocation of monthly revenue.
(() => {
 'use strict';
 const names=['محرم','صفر','ربيع الأول','ربيع الآخر','جمادى الأولى','جمادى الآخرة','رجب','شعبان','رمضان','شوال','ذو القعدة','ذو الحجة'];
 const months=names.map((title,i)=>({title,month:i+1}));
 const windows=[
  months[8],
  {title:'عيد الفطر',month:10,from:1,to:3,span:'1–3 شوال'},
  {title:'الحج',month:12,from:8,to:13,span:'8–13 ذو الحجة'},
  {title:'عيد الأضحى',month:12,from:10,to:13,span:'10–13 ذو الحجة'}
 ];
 function calendar(){
  try {
   const date=new Intl.DateTimeFormat('ar-SA-u-ca-islamic-umalqura-nu-latn',{
    timeZone:'Asia/Riyadh',year:'numeric',month:'numeric',day:'numeric'
   });
   // A device may silently fall back to another calendar.
   if(date.resolvedOptions().calendar!=='islamic-umalqura')return null;
   return iso=>{
    if(!/^\d{4}-\d{2}-\d{2}$/.test(iso))return null;
    const noon=new Date(iso+'T09:00:00Z');
    if(!Number.isFinite(+noon)||noon.toISOString().slice(0,10)!==iso)return null;
    const parts={};
    for(const {type,value} of date.formatToParts(noon)){
     if(['day','month','year'].includes(type))parts[type]=Number(value);
    }
    return parts.year&&parts.month&&parts.day?parts:null;
   };
  } catch {return null}
 }

 function group({moves,today,area},convert=calendar()){
  const until=convert?.(today);
  if(!until)return null;
  const days=new Map();
  for(const m of moves){
   if(m?.type!=='sale'||m.void||m.trial||m.pending||!m.item||m.date>today)continue;
   const turf=area(m.item);
   if(!(turf?/^\d+(?:\.\d{1,4})?$/:/^\d+$/).test(String(m.qty)))continue;
   if(!days.has(m.date)){
    const d=convert(m.date);
    days.set(m.date,d&&{...d,plants:null,area:null});
   }
   const row=days.get(m.date);
   if(!row)continue;
   if(turf)row.area=(row.area??0)+Math.round(Number(m.qty)*10000);
   else row.plants=(row.plants??0)+Number(m.qty);
  }
  const rows=[...days.values()].filter(Boolean);
  const years=[...new Set(rows.map(d=>d.year))].sort((a,b)=>b-a);
  function totals(year,period){
   let plants=null,area=null;
   for(const d of rows){
    if(d.year!==year||d.month!==period.month||d.day<(period.from??1)||d.day>(period.to??30))continue;
    if(d.plants!=null)plants=(plants??0)+d.plants;
    if(d.area!=null)area=(area??0)+d.area;
   }
   return {plants,area:area==null?null:area/10000};
  }
  return {years,until,totals};
 }
 const node=(tag,text)=>{
  const el=document.createElement(tag);
  if(text!=null)el.textContent=text;
  return el;
 };
 function render(container,input){
  const model=group(input);
  const root=node('div');
  root.className='ns-hijri';
  container.replaceChildren(root);
  if(!model||!model.years.length){
   root.append(node('p',model?'لا توجد حركات بيع مؤرخة ومعتمدة لهذا النطاق.':'تقويم أم القرى غير متاح في هذا المتصفح.'));
   return;
  }
  const {years,totals,until}=model;
  let year=years[0];
  const bar=node('div'),area=node('div'),switcher=node('div');
  area.setAttribute('aria-live','polite');
  bar.className='ns-hijri-bar';
  const modes=['المواسم','الأشهر'].map(t=>node('button',t));
  switcher.setAttribute('role','group');
  switcher.setAttribute('aria-label','الفترات الهجرية');
  switcher.append(...modes);
  bar.append(switcher);
  if(years.length>1){
   const picker=node('select');
   picker.setAttribute('aria-label','السنة الهجرية');
   for(const y of years){
    const option=node('option',y+' هـ');
    option.value=y;
    picker.append(option);
   }
   picker.onchange=()=>{year=Number(picker.value);draw()};
   bar.append(picker);
  }
  function quantity(el,total){
   for(const [n,unit] of [[total.plants,'شتلة'],[total.area,'م²']]){
    if(n==null)continue;
    const label=node('span');
    label.append(node('bdi',input.fmt(n)),' '+unit);
    el.append(label);
   }
   if(!el.childElementCount)el.textContent='—';
  }
  const available=(y,p)=>{
   const t=totals(y,p);
   return t.plants!=null||t.area!=null;
  };
  let monthly=!windows.some(p=>available(year,p)||available(year-1,p));
  function draw(){
   modes.forEach((b,i)=>b.setAttribute('aria-pressed',String(Boolean(i)===monthly)));
   const table=node('table'),periods=monthly?months:windows;
   table.setAttribute('aria-label','الكميات المباعة حسب تقويم أم القرى');
   const head=table.createTHead().insertRow(),body=table.createTBody();
   const compare=years.includes(year-1);
   const columns=compare?[year,year-1]:[year];
   for(const name of [monthly?'الشهر':'الموسم',...columns.map(y=>y+' هـ')]){
    const th=node('th',name);th.scope='col';head.append(th);
   }
   for(const p of periods){
    const row=body.insertRow(),th=node('th',p.title);
    th.scope='row';
    if(p.span)th.append(node('small',p.span));
    row.append(th);
    for(const y of columns){
     const cell=row.insertCell();
     if(y===until.year&&(p.month>until.month||p.month===until.month&&p.from>until.day)){
      cell.textContent='لم يبدأ';
     }else{
      quantity(cell,totals(y,p));
      if(y===until.year&&p.month===until.month&&until.day<=(p.to??30))cell.append(node('small','حتى يوم '+until.day));
     }
    }
   }
   const note='كميات البيع المسجلة بتقويم أم القرى. — لا توجد حركة مسجلة.'+
    (monthly?'':' أيام الأضحى ضمن فترة الحج.')+
    (compare?'':' لا تتوفر مقارنة بالسنة السابقة.');
   area.replaceChildren(table,node('p',note));
  }
  modes.forEach((b,i)=>{b.type='button';b.onclick=()=>{monthly=Boolean(i);draw()}});
  root.append(bar,area);
  draw();
 }
 globalThis.NaseemSeasonHijri={render,group,months,windows};
})();
