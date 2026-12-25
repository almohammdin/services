// Suggestions are computed entirely on the worker's device, from this task.
// No network lookup, cross-site counts, stock balances or prices.
const words={
 match:['موجود في البند','Already in row','پہلے سے قطار میں','ইতিমধ্যে সারিতে আছে','በረድፍ ውስጥ አለ'],
 jump:['انتقل للعد','Go to count','گنتی پر جائیں','গণনায় যান','ወደ ቆጠራ ይሂዱ'],
 sizes:['مقاسات الصنف','Plant sizes','پودے کے سائز','গাছের মাপ','የችግኝ መጠኖች'],
 same:['من الورقة','On this sheet','اسی فہرست سے','এই তালিকা থেকে','በዚህ ዝርዝር ላይ'],
 incomplete:['المتبقي فقط','Uncounted only','صرف باقی','শুধু বাকি','ያልተቆጠሩ ብቻ'],
 all:['عرض الكل','Show all','سب دکھائیں','সব দেখুন','ሁሉን አሳይ'],
 last:['الأكثر استخداما','Common pots','عام گملے','প্রচলিত টব','ተደጋጋሚ ማሰሮዎች']
};
const digits=s=>String(s??'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[০-৯]/g,c=>String(c.charCodeAt(0)-2534));
const text=s=>digits(s).normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ');
const norm=s=>text(s).replace(/[أإآ]/g,'ا').replace(/[ً-ْـ]/g,'');
const pot=s=>/^\d+$/.test(text(s))?'مركن '+text(s):text(s);
const dim=s=>text(s).replace(/٫/g,'.').replace(/\s*(?:إلى|الى|[-–])\s*/g,'–').split('–').map(n=>/^\d+(?:\.\d+)?$/.test(n)?String(Number(n)):n).join('–');
const key=r=>JSON.stringify([text(r.name),pot(r.pot),dim(r.diameter),dim(r.height)]);
const diff=(a,b)=>a.localeCompare(b);
const btn=(title,handler)=>{
 const b=document.createElement('button');b.type='button';b.textContent=title;b.addEventListener('click',handler);return b;
};
export function setupSmart({sheet,getRows,go,draw,dirty,getLang,displayPot}){
 const host=sheet.querySelector('#rows');
 const t=k=>words[k][['ar','en','ur','bn','am'].indexOf(getLang())]||words[k][0];
 const forRow=el=>el?.closest('article[data-row]');
 const make=(item,cls)=>{
  let box=item.querySelector('.'+cls);
  if(!box){box=document.createElement('div');box.className=cls;item.querySelector('.fields').after(box)}
  return box;
 };
 const findSame=(r,i)=>r.name&&r.pot?getRows().findIndex((other,j)=>j!==i&&key(other)===key(r)):-1;
 function duplicate(item,r,i){
  const j=findSame(r,i),existing=item.querySelector('.already');
  if(j<0){existing?.remove();return}
  const note=make(item,'already');
  note.replaceChildren(document.createTextNode(t('match')+' '+(j+1)+' '),btn(t('jump'),()=>{
   const rows=getRows();
   if(rows[i]!==r)return;
   const dest=findSame(r,i);if(dest<0)return;
   // Never remove measured quantities or a barcode entered by the worker.
   if(!r.qty&&!r.barcode){rows.splice(i,1);draw();dirty();go(dest>i?dest-1:dest)}
   else go(dest);
  }));
 }
 function update(input){
  const item=forRow(input),k=input?.dataset.key;
  if(!item||!item.querySelector('.fields'))return;
  const rows=getRows(),i=+item.dataset.row,r=rows[i];
  if(!r)return;
  duplicate(item,r,i);
  item.querySelector('.choices')?.remove();
  if(!['name','pot','diameter','height'].includes(k))return;
  const name=norm(r.name),filter=norm(input.value),opts=new Map();
  const related=rows.filter((o,j)=>i!==j&&name&&norm(o.name)===name);
  function suggest(value,score){
   if(!value)return;
   const title=k==='pot'?displayPot(value):value;
   const n=norm(title);
   if(filter&&(n===filter||(!n.includes(filter)&&!norm(value).includes(filter))))return;
   const existing=opts.get(n);
   if(existing){existing.score+=score;return}
   opts.set(n,{value,title,score:score+(filter&&n.startsWith(filter)?100:0)});
  }
  if(k==='name'){
   rows.forEach((o,j)=>{if(j!==i)suggest(o.name,o.qty===''?3:1)});
  }else if(k==='pot'){
   const source=related.length?related:rows;
   for(const o of source)if(r!==o)suggest(o.pot,1);
   if(!related.length)for(const n of [16,35,50])suggest('مركن '+n,0.1);
  }else{
   for(const o of related)if(!r.pot||pot(r.pot)===pot(o.pot))suggest(o[k],1);
  }
  const best=[...opts.values()].sort((a,b)=>b.score-a.score||diff(a.title,b.title)).slice(0,3);
  if(!best.length)return;
  const box=make(item,'choices');
  if(k!=='name'&&k!=='pot')item.querySelector('.dims').after(box);
  const small=document.createElement('small');small.textContent=t(k==='name'?'same':related.length?'sizes':'last');
  box.append(small);
  for(const {title} of best)box.append(btn(title,()=>{
   input.value=title;input.dispatchEvent(new Event('input',{bubbles:true}));
   if(k==='name')go(i,'pot');
   else{
    const exact=findSame(r,i);
    if(exact>=0){item.querySelector('.already button')?.focus();return}
    const examples=related.filter(o=>pot(o.pot)===pot(r.pot));
    const next=['diameter','height'].find(f=>!r[f]&&k!==f&&examples.some(o=>o[f]));
    go(i,next||'qty');
   }
  }));
 }
 // Use one short ranked list instead of the browser's full, unrelated datalist.
 function refresh(){
  host.querySelectorAll('input[list]').forEach(el=>el.removeAttribute('list'));
  host.querySelectorAll('article').forEach(item=>{
   if(item.querySelector('.fields'))duplicate(item,getRows()[+item.dataset.row],+item.dataset.row);
  });
 }
 host.addEventListener('focusin',e=>{if(e.target.matches('input')){host.querySelectorAll('.choices').forEach(el=>el.remove());update(e.target)}});
 host.addEventListener('input',e=>{if(e.target.matches('input'))update(e.target)});
 new MutationObserver(refresh).observe(host,{childList:true});refresh();
}
