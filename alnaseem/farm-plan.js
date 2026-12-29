// A relative planning sketch, in drawing units. Never derive metres, areas,
// real bed numbers, stock or availability from the outlines.
import {W,H,mainBeds} from './count/beds.js?v=1';
export {W,H,outline,paths,workerSvg} from './count/beds.js?v=1';
import * as U from './count/units.js?v=3.7.0';
import {balances,fold} from './move/model.js?v=2';
export const uses={
 '?':['غير محدد','#d8e5df'],plants:['نباتات مسجلة','#77bda8'],grow:['زراعة وإنتاج','#6bb594'],prop:['إكثار','#b3cf73'],
 shade:['بيوت محمية','#8dc9cb'],show:['عرض وبيع','#ebbe85'],store:['تخزين وتجهيز','#c8b7d7'],
 water:['مياه وري','#91c4e7'],service:['مرافق وخدمات','#bec7c9'],path:['ممرات','#eadfc6'],
 open:['أرض متاحة','#f5d884'],other:['استخدام آخر','#d7afab']
};
export const usage={'?':['غير مقيم','#dae2de'],full:['مستغل بالكامل','#69ab8b'],part:['متاح جزئيا','#f0c26e'],free:['فارغ','#9ecfea'],check:['يحتاج مراجعة','#e6a395']};
export const stock={'?':['بانتظار الجرد','#d8e5df'],live:['رصيد مسجل','#6db48e'],zero:['رصيد صفري','#b6cfed'],check:['يحتاج مراجعة','#e7aa99'],archive:['جرد سابق','#d5bde1']};
export const planning={proposed:['استخدام مقترح','#8fc9c1'],opportunity:['مساحة متاحة بلا خطة','#f5ca71'],existing:['الاستخدام الحالي','#d7e3d9'],'?':['غير محدد','#e1e4e6']};
Object.assign(stock,{sample:['رصيد افتراضي','#61b58d'],reserved:['محجوز للعملاء','#b5a3dc'],review:['فرق جرد','#efa998'],waiting:['بانتظار الاعتماد','#efc36a'],facility:['مرفق','#a3cce1'],empty:['بدون نباتات','#e6ded0']});
export const layers={use:uses,space:usage,stock,plan:planning};
export const clean=s=>fold(s).replace(/[\u064B-\u065Fـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
export const english=s=>String(s??'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).trim();
// Each shape keeps its identifier, including after a rename or a boundary edit.
export const pointString=p=>p.map(a=>a.join(',')).join(' ');
export function center(p){
 let x=0,y=0,k=0;
 p.forEach(([a,b],i)=>{const [c,d]=p[(i+1)%p.length],w=a*d-b*c;k+=w;x+=(a+c)*w;y+=(b+d)*w});
 return k?[x/(3*k),y/(3*k)]:p[0];
}
export const mainSite='المزرعة الرئيسية';
export const initial=()=>({version:2,profile:{title:mainSite,site:mainSite},zones:mainBeds()});
const mappedIds=new Set(mainBeds().map(b=>b.id));
export const isBed=z=>!!z&&mappedIds.has(z.id)&&z.id==='main-'+z.number;
const numberKey=s=>clean(s).replace(/^(?:الحوض|حوض|bed)\s*[-#]?\s*/,'').replace(/^0+(?=\d)/,'');
// Match the confirmed NUMBER rather than a polygon index in the former 26-zone sketch.
// The prior layout and unmatched metadata remain encrypted and can be reviewed separately.
export function farmPlan(saved){
 if(!saved)return initial();
 if(saved.version===2)return saved;
 const plan=initial(),prior=saved.zones||[];
 plan.rev=saved.rev||0;
 if(saved.exampleRemoved===true)plan.exampleRemoved=true;
 plan.profile={...plan.profile,...saved.profile,site:saved.profile?.site||mainSite};
 plan.previousLayout={version:1,zones:prior};
 plan.zones=plan.zones.map(z=>{
  const old=prior.filter(a=>a.number&&numberKey(a.number)===z.number);
  if(old.length!==1)return z;
  return {...old[0],...z,name:old[0].name||''};
 });
 return plan;
}
// Only explicit aliases for the main farm, never a prefix match on a similar site.
const siteKey=s=>['الرئيسيه','المزرعه الرئيسيه','المزرعه الرئيسه'].includes(clean(s))?clean(mainSite):clean(s);
export const sameFarm=(a,b)=>!!a&&!!b&&siteKey(a)===siteKey(b);
export function bedGuide(plan,site){
 if(!sameFarm(site,plan.profile.site))return [];
 return plan.zones.filter(isBed).map(({number,name,points})=>({number,name:name||'',points}));
}
export function bedMatch(beds,value){
 const key=numberKey(value);
 if(!key)return;
 const num=beds.find(b=>b.number===key);
 if(num)return num;
 const named=beds.filter(b=>b.name&&[clean(b.name),numberKey(b.name),clean(b.number+' · '+b.name),clean(b.number+' '+b.name),clean(b.number+' - '+b.name)].includes(key));
 return named.length===1?named[0]:undefined;
}
export const display=z=>z.number?'حوض '+z.number:(z.name||'مساحة '+z.code);
export const label=z=>[display(z),z.number&&z.name].filter(Boolean).join(' · ');
export function validShape(p){
 if(p.length<3||p.length>24||p.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>W||y<0||y>H))return false;
 const cross=([a,b],[c,d],[e,f])=>(c-a)*(f-b)-(d-b)*(e-a);
 let total=0;
 for(let i=0;i<p.length;i++){
  const a=p[i],b=p[(i+1)%p.length];
  if(Math.hypot(a[0]-b[0],a[1]-b[1])<5)return false;
  total+=cross([0,0],a,b);
  for(let j=i+2;j<p.length;j++){
   if(i===0&&j===p.length-1)continue;
   const c=p[j],d=p[(j+1)%p.length];
   if(cross(a,b,c)*cross(a,b,d)<=0&&cross(c,d,a)*cross(c,d,b)<=0&&
      [0,1].every(k=>Math.max(Math.min(a[k],b[k]),Math.min(c[k],d[k]))<=Math.min(Math.max(a[k],b[k]),Math.max(c[k],d[k]))))return false;
  }
 }
 return Math.abs(total)>400;
}
const id=(...parts)=>JSON.stringify(parts.map(fold));
export const isLive=g=>g?.kind==='live';
// Use the exact movement ledger key (site incl. section + per-row plot).
// Repeated observations, holds, received transfers and size changes follow
// the same rules as the balances tab. Workbook rows stay separate.
export function sources(s,io){
 const groups=new Map();
 const add=(group,row)=>{
  if(!groups.has(group.id))groups.set(group.id,{...group,rows:[]});
  groups.get(group.id).rows.push(row);
 };
 const saved=r=>!r.void&&!s.pending.has(r.id)&&r.date<=s.today;
 const counts=s.counts.filter(saved),moves=s.moves.filter(saved);
 for(const r of balances({counts,moves,key:io.key,canonical:io.canonical,to:s.today})){
  const c=r.base,parts=r.site.split(/\s*\/\s*/);
  const location=String(c?.location||parts[0]).trim(),section=String(c?.bed||parts.slice(1).join(' / ')).trim();
  const plot=String(r.plot||'').trim();
  const g={id:id('live',r.site,plot),kind:'live',location,section,plot,title:[section,plot].filter(Boolean).join(' / ')||'ساحة الانتظار'};
  const unconfirmed=(!c&&(!r.allocated||r.otherIn===true))||r.qty<0||r.held>r.qty||r.held<0;
  add(g,{name:io.plantTitle?.(r.item.name)||r.item.name,spec:io.spec(r.item),barcode:r.item.barcode,
   qty:r.qty,held:r.held,area:U.area(r.item),date:c?.date,last:r.last,unconfirmed,
   site:r.site,plot,section,location,bedId:c?.farmBedId,item:r.item,available:r.available,
   ref:id(r.site,plot,io.key(r.item)),origin:c?.id,revision:c?.rev});
 }
 for(const sheet of s.sheets||[])for(const r of sheet.rows){
  if(r.hidden||!r.name||!r.site)continue;
  const location=[r.site,r.siteNo].filter(v=>v!=null&&v!=='').join(' '),section=String(r.bed??'').trim();
  const g={id:id('archive',sheet.name,location,section),kind:'archive',location,section,plot:'',title:section||'دون حوض',book:sheet.name};
  add(g,{name:io.plantTitle?.(r.name)||r.name,barcode:r.barcode,spec:[r.pot,r.size,r.height].filter(Boolean).join(' · '),
   qty:r.kind==='exact'&&r.qty!=null?Number(r.qty):null,area:U.area(r)||(!r.pot&&U.isTurf(r.name)),section,book:sheet.name});
 }
 return groups;
}
// A ledger row can carry a stable id, a section, a row plot, or a combination.
// Require agreement. Resolve every balance independently, never pick a winning group.
function resolveBed(beds,r){
 const refs=[];
 if(r.bedId)refs.push(beds.find(b=>b.id===r.bedId));
 if(r.section)refs.push(bedMatch(beds,r.section));
 if(r.plot)refs.push(bedMatch(beds,r.plot));
 return refs.length&&refs[0]&&refs.every(b=>b===refs[0])?refs[0]:null;
}
function partition(plan,groups){
 const beds=plan.zones.filter(isBed),automatic=new Map(),waiting=[],trial=[],archive=[],taken=new Set();
 const manual=new Map(plan.zones.filter(z=>isBed(z)&&z.link).map(z=>[z.link,z]));
 if(!plan.demo)for(const g of groups.values()){
  if(!sameFarm(g.location,plan.profile.site))continue;
  if(!isLive(g)){
   if(g.kind==='archive'&&!manual.has(g.id)&&!bedMatch(beds,g.section))archive.push(...g.rows);
   continue;
  }
  if(/^نموذج تجريبي(?: |$)/.test(clean(g.section))){
   taken.add(g.id);trial.push(...g.rows.filter(r=>r.qty||r.held));continue;
  }
  for(const r of g.rows){
   const bed=resolveBed(beds,r)||manual.get(g.id);
   if(!bed){
    if(r.qty>0||r.qty<0||r.held)waiting.push(r);
    continue;
   }
   taken.add(g.id);
   if(!automatic.has(bed.id))automatic.set(bed.id,{id:g.id,kind:'live',location:plan.profile.site,section:bed.number,plot:'',title:label(bed),ids:new Set(),rows:[]});
   automatic.get(bed.id).ids.add(g.id);
   automatic.get(bed.id).rows.push(r);
  }
 }
 return {automatic,waiting,trial,archive,taken};
}
export function analyze(plan,groups,split=partition(plan,groups)){
 const {automatic,taken}=split;
 return plan.zones.map(z=>{
  const linked=groups.get(z.link);
  const allowed=linked&&(plan.demo||sameFarm(linked.location,plan.profile.site));
  const auto=automatic.get(z.id),g=auto||(allowed&&!taken.has(z.link)&&linked)||null,rows=g?.rows||[];
  const valid=rows.filter(r=>Number.isFinite(r.qty)&&r.qty>0);
  const state=z.demo?(z.scenario?.tag||(rows.length?'sample':'empty')):!g?(z.link?'check':'?'):!isLive(g)?'archive':rows.some(r=>r.unconfirmed)?'check':valid.length?'live':'zero';
  const use=uses[z.use]?z.use:!z.demo&&state==='live'?'plants':'?',status=usage[z.space]?z.space:'?';
  const space=(status==='free'||use==='open')&&isLive(g)&&(valid.length||state==='check')?'check':status;
  const inventory=rows.map(r=>[r.name,r.spec,r.barcode].join(' ')).join(' ');
  const stockTerms=clean([z.demo?stock[state][0]:'',z.number?label(z):[label(z),z.code].join(' '),g?.title,inventory].join(' '));
  const terms=clean([stockTerms,z.content,z.next,uses[use][0],z.scenario?.title,z.scenario?.detail,z.demo?stock[state][0]:''].join(' '));
  const planningState=z.next?'proposed':['free','part'].includes(space)?'opportunity':use!=='?'?'existing':'?';
  return {z,g,automatic:!!auto,rows,valid,use,space,plan:planningState,stock:state,terms,stockTerms,total:U.totalLabel(valid.filter(r=>!r.unconfirmed)),last:rows.flatMap(r=>[r.date,r.last]).filter(Boolean).sort().at(-1)};
 });
}
export function farmStock(plan,groups){
 const split=partition(plan,groups),all=analyze(plan,groups,split);
 const beds=all.filter(a=>isBed(a.z)).sort((a,b)=>Number(a.z.number)-Number(b.z.number));
 const assigned=beds.flatMap(a=>isLive(a.g)?a.rows.filter(r=>r.qty!==0||r.held):[]);
 return {all,beds,assigned,waiting:split.waiting,trial:split.trial,archive:split.archive};
}
export function stats(all){
 let known=0,occupied=0,free=0,partial=0,measured=0;
 for(const {z,space} of all){
  if(space==='free')free++;
  if(space==='part')partial++;
  if(z.area>0)measured+=Number(z.area);
  if(z.area>0&&['full','free','part'].includes(space)&&!(space==='part'&&!(z.percent>0&&z.percent<100))){
   known+=Number(z.area);
   occupied+=Number(z.area)*(space==='free'?0:space==='full'?1:Number(z.percent)/100);
  }
 }
 return {free,partial,known,measured,used:known?Math.round(1000*occupied/known)/10:null,available:known?Math.round((known-occupied)*100)/100:null};
}

// Produce a single internal ledger entry; an empty receipts array means an
// inter-site shipment and would incorrectly leave stock in transit.
export function allocation(snapshot,io,request,now){
 const {row,number,qty,rev}=request;
 const plan=farmPlan(snapshot.plan),before=farmStock(plan,sources(snapshot,io));
 const target=before.beds.find(a=>a.z.number===number);
 const source=before.waiting.find(r=>r.ref===row.ref);
 if(!target||(plan.rev||0)!==rev||!source||source.unconfirmed||source.qty!==row.qty||
    source.held!==row.held||source.origin!==row.origin||source.revision!==row.revision)
  throw Error('تغير الرصيد أو بيانات المزرعة. افتح ساحة الانتظار من جديد.');
 if(!U.validQty(String(qty),source.area)||!(qty>0&&qty<=source.available))
  throw Error('أدخل كمية ضمن المتاح بعد استبعاد المحجوز.');
 const move={kind:'move',type:'transfer',allocation:true,sourceCount:source.origin,site:source.site,plot:source.plot,
  item:source.item,qty:Number(qty),toSite:plan.profile.site+' / '+number,toPlot:'',
  date:snapshot.today,at:now,worker:'المدير',note:'توزيع من ساحة الانتظار إلى '+label(target.z)};
 const after=farmStock(plan,sources({...snapshot,moves:[...snapshot.moves,move]},io));
 const sum=rows=>U.round(rows.reduce((n,r)=>n+(r.item&&!r.unconfirmed&&io.key(r.item)===io.key(move.item)?r.qty:0),0));
 const dest=after.beds.find(a=>a.z.id===target.z.id);
 if(U.round(sum(before.waiting)-sum(after.waiting))!==move.qty||
    U.round(sum(dest.rows)-sum(target.rows))!==move.qty)
  throw Error('راجع توقيت الجرد ورصيد الحوض قبل التوزيع.');
 return move;
}

// The protected workbook's first two sheets cover different product families.
// They are stock references, not two physical counts of the main farm.
export function workbookRows(sheets,counts,pending,today,placements=[]){
 const byRef=new Map(placements.map(p=>[p.ref,p]));
 const seen=new Map();
 for(const c of counts){
  if(c.void||pending.has(c.id)||c.date>today)continue;
  for(const ref of [...(c.sourceRefs||[]),...c.rows.map(r=>r.sourceCell).filter(Boolean)]){
   const prior=seen.get(ref);
   if(!prior||prior.date<c.date)seen.set(ref,c);
  }
 }
 return sheets.slice(0,2).flatMap((s,index)=>s.rows.flatMap((r,i)=>{
  if(r.hidden||!r.name)return [];
  const ref=JSON.stringify([s.name,r.qtyCell||i]),link=seen.get(ref);
  const area=U.area(r)||(!r.pot&&U.isTurf(r.name));
  return [{index,book:s.name,stamp:s.update,ref,cell:r.qtyCell,name:r.name,barcode:r.barcode,
   spec:[r.pot,r.size,r.height].filter(Boolean).join(' · '),kind:r.kind,qty:r.qty,area,
   site:byRef.get(ref)?.site??r.site??'',rev:byRef.get(ref)?.rev||0,bed:r.bed||'',original:r,linked:link?.site||'',date:link?.date}];
 }));
}

// Voiding after a recount can undo only one side of a transfer. Verify both
// ledger deltas and retained holds before offering a reversal.
export function cancellationError(snapshot,io,record){
 const live=snapshot.moves.filter(m=>m.allocation&&!m.void);
 if(record.kind==='count'&&live.some(m=>m.sourceCount===record.id))
  return 'يتضمن الجرد رصيدا موزعا. راجع حركات التوزيع المرتبطة قبل إلغائه.';
 if(!record.allocation)return '';
 const stock=moves=>balances({counts:snapshot.counts,moves,key:io.key,canonical:io.canonical,to:snapshot.today});
 const before=stock(snapshot.moves),after=stock(snapshot.moves.filter(m=>m.id!==record.id));
 const find=(list,site,plot)=>list.find(r=>fold(r.site)===fold(site)&&fold(r.plot)===fold(plot)&&io.key(r.item)===io.key(record.item));
 for(const [site,plot,delta] of [[record.site,record.plot,record.qty],[record.toSite,record.toPlot,-record.qty]]){
  const old=find(before,site,plot),next=find(after,site,plot);
  if(!old||U.round((next?.qty||0)-old.qty)!==delta||next?.available<0)
   return 'يوجد جرد أحدث أو حركة تعتمد على هذا التوزيع. راجع رصيد الحوض وساحة الانتظار.';
 }
 return '';
}
