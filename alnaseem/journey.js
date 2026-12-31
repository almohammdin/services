// The shell survives navigation, but every render replaces its buttons.
// Keep a single, non-interactive highlight. Never clone pages or delay routing.
export function installJourney() {
  const app = document.getElementById('app');
  const nav = document.getElementById('tabs');
  const main = document.getElementById('main');
  if (!app || !nav || !main || !Element.prototype.animate) return;

  const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)');
  const highlight = document.createElement('span');
  highlight.className = 'ns-traveller';
  highlight.setAttribute('aria-hidden', 'true');
  const running = new Set();
  const ease = 'cubic-bezier(.19,.77,.18,1)';
  let view, selected, previous;

  function play(node, frames, duration, easing = ease) {
    const effect = node.animate(frames, {duration, easing});
    running.add(effect);
    effect.onfinish = effect.oncancel = () => {
      running.delete(effect);
      if (!running.size) app.classList.remove('ns-navigating');
    };
  }
  function settle() {
    for (const effect of running) effect.cancel();
    running.clear();
    app.classList.remove('ns-navigating');
  }
  function position() {
    if (!highlight.isConnected || !selected?.isConnected || !selected.offsetWidth) return;
    const x = selected.offsetLeft, width = selected.offsetWidth;
    Object.assign(highlight.style, {
      left: x + 'px', top: selected.offsetTop + 'px',
      width: width + 'px', height: selected.offsetHeight + 'px'
    });
    previous = {x, width, key:selected.dataset.tab || 'more'};
    nav.classList.add('ns-rail');
  }

  function glide(from, to) {
    const delta = from.x - to.x;
    if (from.key === to.key || Math.abs(delta) < 2) return;
    const ratio = from.width / to.width;
    // Stretch in flight, then let the icon and the capsule settle independently.
    // A pale travelling colour keeps the labels underneath legible.
    const duration = 440;
    play(highlight, [
      {transform:'translateX(' + delta + 'px) scaleX(' + ratio + ')', backgroundColor:'#c1e5d0', easing:'cubic-bezier(.3,0,.12,1)'},
      {transform:'translateX(' + delta * .17 + 'px) scale(1.15,.91)', backgroundColor:'#a0d5ba', offset:.39},
      {transform:'translateX(' + -Math.sign(delta) * 3 + 'px) scale(.97,1.035)', backgroundColor:'#096349', offset:.64, easing:ease},
      {transform:'none', backgroundColor:'#08563f'}
    ], duration, 'linear');
    play(selected, [
      {color:'#134b37'}, {color:'#134b37', offset:.46}, {color:'#fff', offset:.58}, {color:'#fff'}
    ], duration, 'linear');
    const icon = selected.querySelector('.i');
    if (icon) play(icon, [
      {translate:'0 0', scale:1}, {translate:'0 2px', scale:.86, offset:.24},
      {translate:'0 -4px', scale:1.15, offset:.56, easing:ease}, {translate:'0 0', scale:1}
    ], 505, 'linear');
  }

  function slide(direction) {
    // The destination enters from the side of its tab, including in RTL.
    // Animate only new groups. Focus, links, browser history and scroll stay native.
    const distance = direction * Math.min(175, innerWidth * .24);
    const title = main.querySelector(':scope > .pagehead');
    const layout = main.querySelector(':scope > .layout');
    app.classList.add('ns-navigating');
    if (title) play(title, [
      {opacity:.28, transform:'translateX(' + distance * .68 + 'px)'},
      {opacity:1, transform:'none'}
    ], 410);
    if (layout) play(layout, [
      {opacity:.24, transform:'translateX(' + distance + 'px) scale(.965)'},
      {opacity:1, transform:'none'}
    ], 505, 'cubic-bezier(.18,.73,.2,1)');
    if (!title && !layout) app.classList.remove('ns-navigating');
  }

  function refresh() {
    const next = app.hidden ? null : main.dataset.view;
    const before = view;
    view = next;
    const from = previous;
    const changed = before != null && next != null && before !== next;
    if (changed || next == null) settle();
    selected = next == null ? null : nav.querySelector(':scope > button:is(.on,.selected)');
    if (!selected || !motion.matches) {
      nav.classList.remove('ns-rail');
      highlight.remove();
      previous = null;
      return;
    }
    if (!highlight.isConnected) nav.append(highlight);
    position();
    if (!changed || document.hidden) return;
    if (from && previous) glide(from, previous);
    const tabs = Array.from(nav.querySelectorAll('[data-tab]'), button => button.dataset.tab);
    const step = from && previous && previous.key !== from.key ? previous.x - from.x
      : tabs.indexOf(before) - tabs.indexOf(next);
    slide(Math.sign(step) || -1);
  }

  const changes = new MutationObserver(records => {
    // Ignore the highlight's own insertion and removal.
    if (records.some(r => r.target !== nav ||
      [...r.addedNodes, ...r.removedNodes].some(n => n !== highlight))) refresh();
  });
  changes.observe(nav, {childList:true});
  changes.observe(main, {attributes:true, attributeFilter:['data-view']});
  changes.observe(app, {attributes:true, attributeFilter:['hidden']});
  if ('ResizeObserver' in window) new ResizeObserver(position).observe(nav);
  window.addEventListener('resize', position, {passive:true});
  document.fonts?.addEventListener?.('loadingdone', position);
  motion.addEventListener?.('change', () => { settle(); refresh(); });
  window.addEventListener('beforeprint', settle);
  window.addEventListener('pagehide', settle);
  document.addEventListener('visibilitychange', () => { if (document.hidden) settle(); });
  refresh();
}
