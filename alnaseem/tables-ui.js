// Presentation only. Never retain business rows, selected items, or comparison text.
(() => {
 'use strict';
 const pref = 'alnaseem.rowDensity.v1';
 let compact = true, observer;
 try { compact = localStorage.getItem(pref) !== 'roomy'; } catch {}
 const element = (tag, cls, label) => {
  const el = document.createElement(tag);
  if (cls) el.className = cls;
  if (label != null) el.textContent = label;
  return el;
 };
 function button(text, click, cls = '') {
  const el = element('button', cls, text);
  el.type = 'button';
  el.addEventListener('click', click);
  return el;
 }
 function applyDensity(main) {
  main.classList.toggle('nt-dense', compact);
  for (const b of main.querySelectorAll('.nt-density')) {
   b.setAttribute('aria-pressed', String(compact));
   b.title = compact ? 'تغيير عرض الجداول إلى مريح' : 'تغيير عرض الجداول إلى مضغوط';
   b.textContent = compact ? 'مضغوط' : 'مريح';
   b.setAttribute('aria-label', 'عرض ' + b.textContent + ' · ' + b.title);
  }
 }
 function density(main) {
  return button('', () => {
   compact = !compact;
   try { localStorage.setItem(pref, compact ? 'compact' : 'roomy'); } catch {}
   applyDensity(main);
  }, 'nt-density');
 }
 // Use the rendered cells to respect existing masking, units and source references.
 function readCell(cell) {
  const barcode = cell.querySelector('button.bar7');
  if (barcode) return barcode.querySelector('bdi')?.textContent || (barcode.disabled ? 'غير متاح' : 'غير مدخل');
  const node = cell.cloneNode(true);
  node.querySelectorAll('svg,summary,.nt-pick').forEach(el => el.remove());
  node.querySelectorAll('.breakdown p').forEach(p => p.prepend('\n'));
  return node.textContent.trim() || '—';
 }
 function showDetails(source, rows) {
  if (!rows.length || !source.isConnected) return;
  const box = element('dialog', 'nt-dialog');
  const top = element('div', 'nt-top');
  const title = rows.length === 1 ? 'تفاصيل البند' : 'مقارنة البنود (' + rows.length + ')';
  box.setAttribute('aria-label', title);
  top.append(element('h3', '', title), button('إغلاق', () => box.close()));
  const pane = element('div', 'nt-pane');
  const table = element('table', 'nt-compare');
  table.setAttribute('aria-label', title);
  const headings = source.tHead.rows[0].cells;
  const head = table.createTHead(), body = table.createTBody();
  for (let i = 0; i < headings.length; i++) {
   const tr = (i ? body : head).insertRow();
   const th = element('th', '', headings[i].textContent.trim());
   th.scope = i ? 'row' : 'col';
   tr.append(th);
   for (const row of rows) {
    const cell = element(i ? 'td' : 'th');
    if (!i) cell.scope = 'col';
    cell.append(element('bdi', '', readCell(row.cells[i])));
    tr.append(cell);
   }
  }
  pane.append(table);
  box.append(top, pane);
  source.closest('#stockGrid').append(box);
  box.addEventListener('close', () => box.remove(), {once:true});
  box.showModal();
 }
 function stockTools(table, bar) {
  const rows = Array.from(table.tBodies[0].rows);
  let choosing = false, filtered = false;
  const selections = new Map();
  const chosen = () => rows.filter(r => selections.get(r).checked);
  const start = button('تحديد', () => {
   choosing = !choosing;
   filtered = false;
   if (!choosing) for (const box of selections.values()) box.checked = false;
   update();
  });
  const all = button('تحديد الصفحة', () => {
   const check = chosen().length !== rows.length;
   for (const box of selections.values()) box.checked = check;
   update();
  });
  const compare = button('مقارنة', () => showDetails(table, chosen()), 'nt-primary');
  const filter = button('المحدد فقط', () => { filtered = !filtered; update(); });
  const total = element('span', 'nt-total');
  total.setAttribute('role', 'status');
  function update() {
   const count = chosen().length;
   if (!count || count === rows.length) filtered = false;
   start.textContent = choosing ? 'إلغاء التحديد' : 'تحديد';
   start.setAttribute('aria-pressed', String(choosing));
   all.hidden = !choosing || filtered;
   all.textContent = count === rows.length ? 'مسح التحديد' : 'تحديد الصفحة';
   compare.hidden = !count;
   compare.textContent = count > 1 ? 'مقارنة' : 'التفاصيل';
   filter.hidden = !count || count === rows.length;
   filter.textContent = filtered ? 'إظهار الصفحة' : 'المحدد فقط';
   filter.setAttribute('aria-pressed', String(filtered));
   total.textContent = count ? 'المحدد ' + count + ' من ' + rows.length : '';
   for (const [row, box] of selections) {
    box.parentElement.hidden = !choosing;
    row.classList.toggle('nt-selected', box.checked);
    row.classList.toggle('nt-skip', filtered && !box.checked);
   }
  }
  for (const row of rows) {
   const cell = row.cells[0];
   const name = cell.textContent.trim();
   const nameButton = button('', () => showDetails(table, [row]), 'nt-name');
   nameButton.setAttribute('aria-label', 'تفاصيل ' + name);
   nameButton.setAttribute('aria-haspopup', 'dialog');
   const nameText = element('span');
   nameText.append(...cell.childNodes);
   nameButton.append(nameText);
   const box = element('input');
   box.type = 'checkbox';
   box.setAttribute('aria-label', 'تحديد ' + name);
   box.addEventListener('change', update);
   const label = element('label', 'nt-pick');
   label.append(box);
   const wrap = element('div', 'nt-plant');
   wrap.append(label, nameButton);
   cell.append(wrap);
   selections.set(row, box);
  }
  if (rows.length > 1) bar.append(start, all, total, compare, filter);
  update();
 }
 const targets = '.dx > table.dt, .scroll > table.report, .nd .nd-filters';
 const enhanced = new WeakSet();
 function enhance(main, el) {
  if (enhanced.has(el) || !main.contains(el)) return;
  enhanced.add(el);
  if (el.matches('.nd-filters')) {
   el.append(density(main));
  } else {
   const pane = el.parentElement;
   pane.classList.add('nt-scroll');
   const stock = el.closest('#stockGrid');
   if (!stock && (el.closest('.case') || el.rows.length < 4)) return;
   const bar = element('div', 'nt-tools');
   if (stock) stockTools(el, bar);
   bar.append(density(main));
   pane.before(bar);
  }
  applyDensity(main);
 }
 function mount(main) {
  observer?.disconnect();
  if (!main) return;
  main.classList.toggle('nt-dense', compact);
  for (const el of main.querySelectorAll(targets)) enhance(main, el);
  // Filters and pagination replace entire grids, and the document view loads later.
  observer = new MutationObserver(changes => {
   for (const change of changes) for (const el of change.addedNodes) {
    if (el.nodeType !== 1 || !el.isConnected) continue;
    if (el.matches(targets)) enhance(main, el);
    if (el.childElementCount) for (const nested of el.querySelectorAll(targets)) enhance(main, nested);
   }
  });
  observer.observe(main, {childList:true, subtree:true});
 }
 window.NaseemTables = {mount};
})();
