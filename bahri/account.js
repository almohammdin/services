(() => {
  'use strict';
  const titles = {host:'حتى', owner:'المالك', manager:'المدير'};
  const actions = {rules:'حفظ المؤشرات والأهداف', results:'حفظ النتائج', submit:'رفع النتائج للاعتماد',
    return:'إعادة النتائج للتعديل', close:'اعتماد النتائج وإقفال الفترة', reopen:'إعادة فتح الفترة'};
  const make = (tag, attrs, ...children) => {
    const el = document.createElement(tag);
    for (const [key, value] of Object.entries(attrs || {})) {
      if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
      else if (value != null && value !== false) el.setAttribute(key, value === true ? '' : value);
    }
    el.append(...children.filter(child => child != null));
    return el;
  };
  const box = (cls, ...children) => make('div', {class:cls}, ...children);
  const text = (s, cls='ac-note') => make('p', {class:cls}, s);
  const btn = (s, fn, cls='') => make('button', {type:'button', class:cls, onclick:fn}, s);
  const msg = (err, fallback='تعذر إتمام العملية. حاول مرة أخرى.') =>
    err instanceof Error && /[\u0600-\u06ff]/.test(err.message) ? err.message : fallback;
  const emailInput = id => make('input', {id, type:'email', dir:'ltr', lang:'en', inputmode:'email',
    autocapitalize:'none', spellcheck:'false', maxlength:254, required:true, autocomplete:'off'});
  const field = (label, input) => box('ac-field', make('label', {for:input.id},label), input);
  const emailLabel = value => make('bdi', {class:'ac-address', dir:'ltr'}, value || '');
  let original;
  function start(api) {
    const current = document.querySelector('#unlock');
    original ||= current;
    const form = make('form', {id:'unlock', class:'ac-login', autocomplete:'on', method:'post'});
    const logo = original.querySelector('img').cloneNode(true);
    const email = emailInput('ac-email');
    email.autocomplete = 'username';
    const code = make('input', {id:'ac-code', dir:'ltr', lang:'en', autocomplete:'off',
      autocapitalize:'none', spellcheck:'false', type:'password', required:true});
    const invite = field('رمز التفعيل الخاص', code);
    const pass = make('input', {id:'ac-password', dir:'ltr', type:'password', required:true,
      spellcheck:'false', autocomplete:'current-password', 'aria-describedby':'ac-help'});
    const passField = field('كلمة المرور', pass);
    const errors = make('div', {role:'alert', class:'ac-error', id:'ac-error'});
    const help = make('p', {class:'ac-note',id:'ac-help'});
    const submit = make('button', {type:'submit', class:'primary'});
    let activating = Boolean(api.invite);
    const switchMode = btn('', () => {
      activating = !activating;
      pass.value = '';
      drawMode();
      email.focus();
    }, 'ac-switch');
    const demo = btn('تجربة ببيانات افتراضية', () => {
      pass.value = code.value = '';
      form.replaceWith(original);
      api.demo();
    }, 'ac-demo');
    function drawMode(){
      invite.hidden = !activating;
      code.disabled = !activating;
      pass.autocomplete = activating ? 'new-password' : 'current-password';
      pass.minLength = activating ? 12 : 1;
      passField.querySelector('label').textContent = activating ? 'اختر كلمة مرور' : 'كلمة المرور';
      help.textContent = activating ? 'استخدم رمز الدعوة مرة فقط واختر كلمة مرور من 12 حرفا على الأقل.' : '';
      help.hidden = !activating;
      submit.textContent = activating ? 'تفعيل الحساب والدخول' : 'تسجيل الدخول';
      switchMode.textContent = activating ? 'لدي حساب مفعل' : 'تفعيل الحساب لأول مرة';
      errors.textContent = '';
    }
    form.append(logo, make('h1', {}, 'لوحة الأداء والحوافز'), field('البريد الإلكتروني', email), invite,
      passField, help, errors, submit, switchMode, demo);
    current.replaceWith(form);
    if (activating) code.value = api.invite;
    drawMode();
    form.addEventListener('input', () => { errors.textContent = ''; });
    form.addEventListener('submit', async event => {
      event.preventDefault();
      if (submit.disabled || !form.reportValidity()) return;
      const account = email.value.trim().toLowerCase();
      const privateCode = code.value.trim();
      if (activating && (!privateCode || pass.value.length < 12)) {
        errors.textContent = 'أدخل رمز الدعوة وكلمة مرور من 12 حرفا على الأقل.';
        return;
      }
      const label = submit.textContent;
      errors.textContent = '';
      submit.disabled = demo.disabled = switchMode.disabled = true;
      email.readOnly = code.readOnly = pass.readOnly = true;
      submit.textContent = 'جاري التحقق…';
      try {
        if (activating) await api.activate(account,privateCode,pass.value);
        else await api.login(account,pass.value);
        code.value = pass.value = '';
      } catch (err) {
        errors.textContent = msg(err, 'تعذر الدخول. تحقق من بيانات الحساب أو تواصل مع المستضيف.');
      } finally {
        email.readOnly = code.readOnly = pass.readOnly = false;
        submit.disabled = demo.disabled = switchMode.disabled = false;
        submit.textContent = label;
      }
    });
  }

  function createDialog(title) {
    document.querySelector('dialog.account-dialog[open]')?.close();
    const dialog = make('dialog',{class:'account-dialog','aria-labelledby':'ac-title', dir:'rtl'});
    const close = btn('×',()=>dialog.close(),'icon ac-close');
    close.setAttribute('aria-label','إغلاق');
    const head = box('hrow dlgHead',make('h2',{id:'ac-title'},title),close);
    const body = box('dlgBody ac-body');
    const errors = make('div', {class:'ac-error', role:'alert'});
    const status = make('div', {class:'ac-success',role:'status'});
    const notices = box('ac-notices',errors,status);
    dialog.append(head,body,notices);
    document.body.append(dialog);
    dialog.addEventListener('close',()=>dialog.remove(),{once:true});
    const show = () => dialog.showModal();
    async function act(work) {
      if (dialog.hasAttribute('aria-busy')) return;
      dialog.setAttribute('aria-busy','true');
      errors.textContent = status.textContent = '';
      const buttons = [...dialog.querySelectorAll('button:not(:disabled)')];
      buttons.forEach(b=>{b.disabled=true});
      try { await work(); }
      catch (error) { errors.textContent = msg(error); }
      finally {
        dialog.removeAttribute('aria-busy');
        buttons.forEach(b=>{b.disabled=false});
      }
    }
    dialog.addEventListener('cancel',e=>{if(dialog.hasAttribute('aria-busy'))e.preventDefault()});
    return {dialog,body,act,show,status};
  }

  function team(api) {
    const {dialog,body,act,show,status} = createDialog('حسابي');
    const admin = api.role === 'owner' || api.role === 'host';
    function draw(){
      const me = box('ac-me',box('ac-me-text',make('b',{},titles[api.role]),emailLabel(api.email)),
        btn('تسجيل الخروج',()=>act(async()=>{await api.logout();dialog.close()}),'ac-logout'));
      body.replaceChildren(me);
      if (!admin) {
        body.append(text('يمكنك إدخال النتائج والملاحظات للفترات المفتوحة ورفعها للمالك لاعتمادها.'));
        return;
      }
      body.append(make('h3',{},'حسابات بحري'));
      for (const role of ['host','owner','manager']) {
        const seat = (api.seats || []).find(s=>s.role===role) || {};
        const active = Boolean(seat.active);
        const section = box('ac-seat');
        const label = active ? 'مفعل' : seat.pending ? 'بانتظار التفعيل' : 'غير مفعل';
        const row = box('ac-row',make('strong',{},titles[role]), make('span',
          {class:'ac-state '+(active?'ac-active':seat.pending?'ac-pending':'')},label));
        section.append(row);
        if (seat.email) section.append(emailLabel(seat.email));
        const canInvite = !active && (role==='manager' || (role==='owner'&&api.role==='host'));
        if (canInvite) {
          const open = btn(seat.pending?'تجديد رابط التفعيل':'إنشاء دعوة',()=>{
            const address = emailInput('ac-'+role);
            address.value = seat.email || '';
            const form = make('form',{class:'ac-invite',method:'post'},field('بريد '+titles[role],address));
            if (seat.pending) form.append(text('ينتهي مفعول الرابط السابق عند إنشاء رابط جديد.'));
            form.append(box('ac-commands',make('button',{class:'primary',type:'submit'},'إنشاء رابط خاص'),
              btn('إلغاء',()=>form.replaceWith(open))));
            form.addEventListener('submit',event=>{
              event.preventDefault();
              const recipient=address.value.trim().toLowerCase();
              if (!form.reportValidity())return;
              act(async()=>{
                const url=await api.inviteUser(role,recipient);
                if (!dialog.open) return;
                draw();
                const value=make('input',{type:'text',readOnly:true,autocomplete:'off',dir:'ltr',
                  'aria-label':'رابط التفعيل الخاص',spellcheck:'false'});
                value.value=url;
                const copy=btn('نسخ رابط التفعيل',async()=>{
                  try {await navigator.clipboard.writeText(url);status.textContent='تم نسخ الرابط.'}
                  catch {value.focus();value.select();status.textContent='انسخ الرابط المحدد يدويا.'}
                },'primary');
                const details=box('ac-created',make('b',{},'رابط تفعيل حساب '+titles[role]),emailLabel(recipient),
                  text('انسخ الرابط الآن وشاركه مع صاحب الحساب فقط. ينتهي خلال 48 ساعة أو عند تفعيل الحساب. لم يرسل بالبريد.'),
                  value,box('ac-commands',copy,btn('إغلاق الرابط',()=>details.remove())));
                body.prepend(details);
                body.scrollTop=0;
                copy.focus();
              });
            });
            open.replaceWith(form);
            address.focus();
          },'ac-link');
          section.append(open);
        } else if (role==='manager' && active) {
          const stop = btn('إيقاف حساب المدير',()=>{
            const confirm = box('ac-confirm', text('سيفقد المدير صلاحية الدخول إلى لوحة بحري. هل تريد إيقاف حسابه؟'),
              box('ac-commands',btn('تأكيد الإيقاف',()=>act(async()=>{
                await api.removeManager();
                draw();status.textContent='تم إيقاف حساب المدير.';
              }),'ac-danger'), btn('إلغاء',()=>confirm.replaceWith(stop))));
            stop.replaceWith(confirm);
            confirm.lastElementChild.lastElementChild.focus();
          },'ac-stop');
          section.append(stop);
        }
        body.append(section);
      }
      if (api.role==='owner'){
        const access=Boolean(api.hostAccess);
        const toggle=btn(access?'إلغاء التفويض':'تفويض بالاطلاع',()=>act(async()=>{
          await api.setAccess(!access);draw();
          status.textContent=access?'تم إلغاء التفويض.':'تم تفويض حتى بالاطلاع فقط.';
        }),'ac-link');
        body.append(box('ac-access',make('h3',{},'اطلاع حتى على النتائج'),
          text(access?'حتى مفوضة بالاطلاع على النتائج دون تعديلها.':'لا يمكن للمستضيف الاطلاع على النتائج دون تفويضك.'),toggle));
      }else body.append(text(api.canRead?'لديك تفويض من المالك بالاطلاع على النتائج فقط.':'يمكنك إدارة الحسابات والدعم الفني. يتطلب الاطلاع على النتائج تفويض المالك.'));
    }
    draw();
    show();
  }

  function history(api,period){
    const {body,show}=createDialog('سجل التعديلات');
    const format=new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{year:'numeric',month:'long',day:'numeric',
      hour:'2-digit',minute:'2-digit',timeZone:'Asia/Riyadh',hour12:true});
    const at=v=>{const date=new Date(v);return Number.isFinite(date.getTime())?format.format(date):'—'};
    const entries=(api.history||[]).filter(r=>r.period===period)
      .sort((a,b)=>Number(b.version)-Number(a.version));
    body.append(box('ac-row',make('strong',{},'الفترة ',make('bdi',{dir:'ltr'},period)),text('بتوقيت الرياض')));
    if (!entries.length) body.append(text('لا توجد تعديلات مسجلة لهذه الفترة.'));
    for (const r of entries) {
      body.append(box('ac-event', box('ac-row',make('b',{},actions[r.op]||'تحديث'),make('span',{class:'ac-state'},titles[r.actor_role]||'مستخدم')),
        box('ac-row',make('time',{class:'ac-note'},at(r.at)),make('small',{},'الإصدار ',String(r.version)))));
    }
    show();
  }
  globalThis.BahriAccount = {start,team,history};
})();
