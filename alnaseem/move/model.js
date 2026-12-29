import * as U from '../count/units.js?v=3.7.0';
import {line,validId} from '../count/format.js?v=3.7.0';
export const prefix='a11e5ee014ab';
export const actions=['sale','loss','transfer','growth','repot','production','purchase','return','issue'];
export const day=(d=new Date())=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(d);
export const digits=v=>String(v??'').replace(/[٠-٩۰-۹০-৯]/g,c=>String(c.charCodeAt(0)-(c>='০'?2534:c>='۰'?1776:1632))).replace(/٫/g,'.').trim();
export const fold=v=>digits(v).toLowerCase().normalize('NFC').replace(/\s+/g,' ');
export const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const spec=r=>[r.pot,r.diameter&&r.diameter+'″',r.height&&r.height+' cm',r.plot].filter(Boolean).join(' · ');
export const openQty=r=>U.round(+r.qty-(r.receipts||[]).reduce((s,a)=>s+Number(a.qty),0));
function check(x){if(!x)throw Error('invalid')}
function cleanItem(item){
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
 m.item=cleanItem(p.item);
 check(U.validQty(String(m.qty),U.area(m.item)));
 if(type==='growth'||type==='repot'){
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
 return moves.flatMap(m=>m.void?[]:[m,...(m.receipts||[]).map(r=>({...r,type:'receive',site:m.toSite,item:m.item,source:m.id}))]);
}
export function after(m,c){
 return !c||m.date>c.date||(m.date===c.date&&!!m.at&&!!c.updated&&m.at>c.updated);
}
export function affects(m,side){
 const result=[];
 const add=(site,item,plot,delta,reason)=>{if(!side||fold(site)===fold(side))result.push({site,item,plot:plot||'',delta:U.round(delta),reason})};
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
// Last observation per site, plot and grade. Missing rows are never inferred to be zero.
export function balances({counts,moves,key,canonical,to=day(),site='',from=''}){
 const map=new Map();
 function get(s,item,plot){
  const k=JSON.stringify([fold(s),key(item),fold(plot)]);
  if(!map.has(k))map.set(k,{site:s,item:canonical(item),plot:plot||'',base:null,start:0,qty:0,held:0,last:'',sold:'',in:0,out:0});
  return map.get(k);
 }
 for(const c of counts){
  if(c.void||c.date>to||(site&&fold(c.site)!==fold(site)))continue;
  for(const row of c.rows){
   if(!row.name||!U.validQty(String(row.qty),U.area(row)))continue;
   const r=get(c.site,row,row.plot);
   if(r.base&&r.base.date>c.date)continue;
   if(!r.base||r.base.date<c.date){
    r.start=r.qty=0;
    // A partial recount of another grade must not reset this grade's movements.
    r.base=row.observedAt?{...c,updated:row.observedAt}:c;
   }
   r.start=r.qty=U.round(r.qty+Number(row.qty));
  }
 }
 for(const m of legs(moves)){
  if(m.date>to)continue;
  if(['hold','release'].includes(m.type)&&(!site||fold(site)===fold(m.site))){
   const r=get(m.site,m.item,m.plot);r.held=U.round(r.held+(m.type==='hold'?1:-1)*m.qty);continue;
  }
  for(const a of affects(m,site)){
   const r=get(a.site,a.item,a.plot);
   if(m.date>r.last)r.last=m.date;
   if(m.type==='sale'&&m.date>r.sold)r.sold=m.date;
   if(!after(m,r.base))continue;
   if(!r.base&&a.delta>0){
    if(m.type==='transfer'&&m.allocation===true)r.allocated=true;
    else r.otherIn=true;
   }
   r.qty=U.round(r.qty+a.delta);
   if(m.date>=from)r[a.delta>0?'in':'out']+=Math.abs(a.delta);
  }
 }
 return [...map.values()].map(r=>({...r,available:U.round(r.qty-r.held),age:Math.floor((Date.parse(to)-Date.parse(r.sold||r.base?.date||r.last))/86400000)}));
}
