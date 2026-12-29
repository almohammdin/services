import * as U from '../count/units.js?v=3.7.0';
import {day,placeOf,inScope,isTrial,legs,affects,after,fold} from './model.js?v=3';

// Period totals use the selected range. Each comparison needs its own two
// latest observations through "to", even when the opening predates "from".
export function reconcile({counts=[],moves=[],key,canonical,plan,site='',from='',to=day(),trial=false,pending}){
 const report={growth:0,sale:0,loss:0,transfer:0,incoming:0,repot:0,rows:[],diff:null,missing:0,short:0,extra:0,matched:0,pairs:0,base:0};
 const areas=report.areas={sale:0,loss:0,transfer:0,incoming:0,diff:null,short:0,extra:0,matched:0,missing:0};
 const saved=r=>!r.void&&r.date<=to&&!pending?.has(r.id);
 const groups=new Map(),addresses=new Map();
 function groupFor(s,plot,surface,meta){
  const address=JSON.stringify([s,plot||'',meta?.location,meta?.bed,meta?.farmBedId]);
  if(!addresses.has(address))addresses.set(address,inScope(s,site,plot,plan,meta)?placeOf(s,plot,plan,meta):null);
  const place=addresses.get(address);
  if(!place)return;
  const id=place.key+'/'+surface;
  if(!groups.has(id))groups.set(id,{site:[place.site,place.plot].filter(Boolean).join(' / '),surface,days:new Map(),grades:new Map()});
  return groups.get(id);
 }
 function gradeFor(group,item){
  const id=key(item);
  if(!group.grades.has(id))group.grades.set(id,{item:canonical(item),counts:new Map(),changes:[]});
  return group.grades.get(id);
 }
 for(const c of counts){
  if(!saved(c))continue;
  const sample=isTrial(c);
  for(const row of c.rows){
   const surface=U.area(row);
   if((sample||isTrial(row))!==trial||!row.name||!U.validQty(String(row.qty),surface))continue;
   const group=groupFor(c.site,row.plot,surface,c);
   if(!group)continue;
   const grade=gradeFor(group,row),date=c.date,updated=row.observedAt||c.updated;
   const observation={date,updated,id:c.id,plot:fold(row.plot),group:c.group||'',qty:Number(row.qty)};
   // Match the ledger: combine repeated rows of one count. A later count
   // at the same physical address replaces an earlier alias on that day.
   const prev=grade.counts.get(date);
   if(prev&&(prev.updated===updated||prev.id&&prev.id===c.id&&prev.plot===observation.plot)){
    observation.qty=U.round(prev.qty+observation.qty);
    if((prev.updated||'~')>(updated||'~'))observation.updated=prev.updated;
   }else if(prev&&(prev.updated||'~')>(updated||'~'))continue;
   grade.counts.set(date,observation);
   const last=group.days.get(date);
   if(!last||(last.updated||'~')<(observation.updated||'~'))group.days.set(date,observation);
  }
 }
 for(const m of legs(moves.filter(r=>saved(r)&&isTrial(r)===trial))){
  if(m.date>to)continue;
  const surface=U.area(m.item);
  if(m.date>=from&&(inScope(m.site,site,m.plot,plan)||m.type==='transfer'&&inScope(m.toSite,site,m.toPlot,plan))){
   const tally=surface?areas:report,k=m.type==='in'?'incoming':m.type;
   tally[k]=U.round((tally[k]||0)+Number(m.qty));
  }
  for(const a of affects(m,site,plan)){
   const group=groupFor(a.site,a.plot,U.area(a.item));
   if(!group||group.days.size<2)continue;
   gradeFor(group,a.item).changes.push({move:m,delta:a.delta,reason:a.reason});
  }
 }
 const newest=(a,b)=>b.date.localeCompare(a.date);
 for(const group of groups.values()){
  if(!group.days.size)continue;
  if(group.days.size===1){report.base++;continue}
  report.pairs++;
  const [end,start]=[...group.days.values()].sort(newest);
  const tally=group.surface?areas:report;
  for(const grade of group.grades.values()){
   const [latest,prior]=[...grade.counts.values()].sort(newest);
   // A grade observed just once has a missing counterpart, never an implied zero.
   const last=prior||latest?.date===end.date?latest:null;
   const first=prior||(!last?latest:null);
   const a=first||start,b=last||end;
   const r={site:group.site,group:b.group,item:grade.item,start:a.date,end:b.date,
    opening:first?.qty??null,expected:null,actual:last?.qty??null,delta:null,plus:0,minus:0,parts:{}};
   for(const {move,delta,reason} of grade.changes){
    if(!after(move,a)||after(move,b))continue;
    const q=Math.abs(delta),k=delta>0?'plus':'minus';
    r.parts[reason]=U.round((r.parts[reason]||0)+q);
    r[k]=U.round(r[k]+q);
   }
   if(!latest&&!r.plus&&!r.minus)continue;
   if(first)r.expected=U.round(r.opening+r.plus-r.minus);
   if(first&&last){
    r.delta=U.round(r.actual-r.expected);
    tally.diff=U.round((tally.diff??0)+Math.abs(r.delta));
    if(r.delta<0)tally.short=U.round(tally.short-r.delta);
    else tally.extra=U.round(tally.extra+r.delta);
    tally.matched++;
   }else tally.missing++;
   report.rows.push(r);
  }
 }
 return report;
}
