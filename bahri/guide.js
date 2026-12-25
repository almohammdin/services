// Only real accounts consume a first visit. A preview can always replay its own role's tour.
const titles={admin:'الإدارة',owner:'رئيس مجلس الإدارة',manager:'المدير التنفيذي',employee:'الموظف',viewer:'المشاهد'};
const paths={
  add:'M11 4a4 4 0 1 1 0 8 4 4 0 0 1 0-8zM3 21c0-7 11-9 14-3M19 10v6m-3-3h6',
  view:'M2 12q10-16 20 0-10 16-20 0ZM15 12a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
  goals:'M3 7h4m4 0h10M3 17h10m4 0h4M11 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0ZM17 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0Z',
  date:'M6 5h12q3 0 3 3v10q0 3-3 3H6q-3 0-3-3V8q0-3 3-3ZM7 3v4M17 3v4M3 10h18M8 15h2m4 0h2',
  results:'M4 19h16M5 14v-3m7 3V4m7 10V8',
  approval:'M21 12a9 9 0 1 1-18 0 9 9 0 1 1 18 0ZM8 12l3 3 5-6',
  bonus:'M3 8h16v12H5q-2 0-2-2V6q0-2 2-2h11v4m5 4h-5v4h5Z',
  help:'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0ZM9 9a3 3 0 1 1 5 2l-2 2v.7M12 17h.01',
  next:'M20 12H4m7-7-7 7 7 7',prev:'M4 12h16m-7-7 7 7-7 7'
};
const icon=key=>'<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths[key]+'"/></svg>';
function tour({role,home,personal}){
  const step=(icon,title,text,...targets)=>({icon,title,text,targets});
  const replay=step('help','ارجع للشرح في أي وقت','من زر «شرح المنصة» بجانب عنوان اللوحة تقدر تعيد الجولة متى احتجت.','.guide-launch');
  if(home)return [
    step('add','أضف فريقك','أدخل الاسم وبريد Google، ثم حدد الصلاحية واحفظ. اضغط «نسخ رسالة واتساب» بجانب الاسم، والصق الرسالة في محادثة العضو.','.ba-add'),
    step('view','شاهد اللوحة كما يراها العضو','اضغط «معاينة» بجانب اسم العضو. يمكنك فتح الشرح دون تغيير بياناته. لمعاينة لوحة فارغة، اختر دورا من «معاينة حسب الصلاحية».','[data-action="preview"]:enabled','.ba-flip'),
    step('goals','متابعة الخطط','افتح لوحة المطعم لمتابعة الخطة والنتائج. يعتمد رئيس مجلس الإدارة المؤشرات والأوزان والحافز. ولتخصيص مؤشرات موظف، اختر «اللوحة» بجانب اسمه.','.ba-main'),
    replay
  ];
  const date=step('date',personal?'هذه لوحة أدائك':'اختر فترة المتابعة',
    (personal?'هنا تشوف مؤشراتك وحافزك. ':'')+'اختر «شهري» أو «سنوي»، ثم حدد الشهر أو السنة من زر التاريخ.','#frequency','#period');
  const bonus=step('bonus','راجع الحافز','افتح كشف الحافز لمعرفة أثر كل مؤشر على المبلغ. عند اختيار «سنوي» يظهر الحافز السنوي مستقلا عن حوافز الأشهر.','nav a[data-icon="wallet"]');
  const summary=step('results','اقرأ النتائج','قارن الفعلي بالمستهدف، واضغط على اسم المؤشر لعرض تفاصيله وملاحظاته. إذا كانت الفترة فارغة، اختر فترة أخرى.','nav a[data-icon="grid"]');
  const status='.flow-copy b';
  if(role==='viewer')return [date,summary,step('view','متابعة دون تعديل','توضح حالة الفترة هل النتائج مسودة أو بانتظار الاعتماد أو معتمدة. صلاحيتك تتيح لك الاطلاع والطباعة.',status,'#print'),bonus,replay];
  if(role==='manager')return [
    date,
    step('goals','ابدأ بمقترحك','ابدأ مباشرة أو حسب التوجهات المرسلة. اختر مؤشرا أو اكتب اسمه ووحدته والمستهدف. يمكنك إضافة مؤشر لكل فرع.','#planning','nav a[data-icon="grid"]'),
    step('approval','ارفع المقترح','احفظ مسودة إذا احتجت وقتا. عند الانتهاء اضغط «رفع المقترح للاعتماد». إذا أعيد لك، راجع الملاحظة وعدّل المقترح وأعد رفعه.','#propose-plan','#planning','.bp-tasks','#period'),
    step('results','سجل النتائج بعد اعتماد الخطة','أدخل النتائج الفعلية واحفظها. بعد اكتمالها اضغط «رفع للاعتماد». أهداف الخطة وأوزانها ثابتة.','#entry',status,'#period'),bonus,replay
  ];
  if(role==='owner')return [
    date,
    step('goals','ابدأ بالطريقة المناسبة','أرسل التوجهات للمدير التنفيذي أو اضغط «إدخال المؤشرات مباشرة». يمكن للمدير تقديم مقترح من عنده. تظهر المهام الأخرى تحت «بانتظارك».','#planning','.bp-tasks','nav a[data-icon="grid"]'),
    step('approval','راجع الخطة','حدد سقف الحافز ووزع 100% على المؤشرات. اعتمد الخطة لتثبيت الأهداف، أو اختر «إعادة للتعديل» واكتب ملاحظتك.','#approve-plan','#planning','#period'),
    step('results','راجع النتائج','عندما يرفع المدير النتائج، راجع الفعلي مقابل المستهدف ثم اختر «اعتماد وإقفال» أو «إعادة للتصحيح».',status,'nav a[data-icon="grid"]'),bonus,replay
  ];
  if(role==='admin'&&!personal)return [date,step('view','تابع خطة المطعم','يمكن لأي من الطرفين بدء الخطة. يحدد رئيس مجلس الإدارة الأوزان والحافز ويعتمد الخطة، ثم يدخل المدير التنفيذي النتائج.','#planning','nav a[data-icon="grid"]'),summary,bonus,replay];
  if(role==='employee')return [
    date,
    step('results',personal?'أدخل نتائجك':'أدخل نتائج المطعم',
      (personal?'بعد تحديد مؤشراتك':'بعد تحديد مستهدفات الشهر')+' يظهر زر «إدخال النتائج» للمسودة. '+(personal?'أدخل كل نتيجة بوحدتها.':'أدخل المبالغ دون الضريبة.')+' اترك الناقص فارغا ثم احفظ.','#entry',status,'#period'),
    step('approval','ارفع النتائج للاعتماد','الحفظ يبقي النتائج مسودة. بعد إكمالها اضغط «رفع للاعتماد». إذا أعيدت لك، صحح المطلوب وارفعها مجددا.','[data-flow="submit"]',status,'nav a[data-icon="grid"]'),
    bonus,replay
  ];
  return [
    date,
    step('goals','حدد الأهداف والأوزان','ابدأ بمؤشراتك أو اختر «نموذج استرشادي» وعدله. حدد سقف الحافز وتأكد أن مجموع الأوزان 100%، ثم احفظ المؤشرات للفترة.','nav a[data-icon="tune"]',status,'#period'),
    step('approval','راجع ثم قرر','عندما يرفع '+(personal?'الموظف':'المدير التنفيذي')+' النتائج، قارنها بالأهداف وراجع الحافز. اختر «اعتماد وإقفال» أو «إعادة للتصحيح».','[data-flow="close"]','[data-flow="return"]',status,'nav a[data-icon="grid"]'),
    bonus,replay
  ];
}
export function installGuide(root,context){
  const title=root.querySelector(context.home?'.ba-top h1':'#title');
  if(!title)return;
  const heading=document.createElement('div');
  heading.className='guide-heading';
  const button=document.createElement('button');
  button.className='guide-launch';button.type='button';button.setAttribute('aria-haspopup','dialog');
  button.innerHTML=icon('help')+'شرح المنصة';
  title.replaceWith(heading);heading.append(title,button);
  const steps=tour(context);
  let active=false,disposed=false,close=()=>{};
  function start(){
    if(disposed||!root.isConnected||root.hidden||document.querySelector('dialog[open]'))return;
    active=true;
    const origin=window.scrollY;
    const dialog=document.createElement('dialog'),ring=document.createElement('div');
    dialog.id='bahriGuide';dialog.dir='rtl';
    dialog.setAttribute('aria-labelledby','bg-title');dialog.setAttribute('aria-describedby','bg-copy');
    ring.className='guide-ring';ring.setAttribute('aria-hidden','true');
    dialog.innerHTML='<div class="bg-top"><span>شرح المنصة <b>· '+titles[context.role]+'</b></span><button type="button" class="bg-skip">تخطي</button></div>'+
      '<div class="bg-progress" aria-hidden="true">'+steps.map(()=>'<i></i>').join('')+'</div>'+
      '<div class="bg-body" aria-live="polite" aria-atomic="true"><div class="bg-line"><span class="bg-mark"></span><h2 id="bg-title"></h2></div><p id="bg-copy"></p></div>'+
      '<div class="bg-controls"><button type="button" class="bg-prev">'+icon('prev')+'السابق</button><span class="bg-count"></span><button autofocus type="button" class="primary bg-next"></button></div>';
    const el=q=>dialog.querySelector(q),next=el('.bg-next'),prev=el('.bg-prev');
    let index=0,frame=0,done=false;
    const events=new AbortController(),opts={signal:events.signal};
    const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
    // Illuminate the actual visible control. Never navigate, submit or edit during a tour.
    function position(scroll=false){
      if(done||!dialog.open)return;
      const w=document.documentElement.clientWidth,h=window.innerHeight;
      const dh=dialog.offsetHeight,dw=dialog.offsetWidth;
      const target=steps[index].targets.map(q=>root.querySelector(q)).find(e=>e?.getClientRects().length);
      let x=(w-dw)/2,y=(h-dh)/2;
      let r=target?.getBoundingClientRect();
      const fits=r&&h-dh-r.height>58;
      if(fits&&scroll){
        const below=r.bottom+dh+33<=h,above=r.top>=dh+33;
        if((!below&&!above)||r.top<12||r.bottom>h-12){
          const sticky=root.querySelector('.flow-preview')?.offsetHeight||0;
          const ideal=clamp(Math.round((h-r.height-dh-23)/2)+sticky,12,h-r.height-dh-34);
          window.scrollBy({top:r.top-ideal,behavior:'instant'});r=target.getBoundingClientRect();
        }
      }
      if(fits&&r.top>=6&&r.bottom<=h-6&&(h-r.bottom>=dh+28||r.top>=dh+28)){
        const below=h-r.bottom>=dh+28;
        x=clamp(r.left+r.width/2-dw/2,10,w-dw-10);
        y=below?r.bottom+19:r.top-dh-19;
        Object.assign(ring.style,{top:(r.top-5)+'px',left:(r.left-5)+'px',height:(r.height+10)+'px',width:(r.width+10)+'px'});
        ring.hidden=false;
        dialog.dataset.side=below?'below':'above';
        dialog.style.setProperty('--pointer',clamp(r.left+r.width/2-x,24,dw-24)+'px');
      }else{
        ring.hidden=true;delete dialog.dataset.side;
      }
      Object.assign(dialog.style,{left:Math.round(x)+'px',top:Math.round(y)+'px'});
    }
    function reposition(){
      cancelAnimationFrame(frame);frame=requestAnimationFrame(()=>position());
    }
    function render(){
      const s=steps[index],last=index===steps.length-1;
      el('.bg-mark').innerHTML=icon(s.icon);
      el('#bg-title').textContent=s.title;el('#bg-copy').textContent=s.text;
      el('.bg-count').textContent=(index+1)+' من '+steps.length;
      [...dialog.querySelectorAll('.bg-progress i')].forEach((item,k)=>item.classList.toggle('bg-on',k<=index));
      prev.disabled=index===0;next.innerHTML=last?'إنهاء'+icon('approval'):'التالي'+icon('next');
      el('.bg-body').scrollTop=0;position(true);
      if(dialog.open)next.focus({preventScroll:true});
    }
    close=()=>{
      if(done)return;
      done=true;events.abort();cancelAnimationFrame(frame);watch?.disconnect();
      if(dialog.open)dialog.close();dialog.remove();ring.remove();
      if(!disposed&&button.isConnected){window.scrollTo({top:origin,behavior:'instant'});button.focus({preventScroll:true})}
    };
    const watch=typeof ResizeObserver!=='undefined'?new ResizeObserver(reposition):null;
    prev.onclick=()=>{if(index>0){index--;render()}};
    next.onclick=()=>{if(index===steps.length-1)return close();index++;render()};
    el('.bg-skip').onclick=close;
    dialog.addEventListener('cancel',e=>{e.preventDefault();close()},opts);
    dialog.addEventListener('close',close,opts);
    dialog.addEventListener('keydown',e=>{
      if(e.key==='ArrowLeft'||e.key==='ArrowRight'){e.preventDefault();(e.key==='ArrowLeft'?next:prev).click()}
    },opts);
    window.addEventListener('resize',reposition,opts);
    window.addEventListener('scroll',reposition,opts);
    window.addEventListener('hashchange',close,opts);
    document.body.append(ring,dialog);
    render();dialog.showModal();position(true);watch?.observe(dialog);watch?.observe(root);
  }
  button.onclick=start;
  if(context.first)context.first().then(first=>{
    if(first&&!active&&!disposed)start();
  }).catch(()=>{}); // A failed help check must never block access to the signed-in board.
  return ()=>{disposed=true;button.onclick=null;close()};
}
