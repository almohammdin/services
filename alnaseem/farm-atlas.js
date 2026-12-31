// Local image coordinates, kept in the orientation of the marked farm sketches.
// Existing site strings remain the keys used by the encrypted stock ledger.
(()=>{
const names=new Map([
 ['المزرعة الرئيسية','الريان المزرعة الرئيسية'],['المزرعة أ','الريان A'],
 ['المزرعة ب','الريان B'],['مزرعة النورية','النوارية A'],['مزرعة الهيج','النوارية B (الهيج)']
]);
const title=s=>names.get(s)||s;
const key=s=>[...names].find(([,v])=>v.toLowerCase()===String(s).trim().toLowerCase())?.[0]||s;
const sites=new Map();
function define(site,url,box,border,roads,beds,other=''){
 const [x,y,w,h]=box,scale=Math.min(810/w,580/h);
 const shapes=beds.trim().split('\n').map((line,i)=>{
  const [cx,cy,...pairs]=line.trim().split(' ');
  const points=pairs.map(p=>p.split(',').map(Number));
  return {number:String(i+1),cx,cy,points};
 });
 const guide=shapes.map(({number,points})=>({number,name:'',points:points.map(([a,b])=>[Math.round(10+(a-x)*scale),Math.round(10+(b-y)*scale)])}));
 sites.set(site,{site,url:'https://maps.app.goo.gl/'+url+'?g_st=iw',box,border,roads,shapes,guide,other});
}
define('المزرعة أ','6sD2CmTjYWWz1wLMA',[108,348,956,956],
'174,607 177,568 187,530 207,493 240,456 290,406 313,393 383,390 421,397 451,415 508,480 535,498 570,508 625,515 687,514 782,521 850,574 931,613 957,641 988,697 1001,740 1009,792 1001,838 984,880 951,941 904,1002 854,1050 807,1087 754,1115 656,1151 510,1205 406,1240 347,1250 304,1246 277,1231 245,1191 203,1121 177,1071 169,1024 181,865',
'M207 792Q221 565 317 502L391 459Q439 545 525 555L701 548 M210 795L300 731 508 578 556 568 M292 749L557 730 891 703 M225 889L572 861 880 847 M298 750L337 875 317 1119 M556 568L559 726 M721 604L726 851 M570 866L578 1071 M210 799L263 1112Q276 1164 334 1147L544 1108Q778 1060 876 881L936 790',
`344 580 278,604 290,566 319,525 365,500 389,494 402,541 398,610 351,647 315,658
482 678 328,726 411,663 505,596 540,585 548,719 335,739
638 657 566,600 682,586 711,589 715,708 568,719
773 672 730,606 788,634 837,666 866,694 734,704
266 817 221,798 289,748 326,867 247,875
338 802 306,759 367,754 360,864 343,865
477 800 376,753 589,739 586,788 577,844 369,862
674 785 630,735 714,725 719,840 642,848
817 756 731,723 876,715 904,730 924,762 919,790 871,829 850,832 797,773 780,790 794,836 735,840
281 1007 247,909 313,895 305,1108 279,1115 268,1092
393 935 329,895 460,878 465,977 325,993
386 1047 325,1003 444,988 447,1091 320,1126
515 918 471,877 559,871 561,964 475,977
507 1030 456,989 562,974 565,1067 456,1091
626 956 577,871 673,864 687,1015 635,1043 586,1059
761 923 684,864 871,853 853,896 820,947 780,987 739,1019 698,1039`,
'<path d="M588 794l20-2 3 52-20 2zM614 774l14-1 3 20-14 1zM791 790l9-8 34 36-13 13zM420 502l25 10-6 16-25-10z"/>');
define('المزرعة ب','Q9eW8KC13yecqhyS9',[-78,-4,800,1420],
'101,350 113,271 120,203 141,143 200,59 227,36 247,34 263,71 268,139 272,202 246,263 244,308 256,332 303,377 370,393 415,398 481,395 495,413 503,475 522,588 527,682 540,770 555,908 551,1154 541,1247 529,1299 491,1329 412,1352 331,1366 260,1371 233,1336 197,1250 188,1202 191,899 163,851 127,769 113,676 98,607 95,502',
'M244 64Q221 249 225 347L265 432 308 621 331 818 361 1019 365 1321 M160 541L277 530 424 509 M187 629L303 615 426 574 M222 828L453 814 M268 1034L450 1025 M447 830L461 1183 M239 1251L455 1244 M224 743L318 725 438 720 M247 1338L462 1333',
`209 183 185,144 195,104 214,86 232,84 216,277 195,281
217 495 159,519 174,459 204,411 225,402 257,446 272,522 174,537
315 452 277,437 344,413 346,471 288,496
231 579 172,550 277,536 296,610 195,624
266 678 202,635 302,622 311,719 231,734
379 659 314,610 422,582 434,594 441,708 322,719
274 775 228,744 313,732 323,811 238,818
385 756 325,731 442,721 446,807 337,810
290 855 240,837 326,829 332,881 245,888
398 890 341,829 442,824 448,948 359,955
305 951 259,895 337,891 352,1000 277,1005
408 996 360,966 448,958 449,1018 364,1025
313 1152 274,1090 354,1086 357,1239 269,1243
414 1135 371,1035 449,1030 457,1236 370,1237
318 1284 271,1258 359,1250 360,1319 289,1319
415 1284 370,1250 457,1248 454,1318 372,1320
476 1004 458,839 484,835 490,1173 469,1184`,
'<path d="M275 1012l75-5 1 15-74 5zM298 537l112-17 6 36-111 24z"/>');
define('مزرعة النورية','DRSe5oe3ZmhXnNEC6',[-5,45,390,575],
'64,190 67,157 79,127 100,111 136,94 171,88 213,78 235,76 257,84 282,107 298,126 278,146 244,148 207,146 183,151 162,166 153,183 154,201 178,245 202,256 243,269 273,287 294,306 309,333 313,378 307,407 284,452 231,525 217,540 176,569 147,596 126,582 113,563 113,538 134,505 136,451 136,410 129,381 114,352 94,320 77,293 66,267',
'M84 260L86 207Q87 196 104 188L182 153Q209 114 248 134 M84 260L161 226 190 285 208 310 M130 313L164 293 190 285 M154 362L237 323 264 339 279 386 274 417 M161 361L190 405 132 514 M166 412L269 355 M131 556L198 454 274 390 M111 540L165 579',
`215 116 188,124 196,114 202,98 222,103 243,117 249,130 225,124 209,126 196,137
166 143 153,138 177,125 185,145 167,158
127 165 96,168 148,141 162,162 94,194
122 219 89,205 119,188 150,176 148,226 100,249
139 263 103,255 157,233 173,263 130,291
157 287 133,295 175,267 184,282 145,307
186 307 167,299 193,288 204,309 182,324
184 339 155,346 215,311 233,322 160,357
199 357 166,359 229,329 239,347 177,379
240 360 182,383 254,342 261,355 191,398
234 397 194,402 263,360 271,382 211,425
157 490 121,533 182,448 190,434 202,425 207,430 188,454 130,549
202 479 136,553 199,451 269,394 273,409 245,451 207,498 158,566`);
define('مزرعة الهيج','djy8p4AMu7qFSQx3A',[65,190,850,1000],
'122,449 177,452 226,490 325,550 344,596 387,657 399,691 447,714 485,697 555,601 591,437 645,385 707,346 709,280 725,255 827,249 828,307 772,381 737,731 691,824 690,918 784,1028 829,1029 640,1141 391,1138 334,1113 333,1003 378,891 383,796 315,752 200,642 126,525',
'M354 989L399 892 438 802 473 725Q523 690 562 626L620 592 675 455 736 374 778 294 M134 506Q177 579 262 626T438 802L499 839 591 871 674 909 M350 1000Q357 1081 396 1091L533 1102Q580 1099 640 1061L749 1005 M473 725L525 776 593 739 653 716 694 659 M441 805L517 752 M382 947L533 956 643 992 727 1004 M445 964L458 1092 M522 955L566 1087',
`589 901 516,859 665,928 658,944 524,899
597 942 528,907 657,952 656,974 538,944`,
'<path fill="#b7d5db" d="M538 786L597 746 670 723 624 787 578 810Z"/><path fill="#c8b99e" d="M403 1014h44v60h-44zM458 1017h88v35h-88zM621 425l13-24 64 20-13 28z"/>');
// Callouts follow the edges facing each aisle. Numbers are stable inventory references.
const layout={
 'المزرعة أ':{radius:31,angles:[-34,6,-4,-5,-17,3,4,-6,1,-5,3,1,2,1,-6,-4],
   labels:{}},
 'المزرعة ب':{radius:32,angles:[5,0,-12,-8,-7,-8,-7,-6,-4,-5,-5,-4,-2,-1,0,0,-2],
   labels:[[16,163],[16,452],[613,426],[16,558],[16,663],[627,619],[16,762],[634,747],[46,861],[643,856],[53,961],[645,973],[62,1147],[652,1148],[83,1298],[639,1298],[652,1061]],
   anchors:[[205,173],[180,486],[326,445],[202,580],[227,668],[416,655],[250,769],[414,755],[261,859],[425,863],[282,952],[425,982],[293,1148],[433,1147],[295,1287],[438,1287],[478,1061]]},
 'مزرعة النورية':{radius:17,angles:[-30,-32,-29,-24,-27,-30,-28,-26,-26,-28,-31,32,36],
   labels:[[344,105],[33,102],[29,153],[27,211],[28,267],[43,319],[351,267],[58,367],[354,322],[352,375],[347,429],[53,503],[281,549]],
   anchors:[[224,115],[166,142],[109,172],[103,216],[122,265],[149,291],[192,303],[169,347],[219,344],[244,355],[249,381],[142,516],[182,515]]},
 'مزرعة الهيج':{radius:31,angles:[-19,-18],labels:[[262,890],[809,919]],anchors:[[552,891],[635,954]]}
};
// Pale contour strokes distinguish uncultivated margins from the numbered beds.
function surroundings(a){
 const trees=(path,width,gap)=>`<path d="${path}" fill="none" stroke="#739262" opacity=".75" stroke-width="${width}" stroke-dasharray=".1 ${gap}" stroke-linecap="round"/>`;
 switch(a.site){
 case 'المزرعة أ':
  return trees('M264 1116 Q287 1150 328 1137 L555 1092Q743 1044 829 936 M205 794L244 988 M323 673L448 610 538 571 704 574 870 682',12,17)
   +'<path d="M600 602l8 104 82-7-8-103z" fill="#48867f" opacity=".7"/><path d="M608 705l-8-103 26-2 8 102 27-2-8-103 28-2 8 102" fill="none" stroke="#c9ecdd" stroke-width="3"/>';
 case 'المزرعة ب':
  return trees('M184 128L182 321 182 385 M151 511L173 611 211 735 221 821 240 1172 260 1250 M444 426L452 573 461 758 M502 856L503 1180 M278 402L359 405 424 399',10,16);
 case 'مزرعة النورية':
  return trees('M94 290L123 329 144 358 M147 511L163 482 M189 560L223 528 279 439',3,6);
 case 'مزرعة الهيج':
  return `<g stroke="#b49c73" stroke-width="2" fill="none" opacity=".55">
   <path d="M145 468Q185 540 261 577T377 711 M162 465Q199 516 271 554T349 646 M183 602L309 696 398 781 M311 719L360 749"/>
   <path d="M713 379Q628 436 627 515T573 608 M731 379Q688 456 678 533T638 609 M700 554Q678 596 699 639L717 678 M726 493Q685 571 720 633 M745 484L732 588 M733 307L761 334 772 357 M728 278L791 292 805 312 M757 269L817 279"/>
   <path d="M397 910L435 831 488 858 510 932Z M551 1024L691 1013 571 1073Z M411 1000H522V1081H411Z M590 890L616 822 663 887"/>
   </g><path d="M592 854L622 834 658 903" fill="none" stroke="#647e56" stroke-width="13"/>
   <path d="M553 784L594 757 643 738 616 776 577 799Z" fill="#82b9c1"/>`
   +trees('M385 932L414 852 437 814 480 823 498 853 520 935 M453 785L484 732 519 717 M386 1073L528 1088 626 1054 M526 967L551 1054 M581 581L609 463 M268 640L341 687 396 751',9,19);
 default:return '';
 }
}
let drawingId=0;
function svg(a,selected='',allowed=a.guide,live=new Set()){
 const id='nurseryPlan'+(++drawingId),config=layout[a.site],r=config.radius;
 const edge=r*.088,available=new Set(allowed.map(b=>b.number));
 const defs=[],fields=[],leaders=[],labels=[];
 const marker=(n,on)=>`data-bed-number="${n}" cursor="pointer" aria-pressed="${on}"`;
 const [ox,oy,w,h]=a.box,scale=Math.min(810/w,580/h);
 allowed.forEach(({number:n,points:stored})=>{
  const i=Number(n)-1,origin=a.shapes[i],same=origin&&JSON.stringify(stored)===JSON.stringify(a.guide[i].points);
  const points=same?origin.points:stored.map(([x,y])=>[(x-10)/scale+ox,(y-10)/scale+oy]);
  const [cx,cy]=same?[origin.cx,origin.cy]:[0,1].map(k=>points.reduce((sum,p)=>sum+p[k],0)/points.length);
  const use=available.has(n),on=n===selected,pattern=id+'p'+i;
  const fill=!use?'#dddccc':on?'#095447':live.has(n)?'#348567':'#8dbd94';
  const outline=on?'#003e31':use?'#27664d':'#a29e8a';
  const pitch=r*.38;
  defs.push(`<pattern id="${pattern}" width="${pitch}" height="${pitch}" patternUnits="userSpaceOnUse" patternTransform="rotate(${config.angles[i]||0})">
   <rect width="${pitch}" height="${pitch}" fill="${fill}"/>
   <path d="M0 0V${pitch}" stroke="#154c35" stroke-opacity=".32" stroke-width="${pitch*.65}"/>
   <path d="M${pitch*.4} 0V${pitch}" stroke="white" stroke-opacity=".19" stroke-width="${pitch*.18}"/>
  </pattern>`);
  fields.push(`<polygon ${use?marker(n,on)+' role="button" tabindex="0" aria-label="حوض '+n+'"':''} points="${points.join(' ')}" fill="url(#${pattern})" stroke="${outline}" stroke-width="${on?edge*1.8:edge}" stroke-linejoin="round"/>`);
  if(!use)return;
  const [x,y]=same&&config.anchors?.[i]||[cx,cy];
  const [lx,ly]=config.anchors&&config.labels?.[i]||[cx,cy];
  const color=on?'#093c32':'#195c4b';
  if(config.anchors){
   const sign=lx<x?1:-1;
   const path=`M${lx} ${ly}h${sign*r*1.45}L${x} ${y}`;
   leaders.push(`<g pointer-events="none" stroke-linecap="round" fill="none"><path d="${path}" stroke="white" stroke-width="${edge*2.9}"/><path d="${path}" stroke="${color}" stroke-width="${edge*1.15}"/><circle cx="${x}" cy="${y}" r="${r*.18}" stroke="white" stroke-width="${edge}" fill="${color}"/></g>`);
  }
  labels.push(`<g transform="translate(${lx} ${ly})" ${marker(n,on)} aria-hidden="true">
    <circle r="${r}" fill="${on?'#ffd269':'#fff'}" stroke="${color}" stroke-width="${edge*1.25}"/>
    <text text-anchor="middle" font-family="Arial,sans-serif" direction="ltr" font-weight="700" font-size="${r*1.05}" y="${r*.37}" fill="#0b4034">${n}</text>
   </g>`);
 });
 return `<svg xmlns="http://www.w3.org/2000/svg" class="bed-map-svg" viewBox="${a.box.join(' ')}" width="100%" role="group" aria-label="أحواض ${title(a.site)}">
 <defs><clipPath id="${id}"><polygon points="${a.border}"/></clipPath>${defs.join('')}</defs>
 <polygon points="${a.border}" fill="#efe5ce" stroke="#66735c" stroke-width="${edge*1.35}" stroke-linejoin="round"/>
 <g clip-path="url(#${id})">
 <path d="${a.roads}" fill="none" stroke="#d3c2a4" stroke-width="${r*.53}" stroke-linecap="round"/>
 <path d="${a.roads}" fill="none" stroke="#fffdf8" stroke-width="${r*.4}" stroke-linecap="round"/>
 <g fill="#bca887" stroke="#a79170" stroke-width="${edge*.55}">${a.other}</g>
 ${fields.join('')}<g pointer-events="none">${surroundings(a)}</g></g>${leaders.join('')}${labels.join('')}</svg>`;
}
function mount(host,a,count){
 host.innerHTML=`<div class="atlas-head"><a href="${a.url}" target="_blank" rel="noopener noreferrer">الموقع على خرائط Google ↗</a><span>${a.shapes.length} حوض مقترح</span></div>
 <div class="atlas-grid"><div class="atlas-frame"><div class="atlas-plan" dir="ltr"><div class="atlas-art"></div></div>
 <div class="atlas-tools" role="group" aria-label="تكبير الخريطة" dir="ltr">
 <button type="button" data-zoom="-1" aria-label="تصغير">−</button>
 <button type="button" data-zoom="0" aria-label="عرض كامل الخريطة">100%</button>
 <button type="button" data-zoom="1" aria-label="تكبير">+</button></div></div><div class="atlas-side">
 <strong>اختر الحوض من الرسم أو القائمة</strong>
 <div class="atlas-list">${a.shapes.map(b=>'<button type="button" data-bed-number="'+b.number+'">'+b.number+'</button>').join('')}</div>
 <button type="button" class="atlas-start" disabled>بدء الجرد</button>
 <small>الأخضر للأحواض والأبيض للممرات. الحدود والأرقام تقديرية وتحتاج مراجعة ميدانية.</small>
 </div></div>`;
 const plan=host.querySelector('.atlas-plan'),start=host.querySelector('.atlas-start');
 const art=plan.firstElementChild,controls=host.querySelector('.atlas-tools');
 let step=0;
 const levels=[1,1.5,2,3,4];
 function zoom(delta){
  const x=(plan.scrollLeft+plan.clientWidth/2)/art.offsetWidth;
  const y=(plan.scrollTop+plan.clientHeight/2)/art.offsetHeight;
  step=delta?Math.min(levels.length-1,Math.max(0,step+delta)):0;
  const scale=levels[step]*100;
  art.style.width=art.style.height=scale+'%';
  plan.scrollLeft=x*art.offsetWidth-plan.clientWidth/2;
  plan.scrollTop=y*art.offsetHeight-plan.clientHeight/2;
  controls.children[0].disabled=step===0;
  controls.children[1].textContent=scale+'%';
  controls.children[2].disabled=step===levels.length-1;
  plan.classList.toggle('enlarged',!!step);
 }
 controls.onclick=e=>{if(e.target.matches('button'))zoom(Number(e.target.dataset.zoom))};
 let drag=null,skip=false;
 plan.onpointerdown=e=>{
  skip=false;
  if(step&&e.pointerType==='mouse'&&!e.button)drag=[e.clientX,e.clientY,plan.scrollLeft,plan.scrollTop];
 };
 plan.onpointermove=e=>{
  if(!drag||!e.buttons)return;
  const dx=drag[0]-e.clientX,dy=drag[1]-e.clientY;
  if(!skip&&Math.hypot(dx,dy)<5)return;
  skip=true;plan.setPointerCapture(e.pointerId);
  plan.scrollLeft=drag[2]+dx;plan.scrollTop=drag[3]+dy;
 };
 plan.onpointerup=plan.onpointercancel=()=>{drag=null};
 let choice='',live=new Set();
 const render=()=>{
  art.innerHTML=svg(a,choice,a.guide,live);
  for(const b of host.querySelectorAll('.atlas-list button')){
   b.setAttribute('aria-label','حوض '+b.dataset.bedNumber);
   b.setAttribute('aria-pressed',String(b.dataset.bedNumber===choice));
  }
  start.disabled=!choice;
  start.textContent=choice?'بدء جرد حوض '+choice:'بدء الجرد';
 };
 function pick(e){
  if(skip&&e.type==='click'&&plan.contains(e.target)){skip=false;return}
  const b=e.target.closest('[data-bed-number]');
  if(!b||e.type==='keydown'&&(!['Enter',' '].includes(e.key)||b.matches('button')))return;
  e.preventDefault();choice=b.dataset.bedNumber;render();
  if(step&&b.matches('button')){
   const area=art.querySelector('polygon[aria-pressed=true]').getBoundingClientRect(),frame=plan.getBoundingClientRect();
   plan.scrollBy(area.x+area.width/2-frame.x-frame.width/2,area.y+area.height/2-frame.y-frame.height/2);
  }
  if(e.type==='keydown')start.focus();
 }
 host.onclick=host.onkeydown=pick;
 start.onclick=()=>{if(choice)count({site:a.site,bed:choice})};
 render();zoom(0);
 return rows=>{
  const next=new Set((rows||[]).filter(r=>r.qty>0&&!r.unverified&&!r.ambiguous).map(r=>r.section));
  if(next.size===live.size&&[...next].every(n=>live.has(n)))return;
  live=next;render();
 };
}
window.NurseryAtlas={sites,key,title,svg,mount,layout,surroundings};
})();
