// Same local names, botanical references and invitation-scoped thumbnails as
// the field selector. Large copies are fetched only on preview or download.
import {lookupPlant,referenceNames} from './count/plant-data.js?v=3';
import * as U from './count/units.js?v=3.7.0';
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const clean=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ');
const key=s=>clean(s).toLowerCase().replace(/[ً-ْـٰ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي');
const norm=name=>U.isTurf(name)?U.turf:clean(name);
const ref=name=>U.isTurf(name)?U.turfPlant:lookupPlant(name);
const url=src=>new URL(src,new URL('count/',import.meta.url)).href;
const trusted=src=>typeof src==='string'&&/^data:image\/(webp|jpeg);base64,[a-zA-Z0-9+/]+={0,2}$/.test(src);
const publicSrc=item=>item?.src?url(item.src):'';
// Record names are immutable stock keys. Only the label changes. Older labels
// remain valid for matching submitted forms, offline drafts and stock history.
export function plantIndex(photos){
 const names=new Map(),hidden=new Set();
 for(const r of photos){
  for(const n of [r.name,r.label,...(r.aliases||[])])if(n)names.set(norm(n).toLowerCase(),r);
  if(r.removed||r.label){
   const id=ref(r.name)?.id;
   if(id)hidden.add(id);
  }
 }
 const find=n=>names.get(norm(n).toLowerCase());
 const id=n=>find(n)?.name||norm(n);
 const title=n=>find(n)?.label||id(n);
 const active=n=>find(n)?.removed?'':title(n);
 const rows=list=>list.flatMap(r=>{const name=active(r.name);return name?[name===r.name?r:{...r,name}]:[]});
 // Only labels scoped to the invitation leave the manager workspace.
 // Public fallback exclusions carry botanical IDs, never private names.
 function hints(allowed){
  const plantLabels=[];
  for(const n of new Set(allowed)){
   const r=find(n);
   if(!r||!r.label&&!r.removed&&r.name===n)continue;
   plantLabels.push([n,r.removed?'':title(n),ref(r.name)?.id||'']);
  }
  return {plantLabels,hiddenPlants:[...hidden]};
 }
 return {id,title,active,rows,hints,find};
}
export function plantImage(name,photos=[]){
 const p=plantIndex(photos).find(name);
 return trusted(p?.src)?p.src:publicSrc(ref(p?.name||name));
}
const filters={all:'الكل',farm:'صور المزرعة',public:'صور الدليل',missing:'بلا صورة',removed:'المحذوفة'};
function catalogue(names,photos){
 const index=plantIndex(photos);
 const used=new Set([U.turf,...names.map(index.id),...photos.filter(r=>r.src||r.listed||r.removed||r.label).map(r=>r.name)].filter(Boolean));
 const ids=new Set([...used].map(n=>ref(n)?.id).filter(Boolean));
 for(const name of referenceNames)if(!ids.has(ref(name)?.id))used.add(name);
 return [...used].map(original=>{
  const name=index.title(original),plant=ref(original),record=index.find(original),own=trusted(record?.src),src=own?record.src:publicSrc(plant);
  const type=own?'farm':src?'public':'missing';
  const scientific=plant?.group!=='grass'&&plant?.aliases?.[3]||'';
  const other=plant?.name&&key(plant.name)!==key(name)?plant.name:'';
  const searchable=key([name,original,...(record?.aliases||[]),...(plant?.aliases||[])].join(' '));
  return {original,name,record,src,type,scientific,other,plant,searchable,removed:!!record?.removed};
 }).sort((a,b)=>a.name.localeCompare(b.name,'ar'));
}
function renderPhoto(image,turn,square,edge){
 const w=image.naturalWidth,h=image.naturalHeight,side=Math.min(w,h);
 const ratio=Math.min(1,edge/(square?side:Math.max(w,h)));
 const width=Math.max(1,Math.round((square?side:w)*ratio)),height=Math.max(1,Math.round((square?side:h)*ratio));
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d',{alpha:false});
 canvas.width=turn%2?height:width;canvas.height=turn%2?width:height;
 ctx.fillStyle='#fff';ctx.fillRect(0,0,canvas.width,canvas.height);
 ctx.translate(canvas.width/2,canvas.height/2);ctx.rotate(turn*Math.PI/2);
 if(square)ctx.drawImage(image,(w-side)/2,(h-side)/2,side,side,-width/2,-height/2,width,height);
 else ctx.drawImage(image,-width/2,-height/2,width,height);
 return canvas;
}
async function encode(image,turn,square){
 // Re-encoding drops GPS and camera metadata. Keep the larger JPEG within
 // a single encrypted block and send only a bounded thumbnail to the field.
 let thumb='',jpeg;
 for(const [side,q] of [[256,.74],[198,.61],[156,.52],[128,.46],[96,.4],[72,.36]]){
  const canvas=renderPhoto(image,turn,square,side);
  let data=canvas.toDataURL('image/webp',q);
  if(!data.startsWith('data:image/webp;'))data=canvas.toDataURL('image/jpeg',q);
  if(data.length<3800&&trusted(data)){thumb=data;break}
 }
 for(const edge of [1440,1080,840,600,420]){
  const canvas=renderPhoto(image,turn,square,edge);
  const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.85));
  if(blob?.size&&blob.size<=512*1024){jpeg=new Uint8Array(await blob.arrayBuffer());break}
 }
 if(!thumb||!jpeg)throw Error('image');
 return {thumb,jpeg};
}
export function mountLibrary({host,active,modal,glyph,download,read,names,records,ready,save,resync,refresh}){
 host.innerHTML=`<section class="panel d7-tools">
  <div class="d7-header"><label class="d7-search">${glyph('SearchCheck')}<input type="search" placeholder="بحث بالاسم المحلي أو العلمي" aria-label="بحث في أسماء النباتات" autocomplete="off"></label>
  <button type="button" class="d7-primary" data-add>+ إضافة نبات</button></div>
  <div class="d7-chips" role="group" aria-label="مصدر الصورة"></div>
  <div class="d7-line"><span role="status"></span><button class="d7-text" data-reload>${glyph('RotateCcw')}تحديث</button></div>
 </section>
 <div class="pl-msg" role="status" hidden><span></span><button type="button" class="d7-text" hidden>مزامنة الدليل</button></div>
 <div class="pl-grid"></div><button class="d7-text pl-more" hidden>عرض المزيد</button>`;
 const q=s=>host.querySelector(s),grid=q('.pl-grid'),search=q('input'),chips=q('.d7-chips'),more=q('.pl-more');
 const message=q('.pl-msg'),retry=message.querySelector('button');
 let all=[],shown=[],filter='all',limit=32,syncing=false,checkDialog;
 function notice(text,warn=false,again=false){
  message.hidden=!text;message.querySelector('span').textContent=text;
  message.classList.toggle('d7-alert',warn);retry.hidden=!again;
 }
 function paint(){
  const terms=key(search.value).split(' '),rows=all.filter(r=>terms.every(term=>r.searchable.includes(term)));
  const matches=k=>rows.filter(r=>r.removed?k==='removed':k==='all'||r.type===k);
  for(const button of chips.children){
   button.setAttribute('aria-pressed',String(button.dataset.f===filter));
   button.querySelector('bdi').textContent=U.fmt(matches(button.dataset.f).length);
  }
  shown=matches(filter);more.hidden=shown.length<=limit;
  q('.d7-line [role=status]').textContent=U.fmt(shown.length)+' من '+U.fmt(all.filter(r=>r.removed===(filter==='removed')).length)+(ready()?'':' · بانتظار المزامنة');
  q('[data-add]').disabled=!ready()||syncing;
  grid.innerHTML=shown.slice(0,limit).map((r,i)=>`<article class="pl-item">
   <button class="pl-preview" type="button" data-preview="${i}" aria-label="معاينة ${esc(r.name)}">
    <span class="pl-pic">${r.src?`<img loading="lazy" decoding="async" alt="${esc(r.name)}" src="${esc(r.src)}">`:glyph('ScanLine')}
    <small class="pl-${r.type}">${r.type==='farm'?'المزرعة':r.type==='public'?'الدليل':'بلا صورة'}</small></span>
    <span class="pl-copy"><strong dir="auto">${esc(r.name)}</strong>
    ${r.other?'<span dir="auto">'+esc(r.other)+'</span>':''}
    ${r.scientific?'<i dir="ltr" lang="en">'+esc(r.scientific)+'</i>':''}</span>
   </button>
   <div class="d7-actions"><button type="button" data-preview="${i}">${r.removed?'استعادة':'تعديل'}</button>
    ${r.src?`<button type="button" data-download="${i}" aria-label="تحميل صورة ${esc(r.name)}">${glyph('ArrowDown')}تحميل</button>`:''}</div>
  </article>`).join('')||'<p class="d7-empty">لا توجد نباتات مطابقة.</p>';
 }
 function rebuild(){if(active()){all=catalogue(names(),records());paint();checkDialog?.()}}
 chips.innerHTML=Object.entries(filters).map(([id,text])=>`<button type="button" data-f="${id}">${text}<bdi></bdi></button>`).join('');
 chips.onclick=e=>{const b=e.target.closest('[data-f]');if(b){filter=b.dataset.f;limit=32;paint()}};
 search.oninput=()=>{limit=32;paint()};
 more.onclick=()=>{const n=limit;limit+=32;paint();grid.querySelector('[data-preview="'+n+'"]')?.focus({preventScroll:true})};
 grid.addEventListener('error',e=>{
  if(e.target.tagName==='IMG'){const span=e.target.parentElement;e.target.remove();span.textContent='تعذر تحميل الصورة'}
 },true);
 async function getFile(r){
  const name=r.name.replace(/[\\/:*?"<>|\x00-\x1f]/g,'').trim()||'شتلة';
  if(r.type==='farm'&&r.record?.large){
   const bytes=await read(r.record.large);
   if(active())download(bytes,name+'.jpg');
  }else{
   const a=document.createElement('a');a.href=r.src;a.download=name+(r.src.startsWith('data:image/jpeg;')?'.jpg':'.webp');
   document.body.append(a);a.click();a.remove();
  }
 }
 grid.onclick=async e=>{
  const b=e.target.closest('button');if(!b)return;
  const r=shown[Number(b.dataset.preview??b.dataset.download)];
  if(!r)return;
  if(b.hasAttribute('data-preview'))return editor(r);
  b.disabled=true;
  try{await getFile(r)}catch{notice('تعذر تحميل الصورة. تحقق من الاتصال ثم أعد المحاولة.',true)}
  finally{b.disabled=false}
 };
 async function updateLinks(saved=''){
  if(syncing)return;
  syncing=true;
  if(active()){notice(saved+'جار تحديث روابط الجرد…');q('[data-add]').disabled=true}
  try{
   if(!ready()||(await resync()).unsynced)throw Error('sync');
   if(active())notice(saved+'تم تحديث دليل الجرد.');
  }catch{if(active())notice(saved+'تعذر تحديث بعض روابط الجرد. أعد المزامنة عند الاتصال.',true,true)}
  finally{syncing=false;if(active()){q('[data-add]').disabled=!ready();checkDialog?.()}}
 }
 retry.onclick=async()=>{retry.disabled=true;try{await refresh();await updateLinks()}finally{retry.disabled=false}};
 q('[data-reload]').onclick=async e=>{
  const b=e.currentTarget;b.disabled=true;
  try{await refresh();rebuild();if(!ready())notice('تعذر تحديث صور المزرعة. تحقق من الاتصال.',true)}
  finally{b.disabled=false}
 };
 q('[data-add]').onclick=()=>editor(null);
 function editor(row){
  const newItem=!row,own=row?.type==='farm',hasRef=!!row?.plant?.src;
  const credit=row?.type==='public'&&row.plant.id!=='turf'?url('credits.html#'+encodeURIComponent(row.plant.id)):'';
  const box=modal(row?.name||'إضافة نبات',`<form class="d7-form pl-form">
   <label>اسم النبات<input type="text" name="plant" maxlength="42" required dir="auto" autocomplete="off" value="${esc(row?.name)}" ${row?.removed?'readonly':''}></label>
   ${row?.scientific?'<i dir="ltr" lang="en">'+esc(row.scientific)+'</i>':''}
   <img class="pl-large" alt="معاينة الصورة" hidden>
   <div class="pl-tools">
    ${credit?'<a href="'+esc(credit)+'" target="_blank" rel="noopener noreferrer">المصدر والترخيص</a>':''}
    ${row?.src?'<button class="d7-text" type="button" data-get>تحميل الصورة</button>':''}
    ${own&&!row.removed?'<button type="button" data-clear class="d7-text">'+(hasRef?'استعادة صورة الدليل':'إزالة الصورة')+'</button>':''}
   </div>
   <label class="d7-upload" ${row?.removed?'hidden':''}>${row?.src?'استبدال الصورة':'رفع صورة'+(newItem?' (اختياري)':'')}<input type="file" accept="image/jpeg,image/png,image/webp,image/heic,image/heif,image/avif"></label>
   <div class="pl-tools" data-edit hidden>
    <button type="button" data-turn>تدوير 90°</button>
    <button type="button" data-square aria-pressed="false">قص مربع</button>
    <button type="button" data-reset>تراجع</button>
   </div>
   <p class="sub">${row?.removed?'يمكنك استعادة النبات واسمه وصورته في قوائم الاختيار.':'يتحدث الاسم والصورة في دليل الجرد. تبقى السجلات السابقة محفوظة، وتظهر الصورة المصغرة في روابط الجرد التي تشمل النبات والنماذج الفارغة.'}</p>
   <p role="status"></p>
   <div class="pl-save"><button type="submit" class="d7-primary" disabled>${row?.removed?'استعادة النبات':newItem?'حفظ النبات':'حفظ التعديلات'}</button>
    ${!newItem&&!row.removed?'<button type="button" data-delete>حذف النبات</button>':''}</div>
  </form>`,'pl-dialog');
  const get=s=>box.querySelector(s),form=get('form'),file=get('[type=file]'),image=get('img'),status=get('[role=status]'),submit=get('[type=submit]');
  const live=()=>active()&&box.open;
  const field=get('[name=plant]'),renamed=()=>clean(field.value)!==row?.name;
  let busy=false,pending=false,source=null,turn=0,square=false,loading=false,ticket=0,full='',replacement=false;
  box.oncancel=e=>{if(busy)e.preventDefault()};
  box.addEventListener('close',()=>{checkDialog=null;if(full)URL.revokeObjectURL(full)},{once:true});
  const show=src=>{image.hidden=!src;if(src)image.src=src;else image.removeAttribute('src')};
  const offline='اتصل بالإنترنت وحدث الصور قبل الحفظ.',waiting='انتظر اكتمال تحديث الدليل.';
  const enabled=checkDialog=()=>{
   if([offline,waiting].includes(status.textContent))status.textContent='';
   submit.disabled=busy||loading||!ready()||syncing||(!newItem&&!row.removed&&!pending&&!renamed());
   for(const b of box.querySelectorAll('[data-clear],[data-delete]'))b.disabled=busy||loading||!ready()||syncing;
   if(!ready())status.textContent=offline;
   else if(syncing)status.textContent=waiting;
  };
  function preview(){
   get('[data-edit]').hidden=!source;
   get('[data-square]').setAttribute('aria-pressed',String(square));
   pending=!!source&&(replacement||turn!==0||square);
   if(pending)show(renderPhoto(source,turn,square,720).toDataURL('image/jpeg',.87));
   else show(full||row?.src);
   enabled();
  }
  async function prepare(chosen){
   const current=++ticket;
   loading=true;status.textContent=chosen?'جار تجهيز الصورة…':'';enabled();
   get('[data-edit]').hidden=true;
   let objectURL='';
   try{
    let src=row?.src;
    if(chosen){
     if(!/^image\/(jpeg|jpg|png|webp|heic|heif|avif)$/i.test(chosen.type)||!chosen.size||chosen.size>26000000)throw Error('file');
     src=objectURL=URL.createObjectURL(chosen);
    }else if(row?.record?.large){
     const bytes=await read(row.record.large);
     if(!live()||ticket!==current)return;
     if(!full)full=URL.createObjectURL(new Blob([bytes],{type:'image/jpeg'}));
     src=full;
    }
    const candidate=new Image();candidate.src=src;await candidate.decode();
    if(!live()||ticket!==current)return;
    source=candidate;turn=0;square=false;replacement=!!chosen;status.textContent='';
   }catch{
    if(!live()||ticket!==current)return;
    status.textContent=chosen?'تعذر فتح الصورة. اختر صورة أخرى بحجم أقل من 26 ميغابايت.':'تعذر تحميل النسخة الكبيرة. يمكنك رفع صورة جديدة.';
   }finally{
    if(objectURL)URL.revokeObjectURL(objectURL);
    if(live()&&current===ticket){loading=false;preview()}
   }
  }
  show(row?.src);enabled();
  field.oninput=enabled;
  if(own&&!row.removed)prepare();
  file.onchange=()=>{const chosen=file.files?.[0];file.value='';if(chosen)prepare(chosen)};
  get('[data-turn]').onclick=()=>{turn=(turn+1)%4;preview()};
  get('[data-square]').onclick=()=>{square=!square;preview()};
  get('[data-reset]').onclick=()=>{turn=0;square=false;replacement=false;source=null;status.textContent='';preview();if(own)prepare()};
  if(row?.src)get('[data-get]').onclick=async()=>{try{await getFile(row)}catch{status.textContent='تعذر تحميل الصورة. أعد المحاولة.'}};
  function lock(on){busy=on;box.querySelectorAll('button,input').forEach(b=>b.disabled=on);enabled()}
  async function commit(action){
   if(busy||loading)return;
   if(!ready()||syncing){enabled();return}
   const remove=action==='delete',clear=action==='clear';
   const name=remove||clear||row?.removed?row.name:clean(field.value);
   if(!name||!key(name)||/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(name)){status.textContent='راجع اسم النبات.';return}
   const match=ref(name),previous=row?.record;
   if(name!==row?.name&&all.some(r=>r.original!==row?.original&&(
    [r.name,r.original,...(r.record?.aliases||[])].some(n=>key(n)===key(name))||
    r.plant?.id&&r.plant.id===match?.id))){
    status.textContent='الاسم مستخدم. راجع قائمة النباتات والمحذوفة.';return
   }
   if(remove&&!confirm('حذف «'+name+'» من قوائم الاختيار؟ تبقى الأعداد والحركات السابقة محفوظة ويمكن استعادته من المحذوفة.'))return;
   if(clear&&!confirm('إزالة صورة المزرعة لهذا النبات من المستندات والصور وروابط الجرد النشطة؟'))return;
   if(!remove&&!clear&&!newItem&&!pending&&!renamed()&&!row.removed)return;
   lock(true);status.textContent='جار الحفظ…';
   try{
    const photo=clear?null:!remove&&pending?await encode(source,turn,square):undefined;
    const original=row?.original||name;
    const listed=newItem||!!previous?.listed||original!==name;
    if(!live())return;
    await save(original,photo,previous?.rev||0,listed,{label:name,removed:remove});
    if(live()){
     box.close();
     if(newItem||row.removed||name!==row.name){search.value=name;filter='all';limit=32}
     if(remove){filter='all';search.value=''}
     rebuild();
    }
    await updateLinks('تم الحفظ. ');
   }catch(err){
    if(!live())return;
    lock(false);
    status.textContent=err.message==='conflict'?'تغيرت بيانات النبات على جهاز آخر. أغلق النافذة وحدث المستندات والصور.':err.message==='image'?'تعذر تجهيز الصورة، جرب صورة أخرى.':'تعذر الحفظ. تحقق من الاتصال ثم أعد المحاولة.';
   }
  }
  form.onsubmit=e=>{e.preventDefault();commit(false)};
  if(get('[data-clear]'))get('[data-clear]').onclick=()=>commit('clear');
  if(get('[data-delete]'))get('[data-delete]').onclick=()=>commit('delete');
 }
 rebuild();
 return rebuild;
}
