(() => {
'use strict';
const roles = {
  owner:    {label:'رئيس مجلس الإدارة', icon:'shield', hint:'يكتب التوجهات أو يدخل المؤشرات ويحدد الأوزان والحوافز ويعتمد الخطة والنتائج.',
    access:'ابدأ بإرسال توجهاتك أو بإدخال المؤشرات مباشرة. راجع المقترح وحدد الأوزان والحافز واعتمد الخطة أو أعدها للتعديل. ثم راجع النتائج واعتمدها.'},
  manager:  {label:'المدير التنفيذي', icon:'chart', hint:'يقترح المؤشرات والمستهدفات ويرفعها للاعتماد، ثم يدخل النتائج.',
    access:'اختر الفترة وابدأ باقتراح المؤشرات والمستهدفات مباشرة أو حسب التوجهات المرسلة. ارفع المقترح لرئيس مجلس الإدارة. بعد اعتماد الخطة يمكنك إدخال النتائج ورفعها للاعتماد.'},
  employee: {label:'موظف', icon:'user', hint:'يدخل نتائجه في لوحة خاصة به ويطلع على حافزه فقط.',
    access:'من لوحتك الخاصة يمكنك متابعة مستهدفاتك وإدخال نتائجك ورفعها للاعتماد والاطلاع على حوافزك.'},
  viewer:   {label:'مشاهد', icon:'eye', hint:'يطلع على نتائج المطعم والحوافز دون تعديل.',
    access:'يمكنك الاطلاع على مؤشرات المطعم والنتائج والحوافز الشهرية والسنوية وطباعتها دون تعديل أو اعتماد.'}
};
function invitation(member){
  const role=roles[member.role];
  const name=member.name.replace(/[\u061c\u200e\u200f\u202a-\u202e\u2066-\u2069]/g,'').replace(/\s+/g,' ').trim();
  return [
    'السلام عليكم '+name+'،',
    'تم تفعيل حسابك في *منصة بحري* بصلاحية *'+role.label+'*.\n'+role.access,
    'افتح رابط المنصة\nhttps://almohammdin.github.io/services/bahri/?v=10',
    'اضغط «الدخول باستخدام Google» واختر بريدك المسجل\n'+member.email,
    'في أول دخول تظهر لك جولة قصيرة، وتقدر تعيدها من «شرح المنصة».'
  ].join('\n\n');
}
const paths = {
  copy:'M9 9h10a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2h-8a2 2 0 0 1-2-2zM5 15a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h8a2 2 0 0 1 2 2v1',
  user:'M17 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M3 21a9 6 0 0 1 18 0',
  shield:'M12 2c3 2 5 3 9 4v5c0 5-4 9-9 11-5-2-9-6-9-11V6c4-1 6-2 9-4zm-4 10 3 3 5-6',
  chart:'M3 3v18h18M8 16v-4m5 4V6m5 10V9',
  eye:'M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12zm13 0a3 3 0 1 1-6 0 3 3 0 0 1 6 0',
  add:'M14 8a5 5 0 1 1-10 0 5 5 0 1 1 10 0M2 21a7 6 0 0 1 14 0M19 8v6m-3-3h6',
  arrow:'M20 12H4m7-7-7 7 7 7',
  down:'m6 9 6 6 6-6',
  edit:'M14 6l4 4M4 15 16 3a3 3 0 0 1 4 4L8 19l-6 2z',
  search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0m-2 5 6 6',
  exit:'M9 3H4v18h5M8 12h13m-5-5 5 5-5 5',
  close:'M6 6l12 12M6 18 18 6',
  board:'M3 3h7v7H3z M14 3h7v7h-7z M3 14h7v7H3z M14 14h7v7h-7z'
};
const icon=k=>`<svg class="i" aria-hidden="true" viewBox="0 0 24 24"><path d="${paths[k]}"/></svg>`;
const esc=x=>String(x??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const roleKeys=Object.keys(roles);
window.mountAdmin = function(root,api){
  let members=[],editing=null,saving=false,busy=false;
  let showPreviews=api.showPreviews!==false;
  const area=document.createElement('div');
  area.className='ba-console';
  area.dir='rtl';
  area.innerHTML=`
  <header><div class="wrap ba-top">
    <img src="bahri.jpg" alt="بحري" width="118" height="61">
    <h1>لوحة الإدارة</h1>
    <div class="ba-profile"><strong>حتى</strong><bdi dir="ltr">${esc(api.email)}</bdi></div>
    <button class="ba-exit" type="button" aria-label="تسجيل الخروج" title="تسجيل الخروج">${icon('exit')}<span>خروج</span></button>
  </div></header>
  <main class="wrap">
    <section class="ba-banner">
      <svg viewBox="0 0 1100 185" preserveAspectRatio="none" aria-hidden="true">
        <path fill="#10bdd0" fill-opacity=".18" d="M0 12C320 221 440 -54 840 131Q975 194 1100 95V185H0Z"/>
        <path fill="#48d5d5" fill-opacity=".12" d="M0 109C302 -45 453 258 811 134Q959 82 1100 178V185H0Z"/>
        <path fill="none" stroke="#53caca" stroke-opacity=".38" d="M0 60C308 250 432 8 811 160Q975 211 1100 147"/>
      </svg>
      <div><h2>مؤشرات المطعم</h2><p>المستهدفات والأوزان والنتائج والحوافز الشهرية والسنوية</p></div>
      <button type="button" class="ba-main">فتح لوحة المطعم ${icon('arrow')}</button>
    </section>
    <p role="alert" class="ba-error ba-global"></p>
    <section class="ba-team panel">
      <div class="ba-section">
        <h2>فريق العمل <span class="badge n ba-count"></span></h2>
        <label class="ba-search" hidden>${icon('search')}<input type="search" placeholder="الاسم أو البريد" aria-label="البحث بالاسم أو البريد" autocomplete="off"></label>
        <button type="button" class="ba-add primary">${icon('add')} إضافة عضو</button>
      </div>
      <div class="ba-list"></div>
    </section>
    <section class="ba-examples" aria-label="المعاينة حسب الصلاحية">
      <h2><button type="button" class="ba-flip" aria-controls="ba-presets">معاينة حسب الصلاحية <span><b></b>${icon('down')}</span></button></h2>
      <p class="ba-error ba-preference-error" role="alert"></p>
      <div class="ba-roles" id="ba-presets">${roleKeys.map(k=>`
        <button type="button" class="panel ba-sample" data-preset="${k}" aria-label="معاينة لوحة ${roles[k].label}">
          <span class="ba-role-label"><span class="mark">${icon(roles[k].icon)}</span>${roles[k].label}${icon('arrow')}</span>
          <span class="ba-hint">${roles[k].hint}</span>
        </button>`).join('')}
      </div>
    </section>
    <div role="status" class="ba-message"></div>
  </main>
  <dialog aria-labelledby="ba-editor-title">
    <div class="dlgHead hrow">
      <h2 id="ba-editor-title"></h2>
      <button type="button" class="ba-cancel" aria-label="إغلاق">${icon('close')}</button>
    </div>
    <form autocomplete="off" novalidate>
      <div class="dlgBody">
        <label class="field">الاسم<input name="display" maxlength="60" required></label>
        <label class="field">بريد حساب Google<input name="email" dir="ltr" type="email" maxlength="254" autocapitalize="none" spellcheck="false" required></label>
        <label class="field">الصلاحية<select name="role" aria-describedby="ba-hint">${roleKeys.map(k=>`<option value="${k}">${roles[k].label}</option>`).join('')}</select></label>
        <p class="ba-info" id="ba-hint"></p>
        <label class="ba-toggle"><input name="active" type="checkbox" role="switch" aria-label="السماح بالدخول"><span></span><b></b></label>
        <p role="alert" class="ba-error"></p>
      </div>
      <div class="dlgFoot flex"><button class="ba-cancel" type="button">إلغاء</button><button class="primary" type="submit">حفظ</button></div>
    </form>
  </dialog>
  <dialog class="ba-copy-dialog" aria-labelledby="ba-copy-title">
    <div class="dlgHead hrow"><h2 id="ba-copy-title">رسالة واتساب</h2>
      <button type="button" aria-label="إغلاق">${icon('close')}</button>
    </div>
    <div class="dlgBody">
      <p>تعذر النسخ التلقائي. حدد الرسالة وانسخها، ثم الصقها في واتساب.</p>
      <textarea aria-label="نص رسالة واتساب" readonly dir="rtl" spellcheck="false"></textarea>
    </div>
    <div class="dlgFoot"><button class="primary" type="button">تحديد النص</button></div>
  </dialog>`;
  root.replaceChildren(area);
  const $=q=>area.querySelector(q);
  const dlg=$('dialog'),form=$('form'),fields=form.elements,search=$('.ba-search input'),list=$('.ba-list');
  const error=$('form .ba-error'),globalError=$('.ba-global'),notice=$('.ba-message');
  const manual=$('.ba-copy-dialog'),text=manual.querySelector('textarea');
  let copying=null;
  function selectMessage(){
    text.focus();text.select();text.setSelectionRange(0,text.value.length);text.scrollTop=0;
  }
  manual.querySelector('.dlgHead button').onclick=()=>manual.close();
  manual.querySelector('.dlgFoot button').onclick=selectMessage;
  manual.onclose=()=>{copying=null;text.value=''};
  const stillCurrent=m=>members.some(x=>x.email===m.email&&x.active&&x.version===m.version);
  async function copyInvite(m){
    if(!m.active)return;
    clearTimeout(timer);notice.textContent='';
    const message=invitation(m);
    try{
      await navigator.clipboard.writeText(message);
    }catch{
      if(!area.isConnected||!stillCurrent(m)||document.querySelector('dialog[open]'))return;
      copying=m;text.value=message;manual.showModal();selectMessage();return;
    }
    if(area.isConnected)tell(stillCurrent(m)?'تم نسخ رسالة واتساب إلى الحافظة · '+m.name:'تغيرت بيانات العضو. انسخ الرسالة من جديد.');
  }
  let timer;
  const tell=msg=>{
    clearTimeout(timer);
    notice.textContent=msg;
    timer=setTimeout(()=>{notice.textContent=''},4200);
  };
  async function run(action){
    if(busy||saving)return;
    busy=true;
    globalError.textContent='';
    try{await action()}
    catch(e){
      globalError.textContent=e?.message||'تعذر إكمال الطلب. حاول مجددا.';
      globalError.scrollIntoView({block:'nearest'});
    }finally{busy=false}
  }
  function drawMembers(){
    const phrase=search.value.trim().toLowerCase();
    $('.ba-count').textContent=members.length.toLocaleString('en-US');
    $('.ba-search').hidden=members.length<4&&!phrase;
    if(!members.length){
      list.innerHTML=`<div class="ba-empty"><span class="mark">${icon('add')}</span><div><h3>لم تضف أعضاء بعد</h3><p>أضف كل شخص ببريده وحدد صلاحيته، ثم عاين لوحته كما تظهر له.</p></div></div>`;
      return;
    }
    list.innerHTML=members.map((m,i)=>{
      if(phrase&&![m.name,m.email,roles[m.role].label].some(s=>s.toLowerCase().includes(phrase)))return '';
      return `<article class="ba-row" data-index="${i}">
        <div class="ba-person"><span class="mark">${icon(roles[m.role].icon)}</span><div>
          <div class="ba-name"><h3><bdi>${esc(m.name)}</bdi></h3>
            <button type="button" data-action="invite" class="ba-invite" aria-label="نسخ رسالة واتساب للعضو ${esc(m.name)}" ${m.active?'':'disabled title="الدخول موقوف"'}>${icon('copy')} نسخ رسالة واتساب</button>
          </div>
          <bdi dir="ltr" class="ba-email">${esc(m.email)}</bdi>
        </div></div>
        <span class="ba-duty">${roles[m.role].label}</span>
        <span class="ba-state ${m.active?'':'ba-off'}">${m.active?'نشط':'موقوف'}</span>
        <div class="ba-buttons">
          ${m.role==='employee'?`<button type="button" data-action="board">${icon('board')} اللوحة</button>`:''}
          <button type="button" data-action="preview" ${m.active?'':'disabled title="الدخول موقوف"'}>${icon('eye')} معاينة</button>
          <button type="button" data-action="edit">${icon('edit')} تعديل</button>
        </div></article>`;
    }).join('')||'<p class="ba-empty">لا توجد نتائج مطابقة</p>';
  }
  const flip=$('.ba-flip'),preferenceError=$('.ba-preference-error');
  function renderPreviews(){
    flip.setAttribute('aria-expanded',String(showPreviews));
    $('.ba-roles').hidden=!showPreviews;
    $('.ba-flip b').textContent=flip.disabled?'جار الحفظ…':showPreviews?'إخفاء':'إظهار';
  }
  flip.onclick=async()=>{
    if(flip.disabled)return;
    const desired=!showPreviews;
    preferenceError.textContent='';
    flip.disabled=true;
    renderPreviews();
    try{
      await api.savePreviews(desired);
      showPreviews=desired;
    }catch(e){
      preferenceError.textContent=e?.message||'تعذر حفظ إعداد المعاينة. حاول مجددا.';
    }finally{
      flip.disabled=false;
      renderPreviews();
    }
  };
  function update(next,nextShow=showPreviews){
    if(!area.parentNode)return;
    showPreviews=nextShow;
    renderPreviews();
    members=next.filter(m=>Object.hasOwn(roles,m.role)).slice().sort((a,b)=>
      Number(b.active)-Number(a.active)||a.name.localeCompare(b.name,'ar'));
    if(copying&&manual.open&&!stillCurrent(copying))manual.close();
    drawMembers();
  }
  function describe(){
    $('#ba-hint').textContent=roles[fields.role.value].hint;
    $('.ba-toggle b').textContent=fields.active.checked?'الدخول مفعل':'الدخول موقوف';
  }
  function edit(member){
    editing=member?{...member}:null;
    $('#ba-editor-title').textContent=editing?'تعديل العضو':'إضافة عضو';
    $('form button[type="submit"]').textContent=editing?'حفظ التعديلات':'حفظ العضو';
    error.textContent='';
    fields.display.value=editing?.name||'';
    fields.email.value=editing?.email||'';
    fields.email.readOnly=!!editing;
    fields.active.checked=editing?.active??true;
    for(const option of fields.role.options){
      option.disabled=!!editing&&((option.value==='employee')!==(editing.role==='employee'));
    }
    fields.role.value=editing?.role||'employee';
    fields.role.disabled=editing?.role==='employee';
    describe();
    dlg.showModal();
    fields.display.focus();
  }
  function invalid(msg,field){
    error.textContent=msg;
    error.scrollIntoView({block:'nearest'});
    if(field)field.focus({preventScroll:true});
  }
  form.onsubmit=async e=>{
    e.preventDefault();
    if(saving||busy)return;
    const email=fields.email.value.trim().toLowerCase(),name=fields.display.value.trim();
    const role=fields.role.value,active=fields.active.checked;
    if(!name)return invalid('أدخل اسم العضو.',fields.display);
    if(!/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)||!fields.email.validity.valid)
      return invalid('أدخل بريد حساب Google كاملا.',fields.email);
    if(email===api.email.toLowerCase())return invalid('هذا بريد حساب الإدارة.',fields.email);
    if(!editing&&members.some(m=>m.email.toLowerCase()===email))
      return invalid('البريد مضاف مسبقا. اختر تعديل من قائمة الفريق.',fields.email);
    if(editing&&(email!==editing.email||((role==='employee')!==(editing.role==='employee'))))
      return invalid('لا يمكن تغيير البريد أو نوع اللوحة.');
    const current=editing&&members.find(m=>m.email===email);
    if(editing&&current?.version!==editing.version)
      return invalid('تغيرت بيانات العضو. أغلق النافذة وافتحها مجددا.');
    error.textContent='';
    saving=true;
    const button=$('form button[type="submit"]'),label=button.textContent;
    const controls=Array.from(dlg.querySelectorAll('button:enabled,input:enabled,select:enabled'));
    controls.forEach(el=>el.disabled=true);
    button.textContent='جار الحفظ…';
    try{
      await api.saveMember({email,name,role,active,version:editing?.version||0});
      dlg.close();
      search.value='';
      drawMembers();
      tell(editing?'تم تحديث بيانات العضو':'تم حفظ العضو');
    }catch(e){
      invalid(e?.message||'تعذر الحفظ. تحقق من الاتصال وحاول مرة أخرى.');
    }finally{
      saving=false;
      controls.forEach(el=>el.disabled=false);
      button.textContent=label;
    }
  };
  dlg.oncancel=e=>{if(saving)e.preventDefault()};
  dlg.querySelectorAll('.ba-cancel').forEach(b=>b.onclick=()=>{if(!saving)dlg.close()});
  form.oninput=()=>{error.textContent='';describe()};
  $('.ba-main').onclick=()=>run(()=>api.openBoard(null,false));
  $('.ba-exit').onclick=()=>run(()=>api.logout());
  $('.ba-add').onclick=()=>edit(null);
  search.oninput=drawMembers;
  list.onclick=e=>{
    const b=e.target.closest('button[data-action]');
    if(!b||b.disabled)return;
    const m=members[Number(b.closest('article').dataset.index)];
    if(b.dataset.action==='invite')return run(()=>copyInvite(m));
    if(b.dataset.action==='edit')return edit(m);
    run(()=>api.openBoard(m,b.dataset.action==='preview'));
  };
  $('.ba-roles').onclick=e=>{
    const role=e.target.closest('[data-preset]')?.dataset.preset;
    if(!role)return;
    run(()=>api.openBoard({role,name:roles[role].label,email:'',active:true,workspace:role==='employee'?'preview':'main',version:0,preset:true},true));
  };
  update(api.members||[]);
  return update;
};
})();
