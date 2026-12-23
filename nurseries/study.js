'use strict';
const id=k=>document.getElementById(k),list=(q,el=document)=>[...el.querySelectorAll(q)],fmt=(x,n=0)=>x.toLocaleString('en-US',{maximumFractionDigits:n});
let timer;
function toast(msg){const box=id("toast");box.textContent=msg;box.classList.add('show');clearTimeout(timer);timer=setTimeout(()=>box.classList.remove('show'),3300)}
async function copyValue(txt,message){
 try{await navigator.clipboard.writeText(txt);toast(message)}catch{
 const input=document.createElement('textarea');input.value=txt;input.style.cssText='position:fixed;top:0;opacity:0';document.body.append(input);input.select();const ok=document.execCommand('copy');input.remove();if(ok)toast(message);else window.prompt('انسخ النص',txt);
 }}
list('[data-copy]').forEach(b=>b.onclick=()=>copyValue(id(b.dataset.copy).textContent,'تم نسخ طلب المعاينة'));
function download(txt,type,filename){const url=URL.createObjectURL(new Blob([txt],{type}));const a=document.createElement('a');a.href=url;a.download=filename;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),12000)}
id('sheet').onclick=()=>{const headers='المزرعة|الحوض|رمز الدفعة|تاريخ المعاينة|الاسم المحلي|الاسم العلمي|منطقة المنشأ|مرجع إثبات المصدر|عدد السيقان|استقامة الساق|قطر الساق سم|محيط الساق سم|ارتفاع قياس الساق سم|ارتفاع الشجرة م|ارتفاع أول تفرع م|عرض التاج الأول م|عرض التاج الثاني م|سعة الحاوية لتر|قطر كتلة الجذور سم|عمق كتلة الجذور سم|حالة الجذور|تاريخ آخر نقل|العدد المفحوص|العدد المطابق|المحجوز من المطابق|احتياطي الاستبدال|المتاح للتوريد|موعد الجاهزية|رابط الصور|حالة اعتماد العينة|ملاحظات';download('\uFEFF'+headers.split('|').map(s=>'"'+s+'"').join(',')+'\r\n','text/csv;charset=utf-8','nurseries-batches.csv')};
const nav=id('nav'),menu=nav.parentElement,chapters=list('main>section'),links=list('a',nav),btn=id('contents');
function toggleNav(state){menu.classList.toggle('open',state);btn.setAttribute('aria-expanded',String(state));if(!state)reveal()}
function reveal(){let a=nav.querySelector('.current');if(!a||menu.classList.contains('open'))return;let box=nav.getBoundingClientRect(),pos=a.getBoundingClientRect();if(pos.left<box.left||pos.right>box.right)nav.scrollLeft+=pos.left-box.left-(box.width-pos.width)/2}
btn.onclick=()=>toggleNav(!menu.classList.contains('open'));document.addEventListener('click',e=>{if(!btn.contains(e.target)&&menu.classList.contains('open'))toggleNav(false)});document.addEventListener('keydown',e=>{if(e.key==='Escape'&&menu.classList.contains('open')){toggleNav(false);btn.focus()}});
let frame=0,index=-1;
function paint(){frame=0;let now=0;chapters.forEach((s,i)=>{if(s.getBoundingClientRect().top<128)now=i});
 const height=document.documentElement.scrollHeight-innerHeight;
 if(height-scrollY<4)now=chapters.length-1;
 if(now!==index){index=now;links.forEach((a,i)=>{a.classList.toggle('current',index===i);if(index===i)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current')});reveal()}
 id('readbar').style.width=Math.min(100,Math.max(0,100*scrollY/Math.max(1,height)))+'%'}
function redraw(){if(!frame)frame=requestAnimationFrame(paint)}
window.addEventListener('scroll',redraw,{passive:true});window.addEventListener('resize',()=>{toggleNav(false);redraw()});window.addEventListener('load',redraw);new ResizeObserver(redraw).observe(document.body);redraw();
const choose=(which,fn)=>{const buttons=list('button',id(which));for(const b of buttons)b.onclick=()=>{buttons.forEach(x=>x.setAttribute('aria-pressed',String(x===b)));fn(b.dataset)};fn(buttons[0].dataset)};
choose('routeBtns',({view})=>list('.route').forEach(r=>r.hidden=r.id!==view));
function latin(s){return s.replace(/[٠-٩]/g,c=>String(c.charCodeAt(0)-1632)).replace(/[۰-۹]/g,c=>String(c.charCodeAt(0)-1776)).replace(/٫/g,'.').replace(/٬/g,',').replace(/[،]/g,',')}
function readNumber(field){
 const s=latin(field.value).trim();
 if(!/^(?:\d+|\d{1,3}(?:,\d{3})+)(?:\.\d{0,2})?$/.test(s))return NaN;
 return Number(s.replace(/,/g,''));
}
function connectNumber(input,handler){
 input.addEventListener('input',()=>{const v=latin(input.value);if(v!==input.value)input.value=v;handler()});
 input.addEventListener('focus',()=>{if(Number.isFinite(readNumber(input)))input.value=input.value.replace(/,/g,'')});
 input.addEventListener('blur',()=>{const v=readNumber(input);if(Number.isFinite(v))input.value=fmt(v,2);handler()});
}
function convert(){const n=id('inch');let x=readNumber(n);const ok=Number.isFinite(x)&&x>0&&x<=1000;id('diam').textContent=ok?(x*2.54).toFixed(2):'غير متاح';id('circ').textContent=ok?(x*2.54*Math.PI).toFixed(2):'غير متاح'}
connectNumber(id('inch'),convert);convert();
const fields=list('#calc input');
function calculate(){
 const [q,o,a,h,r,p]=fields.map(readNumber);
 const error=![q,o,a,h].every(Number.isInteger)||!Number.isFinite(p)||!Number.isFinite(r)||r>100?'أدخل قيما غير سالبة، وأعدادا صحيحة للأشجار. نسبة الاحتياطي بين 0 و100.':o>q?'ما يوفره المالك لا يمكن أن يتجاوز المطلوب.':h>a?'المحجوز لا يمكن أن يتجاوز العدد المطابق.':![q,o,a,h].every(Number.isSafeInteger)||!Number.isSafeInteger(Math.round(p*100))||p*a>Number.MAX_SAFE_INTEGER?'أدخل أعدادا أصغر للحساب بدقة.':'';
 id('calcerr').textContent=error;id('results').hidden=!!error;if(error)return;
 const need=q-o,keep=Math.ceil((a-h)*Math.round(r*100)/10000),can=Math.min(need,a-h-keep),percent=need?can/need*100:0;
 for(const [k,x] of Object.entries({need,can,gap:need-can,worth:can*p}))id(k).textContent=fmt(x,2);
 id('coverage').style.width=percent+'%';
 id('calctext').textContent=need?'تغطية '+fmt(percent,1)+'% من الطلب الخارجي، بعد الاحتفاظ بعدد '+fmt(keep)+' للاستبدال.':'المشروع يغطي كامل احتياجه من مخزونه.'}
fields.forEach(x=>{if(x.dataset.step==='1')x.inputMode='numeric';connectNumber(x,calculate)});id('reset').onclick=()=>{fields.forEach(x=>x.value=fmt(Number(x.defaultValue),2));calculate()};fields.forEach(x=>x.value=fmt(readNumber(x),2));calculate();
const events=list('.event');choose('evBtns',({area})=>{events.forEach(e=>e.hidden=area!=='الكل'&&area!==e.dataset.area);id('saveDates').lastElementChild.textContent='حفظ '+events.filter(e=>!e.hidden).length+' من المواعيد'});
const safe=s=>s.replace(/\\/g,'\\\\').replace(/\n/g,'\\n').replace(/[,;]/g,m=>'\\'+m);
function foldLine(s){let line='',count=0;const encoder=new TextEncoder();for(const ch of s){const size=encoder.encode(ch).length;if(count+size>74){line+='\r\n ';count=1}line+=ch;count+=size}return line}
function calendar(entries){
 const data=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Hatta//Nursery Events 2027//AR','CALSCALE:GREGORIAN','X-WR-CALNAME:فعاليات المشاتل 2027'];
 for(const e of entries){const link=e.querySelector('a'),key=events.indexOf(e)+1;data.push('BEGIN:VEVENT','UID:nurseries-2027-'+key+'@almohammdin.github.io','DTSTAMP:20261223T000000Z','DTSTART;VALUE=DATE:'+e.dataset.start,'DTEND;VALUE=DATE:'+e.dataset.end,'SUMMARY:'+safe(link.textContent),'LOCATION:'+safe(e.querySelector('span').textContent),'DESCRIPTION:'+safe(e.querySelector('p').textContent+'\n'+link.href),'URL:'+link.href,'TRANSP:TRANSPARENT','END:VEVENT')}
 data.push('END:VCALENDAR','');download(data.map(foldLine).join('\r\n'),'text/calendar;charset=utf-8','nurseries-2027'+(entries.length===1?'-'+entries[0].dataset.start+'-'+(1+events.indexOf(entries[0])):'')+'.ics')}
id('saveDates').onclick=()=>calendar(events.filter(e=>!e.hidden));events.forEach(e=>e.querySelector('button').onclick=()=>calendar([e]));
const search=id('search'),groups=list('#refs details'),refList=list('#refs li');
const norm=s=>s.toLowerCase().replace(/[إأآ]/g,'ا').replace(/[ًٌٍَُِّْـ]/g,'').replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).trim();
function filterRefs(){
 const v=norm(search.value),numeric=/^\d+$/.test(v);
 refList.forEach(x=>x.hidden=!!v&&(numeric?Number(x.dataset.id)!==Number(v):!v.split(/\s+/).every(w=>norm(x.textContent).includes(w))));
 groups.forEach(g=>{g.hidden=!g.querySelector('li:not([hidden])');g.open=!!v&&!g.hidden});
 id('count').textContent=refList.filter(r=>!r.hidden).length+' من '+refList.length;
}
search.oninput=filterRefs;filterRefs();
let restore;
function printMode(){if(restore)return;const parts=list('details, .event, .plant, #refs li, .route');const state=parts.map(el=>[el.hidden,el.open]);restore=()=>{parts.forEach((el,i)=>{el.hidden=state[i][0];if(el.tagName==='DETAILS')el.open=state[i][1]});restore=null};for(const el of parts){el.hidden=false;if(el.tagName==='DETAILS')el.open=true}}
window.addEventListener('beforeprint',printMode);window.addEventListener('afterprint',()=>restore?.());

choose('plantBtns',({kind})=>list('.plant').forEach(el=>el.hidden=kind!=='all'&&!el.dataset.kind.includes(kind)));
function tryPhoto(img){
 const retry=img.dataset.fallback;
 if(retry){delete img.dataset.fallback;if(img.dataset.credit)img.parentElement.href=img.dataset.credit;img.src=retry}
 else if(img.closest('.eventpic,.shot,.brandmark'))img.parentElement.classList.add('mediafail')
}
for(const img of list('img[referrerpolicy]')){
 img.addEventListener('error',()=>tryPhoto(img));
 if(img.complete&&!img.naturalWidth)tryPhoto(img)
}

