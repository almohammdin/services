// A relative planning sketch, in drawing units. Never derive metres, areas,
// real bed numbers, stock or availability from the outlines.
import * as U from './count/units.js?v=3.7.0';
import {balances,fold} from './move/model.js?v=1';
export const uses={
 '?':['غير محدد','#d8e5df'],grow:['زراعة وإنتاج','#6bb594'],prop:['إكثار','#b3cf73'],
 shade:['بيوت محمية','#8dc9cb'],show:['عرض وبيع','#ebbe85'],store:['تخزين وتجهيز','#c8b7d7'],
 water:['مياه وري','#91c4e7'],service:['مرافق وخدمات','#bec7c9'],path:['ممرات','#eadfc6'],
 open:['أرض متاحة','#f5d884'],other:['استخدام آخر','#d7afab']
};
export const usage={'?':['غير مقيم','#dae2de'],full:['مستغل بالكامل','#69ab8b'],part:['متاح جزئيا','#f0c26e'],free:['فارغ','#9ecfea'],check:['يحتاج مراجعة','#e6a395']};
export const stock={'?':['غير مربوط','#d8e5df'],live:['رصيد مسجل','#6db48e'],zero:['رصيد صفري','#b6cfed'],check:['يحتاج مراجعة','#e7aa99'],archive:['جرد سابق','#d5bde1']};
export const planning={proposed:['استخدام مقترح','#8fc9c1'],opportunity:['مساحة متاحة بلا خطة','#f5ca71'],existing:['الاستخدام الحالي','#d7e3d9'],'?':['غير محدد','#e1e4e6']};
Object.assign(stock,{sample:['نباتات افتراضية','#61b58d'],empty:['بدون نباتات','#e6ded0']});
export const layers={use:uses,space:usage,stock,plan:planning};
export const clean=s=>fold(s).replace(/[\u064B-\u065Fـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
export const english=s=>String(s??'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).trim();
// Each shape keeps its identifier, including after a rename or a boundary edit.
const template=[
 '67,92 184,20 196,55 88,115','94,124 200,65 214,108 116,157',
 '58,108 81,135 113,205 50,216','121,168 218,118 231,160 144,214',
 '48,226 117,215 134,258 46,267','149,223 235,170 249,208 163,255',
 '46,277 139,268 152,304 49,319','168,264 253,217 269,258 181,301',
 '51,329 157,314 170,352 56,374','186,311 273,268 287,310 202,348',
 '60,385 176,362 192,403 78,437','207,357 291,320 306,363 224,399',
 '83,447 195,414 202,439 135,487 105,482','229,409 310,374 326,416 259,451',
 '265,461 330,426 336,455 310,511','98,497 133,501 183,472 91,566',
 '210,465 238,457 281,528 225,572 165,531','317,527 347,476 384,551 351,587',
 '157,541 216,581 179,610 113,594','290,539 331,608 297,632 236,579',
 '104,604 168,620 149,663 94,646','226,587 286,640 252,673 185,620',
 '92,656 145,674 127,713 99,698','180,630 243,681 218,708 161,670',
 '101,710 124,723 145,682 209,716 186,746 113,751','116,761 178,756 137,808'
];
export const outline='38,95 186,8 206,53 341,419 347,458 395,552 356,607 139,824 106,758 82,641 88,488 48,380 35,270';
export const paths='M60 88 L88 123 L136 220 L195 352 L219 429 L346 605 M90 585 L207 460 L219 429 M116 759 L172 623 L293 531 M50 323 L180 306 L274 260 M62 381 L169 358 L290 314 M88 443 L200 408 L316 366 M100 600 L180 615 L258 678 M90 651 L149 669 L213 713';
export const parsePoints=s=>s.split(' ').map(p=>p.split(',').map(Number));
export const pointString=p=>p.map(a=>a.join(',')).join(' ');
export function center(p){
 let x=0,y=0,k=0;
 p.forEach(([a,b],i)=>{const [c,d]=p[(i+1)%p.length],w=a*d-b*c;k+=w;x+=(a+c)*w;y+=(b+d)*w});
 return k?[x/(3*k),y/(3*k)]:p[0];
}
export const initial=()=>({version:1,profile:{title:'المزرعة الرئيسية'},zones:template.map((p,i)=>({id:'b'+i,points:parsePoints(p),code:String(i+1).padStart(2,'0')}))});
export const display=z=>z.number?'حوض '+z.number:(z.name||'مساحة '+z.code);
export const label=z=>[display(z),z.number&&z.name].filter(Boolean).join(' · ');
export function validShape(p){
 if(p.length<3||p.length>24||p.some(([x,y])=>!Number.isFinite(x)||!Number.isFinite(y)||x<0||x>430||y<0||y>835))return false;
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
  const g={id:id('live',r.site,plot),kind:'live',location,section,plot,title:[section,plot].filter(Boolean).join(' / ')};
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
export function analyze(plan,groups){
 return plan.zones.map(z=>{
  const g=groups.get(z.link),rows=g?.rows||[];
  const valid=rows.filter(r=>Number.isFinite(r.qty)&&r.qty>0);
  const state=z.demo?(rows.length?'sample':'empty'):!g?(z.link?'check':'?'):!isLive(g)?'archive':rows.some(r=>r.unconfirmed)?'check':valid.length?'live':'zero';
  const use=uses[z.use]?z.use:'?',status=usage[z.space]?z.space:'?';
  const space=(status==='free'||use==='open')&&isLive(g)&&(valid.length||state==='check')?'check':status;
  const inventory=rows.map(r=>[r.name,r.spec,r.barcode].join(' ')).join(' ');
  const stockTerms=clean([z.number?label(z):[label(z),z.code].join(' '),g?.title,inventory].join(' '));
  const terms=clean([stockTerms,z.content,z.next,uses[use][0]].join(' '));
  const planningState=z.next?'proposed':['free','part'].includes(space)?'opportunity':use!=='?'?'existing':'?';
  return {z,g,rows,valid,use,space,plan:planningState,stock:state,terms,stockTerms,total:U.totalLabel(valid.filter(r=>!r.unconfirmed)),last:rows.flatMap(r=>[r.date,r.last]).filter(Boolean).sort().at(-1)};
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
