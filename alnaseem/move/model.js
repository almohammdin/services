import * as U from '../count/units.js?v=3.7.0';
import {line,validId} from '../count/format.js?v=4.6.0';
import {mainBeds} from '../count/beds.js?v=1';
export const prefix='a11e5ee014ab';
export const actions=['sale','loss','transfer','growth','repot','production','purchase','return','issue'];
export const day=(d=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export const digits=v=>String(v??'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[०-९০-৯൦-൯]/g,c=>String((c.charCodeAt(0)&15)-6)).replace(/٫/g,'.').trim();
export const fold=v=>digits(v).toLowerCase().normalize('NFC').replace(/\s+/g,' ');
export const clean=s=>fold(s).replace(/[\u064B-\u065Fـ\u200e\u200f\u061c\u2066-\u2069]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').trim();
export const mainSite='المزرعة الرئيسية';
const mainAliases=new Set(['الرئيسيه','المزرعه الرئيسيه','المزرعه الرئيسه']);
const siteKey=s=>mainAliases.has(clean(s))?clean(mainSite):clean(s);
export const sameFarm=(a,b)=>!!a&&!!b&&siteKey(a)===siteKey(b);
const standardBeds=mainBeds();
export const isBed=z=>!!z&&/^[1-9]\d{0,7}$/.test(z.number)&&z.id==='main-'+z.number;
export const numberKey=value=>clean(value)
 .replace(/^(?:(?:رقم\s+)?(?:الحوض|حوض|bed)(?:\s+(?:رقم|no\.?|number))?)\s*[-#:]?\s*/,'')
 .replace(/^0+(?=\d)/,'');
export function bedMatch(beds,value){
 const key=numberKey(value);
 if(!key)return;
 const direct=beds.find(b=>b.number===key||'main-'+b.number===key);
 if(direct)return direct;
 const named=beds.filter(b=>b.name&&[clean(b.name),numberKey(b.name),clean(b.number+' · '+b.name),clean(b.number+' '+b.name),clean(b.number+' - '+b.name)].includes(key));
 return named.length===1?named[0]:undefined;
}

// Do not let a transfer from a trial create a real receipt, or the opposite.
const trialName=s=>/(?:^|\/)\s*نموذج تجريبي(?:\s|\/|$)/.test(clean(s));
export function isTrial(r){
 if(typeof r==='string')return trialName(r);
 return !!r&&(r.trial===true||[r.site,r.location,r.bed,r.plot,r.toSite,r.toPlot].some(trialName)||
  !!r.receipts?.some(a=>trialName(a.plot))||!!r.rows?.length&&r.rows.every(a=>trialName(a.plot)));
}
// Canonicalise a physical position only when all supplied references agree.
// A name shared by several beds cannot identify any one of them.
export function placeOf(site,plot='',plan,meta={}){
 const raw=String(site||meta.location||'').trim(),parts=raw.split(/\s*\/\s*/);
 const parent=parts.shift(),suffix=parts.join(' / '),extra=String(meta.bed??'').trim();
 const root=plan?.profile?.site||mainSite;
 const mapped=sameFarm(parent,root);
 const location=mapped?root:parent;
 const section=suffix||extra;
 plot=String(plot??'').trim();
 const result=(address,sub,section,ambiguous=false,detail='')=>({
  site:address,plot:sub,section,location,ambiguous,
  key:JSON.stringify([fold(address),fold(sub),detail])
 });
 if(!mapped||isTrial({site:raw,plot,bed:extra}))return result(raw,plot,section);
 const refs=[suffix,extra,plot].filter(Boolean);
 if(refs.length||meta.farmBedId){
  const beds=plan?.zones&&plan.version!==1?plan.zones.filter(isBed):standardBeds;
  const resolved=refs.map(v=>bedMatch(beds,v));
  if(meta.farmBedId)resolved.push(beds.find(b=>b.id===meta.farmBedId));
  const bed=resolved[0];
  if(bed&&resolved.every(b=>b===bed)&&(!meta.location||sameFarm(meta.location,location)||fold(meta.location)===fold(raw)))
   return result(location+' / '+bed.number,'',bed.number);
  return result(raw,plot,section,true,JSON.stringify([fold(extra),fold(meta.farmBedId),fold(meta.location)]));
 }
 return result(location,'','');
}
const scopeFor=(site,plan)=>site==='__yard__'?{yard:true,location:plan?.profile?.site||mainSite}:site?placeOf(site,'',plan):null;
function inside(place,scope){
 if(scope?.yard)return sameFarm(place.location,scope.location)&&!isTrial(place)&&
  (place.ambiguous||!place.section&&!place.plot);
 return !scope||place.key===scope.key||(!scope.section&&!scope.plot&&sameFarm(place.location,scope.location));
}
export function inScope(site,filter='',plot='',plan,meta={}){
 return !filter||inside(placeOf(site,plot,plan,meta),scopeFor(filter,plan));
}
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const spec=r=>[r.pot,r.diameter&&r.diameter+'″',r.height&&r.height+' cm',r.plot].filter(Boolean).join(' · ');
export const openQty=r=>U.round(+r.qty-(r.receipts||[]).reduce((s,a)=>s+Number(a.qty),0));
function check(x){if(!x)throw Error('invalid')}
// Only these fields can travel with a balance or an approved movement.
export function slim({name,pot,diameter,height,barcode,retail,productId,serial,localId}){
 return {name,pot,diameter,height,barcode,...(retail?{retail:true,productId,serial,...(localId?{localId}:{})}:{})};
}
function cleanItem(item,items=[]){
 // Public submissions identify a candidate. Only the site's approved stock
 // supplies product identifiers. Older links sent a grade and barcode alone.
 const branch=items.filter(a=>a.retail);
 if(item.retail||branch.length){
  const same=a=>['name','pot','diameter','height'].every(k=>fold(a[k])===fold(item[k]));
  const grades=items.filter(same);
  if(item.retail||grades.some(a=>a.retail)||item.barcode&&branch.some(a=>a.barcode===item.barcode)){
   const hits=grades.filter(a=>(!item.barcode||a.barcode===item.barcode)&&(!item.retail||
    a.retail&&a.productId===item.productId&&(a.localId||'')===(item.localId||'')&&a.serial===item.serial&&a.barcode===item.barcode));
   check(hits.length>0);
   if(hits.some(a=>a.retail)){
    const a=hits[0];
    check(hits.every(b=>b.retail&&a.productId===b.productId&&a.localId===b.localId&&a.serial===b.serial&&a.barcode===b.barcode));
    return slim(a);
   }
  }
 }

 const name=line(item.name,96,true),pot=line(item.pot,64),diameter=line(item.diameter||'',24),height=line(item.height||'',24),barcode=line(item.barcode||'',64);
 check(!U.invalidProduction(pot));
 const a=U.area({pot});
 check(!a||(!diameter&&!height));
 return {name,pot,diameter,height,barcode,...(a?{area:true,spec:'area'}:{})};
}
const bounds=s=>s.split('–').map(Number);
const dimension=s=>/^\d+(\.\d+)?(–\d+(\.\d+)?)?$/.test(s)&&bounds(s).every(n=>n>0)&&bounds(s)[0]<=bounds(s).at(-1);
export function checkChange(type,a,b){
 check(!U.area(a)&&!U.area(b)&&a.name===b.name);
 if(type==='repot'){
  check(b.pot&&fold(a.pot)!==fold(b.pot)&&a.diameter===b.diameter&&a.height===b.height);return;
 }
 check(a.pot===b.pot);
 let up=false;
 for(const field of ['diameter','height']){
  if(a[field]===b[field])continue;
  check(dimension(a[field])&&dimension(b[field]));
  const x=bounds(a[field]),y=bounds(b[field]);
  check(y[0]>=x[0]&&y.at(-1)>=x.at(-1));
  if(y[0]>=x.at(-1)&&y.at(-1)>x.at(-1))up=true;
 }
 check(up);
}
// Never trust identity, site, status, balance, price or revision from the public form.
export function normalize(task,p,now=new Date()){
 const {type,at}=p;
 check(task.kind==='movements'&&(actions.includes(type)||type==='receive'));
 check(typeof at==='string'&&new Date(at).toISOString()===at&&Date.parse(at)<=+now+300000);
 const date=day(new Date(at));
 check(date<=day(now)&&Date.parse(at)>=Date.parse(task.created)-300000);
 const m={type,site:task.site,worker:task.worker,at,date,note:line(p.note||'',160),qty:Number(p.qty),plot:line(p.plot||'',34)};
 check(typeof p.qty==='number'&&p.qty>0&&U.validQty(String(p.qty),true));
 if(type==='receive'){
  check(/^z_n11_m_[0-9a-f]{32}$/.test(p.transfer));
  return {...m,transfer:p.transfer};
 }
 m.item=cleanItem(p.item,task.initial?.items);
 check(U.validQty(String(m.qty),U.area(m.item)));
 if(type==='growth'||type==='repot'){
  check(!m.item.retail);
  m.toItem=cleanItem(p.toItem);checkChange(type,m.item,m.toItem);
 }
 if(type==='loss'||type==='issue')check(m.note);
 if(type==='transfer'){
  m.toSite=line(p.toSite,80,true);m.toPlot=line(p.toPlot||'',34);
  if(fold(m.site)===fold(m.toSite)){
   check(m.toPlot&&fold(m.plot)!==fold(m.toPlot));
  }else m.receipts=[];
 }
 return m;
}
export function receive(source,p,rid){
 check(source?.type==='transfer'&&!source.void&&Array.isArray(source.receipts)&&source.id===p.transfer&&fold(source.toSite)===fold(p.site));
 check(p.date>=source.date&&p.qty>0&&p.qty<=openQty(source)&&U.validQty(String(p.qty),U.area(source.item)));
 check(validId(rid)&&!source.receipts.some(x=>x.id===rid));
 return {...source,receipts:[...source.receipts,{id:rid,worker:p.worker,qty:p.qty,date:p.date,at:p.at,note:p.note,plot:p.plot||source.toPlot||''}]};
}
// A single shipment may arrive on several dates. Keep legacy instant transfers intact.
export function legs(moves){
 return moves.flatMap(m=>{
  if(m.void)return [];
  if(!m.receipts?.length)return [m];
  const flag=isTrial(m)?{trial:true}:{};
  return [m,...m.receipts.map(r=>({...r,type:'receive',site:m.toSite,plot:r.plot||m.toPlot||'',item:m.item,source:m.id,...flag}))];
 });
}
export function after(m,c){
 return !c||m.date>c.date||(m.date===c.date&&!!m.at&&!!c.updated&&m.at>c.updated);
}
export function affects(m,side,plan){
 const result=[];
 const add=(site,item,plot,delta,reason)=>{if(inScope(site,side,plot,plan))result.push({site,item,plot:plot||'',delta:U.round(delta),reason})};
 const q=+m.qty;
 const here=(n,r)=>add(m.site,m.item,m.plot,n,r);
 if(['in','production','purchase','return','adjustUp'].includes(m.type))here(q,m.type==='in'?'incoming':m.type);
 if(['sale','loss','issue','adjustDown'].includes(m.type))here(-q,m.type);
 if(m.type==='receive')here(q,'received');
 if(m.type==='transfer'){
  here(-q,'sent');
  if(!m.receipts)add(m.toSite,m.item,m.toPlot,q,'received');
 }
 if(['growth','repot'].includes(m.type)){
  here(-q,m.type+'Out');add(m.site,m.toItem,m.plot,q,m.type+'In');
 }
 return result;
}
// Replay both sides before selecting the requested location. A destination can
// inherit a verified balance only from stock available at the time of dispatch.
export function balances({counts,moves,key,canonical,to=day(),site='',from='',plan,trial=false,pending}){
 const map=new Map(),places=new Map(),events=[],shipments=new Map();
 const scope=scopeFor(site,plan);
 const saved=r=>!r.void&&r.date<=to&&!pending?.has(r.id);
 const known=r=>!!(r.base||r.derived)&&!r.unverified&&!r.ambiguous&&r.qty>=r.held&&r.held>=0;
 function get(s,item,plot,meta){
  const address=JSON.stringify([s,plot||'',meta?.location,meta?.bed,meta?.farmBedId]);
  if(!places.has(address))places.set(address,placeOf(s,plot,plan,meta));
  const place=places.get(address),k=JSON.stringify([place.key,key(item)]);
  if(!map.has(k))map.set(k,{...place,item:canonical(item),base:null,baseRow:null,baseRows:[],start:0,qty:0,held:0,last:'',sold:'',in:0,out:0});
  return map.get(k);
 }
 for(const c of counts){
  if(!saved(c))continue;
  const sample=isTrial(c);
  for(const row of c.rows){
   if((sample||isTrial(row))!==trial||!row.name||!U.validQty(String(row.qty),U.area(row)))continue;
   // An untouched grade in a partial recount retains its own observation time.
   const at=row.observedAt||c.updated;
   events.push({date:c.date,time:at||'~',rank:2,c,row});
  }
 }
 for(const m of moves){
  if(!saved(m)||isTrial(m)!==trial)continue;
  for(const leg of legs([m]))if(leg.date<=to)
   events.push({date:leg.date,time:leg.at||'',rank:leg===m?0:1,m:leg,parent:m});
 }
 // A count includes all movements through its observation time. Legacy counts
 // without timestamps close the entire calendar day.
 events.sort((a,b)=>a.date!==b.date?(a.date<b.date?-1:1):a.time!==b.time?(a.time<b.time?-1:1):a.rank-b.rank);
 for(const {c,row,m,parent} of events){
  if(c){
   const r=get(c.site,row,row.plot,c);
   const base=row.observedAt?{...c,updated:row.observedAt}:c;
   // A partial approval can leave an old spelling of the same plot in one
   // document. Only combine distinct rows from that exact plot or timestamp.
   const same=r.base&&r.base.date===base.date&&
    (r.base.updated===base.updated||r.base.id&&r.base.id===base.id&&fold(row.plot)===fold(r.baseRow.plot));
   if(!same){
    r.start=r.qty=r.in=r.out=0;
    r.allocated=r.derived=r.unverified=false;
    r.baseRows=[];
   }
   r.base=base;r.baseRow=row;r.baseRows.push(row);r.item=canonical(row);
   r.start=U.round(r.start+Number(row.qty));r.qty=U.round(r.qty+Number(row.qty));
   continue;
  }
  if(m.type==='hold'||m.type==='release'){
   const r=get(m.site,m.item,m.plot);
   r.held=U.round(r.held+(m.type==='hold'?1:-1)*m.qty);
   continue;
  }
  const change=m.type==='growth'||m.type==='repot'||m.type==='transfer'||m.type==='receive';
  let verified=false;
  if(m.type==='receive'){
   const shipped=shipments.get(parent)||0;
   verified=m.qty>0&&shipped>=m.qty;
   shipments.set(parent,verified?U.round(shipped-m.qty):0);
  }
  for(const a of affects(m)){
   const r=get(a.site,a.item,a.plot);
   r.last=m.date;
   if(m.type==='sale')r.sold=m.date;
   if(a.delta<0){
    // Later replenishment cannot validate stock already spent before it arrived.
    const enough=known(r)&&U.round(r.qty-r.held)>=-a.delta;
    if(!enough)r.unverified=true;
    if(change)verified=enough;
    if(m.receipts&&verified)shipments.set(m,-a.delta);
   }
   if(a.delta>0){
    if(change&&verified){
     r.derived=true;
     if(m.allocation)r.allocated=true;
    }else if(change||!r.base&&!r.derived)r.unverified=true;
   }
   r.qty=U.round(r.qty+a.delta);
   if(m.date>=from){
    const field=a.delta>0?'in':'out';
    r[field]=U.round(r[field]+Math.abs(a.delta));
   }
  }
 }
 return [...map.values()].filter(r=>inside(r,scope)).map(r=>{
  const confirmed=known(r);
  return {...r,trial,readOnly:trial,confirmed,unconfirmed:!confirmed,available:U.round(r.qty-r.held),
   age:Math.floor((Date.parse(to)-Date.parse(r.sold||r.base?.date||r.last))/86400000)};
 });
}
