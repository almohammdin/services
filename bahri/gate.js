(() => {
  'use strict';
  // A screen lock for the public demo. No server-side authorization.
  const form = document.querySelector('#unlock');
  const pin = document.querySelector('#pin');
  const error = document.querySelector('#pinError');
  const submit = form.querySelector('button');
  const gate = document.querySelector('#gate');
  const dashboard = document.querySelector('#dashboard');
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
      await import('./engine.js');
      dashboard.replaceChildren(document.querySelector('#layout').content.cloneNode(true));
      await import('./year.js?v=4');
      await import('./dashboard.js?v=4');
      document.querySelector('#lock').onclick = () => {
        clearView();
        location.reload();
      };
      gate.hidden = true;
      dashboard.hidden = false;
      window.scrollTo(0,0);
      const title = document.querySelector('#title');
      title.tabIndex = -1;
      title.focus({preventScroll:true});
    } catch {
      error.textContent = 'تعذر فتح اللوحة. حدّث الصفحة وحاول مرة أخرى.';
    } finally {
      pin.readOnly = false;
      submit.disabled = false;
    }
  });
  submit.disabled = false;
})();
