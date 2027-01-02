// Same-origin fixtures only. This harness never loads auth, storage or the
// field transport. All decisions and encrypted invitations live in memory.
const q=s=>document.querySelector(s);
if(q('#report')){
 for(const width of [390,1366]){
  const card=document.createElement('article');
  card.innerHTML='<h2>'+(width===390?'الجوال':'الكمبيوتر')+' · '+width+' px</h2><output>جار الاختبار…</output><details><summary>معاينة تجريبية</summary><section></section></details>';
  const frame=document.createElement('iframe'),result=card.querySelector('output');
  frame.width=width;frame.height=width===390?844:768;frame.title=card.querySelector('h2').textContent;
  const finish=(pass,message)=>{result.toggleAttribute('data-failed',!pass);result.textContent=(pass?'PASS · ':'FAIL · ')+message};
  const timeout=setTimeout(()=>finish(false,'لم يكتمل تحميل الاختبار'),30000);
  window.addEventListener('message',e=>{
   if(e.origin!==location.origin||e.source!==frame.contentWindow||e.data?.kind!=='test-count')return;
   clearTimeout(timeout);finish(e.data.pass,e.data.message);
   if(e.data.pass)card.querySelector('details').open=false;
  });
  frame.src='branch-frame.html?v=4';
  card.querySelector('section').append(frame);
  // Keep the responsive layout measurable while testing.
  card.querySelector('details').open=true;
  q('#report').append(card);
 }
}else{
 const checks=[];
 const report=(pass,message)=>parent.postMessage({kind:'test-count',pass,message},location.origin);
 try{await run((ok,title)=>{if(!ok)throw Error(title);checks.push(title)});report(true,checks.join(' · '))}
 catch(e){report(false,e.message+' ('+checks.length+')')}
}
async function run(check){
 const {applyRetailGuide,taskKey,randomId,seal,unseal,unpackTask,cleanPayload}=await import('../count/format.js?v=4.6.0');
 const {guardPicker,toASCII,entryMessage}=await import('../count/entry.js?v=1');
 const {mountRetail}=await import('../count/retail.js?v=10');
 const {mountDirectory}=await import('../product-directory.js?v=1');
 const click=s=>q(s).click(),tick=()=>new Promise(resolve=>setTimeout(resolve,0));
 const fill=(s,value)=>{q(s).value=value;q(s).dispatchEvent(new Event('input',{bubbles:true}))};
 const fits=()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1);
 const name='سدر تجريبي مركن 39',site='الخيف';
 const k={productId:'9100002',serial:'KN009900',name,barcode:''};
 const s={productId:'9100001',serial:'PR009900',name,barcode:''};
 const key=await taskKey(randomId()),id=randomId();
 const roundTrip=async(purpose,value)=>unseal(key,purpose+id,await seal(key,purpose+id,value));
 const task=unpackTask(await roundTrip('task/',{site,retail:true,rows:[],products:[s]}));
 applyRetailGuide(task,await roundTrip('guide/',{kind:'retail-v2',site,products:[k]}));
 const text={worker:'الاسم',date:'التاريخ',qty:'الكمية',send:'إرسال الجرد',review:'البنود',confirm:'تأكيد',back:'رجوع',sending:'جار الإرسال…'};
 let saved,submitted,lang=0;
 const ui=mountRetail({task,t:n=>text[n]||n,locale:()=>lang,today:()=>'2025-01-01',clean:v=>v.trim(),digits:toASCII,number:String,
  saveDraft:async(_,data)=>{saved=data},sendCount:async(_,data)=>{submitted=cleanPayload(task,data)},syncState:()=>{},getError:String});
 const history=[{kind:'initial',time:0,total:10},{kind:'add',time:1,total:13}];
 ui.start({worker:'اختبار',rows:[{...s,qty:'13',pot:''}],retailHistory:{['id:'+s.productId]:history}});
 await document.fonts.ready;
 check(fits()&&q('.rt-legacy button')&&q('.rt-legacy').textContent.includes('13'),'استعادة المسودة');
 fill('#rt-product',s.serial);check(!q('#rt-results button'),'عزل دليل الشرائع');
 fill('#rt-product',k.productId);check(q('#rt-results small')?.textContent.includes(k.serial),'بحث رقم دفترة');
 fill('#rt-product','');click('.rt-send button');check(!q('.rt-review').open,'منع إرسال رقم قديم');
 click('.rt-legacy button');click('.rt-suggestions button');
 check(fits()&&q('.rt-editor [name=qty]').value==='13','تحديد الصنف');
 click('.rt-editor [type=submit]');await tick();
 check(saved?.rows[0].serial===k.serial&&saved.retailHistory['id:'+k.productId]?.length===2,'حفظ الدفعات');
 lang=3;document.documentElement.lang='bn';ui.language();
 fill('#rt-product','সিদ্র');
 check(q('#rt-results small')?.textContent.includes(k.serial),'بحث بنغالي عن سدر');
 fill('#rt-product','৯১০০০০২');
 check(q('#rt-results small')?.textContent.includes(k.serial),'رقم دفترة بالأرقام البنغالية');
 fill('#rt-product','');
 fill('.rt-fields [name=worker]','মোহাম্মদ');click('.rt-continue');
 check(!q('.rt-review').open&&q('.rt-alert').textContent===entryMessage('bn')&&!submitted,'تنبيه اسم العامل بلغته');
 fill('.rt-fields [name=worker]','اختبار');
 fill('#rt-product','অজানা');click('.rt-new');
 check(q('.rt-editor').open&&!q('.rt-editor [name=name]').value,'فصل البحث عن الاسم');
 fill('.rt-editor [name=name]','অজানা');fill('.rt-editor [name=qty]','৫');
 click('.rt-editor [type=submit]');await tick();
 check(q('.rt-editor').open&&q('.rt-editor [role=alert]').textContent===entryMessage('bn')&&saved.rows.length===1,'منع حفظ اسم غير معتمد باللغة البنغالية');
 click('.rt-editor [data-label=back]');fill('#rt-product','');
 lang=0;document.documentElement.lang='ar';ui.language();
 click('.rt-continue');
 check(q('.rt-review').open&&!submitted&&q('#rt-question').textContent.includes('دفعة جديدة')&&fits(),'تأكيد إرسال الدفعة');
 click('.rt-review .primary');await tick();
 const first=submitted;
 check(first?.batch?.index===1&&first.batch.final===false&&first.rows[0].qty==='13'&&!q('.rt-review').open,'إرسال 13 وحدة');
 const next={worker:first.worker,site,bed:first.bed,date:first.date,rows:[],
  batch:{session:first.batch.session,index:2},batchProgress:{lines:1,units:13}};
 ui.start(next);
 check(fits()&&!q('.rt-progress').hidden&&q('.rt-progress strong').textContent.includes('13')&&
  ['worker','bed','date'].every(field=>q('.rt-fields [name='+field+']').readOnly)&&
  q('.rt-continue').disabled&&!q('.rt-finish').disabled,'متابعة الجرد بنفس البيانات');
 click('#rt-results button');
 check(fits()&&q('.rt-editor [name=qty]').value===''&&q('.rt-repeat').hidden,'عدم تكرار الكمية السابقة');
 fill('.rt-editor [name=qty]','৭');click('.rt-editor [type=submit]');await tick();
 check(saved.batch.index===2&&saved.batchProgress.units===13&&saved.rows[0].qty==='7','حفظ الكمية الإضافية بأرقام إنجليزية');
 click('.rt-finish');
 check(q('.rt-review').open&&fits()&&q('#rt-question').textContent.includes('إنهاء الجرد')&&submitted===first,'تأكيد إنهاء الجرد');
 click('.rt-review .primary');await tick();
 const last=submitted;
 check(last?.rows.length===1&&last.rows[0].qty==='7'&&last.batch.session===first.batch.session&&
  last.batch.index===2&&last.batch.final&&fits(),'إنهاء الجرد بكمية إضافية');
 // Replay the same saved state as a separate scenario: no remaining stock.
 ui.start(next);click('.rt-finish');
 check(fits()&&q('.rt-review').open&&q('#rt-question').textContent.includes('دون كميات'),'تأكيد الإنهاء بلا إضافة');
 click('.rt-review .primary');await tick();
 check(submitted.batch.final&&submitted.batch.index===2&&!submitted.rows.length,'إنهاء دون تكرار الكميات');
 await verifyApprovals(check,k,first,last,submitted);
 {
 const {initPlants,plantPicker}=await import('../count/plants.js?v=4.5.0');
 const {containerPicker}=await import('../count/smart.js?v=4.5.0');
 const sheet=document.createElement('section'),article=document.createElement('article');
 article.id='rows';sheet.append(article);q('main').append(sheet);
 const row={name:'',pot:''},rows=[row];
 initPlants({sheet,getRows:()=>rows,getTask:()=>({rows:[],plants:[]}),getLang:()=>'bn',go(){}});
 const opts={r:row,i:0,lang:'bn',rows,t:k=>k,displayPot:v=>v,dirty(){},onPick(){},field(){
  const label=document.createElement('label');label.append(document.createElement('input'));return label;
 }};
 article.append(guardPicker(plantPicker,opts),guardPicker(containerPicker,opts));
 fill('#plant-0','অজানা');await tick();
 check(q('#rows .plant-use').hidden&&!row.name,'البحث في المزرعة لا يضيف اسما بنغاليا');
 fill('#plant-0','Trial abc 123');await tick();
 check(!q('#rows .plant-use').hidden,'إتاحة اقتراح الاسم بالإنجليزية');
 fill('#pot-0','অজানা');await tick();
 check(!q('#rows .pot-options [data-manual]:not([hidden])')&&q('#rows .pot-empty').textContent===entryMessage('bn'),'منع تسمية وعاء بالبنغالية');
 }
 q('main').remove();
 document.querySelectorAll('[data-field]').forEach(el=>el.disabled=true);
 document.body.className='';
 const sheet=document.createElement('link');sheet.rel='stylesheet';sheet.href='../style.css?v=14-account';
 await new Promise((done,fail)=>{sheet.onload=done;sheet.onerror=()=>fail(Error('تعذر تحميل تنسيق اللوحة'));document.head.append(sheet)});
 const data={khayf:[k],sharai:[s],decisions:[]};
 await mountDirectory(q('#directory'),{load:async()=>data,save:async d=>{data.decisions=[{...d,unifiedId:'TEST-001',by:'مشرف تجريبي'}];return data},
  sync:async()=>({updated:1,unsynced:0})});
 await document.fonts.ready;
 fill('[data-pd=search]',s.serial);
 check(q('[data-pd=approve]')&&fits(),'البحث في الدليل');
 click('[data-pd=approve]');check(q('.pd-dialog').open&&fits()&&!data.decisions.length,'تأكيد المشرف');
 click('[data-pd=confirm]');await tick();
 const decision=data.decisions[0];
 check(decision?.status==='approved'&&decision.khayfId===k.productId&&decision.sharaiId===s.productId&&q('.pd-approved')?.textContent.includes('TEST-001'),'اعتماد الربط');
 check(fits(),'ملاءمة العرض '+innerWidth+'px');
 const {drawReport,approvedAdditions}=await import('../count-additions.js?v=1');
 const testRows=Array.from({length:16},(_,i)=>({name:'نبات تجريبي '+i,proposal:true}));
 const localItems=testRows.map((r,i)=>({...r,localId:i.toString(16).padStart(32,'0')}));
 const request={state:'approved',retail:true,site:'فرع تجريبي',date:first.date,rows:testRows,
  decisions:{localItems,...Object.fromEntries(testRows.map((r,i)=>[i,'accept']))}};
 const reportItems=approvedAdditions(request);
 const canvas=await drawReport(request,reportItems);
 check(reportItems.length===16&&reportItems.every((r,i)=>r.id===localItems[i].localId&&r.name===testRows[i].name)
  &&canvas.height>2000&&!!(await new Promise(resolve=>canvas.toBlob(resolve))),'صورة 16 صنفا تجريبيا بمعرفاتها');
}

// Use the real manager review path with an isolated encrypted inbox per outcome.
async function verifyApprovals(check,product,first,last,empty){
 const {service}=await import('../count-desk.js?v=41');
 const {randomId,taskKey,seal}=await import('../count/format.js?v=4.6.0');
 const {site}=first;
 for(const end of [last,empty]){
  const state={links:[],keys:[],inbox:[]};
  let ledger;
  const storage={
   issue(id,box,priv){state.links.push({id,box,active:true});state.keys.push({id,box:priv})},
   list:()=>structuredClone(state),
   decide(id,status,wire){
    const entry=state.inbox.find(r=>r.id===id);
    if(entry.state!=='pending')throw Error('reviewed');
    entry.state=status;ledger=wire;
   }
  };
  const api=service({active:()=>true,storage,ownerKey:taskKey(randomId()),baseURL:'https://example.invalid/',
   retailSites:[site],branchCatalog:()=>({products:[product],source:site,catalogId:'test'}),
   keyOf:r=>r.productId,stock:()=>({previous:structuredClone(ledger)}),
   prepare:(sub,context,keep)=>({wire:{rows:[...keep,...sub.rows],fieldSubmission:sub.id,
    location:site,date:sub.date,bed:sub.bed,appliedBatches:sub.appliedBatches},done(){}})});
  const {url}=await api.issue({site,retail:true,rows:[],catalogId:'test'});
  const [link,secret]=new URL(url).hash.slice(1).split('.'),key=await taskKey(secret);
  for(const payload of [first,end]){
   const id=randomId(),box=await seal(key,'count/'+link+'/'+id,payload);
   state.inbox.push({id,link,at:new Date().toISOString(),box,state:'pending'});
   const item=(await api.snapshot()).submissions.find(r=>r.id===id);
   if(payload===empty){
    check(item.finishedOnly&&item.state==='finished'&&ledger.rows[0].qty==='13','ثبات الرصيد عند الإنهاء بلا إضافة');
   }else{
    const preview=await api.review(id);
    if(payload===last)check(preview.additive[0]&&preview.previous[0]===13&&ledger.rows[0].qty==='13','انتظار اعتماد المشرف');
    await api.decide(id,'approved',preview.confirmToken,{});
    if(payload===last)check(ledger.rows.length===1&&ledger.rows[0].qty==='20','جمع 13 و7 إلى 20 بعد الاعتماد');
   }
  }
 }
}
