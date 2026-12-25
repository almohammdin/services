(() => {
  'use strict';
  // A screen lock for the public demo. No server-side authorization.
  const form = document.querySelector('#unlock');
  const pin = document.querySelector('#pin');
  const error = document.querySelector('#pinError');
  const submit = form.querySelector('button');
  const gate = document.querySelector('#gate');
  const dashboard = document.querySelector('#dashboard');
  // A local sample is only available from an explicit demo link.
  const demo = new URLSearchParams(location.search).get('demo')==='1';
  if(!demo) {
    form.remove();
    const retry=document.querySelector('#retryLogin');
    retry.onclick=()=>location.reload();
    import('./session.js?v=6').then(mod=>mod.start(openDashboard)).catch(()=>{
      document.querySelector('#loginStatus').textContent='تعذر بدء الاتصال. تحقق من الشبكة وأعد المحاولة.';
      retry.hidden=false;
    });
    return;
  }
  document.querySelector('#googleGate').remove();
  form.hidden=false;
  const digits = value => value.replace(/[٠-٩۰-۹]/g, c => String(c.charCodeAt(0) & 15)).replace(/[^0-9]/g, '').slice(0, 6);
  async function matches(code) {
    const salt = Uint8Array.from(atob('QeFXvTXvnXkkMrDUKq16Uw=='), c => c.charCodeAt(0));
    const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
    const result = await crypto.subtle.deriveBits({name:'PBKDF2', salt, iterations:600000, hash:'SHA-256'}, key, 256);
    return btoa(String.fromCharCode(...new Uint8Array(result))) === 'K4EQcSGF1bSteuSX1SpizPA2ZdDjoEXKL5mtRqoXMVA=';
  }
  function invalid(message) {
    error.textContent = message;
    pin.setAttribute('aria-invalid','true');
    pin.focus();
    pin.select();
  }
  function clearView() {
    pin.value = '';
    dashboard.hidden = true;
    gate.hidden = false;
    document.querySelector('dialog[open]')?.close();
  }
  window.addEventListener('pagehide', clearView);
  window.addEventListener('pageshow', event => { if (event.persisted) location.reload(); });
  pin.addEventListener('input', () => {
    const normalized = digits(pin.value);
    if (normalized !== pin.value) pin.value = normalized;
    pin.removeAttribute('aria-invalid');
    error.textContent = '';
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (submit.disabled) return;
    const code = digits(pin.value);
    if (code.length !== 6) return invalid('أكمل الرقم السري من 6 أرقام.');
    submit.disabled = true;
    pin.readOnly = true;
    error.textContent = '';
    try {
      if (!await matches(code)) {
        pin.value = '';
        pin.readOnly = false;
        return invalid('الرقم السري غير صحيح. حاول مرة أخرى.');
      }
      pin.value = '';
      await openDashboard();
    } catch {
      error.textContent = 'تعذر فتح اللوحة. حدّث الصفحة وحاول مرة أخرى.';
    } finally {
      pin.readOnly = false;
      submit.disabled = false;
    }
  });
  async function openDashboard(onLock){
      await import('./engine.js');
      dashboard.replaceChildren(document.querySelector('#layout').content.cloneNode(true));
      await import('./year.js?v=6');
      if(globalThis.BahriMount) globalThis.BahriMount();
      else await import('./dashboard.js?v=6');
      if(!document.querySelector('#lock'))return;
      if(onLock) {
        const lock=document.querySelector('#lock');
        lock.setAttribute('aria-label','تسجيل الخروج');
        lock.title='تسجيل الخروج';
      }
      document.querySelector('#lock').onclick = onLock || (() => {
        clearView();
        location.reload();
      });
      gate.hidden = true;
      dashboard.hidden = false;
      window.scrollTo(0,0);
      const title = document.querySelector('#title');
      title.tabIndex = -1;
      title.focus({preventScroll:true});
  }
  function openDemo(available=true){
    if(!location.hash.startsWith('#annual')&&!['#settings','#bonus'].includes(location.hash))
      history.replaceState(null,'',location.pathname+location.search+'#demo');
    const cloudLabel=document.querySelector('#demo-access');
    if(cloudLabel)cloudLabel.hidden=!available;
    form.classList.remove('booting');
    submit.disabled=false;
  }
  openDemo();
})();
