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
define('المزرعة أ','6sD2CmTjYWWz1wLMA',[130,350,920,945],
'175,590 187,530 217,479 304,395 396,392 445,410 519,488 571,507 780,522 850,572 946,619 992,696 1006,787 991,866 937,954 858,1044 768,1110 641,1156 493,1212 382,1248 308,1246 271,1221 183,1083 170,1038',
'M205 791L315 683 516 570 683 552 M285 750L556 729 884 704 M224 889L535 861 843 850 M302 759L344 872 318 1105 M555 583L560 727 M719 609L726 849 M567 868L576 1062 M192 805L268 1140 315 1165 553 1119 740 1048 852 945 937 798',
`343 581 277,607 312,534 390,492 401,607 314,660
484 673 329,726 500,599 547,589 548,718 340,740
640 655 566,603 703,588 715,708 567,720
770 668 731,608 798,639 868,692 735,704
269 820 218,798 292,750 325,866 245,873
340 805 309,763 369,757 360,861 341,863
478 801 378,757 586,738 578,844 370,860
673 785 632,731 712,722 717,841 644,849
816 760 730,722 883,716 918,749 923,793 860,830 796,769 778,789 797,835 735,838
280 1023 246,910 314,895 307,1117 272,1104
367 948 329,896 463,878 461,979 324,996
396 1046 326,1006 442,990 447,1095 323,1126
520 918 474,879 557,872 562,963 477,975
509 1025 456,991 562,974 566,1066 460,1094
625 948 574,875 670,866 690,1008 586,1056
765 921 682,867 873,848 839,923 730,1019 701,1027`);
define('المزرعة ب','Q9eW8KC13yecqhyS9',[45,0,565,1420],
'103,345 126,185 160,128 217,44 247,33 264,77 270,193 241,279 248,319 305,376 392,397 482,402 523,641 554,893 548,1174 528,1293 500,1315 429,1340 260,1368 203,1255 192,1201 193,898 162,836 124,735 96,569',
'M242 68L221 347 271 441 303 618 329 819 362 1040 368 1314 M182 627L307 619 431 577 M224 822L460 814 M265 1034L448 1023 M449 824L464 1183',
`210 183 191,121 210,89 232,82 216,275 194,280
216 489 159,524 182,446 219,406 260,449 269,523 174,538
315 452 279,439 342,419 346,474 286,490
231 582 174,550 271,536 293,611 196,625
262 675 205,635 300,624 312,719 235,732
373 658 315,610 425,582 441,708 324,723
278 773 237,742 315,733 322,808 240,811
386 754 328,731 440,717 445,778 335,782
290 856 238,836 326,828 332,880 244,887
397 891 342,831 441,823 449,948 359,956
310 947 259,894 336,890 352,997 277,1004
406 993 360,965 448,958 447,1018 365,1023
314 1163 275,1094 354,1088 357,1240 273,1249
411 1135 371,1036 449,1030 457,1238 371,1239
315 1281 271,1258 359,1250 360,1320 288,1319
414 1283 371,1250 457,1247 454,1318 374,1320
476 1006 460,841 483,836 489,1175 470,1181`);
define('مزرعة النورية','DRSe5oe3ZmhXnNEC6',[44,50,292,580],
'65,173 78,126 116,102 160,89 231,75 264,89 296,125 277,147 198,147 163,163 154,195 177,243 236,266 279,289 309,328 312,389 286,446 228,525 173,570 146,595 119,576 114,537 134,505 137,411 120,365 83,310 67,266',
'M90 201L166 159 215 122 M84 260L159 226 190 289 215 315 M136 308L175 282 M159 366L249 322 M167 412L271 354 M134 556L197 455 276 389 M107 540L155 575',
`219 116 192,124 202,98 232,106 249,126 209,124 199,135
170 145 153,138 177,126 185,146 166,158
131 166 97,167 147,141 161,163 97,195
123 219 89,206 151,178 148,225 101,247
141 264 105,255 157,234 172,263 132,289
156 289 136,293 173,268 183,282 144,306
183 307 168,300 192,289 204,310 182,324
195 335 156,346 217,312 232,321 160,358
205 358 169,363 230,331 239,350 179,382
222 372 185,385 253,346 261,357 195,396
230 400 195,402 260,363 269,383 211,423
159 488 116,534 177,442 199,420 206,431 131,549
201 480 137,553 202,449 269,395 275,410 167,565`);
define('مزرعة الهيج','djy8p4AMu7qFSQx3A',[65,190,850,1000],
'122,449 177,452 226,490 325,550 344,596 387,657 399,691 447,714 485,697 555,601 591,437 645,385 707,346 709,280 725,255 827,249 828,307 772,381 737,731 691,824 690,918 784,1028 829,1029 640,1141 391,1138 334,1113 333,1003 378,891 383,796 315,752 200,642 126,525',
'M348 989L430 800 484 705 577 669 650 607 690 450 771 328 M144 512L332 661 430 800 510 827 660 914 M356 1011L390 1093 565 1101 742 1002 M480 718L526 776 629 748 686 691',
`557 895 517,850 597,892 606,953 542,942
640 942 608,898 666,921 679,980 619,959`,
'<path fill="#b7d5db" d="M538 786L597 746 670 723 624 787 578 810Z"/><path fill="#c8b99e" d="M403 1014h44v60h-44zM458 1017h88v35h-88zM621 425l13-24 64 20-13 28z"/>');
function svg(a,selected='',allowed=a.guide,live=new Set()){
 const [, ,w,h]=a.box,r=Math.min(w*.046,h*.023);
 const visible=new Set(allowed.map(b=>b.number));
 const labels=[];
 const fields=a.shapes.map(({number:n,points,cx,cy})=>{
  const use=visible.has(n),on=n===selected;
  const mark=use?'data-bed-number="'+n+'" role="button" tabindex="0" cursor="pointer" aria-label="حوض '+n+'" aria-pressed="'+on+'"':'';
  if(use)labels.push(`<g transform="translate(${cx} ${cy})" pointer-events="none"><circle r="${r}" fill="${on?'#ffe18d':'#fff'}" stroke="#295849" stroke-width="${r*.07}"/><text direction="ltr" text-anchor="middle" font-family="Arial,sans-serif" font-weight="bold" font-size="${r*1.1}" y="${r*.37}" fill="#174638">${n}</text></g>`);
  return `<polygon ${mark} points="${points.join(' ')}" fill="${!use?'#dcded2':on?'#096448':live.has(n)?'#5daa85':'#b9dac2'}" stroke="${use?'#39775f':'#bfbfae'}" stroke-width="${r*.085}" stroke-linejoin="round"/>`;
 }).join('');
 return `<svg xmlns="http://www.w3.org/2000/svg" class="bed-map-svg" viewBox="${a.box.join(' ')}" width="100%" role="group" aria-label="أحواض ${title(a.site)}">
 <polygon points="${a.border}" stroke="#3f735e" stroke-width="${r*.17}" stroke-linejoin="round" fill="#ede4cd"/>
 <path d="${a.roads}" stroke="#fffdf7" stroke-linecap="round" stroke-linejoin="round" stroke-width="${r*.43}" fill="none"/>${a.other}${fields}${labels.join('')}</svg>`;
}
function mount(host,a,count){
 host.innerHTML=`<div class="atlas-head"><a href="${a.url}" target="_blank" rel="noopener noreferrer">الموقع على خرائط Google ↗</a><span>${a.shapes.length} حوض مقترح</span></div>
 <div class="atlas-grid"><div class="atlas-plan"></div><div class="atlas-side">
 <strong>اختر الحوض من الرسم أو القائمة</strong>
 <div class="atlas-list">${a.shapes.map(b=>'<button type="button" data-bed-number="'+b.number+'">'+b.number+'</button>').join('')}</div>
 <button type="button" class="atlas-start" disabled>بدء الجرد</button>
 <small>الحدود والترقيم تقديرية. تحقق من رقم الحوض ميدانيا قبل اعتماد الجرد. المساحات الرملية خارج تقسيم الأحواض.</small>
 </div></div>`;
 const plan=host.querySelector('.atlas-plan'),start=host.querySelector('.atlas-start');
 let choice='',live=new Set();
 const render=()=>{
  plan.innerHTML=svg(a,choice,a.guide,live);
  for(const b of host.querySelectorAll('.atlas-list button')){
   b.setAttribute('aria-label','حوض '+b.dataset.bedNumber);
   b.setAttribute('aria-pressed',String(b.dataset.bedNumber===choice));
  }
  start.disabled=!choice;
  start.textContent=choice?'بدء جرد حوض '+choice:'بدء الجرد';
 };
 function pick(e){
  const b=e.target.closest('[data-bed-number]');
  if(!b||e.type==='keydown'&&(!['Enter',' '].includes(e.key)||b.matches('button')))return;
  e.preventDefault();choice=b.dataset.bedNumber;render();
  if(e.type==='keydown')start.focus();
 }
 host.onclick=host.onkeydown=pick;
 start.onclick=()=>{if(choice)count({site:a.site,bed:choice})};
 render();
 return rows=>{
  const next=new Set((rows||[]).filter(r=>r.qty>0&&!r.unverified&&!r.ambiguous).map(r=>r.section));
  if(next.size===live.size&&[...next].every(n=>live.has(n)))return;
  live=next;render();
 };
}
window.NurseryAtlas={sites,key,title,svg,mount};
})();
