// The classic view is scoped to this URL. It never changes account preferences or the data model.
const classic = new URLSearchParams(location.search).get('design') === 'classic';
const media = matchMedia('screen and (prefers-reduced-motion: no-preference)');
const board = document.getElementById('main');
const sheet = document.getElementById('sheet');
if (classic) {
  document.getElementById('naseem-surface').disabled = true;
} else if (Element.prototype.animate && (board || sheet)) {
  import('./vendor/motion-mini-15.0.4.js').then(({animate}) => setup(animate))
    .catch(() => { /* All sections are usable without motion, including offline. */ });
}

function setup(animate) {
  const app = document.getElementById('app');
  const active = new Set();
  let current;
  const enabled = () => media.matches && !document.hidden;
  function enter(el, delay = 0, initial = false) {
    if (!el || !enabled() || !el.isConnected || el.contains(document.activeElement)) return;
    // Never replace an inline transform belonging to a chart, a map or a control.
    if (el.style.transform || el.style.opacity) return;
    const run = animate(el, {
      opacity: [initial ? .42 : .7, 1],
      transform: ['translateY(' + (initial ? 10 : 6) + 'px)', 'translateY(0px)']
    }, {duration: initial ? .39 : .28, ease: [.22, .72, .22, 1], delay});
    active.add(run);
    run.finished.then(() => {
      active.delete(run);
      // Motion commits the final keyframe. Release it for :hover, sticky elements and print.
      if (el.style.transform === 'translateY(0px)') el.style.removeProperty('transform');
      if (el.style.opacity === '1') el.style.removeProperty('opacity');
    });
  }
  const observer = 'IntersectionObserver' in window && new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      enter(target);
    }
  }, {rootMargin: '0px 0px 18px 0px'});
  function stop() {
    if (observer) observer.disconnect();
    for (const run of active) run.complete();
    active.clear();
  }
  function reveal(list, opening) {
    let order = 0;
    for (const element of list) {
      const box = element.getBoundingClientRect();
      if (!box.height || box.bottom < 0) continue;
      if (box.top >= innerHeight) {
        if (observer) observer.observe(element);
      } else {
        enter(element, Math.min(order++, 3) * (opening ? .045 : .022), opening);
      }
    }
  }
  function page() {
    const view = board ? (app.hidden ? null : board.dataset.view) : (sheet.hidden ? null : 'sheet');
    const opening = current == null;
    const changed = view !== current;
    current = view;
    stop();
    if (view == null || !enabled() || !changed) return;
    if (board) {
      // Only the top-level groups animate, never table rows, input values or the pinned nav.
      reveal(board.querySelectorAll(':scope > .pagehead, :scope > .layout > :not(dialog,script,style,[hidden])'), opening);
    } else {
      reveal(sheet.querySelectorAll(':scope > #rows > article:first-child, :scope > footer'), false);
    }
  }
  const changes = new MutationObserver(page);
  if (board) changes.observe(board, {attributes:true, attributeFilter:['data-view']});
  changes.observe(app || sheet, {attributes:true, attributeFilter:['hidden']});
  media.addEventListener?.('change', stop);
  document.addEventListener('visibilitychange', () => { if (document.hidden) stop(); });
  window.addEventListener('beforeprint', stop);
  window.addEventListener('pagehide', stop);
  page();
}
