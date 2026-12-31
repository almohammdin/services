// Read-only comparison of saved sale movements with today's confirmed, unreserved stock.
(() => {
 'use strict';
 const months='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');
 const round=n=>Math.round(n*10000)/10000;
 const validDay=s=>typeof s==='string'&&/^\d{4}-\d\d-\d\d$/.test(s)&&Number.isFinite(Date.parse(s))&&new Date(s).toISOString().slice(0,10)===s;
 function startDay(target,input){
  const days=String(input).trim().replace(/[٠-٩۰-۹]/g,n=>String(n.charCodeAt(0)&15));
  if(!/^\d{1,4}$/.test(days)||!validDay(target))return null;
  return new Date(Date.parse(target)-Number(days)*86400000).toISOString().slice(0,10);
 }
 function plan({month,today,moves=[],balances=[],key,area}){
  if(!Number.isInteger(month)||month<0||month>11||!validDay(today))return null;
  const current=+today.slice(5,7)-1, year=+today.slice(0,4);
  const end=month<current?year:year-1;
  const years=[end-2,end-1,end];
  const target=(month>current?year:year+1)+'-'+String(month+1).padStart(2,'0')+'-01';
  const items=new Map(), id=item=>JSON.stringify([area(item),key(item)]);
  for(const m of moves){
   const qty=Number(m.qty);
   if(m.type!=='sale'||m.void||m.trial||m.pending||!m.item?.name||!validDay(m.date)||
     m.date>today||+m.date.slice(5,7)!==month+1||!Number.isFinite(qty)||qty<=0)continue;
   const y=+m.date.slice(0,4);
   if(y<years[0])continue;
   const sku=id(m.item);
   if(!items.has(sku))items.set(sku,{item:m.item,area:area(m.item),sales:new Map(),available:null,held:0,review:false});
   const r=items.get(sku);
   r.sales.set(y,round((r.sales.get(y)||0)+qty));
  }
  for(const b of balances){
   if(b.trial||!b.item?.name)continue;
   const r=items.get(id(b.item));
   if(!r)continue;
   // One unresolved plot makes the combined availability uncertain.
   if(!b.confirmed||b.unconfirmed||!Number.isFinite(b.available)||b.available<0){
    r.review=true;
    continue;
   }
   r.available=round((r.available??0)+b.available);
   r.held=round(r.held+(b.held||0));
  }
  const rows=[...items.values()];
  for(const r of rows){
   // An unobserved month is not a recorded zero. The current month never enters the median.
   const observed=years.map(y=>r.sales.get(y)).filter(Number.isFinite).sort((a,b)=>a-b);
   const median=observed.length===3?observed[1]:observed.length===2?(observed[0]+observed[1])/2:null;
   r.basis=median==null?null:r.area?round(median):Math.ceil(median);
   r.gap=r.basis==null||r.review||r.available==null?null:round(Math.max(0,r.basis-r.available));
  }
  rows.sort((a,b)=>Number(a.area)-Number(b.area)||(b.gap??-1)-(a.gap??-1)||(b.basis??0)-(a.basis??0));
  return {rows,target,years};
 }

 function render(container,data){
  const result=plan(data);
  container.replaceChildren();
  const add=(parent,tag,cls,text)=>{
   const el=document.createElement(tag);
   if(cls)el.className=cls;
   if(text!=null)el.textContent=text;
   parent.append(el);
   return el;
  };
  const root=add(container,'div','ss-plan');
  if(!result)return add(root,'p','','اختر شهرا للمقارنة.');
  const {rows,target,years}=result;
  const {month,today,fmt}=data;
  const label=months[month];
  if(!rows.length)return add(root,'p','','لا توجد حركات بيع معتمدة لشهر '+label+' في النطاق المحدد منذ '+years[0]+'.');
  add(root,'strong','','الاستعداد لشهر '+label+' '+target.slice(0,4));
  add(root,'p','','تقدير التجهيز حسب المتاح اليوم بعد الحجز ووسيط المبيعات المسجلة في '+label+' خلال موسمين أو 3 بين '+years[0]+' و'+years[2]+'.');
  function itemRow(r){
   const item=r.item, unit=r.area?' م²':' شتلة';
   const amount=n=>fmt(n)+unit;
   const box=add(root,'details','ss-sku');
   const summary=add(box,'summary');
   const title=add(summary,'span');
   const spec=r.area?'م²':[item.pot,item.diameter&&item.diameter+'″',item.height&&item.height+' سم'].filter(Boolean).join(' · ');
   add(title,'strong','',[item.name,spec].filter(Boolean).join(' · '));
   const info=[];
   if(r.basis!=null)info.push('المعتاد '+amount(r.basis));
   if(r.available!=null&&!r.review)info.push('المتاح '+amount(r.available));
   if(r.basis==null)info.push('المباع المسجل '+[...r.sales].map(([y,n])=>y+' ('+amount(n)+')').join('، '));
   add(title,'small','',info.join(' · '));
   const state=r.basis==null?'المواسم غير كافية':r.review?'راجع الرصيد':r.available==null?'الرصيد غير متاح':
    r.gap?'للتجهيز '+amount(r.gap):'المتاح يكفي';
   add(summary,'span',r.gap?'ss-gap':'ss-status',state);
   const detail=add(box,'div','ss-facts');
   for(const y of years)add(detail,'span','',y+' · '+(r.sales.has(y)?amount(r.sales.get(y)):'غير مسجل'));
   if(r.sales.has(years[2]+1))add(detail,'span','','الشهر الجاري · '+amount(r.sales.get(years[2]+1)));
   if(r.held&&!r.review)add(detail,'span','','محجوز · '+amount(r.held));
   if(r.review)add(detail,'span','','يوجد رصيد غير مؤكد لهذا المقاس.');
   const schedule=add(box,'div','ss-lead');
   const entry=add(schedule,'label','','مدة التجهيز بالأيام');
   const input=add(entry,'input');
   input.inputMode='numeric'; input.autocomplete='off'; input.dir='ltr';
   const output=add(schedule,'output');
   output.setAttribute('aria-live','polite');
   input.oninput=()=>{
    if(!input.value.trim()){output.textContent='';return}
    const start=startDay(target,input.value);
    output.textContent=!start?'أدخل عددا صحيحا من 0 إلى 9,999.':
     (start<today?'تجاوزنا موعد البدء التقديري · ':'بدء التجهيز · ')+
      Number(start.slice(8))+' '+months[Number(start.slice(5,7))-1]+' '+start.slice(0,4);
   };
  }
  let listed=0;
  function more(){
   rows.slice(listed,listed+5).forEach(itemRow);
   listed+=5;
   if(listed<rows.length){
    const next=add(root,'button','ss-next','عرض المزيد · تبقى '+fmt(rows.length-listed));
    next.type='button';
    next.onclick=()=>{
     const first=root.querySelectorAll('.ss-sku').length;
     next.remove();more();root.querySelectorAll('.ss-sku>summary')[first]?.focus();
    };
   }
  }
  more();
 }
 globalThis.NaseemSeasonStock={render,plan,startDay};
})();
