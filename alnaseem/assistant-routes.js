// This is the entire set of actions the guide can perform. Only selectors here
// can trigger navigation. A final field or record is always left to the user.
const stop=(selector,hint)=>({selector,hint,stop:true});
const step=(selector,hint)=>({selector,hint});
const dialog='dialog[open]';
const choose=step('[data-count-action="new"]','اضغط «جرد جديد» لاختيار الطريقة.');
const wait=step(dialog+' .cm-tabs [data-view="waiting"]','اختر «للمراجعة» لعرض طلبات الاعتماد.');
const more=step('#invMore>summary','افتح «المزيد» بجوار «جرد جديد».');
const log=step('[data-count-action="history"]','افتح «سجل الجرد».');
const tools=step('#manageStock11','افتح «إدارة البيانات» لمراجعة خيارات النسخ والتصدير.');
const files=step('[aria-controls="projectFiles"]','اختر «مستندات المشروع».');
const find=step('.ws-tools [data-ws="search"]','اضغط على العدسة لفتح البحث.');
const home=stop('#main .pagehead h1','أنت الآن في القسم المطلوب.');
const option=(key,text)=>step(dialog+' .inv-methods [data-method="'+key+'"]',text);
const methods=stop(dialog+' .inv-methods','اختر الرابط أو الإدخال اليدوي أو الورقي. لن يصدر رابط بمجرد فتح هذه النافذة.');
const linkTab=stop(dialog+' .cm-tabs','تجد الطلبات والروابط هنا. افتح الطلب المطلوب لمراجعة بنوده.');
const page=(tab,label,...steps)=>({tab,label,steps});
export function route(id,bed){
 const mapped=bed&&/^[1-9]\d*$/.test(String(bed.number))&&bed.id==='main-'+bed.number;
 const fixed=['renameBed','countBed'].includes(id);
 if((fixed&&!mapped)||(bed&&!mapped))return null;
 const bedSteps=mapped?[step('.fm-overview [data-fs-bed="main-'+bed.number+'"]','اضغط على حوض '+bed.number+' لعرض تفاصيله.')]:[];
 const count=step('.fm-detail [data-do="count"]','اضغط «بدء جرد الحوض».');
 const prepare=(label,...path)=>mapped?page(14,label,...bedSteps,count,...path):page(6,label,choose,...path);
 switch(id){
  case 'productionPlan':return page(2,'فتح خطة الإنتاج',stop('#nsProduction .mp-horizon','اختر مدة الخطة ثم افتح الصنف لمعرفة سبب التوصية.'));
  case 'renameBed':return page(14,'تعديل اسم الحوض',...bedSteps,
   step('.fm-detail [data-do="edit"]','اختر «تعديل الحوض» بجوار اسمه.'),
   stop(dialog+' .fm-form input[name="name"]','اكتب الاسم الجديد أو امسح الاسم فقط، ثم اضغط «حفظ التعديلات». رقم الحوض ثابت.'));
  case 'countBed':return page(14,'بدء جرد الحوض',...bedSteps,count,methods);
  case 'map':return page(14,'فتح الخريطة',...bedSteps,mapped?stop('.fm-detail h3','هذه بيانات الحوض المحدد.'):stop('#nsSitePick:not(:disabled)','اختر الموقع ثم اضغط رقم الحوض.'));
  case 'mixedCount':case 'inventory':return page(6,'اختيار طريقة الجرد',choose,methods);
  case 'workerLink':return prepare('فتح نموذج الرابط',option('link','اختر «رابط للعامل».'),
   stop(dialog+(mapped?' .cm-form select[name="source"]':' .cm-form input[name="site"]'),mapped?'راجع بيانات الحوض ومحتوى النموذج. يصدر الرابط عند تأكيدك فقط.':'حدد المزرعة ثم الحوض أو اترك اختياره للعامل.'));
  case 'paper':return prepare('تجهيز الورقة',option('paper','اختر «جرد ورقي».'),stop(dialog+' #pcSource','اختر محتوى الورقة وراجع الحوض والتاريخ قبل الطباعة.'));
  case 'manual':return prepare('فتح ورقة الجرد',option('manual','اختر «إدخال يدوي».'),stop('#count9 [data-input9="site"]','راجع الموقع والحوض والتاريخ. استخدم صفا لكل صنف ومقاس.'));
  case 'approvals':case 'missingCount':return page(6,'فتح طلبات الاعتماد',log,wait,linkTab);
  case 'history':return page(6,'فتح سجل الجرد',log,stop(dialog+' .cm-records','اضغط «كل سجلات الجرد» للاطلاع على الجرد اليدوي والورقي أيضا.'));
  case 'links':return page(6,'فتح الروابط السابقة',log,step(dialog+' .cm-tabs [data-view="links"]','اختر «الروابط».'),stop(dialog+' .cm-tabs [data-view="links"]','اختر الرابط من القائمة. الإيقاف والنسخ بيدك.'));
  case 'plantLibrary':return page(9,'فتح أسماء النباتات وصورها',step('[aria-controls="plantFiles"]','افتح «أسماء النباتات وصورها».'),stop('#plantFiles [data-add]','أضف نباتا، أو ابحث عن نبات موجود لتعديل صورته.'));
  case 'documents':return page(9,'فتح المستندات',files,stop('#attach7','لرفع ملف جديد استخدم هذا الزر. للبحث استخدم حقل البحث في المستندات.'));
  case 'import':return page(9,'فتح نافذة رفع الملف',files,step('#attach7','اختر «رفع ملف».'),stop(dialog+' select[name="category"]','اختر تصنيف «جرد» وحدد ملف الجدول. راجع الاستيراد قبل الاعتماد.'));
  case 'transfer':return page(12,'فتح نموذج النقل',step('#links14 [data-record]','اضغط «تسجيل حركة».'),step(dialog+' [data-new11="transfer"]','اختر «نقل».'),stop(dialog+' input[name="site"]','حدد الموقع المصدر والوجهة ثم أدخل بيانات الصنف والعدد.'));
  case 'movements':return page(12,'فتح حركة المخزون',stop('#links14 [data-record]','سجل حركة جديدة هنا، أو افتح «السجل» لمراجعة الحركات.'));
  case 'balance':return page(12,'عرض الأرصدة',step('[data-mode11="balance"]','اختر «الأرصدة».'),stop('.mv11-list summary','افتح البحث والتصفية لتحديد الموقع أو الصنف.'));
  case 'trial':return page(14,'فتح خيارات الخريطة',stop('.fm-data [data-do="toggle-demo"],.fm-line [data-do="profile"]','بدّل العرض من هنا. إذا سبق حذف المثال، راجع بيانات المزرعة لاستعادته.'));
  case 'backup':return page(6,'فتح إدارة البيانات',more,tools,stop(dialog+' .sb h3','اختر ما تريد تصديره أو راجع النسخ المحفوظة.'));
  case 'trialReset':return page(6,'مراجعة خيارات التصفير',more,tools,stop(dialog+' .sb-reset summary','راجع خيارات التصفير بعناية. اختر «تصفير التجريبي» فقط إذا أردت إبقاء الجرد الفعلي.'));
  case 'tasks':return page(null,'فتح المهام',step('#tasksBtn','افتح المهام.'),stop('.nt-chat[open] [data-act="new"]','اضغط لإضافة تكليف مكتوب أو صوتي.'));
  case 'feedback':return page(null,'فتح ملاحظات التطوير',step('.ws-profile>summary','افتح قائمة الحساب.'),step('#feedbackBtn','اختر «ملاحظات التطوير».'),stop('#suggestion','اكتب الملاحظة وراجعها قبل إضافتها.'));
  case 'search':case 'favorites':return page(null,'فتح البحث',find,stop('.ws-dialog[open] input[type="search"]',id==='favorites'?'ابحث عن قسم ثم اضغط النجمة بجواره.':'اكتب اسم نبات أو موقع أو قسم.'));
  case 'finance':return page(0,'فتح المالية',stop('#main [data-key="yr"],#main .pagehead h1','حدد السنة والفترة والموقع لعرض المقارنة.'));
  case 'team':return page(7,'فتح فريق العمل',home);
  case 'notes':return page(8,'فتح المراجعة',home);
  case 'overview':return page(4,'فتح الملخص',home);
  case 'tour':return page(null,'بدء الجولة التعريفية');
  default:return null;
 }
}

// Wait for the real controls, including asynchronously rendered data and dialogs.
// Cancel pending work on dismissal, navigation away or lock.
export function navigatorFor(io){
 let job,tip,target,flash;
 function clear(){
  target?.classList.remove('na-target');target=null;tip?.remove();tip=null;
  clearTimeout(flash);
 }
 function cancel(){job?.abort();job=null;clear()}
 const visible=el=>el?.isConnected&&el.getClientRects().length>0;
 const findControl=s=>Array.from(document.querySelectorAll(s.selector)).find(el=>visible(el)&&(s.stop||!el.disabled)&&
  (s.selector!=='#manageStock11'||typeof el.onclick==='function'));
 function waitFor(s,signal){
  return new Promise(resolve=>{
   let timer,tick;
   function done(el){clearTimeout(timer);clearInterval(tick);signal.removeEventListener('abort',abort);resolve(el)}
   function abort(){done(null)}
   function check(){
    if(signal.aborted||!io.alive())return abort();
    const el=findControl(s);
    if(el)done(el);
    else if(document.querySelector('dialog[open] .inv-methods [role=alert]:not([hidden])'))abort();
   }
   timer=setTimeout(abort,8500);tick=setInterval(check,90);
   signal.addEventListener('abort',abort,{once:true});check();
  });
 }
 function highlight(el,info,index,total,guided){
  clear();target=el;el.classList.add('na-target');
  const box=el.closest('dialog[open]');
  if(guided){
   tip=document.createElement('aside');tip.className='na-tip';tip.dir='rtl';
   tip.innerHTML='<bdi dir="ltr"></bdi><span role="status"></span><button type="button" aria-label="إنهاء الشرح">×</button>';
   tip.firstElementChild.textContent=index+' / '+total;
   tip.querySelector('span').textContent=info.hint;
   tip.querySelector('button').onclick=cancel;
   if(box){tip.classList.add('na-inside');box.prepend(tip)}
   else document.body.append(tip);
  }
  if(!el.closest('#app>header'))el.scrollIntoView({behavior:'instant',block:'center',inline:'nearest'});
  if(tip&&!box&&el.getBoundingClientRect().bottom>innerHeight-tip.offsetHeight-92)tip.classList.add('na-top');
  if(!info.stop||el.matches('input,select,textarea'))el.focus({preventScroll:true});
 }
 async function run(topic,guided){
  cancel();
  const plan=route(topic.id,topic.bed);
  if(!plan||!io.allowed(topic))return false;
  if(topic.id==='tour'){io.tour();return true}
  job=new AbortController();
  const {signal}=job;
  const ok=()=>!signal.aborted&&io.alive();
  const path=plan.steps.slice();
  if(plan.tab!=null){
   const reload=io.tab()!==plan.tab||plan.tab===14&&!document.querySelector('.fm:not(.fm-demo) .fm-overview [data-fs-bed]')||
    plan.tab===12&&document.querySelector('[data-scope11="trial"][aria-pressed="true"]');
   if(reload){
    const nav='#tabs [data-tab="'+plan.tab+'"]';
    if(guided&&document.querySelector(nav)&&io.tab()!==plan.tab&&!new URL(location.href).searchParams.has('sample')){
     path.unshift(step(nav,'افتح «'+document.querySelector(nav).getAttribute('aria-label')+'».'));
     if(!visible(document.querySelector(nav)))path.unshift(step('#tabs .s6-more-nav','اضغط «المزيد» لعرض بقية الأقسام.'));
    }else io.go(plan.tab);
   }
  }
  const opts={signal,capture:true};
  window.addEventListener('popstate',cancel,opts);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancel()},opts);
  document.addEventListener('click',e=>{
   if(tip?.contains(e.target))return;
   if(target?.contains(e.target))return;
   if(e.isTrusted)cancel();
  },opts);
  function fail(){
   if(!signal.aborted){const current=io.alive();cancel();if(current)io.unavailable()}
   return false;
  }
  for(const [i,s] of path.entries()){
   if(s===more&&document.querySelector('#invMore[open]'))continue;
   const el=await waitFor(s,signal);
   if(!ok())return false;
   if(!el||!io.allowed(topic))return fail();
   // A live redraw or a user selection must never switch the target bed.
   if(topic.bed&&s.selector.startsWith('.fm-detail')&&
      document.querySelector('.fm-zone[aria-pressed="true"]')?.dataset.zone!==topic.bed.id)return fail();
   if(s.stop){
    highlight(el,s,i+1,path.length,guided);
    flash=setTimeout(cancel,guided?45000:2600);
    return true;
   }
   if(guided){
    highlight(el,s,i+1,path.length,true);
    const clicked=await new Promise(resolve=>{
     const finish=v=>{clearInterval(watch);resolve(v)};
     const watch=setInterval(()=>{if(!visible(el)||!ok()||!io.allowed(topic))finish(false)},350);
     el.addEventListener('click',()=>finish(true),{once:true,signal});
     signal.addEventListener('abort',()=>finish(false),{once:true});
    });
    if(!clicked)return fail();
    clear();
   }else{
    if(!el.matches('button:not([type="submit"]),summary'))return fail();
    el.click();
   }
  }
  cancel();return true;
 }
 return {run,cancel};
}
