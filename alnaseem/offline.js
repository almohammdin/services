'use strict';

// This view only reads the approved snapshot supplied by the device session.
window.NaseemOffline = function (host, snapshot, {retry, logout}) {
  const {at, inventory, mainSite, sites = [], rows = [], beds = [], review} = snapshot;
  const fmt = new Intl.NumberFormat('en-US', {maximumFractionDigits:4}).format;
  const unique = values => [...new Set(values.filter(Boolean))];
  const add = (parent, tag, text, cls) => {
    const node = document.createElement(tag);
    if (cls) node.className = cls;
    if (text != null) node.textContent = text;
    parent.append(node);
    return node;
  };
  const button = (parent, text, action) => {
    const node = add(parent, 'button', text);
    node.type = 'button';
    node.onclick = action;
    return node;
  };
  host.replaceChildren();
  const top = add(host, 'div', null, 'ns-off-top');
  const logo = add(top, 'img');
  logo.alt = '';
  logo.src = '/services/alnaseem/mark.png?v=2';
  add(top, 'h1', 'مشاتل النسيم');
  button(top, 'تسجيل الخروج', logout);
  const banner = add(host, 'div', null, 'ns-off-status');
  const status = add(banner, 'div');
  add(status, 'strong', 'دون اتصال · للقراءة فقط');
  if (Number.isFinite(Date.parse(at))) {
    const stamp = new Date(at).toLocaleString('ar-SA-u-ca-gregory-nu-latn', {
      timeZone:'Asia/Riyadh', day:'numeric', month:'short', year:'numeric', hour:'numeric', minute:'2-digit'
    });
    add(status, 'small', 'آخر مزامنة ' + stamp + ' بتوقيت الرياض');
  }
  button(banner, 'إعادة الاتصال', retry);
  if (!inventory) {
    add(host, 'h2', 'المواقع');
    const list = add(host, 'ul');
    for (const site of unique(sites)) add(list, 'li', site);
    if (!list.childElementCount) add(host, 'p', 'لا توجد مواقع محفوظة على هذا الجهاز.');
    return;
  }

  add(host, 'h2', 'الأرصدة المعتمدة');
  const filters = add(host, 'div', null, 'ns-off-filters');
  const pick = label => {
    const select = add(filters, 'select');
    select.setAttribute('aria-label', label);
    return select;
  };
  const site = pick('الموقع'), bed = pick('الحوض');
  site.add(new Option('كل المواقع', ''));
  unique([...sites, mainSite, ...rows.map(r => r.site)]).forEach(s => site.add(new Option(s, s)));
  const search = add(filters, 'input');
  search.type = 'search';
  search.placeholder = 'ابحث باسم النبات أو المقاس';
  search.setAttribute('aria-label', search.placeholder);
  const body = add(host, 'div', null, 'ns-off-body');
  const map = add(body, 'div', null, 'ns-off-map');
  map.hidden = true;
  const data = add(body, 'div');
  const totals = add(data, 'div', null, 'ns-off-totals');
  totals.setAttribute('role', 'status');
  const lines = add(data, 'div', null, 'ns-off-lines');
  const more = button(data, 'عرض المزيد', () => batch());
  const names = new Map(beds.map(b => [String(b.number), b.name]));
  const bedLabel = (s, n) => n ? ['حوض ' + n, s && s === mainSite && names.get(n)].filter(Boolean).join(' · ') : '';
  const normalize = text => text.normalize('NFKC').toLowerCase().replace(/[ً-ْـ]/g, '').replace(/[أإآ]/g,'ا').trim();
  let shown, offset;
  function batch() {
    const next = shown.slice(offset, offset + 50);
    for (const row of next) {
      const line = add(lines, 'div');
      const desc = add(line, 'div');
      add(desc, 'strong', row.name || '—');
      if (row.spec) add(desc, 'span', row.spec);
      add(desc, 'small', [row.site, bedLabel(row.site, row.bed)].filter(Boolean).join(' · '));
      const amount = add(line, 'div');
      const unit = row.area === true ? ' م²' : row.area === false ? ' شتلة' : '';
      add(amount, 'b', Number.isFinite(row.qty) ? fmt(row.qty) + unit : '—');
      if (Number.isFinite(row.held) && row.held > 0) add(amount, 'small', 'محجوز ' + fmt(row.held) + unit);
    }
    offset += next.length;
    more.hidden = offset >= shown.length;
  }
  function refresh() {
    const query = normalize(search.value);
    shown = rows.filter(r => (!site.value || r.site === site.value) &&
      (!bed.value || String(r.bed) === bed.value) &&
      (!query || normalize([r.name, r.spec].join(' ')).includes(query)));
    offset = 0;
    lines.replaceChildren();
    totals.replaceChildren();
    for (const area of [false, true]) {
      const group = shown.filter(r => r.area === area);
      if (!group.length) continue;
      const sum = group.every(r => Number.isFinite(r.qty)) ? fmt(group.reduce((n,r) => n + r.qty, 0)) : '—';
      add(totals, 'b', sum + (area ? ' م²' : ' شتلة'));
    }
    if (review > 0 && !site.value && !bed.value && !query) add(totals, 'small', fmt(review) + ' للمراجعة خارج الإجمالي');
    if (!shown.length) add(totals, 'p', rows.length ? 'لا توجد أرصدة مطابقة.' : 'لا توجد أرصدة معتمدة في النسخة المحفوظة.');
    batch();
  }
  function selectBed() {
    map.querySelectorAll('[data-bed-number]').forEach(g =>
      g.setAttribute('aria-pressed', String(g.dataset.bedNumber === bed.value)));
    refresh();
  }
  function tap(event) {
    const group = event.target.closest('[data-bed-number]');
    if (!group) return;
    event.preventDefault();
    const n = group.dataset.bedNumber;
    bed.value = bed.value === n ? '' : n;
    selectBed();
  }
  map.onclick = tap;
  map.onkeydown = event => { if (event.key === 'Enter' || event.key === ' ') tap(event); };
  function selectSite() {
    const s = site.value;
    const numbers = rows.filter(r => !s || r.site === s).map(r => r.bed);
    if (s && s === mainSite) numbers.push(...names.keys());
    bed.replaceChildren(new Option('كل الأحواض', ''));
    for (const n of unique(numbers).sort((a,b) => String(a).localeCompare(String(b), 'ar', {numeric:true}))) {
      bed.add(new Option(bedLabel(s, n), n));
    }
    bed.disabled = bed.options.length === 1;
    map.hidden = true;
    if (s && s === mainSite && beds.length) {
      import('./count/beds.js').then(({workerSvg}) => {
        if (site.value !== s || !body.isConnected) return;
        // The shared SVG renderer escapes labels and validates every coordinate.
        map.innerHTML = workerSvg(beds);
        map.hidden = !map.querySelector('[data-bed-number]');
        selectBed();
      }).catch(() => { map.hidden = true; });
    }
    refresh();
  }
  site.onchange = selectSite;
  bed.onchange = selectBed;
  search.oninput = refresh;
  selectSite();
};
