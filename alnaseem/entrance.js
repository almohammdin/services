// Only decorate the gate. The existing image supplies the accessible name,
// the wordmark and a complete fallback while the module loads.
export function installEntrance() {
  const gate = document.getElementById('gate');
  const brand = gate?.querySelector('.access > .brand');
  const view = gate?.querySelector('.vista');
  if (!brand || !view || gate.classList.contains('ns-bloom')) return;

  // Six paths in their original order, colours and coordinates from brand.svg.
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 1323 1189');
  svg.setAttribute('aria-hidden', 'true');
  svg.innerHTML = `<g transform="translate(8 18) scale(1.02)">
    <path fill="#80612d" d="M235 405C394 483 540 626 591 808A406 406 0 0 1 235 405Z"/>
    <path fill="#b8a181" d="M235 405A406 406 0 0 1 379 96C537 265 610 509 617 759C554 596 410 467 235 405Z"/>
    <path fill="#ddd1c1" d="M388 89A406 406 0 0 1 609 2C633 196 639 374 637 552C594 367 515 207 388 89Z"/>
    <path fill="#a9cfb6" d="M635 1A406 406 0 0 1 933 125C821 238 721 369 675 561C675 383 659 178 635 1Z"/>
    <path fill="#4ca778" d="M939 132A406 406 0 0 1 1046 426C911 485 743 585 685 723C719 509 805 278 939 132Z"/>
    <path fill="#008a45" d="M1045 440A406 406 0 0 1 693 808C747 647 893 514 1045 440Z"/>
  </g>`;
  brand.append(svg);
  gate.classList.add('ns-bloom');

  // A failed second photo must never cover the first or delay sign-in.
  const walk = new Image();
  walk.alt = '';
  walk.fetchPriority = 'low';
  walk.addEventListener('load', () => {
    view.append(walk);
    const picker = document.createElement('div');
    picker.className = 'ns-photos';
    picker.setAttribute('role', 'group');
    picker.setAttribute('aria-label', 'تغيير صورة الخلفية');
    const labels = ['صفوف الأشجار في مشتل', 'ممر بين الأشجار'];
    function select(index) {
      gate.classList.toggle('ns-walk', index === 1);
      view.setAttribute('aria-label', 'صورة توضيحية ل' + labels[index]);
      for (const [i, button] of [...picker.children].entries()) {
        button.setAttribute('aria-pressed', String(i === index));
      }
    }
    for (const [index, label] of labels.entries()) {
      const button = document.createElement('button');
      button.type = 'button';
      button.title = label;
      button.setAttribute('aria-label', label);
      button.addEventListener('click', () => select(index));
      picker.append(button);
    }
    select(0);
    gate.append(picker);

    // Swipe on the photograph only. Keep the sign-in form, vertical scroll
    // and the system's edge navigation available.
    let start;
    view.addEventListener('pointerdown', e => {
      start = e.isPrimary && e.pointerType === 'touch' && e.clientX > 28 && e.clientX < innerWidth - 28
        ? {id:e.pointerId, x:e.clientX, y:e.clientY} : null;
    });
    view.addEventListener('pointercancel', () => { start = null; });
    view.addEventListener('pointerup', e => {
      if (!start || start.id !== e.pointerId) return;
      const dx = e.clientX - start.x, dy = e.clientY - start.y;
      start = null;
      if (Math.abs(dx) > Math.max(54, Math.abs(dy) * 1.75)) {
        select(gate.classList.contains('ns-walk') ? 0 : 1);
      }
    });
  }, {once:true});
  walk.src = new URL('../nurseries/walk.webp', import.meta.url).href;

  // Move the framing slightly with a mouse. Touch and keyboard stay stationary.
  const fine = matchMedia('screen and (hover:hover) and (pointer:fine) and (prefers-reduced-motion:no-preference)');
  gate.addEventListener('pointermove', event => {
    if (!fine.matches || event.pointerType !== 'mouse') return;
    view.style.setProperty('--ns-dx', (0.5 - event.clientX / innerWidth) * 2 + '%');
    view.style.setProperty('--ns-dy', (0.5 - event.clientY / innerHeight) * 2 + '%');
  }, {passive:true});
  gate.addEventListener('pointerleave', () => {
    view.style.removeProperty('--ns-dx');
    view.style.removeProperty('--ns-dy');
  });
}
