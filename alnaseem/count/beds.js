// Local drawing units for the main farm. Bed names come from the private guide.
export const W=840,H=600;
export const outline='72,8 194,83 404,220 528,311 638,394 658,492 670,446 780,497 798,574 669,524 517,457 496,594 408,568 327,528 233,426 141,317 115,281 63,193 41,145';
export const paths='M58 174 Q110 206 173 241 T284 305 L402 377 Q473 418 516 446 L661 512 L793 570 '+
 'M122 210 L178 78 M248 283 L302 157 M285 302 L339 181 M325 328 L383 211 M376 358 L432 246 M424 390 L490 289 M518 446 L544 325 M658 511 L674 454 '+
 'M187 249 L147 316 M259 291 L191 365 M350 343 L246 437 M422 389 L324 519 M508 441 L490 588';
const shapes=[
 '677,458 773,503 789,563 669,511',
 '548,350 631,398 651,494 524,434',
 '490,312 538,344 514,435 431,375',
 '432,267 482,306 423,368 382,340',
 '383,229 424,261 375,338 333,311',
 '340,197 376,224 324,309 292,288',
 '302,170 333,192 284,287 254,270',
 '181,85 295,164 245,270 129,202',
 '51,143 77,19 172,80 121,197 61,165',
 '79,195 177,254 145,305',
 '186,259 249,298 189,357 153,314',
 '258,303 338,355 245,420 197,364',
 '348,361 411,398 320,508 254,427',
 '421,404 499,453 486,581 332,517'
];
export function mainBeds(){
 return shapes.map((shape,i)=>{
  const number=String(i+1);
  return {id:'main-'+number,code:number,number,name:'',points:shape.split(' ').map(p=>p.split(',').map(Number))};
 });
}

// Keep worker selection independent of the manager's inventory and map editor.
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function center(points){
 let x=0,y=0,weight=0;
 points.forEach(([a,b],i)=>{
  const [c,d]=points[(i+1)%points.length],w=a*d-b*c;
  x+=(a+c)*w;y+=(b+d)*w;weight+=w;
 });
 return weight?[Math.round(x/(3*weight)),Math.round(y/(3*weight))]:points[0];
}
export function workerSvg(beds, selected=''){
 const groups=beds.map(({number,name,points})=>{
  const num=String(number??'').trim();
  if(!num||!Array.isArray(points)||points.length<3||points.length>24||
     points.some(p=>!Array.isArray(p)||p.length!==2||!p.every(Number.isFinite)||p[0]<0||p[0]>W||p[1]<0||p[1]>H))return '';
  const on=num===String(selected),label=esc([num,name].filter(Boolean).join(' · '));
  const [x,y]=center(points),width=Math.max(42,Math.min(90,num.length*21+12));
  const size=Math.min(36,Math.round((width-8)*1.55/num.length));
  return `<g data-bed-number="${esc(num)}" role="button" tabindex="0" aria-label="${label}" aria-pressed="${on}" cursor="pointer">
   <title>${label}</title>
   <polygon points="${points.map(p=>p.join(',')).join(' ')}" fill="${on?'#087555':'#c9e4cf'}" stroke="${on?'#00472e':'#699d80'}" stroke-width="${on?5:2.5}" stroke-linejoin="round"></polygon>
   <g transform="translate(${x} ${y})" >
    <rect x="${-width/2}" y="-21" width="${width}" height="42" rx="21" fill="${on?'#ffda80':'#fff'}" stroke="${on?'#fff':'#88b699'}" stroke-width="2"></rect>
    <text x="0" y="${Math.round(size*.35)}" text-anchor="middle" direction="ltr" font-family="Arial, sans-serif" font-size="${size}" font-weight="700" fill="#093f30">${esc(num)}</text>
   </g>
  </g>`;
 }).join('');
 // Presentation attributes also work under the field form's restrictive offline CSP.
 return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}" width="100%" preserveAspectRatio="xMidYMid meet" role="group" aria-label="الأحواض" class="bed-map-svg">
  <polygon points="${outline}" fill="#e4d8bc" stroke="#aa9f82" stroke-width="3" stroke-linejoin="round"></polygon>
  <path d="${paths}" fill="none" stroke="#fffdf4" stroke-width="8" stroke-linecap="round" stroke-linejoin="round"></path>
  ${groups}
 </svg>`;
}
