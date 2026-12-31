// Shared, role-scoped shell. Only pinned section numbers are retained between visits.
(() => {
 'use strict';
 const icons={
  search:'<circle cx="10.5" cy="10.5" r="7"/><path d="m16 16 5 5"/>',
  follow:'<path d="M18 9a6 6 0 1 0-12 0c0 6-3 6-3 8h18c0-2-3-2-3-8M10 21h4"/>',
  focus:'<path d="M4 9V4h5m6 0h5v5m0 6v5h-5M9 20H4v-5"/>',
  help:'<path d="M8 19 3 22l1.2-5A8.5 8.5 0 0 1 3 12.5v-2A8.5 8.5 0 0 1 11.5 2h1A8.5 8.5 0 0 1 21 10.5v1A7.5 7.5 0 0 1 13.5 19Z"/><path d="M9.6 8.5A2.45 2.45 0 1 1 13.4 11c-1 .6-1.4 1-1.4 1.7M12 15.5h.01"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  star:'<path d="m12 2 3 6.4 7 1-5 5 1.2 7-6.2-3.3-6.2 3.3 1.2-7-5-5 7-1Z"/>',
  back:'<path d="m9 5-6 6 6 6M3 11h12a5 5 0 0 1 5 5v3"/>',
  sync:'<path d="M4 11a8 8 0 0 1 14-5l2 2m0-5v5h-5M20 13a8 8 0 0 1-14 5l-2-2m0 5v-5h5"/>',
  files:'<path d="M10 3h7l4 4v10H10zM17 3v5h4M6 7H3v14h13"/>',
  chart:'<path d="M4 3v17h17M9 15v-4m5 4V6m5 9V9"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>'
 };
 const svg=k=>'<svg aria-hidden="true" class="ws-icon" viewBox="0 0 24 24">'+icons[k]+'</svg>';
 const fold=t=>String(t??'').normalize('NFKC').toLowerCase().replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي')
  .replace(/[\u064b-\u065f\u200e\u200f\u2066-\u2069ـ]/g,'').replace(/[٠-٩۰-۹]/g,n=>String(n.charCodeAt(0)&15)).trim();
 const button=(k,title,text='')=>'<button class="ws-tool" type="button" data-ws="'+k+'" title="'+title+'" aria-label="'+title+'">'+svg(k)+text+'</button>';
 window.NaseemWorkspace=function({uid,tabs,admin,safe,view,go,items,docs,file,follow,refresh,help=()=>[]}){
  const $=s=>document.querySelector(s),account=$('#account'),main=$('#main'),mast=$('#app .mast'),logout=$('#logout');
  const life=new AbortController(),opts={signal:life.signal};
  const pages=Array.from($('#tabs').querySelectorAll('[data-tab]'),b=>Number(b.dataset.tab));
  if(admin&&pages.includes(14)&&!pages.includes(1))pages.splice(pages.indexOf(14)+1,0,1);
  // Keep a pinned priorities view and direct searches working after merging the menu.
  if(pages.includes(3)&&!pages.includes(5))pages.splice(pages.indexOf(3)+1,0,5);
  const key='alnaseem.pins.v1.'+uid;
  let pins=[];
  try{const saved=JSON.parse(localStorage.getItem(key));if(Array.isArray(saved))pins=pages.filter(i=>saved.includes(i)||admin&&i===6&&saved.includes(11))}catch{}
  const panel=document.createElement('dialog'),tools=document.createElement('div'),profile=document.createElement('details');
  tools.className='ws-tools';
  tools.innerHTML=button('search','البحث في النسيم (Ctrl + K)','<span>بحث</span>')+button('follow','مركز المتابعة')+button('focus','وضع التركيز');
  profile.className='ws-profile';
  profile.innerHTML='<summary aria-label="الحساب والإعدادات" title="الحساب والإعدادات"><span class="ws-avatar">'+svg('user')+'<span class="ws-net"></span></span><bdi class="ws-name"></bdi></summary><div class="ws-menu"></div>';
  const menu=profile.querySelector('.ws-menu');
  const date=account.querySelector('.today-strip');
  if(date)mast.append(date);
  menu.append(account);
  if(admin)menu.insertAdjacentHTML('beforeend',button('sync','مزامنة المخزون','<span>جار التحقق من المخزون…</span>'));
  menu.append(logout);
  const user=account.querySelector('.who bdi');
  const name=profile.querySelector('.ws-name');
  name.title=name.textContent=user?.textContent.trim()||'حسابي';
  profile.querySelector('summary').setAttribute('aria-label','الحساب والإعدادات · '+name.textContent);
  const identity=document.createElement('div'),guide=account.querySelector('#openGuide');
  identity.className='ws-identity';
  let restoreGuide;
  if(guide){
   // Move the actual trigger so its dialog handlers and focus return stay intact.
   const slot=document.createComment('openGuide'),content=Array.from(guide.childNodes);
   const labels=['title','aria-label'].map(key=>[key,guide.getAttribute(key)]);
   guide.replaceWith(slot);
   for(const [key] of labels)guide.setAttribute(key,'مساعد النسيم');
   guide.innerHTML=svg('help')+'<span>مساعد النسيم</span>';
   identity.append(guide);
   restoreGuide=()=>{
    for(const [key,value] of labels)value==null?guide.removeAttribute(key):guide.setAttribute(key,value);
    guide.replaceChildren(...content);
    slot.replaceWith(guide);
   };
  }
  const feedback=account.querySelector('#feedbackBtn');
  if(feedback){
   feedback.setAttribute('aria-label','ملاحظات التطوير');
   feedback.title='ملاحظات التطوير';
   identity.prepend(feedback);
  }
  const tasks=account.querySelector('#tasksBtn');
  if(tasks)identity.prepend(tasks);
  identity.append(profile);
  mast.append(tools,identity);
  mast.classList.add('ws-ready');
  const back=document.createElement('button');
  back.type='button';back.id='wsExit';back.innerHTML=svg('focus')+'إنهاء التركيز';
  const toast=document.createElement('div');
  toast.className='ws-toast';toast.setAttribute('role','status');toast.hidden=true;
  panel.className='ws-dialog';panel.dir='rtl';panel.setAttribute('aria-labelledby','wsTitle');
  document.body.append(panel,toast);$('#app').before(back);
  let active=false,mode='',results=[],index=null,files=[],pending=null,listTimer=0,savedTimer=0;
  const tool=k=>mast.querySelector('[data-ws="'+k+'"]');
  const summary=profile.querySelector('summary');
  const sync=(msg,tone)=>{
   if(!admin)return;
   profile.dataset.tone=tone;
   summary.title='الحساب · المخزون · '+msg;
   const b=tool('sync');b.dataset.tone=tone;b.querySelector('span').textContent='المخزون · '+msg;
   b.setAttribute('aria-label','مزامنة المخزون · '+msg);
  };
  const blurProfile=()=>{profile.open=false};
  const focus=(on)=>{
   document.body.classList.toggle('ns-focus',on);
   tool('focus').setAttribute('aria-pressed',String(on));
   if(on){blurProfile();back.focus({preventScroll:true})}
   else if(document.activeElement===back)tool('focus').focus({preventScroll:true});
   window.dispatchEvent(new Event('resize'));
   $('#financeStory')?.dispatchEvent(new Event('fs-resize'));
  };
  back.onclick=()=>focus(false);
  tool('focus').onclick=()=>focus(true);
  if(admin)tool('sync').onclick=()=>{blurProfile();refresh()};
  menu.addEventListener('click',e=>{if(e.target.closest('button'))blurProfile()},opts);
  document.addEventListener('pointerdown',e=>{if(!profile.contains(e.target))blurProfile()},opts);
  document.addEventListener('focusin',e=>{if(!profile.contains(e.target))blurProfile()},opts);
  function pin(id){
   if(!pages.includes(id))return;
   pins=pins.includes(id)?pins.filter(x=>x!==id):[...pins,id];
   try{localStorage.setItem(key,JSON.stringify(pins))}catch{}
  }
  function draw(preserve=false){
   if(!panel.open||mode!=='search')return;
   const input=panel.querySelector('input'),q=fold(input.value),box=panel.querySelector('.ws-results');
   const keep=preserve?box.scrollTop:0;
   const selected=panel.querySelector(':focus')?.closest('[data-open],[data-pin]');
   const prior=selected?.dataset.open,star=selected?.dataset.pin;
   const terms=q.split(/\s+/),match=row=>terms.every(t=>row.search.includes(t));
   const siteRows=pages.filter(id=>id!==5||q||pins.includes(5)).map(id=>({
    title:id===3?'التخطيط':tabs[id],id,search:fold(tabs[id]+' '+({
     2:admin?'أرقام من السوق تنبؤ توقعات مناقصات دراسات مبيعات طلب إنتاج الهيج':'',3:'التخطيط سوات تحليل SWOT',5:'الأولويات اولويات العمل',7:'الهيكل والعمالة الموظفين الموارد البشرية رواتب إقامات',6:admin?'النماذج نموذج روابط الجرد رابط العامل طلبات الاعتماد سجل الجرد جرد ورقي يدوي':'',14:'المزرعة الرئيسية خريطة الأحواض المواقع والخرائط',9:'ملفات مكتبة أسماء النباتات وصورها',8:'متابعة تنبيهات',0:'الإيرادات المبيعات المصروفات الفائض'}[id]||'')),open:()=>go(id)}));
   results=[];
   const group=(title,rows)=>{
    if(!rows.length)return '';
    let html='<h3>'+title+'</h3>';
    for(const row of rows){
     const i=results.push(row)-1,on=pins.includes(row.id);
     html+='<div class="ws-row"><button type="button" data-open="'+i+'"><span>'+safe(row.title)+'</span>'+
      (row.hint?'<small>'+safe(row.hint)+'</small>':'')+'</button>'+
      (row.id==null?'':'<button type="button" data-pin="'+row.id+'" aria-label="تثبيت '+safe(row.title)+'" title="'+(on?'إلغاء التثبيت':'تثبيت في المفضلة')+'" aria-pressed="'+on+'">'+svg('star')+'</button>')+'</div>';
    }
    return html;
   };
   const matchPages=siteRows.filter(match);
   let html=group('المفضلة',matchPages.filter(r=>pins.includes(r.id)))+group('الأقسام',matchPages.filter(r=>!pins.includes(r.id)));
   if(q){
    const suggestions=q.length>1?help(input.value.trim()):[];
    if(suggestions.length)html+=group('مساعد النسيم',suggestions);
    if(!index)index=items().map(r=>({...r,search:fold(r.title+' '+r.hint)}));
    for(const type of ['موقع','الرصيد الفعلي','ورقة جرد']){
     const matches=index.filter(r=>r.type===type&&match(r));
     const count=matches.length;
     html+=group(type+(count>25?' · أول 25 من '+count:''),matches.slice(0,25));
    }
    html+=group('المستندات',files.filter(match).slice(0,25));
    if(pending)html+='<p role="status">جار البحث في المستندات…</p>';
   }
   box.innerHTML=html||'<p role="status">لا توجد نتائج مطابقة.</p>';
   if(star!=null)box.querySelector('[data-pin="'+star+'"]')?.focus({preventScroll:true});
   else if(prior!=null)box.querySelector('[data-open="'+prior+'"]')?.focus({preventScroll:true});
   box.scrollTop=keep;
  }
  function loadFiles(){
   if(!admin||pending||files.length)return;
   const token=pending=docs();
   token.then(rows=>{
    if(token!==pending||!panel.open||mode!=='search')return;
    files=rows.map(r=>({title:r.title,hint:[r.archive?'الأرشيف':'',r.cat,r.title!==r.name?r.name:''].filter(Boolean).join(' · '),
     search:fold([r.title,r.name,r.cat].join(' ')),open:()=>file(r)}));
   }).catch(()=>{}).finally(()=>{if(token===pending){pending=null;draw(true)}});
  }
  function present(kind){
   if(active||document.querySelector('dialog[open]')||document.body.classList.contains('ns-meeting'))return;
   blurProfile();active=true;mode=kind;
   const search=kind==='search';
   panel.innerHTML='<div class="ws-heading"><h2 id="wsTitle">'+(search?'البحث والمفضلة':'مركز المتابعة')+'</h2>'+button('close','إغلاق')+'</div>'+
    (search?'<label class="ws-find">'+svg('search')+'<input type="search" autocomplete="off" aria-label="بحث شامل" placeholder="'+(admin?'نبات، باركود، موقع، مستند أو قسم':'نبات، باركود، موقع أو قسم')+'"></label>':'')+'<div class="ws-results"></div>';
   panel.querySelector('[data-ws="close"]').onclick=()=>panel.close();
   panel.showModal();
   if(search){
    const input=panel.querySelector('input');input.focus();draw();
    input.oninput=()=>{
     clearTimeout(listTimer);draw();
     if(input.value.trim())listTimer=setTimeout(loadFiles,240);
    };
   }else{
    const rows=follow();
    results=rows.map(r=>({open:r[2]}));
    panel.querySelector('.ws-results').innerHTML=rows.map(([label,n],i)=>'<div class="ws-row"><button type="button" data-open="'+i+'"><span>'+label+'</span><bdi>'+n.toLocaleString('en-US')+'</bdi></button></div>').join('')||'<p>لا توجد عناصر تحتاج متابعة.</p>';
   }
  }
  panel.addEventListener('close',()=>{
   active=false;mode='';clearTimeout(listTimer);index=null;files=[];pending=null;results=[];panel.replaceChildren();
  },opts);
  panel.onclick=e=>{
   if(e.target===panel){const r=panel.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)panel.close();return}
   const b=e.target.closest('button');if(!b)return;
   if(b.dataset.pin!=null){pin(+b.dataset.pin);draw(true);return}
   if(b.dataset.open!=null){const row=results[+b.dataset.open];if(row){panel.close();row.open()}}
  };
  panel.onkeydown=e=>{
   const rows=Array.from(panel.querySelectorAll('[data-open]'));
   if(e.key==='Enter'&&e.target.matches('input')&&e.target.value.trim()){e.preventDefault();rows[0]?.click()}
   if(!['ArrowDown','ArrowUp'].includes(e.key)||!rows.length)return;
   e.preventDefault();const i=rows.indexOf(e.target);
   if(e.key==='ArrowUp'&&i===0&&mode==='search')panel.querySelector('input').focus();
   else rows[(i<0?(e.key==='ArrowUp'?rows.length-1:0):(i+(e.key==='ArrowUp'?-1:1)+rows.length)%rows.length)].focus();
  };
  tool('search').onclick=()=>present('search');
  tool('follow').onclick=()=>present('follow');
  document.addEventListener('keydown',e=>{
   if(e.defaultPrevented||document.querySelector('dialog[open]')||document.body.classList.contains('ns-meeting'))return;
   if(e.key==='Escape'){
    if(profile.open){blurProfile();summary.focus()}
    else if(document.body.classList.contains('ns-focus'))focus(false);
   }
   if((e.ctrlKey||e.metaKey)&&e.code==='KeyK'){e.preventDefault();present('search')}
  },opts);
  function page(id,reset){
   if(reset&&document.body.classList.contains('ns-focus'))focus(false);
   if(reset)blurProfile();
   // Reuse the live controls so the original filters, barcode editing and links still work.
   if(id!==6)sessionView.source=sessionView.analysis=false;
   if(id===6&&admin){
    const graph=main.querySelector('.iv-compare'),head=main.querySelector('.iv6-head'),rows=main.querySelector('#stockRows');
    const index=main.querySelector('details.fold [data-sheet]')?.closest('details.fold');
    if(head&&graph&&rows&&!head.closest('#wsSources')){
     const wrap=document.createElement('details'),analysis=document.createElement('details');
     const count=head.querySelector('#sheetFile').options.length;
     wrap.id='wsSources';wrap.className='ws-secondary';
     wrap.innerHTML='<summary>'+svg('files')+'أوراق الجرد المستوردة <small></small></summary>';
     wrap.querySelector('small').textContent=count===2?'ورقتان':count+(count>=3&&count<=10?' أوراق':' ورقة');
     analysis.id='wsAnalysis';
     analysis.innerHTML='<summary>'+svg('chart')+'تحليل ورقة الجرد</summary>';
     head.before(wrap);
     analysis.append(graph);
     wrap.append(head,analysis,rows);
     if(index){index.id='wsSheetIndex';wrap.append(index)}
     wrap.open=!!sessionView.source;
     analysis.open=!!sessionView.analysis;
     wrap.ontoggle=()=>{if(wrap.isConnected)sessionView.source=wrap.open};
     analysis.ontoggle=()=>{if(analysis.isConnected)sessionView.analysis=analysis.open};
    }
   }
   if(id===4)$('#nsPresent')?.addEventListener('click',()=>{if(document.body.classList.contains('ns-focus'))focus(false);toast.hidden=true});
  }
  const sessionView={};
  function saved(revert){
   clearTimeout(savedTimer);toast.innerHTML='<span>تم الحفظ على هذا الجهاز</span><button type="button">'+svg('back')+'تراجع</button>';
   toast.hidden=false;
   const b=toast.querySelector('button');
   b.onclick=async()=>{
    clearTimeout(savedTimer);b.disabled=true;
    const done=await revert();
    if(!toast.isConnected||!b.isConnected)return;
    toast.textContent=done?'تم التراجع':'تعذر التراجع بعد تغييرات أخرى';
    savedTimer=setTimeout(()=>toast.hidden=true,3000);
   };
   savedTimer=setTimeout(()=>toast.hidden=true,10000);
  }
  function close(){
   life.abort();clearTimeout(savedTimer);clearTimeout(listTimer);
   if(panel.open)panel.close();
   document.body.classList.remove('ns-focus');
   if(tasks)account.append(tasks);
   if(feedback)account.append(feedback);
   restoreGuide?.();
   if(date)account.prepend(date);
   mast.classList.remove('ws-ready');mast.insertBefore(account,$('#tabs'));mast.append(logout);
   for(const el of [identity,tools,toast,panel,back])el.remove();
  }
  return {page,close,sync,saved};
 };
})();
