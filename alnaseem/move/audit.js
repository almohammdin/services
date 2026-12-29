import * as U from '../count/units.js?v=3.7.0';
import {balances,legs,affects,after,day,placeOf,isTrial,esc as h,spec} from './model.js?v=3';

export function totals(rows){
 const plants=rows.filter(r=>r.confirmed&&!U.area(r.item)),areas=rows.filter(r=>r.confirmed&&U.area(r.item));
 const sum=(list,k)=>list.length?U.round(list.reduce((s,r)=>s+r[k],0)):null;
 return {qty:sum(plants,'qty'),held:sum(plants,'held'),available:sum(plants,'available'),
  area:sum(areas,'qty'),areaHeld:sum(areas,'held'),areaFree:sum(areas,'available'),review:rows.filter(r=>!r.confirmed)};
}
export function guard(data,m){
 const {plan,key}=data;
 if(isTrial(m))return 'السجلات التجريبية السابقة للقراءة فقط.';
 const src=placeOf(m.site,m.plot,plan);
 if(src.ambiguous)return 'تعذر تحديد الحوض. اختر رقم حوض معتمدا ولا تجمع رقمين مختلفين.';
 if(m.type==='transfer'){
  const dest=placeOf(m.toSite,m.toPlot,plan);
  if(dest.ambiguous||dest.key===src.key)return 'اختر وجهة محددة تختلف عن موضع الإرسال.';
 }
 if(!['sale','issue','loss','transfer','repot','growth','hold','release','adjustDown'].includes(m.type))return '';
 const at=m.at||new Date().toISOString();
 const read=opts=>balances({...data,site:'',trial:false,...opts});
 const match=r=>r.key===src.key&&key(r.item)===key(m.item);
 const sameDay=t=>t&&t>at;
 const prior=read({to:m.date,counts:data.counts.map(c=>c.date!==m.date?c:{...c,rows:c.rows.filter(r=>!sameDay(r.observedAt||c.updated))}),
  moves:data.moves.filter(r=>r.date!==m.date||!sameDay(r.at)).map(r=>!r.receipts?r:{...r,receipts:r.receipts.filter(v=>v.date!==m.date||!sameDay(v.at))})}).find(match);
 const release=m.type==='release';
 if(!prior||!release&&!prior.confirmed)return 'لا يوجد رصيد مؤكد لهذا الصنف والمقاس في الموضع المختار. راجع الجرد أولا.';
 const max=release?prior.held:prior.available;
 if(m.qty>max)return (release?'المحجوز':'المتاح')+' في هذا الموضع '+U.fmt(max)+(U.area(m.item)?' م²':' شتلة')+'. راجع الكمية.';
 const end=read({to:day(),moves:[...data.moves,m]}).find(match);
 if(!end||!release&&!end.confirmed||end.qty<end.held||end.held<0)return 'هذه الحركة تتعارض مع حركات لاحقة أو كميات محجوزة.';
 return '';
}
const names={sale:'بيع',loss:'تالف',issue:'صرف داخلي',sent:'نقل صادر',received:'نقل وارد',repotOut:'تغيير وعاء صادر',repotIn:'تغيير وعاء وارد',growthOut:'نمو صادر',growthIn:'نمو وارد',production:'إنتاج',purchase:'شراء',return:'مرتجع عميل',incoming:'إضافة',adjustDown:'تسوية نقص',adjustUp:'تسوية زيادة',hold:'حجز',release:'فك حجز'};
export function trace(row,{moves,key,plan,to,trial=false}){
 const entries=[];
 for(const m of legs(moves.filter(m=>isTrial(m)===trial))){
  if(m.date>to)continue;
  const reservation=['hold','release'].includes(m.type);
  if(!reservation&&!after(m,row.base))continue;
  const changes=reservation?[{site:m.site,plot:m.plot,item:m.item,reason:m.type,delta:m.type==='hold'?+m.qty:-m.qty}]:affects(m);
  for(const a of changes){
   if(placeOf(a.site,a.plot,plan).key!==row.key||key(a.item)!==key(row.item))continue;
   entries.push({date:m.date,at:m.at,id:m.source||m.id,reason:a.reason,delta:a.delta,reservation,
    other:a.reason==='sent'?m.toSite:a.reason==='received'?(m.source?moves.find(s=>s.id===m.source)?.site:m.site):m.toItem?spec(a.delta<0?m.toItem:m.item):'',note:m.note});
  }
 }
 return entries.sort((a,b)=>a.date.localeCompare(b.date)||(a.at||'').localeCompare(b.at||''));
}
export function showTrace(ctx,row){
 const {trial,stock,plan,to,key}=ctx;
 const moves=ctx.entries('move'),steps=trace(row,{trial,plan,to,key,moves});
 const qty=n=>'<bdi dir="ltr">'+U.fmt(n)+'</bdi>'+(U.area(row.item)?' م²':' شتلة');
 const clock=at=>at&&Number.isFinite(Date.parse(at))?new Date(at).toLocaleTimeString('en-GB',{timeZone:'Asia/Riyadh'}):'';
 const line=(title,detail,n)=>'<div class="mv11-detail"><span>'+h(title)+'<small>'+h(detail)+'</small></span><bdi>'+qty(n)+'</bdi></div>';
 const base=row.base,refs=row.baseRows||[];
 const origin=[...new Set(refs.map(r=>r.importName||r.sourceLabel||r.sourceCell||r.paperCode||base.source).filter(Boolean))];
 const box=ctx.modal('من أين جاء الرقم؟','<div class="mv11-confirm ns-trace"><small>'+(trial?'تجريبي سابق · خارج الفعلي':row.confirmed?'فعلي · معتمد':'للمراجعة · خارج الرصيد المعتمد')+' · '+h(to)+'</small>'+
  '<strong>'+h([row.item.name,spec(row.item),row.site,row.plot].filter(Boolean).join(' · '))+'</strong>'+
  (base?line('آخر جرد',base.date+' · '+clock(base.updated),row.start):'<p>'+(row.derived?'انتقل من رصيد مؤكد.':'لا يوجد جرد افتتاحي لهذا المقاس في الموضع المحدد.')+'</p>')+
  refs.filter(r=>r.addedQty!=null||r.importInfo?.mode==='add').map(r=>line('الرصيد السابق', '',r.priorQty??r.importInfo?.opening??0)+line('الدفعة المضافة','',r.addedQty??r.importInfo?.qty)).join('')+
  origin.map(t=>'<small>المصدر · '+h(t)+'</small>').join('')+
  steps.map(s=>line(names[s.reason]||s.reason,[s.date,clock(s.at),s.other,s.note,s.reservation?'يؤثر على المتاح فقط':''].filter(Boolean).join(' · '),s.delta)).join('')+
  line(row.confirmed?'الموجود':'صافي السجل للمراجعة','',row.qty)+line('المحجوز','',row.held)+(row.confirmed?line('المتاح','',row.available):'')+
  '<small>توقيت السعودية · '+(stock.lastSync?'آخر تحديث '+h(stock.lastSync.slice(0,10))+' '+clock(stock.lastSync):'بانتظار المزامنة')+'</small>'+
  (base?'<button class="d7-text" data-base>عرض الجرد المصدر</button>':'')+
  (!trial&&row.section&&/^(\d+)$/.test(row.section)&&plan?.profile?.site===row.location?'<button class="d7-text" data-map>عرض الحوض على الخريطة</button>':'')+'</div>');
 const view=box.querySelector('[data-base]'),map=box.querySelector('[data-map]');
 if(view)view.onclick=()=>{box.close();ctx.viewBase(base)};
 if(map)map.onclick=()=>{box.close();ctx.bed('main-'+row.section)};
}
