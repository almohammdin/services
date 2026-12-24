'use strict';
(()=>{
const $=s=>document.querySelector(s), all=s=>Array.from(document.querySelectorAll(s));
const ic=id=>`<svg class="i" aria-hidden="true"><use href="#${id}"/></svg>`;
const pin=$('#pass'), message=$('#message'), go=$('#go');
const month='يناير فبراير مارس أبريل مايو يونيو يوليو أغسطس سبتمبر أكتوبر نوفمبر ديسمبر'.split(' ');
const tabs=['الأداء المالي','أداء المواقع','أرقام من السوق','تحليل سوات','الملخص التنفيذي','أولويات العمل','جرد النباتات','الهيكل والعمالة','الملاحظات'];
const routeTab=()=>({notes:8,team:7,inventory:6})[new URLSearchParams(location.search).get('section')]||4;
const marketRoute=()=>/\/market\/(index\.html)?$/.test(location.pathname);
const rootURL=new URL('.',document.currentScript.src);
function switchPage(id){
 const path=id===2?'market/':'./';
 const to=new URL(path,rootURL);
 to.search=location.search;to.searchParams.delete('section');if(id>=6)to.searchParams.set('section',({6:'inventory',7:'team',8:'notes'})[id]);
 to.hash=location.hash;
 if(location.pathname!==to.pathname)history.pushState({section:id},'',to);
 else history.replaceState({section:id},'',to);
 state.tab=id;render(true);
}
window.addEventListener('popstate',e=>{
 const i=e.state?.section;
 state.tab=marketRoute()?2:[0,1,3,4,5,6,7,8].includes(i)?i:routeTab();
 if(isOpen)render(true);
});
const state={tab:marketRoute()?2:routeTab(),scope:'all',yr:2026,range:'auto',chart:'flow',rank:'s'};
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
 clearNotes();resetDetails();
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
  const response=await fetch(new URL('report.json?v=4',rootURL).href,{cache:'no-store',referrerPolicy:'no-referrer'});
  if(!response.ok)throw Error('fetch');
  const v=await response.json();
  const master=await crypto.subtle.importKey('raw',new TextEncoder().encode(fragment()+'.'+pin.value),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:raw(v.salt),iterations:v.rounds,hash:'SHA-256'},master,{name:'AES-GCM',length:256},false,['decrypt']);
  const decoded=await crypto.subtle.decrypt({name:'AES-GCM',iv:raw(v.iv)},key,raw(v.content));
  const parsed=JSON.parse(new TextDecoder().decode(decoded));
  if(!parsed.workbooks||parsed.version!==4)throw Error('data version');
  const expanded=await new Response(new Blob([raw(parsed.workbooks)]).stream().pipeThrough(new DecompressionStream('gzip'))).json();
  delete parsed.workbooks;Object.assign(parsed,expanded);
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
const money=n=>n==null?'—':'<span class="cash4">'+val(n)+' <span class="sar" aria-label="ريال سعودي">⃁</span></span>';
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
function view(z=state){
 const y=z.yr,g=group(z.scope);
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
 const warnings=[];
 if(v.c.blank)warnings.push(data.missing);
 if(v.c.ids.length>v.matched.length&&v.matched.length)warnings.push(`تغير نطاق المقارنة من ${v.matched.length} إلى ${v.c.ids.length} مواقع.`);
 if(v.y===2021)warnings.push('تتوفر سجلات المزرعة الرئيسية فقط.');
 if((v.y===2023||(v.y===2022&&v.b>=1))&&v.c.ids.some(i=>[1,2].includes(i)))warnings.push(data.split);
 const info=(v.c.ids.length>1?'المجموع قبل استبعاد التوريد الداخلي. ':'')+'الفائض أولي قبل تسويات المخزون والإهلاك.';
 return note(info+(warnings.length?' '+warnings.join(' '):'')+jump('finance','مطابقة البيانات المالية'));
}
function headline(v){
 const {c,p}=v;
 if(c.s==null)return 'المبيعات غير مسجلة لهذه الفترة.';
 if(c.blank&&c.ids.length===1)return 'مبيعات الفترة غير مكتملة.';
 if(p.f==null||p.s==null)return 'لا تتوفر فترة سابقة للمقارنة.';
 const df=c.f-p.f,de=p.e-c.e,ds=c.s-p.s;
 if(!df)return 'استقر الفائض المسجل مقارنة بالفترة السابقة.';
 if(df>0&&de>0&&ds>=0)return `انخفاض المصروفات يفسر ${percent(de/df*100,1)} من تحسن الفائض.`;
 const driver=Math.abs(ds)>Math.abs(de)?(ds>0?'ارتفاع المبيعات':'انخفاض المبيعات'):(de>0?'انخفاض المصروفات':'ارتفاع المصروفات');
 return `${driver} هو العامل الأكبر في ${df>0?'تحسن':'تراجع'} النتيجة بمقدار ${money(Math.abs(df))}.`;
}
function periodStory(v){
 const active=v.ms.filter(m=>m.c.s>0).sort((l,r)=>r.c.s-l.c.s);
 const top=active[0],best=top&&v.a!==v.b?`<p>أعلى مبيعات في ${top.label} بقيمة ${money(top.c.s)}.</p>`:'';
 return `<section class="insight">${ic('leaf')}<div><h3>${headline(v)}</h3>${best}</div></section>`;
}
function latest(){
 return view({tab:4,scope:'all',yr:2026,range:'auto'});
}
function summaryPage(){
 const v=latest(),s=data.swot;
 const groups=['farm','shop'].map((key,i)=>{
  const now=sum(group(key),v.y,v.a,v.b),prev=sum(group(key),v.y-1,v.a,v.b);
  const ratio=now.s/v.c.s*100;
  return `<article class="panel sum-unit">
    <div class="row"><h2>${i?'منافذ البيع':'المزارع'}</h2><button data-summary="${key}" class="action">التفاصيل ${ic('arr')}</button></div>
    <div class="unit-metrics"><div><small>المبيعات</small><strong>${money(now.s)}</strong>${delta(change(now.s,prev.s))}</div>
    <div><small>الفائض المسجل</small><strong>${money(now.f)}</strong>${delta(change(now.f,prev.f))}</div>
    <div><small>هامش الفائض</small><strong>${percent(now.r)}</strong>${delta(diff(now.r,prev.r),false,'')} <small>نقطة</small></div></div>
    <div class="row unit-share"><span>حصة المبيعات</span>${percent(ratio,1)}</div><div class="track"><i style="width:${ratio}%"></i></div></article>`;
 }).join('');
 return `<div class="hero-summary">
 <div><span>مزارع بالتقرير المالي</span><strong>${group('farm').length}</strong></div>
 <div><span>منافذ البيع</span><strong>${group('shop').length}</strong></div>
 <div><span>إجمالي المخزون الحالي</span><strong class="not-set">غير محدد</strong></div></div>
 ${stats(v)}
 <section class="insight sum-insight">${ic('leaf')}<div><h3>${headline(v)}</h3><p>زادت المبيعات ${money(v.c.s-v.p.s)} وانخفضت المصروفات ${money(v.p.e-v.c.e)}.</p></div><button class="action" data-summary="all">التحليل المالي ${ic('arr')}</button></section>
 <div class="sum-pair">${groups}</div>
 ${checkpoint()}
 ${context(v)}`;
}
function reading(v){
 const {c,p,rows,ms,y,a,b}=v;
 const same=c.ids.length===p.ids.length;
 const details=[];
 if(v.rows.length>1&&c.s>0){
  const lead=[...rows].sort((x,z)=>(z.c.s||0)-(x.c.s||0))[0];
  const old=lead.p.s!=null&&p.s>0?' مقابل '+percent(100*lead.p.s/p.s,1)+' في '+(v.y-1):'';
  details.push(`بلغت حصة ${site(lead.i)} من المبيعات ${percent(100*lead.c.s/c.s,1)}${old}.`);
  const comparable=rows.filter(t=>t.p.s!=null&&t.c.s!=null);
  const loss=comparable.sort((a,b)=>(a.c.s-a.p.s)-(b.c.s-b.p.s))[0];
  if(loss&&loss.c.s<loss.p.s)details.push(`أكبر تراجع في المبيعات كان في ${site(loss.i)} بمقدار ${money(loss.p.s-loss.c.s)}.`);
  if(!same&&v.matched.length){
   const match=sum(v.matched,y,a,b),base=sum(v.matched,y-1,a,b);
   details.push(`للمواقع المشتركة بين السنتين، بلغت المبيعات ${money(match.s)} ${delta(change(match.s,base.s))} والفائض ${money(match.f)} ${delta(change(match.f,base.f))}.`);
  }
 }
 if(ms.length>1){
  const neg=ms.filter(m=>m.c.f<0);
  if(neg.length)details.push(`بلغ مجموع العجز ${money(-neg.reduce((s,m)=>s+m.c.f,0))} (${neg.map(m=>m.label).join('، ')}).`);
  const highest=[...ms].sort((a,b)=>b.c.f-a.c.f)[0];
  if(highest.c.f>0&&c.f>=highest.c.f&&highest.c.f/c.f>=0.45)details.push(`سجل ${highest.label} فائضا قدره ${money(highest.c.f)} من إجمالي ${money(c.f)} للفترة.`);
 }
 if(c.f!=null&&p.f!=null)details.push(`الفائض في ${v.y-1} للفترة نفسها ${money(p.f)}، وفرق الفائض ${money(c.f-p.f)}.`);
 if(!details.length)return '';
 return `<details class="panel fold"><summary>قراءة النتائج · ${place(state.scope)}</summary><ul>${details.map(t=>`<li>${t}</li>`).join('')}</ul></details>`;
}


const levelNames=['تحديد الأولوية','مرتفعة','متوسطة','منخفضة'];
const noteId='alnaseem.swot.v1';
const enc=new TextEncoder(),b64=a=>btoa(String.fromCharCode(...new Uint8Array(a)));
const noteParams=iv=>({name:'AES-GCM',iv,additionalData:enc.encode(noteId)});
let noteKey=null,notes=[],levels={},noteStatus='',noteVersion=null,editDraft=null,writing=false;
function clearNotes(){
 notes=['','','',''];levels={};noteKey=null;noteVersion=null;editDraft=null;noteStatus='';writing=false;
}
async function readNotes(master){
 clearNotes();
 try{
  noteVersion=localStorage.getItem(noteId);
  const record=noteVersion?JSON.parse(noteVersion):null;
  const salt=record?raw(record.salt):crypto.getRandomValues(new Uint8Array(24));
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',iterations:950000,salt},master,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
  if(record){
   const plain=await crypto.subtle.decrypt(noteParams(raw(record.iv)),key,raw(record.data));
   const saved=JSON.parse(new TextDecoder().decode(plain));
   const rows=Array.isArray(saved)?saved:saved.notes;
   if(!Array.isArray(rows)||rows.length!==4||!rows.every(t=>typeof t==='string'&&t.length<=1600))throw Error();
   notes=rows;
   for(const [id,value] of Object.entries(saved.levels||{})){
    if(/^(1-[0-5]|3-[0-3])$/.test(id)&&[1,2,3].includes(value))levels[id]=value;
   }
  }
  noteKey={key,salt};
 }catch{noteStatus='تعذر فتح بيانات هذا المتصفح. يمكنك نسخ الخلاصة.'}
}
function safe(s){return String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')}
async function storeSettings(rows,chosen){
 if(!noteKey||!isOpen||writing)return false;
 const ref=noteKey;
 writing=true;
 const ctrls=all('[data-priority],#saveNote');ctrls.forEach(c=>c.disabled=true);
 try{
  const iv=crypto.getRandomValues(new Uint8Array(12));
  const payload=await crypto.subtle.encrypt(noteParams(iv),ref.key,enc.encode(JSON.stringify({notes:rows,levels:chosen})));
  if(ref!==noteKey||!isOpen)return false;
  if(localStorage.getItem(noteId)!==noteVersion){noteStatus='تغيرت البيانات في نافذة أخرى. انسخ ملاحظاتك ثم أعد فتح اللوحة.';return false}
  const value=JSON.stringify({iv:b64(iv),salt:b64(ref.salt),data:b64(payload)});
  localStorage.setItem(noteId,value);noteVersion=value;notes=rows;levels=chosen;noteStatus='';
  return true;
 }catch{noteStatus='تعذر الحفظ في هذا المتصفح.';return false}
 finally{if(ref===noteKey){writing=false;ctrls.forEach(c=>c.disabled=false)}}
}
async function saveNotes(){
 const rows=all('.sw-input').map(t=>t.value.trim());
 if(rows.length!==4)return;
 const done=await storeSettings(rows,levels);
 if(!isOpen)return;
 if(done){
  if(!editDraft||editDraft.every((value,i)=>value.trim()===rows[i]))editDraft=null;
  all('.sw-extra').forEach((el,i)=>{el.hidden=!notes[i];el.textContent=notes[i]});
 }
 if($('#swStatus'))$('#swStatus').textContent=done?'حفظت على هذا الجهاز.':noteStatus;
}
function priorityList(){
 return Object.entries(levels).map(([id,rank])=>{
  const [i,j]=id.split('-').map(Number),g=data.swot.groups[i];
  return {id,rank,name:g.points[j][0],group:g.name};
 }).sort((a,b)=>a.rank-b.rank||a.id.localeCompare(b.id));
}
function swText(){
 return ['مشاتل النسيم | تحليل سوات',...data.swot.groups.map((g,i)=>
  g.name+'\n'+g.points.map(([t],j)=>{
   const n=levels[i+'-'+j];return '• '+t+(n?' (أولوية '+levelNames[n]+')':'');
  }).join('\n')+((editDraft||notes)[i]?'\n'+(editDraft||notes)[i]:'')
 )].join('\n\n');
}
async function copySwot(){
 const value=swText(),status=$('#copyState'),fallback=$('#copyBox');
 try{await navigator.clipboard.writeText(value);status.textContent='نسخت الخلاصة.';fallback.hidden=true}
 catch{status.textContent='حدد النص وانسخه.';fallback.hidden=false;fallback.value=value;fallback.focus();fallback.select()}
}
function prioritySelect(id,name){
 const n=levels[id]||0;
 return `<select data-priority="${id}" aria-label="أولوية ${name}" class="level lv-${n}" ${!noteKey?'disabled':''}>
 ${levelNames.map((t,r)=>`<option value="${r}" ${r===n?'selected':''}>${t}</option>`).join('')}</select>`;
}
function swot(){
 const grid=data.swot.groups.map((g,i)=>`<article class="panel sw-cell sw-${i}">
 <div class="sw-head"><span aria-hidden="true">${'SWOT'[i]}</span><h2>${g.name}</h2><small>${g.points.length} نقاط</small></div>
 ${g.points.map(([name,detail],j)=>`<div class="sw-line"><details class="sw-point"><summary>${name}${ic('down')}</summary><p>${detail}</p></details>${i%2?prioritySelect(i+'-'+j,name):''}</div>`).join('')}
 <div class="sw-extra" ${notes[i]?'':'hidden'}>${safe(notes[i])}</div></article>`).join('');
 return `<section class="swot">
 <div class="row sw-tools"><p role="status" id="levelStatus">${noteStatus||'تحفظ الأولويات والملاحظات في هذا المتصفح فقط.'}</p><div><button class="sw-btn" id="foldSw">عرض التفاصيل</button><button class="sw-btn" id="editSw">إضافة ملاحظة</button><button class="sw-btn sw-copy" id="copySw">نسخ الخلاصة</button></div></div>
 <div class="sw-response"><p role="status" id="copyState"></p><textarea readonly id="copyBox" aria-label="الخلاصة" hidden></textarea></div>
 <div class="sw-grid">${grid}</div>
 <details class="panel sw-notes" id="swNotes" ${editDraft?'open':''}><summary>ملاحظات الفريق</summary>
 <div class="sw-grid">${data.swot.groups.map((g,i)=>`<label>${g.name}<textarea class="sw-input" maxlength="1600" rows="3" placeholder="أضف ملاحظتك">${safe((editDraft||notes)[i])}</textarea></label>`).join('')}</div>
 <div class="sw-foot"><button class="sw-btn sw-copy" id="saveNote" ${noteKey?'':'disabled'}>حفظ على جهازي</button><span id="swStatus" role="status">${noteStatus}</span></div>
 </details></section>`;
}
function swEvents(){
 const rows=all('.sw-point');
 const update=()=>{if($('#foldSw'))$('#foldSw').textContent=rows.every(d=>d.open)?'طي التفاصيل':'عرض التفاصيل'};
 rows.forEach(d=>d.ontoggle=update);
 $('#foldSw').onclick=()=>{const want=!rows.every(d=>d.open);rows.forEach(d=>d.open=want);update()};
 $('#copySw').onclick=copySwot;
 $('#editSw').onclick=()=>{const area=$('#swNotes');area.open=true;area.scrollIntoView({block:'start'});$('.sw-input').focus({preventScroll:true})};
 $('#saveNote').onclick=saveNotes;
 all('.sw-input').forEach(field=>field.oninput=()=>{
  editDraft=all('.sw-input').map(f=>f.value);$('#swStatus').textContent=noteKey?'لم تحفظ التغييرات.':noteStatus;
  $('#copyBox').hidden=true;$('#copyState').textContent='';
 });
 all('[data-priority]').forEach(el=>el.onchange=async()=>{
  const id=el.dataset.priority,next={...levels};
  if(+el.value)next[id]=+el.value;else delete next[id];
  const ok=await storeSettings(notes,next);
  if(!isOpen)return;
  el.value=String(levels[id]||0);el.className='level lv-'+el.value;
  if($('#levelStatus'))$('#levelStatus').textContent=ok?'حفظت الأولوية في هذا المتصفح.':noteStatus;
  if($('#copyBox')){$('#copyBox').hidden=true;$('#copyState').textContent=''}
 });
}
function workList(){
 const selected=priorityList();
 return `<section class="panel jobs"><h2>إجراءات مقترحة</h2>
 ${data.swot.questions.map(([t,who,action,metric,question],i)=>`<details class="job"><summary><span class="step">0${i+1}</span><strong>${t}</strong><span class="who">${who}</span>${ic('down')}</summary><div><h3>${question}</h3><p>${action}</p><p><b>مؤشر المتابعة</b> ${metric}</p></div></details>`).join('')}</section>
 <section class="panel jobs"><div class="row"><h2>أولويات الضعف والتهديدات</h2><button class="action" data-tab="3">${selected.length?'تعديل':'تحديد الأولويات'} ${ic('arr')}</button></div>
 ${selected.length?selected.map(t=>`<div class="job-rank"><span class="level lv-${t.rank}">${levelNames[t.rank]}</span><strong>${t.name}</strong><small>${t.group}</small></div>`).join(''):'<p class="sub">لم تحدد أولويات في تحليل سوات بعد.</p>'}</section>`;
}


function yearChart(v){
 const skipped=[];
 const series=[...v.years].sort((a,b)=>a-b).flatMap(y=>{
  // Compare the same months. A month with recorded costs still counts as reported.
  for(let m=v.a;m<=v.b;m++){
   const d=sum(v.g,y,m,m);
   if(d.s==null&&d.e==null){skipped.push(y);return []}
  }
  return [{y,...sum(v.g,y,v.a,v.b)}];
 });
 const high=Math.max(1,...series.flatMap(d=>[d.s,d.e]));
 const variable=new Set(series.map(d=>d.ids.length)).size>1;
 const bar=(n,k,tag,partial)=>`<div class="f3-pair ${k}"><i aria-hidden="true"><b style="width:${n==null?0:n*100/high}%"></b></i><strong aria-label="${tag} ${n==null?'غير مسجل':amount(n)+' ريال'}">${money(n)}${partial&&n!=null?' *':''}</strong></div>`;
 const rows=series.map(d=>`<div class="f3-year ${d.y===v.y?'f3-picked':''}">
 <div>${bi(d.y)}${variable?`<small>${d.ids.length===1?'موقع':d.ids.length===2?'موقعان':d.ids.length+' مواقع'}</small>`:''}</div>
 ${bar(d.s,'f3-sale','المبيعات',d.blank)}${bar(d.e,'f3-cost','المصروفات',false)}
 </div>`).join('');
 const detail=[];
 if(skipped.length)detail.push('تستبعد '+skipped.join(' و')+' لعدم اكتمال الفترة.');
 if(series.some(d=>d.blank))detail.push('* المبيعات المتاحة فقط.');
 return `<section class="panel f3 f3-years"><div class="row chart-head"><div><h2>المبيعات والمصروفات عبر السنوات</h2><p class="sub">${place(state.scope)} · ${rangeLabel(v.a,v.b)} من كل سنة</p></div>
 <div class="f3-key"><span><i></i>المبيعات</span><span><i></i>المصروفات</span></div></div>
 <div class="f3-rows">${rows}</div>${detail.length?`<p class="sub">${detail.join(' ')}</p>`:''}</section>`;
}
function ranking(v){
 if(v.rows.length<2)return '';
 const k=state.rank==='f'?'f':'s',tag=k==='s'?'المبيعات':'الفائض';
 const ordered=[...v.rows].sort((a,b)=>(b.c[k]??-Infinity)-(a.c[k]??-Infinity));
 const numbers=ordered.map(row=>row.c[k]).filter(n=>n!=null);
 const high=Math.max(0,...numbers),low=Math.min(0,...numbers),span=high-low||1;
 const origin=-100*low/span;
 let rankNo=0;
 const rows=ordered.map(({i,c},j)=>{
  const n=c[k];
  if(n!=null&&(!j||n!==ordered[j-1].c[k]))rankNo=j+1;
  const width=n==null?0:Math.abs(n)*100/span;
  const start=n<0?origin-width:origin;
  return `<button class="f3-rankrow ${n<0?'f3-deficit':''}" data-unit="${i}" aria-label="${site(i)}، ${tag} ${n==null?'غير مسجل':amount(n)+' ريال'}">
  <span class="f3-no">${n==null?'—':rankNo}</span><span class="f3-site">${site(i)}</span>
  <span class="f3-ruler" aria-hidden="true"><i style="left:${Math.max(0,start)}%;width:${width}%"></i></span>
  <strong>${n==null?'غير مسجل':money(n)}${c.blank&&n!=null?' *':''}</strong></button>`;
 }).join('');
 const noteMissing=ordered.some(t=>t.c.blank&&t.c[k]!=null)?'<p class="sub">* الفائض يشمل مصروفات أشهر لم تسجل مبيعاتها.</p>':'';
 return `<section class="panel f3 f3-ranking">
 <div class="row chart-head"><div><h2>ترتيب المواقع حسب ${tag}</h2><p class="sub">${place(state.scope)} · ${v.title}</p></div>${segments('rank',[['s','المبيعات'],['f','الفائض']])}</div>
 <div class="f3-rows ${low<0?'f3-mixed':''}" style="--f3-zero:${origin}%">${rows}</div>${noteMissing}</section>`;
}
function heatMap(v){
 const years=[...v.years].sort((a,b)=>a-b);
 const range=rangeLabel(v.a,v.b);
 const values=years.flatMap((y,r)=>month.map((name,m)=>{
  const t=sum(v.g,y,m,m);
  return {y,m,r,s:t.s,part:t.s!=null&&t.blank>0,inRange:v.y===y&&m>=v.a&&m<=v.b};
 }));
 const peak=Math.max(1,...values.map(d=>d.s));
 const initial=values.filter(d=>d.inRange).sort((a,b)=>(b.s??-1)-(a.s??-1))[0];
 const pos=(x,y)=>`style="--f3-x:${x};--f3-y:${y}"`;
 const months=month.map((t,i)=>`<span ${pos(i+2,1)}>${t}</span>`).join('');
 const labels=years.map((y,i)=>`<span class="f3-yr ${y===v.y?'f3-picked':''}" ${pos(1,i+2)}>${bi(y)}</span>`).join('');
 const cells=values.map(d=>{
  const level=d.s==null?'empty':d.s===0?'zero':Math.ceil(d.s*5/peak);
  const txt=d.s==null?'—':d.s>0&&d.s<1000?'&lt;1':num(d.s/1000);
  const caption=month[d.m]+' '+d.y;
  const result=d.s==null?'غير مسجل':amount(d.s)+' ريال'+(d.part?' حسب المتاح':'');
  return `<button type="button" class="f3-cell f3-tone-${level}${d.inRange?' f3-period':''}" ${pos(d.m+2,d.r+2)}
  data-year="${d.y}" data-month="${d.m}" aria-label="${caption}، ${result}" aria-pressed="${d===initial}" tabindex="${d===initial?0:-1}" title="${caption} · ${result}">${bi(txt)}${d.part?'<sup>*</sup>':''}</button>`;
 }).join('');
 const notes=['بالآلاف، مقربة لأقرب ألف ريال.','الشرطة تعني غياب البيانات.'];
 if(values.some(d=>d.part))notes.push('* مبيعات جزئية.');
 return `<section class="panel f3 f3-heat"><div class="row chart-head"><div><h2>موسمية المبيعات</h2><p class="sub">${place(state.scope)} · الفترة المميزة ${range} ${v.y}</p></div>
 <div class="f3-scale" aria-hidden="true">أقل${[1,2,3,4,5].map(n=>`<i class="f3-tone-${n}"></i>`).join('')}أعلى</div></div>
 <div class="f3-matrix" style="--f3-years:${years.length}">${months+labels+cells}</div>
 <div class="f3-heatfoot"><small>${notes.join(' ')}</small><output aria-live="polite">${heatValue(v,initial.y,initial.m)}</output></div></section>`;
}
function heatValue(v,y,m){
 const point=sum(v.g,y,m,m);
 return `<span>${month[m]} ${y}</span><strong>${point.s==null?'غير مسجل':money(point.s)+(point.blank?' *':'')}</strong>`;
}
function bindHeat(v){
 const panel=$('.f3-heat');
 if(!panel)return;
 const buttons=Array.from(panel.querySelectorAll('.f3-cell'));
 const show=el=>{
  for(const b of buttons){b.setAttribute('aria-pressed',String(b===el));b.tabIndex=b===el?0:-1}
  panel.querySelector('output').innerHTML=heatValue(v,Number(el.dataset.year),Number(el.dataset.month));
 };
 for(const el of buttons){
  el.onclick=el.onfocus=()=>show(el);
  el.onkeydown=e=>{
   if(!['ArrowDown','ArrowUp','ArrowLeft','ArrowRight'].includes(e.key))return;
   e.preventDefault();
   const vertical=buttons[0].offsetTop!==buttons[1].offsetTop;
   const horizontal=e.key==='ArrowLeft'||e.key==='ArrowRight';
   const moveMonth=vertical!==horizontal;
   const step=e.key==='ArrowLeft'||e.key==='ArrowDown'?1:-1;
   const m=Number(el.dataset.month)+(moveMonth?step:0);
   const y=Number(el.dataset.year)+(moveMonth?0:step);
   buttons.find(b=>Number(b.dataset.year)===y&&Number(b.dataset.month)===m)?.focus({preventScroll:true});
  };
 }
}

// Build a fixed-layout meeting handout locally, without printing navigation, the address or personal notes.
function pdfFile(images,width,height){
 const parts=[],offsets=[0];let length=0;
 const put=value=>{const bytes=typeof value==='string'?enc.encode(value):value;parts.push(bytes);length+=bytes.length};
 const obj=(n,value)=>{offsets[n]=length;put(n+' 0 obj\n');put(value)};
 const end=()=>put('\nendobj\n');
 put('%PDF-1.4\n%âãÏÓ\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');end();
 obj(2,'<< /Type /Pages /Count '+images.length+' /Kids ['+images.map((_,i)=>(3+3*i)+' 0 R').join(' ')+'] >>');end();
 images.forEach((im,i)=>{
  const n=3+3*i, op='q\n595.28 0 0 841.89 0 0 cm\n/Im Do\nQ\n';
  obj(n,`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595.28 841.89] /Resources << /XObject << /Im ${n+1} 0 R >> >> /Contents ${n+2} 0 R >>`);end();
  obj(n+1,`<< /Type /XObject /Subtype /Image /Width ${width} /Height ${height} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${im.length} >>\nstream\n`);
  put(im);put('\nendstream');end();
  obj(n+2,'<< /Length '+op.length+' >>\nstream\n'+op+'endstream');end();
 });
 const cross=length;
 put('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 offsets.slice(1).forEach(k=>put(String(k).padStart(10,'0')+' 00000 n \n'));
 put('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+cross+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'});
}
function meetingPdf(logo,makeCanvas=()=>document.createElement('canvas')){
 const v=latest(), sw=data.swot, green='#075039', ink='#16382b', mint='#e9f4ed', gold='#ae874c', gray='#577167', red='#a33532', images=[];
 const canvas=makeCanvas();canvas.width=1240;canvas.height=1754;
 const ctx=canvas.getContext('2d',{alpha:false});
 const box=(x,y,w,h,c)=>{ctx.fillStyle=c;ctx.fillRect(x,y,w,h)};
 function write(value,x,y,sz,color=ink,max=1070,bold=false,ltr=false,align='right'){
  ctx.fillStyle=color;
  ctx.font=(bold?'700 ':'400 ')+sz+'px '+(ltr?'Arial, "DejaVu Sans", sans-serif':'Hatta, "Noto Sans Arabic", Tahoma, sans-serif');
  ctx.direction=ltr?'ltr':'rtl';ctx.textAlign=align;ctx.textBaseline='middle';
  ctx.fillText(String(value),x,y,max);
 }
 const digits=(s,x,y,size,c,max)=>write(s,x,y,size,c,max,true,true);
 function begin(page,title,caption){
  box(0,0,1240,1754,'#fff');box(0,0,1240,15,green);box(0,0,280,15,gold);
  if(logo)ctx.drawImage(logo,1075,53,92,94);
  write('مشاتل النسيم',logo?1050:1165,99,34,green,600,true);
  write('تقرير الاجتماع',75,99,26,gray,400,false,false,'left');
  box(75,177,1090,2,'#d6e4db');
  write(title,1165,248,50,green,1070,true);
  write(caption,1165,325,28,gray);
  box(75,1625,1090,2,'#d6e4db');
  write('مشاتل بساتين النسيم الزراعية   ·   للاستخدام الداخلي',1165,1680,23,gray);
  write('0'+page+' / 04',75,1680,23,green,170,true,true,'left');
 }
 function finish(){images.push(raw(canvas.toDataURL('image/jpeg',.94).split(',')[1]))}
 begin(1,'الملخص التنفيذي',v.title+' مقارنة بالفترة نفسها من '+(v.y-1)+'   ·   المبالغ بالريال السعودي');
 box(75,385,1090,100,green);
 write('مزارع بالتقرير   '+group('farm').length,1125,434,32,'#fff',240,true);
 write('منافذ البيع   '+group('shop').length,870,434,29,'#fff',250,true);
 write('رصيد المخزون غير محدد',565,434,27,'#fff',455,true);
 [['s','المبيعات'],['e','المصروفات'],['f','الفائض المسجل'],['r','هامش الفائض']].forEach(([key,label],i)=>{
  const x=903-i*276,r=key==='r',diffVal=r?diff(v.c.r,v.p.r):change(v.c[key],v.p[key]);
  box(x,507,262,196,i===0?mint:'#f3f6f3');
  write(label,x+239,548,25,gray,225,true);
  digits(r?num(v.c.r,2)+'%':amount(v.c[key]),x+239,610,38,green,220);
  const changeText=(diffVal>0?'+':'')+num(diffVal,2)+(r?'':'%');
  digits(changeText,x+239,662,26,(key==='e'?diffVal>0:diffVal<0)?red:green,165);
  if(r)write('نقطة',x+125,662,21,gray,70);
 });
 write('أداء المواقع حسب المبيعات',1165,777,31,green,438,true);
 const driver=(v.p.e-v.c.e)/(v.c.f-v.p.f)*100;
 write('انخفاض المصروفات يفسر '+num(driver,1)+'% من تحسن الفائض.',76,777,25,gray,609,false,false,'left');
 const xpos=[1138,845,604,377,189];
 box(75,834,1090,77,green);
 ['الموقع','المبيعات','المصروفات','الفائض','الهامش'].forEach((t,i)=>write(t,xpos[i],872,24,'#fff',200,true));
 [...v.rows].sort((a,b)=>b.c.s-a.c.s).forEach(({i,c},j)=>{
  const y=911+j*75;
  if(j%2===0)box(75,y,1090,75,'#f2f6f3');
  write(site(i),xpos[0],y+37,25,ink,278,true);
  [amount(c.s),amount(c.e),amount(c.f),c.r==null?'—':num(c.r,2)+'%'].forEach((t,k)=>digits(t,xpos[k+1],y+37,25,k>=2&&c.f<0?red:ink,[196,200,168,106][k]));
 });
 box(1158,1482,7,104,gold);
 write('الفائض أولي قبل تسويات المخزون والإهلاك واستبعاد التوريد الداخلي.',1131,1507,25,gray,1040);
 if(v.c.blank)write(data.missing,1131,1560,24,gray,1040);
 finish();
 begin(2,'تحليل سوات',priorityList().length?'تظهر الأولوية المختارة بجوار كل بند صنفه الفريق.':'العوامل الداخلية والفرص والتهديدات المحتملة');
 sw.groups.forEach((g,i)=>{
  const x=i%2?75:635,y=i<2?390:1073,h=i<2?647:510;
  const accent=[green,'#a1522c','#126d73','#923c35'][i];
  box(x,y,530,h,'#f6f8f5');box(x,y,530,9,accent);
  write(g.name,x+501,y+65,34,accent,350,true);
  digits('SWOT'[i],x+65,y+65,33,accent,44);
  g.points.forEach(([t],j)=>{
   const py=y+155+j*85,level=levels[i+'-'+j];
   box(x+25,py-44,480,2,'#dfe6df');
   write(t,x+500,py,25,ink,level?354:470,true);
   if(level){
    box(x+20,py-24,108,48,['',red,'#a2530c',green][level]);
    write(levelNames[level],x+74,py,21,'#fff',94,true,false,'center');
   }
  });
 });
 finish();
 begin(3,'أولويات العمل','إجراءات مقترحة للاعتماد في الاجتماع');
 sw.questions.forEach(([name,owner,action,measure],i)=>{
  const y=390+305*i;
  box(75,y,1090,270,'#f3f7f3');box(1155,y,10,270,i%2?gold:green);
  box(1050,y+29,68,68,green);
  digits('0'+(i+1),1104,y+63,29,'#fff',43);
  write(name,1020,y+63,31,green,540,true);
  write(owner,115,y+63,24,gray,370,true,false,'left');
  write(action,1118,y+143,26,ink,1000);
  box(115,y+184,1003,2,'#dae7dc');
  write('مؤشر المتابعة',1118,y+224,23,green,174,true);
  write(measure,915,y+224,24,ink,796);
 });
 finish();
 const t=data.people.totals,w=data.people.workers;
 begin(4,'الجرد والعمالة','خلاصة المراجعة حسب نطاق كل مستند');
 const groups=[
  ['جرد النباتات',data.stock.issues[0].detail.split(' في جميع')[0],num(data.stock.sheets[0].count)+' بندا بلا عدد صريح. لا يمكن تحديد الرصيد أو قيمته من هذه الورقة.'],
  ['الهيكل المقترح والتقرير المالي',data.financeIssues[0].title,data.financeIssues[0].action],
  ['الهيكل والرواتب',num(t.count)+' سجلا في التقرير، منها '+num(t.named)+' سجلا باسم و'+num(t.paid)+' براتب مدخل.',num(t.payroll)+' ريال شهريا في الخانات الرقمية. تنقص رواتب '+num(t.missing)+' سجلات تحمل أسماء.'],
  ['ملف بيانات العمال',num(w.count)+' سجلا في كشف الإقامات المحدث بتاريخ '+dayName(w.date)+'، دون جمع النسخ المتكررة.',num(w.pastPassports)+' تواريخ جوازات مضت حسب السجل حتى '+dayName(w.asof)+'. يلزم التحقق من التحديث.']
 ];
 groups.forEach(([h,a,b],i)=>{
  const y=390+i*290;
  box(75,y,1090,258,'#f3f7f3');box(1155,y,10,258,i%2?gold:green);
  write(h,1118,y+55,30,green,1000,true);write(a,1118,y+127,26,ink,986);write(b,1118,y+196,25,gray,986);
 });
 write('تفاصيل الفروق ومراجع الخلايا متاحة في صفحة الملاحظات داخل اللوحة.',1150,1570,25,green,1060);
 finish();
 canvas.width=canvas.height=1;
 return pdfFile(images,1240,1754);
}
async function exportMeeting(){
 const button=$('#getPdf'),status=$('#actionStatus');
 button.disabled=true;status.textContent='جار إعداد التقرير…';
 try{
  const logo=$('#app .brand img');
  if(document.fonts)await document.fonts.ready;
  if(logo?.decode)await logo.decode().catch(()=>{});
  if(!isOpen||!button.isConnected)return;
  const file=meetingPdf(logo?.naturalWidth?logo:null);
  const url=URL.createObjectURL(file),a=document.createElement('a');
  a.href=url;a.download='تقرير-اجتماع-مشاتل-النسيم.pdf';
  document.body.append(a);a.click();a.remove();
  setTimeout(()=>URL.revokeObjectURL(url),60000);
  status.textContent='يشمل التقرير الملخص وسوات وأولويات العمل وخلاصة الجرد والعمالة دون الملاحظات الخاصة.';
 }catch{status.textContent='تعذر تصدير التقرير. أعد المحاولة في متصفح محدث.'}
 finally{button.disabled=false}
}

// Tables, filters, and workbook references. All workbook content comes from the protected payload.
let focusSheet=0,personView='roster',reviewGroup='all',siteIndex='all',sheetQuery='',sheetKind='all',stockSite='all',reviewQuery='',workerQuery='',payState='all';
function resetDetails(){
 focusSheet=0;personView='roster';reviewGroup=siteIndex=sheetKind=stockSite=payState='all';sheetQuery=reviewQuery=workerQuery='';
}
const showText=x=>x==null||x===''?'<span class="soft">غير مدخل</span>':typeof x==='number'?bi(x.toLocaleString('en-US',{maximumFractionDigits:10})):'<bdi>'+safe(x)+'</bdi>';
const dayName=iso=>{const [y,m,d]=iso.split('-');return Number(d)+' '+month[Number(m)-1]+' '+y};
const ref=x=>'<bdi class="xref" dir="ltr">'+safe(x)+'</bdi>';
const plain=x=>String(x??'').replace(/[\u064B-\u065Fـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').toLowerCase().trim();
const selectOptions=(items,pick)=>items.map(([k,t])=>'<option value="'+safe(k)+'" '+(String(k)===String(pick)?'selected':'')+'>'+safe(t)+'</option>').join('');
const dSelect=(id,title,items,pick)=>'<label class="dselect"><span>'+title+'</span><select id="'+id+'" aria-label="'+title+'">'+selectOptions(items,pick)+'</select></label>';
const dSearch=(id,title,value)=>'<label class="dselect grow"><span>'+title+'</span><input type="search" id="'+id+'" autocomplete="off" placeholder="'+title+'" value="'+safe(value)+'"></label>';
const jump=(group,label='مراجعة الملاحظات')=>'<button class="action dlink" data-audit="'+group+'">'+label+' '+ic('arr')+'</button>';
const dChip=(title,c='')=>'<span class="dchip '+c+'">'+title+'</span>';
const dStat=(k,v,t='',accent='')=>'<div class="ds '+accent+'"><span>'+k+'</span><strong>'+v+'</strong><small>'+t+'</small></div>';
const dTable=(heads,rows,extra='')=>'<div class="dx"><table class="dt '+extra+'"><thead><tr>'+heads.map(h=>'<th scope="col">'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map((c,i)=>i===0?'<th scope="row">'+c+'</th>':'<td data-label="'+safe(heads[i])+'">'+c+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
const dFrom=(name,where)=>'<div class="dfrom">'+ic('doc')+'<span>'+safe(name)+' · '+where+'</span></div>';
const dBlank='<div class="dblank">لا توجد سجلات تطابق البحث.</div>';
function gridPage(rows,heads,area,page=0,format,per=12){
 const root=$('#'+area);if(!root)return;
 const last=Math.max(0,Math.ceil(rows.length/per)-1);
 page=Math.max(0,Math.min(page,last));const start=page*per;
 root.innerHTML=rows.length?dTable(heads,rows.slice(start,start+per).map(format))+'<div class="pager"><span>'+bi(num(start+1)+' – '+num(Math.min(rows.length,start+per)))+' من '+val(rows.length)+'</span>'+(last?'<button '+(page===0?'disabled':'')+' data-shift="-1">السابق</button><button '+(page===last?'disabled':'')+' data-shift="1">التالي</button>':'')+'</div>':dBlank;
 root.querySelectorAll('[data-shift]').forEach(el=>el.onclick=()=>{gridPage(rows,heads,area,page+Number(el.dataset.shift),format,per);root.scrollIntoView({block:'start'})});
}
function dBars(items){
 const hi=Math.max(...items.map(i=>i[1]),1);
 return '<div class="d-bars">'+items.map(([label,n,tone=''])=>'<div><span>'+safe(label)+'</span><div class="d-bar"><i class="'+tone+'" style="width:'+100*n/hi+'%"></i></div><strong>'+val(n)+'</strong></div>').join('')+'</div>';
}
function checkpoint(){
 const p=data.people.totals,s=data.stock.sheets[0],w=data.people.workers;
 return '<section class="panel ops-summary"><div class="row"><h2>التشغيل والجرد</h2>'+jump('all','صفحة الملاحظات')+'</div><div class="ops-cards">'+
 [[6,'جرد النباتات',val(s.count)+' بندا',safe(s.update)+' · الكمية غير محددة','leaf'],[7,'الهيكل والرواتب',val(p.named)+' سجلا باسم',val(p.paid)+' براتب مدخل · '+val(p.missing)+' بلا راتب','team'],[7,'سجل الإقامات',val(w.count)+' سجلا','تحديث '+bi(safe(w.date))+' · ملف مستقل','doc']].map(([id,k,v,t,ico],i)=>'<button class="ops-card" data-go="'+id+'" data-mode="'+(i===2?'papers':'roster')+'"><span>'+ic(ico)+k+ic('arr')+'</span><strong>'+v+'</strong><small>'+t+'</small></button>').join('')+'</div></section>';
}
function stockPage(){
 const w=data.stock.sheets[focusSheet],names=data.stock.sheets.map((s,i)=>[i,s.name]);
 const kinds=[['exact','عدد صريح',w.exactCount,''],['plus','كمية بعلامة +',w.plusCount,'sand'],['infinite','رمز ∞',w.infiniteCount,'ochre'],['missing','خانة عدد فارغة',w.missingCount,'gray']].filter(x=>x[2]);
 const sites=[...new Set(w.rows.map(r=>r.site).filter(Boolean))];
 const banner=focusSheet===0?data.stock.issues[0].detail:focusSheet===1?data.stock.issues[1].detail:focusSheet===2||focusSheet===3?data.stock.issues[4].detail:w.hiddenCount?'تحتوي الورقة على صفوف مخفية. يشمل الجمع هنا جميع الصفوف المسماة، بما فيها المخفية.':'تعرض كل ورقة مستقلة عن بقية الفترات والنسخ.';
 return '<section class="panel dhead"><div>'+dSelect('sheetFile','ورقة الجرد',names,focusSheet)+'</div><div><h2>'+safe(w.title.replace(/\n/g,' · '))+'</h2><p>'+safe(w.update)+' · '+ref(w.updateCell)+'</p></div>'+jump('stock')+'</section>'+
 '<div class="dstats">'+dStat('بنود مسماة',val(w.count),ref(w.nameRange))+dStat('مسميات مختلفة',val(w.species),'بحسب الاسم الوارد')+
 dStat('مجموع الأعداد الصريحة',w.qtySum==null?'غير متاح':val(w.qtySum),w.exactCount?val(w.exactCount)+' من '+val(w.count)+' بندا':'لا توجد أعداد صريحة','highlight')+
 dStat('بنود لها سعر',val(w.priceCount),w.priceCount?'من '+val(w.minPrice)+' إلى '+val(w.maxPrice):'لا تتوفر أسعار')+'</div>'+
 '<div class="ddual"><section class="panel"><h2>توزيع بنود الكمية</h2><div class="stacked">'+kinds.map(([,name,n,t])=>'<i class="'+t+'" style="width:'+100*n/w.count+'%"></i>').join('')+'</div><div class="keyqty">'+kinds.map(([,name,n,t])=>'<span><i class="'+t+'"></i>'+name+' <b>'+val(n)+'</b></span>').join('')+'</div><p class="sub">'+(w.reportedQty!=null?'ناتج خلية الإجمالي '+ref(w.reportedCell)+' يساوي '+val(w.reportedQty)+' · الصفوف المخفية من البنود '+val(w.hiddenCount):'عمود العدد '+ref(w.qtyRange)+' · '+(w.priceRange?'عمود السعر '+ref(w.priceRange):'لا يوجد عمود للسعر'))+'</p></section>'+
 '<section class="panel dcall"><h2>'+ic('info')+' حدود القراءة</h2><p>'+safe(banner)+'</p><small>لا تجمع النسخ، ولا تدخل الكميات غير المحددة في المجموع. السعر كما ورد دون افتراض العملة أو تقييم المخزون.</small></section></div>'+
 '<section class="panel"><div class="row"><h2>تفاصيل الجرد</h2><button id="resetSheet" class="action">مسح التصفية</button></div><div class="dcontrols">'+dSearch('sheetSearch','بحث بالاسم أو التسلسل أو المقاس أو الخلية',sheetQuery)+
 (sites.length?dSelect('stockSite','الموقع',[['all','جميع المواقع'],...sites.map(t=>[t,t])],stockSite):'')+dSelect('sheetKind','حالة البند',[['all','جميع البنود'],...kinds.map(k=>k.slice(0,2)),...(w.priceRange?[['noPrice','بلا سعر']]:[]),...(w.hiddenCount?[['hidden','مخفي في الأصل']]:[])],sheetKind)+'</div>'+
 '<div id="stockResult" class="dresults" aria-live="polite"></div><div class="dgrid" id="stockGrid"></div>'+dFrom(data.sources[4],safe(w.name)+' · '+ref(w.range))+'</section>'+
 '<details class="panel fold"><summary>فهرس أوراق الجرد ('+num(names.length)+')</summary><p class="sub">يظهر كل إصدار مستقلا. تشمل الأعداد الصريحة الصفوف المخفية. اسم الورقة من الملف.</p>'+
 dTable(['الورقة','آخر تحديث أو تعديل','بنود','أعداد صريحة','مجموعها','مخفية'],data.stock.sheets.map((s,i)=>['<button class="action" data-sheet="'+i+'">'+safe(s.name)+'</button>',safe(s.update),val(s.count),val(s.exactCount),s.qtySum==null?'غير متاح':val(s.qtySum),val(s.hiddenCount)]))+'</details>';
}
function stockGrid(){
 const w=data.stock.sheets[focusSheet],q=plain(sheetQuery), rows=w.rows.filter(r=>(!q||plain([r.name,r.serial,r.qtyCell,r.priceCell,r.pot,r.size,r.height,r.site,r.notes,r.breakdown?.flat().join(' ')].join(' ')).includes(q))&&(sheetKind==='all'||r.kind===sheetKind||(sheetKind==='noPrice'&&r.price==null)||(sheetKind==='hidden'&&r.hidden))&&(stockSite==='all'||stockSite===r.site));
 const exact=rows.filter(r=>r.kind==='exact');
 $('#stockResult').innerHTML='النتائج '+val(rows.length)+' من '+val(w.count)+' بندا'+(rows.length?' · مجموع الأعداد الصريحة '+(exact.length?val(exact.reduce((a,b)=>a+b.qty,0))+' في '+val(exact.length)+' بندا':'غير متاح'):'');
 const hasSite=w.rows.some(r=>r.site),hasNote=w.rows.some(r=>r.notes),hasSize=w.rows.some(r=>r.size!=null||r.breakdown?.length),hasHeight=w.rows.some(r=>r.height!=null),hasPot=w.rows.some(r=>r.pot!=null);
 const cols=[['اسم البند',r=>showText(r.name)+(r.serial!=null?' <small class="serial">#'+safe(r.serial)+'</small>':'')+(r.hidden?' '+dChip('مخفي','neutral'):'')],...(hasSite?[['الموقع',r=>showText(r.site)+(r.siteNo!=null?' · '+showText(r.siteNo):'')+(r.bed!=null?' · حوض '+showText(r.bed):'')]]:[]),...(hasPot?[['المركن',r=>showText(r.pot)]]:[]),...(hasHeight?[['الطول',r=>showText(r.height)]]:[]),...(hasSize?[['السمك أو المقاس',r=>r.breakdown?.length?'<details class="breakdown"><summary>تفصيل المقاسات</summary>'+r.breakdown.map(([a,b,c])=>'<p>'+showText(a)+' · العدد '+showText(b)+' '+ref(c)+'</p>').join('')+'</details>':showText(r.size)]]:[]),
 ['العدد',r=>(r.kind==='infinite'?dChip('∞ غير محدد','warn'):r.kind==='plus'?dChip(bi(safe(r.qty)),'warn'):showText(r.qty))+' '+ref(r.qtyCell)],
 ...(w.priceRange?[['السعر',r=>showText(r.price)+' '+(r.priceCell?ref(r.priceCell):'')]]:[]),...(hasNote?[['ملاحظات',r=>r.notes?showText(r.notes):'—']]:[])];
 gridPage(rows,cols.map(c=>c[0]),'stockGrid',0,r=>cols.map(c=>c[1](r)));
}
function bindStock(){
 stockGrid();
 $('#sheetFile').onchange=e=>{focusSheet=Number(e.target.value);resetStock();render(true)};
 $('#resetSheet').onclick=()=>{resetStock();render()};
 $('#sheetSearch').oninput=e=>{sheetQuery=e.target.value;stockGrid()};
 $('#sheetKind').onchange=e=>{sheetKind=e.target.value;stockGrid()};
 if($('#stockSite'))$('#stockSite').onchange=e=>{stockSite=e.target.value;stockGrid()};
}
function resetStock(){sheetQuery='';sheetKind=stockSite='all'}
function teamPage(){
 const modes=[['roster','العمالة والرواتب'],['org','الهيكل المقترح'],['papers','بيانات العمال']];
 return '<div class="row dtools"><div class="seg">'+modes.map(([key,name])=>'<button data-mode="'+key+'" class="'+(personView===key?'active':'')+'" aria-pressed="'+(personView===key)+'">'+name+'</button>').join('')+'</div>'+jump(personView==='papers'?'papers':'pay')+'</div>'+
 (personView==='org'?orgView():personView==='papers'?papersView():payView());
}
function orgView(){
 const p=data.people,o=p.org;
 return '<section class="panel"><div class="row"><h2>توزيع الإدارات والمزارع</h2>'+dChip(safe(o.status),'warn')+'</div><div class="org-plot"><div class="org-top">'+ic('team')+safe(o.root)+'</div><div class="org-tree">'+o.units.map(u=>'<section><h3>'+safe(u.name)+'</h3><div>'+u.children.map(t=>'<p>'+ic('leaf')+showText(t)+'</p>').join('')+'</div></section>').join('')+'</div></div>'+dFrom(p.files.org,safe(o.source))+'</section>'+
 '<section class="panel dcall"><h2>نطاق المزارع في التقارير</h2><p>'+safe(data.financeIssues[0].detail)+'</p>'+jump('finance','مطابقة الهيكل بالمالية')+'</section>';
}
function payView(){
 const p=data.people,t=p.totals;
 const sites=p.sites,paid=sites.filter(s=>s.paid>0);
 return '<div class="dstats">'+dStat('سجلات باسم',val(t.named),val(t.active)+' على رأس العمل · '+val(t.leave)+' إجازة')+
 dStat('رواتب مدخلة',val(t.paid),val(t.missing)+' سجلات باسم بلا راتب')+dStat('مجموع الرواتب الشهرية',money(t.payroll),'المبالغ المدخلة فقط','highlight')+
 dStat('متوسط الرواتب المدخلة',money(t.avg),'متوسط الملف '+money(t.reportedAvg))+'</div>'+
 '<div class="ddual"><section class="panel"><h2>الرواتب حسب الموقع</h2><p class="sub">المبالغ الشهرية المسجلة بالريال</p>'+dBars(paid.slice().sort((a,b)=>b.payroll-a.payroll).map(s=>[s.site,s.payroll,s.type==='فرع'?'sand':'']))+'</section>'+
 '<section class="panel"><h2>كيف نقرأ الأعداد؟</h2><div class="steps-hr">'+[[t.summary,'ملخص العمالة',num(t.farms)+' في المزارع و'+num(t.admin)+' في الإدارة'],[t.count,'تقرير الرواتب','يضيف '+num(t.branches)+' سجلات للفرعين'],[t.named,'سجلات تحمل اسما','استبعدنا من عد الأسماء خانة «لا يوجد»'],[t.paid,'رواتب رقمية','يحسب متوسطها على الخانات الرقمية فقط']].map(([n,h,d])=>'<div><b>'+val(n)+'</b><span><strong>'+h+'</strong><small>'+d+'</small></span></div>').join('')+'</div><p class="sub">لا يثبت الكشف صرف الرواتب أو شهر التحميل. لم تضف هذه المبالغ إلى المصروفات المالية.</p></section></div>'+
 '<section class="panel"><h2>توزيع العاملين والرواتب</h2><p class="sub">اختر الموقع لاستعراض صفوفه. الأعداد تخص السجلات ولا تثبت عدد الأشخاص الفريدين.</p>'+
 dTable(['الموقع','عدد التقرير','باسم','برواتب','باسم بلا راتب','الرواتب المدخلة','متوسط الرواتب المدخلة','المرجع'],sites.map((s,i)=>['<button class="action" data-hr-index="'+i+'">'+safe(s.site)+'</button>',val(s.count),val(s.named),val(s.paid),s.missing?dChip(val(s.missing),'warn'):val(s.missing),s.paid?money(s.payroll):'لا توجد مدخلات',s.avg!=null?money(s.avg):'غير متاح',ref(s.source.split('·')[1].split('|')[0].trim())]))+
 dFrom(p.files.org,safe(t.source))+'</section>'+
 '<section class="panel" id="hrRows"><div class="row"><h2>تفاصيل السجلات</h2><button id="clearHr" class="action">مسح التصفية</button></div><div class="dcontrols">'+
 dSelect('siteIndex','الموقع',[['all','جميع المواقع'],...sites.map((s,i)=>[i,s.site])],siteIndex)+dSelect('payState','حالة السجل',[['all','جميع السجلات'],['noname','لا يحمل اسما'],['nopay','باسم بلا راتب'],['paid','براتب مدخل'],['leave','إجازة']],payState)+
 dSearch('roleSearch','بحث بالاسم أو المسمى أو الخلية',workerQuery)+'</div><div class="dresults" id="hrResult"></div><div class="dgrid" id="hrGrid"></div><p class="sub">مرجع الصف يحدد ورقة الإدخال والخلايا. يظهر الاسم الأول والأخير فقط أو الاسم المفرد كما ورد. لا تعرض الأرقام الملحقة بالأسماء.</p></section>';
}
function hrGrid(){
 const rows=data.people.sites.flatMap((s,i)=>(siteIndex==='all'||Number(siteIndex)===i)?s.rows.map(r=>({...r,site:s.site})):[]).filter(r=>(payState==='all'||(payState==='noname'&&!r.named)||(payState==='nopay'&&r.named&&r.pay==null)||(payState==='paid'&&r.pay!=null)||(payState==='leave'&&r.status==='إجازة'))&&plain([r.display,r.role,r.source,'F'+r.row].join(' ')).includes(plain(workerQuery)));
 const pay=rows.filter(r=>r.pay!=null);
 $('#hrResult').innerHTML='عدد النتائج '+val(rows.length)+' · مجموع المدخل '+(pay.length?money(pay.reduce((a,r)=>a+r.pay,0)):'غير متاح');
 gridPage(rows,['الاسم الأول والأخير','الموقع','المسمى','الراتب الشهري','الحالة في الملف','ورقة وخلايا المصدر'],'hrGrid',0,r=>[r.named?showText(r.display):dChip('«لا يوجد»','warn'),safe(r.site),showText(r.role),r.pay==null?dChip('غير مدخل','warn')+' '+ref('F'+r.row):money(r.pay),showText(r.status),safe(r.source)]);
}
function bindTeam(){
 if(personView==='papers'){
  const w=data.people.workers;
  function fill(){
   const k=$('#passState').value,q=plain($('#passSearch').value);
   const sel=w.rows.filter(r=>(!q||plain([r.display,r.role,r.site,r.source].join(' ')).includes(q))&&(k==='all'||(k==='unlisted'&&!r.insurance)||(k==='insured'&&r.insurance)));
   gridPage(sel,['الاسم الأول والأخير','موقع العمل','الوظيفة','انتهاء التأمين','الحالة في الملف','مرجع الخلايا'],'passGrid',0,r=>[showText(r.display),showText(r.site),showText(r.role),showText(r.insurance),showText(r.status),safe(r.source)]);
  }
  fill();$('#passState').onchange=fill;$('#passSearch').oninput=fill;return;
 }
 if(personView!=='roster')return;
 hrGrid();$('#siteIndex').onchange=e=>{siteIndex=e.target.value;hrGrid()};$('#payState').onchange=e=>{payState=e.target.value;hrGrid()};$('#roleSearch').oninput=e=>{workerQuery=e.target.value;hrGrid()};
 function resetHR(idx){siteIndex=idx;workerQuery='';payState='all';$('#siteIndex').value=idx;$('#roleSearch').value='';$('#payState').value='all';hrGrid()}
 $('#clearHr').onclick=()=>resetHR('all');
 all('[data-hr-index]').forEach(el=>el.onclick=()=>{resetHR(el.dataset.hrIndex);$('#hrRows').scrollIntoView({block:'start'})});
}
function papersView(){
 const p=data.people,w=p.workers,v=p.visas;
 return '<div class="dstats">'+dStat('سجلات الإقامات',val(w.count),'تحديث '+bi(safe(w.date)))+
 dStat('الحالة «تم التجديد»',val(w.renewed),'بحسب خانة الحالة')+dStat('تواريخ جوازات مضت',val(w.pastPassports),'حتى '+bi(w.asof),'caution')+
 dStat('تواريخ التأمين المدخلة',val(w.insuranceCount),'من أصل '+val(w.count)+' سجلا')+'</div>'+
 note('تعرض الصفحة أحدث كشف إقامات بحسب تاريخ التحديث في '+ref('P3')+'، وليس الرقم بين القوسين في اسم الورقة. لا تجمع السجلات مع صفوف الهيكل. تعكس التواريخ ما ورد في الملف وقت المراجعة.')+
 '<div class="ddual"><section class="panel"><h2>المواقع كما وردت</h2>'+dBars(w.sites.map(s=>[s.label,s.count]))+dFrom(w.sheet,'P')+'</section><section class="panel"><h2>المهن في سجل الإقامات</h2>'+dBars(w.roles.map(s=>[s.label,s.count,'sand']))+dFrom(w.sheet,'O')+'</section></div>'+
 '<section class="panel"><h2>انتهاء الإقامات حسب الشهر</h2><p class="sub">الأشهر التي وردت لها تواريخ ميلادية في عمود M</p><div class="expiry">'+w.expiryByMonth.map(b=>'<div><b>'+val(b.count)+'</b><i style="height:'+Math.round(b.count*86/Math.max(...w.expiryByMonth.map(a=>a.count)))+'px"></i><span>'+month[Number(b.label.slice(-2))-1]+' '+b.label.slice(0,4)+'</span></div>').join('')+'</div></section>'+
 '<section class="panel"><h2>سجلات العاملين</h2><p class="sub">يظهر الاسم الأول والأخير فقط. حجبت بيانات الهوية والجواز والتواصل.</p><div class="dcontrols">'+dSearch('passSearch','بحث بالاسم أو الموقع أو الوظيفة أو الخلية','')+dSelect('passState','نطاق المراجعة',[['all','كل السجلات'],['insured','تاريخ تأمين مدخل'],['unlisted','تاريخ التأمين فارغ']],'all')+'</div><div class="dgrid" id="passGrid"></div>'+dFrom(p.files.workers,safe(w.source))+'</section>'+
 '<details class="panel fold"><summary>التأشيرات المؤرشفة</summary><p class="sub">عرض للحقول الرقمية في نسخة '+safe(v.sheet)+' فقط. العملة غير مذكورة. المتبقي محسوب من نصوص الدفع في النسخة، ولا يثبت الاستحقاق الحالي.</p>'+
 '<div class="dstats">'+dStat('قيم رقمية',val(v.count))+dStat('مجموع القيمة',val(v.amount))+dStat('دفعات مسجلة',val(v.paid))+dStat('المتبقي في السجل',val(v.balance))+'</div>'+
 dTable(['الاسم الأول والأخير','المرجع','التسليم','القيمة','نص الدفع','المدفوع','المتبقي'],v.rows.map(r=>[showText(r.display),ref(r.source),showText(r.date),val(r.amount),safe(r.status),val(r.paid),val(r.balance)]))+dFrom(p.files.workers,safe(v.source))+'</details>'+
 '<details class="panel fold"><summary>فهرس أوراق بيانات العمال ('+num(w.sheets.length)+')</summary>'+
 dTable(['الورقة','نوع البيانات','تاريخ التحديث','سجلات','باسم','الخلايا'],w.sheets.map(s=>[safe(s.sheet),safe(s.type),showText(s.date),val(s.count),val(s.named),safe(s.source.split('·').at(-1))]))+'</details>';
}
const auditLabels={all:'الكل',stock:'جرد النباتات',pay:'الهيكل والرواتب',papers:'بيانات العمال',finance:'المالية والمطابقة'};
function auditList(){
 const arr=[...data.stock.issues.map(n=>({...n,group:'stock'})),...data.people.notes.map(n=>({...n,group:n.section==='الهيكل والرواتب'?'pay':'papers'})),...data.financeIssues.map(n=>({...n,group:'finance'}))];
 return arr.sort((a,b)=>({high:0,check:1,info:2}[a.level]-{high:0,check:1,info:2}[b.level])).map((n,i)=>({...n,code:String(i+1).padStart(2,'0')}));
}
function reviewPage(){
 const a=auditList();
 return '<section class="panel audit-head"><div class="row"><div><h2>مطابقة المستندات</h2><p>اختر الملاحظة لعرض الدليل والخلايا وما يحتاج إلى تصحيح أو تأكيد. بقيت ملفات المصدر كما وردت.</p></div><button id="openAllNotes" class="action">عرض التفاصيل</button></div>'+
 '<div class="audit-tabs">'+Object.entries(auditLabels).map(([id,label])=>'<button data-cat="'+id+'" aria-pressed="'+(reviewGroup===id)+'">'+label+' '+val(a.filter(n=>id==='all'||n.group===id).length)+'</button>').join('')+'</div>'+
 '<div class="dcontrols">'+dSearch('reviewSearch','بحث بالرقم أو الخلية أو الموضوع',reviewQuery)+'<p class="sub" id="reviewResult" role="status"></p></div></section>'+
 '<section id="auditEntries"></section>'+
 '<details class="panel fold"><summary>الملفات المصدر وطريقة المطابقة</summary><div class="file-log">'+data.sources.map((f,i)=>'<div>'+ic('doc')+'<span><strong>'+['مالية المزارع','مالية الفرعين','الهيكل والرواتب','بيانات العمال','جرد النباتات'][i]+'</strong><small>'+safe(f)+'</small></span></div>').join('')+'</div><p>طابقت المراجعة صفوف الأشهر مع مجاميع التقارير، وصفوف العاملين مع ملخص العمالة والرواتب، وفصلت أوراق الجرد بحسب الإصدار. الخانة الفارغة لا تثبت صفرا. الاختلاف بين النسخ أو نطاقين يحتاج إلى تفسير قبل التعديل.</p></details>';
}
const xlText=v=>safe(v).replace(/\b[A-Z]{1,3}\d+(?::[A-Z]{1,3}\d+)?\b/g,a=>ref(a));
function reviewRows(){
 const q=plain(reviewQuery),rs=auditList().filter(n=>(reviewGroup==='all'||n.group===reviewGroup)&&(!q||(/^#?\d{1,2}$/.test(q)?Number(q.replace('#',''))===Number(n.code):plain([n.code,n.title,n.detail,n.kind,n.source,n.action,n.section,auditLabels[n.group],n.compare?.rows.flat().join(' ')].join(' ')).includes(q))));
 $('#reviewResult').textContent='عدد الملاحظات المعروضة '+rs.length;
 $('#auditEntries').innerHTML=rs.length?rs.map((n,i)=>{
 const label=n.kind||{high:'يتطلب تأكيدا',check:'للمراجعة',info:'فرق نطاق'}[n.level],trigger=n.group==='stock'?'<button class="action" data-sheet="'+n.jump+'">عرض ورقة الجرد '+ic('arr')+'</button>':n.group==='finance'?'<button class="action" data-go="1">أداء المواقع '+ic('arr')+'</button>':'<button class="action" data-go="7" data-mode="'+(n.group==='papers'?'papers':'roster')+'">عرض السجل '+ic('arr')+'</button>';
 const origin=n.group==='stock'?data.sources[4]:n.group==='pay'?data.sources[2]:n.group==='papers'?data.sources[3]:'التقارير المالية والمطابقة';
 const table=n.compare?dTable(n.compare.heads,n.compare.rows.map(row=>row.map(showText))):'';
 return '<details class="case panel" '+(i===0?'open':'')+'><summary><span class="case-no">'+bi(n.code)+'</span><div><small>'+auditLabels[n.group]+'</small><h3>'+safe(n.title)+'</h3></div>'+dChip(safe(label),n.level==='high'?'warn':n.level==='check'?'neutral':'')+ic('down')+'</summary><div class="case-details"><p>'+xlText(n.detail)+'</p>'+table+'<div class="case-src">'+ic('doc')+'<span><b class="origin">'+safe(origin)+'</b>'+xlText(n.source)+'</span></div><div class="case-act"><div><b>الإجراء المقترح</b><p>'+xlText(n.action)+'</p></div>'+trigger+'</div></div></details>';
 }).join(''):dBlank;
 $('#openAllNotes').textContent='عرض التفاصيل';
}
function bindAudit(){
 reviewRows();
 $('#reviewSearch').oninput=e=>{reviewQuery=e.target.value;reviewRows()};
 all('[data-cat]').forEach(el=>el.onclick=()=>{reviewGroup=el.dataset.cat;reviewQuery='';$('#reviewSearch').value='';activate('[data-cat]',el);reviewRows()});
 $('#openAllNotes').onclick=e=>{const on=all('.case').some(s=>!s.open);all('.case').forEach(d=>d.open=on);e.target.textContent=on?'طي التفاصيل':'عرض التفاصيل'};
}
$('#app').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;const d=el.dataset;
 if(d.audit){reviewGroup=d.audit;reviewQuery='';switchPage(8)}
 else if(d.sheet!=null){focusSheet=Number(d.sheet);resetStock();switchPage(6)}
 else if(d.go!=null){if(d.mode)personView=d.mode;switchPage(Number(d.go))}
 else if(d.mode){personView=d.mode;render(true)}
 else if(d.tab==='8'&&reviewGroup!=='all'){reviewGroup='all';reviewQuery=''}
});

function activate(selector,el){
 all(selector).forEach(node=>{node.classList.toggle('active',node===el);node.setAttribute('aria-pressed',String(node===el))});
}
function tagCells(){
 all('table.report').forEach(table=>{
  const labels=Array.from(table.querySelectorAll('thead th')).map(el=>el.textContent);
  table.querySelectorAll('tbody tr,tfoot tr').forEach(tr=>Array.from(tr.cells).forEach((c,i)=>c.dataset.label=labels[i]));
 });
}
function render(reset=false){
 if(!isOpen)return;
 const idx=state.tab,filtered=idx<2,v=idx===4?latest():view();
 $('#tabs').innerHTML=[4,0,1,6,7,8,3,2,5].map(i=>`<button data-tab="${i}" class="${i===idx?'on':''}" ${i===idx?'aria-current="page"':''}>${ic(['bars','pin','globe','leaf','view','steps','sprout','team','audit'][i])}${tabs[i]}</button>`).join('');
 const period=`${v.title}${v.p.ids.length?' · مقابل الفترة نفسها من '+(v.y-1):''}`;
 const subtitle=filtered||idx===4?period:'';
 const title=tabs[idx];
 document.title=title+' | مشاتل النسيم';
 const print=`<button id="getPdf" class="pdf-button" title="تقرير الاجتماع" aria-label="تصدير تقرير الاجتماع بصيغة PDF">${ic('doc')} تصدير PDF</button>`;
 const top=`<div class="row pagehead${idx===4||idx===5?' with-pdf':''}"><div><h1>${title}</h1>${subtitle?`<p>${subtitle}</p>`:''}</div>${filtered?filters(v):idx===4||idx===5?print:''}</div>`;
 let html;
 if(idx===4)html=summaryPage();
 if(idx===0)html=stats(v)+periodStory(v)+charts(v)+context(v)+reading(v)+yearChart(v)+heatMap(v);
 if(idx===1)html=ranking(v)+siteTable(v)+context(v)+bridge(v)+monthly(v);
 if(idx===2)html=data.market;
 if(idx===3)html=swot();
 if(idx===5)html=workList();
 if(idx===6)html=stockPage();
 if(idx===7)html=teamPage();
 if(idx===8)html=reviewPage();
 $('#main').innerHTML=top+'<div id="actionStatus" class="sub" role="status"></div><div class="layout">'+html+'</div>';
 if(idx===0){draw(v);bindHeat(v)}
 if(idx===1)tagCells();
 if(idx===3)swEvents();
 if(idx===6)bindStock();
 if(idx===7)bindTeam();
 if(idx===8)bindAudit();
 if($('#getPdf'))$('#getPdf').onclick=exportMeeting;
 if(reset){window.scrollTo(0,0);$('#main').focus({preventScroll:true})}
}
$('#app').addEventListener('change',e=>{
 const key=e.target.dataset.key;
 if(!['scope','yr','range'].includes(key))return;
 const value=e.target.value;
 state[key]=key==='yr'?Number(value):value;
 if(key==='scope'&&!active(group(value),state.yr).length)state.yr=2026;
 render();$('select[data-key="'+key+'"]').focus({preventScroll:true});
});
$('#app').addEventListener('click',e=>{
 const el=e.target.closest('button');if(!el)return;
 const d=el.dataset;
 if(d.tab!=null){if(d.tab==='8'){reviewGroup='all';reviewQuery=''}switchPage(Number(d.tab))}
 else if(d.summary){
  state.scope=d.summary;state.range='auto';state.yr=2026;
  switchPage(d.summary==='all'?0:1);
 }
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
function cols(row){
 return `<td>${val(row.s)}${row.blank&&row.s!=null?' *':''}</td><td>${val(row.e)}</td><td class="strong ${row.f<0?'bad':'good'}">${val(row.f)}</td><td>${percent(row.r)}</td>`;
}
const headers='<th>المبيعات</th><th>المصروفات</th><th>الفائض</th><th>الهامش</th>';
function siteTable(v){
 const {p,c,y}=v,k=state.rank,detail=v.rows.length===1;
 const sorted=[...v.rows].sort((a,b)=>(b.c[k]??-Infinity)-(a.c[k]??-Infinity));
 const rows=sorted.map(t=>`<tr><th>${detail?site(t.i):`<button data-unit="${t.i}">${site(t.i)} ↙</button>`}</th>${cols(t.c)}<td>${val(t.p.s)}</td><td>${delta(change(t.c.s,t.p.s))}</td></tr>`).join('');
 const foot=`<tr><th>المجموع</th>${cols(c)}<td>${val(p.s)}</td><td>${delta(change(c.s,p.s))}</td></tr>`;
 return `<section class="panel"><div class="row chart-head"><div><h2>${detail?site(v.rows[0].i):'مقارنة المواقع'}</h2><p class="sub">${v.title} · بالريال السعودي</p></div>
 ${detail?'<button class="action" data-unit="all">كل المواقع '+ic('arr')+'</button>':''}</div>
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
 return `<section class="panel"><h2>ما الذي غير الفائض؟</h2><p class="sub">الفرق عن ${y-1} يساوي ${money(d)}.</p><div class="bridge">${keys.map(([t,n],i)=>`<div><small>${t}</small><strong class="${n<0?'bad':''}">${money(n)}</strong></div>`).join('')}</div>
 ${moves.length>1?`<h3>مساهمة كل موقع في تغير الفائض</h3><div class="hrows">${moves.map(t=>`<div class="move"><span>${nice(t.i)}${t.added?' *':''}</span><div class="axisbar"><i style="width:${Math.abs(t.n)/peak*50}%" class="${t.n<0?'loss':''}"></i></div><strong class="${t.n<0?'bad':'good'}">${money(t.n)}</strong></div>`).join('')}</div>`:''}
 ${matched.length<c.ids.length?`<p class="sub">* دخل الموقع سجلات الفترة الحالية، ويظهر كامل فائضه أو عجزه كأثر إضافي. للمواقع المشتركة فقط، بلغت المبيعات ${money(same.s)} ${delta(change(same.s,p.s))} والفائض ${money(same.f)} ${delta(change(same.f,p.f))}.</p>`:''}</section>`;
}
function monthly(v){
 const rows=v.ms.map(t=>`<tr><th>${t.label}</th>${cols(t.c)}<td>${val(t.p.f)}</td><td>${val(diff(t.c.f,t.p.f))}</td></tr>`).join('');
 return `<details class="panel fold"><summary>التفاصيل الشهرية</summary><p class="sub">${place(state.scope)} · ${v.title} · المبالغ بالريال السعودي</p><div class="scroll"><table class="report"><thead><tr><th>الشهر</th>${headers}<th>فائض ${v.y-1}</th><th>فرق الفائض</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><th>المجموع</th>${cols(v.c)}<td>${val(v.p.f)}</td><td>${val(diff(v.c.f,v.p.f))}</td></tr></tfoot></table></div>${v.c.blank?'<p class="sub">* مجموع المبيعات المتاحة. حسب الفائض على أساس المصروفات المسجلة حتى عند غياب المبيعات.</p>':''}</details>`;
}
})();
