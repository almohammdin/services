// Supervisor-only. All matches are suggestions. Identity always uses the two
// literal Daftra product IDs, never the numeric part of a serial or the name.
const id=p=>String(p.productId);
const pair=(k,s)=>JSON.stringify([k,s]);
const normal=v=>String(v??'').normalize('NFKC').toUpperCase()
 .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15))
 .replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const label=v=>normal(v).replace(/(^|[^ء-ي])مركن(?=[^ء-ي]|$)/g,'$1M')
 .replace(/(^|[^ء-ي])كيس(?=[^ء-ي]|$)/g,'$1K')
 // Do not collapse measurements such as 1.5 into 15.
 .replace(/(\d)[٫.](?=\d)/g,'$1.').replace(/(\d)\s*[–-]\s*(?=\d)/g,'$1-')
 .replace(/[^\p{L}\p{N}./-]/gu,'').replace(/(^|\D)[./-]+|[./-]+(?=\D|$)/gu,'$1');
// Use only an explicit terminal pot or bag marker. A number on its own,
// a unit of weight or volume, and a Latin word ending in M/K/B are ambiguous.
function vessel(p){
 const name=normal(p.name).trim().replace(/[()\[\]]/g,' ').trim();
 const m=name.match(/(?:^|[\s|,،/–-])([MKB]|مركن|كيس)\s*(\d{1,3})?$/u)
  ||name.match(/[ء-ي]([MKB])\s*(\d{1,3})$/u);
 if(!m||!m[2]&&/\d\s*[MKB]$/.test(name))return null;
 return {type:m[1]==='مركن'?'M':m[1]==='كيس'?'K':m[1],size:m[2]&&Number(m[2])};
}
export function assertCompatible(kProduct,sProduct){
 const a=vessel(kProduct),b=vessel(sProduct);
 if(a&&b&&(a.type!==b.type||(a.size&&b.size&&a.size!==b.size)))
  throw Error('يختلف الوعاء أو المقاس بين الصنفين. اختر المقابل الصحيح في الفرع الآخر.');
}
const searchable=p=>[normal(p.name),label(p.name),normal(id(p)),normal(p.serial),normal(p.barcode)];
const terms=q=>normal(q).trim().split(/\s+/).filter(Boolean).map(t=>[t,label(t)]);
const matches=(tokens,fields)=>tokens.every(([t,key])=>fields.some(s=>s.includes(t)||!!key&&s.includes(key)));
function indexed(products){
 const index=new Map();
 for(const p of products){
  if(p.productId==null||!id(p).trim())continue; // A local suggestion has no Daftra reference yet.
  if(index.has(id(p)))throw Error('تكرر رقم دفترة في الفرع نفسه. راجع ملف المنتجات.');
  index.set(id(p),p);
 }
 return index;
}
function group(source){
 const groups=new Map();
 for(const p of source.values()){
  const key=label(p.name);
  if(!key)continue;
  if(!groups.has(key))groups.set(key,[]);
  groups.get(key).push(p);
 }
 return groups;
}
const categories={
 sized:'مركن بمقاس محدد',other:'تشابه الاسم',vessel:'تحقق من الوعاء',duplicate:'تعدد الأرقام',
 single:'دون مقابل مباشر',approved:'معتمد',rejected:'مرفوض',stale:'تغيرت بيانات الصنف'
};
export function buildDirectory({khayf=[],sharai=[],decisions=[]}={}){
 const k=indexed(khayf),s=indexed(sharai),kg=group(k),sg=group(s);
 const busyK=new Set(),busyS=new Set(),excluded=new Set(),rows=[];
 const totals=Object.fromEntries(Object.keys(categories).map(type=>[type,0]));
 function add(type,ka,sa,decision){
  rows.push({type,ka,sa,decision,fields:[...ka,...sa].flatMap(searchable).concat(normal(decision?.unifiedId))});
  totals[type]++;
 }
 const usedK=new Set(),usedS=new Set();
 for(const decision of decisions){
  if(!['approved','rejected'].includes(decision.status))continue;
  const a=String(decision.khayfId),b=String(decision.sharaiId),left=k.get(a),right=s.get(b);
  const stale=decision.stale||!left||!right;
  if(!stale&&decision.status==='approved'){
   if(busyK.has(a)||busyS.has(b))throw Error('ورد أكثر من ربط معتمد لرقم دفترة نفسه. راجع قرارات الربط.');
   busyK.add(a);busyS.add(b);usedK.add(a);usedS.add(b);
  }
  if(!stale)excluded.add(pair(a,b));
  add(stale?'stale':decision.status,left?[left]:[],right?[right]:[],decision);
 }
 // Check uniqueness against the full source files, even after approvals.
 const keys=new Set([...kg.keys(),...sg.keys()]);
 for(const key of keys){
  const ka=kg.get(key)||[],sa=sg.get(key)||[];
  if(ka.length>1||sa.length>1){
   const left=ka.filter(p=>!busyK.has(id(p))),right=sa.filter(p=>!busyS.has(id(p)));
   if(left.length||right.length)add('duplicate',left,right);
   for(const p of ka)usedK.add(id(p));
   for(const p of sa)usedS.add(id(p));
   continue;
  }
  if(ka.length&&sa.length){
   const a=id(ka[0]),b=id(sa[0]);
   if(busyK.has(a)||busyS.has(b))continue;
   if(!excluded.has(pair(a,b)))add(/M\d+$/.test(key)?'sized':'other',ka,sa);
   usedK.add(a);usedS.add(b);
  }
 }
 // A bare trailing size cannot establish vessel type. Keep these separate
 // from the full matches and never infer that a bag is a pot.
 for(const key of keys){
  const m=key.match(/^(.+?)M(\d{1,3})$/u);
  if(!m||/[MKB]$/.test(m[1]))continue;
  const alt=m[1]+m[2];
  for(const [a,b] of [[key,alt],[alt,key]]){
   const ka=kg.get(a),sa=sg.get(b);
   if(ka?.length!==1||sa?.length!==1||sg.has(a)||kg.has(b))continue;
   const l=id(ka[0]),r=id(sa[0]);
   if(usedK.has(l)||usedS.has(r))continue;
   if(!excluded.has(pair(l,r)))add('vessel',ka,sa);
   usedK.add(l);usedS.add(r);
  }
 }
 for(const p of k.values())if(!usedK.has(id(p)))add('single',[p],[]);
 for(const p of s.values())if(!usedS.has(id(p)))add('single',[],[p]);
 const order=Object.keys(categories);
 rows.sort((a,b)=>order.indexOf(a.type)-order.indexOf(b.type));
 return {rows,totals,busyK,busyS,k,s};
}
const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const iso=v=>'<bdi dir="ltr">'+esc(v)+'</bdi>';
const number=n=>iso(Number(n).toLocaleString('en-US'));
const branches={k:'الخيف',s:'الشرائع'};
const paths={
 link:'M10 13a5 5 0 0 0 7 .5l3-3a5 5 0 0 0-7-7l-2 2m3 5a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l2-2',
 refresh:'M20 10a8 8 0 1 0 0 5m0-11v6h-6',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 0 1 14 0Zm-2 5 6 6',
 import:'M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5'
};
const icon=key=>'<svg viewBox="0 0 24 24" class="i" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
const btn=(key,title,style='',extra='')=>'<button type="button" data-pd="'+key+'" class="pd-action '+style+'" '+extra+'>'+title+'</button>';
const notice=e=>/[ء-ي]/.test(e?.message)?e.message:'تعذر إتمام العملية. تحقق من الاتصال وأعد المحاولة.';
const product=p=>'<span class="pd-product"><strong><bdi>'+esc(p.name)+'</bdi></strong><small>دفترة '+iso(id(p))+' <span>التسلسل '+iso(p.serial)+'</span>'+(p.barcode?'<span>الباركود '+iso(p.barcode)+'</span>':'')+'</small></span>';
const entries=(side,list,missingId)=>'<div class="pd-side"><span class="pd-site">'+branches[side]+'</span>'+
 (list.map(product).join('')||(missingId?'لم يعد الرقم '+iso(missingId)+' في الدليل':'<span class="pd-none">دون مقابل</span>'))+'</div>';
const stamp=t=>Number.isFinite(Date.parse(t))?new Intl.DateTimeFormat('en-GB',{dateStyle:'short',timeStyle:'short',timeZone:'Asia/Riyadh'}).format(new Date(t)):'';
function rowCard({type,ka,sa,decision},idx,complete){
 const hint=decision?'<small class="pd-audit">'+(decision.unifiedId&&type==='approved'?'الرقم الموحد '+iso(decision.unifiedId)+'<br>':'')+
  '<bdi>'+esc(decision.by)+'</bdi> '+iso(stamp(decision.updated))+'</small>':'';
 let actions='';
 if(complete&&!decision&&ka.length===1&&sa.length===1&&type!=='duplicate')
  actions=btn('approve','اعتماد','pd-primary')+btn('reject','رفض','pd-red');
 if(complete&&decision&&type!=='stale')actions=btn('undo',type==='approved'?'إلغاء الربط':'إلغاء الرفض');
 if(complete&&!decision)actions+=btn('choose',type==='duplicate'?'تحديد الرقم':type==='single'?'اختيار المقابل':'تغيير المقابل',actions?'pd-inline':'');
 return '<article class="pd-row pd-'+type+'" data-row="'+idx+'">'+entries('k',ka,decision?.khayfId)+entries('s',sa,decision?.sharaiId)+
  '<div class="pd-state"><span>'+categories[type]+'</span>'+hint+'</div><div class="pd-row-actions">'+actions+'</div></article>';
}
const pageSize=12;
export async function mountDirectory(container,io){
 const live=()=>io.active?.()!==false&&container.contains(root);
 const root=document.createElement('section');
 root.dir='rtl';root.lang='ar';root.className='pd-directory';root.setAttribute('aria-label','دليل المنتجات الموحد');
 container.replaceChildren(root);
 const get=key=>root.querySelector('[data-pd="'+key+'"]');
 let model,complete=false,busy=false,filtered=[],page=0,query='',filter='all';
 const buttons=btn('manual',icon('link')+'ربط يدوي','pd-primary')+
  btn('sync',icon('refresh')+'تحديث روابط الجرد')+
  (io.importCatalog?btn('import',icon('import')+esc(io.importLabel||'استيراد دليلي الفرعين')):'')+
  btn('refresh','تحديث القائمة','pd-inline');
 root.innerHTML='<div class="pd-heading"><div><h2>دليل المنتجات الموحد</h2><p>يحتفظ كل فرع بأرقام دفترة. يراجع المشرف المطابقات ويعتمد الربط بين الفرعين.</p></div>'+
  '<div class="pd-actions">'+buttons+'</div></div><div data-pd="status" role="status" class="pd-notice"></div>'+
  '<div data-pd="error" role="alert" class="pd-notice pd-error"></div><div data-pd="body" class="pd-body"></div>';
 const err=get('error'),status=get('status'),body=get('body');
 function paint(data){
  model=buildDirectory(data);
  const {totals:t,k,s}=model;
  complete=!!(k.size&&s.size);
  get('manual').hidden=!complete;
  get('sync').hidden=!complete;
  get('import')?.classList.toggle('pd-primary',!complete);
  const metric=(title,n,kind)=>'<button type="button" class="pd-metric" data-filter="'+kind+'"><span>'+title+'</span><strong>'+number(n)+'</strong></button>';
  const counts='<div class="pd-metrics">'+metric('منتجات الخيف',k.size,'khayf')+metric('منتجات الشرائع',s.size,'sharai')+
   metric('مطابقات مقترحة',t.sized+t.other,'suggested')+metric('ربط معتمد',t.approved,'approved')+'</div>';
  const hint=complete?'':'<div class="pd-note"><strong>تجهيز قوائم الجرد</strong><p>'+esc(io.setupHint||'استورد دليل الخيف ودليل الشرائع. بعد اكتمال الدليلين يمكنك مراجعة المطابقات وتحديث روابط الجرد السابقة.')+'</p></div>';
  const options={all:'الكل',suggested:'المقترحات',...categories,khayf:'منتجات الخيف',sharai:'منتجات الشرائع'};
  const totals={all:model.rows.length,suggested:t.sized+t.other,...t};
  body.innerHTML=counts+hint;
  if(!model.rows.length)return;
  body.insertAdjacentHTML('beforeend','<div class="pd-panel"><div class="pd-filters"><label class="pd-search">'+icon('search')+
    '<input type="search" autocomplete="off" data-pd="search" aria-label="البحث في الدليل" placeholder="الاسم أو رقم دفترة أو التسلسل" value="'+esc(query)+'"></label>'+
    '<select data-pd="filter" aria-label="تصفية دليل المنتجات">'+Object.entries(options).map(([key,name])=>'<option value="'+key+'"'+(filter===key?' selected':'')+'>'+name+(key in totals?' ('+totals[key].toLocaleString('en-US')+')':'')+'</option>').join('')+'</select></div>'+
    '<div class="pd-found" role="status" data-pd="found"></div><div data-pd="list"></div><div class="pd-pages" data-pd="pages"></div></div>');
  list();
 }
 function list(reset=false){
  if(!model||!get('list'))return;
  const tokens=terms(query);
  filtered=model.rows.filter(r=>(filter==='all'||r.type===filter||filter==='suggested'&&['sized','other'].includes(r.type)||
    filter==='khayf'&&r.ka.length||filter==='sharai'&&r.sa.length)&&matches(tokens,r.fields));
  const pages=Math.ceil(filtered.length/pageSize);
  page=reset?0:Math.max(0,Math.min(page,pages-1));
  const start=page*pageSize;
  get('filter').value=filter;
  for(const note of root.querySelectorAll('[data-filter]'))note.setAttribute('aria-pressed',String(note.dataset.filter===filter));
  get('found').innerHTML=filtered.length?'عرض '+number(start+1)+' إلى '+number(Math.min(filtered.length,start+pageSize))+' من '+number(filtered.length)+' نتيجة':'لا توجد نتائج ضمن هذا الاختيار.';
  get('list').innerHTML=filtered.slice(start,start+pageSize).map((row,i)=>rowCard(row,start+i,complete)).join('');
  get('pages').innerHTML=pages<2?'':btn('prev','السابق','',page?'':'disabled')+'<span>صفحة '+number(page+1)+' من '+number(pages)+'</span>'+btn('next','التالي','',page+1<pages?'':'disabled');
 }
 function lock(on){
  busy=on;root.setAttribute('aria-busy',String(on));
  for(const el of root.querySelectorAll('.pd-heading,.pd-body'))el.inert=on;
 }
 async function run(task,message){
  if(!live()||busy)return;
  lock(true);err.textContent='';status.textContent=message;
  try{const info=await task();if(live())status.textContent=info||''}
  catch(e){if(live()){err.textContent=notice(e);status.textContent=''}}
  finally{if(live())lock(false)}
 }
 async function load(){
  const data=await io.load();
  if(live())paint(data);
 }
 function selectPair(action,row){
  const dialog=document.createElement('dialog'),manual=action==='choose'||action==='manual';
  const change=action==='undo'?'pending':action==='reject'?'rejected':'approved';
  const title=change==='pending'?'التراجع عن قرار المشرف':change==='rejected'?'رفض المطابقة':manual?'ربط يدوي':'اعتماد المطابقة';
  const chosen={k:row?.ka.length===1?row.ka[0]:null,s:row?.sa.length===1?row.sa[0]:null};
  const searches={k:'',s:''};
  if(row?.type==='duplicate'){
   if(!chosen.k)searches.k=label(row.ka[0]?.name);
   if(!chosen.s)searches.s=label(row.sa[0]?.name);
  }
  dialog.className='pd-dialog';dialog.setAttribute('aria-label',title);
  dialog.innerHTML='<div class="pd-dialog-head"><h3>'+title+'</h3>'+btn('cancel','إغلاق','pd-inline')+'</div>'+
   '<div class="pd-dialog-body"><div class="pd-pickers"><div data-picker="k"></div><div data-picker="s"></div></div>'+
   '<p class="pd-note"></p><p role="alert" class="pd-error"></p><div class="pd-actions">'+
   btn('confirm',change==='pending'?'تأكيد التراجع':change==='rejected'?'تأكيد الرفض':'تأكيد المطابقة',change==='approved'?'pd-primary':'pd-red')+
   btn('cancel','إلغاء')+'</div></div>';
  root.append(dialog);
  const one=q=>dialog.querySelector(q),confirm=one('[data-pd=confirm]'),feedback=one('[role=alert]');
  const options={k:[],s:[]};
  function showOptions(side){
   const q=terms(searches[side]),seen=side==='k'?model.busyK:model.busyS;
   const found=[...model[side].values()].filter(p=>!seen.has(id(p))&&matches(q,searchable(p)));
   const needle=normal(searches[side].trim());
   const exact=p=>needle&&[id(p),p.serial,p.barcode].some(v=>normal(v)===needle);
   if(needle)found.sort((a,b)=>Number(exact(b))-Number(exact(a)));
   const holder=one('[data-options='+side+']');
   options[side]=found.slice(0,12);
   holder.innerHTML=options[side].map((p,i)=>btn('pick',product(p),'pd-option','data-index="'+i+'"')).join('')+
    (found.length>12?'<p>حدد الاسم أو الرقم لعرض بقية النتائج.</p>':found.length?'':'<p>لا توجد أصناف متاحة للربط بهذا البحث.</p>');
   holder.scrollTop=0;
  }
  function draw(side){
   const picker=one('[data-picker='+side+']'),p=chosen[side];
   picker.innerHTML='<strong class="pd-site">'+branches[side]+'</strong>'+(p?product(p)+(manual?btn('edit','تغيير الصنف','pd-inline'):''):
    '<input type="search" aria-label="بحث في '+branches[side]+'" placeholder="اسم الصنف أو الرقم" autocomplete="off" value="'+esc(searches[side])+'"><div class="pd-options" data-options="'+side+'"></div>');
   if(!p)showOptions(side);
   confirm.disabled=!(chosen.k&&chosen.s);
   let text=change==='approved'?'تأكد من تطابق النوع والوعاء والمقاس ووحدة البيع. يحتفظ كل فرع برقمه وكمياته.':
    change==='rejected'?'سينتقل هذا الاقتراح إلى المطابقات المرفوضة. تبقى المنتجات في قائمتها الأصلية.':'يعود الصنفان للمراجعة مع الاحتفاظ بأرقام دفترة والجرد المسجل.';
   if(change==='approved'&&row?.type==='vessel')text='نوع الوعاء غير مذكور في أحد الدليلين. '+text;
   if(change==='approved'&&chosen.k&&chosen.s){
    const links=model.rows.find(r=>r.type==='rejected'&&r.ka[0]===chosen.k&&r.sa[0]===chosen.s);
    if(links)text='سبق رفض هذه المطابقة. اعتمادها يستبدل الرفض السابق. '+text;
   }
   one('.pd-note').textContent=text;feedback.textContent='';
  }
  draw('k');draw('s');
  dialog.oninput=e=>{
   const side=e.target.closest('[data-picker]')?.dataset.picker;
   if(side&&e.target.matches('input')){searches[side]=e.target.value;showOptions(side)}
  };
  dialog.oncancel=e=>{if(busy)e.preventDefault()};
  dialog.onclose=()=>dialog.remove();
  dialog.onclick=async e=>{
   e.stopPropagation();
   const target=e.target.closest('button');
   if(!target||busy||!live())return;
   const op=target.dataset.pd,side=target.closest('[data-picker]')?.dataset.picker;
   if(op==='cancel')return dialog.close();
   if(op==='pick'||op==='edit'){
    chosen[side]=op==='pick'?options[side][+target.dataset.index]:null;
    if(op==='edit')searches[side]='';
    draw(side);
    (one('[data-picker='+side+'] input')||one('input')||confirm).focus();
    return;
   }
   if(op!=='confirm'||!chosen.s||!chosen.k)return;
   const khayfId=id(chosen.k),sharaiId=id(chosen.s);
   if(change==='approved'&&(model.busyK.has(khayfId)||model.busyS.has(sharaiId))){
    feedback.textContent='يوجد ربط معتمد لهذا الصنف. ألغ الربط السابق أولا.';return;
   }
   if(change==='approved'){
    try{assertCompatible(chosen.k,chosen.s)}
    catch(e){feedback.textContent=notice(e);return}
   }
   lock(true);dialog.querySelectorAll('button,input').forEach(b=>b.disabled=true);
   feedback.textContent='جار حفظ القرار…';
   try{
    const data=await io.save({khayfId,sharaiId,status:change});
    if(!live())return;
    dialog.close();
    if(data?.khayf&&data?.sharai)paint(data);else await load();
    if(live()){
     err.textContent='';
     status.textContent=change==='approved'?'اعتمد المشرف المطابقة.':change==='rejected'?'رفض المشرف المطابقة.':'تم التراجع عن القرار.';
    }
   }catch(e){
    if(dialog.open)feedback.textContent=notice(e);else err.textContent=notice(e);
   }finally{
    if(live()){lock(false);dialog.querySelectorAll('button,input').forEach(b=>b.disabled=false)}
   }
  };
  dialog.showModal();
 }
 root.oninput=e=>{if(!busy&&e.target===get('search')){query=e.target.value;list(true)}};
 root.onchange=e=>{if(!busy&&e.target===get('filter')){filter=e.target.value;list(true)}};
 root.onclick=e=>{
  const target=e.target.closest('button');
  if(!target||!live()||busy||target.closest('dialog'))return;
  const op=target.dataset.pd;
  if(op==='refresh')return run(load,'جار تحديث القائمة…');
  if(op==='import')return run(async()=>{
   const result=await io.importCatalog();
   if(result===false)return '';
   await load();
   return result?.message||'تم تحديث بيانات الدليل.';
  },'جار تجهيز الاستيراد…');
  if(op==='sync')return run(async()=>{
   const {updated,unsynced}=await io.sync();
   return (updated?'عدد الروابط التي جرى تحديثها '+updated.toLocaleString('en-US')+'.':unsynced?'':'روابط الجرد محدثة.')+
    (unsynced?' تعذر تحديث '+unsynced.toLocaleString('en-US')+' من الروابط. أعد المحاولة.':'');
  },'جار تحديث روابط الجرد السابقة…');
  if(target.dataset.filter){
   filter=filter===target.dataset.filter?'all':target.dataset.filter;
   query='';if(get('search'))get('search').value='';list(true);return;
  }
  if(op==='prev'||op==='next'){
   page+=op==='prev'?-1:1;list();get('search').scrollIntoView({block:'center'});return;
  }
  const row=filtered[+target.closest('[data-row]')?.dataset.row];
  if(op==='manual'||row)selectPair(op,row);
 };
 get('manual').hidden=true;get('sync').hidden=true;
 await run(load,'جار تحميل دليلي الفرعين…');
}
