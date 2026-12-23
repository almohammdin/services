'use strict';
(()=>{
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const ic=id=>`<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
const pin=$('#pass'), message=$('#message'), go=$('#go');
const month='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');
const tabs=['الأداء المالي','أداء المواقع','أرقام من السوق','تحليل سوات'];
const marketRoute=()=>/\/market\/(index\.html)?$/.test(location.pathname);
const rootURL=new URL('.',document.currentScript.src);
function switchPage(id){
 const path=id===2?'market/':'./';
 const to=new URL(path,rootURL);
 to.search=location.search;
 to.hash=location.hash;
 if(location.pathname!==to.pathname)history.pushState({section:id},'',to);
 else history.replaceState({section:id},'',to);
 state.tab=id;render(true);
}
window.addEventListener('popstate',e=>{
 const i=e.state?.section;
 state.tab=marketRoute()?2:[0,1,3].includes(i)?i:3;
 if(isOpen)render(true);
});
const state={tab:marketRoute()?2:3,scope:'all',yr:2026,range:'auto',chart:'flow',sort:'s',history:'s'};
const palette=['#02784b','#cd9d58','#51aa80','#498293','#a2b962','#7d6545','#b4cbbf'];
let data=null,lastAction=Date.now(),isOpen=false;
const raw=t=>Uint8Array.from(atob(t),c=>c.charCodeAt(0));
const fragment=()=>location.hash.slice(1);
const valid=()=>/^[A-Za-z0-9_-]{43}$/.test(fragment());
function entered(){
 pin.value=pin.value.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)&15)).replace(/\D/g,'').slice(0,6);
 all('#digits span').forEach((a,i)=>{a.textContent=i<pin.value.length?'●':'';a.className=i<pin.value.length?'set':i===pin.value.length?'current':''});
}
pin.oninput=()=>{entered();message.textContent=''};
pin.onclick=()=>pin.setSelectionRange(pin.value.length,pin.value.length);
entered();
function lock(){
 clearNotes();
 isOpen=false;data=null;$('#main').replaceChildren();$('#app').hidden=true;$('#gate').hidden=false;
 pin.value='';entered();window.scrollTo(0,0);
}
$('#logout').onclick=()=>{lock();location.reload()};
window.addEventListener('hashchange',()=>{lock();location.reload()});
window.addEventListener('pagehide',lock);
for (const event of ['pointerdown','keydown','scroll']) document.addEventListener(event,()=>{if(isOpen)lastAction=Date.now()},{passive:true});
function expire(){if(isOpen&&Date.now()-lastAction>900000){lock();message.textContent='أغلقت اللوحة بعد 15 دقيقة من عدم النشاط.'}}
setInterval(expire,30000);document.addEventListener('visibilitychange',expire);
$('#login').onsubmit=async e=>{
 e.preventDefault();entered();
 if(!valid()){message.textContent='استخدم رابط الدخول الخاص كاملا، بما فيه الجزء بعد علامة #.';return}
 if(pin.value.length!==6){message.textContent='أدخل الأرقام الستة.';pin.focus();return}
 if(!window.crypto?.subtle){message.textContent='افتح الرابط في متصفح محدث باستخدام اتصال آمن.';return}
 go.disabled=true;pin.readOnly=true;go.textContent='جار فتح اللوحة…';message.textContent='';
 try{
  const response=await fetch(new URL('report.json?v=2',rootURL).href,{cache:'no-store',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('fetch');
  const v=await response.json();
  const master=await crypto.subtle.importKey('raw',new TextEncoder().encode(fragment()+'.'+pin.value),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:raw(v.salt),iterations:v.rounds,hash:'SHA-256'},master,{name:'AES-GCM',length:256},false,['decrypt']);
  const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(v.iv)},key,raw(v.content));
  const parsed=JSON.parse(new TextDecoder().decode(decoded));
  pin.value='';entered();pin.blur();
  await readNotes(master);
  data=parsed;
  isOpen=true;lastAction=Date.now();$('#gate').hidden=true;$('#app').hidden=false;
  render(true);
 }catch(err){
  lock();message.textContent=err.name==='OperationError'?'تعذر الدخول. تحقق من الرقم السري والرابط الخاص.':'تعذر تحميل اللوحة. تحقق من الاتصال وأعد المحاولة.';
 }finally{go.disabled=false;pin.readOnly=false;go.innerHTML='دخول للوحة '+ic('arr');if(!isOpen)pin.focus()}
};
const num=(n,d=0)=>n==null?'—':(n===0?0:n).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d}).replace('-','−');
const bi=v=>`<bdi dir="ltr">${v}</bdi>`;
const amount=n=>num(n,n==null||Number.isInteger(n)?0:Number.isInteger(n*10)?1:2);
const val=n=>bi(amount(n));
const money=n=>n==null?'—':val(n)+' <span class="sar" aria-label="ريال سعودي">⃁</span>';
const percent=(n,d=2)=>n==null?'—':bi(num(n,d)+'%');
const diff=(a,b)=>a==null||b==null?null:a-b;
const change=(a,b)=>a==null||b==null||b<=0?null:(a/b-1)*100;
const delta=(n,reverse=false,unit='%',places=2)=>{
 if(n==null)return '<span class="muted">—</span>';
 return `<span class="pill ${n===0?'flat':(reverse?n>0:n<0)?'neg':''}">${bi((n>0?'+':'')+num(n,places)+unit)}</span>`;
};
const list=n=>Array.from({length:n},(_,i)=>i);
const group=s=>s==='all'?list(data.units.length):s==='farm'?list(5):s==='shop'?[5,6]:[+s];
const active=(g,y)=>g.filter(i=>data.units[i].years[y]);
const site=i=>i>=5?'فرع '+data.units[i].name:data.units[i].name;
const nice=i=>data.units[i].short;
const place=s=>({all:'جميع المواقع',farm:'المزارع',shop:'الفروع'}[s]||site(+s));
const rangeLabel=(a,b)=>a===b?month[a]:a===0&&b===11?'السنة كاملة':month[a]+' إلى '+month[b];
function ranges(y){
 const hi=y===2026?10:11;
 const items=[['auto',rangeLabel(0,hi),0,hi]];
 if(hi===11)items.push(['nov','يناير إلى نوفمبر',0,10]);
 for(let q=0;q<4;q++)items.push(['q'+q,'الربع '+['الأول','الثاني','الثالث','الرابع'][q]+(q===3&&hi===10?' حتى نوفمبر':''),q*3,Math.min(hi,q*3+2)]);
 return items.concat(list(hi+1).map(i=>['m'+i,month[i],i,i]));
}
function sum(g,y,a,b){
 let s=0,e=0,sn=0,en=0,blank=0;
 const ids=active(g,y);
 ids.forEach(i=>{const v=data.units[i].years[y];for(let m=a;m<=b;m++){
  const [sale,exp]=v[m];if(sale!=null){s+=sale;sn++}else blank++;
  if(exp!=null){e+=exp;en++}
 }});
 const f=sn+en>0?s-e:null;
 return {s:sn?s:null,e:en?e:null,f,r:s>0&&!(blank&&ids.length===1)?f/s*100:null,blank,ids};
}
function view(){
 const z=state,y=z.yr,g=group(z.scope);
 const years=[2026,2025,2024,2023,2022,2021].filter(u=>active(g,u).length);
 const opts=ranges(y);
 if(!opts.some(a=>a[0]===z.range))z.range='auto';
 const [,,a,b]=opts.find(t=>t[0]===z.range);
 const c=sum(g,y,a,b),p=sum(g,y-1,a,b),matched=c.ids.filter(i=>p.ids.includes(i));
 const rows=c.ids.map(i=>({i,c:sum([i],y,a,b),p:sum([i],y-1,a,b)}));
 const ms=list(b-a+1).map(j=>({label:month[j+a],c:sum(g,y,j+a,j+a),p:sum(g,y-1,j+a,j+a)}));
 return {g,y,years,opts,a,b,c,p,rows,ms,matched,title:rangeLabel(a,b)+' '+y};
}
function select(k,label,ico,opts){
 return `<label class="ctrl">${ic(ico)}<select aria-label="${label}" data-key="${k}">${opts.map(([v,t])=>`<option value="${v}" ${String(v)===String(state[k])?'selected':''}>${t}</option>`).join('')}</select>${ic('down')}</label>`;
}
function filters(v){
 const opts=[['all','جميع المواقع'],['farm','جميع المزارع'],['shop','الفرعان'],...data.units.map((u,i)=>[i,site(i)])];
 return `<div class="filters">${select('scope','الموقع','pin',opts)}${select('yr','السنة','date',v.years.map(y=>[y,y]))}${select('range','الفترة','bars',v.opts)}</div>`;
}
const note=(msg,css='')=>`<div class="note ${css}">${ic('info')}<div>${msg}</div></div>`;
const segments=(k,opts)=>`<div class="seg">${opts.map(([id,t])=>`<button data-set="${k}" data-v="${id}" aria-pressed="${state[k]===id}" class="${state[k]===id?'active':''}">${t}</button>`).join('')}</div>`;
function stats(v){
 const {c,p,y}=v;
 return '<div class="stats">'+[['s','المبيعات','sales',''],['e','المصروفات','cost','expense'],['f','الفائض المسجل','gain',''],['r','هامش الفائض','rate','ratio']].map(([k,title,ico,style])=>{
 const r=k==='r';const n=r?diff(c.r,p.r):change(c[k],p[k]);const amt=c[k];
 let comparison=n==null?'<span class="sub">لا تتوفر مقارنة</span>':delta(n,k==='e',r?'':'%')+`<span class="sub">${r?'نقطة ':''}مقابل ${y-1}</span>`;
 if(k==='f'&&p.f!=null&&p.f<=0)comparison=`<span class="sub">${y-1} &nbsp; ${money(p.f)}</span>`;
 if(amt==null) comparison='<span class="sub">'+(r&&c.s===0?'لا يحسب عند مبيعات صفرية':'بيانات غير مكتملة')+'</span>';
 return `<article class="panel stat ${k==='s'?'primary':''}"><div class="row"><h3>${title}</h3><span class="ico ${style}">${ic(ico)}</span></div><div class="value ${amt<0?'bad':''}">${r?percent(amt):money(amt)}</div><div class="cell">${comparison}</div></article>`;
 }).join('')+'</div>';
}
function context(v){
 let messages=[];
 if(v.c.ids.length>1)messages.push('الأرقام مجموع سجلات المواقع قبل استبعاد أي تعاملات داخلية.');
 if(v.c.blank)messages.push(data.missing);
 if(v.c.ids.length>v.matched.length&&v.matched.length)messages.push('تغير نطاق المقارنة من '+v.matched.length+' إلى '+v.c.ids.length+' مواقع.');
 if(v.y===2021)messages.push('توجد بيانات للمزرعة الرئيسية فقط في 2021.');
 if(v.y===2023&&v.c.ids.some(i=>[1,2].includes(i)))messages.push(data.split);
 messages.push('الفائض هو المبيعات بعد خصم المصروفات المسجلة، وقد يتغير بعد الجرد والإهلاك.');
 return note(messages.join(' '));
}
function periodStory(v){
 const {c,p,ms,y}=v;
 if(c.f==null)return '';
 const only=ms.length===1;
 let line='',extra='';
 if(c.blank&&c.ids.length===1){
  line='مبيعات غير مكتملة';extra='قيدت مصروفات قدرها '+money(c.e)+' خلال الفترة. تحقق من تاريخ بدء البيع وتكاليف التأسيس قبل تقييم الموقع.';
 }else if(p.f!=null){
  const ds=c.s-p.s,de=p.e-c.e,df=c.f-p.f;
  const rise=df>0;
  const driver=Math.abs(ds)>Math.abs(de)?(ds>0?'ارتفاع المبيعات':'انخفاض المبيعات'):(de>0?'انخفاض المصروفات':'ارتفاع المصروفات');
  line=df===0?'لم يتغير الفائض المسجل':driver+' أكبر سبب '+(rise?'لتحسن':'لتراجع')+' النتيجة';
  extra='تغيرت النتيجة بمقدار '+money(df)+' مقارنة بالفترة نفسها من '+(y-1)+'. ';
  if(de>0&&ds>0)extra+='يمثل انخفاض المصروفات '+percent(de/df*100,1)+' من هذا التحسن.';
  else extra+='فرق المبيعات '+money(ds)+'، وفرق المصروفات '+money(-de)+'.';
 }else{line='أول فترة مسجلة لهذا النطاق';extra='لا توجد بيانات سابقة للفترة نفسها تتيح قياس النمو.'}
 const best=ms.filter(m=>m.c.s!=null).sort((a,b)=>b.c.s-a.c.s)[0];
 return `<div class="insight">${ic('leaf')}<div><h3>${line}</h3><p>${extra}${!only&&best&&best.c.s>0?' أعلى مبيعات في '+best.label+' بقيمة '+money(best.c.s)+'.':''}</p></div></div>`;
}
// Notes are stored only on this device, separately from the published report.
const noteId='alnaseem.swot.v1';
let noteKey=null, notes=['','','',''], noteStatus='',noteReady=false, noteVersion=null,editDraft=null;
function clearNotes(){
 noteKey=null;notes=['','','',''];noteReady=false;noteVersion=null;editDraft=null;noteStatus='';
}
const enc=new TextEncoder(),b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const noteParams=iv=>({name:'AES-GCM',iv,additionalData:enc.encode(noteId)});
async function readNotes(master){
 clearNotes();
 try{
  noteVersion=localStorage.getItem(noteId);
  const record=noteVersion?JSON.parse(noteVersion):null;
  const salt=record?raw(record.salt):crypto.getRandomValues(new Uint8Array(24));
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:950000,salt},master,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  if(record){
   const plain=await crypto.subtle.decrypt(noteParams(raw(record.iv)),key,raw(record.data));
   const rows=JSON.parse(new TextDecoder().decode(plain));
   if(rows.length!==4||!rows.every(t=>typeof t==='string'&&t.length<=1600))throw Error();
   notes=rows;
  }
  noteKey={key,salt};noteReady=true;
 }catch{noteStatus='تعذر فتح الملاحظات المحلية. يمكنك نسخ نقاطك دون حفظها على الجهاز.'}
}
async function saveNotes(){
 const response=$('#swStatus'),button=$('#saveNote');
 if(!isOpen||!noteReady||!noteKey||!response||button.disabled)return;
 const ref=noteKey,rows=all('.sw-input').map(el=>el.value.trim());
 if(rows.length!==4)return;
 button.disabled=true;
 try{
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const payload=await crypto.subtle.encrypt(noteParams(iv),ref.key,enc.encode(JSON.stringify(rows)));
  if(ref!==noteKey||!isOpen)return;
  if(localStorage.getItem(noteId)!==noteVersion){response.textContent='تغيرت الملاحظات في نافذة أخرى. انسخ إضافاتك ثم أعد فتح اللوحة.';return}
  const value=JSON.stringify({iv:b64(iv),salt:b64(ref.salt),data:b64(payload)});
  localStorage.setItem(noteId,value);noteVersion=value;notes=rows;editDraft=null;
  response.textContent='حفظت الإضافات على هذا المتصفح فقط.';
  all('.sw-extra').forEach((el,i)=>{el.hidden=!notes[i];el.textContent=notes[i]});
 }catch{response.textContent='تعذر الحفظ على الجهاز. استخدم النسخ للاحتفاظ بالملاحظات.'}
 finally{button.disabled=false}
}
function safe(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
function swText(){
 const s=data.swot;
 return ['تحليل سوات | مشاتل النسيم',s.basis,s.intro,s.summary,s.quantity+' '+s.unit+' · '+s.caveat,
 ...s.groups.map((g,i)=>g.name+'\n'+g.points.map(t=>'• '+t[0]).join('\n')+((editDraft||notes)[i]?'\nإضافات الفريق\n'+(editDraft||notes)[i]:'')),
 'للنقاش مع الفريق\n'+s.questions.map(t=>'• '+t[0]+' '+t[2]).join('\n')].join('\n\n');
}
async function copySwot(){
 const value=swText(),status=$('#copyState'),fallback=$('#copyBox');
 try{await navigator.clipboard.writeText(value);status.textContent='نسخت الخلاصة مع الإضافات.';fallback.hidden=true}
 catch{status.textContent='حدد النص وانسخه.';fallback.hidden=false;fallback.value=value;fallback.focus();fallback.select()}
}
function swot(){
 const s=data.swot;
 const grid=s.groups.map((g,i)=>`<article class="panel sw-cell sw-${i}">
 <div class="sw-head"><span aria-hidden="true">${'SWOT'[i]}</span><div><h2>${g.name}</h2><p class="sub">${g.source}</p></div><small>${g.points.length} نقاط</small></div>
 ${g.points.map(x=>`<details class="sw-point"><summary>${x[0]}${ic('down')}</summary><p>${x[1]}</p></details>`).join('')}
 <div class="sw-extra" ${notes[i]?'':'hidden'}>${safe(notes[i])}</div></article>`).join('');
 return `<section class="swot">
 <div class="sw-intro"><div><h2>${s.intro}</h2><p>${s.summary}</p></div><aside><bdi dir="ltr">${s.quantity}</bdi> <b>${s.unit}</b><p>${s.caveat}</p></aside></div>
 <div class="row sw-tools"><p>${s.basis}</p><div><button class="sw-btn" id="foldSw">عرض التفاصيل</button><button class="sw-btn" id="editSw">إضافة ملاحظة</button><button class="sw-btn sw-copy" id="copySw">نسخ الخلاصة</button></div></div>
 <div class="sw-response"><p role="status" id="copyState"></p><textarea readonly id="copyBox" aria-label="الخلاصة" hidden></textarea></div>
 <div class="sw-grid">${grid}</div>
 <details class="panel sw-notes" id="swNotes" ${editDraft?'open':''}><summary>ملاحظات الفريق</summary>
 <p class="sub">كل سطر ملاحظة مستقلة. تحفظ الإضافات مشفرة في هذا المتصفح فقط. استخدم «نسخ الخلاصة» لجمعها مع نقاط التحليل ومشاركتها مع الفريق.</p>
 <div class="sw-grid">${s.groups.map((g,i)=>`<label>${g.name}<textarea class="sw-input" maxlength="1600" rows="3" placeholder="أضف ملاحظتك هنا">${safe((editDraft||notes)[i])}</textarea></label>`).join('')}</div>
 <div class="sw-foot"><button class="sw-btn sw-copy" id="saveNote" ${noteReady?'':'disabled'}>حفظ على جهازي</button><span id="swStatus" role="status">${noteStatus}</span></div>
 </details>
 <section class="panel sw-priority"><h2>أسئلة الاجتماع القادم</h2><p class="sub">توزيع مقترح للمسؤوليات والبيانات التي يحتاجها الفريق لاتخاذ القرار.</p>
 <div class="sw-questions">${s.questions.map((q,i)=>`<article><div><span>0${i+1}</span>${q[1]}</div><h3>${q[0]}</h3><p>${q[2]}</p><b>المؤشر</b> ${q[3]}</article>`).join('')}</div></section>
 <section class="panel sw-evidence"><div class="row"><div><h2>ماذا تقول السجلات؟</h2><p class="sub">من يناير إلى نوفمبر 2026 مقارنة بالفترة نفسها من 2025</p></div><button class="action" data-tab="0">الأداء المالي ${ic('arr')}</button></div>
 <div>${s.evidence.map(e=>`<article><bdi dir="ltr">${e[0]}</bdi><h3>${e[1]}</h3><p>${e[2]}</p></article>`).join('')}</div></section>
 </section>`;
}
function swEvents(){
 const rows=all('.sw-point');
 const update=()=>{$('#foldSw').textContent=rows.every(d=>d.open)?'طي التفاصيل':'عرض التفاصيل'};
 rows.forEach(d=>d.ontoggle=()=>{if($('#foldSw'))update()});
 $('#foldSw').onclick=()=>{const want=!rows.every(d=>d.open);rows.forEach(d=>d.open=want);update()};
 $('#copySw').onclick=copySwot;
 $('#editSw').onclick=()=>{const area=$('#swNotes');area.open=true;area.scrollIntoView({block:'start'});$('.sw-input').focus({preventScroll:true})};
 $('#saveNote').onclick=saveNotes;
 all('.sw-input').forEach(field=>field.oninput=()=>{
  editDraft=all('.sw-input').map(f=>f.value);$('#swStatus').textContent=noteReady?'تغييرات لم تحفظ بعد.':noteStatus;
  $('#copyBox').hidden=true;$('#copyState').textContent='';
 });
}

function activate(selector,el){
 all(selector).forEach(node=>{node.classList.toggle('active',node===el);node.setAttribute('aria-pressed',String(node===el))});
}
function render(reset=false){
 if(!isOpen)return;
 $('#tabs').innerHTML=[3,0,1,2].map(i=>`<button data-tab="${i}" class="${i===state.tab?'on':''}" ${i===state.tab?'aria-current="page"':''}>${ic(['bars','pin','globe','view'][i])}${tabs[i]}</button>`).join('');
 const v=view(),idx=state.tab,filtered=idx<2;
 const subtitle=filtered?(v.title+(v.p.ids.length?' · مقارنة بالفترة نفسها من '+(v.y-1):' · دون فترة سابقة')+(v.y===2026?' · ديسمبر غير مسجل':'')):idx===2?'بيانات منشورة عن المشاتل والتشجير والتجارة في النباتات الحية':'مشاتل النسيم · مسودة للنقاش مع الفريق · 23 ديسمبر 2026';
 const title=tabs[idx];
 document.title=title+' | مشاتل النسيم';
 const top=`<div class="row pagehead"><div><h1>${title}</h1><p>${subtitle}</p></div>${filtered?filters(v):''}</div>`;
 let html;
 if(idx===0){
  html=stats(v)+charts(v)+periodStory(v)+context(v)+annual(v);
  html+=`<details class="panel annualReview"><summary>قراءة النتائج من يناير إلى نوفمبر 2026</summary><p class="sub">جميع المواقع مقارنة بالفترة نفسها من 2025. هذه القراءة مستقلة عن الفلاتر.</p>${data.review}</details>`;
 }else if(idx===1)html=siteTable(v)+context(v)+bridge(v)+monthly(v)+annual(v);
 else if(idx===2)html=data.market;
 else html=swot();
 $('#main').innerHTML=top+'<div class="layout">'+html+'</div>';
 if(idx===0)draw(v);
 if(idx===3)swEvents();
 if(reset){window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
}

$('#app').addEventListener('change',e=>{
 const key=e.target.dataset.key;if(!key)return;
 const value=e.target.value;
 state[key]=key==='yr'?Number(value):value;
 if(key==='scope'&&!active(group(value),state.yr).length)state.yr=2026;
 if(key==='yr')state.range='auto';
 render();$('select[data-key="'+key+'"]').focus({preventScroll:true});
});
$('#app').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset;
 if(d.tab!=null)switchPage(Number(d.tab));
 else if(d.area){
  all('[data-zone]').forEach(node=>node.hidden=d.area!=='all'&&node.dataset.zone!==d.area);
  activate('[data-area]',el);
 }
 else if(d.fx){
  all('[data-currency]').forEach(node=>node.hidden=node.dataset.currency!==d.fx);
  activate('[data-fx]',el);
 }
 else if(d.unit!=null){state.scope=d.unit;switchPage(1)}
 else if(d.set){state[d.set]=d.v;render();$('button[data-set="'+d.set+'"][data-v="'+d.v+'"]')?.focus({preventScroll:true})}
});
let resizeTimer;window.addEventListener('resize',()=>{clearTimeout(resizeTimer);resizeTimer=setTimeout(()=>{if(isOpen&&state.tab===0)draw(view())},100)});

function charts(v){
 const multi=v.c.ids.length>1;
 const opts=[['flow','الحركة'],['s','المبيعات'],['f','الفائض']];
 const rows=multi?v.rows.map(t=>({name:nice(t.i),s:t.c.s,i:t.i})):v.ms.map(t=>({name:t.label,s:t.c.s}));
 rows.sort((a,b)=>(b.s??-1)-(a.s??-1));
 const drawRows=rows.filter(r=>r.s!=null),total=v.c.s;
 const chunks=drawRows.length>7?[...drawRows.slice(0,6),{s:drawRows.slice(6).reduce((a,t)=>a+t.s,0),name:'بقية الأشهر'}]:rows.slice(0,7);
 let offset=0;
 const ring=chunks.map((t,i)=>{
   if(!total||!t.s)return '';
   const n=t.s/total*100;
   const seg=`<circle cx="100" cy="100" r="79" fill="none" stroke="${palette[i]}" stroke-width="27" pathLength="100" stroke-dasharray="${Math.max(n-Math.min(.52,n*.12),0)} 100" stroke-dashoffset="${-offset}"/>`;
   offset+=n;return seg;
 }).join('');
 const legend=chunks.map((t,i)=>{
  let row=`<i class="dot" style="background:${palette[i]}"></i><span>${t.name}</span><b>${t.s!=null&&total?percent(t.s/total*100,1):'—'}</b>`;
  return multi?`<button class="portion" data-unit="${t.i}" title="${site(t.i)}">${row}</button>`:`<div class="portion">${row}</div>`;
 }).join('');
 return `<div class="plots">
 <section class="panel times">
 <div class="row chart-head"><h2>${v.a===v.b?'مقارنة الشهر':'الأداء الشهري'}</h2>${segments('chart',opts)}</div>
 <div class="legend" id="chartlegend"></div>
 <div class="area" id="plot"></div>
 </section>
 <section class="panel split"><h2>توزيع المبيعات</h2><p class="sub">${multi?'حصة كل موقع من المبيعات المسجلة':'حصة الأشهر من مبيعات الموقع'}</p>
 <div class="share"><div class="ring"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="79" fill="none" stroke="#edf2ee" stroke-width="26"/><g transform="rotate(-90 100 100)">${ring}</g></svg>
 <div>${total?`<b>${percent(rows[0].s/total*100,1)}</b><small>${rows[0].name}</small>`:total==null?'غير مسجل':'لا مبيعات'}</div></div>
 <div class="portions">${legend}</div></div>
 </section></div>`;
}
function draw(v){
 const target=$('#plot');if(!target)return;
 const flow=state.chart==='flow',key=flow?'s':state.chart;
 let seq=v.ms;
 const name=key==='s'?'المبيعات':'الفائض',prev=v.p.ids.length>0;
 let lines=[{tag:flow?'المبيعات':name+' '+v.y,arr:seq.map(t=>t.c[key]),color:'#008653'}];
 if(flow||prev)lines.push({tag:flow?'المصروفات':name+' '+(v.y-1),arr:seq.map(t=>flow?t.c.e:t.p[key]),color:'#bb8a43'});
 $('#chartlegend').innerHTML=lines.map(l=>`<span><i class="dot" style="background:${l.color}"></i>${l.tag}</span>`).join('')+`<small>بالريال السعودي</small>`;
 if(seq.length===1){
  target.innerHTML=`<div class="single">${lines.map(l=>`<div class="row"><span>${l.tag}</span><b class="${l.arr[0]<0?'bad':''}">${money(l.arr[0])}</b></div><div class="track"><i style="width:${Math.abs(l.arr[0]||0)/Math.max(1,...lines.map(d=>Math.abs(d.arr[0]||0)))*100}%;background:${l.arr[0]<0?'var(--red)':l.color}"></i></div>`).join('')}<p class="sub">${seq[0].label} ${v.y} · الفائض المسجل ${money(seq[0].c.f)}</p></div>`;
  return;
 }
 const W=Math.floor(target.getBoundingClientRect().width),H=Math.floor(target.getBoundingClientRect().height);
 const amounts=lines.flatMap(t=>t.arr).filter(a=>a!=null);
 if(!amounts.length){target.innerHTML='<p class="empty">لا توجد مبيعات مسجلة لهذه الفترة.</p>';return}
 const mn=Math.min(0,...amounts),mx=Math.max(0,...amounts);
 const rough=(mx-mn||5)/4,exp=10**Math.floor(Math.log10(rough)),step=[1,1.5,2,2.5,3,4,5,6,8,10].find(n=>n*exp>=rough)*exp;
 const lo=Math.floor(mn/step)*step,hi=Math.ceil(mx/step)*step||(mn===0?step*4:0);
 const left=47,right=19,base=H-36,top=14;
 const X=i=>left+(W-left-right)*i/(seq.length-1);
 const Y=n=>top+(hi-n)/(hi-lo)*(base-top);
 const short=n=>{const u=Math.abs(n);return u>=1000000?+(n/1e6).toFixed(2)+'م':u>=1000?+(n/1000).toFixed(1)+'ألف':num(n)};
 let grid='',defs='',areas='',paths='',dots='',axis='',hits='';
 for(let tick=lo;tick<=hi+step/100;tick+=step){
  grid+=`<line x1="${left}" y1="${Y(tick)}" x2="${W-right}" y2="${Y(tick)}" stroke="${tick===0?'#ccd8d1':'#dbe5de'}" stroke-dasharray="${tick===0?'0':'4 5'}"/><text x="${left-8}" y="${Y(tick)+4}" text-anchor="end" direction="ltr" class="axisnum">${short(tick)}</text>`;
 }
 lines.forEach(({arr,color},j)=>{
  defs+=`<linearGradient id="tone${j}" x1="0" y1="0" x2="0" y2="1"><stop stop-color="${color}" stop-opacity=".16"/><stop offset="1" stop-color="${color}" stop-opacity=".01"/></linearGradient>`;
  let d='',from=0;
  arr.forEach((n,i)=>{
   if(n==null)return;
   const x=X(i),y=Y(n);
   if(!d){d='M'+x+' '+y;from=x}
   else d+=' L'+x+' '+y;
   dots+=`<circle cx="${x}" cy="${y}" r="${W<480?3:4}" fill="white" stroke-width="2.2" stroke="${color}"/>`;
   if(arr[i+1]==null){
    areas+=`<path d="${d} L${x} ${Y(0)} L${from} ${Y(0)} Z" fill="url(#tone${j})"/>`;
    paths+=`<path d="${d}" fill="none" stroke="${color}" stroke-width="2.7" stroke-linecap="round" stroke-linejoin="round"/>`;
    d='';
   }
  });
 });
 const space=X(1)-X(0);
 seq.forEach((t,i)=>{
  if(space>=44||i%2===0&&i!==seq.length-2||i===seq.length-1)axis+=`<text x="${X(i)}" y="${H-10}" direction="rtl" text-anchor="middle">${t.label}</text>`;
  const alt=t.label+' '+lines.map(l=>l.tag+' '+amount(l.arr[i])).join('، ');
  hits+=`<rect class="hit" data-n="${i}" tabindex="0" aria-label="${alt}" fill="transparent" x="${X(i)-space/2}" y="0" width="${space}" height="${H}"/>`;
 });
 target.innerHTML=`<svg width="100%" height="100%" viewBox="0 0 ${W} ${H}" dir="ltr" aria-label="حركة الأشهر بالريال السعودي"><defs>${defs}</defs>${grid+areas+paths+dots+axis}<line id="guide" y1="5" y2="${base}" stroke="#6c9581" stroke-dasharray="3 4" opacity="0"/>${hits}</svg><div id="tip" hidden></div>`;
 const tip=$('#tip'),guide=$('#guide');
 function show(i){
  guide.setAttribute('x1',X(i));guide.setAttribute('x2',X(i));guide.setAttribute('opacity',1);
  tip.hidden=false;
  tip.innerHTML=`<strong>${seq[i].label} ${v.y}</strong>`+lines.map(l=>`<div class="row"><span>${l.tag}</span>${val(l.arr[i])}</div>`).join('')+(flow?`<div class="row"><span>الفائض</span>${val(seq[i].c.f)}</div>`:'');
  tip.style.left=Math.max(0,Math.min(W-tip.offsetWidth,X(i)>W/2?X(i)-tip.offsetWidth-10:X(i)+10))+'px';
 }
 const hide=()=>{tip.hidden=true;guide.setAttribute('opacity',0)};
 all('.hit').forEach(h=>{h.onfocus=h.onpointerenter=h.onclick=()=>show(+h.dataset.n);h.onblur=hide});
 target.onpointerleave=e=>{if(e.pointerType==='mouse')hide()};
}
function annual(v){
 const key=state.history,history=v.years.filter(y=>y!==2026||v.b<11).reverse().map(y=>({y,...sum(v.g,y,v.a,v.b)}));
 const peak=Math.max(1,...history.map(t=>Math.abs(t[key]||0)));
 return `<section class="panel annual"><div class="row chart-head"><div><h2>المقارنة عبر السنوات</h2><p class="sub">${place(state.scope)} · ${rangeLabel(v.a,v.b)} من كل سنة مسجلة</p></div>${segments('history',[['s','المبيعات'],['e','المصروفات'],['f','الفائض']])}</div>
 <div class="hrows">${history.map(t=>`<div class="hrow ${t.y===v.y?'sel':''}"><bdi dir="ltr">${t.y}</bdi><div class="track"><i style="width:${Math.abs(t[key]||0)/peak*100}%;background:${t[key]<0?'var(--red)':key==='e'?'#c49859':t.y===v.y?'var(--green)':'#92bfa5'}"></i></div><strong class="${t[key]<0?'bad':''}">${money(t[key])}</strong><small>${t.ids.length===1?'موقع':t.ids.length===2?'موقعان':t.ids.length+' مواقع'}</small></div>`).join('')}</div>
 <div class="sub">${new Set(history.map(t=>t.ids.length)).size>1?'يتغير عدد المواقع المتاحة حسب السنة. ':''}${v.b===11?'يستبعد عام 2026 لعدم توفر ديسمبر. ':''}${key==='f'?'تمثل الأشرطة الحمراء مقدار العجز.':''}</div></section>`;
}
function cols(row){
 return `<td>${val(row.s)}${row.blank&&row.s!=null?' *':''}</td><td>${val(row.e)}</td><td class="strong ${row.f<0?'bad':'good'}">${val(row.f)}</td><td>${percent(row.r)}</td>`;
}
const headers='<th>المبيعات</th><th>المصروفات</th><th>الفائض</th><th>الهامش</th>';
function siteTable(v){
 const {p,c,y}=v,k=state.sort,detail=v.rows.length===1;
 const sorted=[...v.rows].sort((a,b)=>(b.c[k]??-Infinity)-(a.c[k]??-Infinity));
 const rows=sorted.map(t=>`<tr><th>${detail?site(t.i):`<button data-unit="${t.i}">${site(t.i)} ↙</button>`}</th>${cols(t.c)}<td>${val(t.p.s)}</td><td>${delta(change(t.c.s,t.p.s))}</td></tr>`).join('');
 const foot=`<tr><th>المجموع</th>${cols(c)}<td>${val(p.s)}</td><td>${delta(change(c.s,p.s))}</td></tr>`;
 return `<section class="panel"><div class="row chart-head"><div><h2>${detail?site(v.rows[0].i):'مقارنة المواقع'}</h2><p class="sub">المبالغ بالريال السعودي · ${detail?v.title:'اختر اسم الموقع للتفاصيل'}</p></div>
 ${detail?'<button class="action" data-unit="all">كل المواقع '+ic('arr')+'</button>':segments('sort',[['s','حسب المبيعات'],['f','حسب الفائض']])}</div>
 <div class="scroll"><table class="report"><thead><tr><th>الموقع</th>${headers}<th>مبيعات ${y-1}</th><th>نمو المبيعات</th></tr></thead><tbody>${rows}</tbody>${detail?'':'<tfoot>'+foot+'</tfoot>'}</table></div>${c.blank?'<p class="sub">* المبيعات المسجلة فقط. تشير الشرطة إلى بيانات غير متاحة.</p>':''}</section>`;
}
function bridge(v){
 const {c,p,matched,y,a,b}=v;
 if(!p.ids.length||c.s==null)return '';
 const d=c.f-p.f;
 const same=sum(matched,y,a,b);
 const keys=[['الفائض السابق',p.f],['أثر تغير المبيعات',c.s-p.s],['أثر تغير المصروفات',p.e-c.e],['الفائض الحالي',c.f]];
 const moves=v.rows.map(t=>({i:t.i,n:t.c.f-(t.p.f||0),added:t.p.f==null})).sort((a,b)=>b.n-a.n);
 const peak=Math.max(...moves.map(z=>Math.abs(z.n)),1);
 return `<section class="panel"><h2>ما الذي غير الفائض؟</h2><p class="sub">الفرق عن ${y-1} يساوي ${money(d)}. انخفاض المصروفات يزيد الفائض.</p><div class="bridge">${keys.map(([t,n],i)=>`<div><small>${t}</small><strong class="${n<0?'bad':''}">${money(n)}</strong></div>`).join('')}</div>
 ${moves.length>1?`<h3>مساهمة كل موقع في تغير الفائض</h3><div class="hrows">${moves.map(t=>`<div class="move"><span>${nice(t.i)}${t.added?' *':''}</span><div class="axisbar"><i style="width:${Math.abs(t.n)/peak*50}%" class="${t.n<0?'loss':''}"></i></div><strong class="${t.n<0?'bad':'good'}">${money(t.n)}</strong></div>`).join('')}</div>`:''}
 ${matched.length<c.ids.length?`<p class="sub">* دخل الموقع سجلات الفترة الحالية، ويظهر كامل فائضه أو عجزه كأثر إضافي. للمواقع المشتركة فقط، بلغت المبيعات ${money(same.s)} ${delta(change(same.s,p.s))} والفائض ${money(same.f)} ${delta(change(same.f,p.f))}.</p>`:''}</section>`;
}
function monthly(v){
 const rows=v.ms.map(t=>`<tr><th>${t.label}</th>${cols(t.c)}<td>${val(t.p.f)}</td><td>${val(diff(t.c.f,t.p.f))}</td></tr>`).join('');
 return `<section class="panel"><h2>التفاصيل الشهرية</h2><p class="sub">${place(state.scope)} · ${v.title} · المبالغ بالريال السعودي</p><div class="scroll"><table class="report"><thead><tr><th>الشهر</th>${headers}<th>فائض ${v.y-1}</th><th>فرق الفائض</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><th>المجموع</th>${cols(v.c)}<td>${val(v.p.f)}</td><td>${val(diff(v.c.f,v.p.f))}</td></tr></tfoot></table></div>${v.c.blank?'<p class="sub">* مجموع المبيعات المتاحة. حسب الفائض على أساس المصروفات المسجلة حتى عند غياب المبيعات.</p>':''}</section>`;
}
})();
