// Dashboard only. Field counts and printed reports never pass through the animation layer.
import {animate} from './vendor/motion-mini-15.0.4.js';

const motion = matchMedia('screen and (prefers-reduced-motion: no-preference)');
const moving = () => motion.matches && !document.hidden && !!Element.prototype.animate;
let digits;
const loadDigits = () => digits ||= import('./vendor/number-flow-0.6.2.js').catch(() => null);
const arrow = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="m9 5 7 7-7 7"/></svg>';
const periodControls = `
  <div class="ns-period-tabs" role="group" aria-label="فترة المؤشرات">
    <button type="button" aria-pressed="true">إجمالي الفترة</button>
    <button type="button" aria-pressed="false" id="periodSwitch" aria-controls="periodTimeline">حسب الشهر</button>
  </div>
  <div id="periodTimeline" hidden>
    <div class="ns-playhead">
      <button type="button" data-period-step="-1" aria-label="الشهر السابق">${arrow}</button>
      <span aria-live="polite" aria-atomic="true"></span>
      <button type="button" data-period-step="1" aria-label="الشهر التالي">${arrow}</button>
    </div>
    <input type="range" min="0" step="1" dir="rtl" aria-label="شهر المؤشرات">
  </div>`;

// Keep the real, formatted values in the document for copy, print and accessibility.
// Overlay only the digits that are changing and release them when the animation settles.
function roll(before, target) {
  if (!target || !before || !moving() || !customElements.get('number-flow')) return;
  const after = target.textContent;
  const parse = text => Number(text.replace(/[,%]/g, '').replace('−', '-'));
  if (before === after || ![before,after].every(text => Number.isFinite(parse(text)))) return;
  const spin = document.createElement('number-flow');
  spin.locales = 'en-US';
  spin.numberSuffix = after.endsWith('%') ? '%' : '';
  spin.transformTiming = {duration:530, easing:'cubic-bezier(.2,.72,.22,1)'};
  spin.opacityTiming = {duration:190, easing:'ease-out'};
  spin.ariaHidden = 'true';
  const set = text => {
    const decimals = text.replace('%','').split('.')[1]?.length || 0;
    spin.format = {minimumFractionDigits:decimals,maximumFractionDigits:decimals};
    spin.update(parse(text));
  };
  target.append(spin);
  const done = () => { spin.remove(); target.classList.remove('ns-rolling'); };
  try {
    set(before);
    if (!spin.computedAnimated || spin.clientWidth > target.closest('strong').clientWidth - 2) return done();
    spin.addEventListener('animationsfinish',done,{once:true});
    target.classList.add('ns-rolling');
    set(after);
    setTimeout(done,680);
  } catch { done(); }
}

function attachPeriod(main, hero, life) {
  const story = main.querySelector('#financeStory');
  const model = story?.periodView;
  if (!model || model.count < 2) return;
  if (moving()) loadDigits();
  const cards = main.querySelectorAll('.s6-metrics .s6-stat');
  const toolbar = document.createElement('div');
  toolbar.className = 'ns-period';
  toolbar.innerHTML = periodControls;
  hero.append(toolbar);
  const [total, month] = toolbar.querySelectorAll('.ns-period-tabs button');
  const timeline = toolbar.querySelector('#periodTimeline');
  const steps = timeline.querySelectorAll('button');
  const label = timeline.querySelector('span');
  const slider = timeline.querySelector('input');
  const caption = hero.querySelector('p'), original = caption.textContent;
  const scope = document.createElement('p');
  scope.className = 'ns-period-note';
  scope.textContent = 'ملاحظات الفترة · '+original.split(' · ')[0];
  scope.hidden = true;
  main.querySelector('.s6-context')?.before(scope);
  let monthly = false, shown = -1, lastUpdate = -Infinity;
  slider.max = model.count - 1;
  const sync = () => {
    const index = monthly ? model.index : -1;
    if (shown === index) return;
    shown = index;
    const {title, year, partial, metrics} = model.read(monthly);
    label.textContent = title;
    caption.textContent = monthly ? title+' · مقارنة بنفس الشهر من '+(year-1)+(partial?' · بيانات جزئية':'') : original;
    slider.value = model.index;
    slider.setAttribute('aria-valuetext',title);
    slider.style.setProperty('--progress',model.index * 100 / (model.count - 1)+'%');
    steps[0].disabled = model.index === 0;
    steps[1].disabled = model.index === model.count - 1;
    // Don't start dozens of digit animations while the user is scrubbing the range.
    const now = performance.now();
    const settled = now-lastUpdate > 110;
    lastUpdate = now;
    const fragment = document.createElement('template');
    fragment.innerHTML = metrics;
    for (const card of cards) {
      const next = fragment.content.querySelector('[data-s6="'+card.dataset.s6+'"]');
      const value = card.querySelector('strong');
      const old = value.querySelector('bdi')?.textContent;
      value.replaceChildren(...next.querySelector('strong').childNodes);
      card.querySelector('.s6-tail>span').replaceWith(next.querySelector('.s6-tail>span'));
      const dot = card.querySelector('.s6-spark circle');
      const marker = next.querySelector('.s6-spark circle');
      if (dot && marker) {
        for (const key of ['cx','cy','opacity']) dot.setAttribute(key,marker.getAttribute(key));
      }
      if (settled) roll(old,value.querySelector('bdi'));
    }
    if (settled && moving() && monthly) label.animate([{opacity:.35,translate:'0 6px'},{opacity:1,translate:'none'}],{duration:280,easing:'ease-out'});
  };
  function mode(on) {
    if (monthly === on) return;
    monthly = on;
    toolbar.classList.toggle('monthly',on);
    month.setAttribute('aria-pressed',String(on));
    total.setAttribute('aria-pressed',String(!on));
    timeline.hidden = !on;
    scope.hidden = !on || !main.querySelector('.s6-context details');
    sync();
  }
  total.onclick = () => mode(false);
  month.onclick = () => mode(true);
  for (const step of steps) step.onclick = () => model.select(model.index+Number(step.dataset.periodStep));
  slider.oninput = () => model.select(slider.valueAsNumber);
  // Pointer, arrow keys, and the month arrows beside the existing chart all reach the same state.
  const listener = new MutationObserver(sync);
  listener.observe(story.querySelector('.fs-graph'),{attributes:true,attributeFilter:['aria-valuenow']});
  life.signal.addEventListener('abort',() => listener.disconnect());
}

function drawChart(chart) {
  if (!moving()) return;
  const paths = chart.querySelectorAll('path[class*="fs-col-"]');
  for (const path of paths) {
    const base = path.getPointAtLength(0).y;
    const below = path.getBBox().y >= base-.1;
    path.style.transformBox = 'fill-box';
    path.style.transformOrigin = below ? '50% 0%' : '50% 100%';
    path.animate([{transform:'scaleY(.04)'},{transform:'scaleY(1)'}],{
      duration:580,delay:Number(path.parentElement.dataset.fsI)*30,easing:'cubic-bezier(.19,.82,.15,1)',fill:'backwards'
    });
  }
  for (const line of chart.querySelectorAll('.fs-sales,.s6-spark path')) {
    const length = line.getTotalLength();
    if (!length) continue;
    line.animate([{strokeDasharray:length+'px '+length+'px',strokeDashoffset:length+'px'},
      {strokeDasharray:length+'px '+length+'px',strokeDashoffset:'0px'}],{
      duration:920,easing:'cubic-bezier(.34,.09,.13,1)'
    });
  }
  for (const point of chart.querySelectorAll('.fs-point')) {
    point.animate([{opacity:0},{opacity:1}],{delay:100+Number(point.dataset.fsI)*49,duration:230,fill:'backwards'});
  }
}

function highlight(card) {
  if (!moving()) return;
  const sweep = card.querySelector('.ns-light');
  sweep?.animate([{transform:'translateX(180%) skewX(-18deg)'},{transform:'translateX(-150%) skewX(-18deg)'}],
    {duration:650,easing:'cubic-bezier(.18,.72,.36,.98)'});
}

function decorate(main, life) {
  const hero = main.querySelector('.pagehead');
  const chart = main.querySelector('#financeStory');
  if (!hero) return;
  const backdrop = document.createElement('span');
  backdrop.className = 'ns-backdrop';
  backdrop.setAttribute('aria-hidden','true');
  hero.append(backdrop);
  hero.classList.add('ns-cover');
  attachPeriod(main,hero,life);
  const cards = main.querySelectorAll('.s6-metrics .s6-stat');
  cards.forEach(card => {
    card.insertAdjacentHTML('beforeend','<span class="ns-light" aria-hidden="true"></span>');
    card.addEventListener('pointerenter',e => { if (e.pointerType==='mouse') highlight(card); });
    card.addEventListener('click', () => {
      highlight(card);
      if (!chart) return;
      const bottom = chart.getBoundingClientRect().bottom;
      // Bring the comparison into view on phones, leaving a visible way back to the cards.
      if (bottom>innerHeight && innerWidth<=720) {
        if (chart.getBoundingClientRect().top < innerHeight) drawChart(chart);
        chart.scrollIntoView({block:'start',behavior:moving()?'smooth':'instant'});
      }
      else drawChart(chart);
    });
  });
  for (const mode of main.querySelectorAll('[data-fs-mode]')) mode.addEventListener('click',() => drawChart(chart));
  let raf = 0;
  function parallax(){
    raf = 0;
    backdrop.style.translate = moving() ? '0 '+Math.min(Math.max(scrollY*.19,0),85)+'px' : 'none';
  }
  const schedule = () => { if (!raf) raf=requestAnimationFrame(parallax); };
  window.addEventListener('scroll',schedule,{passive:true,signal:life.signal});
  motion.addEventListener('change',schedule,{signal:life.signal});
  life.signal.addEventListener('abort',()=>cancelAnimationFrame(raf));
  parallax();
}

export function installOverview() {
  const main = document.getElementById('main'), app = document.getElementById('app');
  if (!main || !app) return;
  let previous, life, observer;
  const active = new Set();
  function stop() {
    observer?.disconnect();
    for (const effect of active) effect.complete();
    active.clear();
  }
  function enter(node, delay=0, lift=32) {
    if (!node || !moving() || node.contains(document.activeElement) || node.style.transform || node.style.opacity) return;
    const effect = animate(node,{opacity:[0,1],transform:['translateY('+lift+'px)','translateY(0px)']},
      {delay,duration:.61,ease:[.17,.78,.19,1]});
    active.add(effect);
    effect.finished.then(() => {
      active.delete(effect);
      if (node.style.transform === 'translateY(0px)') node.style.removeProperty('transform');
      if (node.style.opacity === '1') node.style.removeProperty('opacity');
    });
  }
  function render(){
    const view = app.hidden ? null : main.dataset.view;
    const opening = previous == null;
    const changed = view !== previous;
    previous = view;
    life?.abort();
    stop();
    if (view == null) return;
    life = new AbortController();
    const overview = view === '4';
    if (overview) decorate(main,life);
    if (!moving()) return;
    if (opening) enter(main.querySelector('.pagehead') || main.querySelector('.layout'),0,18);
    if (changed && overview) {
      main.querySelectorAll('.s6-metrics .s6-stat').forEach((card,i) => enter(card,.07+i*.073,41));
      drawChart(main.querySelector('.s6-metrics'));
    }
    if (!('IntersectionObserver' in window)) return;
    observer = new IntersectionObserver(entries => {
      const seen = entries.filter(e=>e.isIntersecting);
      for (const {target} of seen) {
        observer.unobserve(target);
        if (target.id==='financeStory') drawChart(target);
        if (target.getBoundingClientRect().top > 0) enter(target);
      }
    },{threshold:.04});
    for (const node of main.querySelectorAll(':scope > .layout > :is(.panel,.s6-duo,.s6-context,.plots,.stats,.nd,.dhead)')) {
      const box = node.getBoundingClientRect();
      if (!box.height) continue;
      if (box.top >= innerHeight - 12) observer.observe(node);
      else if (changed && node.id==='financeStory') drawChart(node);
    }
  }
  const watch = new MutationObserver(render);
  watch.observe(main,{attributes:true,attributeFilter:['data-view']});
  watch.observe(app,{attributes:true,attributeFilter:['hidden']});
  motion.addEventListener('change',stop);
  window.addEventListener('beforeprint',stop);
  window.addEventListener('pagehide',stop);
  render();
}
