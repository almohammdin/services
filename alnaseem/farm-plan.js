// A relative planning sketch, in drawing units. Never derive metres, areas,
// real bed numbers, stock or availability from the outlines.
import {W,H,mainBeds} from './count/beds.js?v=1';
export {W,H,outline,paths,workerSvg} from './count/beds.js?v=1';
import * as U from './count/units.js?v=3.7.0';
import {balances,fold} from './move/model.js?v=1';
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
export const isBed=z=>z&&/^main-([1-9]|1[0-4])$/.test(z.id)&&z.id==='main-'+z.number;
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
export function bedGuide(plan,site){
 if(!site||clean(site)!==clean(plan.profile.site))return [];
 return plan.zones.filter(isBed).map(({number,name,points})=>({number,name:name||'',points}));
}
export function bedMatch(beds,value){
 const key=numberKey(value);
 if(!key)return;
 const num=beds.find(b=>b.number===key);
 if(num)return num;
 const named=beds.filter(b=>b.name&&[clean(b.name),clean(b.number+' · '+b.name),clean(b.number+' '+b.name),clean(b.number+' - '+b.name)].includes(key));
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
 const groups=new Map(),roots=new Map();
 const add=(group,row)=>{
  if(!groups.has(group.id))groups.set(group.id,{...group,rows:[]});
  groups.get(group.id).rows.push(row);
 };
 const saved=r=>!r.void&&!s.pending.has(r.id)&&r.date<=s.today;
 const counts=s.counts.filter(saved),moves=s.moves.filter(saved);
 for(const c of counts)if(!roots.has(fold(c.site)))roots.set(fold(c.site),c);
 for(const r of balances({counts,moves,key:io.key,canonical:io.canonical,to:s.today})){
  const c=r.base||roots.get(fold(r.site));
  const plot=String(r.plot||'').trim(),section=String(c?.bed||'').trim(),location=c?.location||r.site;
  if(!plot&&!section)continue;
  const g={id:id('live',r.site,plot),kind:'live',location,section,plot,bedId:c?.farmBedId,title:[section,plot].filter(Boolean).join(' / ')};
  add(g,{name:io.plantTitle?.(r.item.name)||r.item.name,spec:io.spec(r.item),barcode:r.item.barcode,qty:r.qty,held:r.held,area:U.area(r.item),date:r.base?.date,last:r.last,unconfirmed:!r.base||r.qty<0||r.held>r.qty||r.held<0});
 }
 for(const sheet of s.sheets)for(const r of sheet.rows){
  if(r.hidden||!r.name||r.bed==null||!String(r.bed).trim()||!r.site)continue;
  const location=[r.site,r.siteNo].filter(v=>v!=null&&v!=='').join(' '),section=String(r.bed);
  const g={id:id('archive',sheet.name,location,section),kind:'archive',location,section,plot:'',title:section,book:sheet.name};
  add(g,{name:io.plantTitle?.(r.name)||r.name,barcode:r.barcode,spec:[r.pot,r.size,r.height].filter(Boolean).join(' · '),qty:r.kind==='exact'&&r.qty!=null?Number(r.qty):null,area:U.area(r)||(!r.pot&&U.isTurf(r.name))});
 }
 return groups;
}
// Read approved balances directly. There is no second inventory to update or reconcile.
// Always prefer the mapped farm and canonical bed; do not guess between legacy matches.
function autoGroups(plan,groups){
 const beds=plan.zones.filter(isBed),assigned=new Map(),candidates=new Map();
 const manual=new Set(plan.zones.filter(z=>!isBed(z)).map(z=>z.link).filter(Boolean));
 for(const g of groups.values()){
  if(!isLive(g)||!g.rows.some(r=>r.date)||manual.has(g.id)||clean(g.location)!==clean(plan.profile.site))continue;
  const section=bedMatch(beds,g.section),plot=bedMatch(beds,g.plot);
  const bed=g.bedId?beds.find(b=>b.id===g.bedId):g.plot?plot:section;
  if(!bed||section&&section!==bed||g.plot&&plot!==bed||g.section&&g.plot&&(!section||section!==plot))continue;
  const rank=g.section===bed.number&&!g.plot?4:g.bedId?3:g.section&&!g.plot?2:1;
  const prior=candidates.get(bed.id);
  if(!prior||prior.rank<rank)candidates.set(bed.id,{rank,g});
  else if(prior.rank===rank)prior.g=null;
 }
 for(const [id,{g}] of candidates)if(g)assigned.set(id,g);
 return assigned;
}
export function analyze(plan,groups){
 const automatic=plan.demo?new Map():autoGroups(plan,groups);
 const taken=new Set([...automatic.values()].map(g=>g.id));
 return plan.zones.map(z=>{
  const linked=groups.get(z.link);
  const sameFarm=linked&&(plan.demo||clean(linked.location)===clean(plan.profile.site));
  const auto=automatic.get(z.id),g=auto||(sameFarm&&!taken.has(z.link)&&linked)||null,rows=g?.rows||[];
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
