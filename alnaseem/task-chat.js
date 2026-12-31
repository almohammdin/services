'use strict';
// One session per signed-in desk. Only the adapter in app.js can read or commit records.
window.NaseemTaskChat=(()=>{
 const shapes={
  chat:'M5 19 3 22l.6-6A9 9 0 1 1 8 20z M8 11l2.6 2.6 5-5',
  close:'M6 6l12 12M6 18 18 6',add:'M5 12h14m-7-7v14',back:'M9 5l7 7-7 7',
  refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
  summary:'M5 5h14v16H5z M9 3h6v4H9z M9 12h6m-6 4h4',
  clock:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM12 7v5l3 2',
  user:'M16 8a4 4 0 1 1-8 0 4 4 0 1 1 8 0ZM4 21v-2a6 5 0 0 1 6-5h4a6 5 0 0 1 6 5v2',
  edit:'m14 6 4 4M4 20l1-5L17 3q1-1 2 0l2 2q1 1 0 2L9 19z',
  more:'M5 12h.2M12 12h.2M19 12h.2',trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  mic:'M9 5a3 3 0 0 1 6 0v6a3 3 0 0 1-6 0zM5 10v1a7 7 0 0 0 14 0v-1M12 18v4',
  image:'M3 4h18v16H3zM3 17l6-6 5 5 3-3 4 4M17 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0Z',
  send:'m3 12 18-9-4 9 4 9zM3 12h14',
  spark:'M10 3q0 9 8 9-8 0-8 9 0-9-8-9 8 0 8-9ZM19 2v6m-3-3h6M19 17v5m-2.5-2.5h5',
  check:'m4 12 5 5L20 6',reply:'m14 5 7 6-7 6v-4C6 13 4 15 2 20c0-9 4-12 12-12z',
  calendar:'M4 5h16v16H4zM4 10h16M8 3v4m8-4v4',
  leaf:'M4 18C0 9 10 4 21 3c0 9-3 19-14 16M3 22l11-11',
  drop:'M12 2C9 7 5 11 5 15a7 7 0 1 0 14 0c0-4-4-8-7-13ZM9 15l1 2',
  whats:'M7 20 2 22l1.6-5.5a10 10 0 1 1 3.4 3.5ZM8 7l-1 1c-1 3 6 10 9 9l1-2-3-2-1 1-3-3 1-1-2-3Z'
 };
 const icon=k=>'<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+shapes[k]+'"/></svg>';
 const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const button=(action,k,label,cls='',text='')=>`<button type="button" data-act="${action}" class="${cls}" title="${esc(label)}" aria-label="${esc(label)}">${k?icon(k):''}${esc(text)}</button>`;
 const states={open:'جديدة',doing:'قيد التنفيذ',blocked:'متعثرة',done:'مكتملة'};
 const dateFmt=(options,cal='gregory')=>new Intl.DateTimeFormat('ar-SA-u-ca-'+cal+'-nu-latn',{timeZone:'Asia/Riyadh',...options}).format;
 const date=dateFmt({day:'numeric',month:'long',year:'numeric'}),hijri=dateFmt({day:'numeric',month:'long',year:'numeric'},'islamic-umalqura');
 const clock=dateFmt({hour:'numeric',minute:'2-digit',hour12:true});
 const day=at=>new Date(Date.parse(at)+10800000).toISOString().slice(0,10);
 const noon=d=>Date.parse(d+'T12:00:00+03:00');
 const fold=s=>s.normalize('NFKC').toLowerCase().replace(/[َ-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').trim();
 const filesText=m=>m?.files?.some(f=>f.type.startsWith('audio/'))?'تسجيل صوتي':'صورة';
 const avatar=t=>t.state==='note'?'summary':/ري |سقي|الري|المياه|مضخ|تسرب/.test(t.work)?'drop':/نبات|حوض|نقل|زراع|شتل/.test(t.work)?'leaf':t.state==='done'?'check':'chat';
 const editorTools=()=>button('image','image','إضافة صورة')+'<input hidden type="file" class="nt-picker" multiple accept="image/*">'+button('mic','mic','تسجيل صوتي');
 const tray='<div class="nt-tray"></div><div class="nt-wave" hidden></div><div class="nt-msg" role="status"></div>'+
  '<div class="nt-asr" hidden><span role="status"></span>'+button('skip',null,'تخطي التحويل','','تخطي')+'</div>';
 const titleFor=text=>text.length<=180?text:text.slice(0,179).replace(/\s+\S*$/u,'').trimEnd()+'…';
 const progressText=({type,value})=>type==='loading'?'تجهيز الكتابة على جهازك · '+value+'% · نحو 102 ميغابايت أول مرة':
  type==='writing'?'جار تحويل الصوت إلى نص…':'جار قراءة التسجيل…';
 const failure=e=>({
  quiet:'لم نلتقط كلاما كافيا. قرب الميكروفون وأعد التسجيل.',
  unsupported:'التحويل غير متاح في هذا المتصفح.',
  format:'تعذرت قراءة هذا التسجيل للتحويل.',
  load:'تعذر تحميل أداة الكتابة. تحقق من الاتصال وأعد المحاولة.',
  timeout:'استغرق التحويل وقتا طويلا. أعد المحاولة.',
  cancel:'تم تخطي التحويل.'
 })[e.message]||'تعذر تحويل الصوت إلى نص.';
 const close=button('close','close','إغلاق المهام');
 const writer=window.NaseemTaskWriter;
 const maxSize=5*1024*1024;
 // Shrink large camera shots on the device. Drop the temporary bitmap immediately.
 async function photo(file){
  if(!file.type.startsWith('image/')||/svg/i.test(file.type)||!file.size)throw Error('type');
  if(file.size<950000&&/^image\/(jpeg|png|webp|gif)$/.test(file.type))return file;
  const src=URL.createObjectURL(file),image=new Image();
  try{
   image.src=src;await image.decode();
   const canvas=document.createElement('canvas'),ratio=Math.min(1,1800/Math.max(image.width,image.height));
   canvas.width=Math.max(1,Math.round(image.width*ratio));canvas.height=Math.max(1,Math.round(image.height*ratio));
   canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
   const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/jpeg',.82));
   if(!blob)throw Error('type');
   return new File([blob],'صورة-'+Date.now()+'.jpg',{type:blob.type});
  }finally{URL.revokeObjectURL(src)}
 }
 // An unassigned note is only a view. Never persist it as a second task.
 const noteKey=id=>'note-'+id;
 function inboxItems(records,notes){
  records=records.filter(t=>t.kind!=='deletedTask');
  const linked=new Set(records.map(t=>t.note).filter(Boolean));
  const open=notes.filter(n=>!linked.has(n.id)).map(n=>({
   id:noteKey(n.id),note:n.id,source:n,work:n.text,by:n.author,state:'note',updated:n.iso,rev:0
  }));
  return [...records,...open].sort((a,b)=>b.updated.localeCompare(a.updated));
 }
 function mount(io){
  const {button:trigger,me,today,uid}=io;
  if(!trigger||!writer||!window.NaseemTaskVoice)return;
  const dlg=document.createElement('dialog'),panel=document.createElement('dialog');
  dlg.className='nt-chat';panel.className='nt-panel';
  dlg.setAttribute('aria-label','مهام النسيم');panel.setAttribute('aria-labelledby','ntTitle');
  trigger.innerHTML=icon('chat')+'<span>المهام</span>';trigger.hidden=false;
  dlg.innerHTML=`<aside class="nt-list">
    <div class="nt-head">${close}<h2>المهام</h2>${button('reload','refresh','تحديث المهام')}<button type="button" id="feedbackBtn" data-act="note" aria-haspopup="dialog" aria-label="ملاحظة تطوير جديدة">${icon('add')}ملاحظة</button>${button('new','add','مهمة جديدة','nt-green','مهمة')}</div>
    <label class="nt-search">${icon('search')}<input type="search" placeholder="ابحث عن مهمة أو ملاحظة أو مسؤول" aria-label="بحث في المهام" autocomplete="off"></label>
    <div class="nt-tabs" role="group" aria-label="تصفية المهام"></div>
    <div class="nt-notice" role="status"></div><div hidden class="nt-post-error" role="status">تعذر تحديث الملاحظات. أعد المحاولة من زر التحديث.</div>
    <div class="nt-feedback" role="status"></div><div class="nt-inbox"></div>
    <button class="nt-digest" data-act="digest">${icon('summary')}ملخص اليوم<span></span></button>
   </aside><section class="nt-thread" aria-label="محادثة المهمة"></section>`;
  document.body.append(dlg,panel);
  const $=s=>dlg.querySelector(s),p=s=>panel.querySelector(s);
  const thread=$('.nt-thread'),search=$('input[type=search]'),inbox=$('.nt-inbox');
  const small=()=>matchMedia('(max-width:760px)').matches;
  const drafts=new Map(),media=new Set(),sources=new Map(),notes=new Map();
  let releaseOwner,notesError=false,feedbackTimer;
  const speech=window.NaseemTranscribe?.create();
  const transcript=m=>m?.files?.map(f=>f.transcript).filter(Boolean).join(' ');
  let id='',filter='',turn=0,dead=false,loading=false,saving=false,composer,formMedia,timer,version,resize;
  const live=()=>!dead&&io.live();
  const active=()=>live()&&dlg.open;
  // Reconcile already committed records when the dashboard rechecks on visibility changes.
  io.onRefresh?.(reflect);
  const list=()=>inboxItems(io.records(),[...notes.values()]);
  const get=k=>k?.startsWith('note-')?list().find(t=>t.id===k||t.note===k.slice(5)):io.records().find(t=>t.id===k);
  const current=()=>get(id);
  const when=d=>!d?'دون موعد':d===today()?'اليوم':date(noon(d));
  const late=t=>writer.late(t,today());
  const status=(note='')=>{$('.nt-notice').textContent=note};
  const draft=()=>{if(!drafts.has(id))drafts.set(id,{text:'',files:[]});return drafts.get(id)};
  const hint=m=>m?.event||m?.text||transcript(m)||(m?.files?.length?filesText(m):'');
  function rows(){
   for(const key of drafts.keys())if(io.removedRev?.(key))drafts.delete(key);
   const all=list(),q=fold(search.value);
   const out=all.filter(t=>(!filter||filter==='mine'&&t.owner===me||filter==='late'&&late(t)||filter==='done'&&t.state==='done'||filter==='feedback'&&!!t.note)&&
    (!q||fold([t.work,t.owner,t.due,notes.get(t.note)?.search,...(t.messages||[]).flatMap(m=>[m.text,transcript(m)])].join(' ')).includes(q)));
   $('.nt-tabs').innerHTML=[['','الكل'],['mine','مهامي'],['late','متأخرة'],['done','مكتملة'],['feedback','التطوير']].map(([k,label])=>
    `<button type="button" data-tabkey="${k}" aria-pressed="${filter===k}">${label}</button>`).join('');
   const n=all.filter(late).length;
   $('.nt-digest span').textContent=n?n+' متأخرة':'لا توجد متأخرات';
   $('.nt-post-error').hidden=!notesError;
   inbox.innerHTML=out.map(t=>{
    const last=t.messages?.at(-1),kind=avatar(t),n=t.source;
    const info=n?n.zone+(n.attachments.length?' · مرفقات '+n.attachments.length:''):drafts.get(t.id)?.text?'مسودة · '+drafts.get(t.id).text:hint(last)||(t.note?'من ملاحظات التطوير':'أسندها '+t.by);
    return `<button class="nt-row" data-task="${esc(t.id)}" aria-current="${t.id===id}">
     <span class="nt-avatar nt-kind-${kind}">${icon(kind)}</span><span class="nt-lines">
      <span><b>${esc(t.work)}</b><time>${day(t.updated)===today()?clock(Date.parse(t.updated)):when(day(t.updated))}</time></span>
      <span class="nt-last">${esc(info)}</span>
      <span><small>${n?esc(n.author):esc(t.owner)+' · '+when(t.due)}</small><em data-tone="${late(t)?'late':esc(t.state)}">${n?'ملاحظة':late(t)?'متأخرة':states[t.state]}</em></span>
     </span></button>`;
   }).join('')||`<div class="nt-empty">${icon(all.length?'search':'leaf')}<b>${all.length?'لا توجد نتائج مطابقة':loading?'جار تحميل المهام…':'لا توجد مهام أو ملاحظات بعد'}</b>${all.length||loading?'':button('new','add','أضف أول مهمة','nt-green','أضف أول مهمة')}</div>`;
  }
  function revoke(set){for(const url of set)URL.revokeObjectURL(url);set.clear()}
  function object(file,set){const url=URL.createObjectURL(file);set.add(url);return url}
  function showSheet(title,html){
   if(panel.open)return;
   panel.innerHTML=`<div class="nt-head"><h2 id="ntTitle">${esc(title)}</h2>${button('dismiss','close','إغلاق')}</div>${html}`;
   panel.showModal();
  }
  function dismiss(){
   if(saving)return;
   speech?.cancel();
   releaseOwner?.();releaseOwner=null;
   formMedia?.dispose();formMedia=null;
   panel.close();panel.replaceChildren();reflect();
  }
  function preview(src){
   showSheet('الصورة المرفقة','<img class="nt-full" alt="صورة المهمة">');
   p('img').src=src;
  }
  // A voice recording or image can be the entire task. No text is required.
  function compose(container,model){
   const q=s=>container.querySelector(s),pick=q('.nt-picker'),voiceBtn=q('[data-act=mic]'),urls=new Set();
   const info=q('.nt-msg'),send=q('[type=submit]'),tiles=q('.nt-tray');
   const wave=window.NaseemTaskWave?.mount({container:q('.nt-wave')});
   const field=q('textarea'),bar=q('.nt-asr'),skip=q('[data-act=skip]');
   model.spoken ||= new Set();
   let disposed=false,busy=false,processing=false;
   skip.onclick=()=>speech?.cancel();
   function update(){
    send.disabled=busy||processing||saving;
    pick.disabled=voiceBtn.disabled=saving||processing;
    q('[data-act=image]').disabled=saving||busy||processing;
    for(const remove of tiles.querySelectorAll('button'))remove.disabled=saving||busy||processing;
   }
   function draw(){
    revoke(urls);tiles.replaceChildren();
    model.files.forEach((file,i)=>{
     const item=document.createElement('div'),audio=file.type.startsWith('audio/');
     const el=document.createElement(audio?'audio':'img');
     if(audio)el.controls=true;else el.alt='صورة مرفقة';
     el.src=object(file,urls);
     item.innerHTML=button('remove','close',audio?'إزالة التسجيل':'إزالة الصورة');
     item.firstChild.onclick=()=>{if(!saving&&!processing&&!busy){model.op=null;model.spoken.delete(file);model.files.splice(i,1);info.textContent='';draw()}};
     item.prepend(el);tiles.append(item);
    });
   }
   function add(file){
    if(disposed)return;
    if(model.files.length>=5||file.size+model.files.reduce((s,f)=>s+f.size,0)>maxSize){
     info.textContent='حد المرفقات 5 ملفات بمجموع 5 ميغابايت.';return;
    }
    model.op=null;model.files.push(file);draw();return true;
   }
   async function attachVoice(file){
    if(!add(file)||!speech)return;
    info.textContent='';processing=true;bar.hidden=false;update();
    try{
     const written=await speech.run(file,state=>{bar.firstChild.textContent=progressText(state)});
     if(disposed||!live())return;
     const full=[field.value.trimEnd(),written].filter(Boolean).join('\n');
     if(full.length>field.maxLength){
      info.textContent='النص طويل. احفظ التسجيل ثم اختر «تحويل إلى نص» من المحادثة.';return;
     }
     field.value=full;model.spoken.add(file);
     field.dispatchEvent(new Event('input',{bubbles:true}));
     if(field.name==='work')field.rows=Math.min(6,Math.max(2,Math.ceil(full.length/30)));
     info.textContent='راجع النص وعدله عند الحاجة.';
    }catch(e){
     if(!disposed)info.textContent=failure(e)+' يمكنك كتابة المطلوب أو حفظ الصوت.';
    }finally{
     if(!disposed){processing=false;bar.hidden=true;update()}
    }
   }
   const voice=window.NaseemTaskVoice.mount({button:voiceBtn,wave,onFile:attachVoice,onStatus:t=>{
    info.setAttribute('aria-live',voiceBtn.dataset.recording?'off':'polite');info.textContent=t;
   },onBusy:b=>{busy=b;update()}});
   q('[data-act=image]').onclick=()=>pick.click();
   pick.onchange=async()=>{
    const files=[...pick.files];pick.value='';info.textContent='';
    processing=true;update();
    for(const file of files){
     if(disposed)break;
     try{add(await photo(file))}catch{info.textContent='تعذر فتح الصورة. اختر صورة أخرى.'}
    }
    processing=false;update();
   };
   draw();update();
   return {update,get busy(){return processing||busy},dispose(){disposed=true;if(!bar.hidden)speech?.cancel();voice.dispose();revoke(urls)}};
  }
  function showMedia(btn,file){
   btn.onclick=async()=>{
    if(!active()||btn.disabled)return;
    btn.disabled=true;btn.textContent='جار الفتح…';
    try{
     const bytes=await io.readFile(file);
     if(!active()||!btn.isConnected)return;
     const audio=/^audio\/[\w.+-]+$/.test(file.type);
     if(!audio&&!/^image\/(jpeg|png|webp|gif)$/.test(file.type))throw Error('type');
     const src=object(new Blob([bytes],{type:file.type}),media);
     if(audio){
      const player=document.createElement('audio');player.controls=true;player.src=src;
      player.setAttribute('aria-label','تسجيل المهمة');
      player.onerror=()=>{const a=document.createElement('a');a.href=src;a.download=file.name;a.textContent='تنزيل التسجيل للتشغيل';player.replaceWith(a)};
      btn.replaceWith(player);player.play().catch(()=>{});
     }else{
      const image=new Image();image.alt='صورة المهمة';image.src=src;
      btn.replaceChildren(image);btn.onclick=()=>preview(src);btn.disabled=false;
      btn.setAttribute('aria-label','تكبير الصورة');preview(src);
     }
    }catch{btn.textContent='تعذر الفتح · أعد المحاولة';btn.disabled=false}
   };
  }
  // Old audio stays in the original encrypted record. Only an approved text is persisted.
  async function writeExisting(i,j){
   const t=current(),file=t?.messages?.[i]?.files?.[j];
   if(!speech||!file?.type.startsWith('audio/')||file.transcript||saving||composer?.busy||panel.open)return;
   showSheet('نص التسجيل',`<form class="nt-share nt-transcript">
    <span role="status">جار فتح التسجيل…</span>
    <textarea aria-label="نص التسجيل" dir="auto" rows="5" required maxlength="5000" hidden></textarea>
    <button type="submit" class="nt-green" hidden>حفظ النص</button></form>`);
   const form=p('form'),status=p('[role=status]'),text=p('textarea'),save=p('[type=submit]');
   const visible=()=>active()&&panel.open&&form.isConnected;
   try{
    const bytes=await io.readFile(file);
    if(!visible())return;
    const result=await speech.run(new Blob([bytes],{type:file.type}),state=>{status.textContent=progressText(state)});
    if(!visible())return;
    const rename=i===0&&t.work==='تكليف صوتي';
    status.textContent=rename?'راجع النص. سيصبح عنوان المهمة عند الحفظ.':'راجع النص وعدله عند الحاجة.';
    text.value=result;text.hidden=save.hidden=false;
    const model={};
    text.oninput=()=>model.op=null;
    form.onsubmit=e=>{
     e.preventDefault();
     const value=text.value.trim();
     if(!visible()||saving||!value)return;
     const record=update(t,rename?{work:titleFor(value)}:{},[]);
     const m=record.messages[i],files=[...m.files];
     files[j]={...file,transcript:value,transcribedBy:me};
     record.messages[i]={...m,files};
     commit(record,[],model,status,()=>{dismiss();select(t.id)});
    };
   }catch(e){if(visible())status.textContent=failure(e)+' التسجيل الأصلي محفوظ.'}
  }
  function attachment(m,i,j,file){
   const audio=file.type.startsWith('audio/');
   let html=`<button type="button" class="nt-file" data-i="${i}" data-j="${j}">${audio?icon('mic')+'تشغيل التسجيل':icon('image')+'فتح الصورة'}</button>`;
   if(audio&&file.transcript)html+='<p dir="auto">'+esc(file.transcript)+'</p>';
   else if(audio&&speech&&!m.spoken?.includes(j))html+=`<button type="button" class="nt-convert-audio" data-act="transcribe" data-i="${i}" data-j="${j}">${icon('spark')}تحويل إلى نص</button>`;
   return html;
  }
  function bubble(m,i){
   const own=m.by===me;
   return `<article class="nt-bubble ${own?'nt-own':''}"><b>${esc(m.by)}</b>
    ${m.quote?'<blockquote>'+esc(m.quote)+'</blockquote>':''}
    ${m.text?'<p dir="auto">'+esc(m.text)+'</p>':''}
    ${(m.files||[]).map((file,j)=>attachment(m,i,j,file)).join('')}
    <div class="nt-time"><time>${clock(Date.parse(m.at))}</time>${button('reply','reply','رد على التعليق').replace('<button','<button data-index="'+i+'"')}</div></article>`;
  }
  function source(t){
   const holder=$('.nt-source');
   if(!holder)return;
   const note=t.note;
   if(!sources.has(note))sources.set(note,io.source(note));
   sources.get(note).then(item=>{
    if(!active()||!holder.isConnected)return;
    holder.innerHTML=`<summary>ملاحظة التطوير · ${esc(item.zone)}</summary><p>${esc(item.text)}</p>`;
    for(const file of item.attachments){
     const b=document.createElement('button');b.textContent=file.name;b.type='button';
     b.onclick=()=>io.sourceFile(file);holder.append(b);
    }
   }).catch(()=>{sources.delete(note);holder.textContent='تعذر تحميل الملاحظة الأصلية.'});
  }
  function showNote(n){
   thread.innerHTML=`<div class="nt-head">${button('back','back','قائمة المهام','nt-back')}
     <span class="nt-avatar nt-kind-summary">${icon('summary')}</span><strong class="nt-heading">ملاحظة تطوير</strong>${close}</div>
    <div class="nt-log"><div class="nt-day">${date(Date.parse(n.iso))} · ${hijri(Date.parse(n.iso))}</div>
    <article class="nt-bubble ${n.author===me?'nt-own':''}"><b>${esc(n.author)} · ${esc(n.zone)}</b>
     <p dir="auto">${esc(n.text)}</p><div class="nt-note-files"></div>
     <div class="nt-time">${clock(Date.parse(n.iso))}</div></article>
    </div><div class="nt-actions nt-convert">${n.unavailable?'تعذر فتح الملاحظة':button('convert','user','إسناد كمهمة','nt-green','إسناد كمهمة')}</div>`;
   for(const file of n.attachments){
    const btn=document.createElement('button');btn.type='button';btn.textContent=file.name;
    btn.onclick=()=>io.sourceFile(file);$('.nt-note-files').append(btn);
   }
  }
  function taskMenu(){
   if(!io.removeTask)return button('edit','edit','تعديل المهمة');
   return `<div class="nt-tools">
    <button type="button" data-act="more" aria-label="خيارات المهمة" title="خيارات المهمة" aria-expanded="false" aria-controls="ntMenu">${icon('more')}</button>
    <div class="nt-menu" id="ntMenu" hidden>
     ${button('edit','edit','تعديل المهمة','','تعديل المهمة')}
     ${button('delete','trash','حذف المهمة','','حذف المهمة')}
    </div></div>`;
  }
  function menu(open){
   const box=$('.nt-menu');
   if(!box)return;
   box.hidden=!open;
   $('[data-act=more]').setAttribute('aria-expanded',String(open));
  }
  function askDelete(t){
   if(!active()||!io.removeTask||!t||t.source||panel.open||saving)return;
   if(composer?.busy){$('.nt-msg').textContent='أنهِ التسجيل أو تجهيز المرفقات أولا.';return}
   if(loading||t.rev!==version){reflect();return}
   const rev=t.rev;
   showSheet('حذف المهمة؟',`<div class="nt-remove">
    <strong dir="auto">${esc(t.work)}</strong>
    <p>ستختفي المهمة ومحادثتها من قائمة الفريق.${t.note?' تبقى ملاحظة التطوير الأصلية ومرفقاتها.':''}</p>
    <div class="nt-msg" role="alert"></div>
    <div class="nt-footer">${button('cancel-delete',null,'إلغاء','','إلغاء')}${button('confirm-delete','trash','حذف المهمة','','حذف المهمة')}</div></div>`);
   const cancel=p('[data-act=cancel-delete]'),confirm=p('[data-act=confirm-delete]'),error=p('.nt-msg');
   cancel.onclick=dismiss;cancel.focus();
   confirm.onclick=async()=>{
    if(!active()||saving||!confirm.isConnected||confirm.disabled)return;
    let removed=false,conflict=false;
    error.textContent='جار الحذف…';lockForms(true);
    try{
     if(id!==t.id||current()?.rev!==rev||t.rev!==rev)throw Error('conflict');
     await io.removeTask(t);removed=true;
    }catch(e){
     if(!active())return;
     if(navigator.onLine&&e.message!=='lock'){
      try{if(io.readCurrent)await io.readCurrent(t.id);else await io.read()}catch{}
     }
     removed=io.removedRev?.(t.id)>rev;
     conflict=e.message==='conflict'||current()?.rev!==rev;
     error.textContent=conflict?'تغيرت المهمة. راجع آخر تحديث ثم أعد المحاولة.':
      e.message==='lock'?'انتهت صلاحية الحذف.':!navigator.onLine||e.message==='offline'?'لا يوجد اتصال. أعد المحاولة عند عودة الإنترنت.':'تعذر تأكيد الحذف. أعد المحاولة.';
    }finally{
     if(active()){
      lockForms(false);$('.nt-digest').disabled=loading||!!$('.nt-notice').textContent;
      if(removed){
       drafts.delete(t.id);id='';version=null;dismiss();select('');
       const msg=$('.nt-feedback');
       msg.textContent='تم حذف المهمة';clearTimeout(feedbackTimer);
       feedbackTimer=setTimeout(()=>{msg.textContent=''},3000);
       ($('.nt-inbox button')||$('.nt-list [data-act=reload]')).focus({preventScroll:true});
      }else if(conflict){confirm.disabled=true;cancel.focus()}
     }
    }
   };
  }
  function drawThread(){
   const t=current();
   composer?.dispose();composer=null;revoke(media);
   dlg.classList.toggle('nt-show',!!t);
   if(!t){
    thread.innerHTML=`<div class="nt-empty">${icon('chat')}<b>مهام النسيم</b><span>${list().length?'اختر مهمة لمتابعتها':'اكتب التكليف أو سجله بصوتك'}</span></div>`;
    return;
   }
   version=t.rev;
   if(t.source)return showNote(t.source);
   const pending=drafts.get(t.id);
   if(pending?.op&&t.messages?.some(m=>m.op===pending.op))drafts.delete(t.id);
   const messages=t.messages||[],model=draft(),kind=avatar(t);
   let prior='';
   function divider(at){
    const d=day(at);
    if(prior===d)return '';
    prior=d;
    return `<div class="nt-day">${d===today()?'اليوم · ':''}${date(noon(d))} · ${hijri(noon(d))}</div>`;
   }
   const start=t.created||t.updated;
   const history=divider(start)+`<div class="nt-event">${esc(t.origin||'متابعة المهمة · '+t.by)} · ${clock(Date.parse(start))}</div>`+
    (t.note?'<details class="nt-source"><summary>ملاحظة التطوير</summary></details>':'')+
    messages.map((m,i)=>divider(m.at)+(m.event?`<div class="nt-event">${esc(m.event)} · ${clock(Date.parse(m.at))}</div>`:bubble(m,i))).join('');
   thread.innerHTML=`<div class="nt-head">${button('back','back','قائمة المهام','nt-back')}
     <span class="nt-avatar nt-kind-${kind}">${icon(kind)}</span><button class="nt-heading" data-act="edit"><strong>${esc(t.work)}</strong></button>
     ${taskMenu()}${close}</div>
    <div class="nt-meta">${button('assign','user','إسناد المهمة','',t.owner)}
    ${button('due','calendar','تاريخ الإنجاز',late(t)?'nt-late':'',(late(t)?'متأخرة · ':'')+when(t.due))}
    <select aria-label="حالة المهمة" data-tone="${esc(t.state)}">${options(t.state)}</select></div>
    <div class="nt-log" role="log" aria-label="سجل المهمة">${history}</div>
    <div class="nt-actions">${button('share','spark','صياغة رسالة واتساب','nt-suggest','رسالة واتساب')}
     ${t.state==='done'?button('again','refresh','إعادة فتح المهمة','','إعادة الفتح'):button('done','check','إكمال المهمة','','تم الإنجاز')}</div>
    <form class="nt-compose">
     <div class="nt-reply" hidden><span></span>${button('clear','close','إلغاء الرد')}</div>${tray}
     <div class="nt-bottom"><div class="nt-field">${editorTools()}<textarea rows="1" dir="auto" aria-label="تعليق" placeholder="اكتب تعليقا…" maxlength="1600"></textarea></div>
     <button type="submit" aria-label="إضافة التعليق" class="nt-green">${icon('send')}</button></div>
    </form>`;
   const log=$('.nt-log'),form=$('.nt-compose'),text=$('textarea'),stage=$('.nt-meta select');
   source(t);
   log.querySelectorAll('.nt-file').forEach(b=>showMedia(b,messages[b.dataset.i].files[b.dataset.j]));
   log.scrollTop=log.scrollHeight;
   composer=compose(form,model);
   text.value=model.text;
   text.oninput=()=>{
    model.op=null;model.text=text.value;text.style.height='auto';text.style.height=Math.min(102,text.scrollHeight)+'px';
   };
   stage.onchange=()=>change(stage.value);
   form.onsubmit=e=>{e.preventDefault();sendComment()};
   text.onkeydown=e=>{
    if(e.key==='Enter'&&!e.shiftKey&&!e.isComposing&&matchMedia('(pointer:fine)').matches){e.preventDefault();form.requestSubmit()}
   };
   displayReply();
  }
  function displayReply(){
   const block=$('.nt-reply'),q=draft().quote;
   block.hidden=!q;block.querySelector('span').textContent=q||'';
  }
  function options(state='open'){
   return Object.entries(states).map(([k,v])=>`<option value="${k}" ${k===state?'selected':''}>${v}</option>`).join('');
  }
  function select(k){
   if(saving||composer?.busy)return;
   id=k;rows();drawThread();
  }
  function lockForms(value){
   saving=value;
   for(const host of [dlg,panel])host.querySelectorAll('input,button,textarea,select').forEach(el=>el.disabled=value);
   composer?.update();formMedia?.update();
  }
  // Keep a stable operation id for each in-flight comment. A confirmed retry must
  // not duplicate the same recording, even after a dropped server response.
  async function commit(record,files,model,error,done){
   if(!live()||saving)return;
   const op=model.op ||= uid();
   record.operation=op;
   if(record.messages?.at(-1)&&files.length)record.messages.at(-1).op=op;
   const accepted=()=>{const t=get(record.id);return t&&(t.operation===op||t.messages?.some(m=>m.op===op))};
   error.textContent='جار الحفظ…';lockForms(true);
   let saved=false;
   try{
    if(accepted()){saved=true;return}
    if(!navigator.onLine)throw Error('offline');
    const before=get(record.id);
    if((before?.rev||io.removedRev?.(record.id)||0)!==(record.rev||0))throw Error('conflict');
    await io.save(record,files);saved=true;
   }catch(e){
    if(!live())return;
    if(e.message==='conflict'){
     try{await io.read()}catch{}
     if(!live())return;
     if(accepted())saved=true;
     else if(record.rev){
      error.textContent=panel.open?'عدّل شخص آخر هذه المهمة. راجع التحديث ثم أعد التعديل.':'تغيرت المهمة. راجع التحديث ثم أعد الإرسال.';
      if(!panel.open){
       lockForms(false);rows();drawThread();
       if($('.nt-msg'))$('.nt-msg').textContent=error.textContent;
      }
     }else error.textContent=record.note?'تم إنشاء مهمة لهذه الملاحظة. أغلق النافذة وحدّث المهام.':'حفظت نسخة سابقة. افتح المهمة لمراجعتها وتعديلها.';
    }else error.textContent=navigator.onLine?'تعذر تأكيد الحفظ. أعد المحاولة.':'لا يوجد اتصال. أعد المحاولة عند عودة الإنترنت.';
   }finally{
    if(live()){lockForms(false);$('.nt-digest').disabled=loading||!!$('.nt-notice').textContent;if(saved){error.textContent='';done()}}
   }
  }
  function update(t,patch,extra){
   return {...t,created:t.created||t.updated,origin:t.origin||'متابعة المهمة · '+t.by,
    ...patch,by:me,updated:new Date().toISOString(),messages:[...(t.messages||[]),...extra]};
  }
  function change(state){
   const t=current();
   if(!t||saving)return;
   if(composer?.busy){$('.nt-meta select').value=t.state;return}
   if(t.state===state)return;
   const m={by:me,event:me+' غيّر الحالة إلى «'+states[state]+'»',at:new Date().toISOString()};
   $('.nt-meta select').value=t.state;
   commit(update(t,{state},[m]),[],{},$('.nt-msg'),()=>select(id));
  }
  const spoken=model=>model.files.flatMap((file,i)=>model.spoken?.has(file)?[i]:[]);
  function sendComment(){
   const t=current(),model=draft(),error=$('.nt-msg');
   if(!t||saving||composer?.busy)return;
   if(!model.text.trim()&&!model.files.length){error.textContent='اكتب تعليقا أو أرفق صورة أو تسجيلا.';return}
   const msg={by:me,at:new Date().toISOString(),text:model.text.trim(),spoken:model.text.trim()?spoken(model):[],quote:model.quote||'',op:model.op ||= uid()};
   commit(update(t,{},[msg]),model.files,model,error,()=>{drafts.delete(id);select(id)});
  }
  function editor(t=null,note=null,focus='work'){
   if(!live()||panel.open||saving||composer?.busy)return;
   const model={files:[]};
   showSheet(t?'تعديل المهمة':note?'إسناد كمهمة':'مهمة جديدة',`<form class="nt-editor">
    ${note?.text.length>180?'<p class="nt-parent">'+esc(note.text)+'</p>':''}
    <div><label for="ntWork">المطلوب</label><div class="nt-field"><textarea id="ntWork" dir="auto" name="work" maxlength="${t?180:5000}" rows="2" placeholder="${t?'اكتب المهمة':'اكتب المهمة أو سجلها بصوتك'}"></textarea>${t?'':editorTools()}</div></div>
    ${tray}
    <div class="nt-owner"><label for="ntOwner">المسؤول</label><input id="ntOwner" name="owner" required maxlength="80" placeholder="اختر من الفريق أو اكتب اسما" autocomplete="off"></div>
    <div class="nt-split"><label>موعد الإنجاز<input type="date" name="due" min="1900-01-01" max="9999-12-31"></label>
    <label>الحالة<select name="stage">${options(t?.state)}</select></label></div>
    <div class="nt-quick">${button('today',null,'اليوم','','اليوم')}${button('tomorrow',null,'غدا','','غدا')}${button('nodate',null,'دون موعد','','دون موعد')}</div>
    <div class="nt-footer"><span>يراها مديرو النسيم</span><button type="submit" class="nt-green">${icon('check')}حفظ المهمة</button></div>
   </form>`);
   const form=p('form'),f=k=>form.elements.namedItem(k),error=p('.nt-msg');
   form.oninput=()=>model.op=null;
   const names=[...new Set([me,...list().flatMap(r=>[r.owner,r.by]),note?.author,...io.names()].filter(Boolean))];
   f('work').value=t?.work||note?.text.slice(0,180)||'';
   f('owner').value=t?t.owner:note?'':me;f('due').value=t?.due||'';
   releaseOwner=window.NaseemTaskOwner?.mount({input:f('owner'),people:io.people(),other:names,me});
   if(!t)formMedia=compose(form,model);
   if(t||note||!small())f(focus).focus();
   for(const kind of ['today','tomorrow','nodate'])p('[data-act='+kind+']').onclick=()=>{
    model.op=null;f('due').value=kind==='today'?today():kind==='tomorrow'?new Date(noon(today())+86400000).toISOString().slice(0,10):'';
   };
   form.onsubmit=async e=>{
    e.preventDefault();
    if(saving||!live()||formMedia?.busy)return;
    const owner=f('owner').value.trim(),due=f('due').value,state=f('stage').value;
    const full=f('work').value.trim();
    if(full.length>180&&!model.files.some(f=>f.type.startsWith('audio/'))){error.textContent='اختصر المطلوب إلى 180 حرفا.';return}
    const work=titleFor(full)||(model.files.length?(model.files.some(file=>file.type.startsWith('audio/'))?'تكليف صوتي':'مهمة بالصور'):'');
    if(!work||!owner){error.textContent=work?'اختر المسؤول أو اكتب اسمه.':'اكتب المطلوب أو أرفق تسجيلا أو صورة.';return}
    const at=new Date().toISOString(),patch={work,owner,due,state};
    let record;
    if(t){
     const changes=[];
     if(t.work!==work)changes.push('تعديل المطلوب من «'+t.work+'» إلى «'+work+'»');
     if(t.owner!==owner)changes.push('الإسناد إلى '+owner);
     if(t.due!==due)changes.push(due?'تحديد الموعد في '+date(noon(due)):'إلغاء الموعد');
     if(t.state!==state)changes.push('الحالة «'+states[state]+'»');
     if(!changes.length){dismiss();return}
     record=update(t,patch,[{by:me,at,event:me+' · '+changes.join(' · ')}]);
    }else{
     model.key ||= io.idFor(note?.id);
     const key=await model.key;
     if(!live()||!form.isConnected||saving)return;
     const origin=me+' · إسناد إلى '+owner+(due?' · '+date(noon(due)):'')+(state==='open'?'':' · '+states[state]);
     record={id:key,kind:note?'developmentTask':'teamTask',note:note?.id,...patch,origin,created:at,updated:at,by:me,
      messages:model.files.length?[{by:me,at,text:full.length>180||model.spoken?.size?full:'',spoken:full?spoken(model):[]}]:[]};
     if(note){
      model.baseRev??=io.removedRev?.(key)||0;
      record.rev=model.baseRev;
     }
    }
    await commit(record,model.files,model,error,()=>{
     dismiss();filter='';search.value='';
     if(!active())open(record.id);else select(record.id);
    });
   };
  }
  function share(t){
   if(saving||composer?.busy||panel.open)return;
   const todayLocal=today(),lateRows=list().filter(r=>writer.late(r,todayLocal));
   const owners=[...new Set(lateRows.map(t=>t.owner))];
   let variant=0;
   const empty=!t&&!lateRows.length;
   showSheet(t?'مساعد النسيم':'ملخص اليوم',empty?`<div class="nt-empty">${icon('check')}<b>لا توجد مهام متأخرة اليوم</b>${date(noon(todayLocal))}</div>`:
    `<div class="nt-share">
      ${t?`<div class="nt-rewrite"><b></b>${button('rewrite','refresh','صياغة أخرى','','صياغة أخرى')}</div>`:
       `<label>المهام المتأخرة<select aria-label="المسؤول"><option value="">كل المسؤولين</option>${owners.map(o=>'<option>'+esc(o)+'</option>').join('')}</select></label>`}
      <textarea aria-label="نص رسالة واتساب" rows="7"></textarea>
      <small>راجع النص ثم اختر الشخص أو القروب في واتساب. تتم مشاركة النص فقط.</small>
      <div class="nt-share-links"><a class="nt-green" data-primary rel="noopener noreferrer">${icon('whats')}فتح واتساب</a>
      <a data-alt rel="noopener noreferrer"></a></div>
     </div>`
   );
   if(empty)return;
   const text=p('textarea'),main=p('[data-primary]'),other=p('[data-alt]');
   function link(a,url){
    if(!text.value.trim()){a.removeAttribute('href');a.setAttribute('aria-disabled','true');return}
    a.href=url;a.removeAttribute('aria-disabled');a.target=url.startsWith('https:')?'_blank':'_self';
   }
   function links(){
    const {preferred,universal,native}=writer.links(text.value);
    link(main,preferred);link(other,preferred===native?universal:native);
    other.textContent=preferred===native?'فتح عبر المتصفح':'فتح التطبيق مباشرة';
   }
   function rewrite(){
    if(t){
     const d=writer.draft(t,todayLocal,variant++);
     p('.nt-rewrite b').textContent=d.intent;
     text.value=d.text;
    }else{
     const who=p('select').value;
     text.value=writer.digest(lateRows.filter(r=>!who||r.owner===who),todayLocal);
    }
    links();
   }
   text.oninput=links;
   if(t)p('[data-act=rewrite]').onclick=rewrite;
   else p('select').onchange=rewrite;
   rewrite();
  }
  function reflect(){
   if(!active()||saving||loading||panel.open||composer?.busy)return;
   if(id&&!current()){drafts.delete(id);id='';version=null;drawThread()}
   if(id.startsWith('note-'))id=current()?.id||'';
   rows();
   if(current()?.rev!==version&&id){
    const writing=document.activeElement===$('textarea');
    drawThread();
    if(writing)$('textarea')?.focus({preventScroll:true});
   }
  }
  async function load(requested){
   if(loading||saving||!active()||composer?.busy)return;
   const ticket=turn;
   loading=true;status('جار تحديث المهام…');
   $('.nt-digest').disabled=true;
   try{
    const [main,posts]=await Promise.allSettled([io.read(),io.readNotes()]);
    if(!active()||ticket!==turn)return;
    notesError=posts.status==='rejected';
    if(!notesError)for(const note of posts.value)notes.set(note.id,note);
    if(main.status==='rejected')throw main.reason;
    status('');
   }catch{
    if(active()&&ticket===turn)status('تعذر التحديث. تحقق من الاتصال واضغط زر التحديث.');
   }finally{
    if(active()&&ticket===turn){
     loading=false;$('.nt-digest').disabled=!!$('.nt-notice').textContent;
     if(!id&&!panel.open&&!saving){
      const key=get(requested)?.id||(!small()?list()[0]?.id:'');
      if(key)select(key);
     }
     reflect();
    }
   }
  }
  function open(requested=''){
   if(!live()||dlg.open)return;
   id=filter=search.value='';turn++;loading=false;
   dlg.showModal();
   if(requested&&get(requested))id=requested;
   load(requested);rows();drawThread();
   resize=()=>{
    if(!active()||!window.visualViewport)return;
    const vv=window.visualViewport;
    dlg.style.setProperty('--nt-screen',vv.height+'px');
    dlg.style.setProperty('--nt-top',vv.offsetTop+'px');
   };
   resize();window.visualViewport?.addEventListener('resize',resize);
   window.visualViewport?.addEventListener('scroll',resize);
   timer=setInterval(()=>{
    if(document.hidden||panel.open||composer?.busy||saving)return;
    if(id&&io.readCurrent&&navigator.onLine){
     const ticket=turn;
     io.readCurrent(id).then(()=>{if(ticket===turn)reflect()}).catch(()=>{});
    }else reflect();
   },45000);
  }
  function clear(){
   turn++;loading=false;clearInterval(timer);
   clearTimeout(feedbackTimer);$('.nt-feedback').textContent='';
   if(resize){
    window.visualViewport?.removeEventListener('resize',resize);
    window.visualViewport?.removeEventListener('scroll',resize);
   }
   composer?.dispose();composer=null;revoke(media);id='';version=null;
   thread.replaceChildren();inbox.replaceChildren();sources.clear();notes.clear();
   if(dlg.open)dlg.close();
  }
  function closeChat(){
   if(saving)return;
   if(composer?.busy)composer.dispose();
   clear();
  }
  dlg.oncancel=e=>{
   e.preventDefault();
   if($('.nt-menu:not([hidden])')){menu(false);$('[data-act=more]').focus();return}
   closeChat();
  };
  panel.oncancel=e=>{e.preventDefault();dismiss()};
  panel.onclick=e=>{if(e.target.closest('[data-act=dismiss]'))dismiss()};
  dlg.onclick=e=>{
   const b=e.target.closest('button');
   if(!saving&&b?.dataset.act==='more'&&$('.nt-menu'))return menu($('.nt-menu').hidden);
   menu(false);
   if(!b||saving)return;
   const {act,tabkey,task}=b.dataset;
   if(tabkey!=null){filter=tabkey;rows();return}
   if(task)return select(task);
   switch(act){
    case 'close':return closeChat();
    case 'reload':return load();
    case 'note':if(!composer?.busy)io.addNote();return;
    case 'convert':{
     const t=current();
     if(t?.source)return editor(null,t.source,'owner');
     if(t)select(t.id);
     return;
    }
    case 'new':return editor();
    case 'back':select('');return load();
    case 'edit':return editor(current());
    case 'delete':return askDelete(current());
    case 'assign':return editor(current(),null,'owner');
    case 'due':return editor(current(),null,'due');
    case 'done':return change('done');
    case 'again':return change('open');
    case 'transcribe':return writeExisting(Number(b.dataset.i),Number(b.dataset.j));
    case 'share':return share(current());
    case 'digest':return share(null);
    case 'reply':{
     const m=current().messages[b.dataset.index];
     draft().op=null;draft().quote=m.by+' · '+hint(m).slice(0,140);displayReply();$('textarea').focus();return;
    }
    case 'clear':draft().op=null;draft().quote='';displayReply();return;
   }
  };
  search.oninput=rows;
  trigger.onclick=()=>open();
  return {open,create:note=>editor(null,note,'owner'),reflect,posted(note){
   if(!active())return;
   notes.set(note.id,note);filter='';search.value='';inbox.scrollTop=0;select(noteKey(note.id));
  },dispose(){
   dead=true;speech?.dispose();io.onRefresh?.(null);saving=false;dismiss();clear();drafts.clear();
   trigger.onclick=null;trigger.hidden=true;panel.remove();dlg.remove();
  }};
 }
 return {mount,inboxItems};
})();
