(() => {
  'use strict';
  // Retired links open the same Google sign-in as the main address.
  const url = new URL(location.href);
  if (url.searchParams.has('demo') || url.hash === '#demo') {
    url.searchParams.delete('demo');
    if (url.hash === '#demo') url.hash = '';
    history.replaceState(history.state, '', url);
  }

  const retry = document.querySelector('#retryLogin');
  retry.onclick = () => location.reload();
  import('./session.js?v=10').then(mod => mod.start(openDashboard)).catch(() => {
    document.querySelector('#loginStatus').textContent = 'تعذر بدء الاتصال. تحقق من الشبكة وأعد المحاولة.';
    retry.hidden = false;
  });

  async function openDashboard(logout) {
    const cloud = globalThis.BahriCloud;
    if (!cloud || typeof logout !== 'function') return;
    await import('./engine.js?v=10');
    await import('./year.js?v=10');
    await import('./planning.js?v=10');
    if (cloud !== globalThis.BahriCloud) return;
    const dashboard = document.querySelector('#dashboard');
    dashboard.replaceChildren(document.querySelector('#layout').content.cloneNode(true));
    if (globalThis.BahriMount) globalThis.BahriMount();
    else await import('./dashboard.js?v=10');
    if (cloud !== globalThis.BahriCloud) return;
    document.querySelector('#lock').onclick = logout;
    document.querySelector('#gate').hidden = true;
    dashboard.hidden = false;
    window.scrollTo(0, 0);
    const title = document.querySelector('#title');
    title.tabIndex = -1;
    title.focus({preventScroll:true});
  }
})();
