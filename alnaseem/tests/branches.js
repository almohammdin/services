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
  frame.src='branch-frame.html';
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
 const {applyRetailGuide,taskKey,randomId,seal,unseal,unpackTask}=await import('../count/format.js?v=4.4.0');
 const {mountRetail}=await import('../count/retail.js?v=8');
 const {mountDirectory}=await import('../product-directory.js?v=1');
 const click=s=>q(s).click(),tick=()=>new Promise(resolve=>setTimeout(resolve,0));
 const fill=(s,value)=>{q(s).value=value;q(s).dispatchEvent(new Event('input',{bubbles:true}))};
 const fits=()=>document.documentElement.scrollWidth<=innerWidth+1&&[...document.querySelectorAll('dialog[open]')].every(d=>d.scrollWidth<=d.clientWidth+1);
 const name='نبات تجريبي مركن 39',site='الخيف';
 const k={productId:'9100002',serial:'KN009900',name,barcode:''};
 const s={productId:'9100001',serial:'PR009900',name,barcode:''};
 const key=await taskKey(randomId()),id=randomId();
 const roundTrip=async(purpose,value)=>unseal(key,purpose+id,await seal(key,purpose+id,value));
 const task=unpackTask(await roundTrip('task/',{site,retail:true,rows:[],products:[s]}));
 applyRetailGuide(task,await roundTrip('guide/',{kind:'retail-v2',site,products:[k]}));
 const text={worker:'الاسم',date:'التاريخ',qty:'الكمية',send:'إرسال الجرد',review:'البنود',confirm:'تأكيد',back:'رجوع'};
 let saved,submitted;
 const ui=mountRetail({task,t:n=>text[n]||n,locale:()=>0,today:()=>'2025-01-01',clean:v=>v.trim(),digits:String,number:String,
  saveDraft:async(_,data)=>{saved=data},sendCount:async(_,data)=>{submitted=data},syncState:()=>{},getError:String});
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
 click('.rt-send button');click('.rt-review .primary');await tick();
 check(submitted?.rows.length===1&&submitted.rows[0].qty==='13'&&fits(),'تأكيد الجرد');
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
}
