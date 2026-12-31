// Google Earth scale bars and landmark fits to the marked farm images.
// Estimates are display data only. They never update stock, capacity or saved measurements.
import {mainBeds,outline} from './count/beds.js?v=1';
const parse=s=>s.split(' ').map(p=>p.split(',').map(Number));
function size(points){
 return Math.abs(points.reduce((v,[x,y],i)=>{const [a,b]=points[(i+1)%points.length];return v+x*b-y*a},0))/2;
}
const mainFence=parse('301,82 347,105 523,225 632,307 726,374 807,450 819,541 837,502 1033,576 1052,656 900,592 710,506 697,677 647,682 485,600 403,493 361,437 307,346 288,190');
const mainArea=size(mainFence)*(100/138)**2;
const profiles={
 main:{empty:[],roofs:{8:['178,132 237,172 223,201 165,162','241,176 287,207 246,261 213,241']},covered:[4]},
 'المزرعة أ':{metres:0.362,empty:['191,601 207,529 304,414 378,403 373,432 287,489 222,591','312,1173 433,1158 545,1129 401,1219 332,1230'],
 roofs:{3:['600,602 626,600 634,703 608,705','628,600 653,598 661,701 636,703','655,598 682,596 690,699 663,701']}},
 'المزرعة ب':{metres:0.519,empty:['278,1041 351,1038 354,1078 280,1081'],bare:[5]},
 'مزرعة النورية':{metres:1.82,empty:[]},
 'مزرعة الهيج':{metres:1.065,empty:['153,465 179,464 220,500 310,554 336,608 371,657 300,604 215,558 166,511','591,492 603,453 656,466 644,523 627,579 579,603','528,701 566,642 620,613 663,630 675,664 640,702 585,719 541,746','398,921 445,835 487,856 508,937 458,932','564,1014 660,1001 590,1051 571,1064']}
};
export function survey(sketch,unit,project,plan,all,overlaps){
 const p=profiles[sketch?.site||'main'];
 if(!p)return null;
 const original=sketch?.guide||mainBeds(),convert=s=>sketch?parse(s).map(project):parse(s);
 const land=sketch?size(parse(sketch.border))*p.metres**2:mainArea;
 const factor=sketch?(p.metres/unit)**2:land/size(parse(outline));
 const vacant=p.empty.map(convert).filter(points=>!overlaps(points,plan.zones));
 let beds=0,glass=0,bare=vacant.reduce((sum,points)=>sum+size(points)*factor,0);
 for(const a of all){
  const z=a.z,n=Number(z.number),ref=original.find(b=>b.number===z.number);
  const same=ref&&JSON.stringify(ref.points)===JSON.stringify(z.points);
  a.metres=Number(z.area)||Math.round(size(z.points)*factor);
  a.estimate=!Number(z.area);
  if(n)beds+=a.metres;
  if(same&&(!z.use||z.use==='?')){
   a.visual=true;
   if(p.bare?.includes(n)){
    if(!a.valid.length&&a.stock!=='check'){a.use='open';a.bare=true}
    else a.visual=false;
   }else a.use=p.covered?.includes(n)?'shade':'grow';
   a.roofs=(p.roofs?.[n]||[]).map(convert);
   a.terms+=' '+(a.bare?'أرض خالية':a.use==='shade'||a.roofs.length?'محمية بيوت محمية':'زراعة وإنتاج');
  }
  if(a.use==='shade')glass+=a.metres;
  if(a.roofs?.length){
   a.covered=Math.round(a.metres*a.roofs.reduce((v,r)=>v+size(r),0)/size(z.points));
   glass+=a.covered;
  }
  if(a.use==='open'&&a.space!=='check')bare+=a.metres;
 }
 return {land:plan.profile.area||Math.round(land),beds,glass,bare:Math.round(bare),vacant};
}
