const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '..', 'decision-home.js'), 'utf8');
const empty = () => ({ settings: {}, tasks: [], leads: [], returns: [], finance: [], payments: [], quotes: [], activities: [] });
const plain = value => JSON.parse(JSON.stringify(value));
const gates = () => Object.fromEntries(['demand', 'margin', 'cash', 'permits', 'contract', 'authority'].map(key => [key, { status: 'met', evidence: 'Recorded document', url: '' }]));
function freeze(value) {
  if (value && typeof value === 'object') { Object.values(value).forEach(freeze); Object.freeze(value); }
  return value;
}
function boot(data = empty(), decisions = []) {
  const calls = [];
  const context = { window: {}, data, lang: 'ar', Intl, Date, JSON, Object, Array, Math, Number, String, Set, URL,
    document: { getElementById: id => { calls.push(['document', id]); return null; } },
    q: (...values) => values[{ fr: 0, ar: 1, en: 2, es: 3 }[context.lang]],
    esc: value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
    today: () => '2026-12-02', taskTitle: row => context.lang === 'ar' ? row.titleAr || row.title : row.title,
    edit: (...args) => calls.push(['edit', ...args]), go: route => calls.push(['go', route]),
    save: () => calls.push(['save']), localStorage: { setItem: (...args) => calls.push(['storage', ...args]) } };
  context.window.MAFTGovernance = { exportData: () => ({ decisions }), openDecision: id => calls.push(['decision', id]) };
  vm.createContext(context);
  for (const file of ['clients.js', 'prospects/data.js', 'route-geography.js', 'owner-display.js']) {
    vm.runInContext(fs.readFileSync(path.join(__dirname, '..', file), 'utf8'), context);
  }
  vm.runInContext(source, context);
  return { api: context.window.MAFTHome, context, calls };
}

test('An empty owner overview shows missing data and excludes examples and unfinished templates', () => {
  const data = empty();
  data.tasks = [{ id: 'plan-1', title: 'Suggested plan', status: 'todo', updatedAt: '2026-12-02T10:00:00Z' }];
  data.returns = [{ id: 'demo-trip', demo: 'true', status: 'returned_loaded', completedDate: '2026-12-01' }];
  data.finance = [{ id: 'example-invoice', isExample: true, kind: 'invoice', amount: '9000', currency: 'EUR', due: '2026-11-01' }];
  const decisions = [{ id: 'demo', demo: true, title: 'Example decision', status: 'ready', gates: gates() }];
  const { api } = boot(data, decisions);
  const summary = api.summarise(data, { decisions }, '2026-12-02');
  assert.equal(summary.trips.total, 0);
  assert.equal(summary.invoiceCount, 0);
  assert.equal(summary.decisions.length, 0);
  assert.equal(summary.candidates.length, 0);
  assert.equal(summary.results.length, 0);
  assert.equal(summary.latestUpdate, null);
  const html = api.render();
  assert.equal((html.match(/مثال — بانتظار أرقام الإدارة/g)||[]).length, 3);
  assert.doesNotMatch(html, /Suggested plan|Example decision|prepare-task/);
  assert.equal((html.match(/data-origin="example"/g) || []).length, 3);
});

test('The return-load ratio uses only completed loaded and empty returns, without a capacity inference', () => {
  const data = empty();
  data.returns = [
    { id: 'l1', status: 'returned_loaded' }, { id: 'l2', status: 'returned_loaded' },
    { id: 'e1', status: 'returned_empty' }, { id: 'o1', status: 'searching' },
    { id: 'o2', status: 'reserved' }, { id: 'c1', status: 'cancelled' },
    { id: 'unknown', status: '' }, { id: 'demo', status: 'returned_loaded', dataKind: 'demo' },
    { id: 'removed', status: 'returned_loaded', deletedAt: '2026-12-01' }
  ];
  const { api } = boot(data);
  const summary = api.summarise(data, {}, '2026-12-02');
  assert.equal(summary.trips.total, 7);
  assert.equal(summary.trips.open, 2);
  assert.equal(summary.trips.loaded, 2);
  assert.equal(summary.trips.empty, 1);
  assert.equal(summary.trips.closed, 3);
  assert.equal(summary.trips.loadRatio, 2 / 3);
  assert.match(api.render(), /2 \/ 3/);
  assert.match(api.render(), /رحلات عودة منجزة، بحمولة أو فارغة/);
  assert.doesNotMatch(api.render(), /الطاقة|الأسطول|capacity|last 30/);
  assert.equal(api.summarise({ returns: [{ id: 'open', status: 'searching' }] }, {}, '2026-12-02').trips.loadRatio, null);
});

test('Current receivables include partial payments, keep EUR and MAD separate and distinguish overdue balances', () => {
  const data = empty();
  data.finance = [
    { id: 'eur', kind: 'invoice', amount: '1000', currency: 'EUR', due: '2026-12-01', status: 'paid' },
    { id: 'mad', kind: 'invoice', amount: '500', currency: 'MAD', due: '2026-11-29' },
    { id: 'paid', kind: 'invoice', amount: '90', currency: 'EUR', due: '2026-11-25' },
    { id: 'today', kind: 'invoice', amount: '150', currency: 'EUR', due: '2026-12-02' },
    { id: 'expense', kind: 'expense', amount: '800', currency: 'EUR', due: '2026-11-20' },
    { id: 'removed', kind: 'invoice', amount: '9000', currency: 'EUR', due: '2026-11-20', deletedAt: '2026-12-01' }
  ];
  data.payments = [
    { id: 'p1', financeId: 'eur', amount: '300' }, { id: 'p2', financeId: 'paid', amount: '95' },
    { id: 'demo-p', financeId: 'eur', amount: '700', demo: true },
    { id: 'removed-p', financeId: 'mad', amount: '400', deletedAt: '2026-12-01' }
  ];
  const { api } = boot(data);
  const summary = api.summarise(data, {}, '2026-12-02');
  assert.deepEqual(plain(summary.byCurrency), {
    EUR: { amount: 850, count: 2, invoiceCount: 3, overdueAmount: 700, overdueCount: 1 },
    MAD: { amount: 500, count: 1, invoiceCount: 1, overdueAmount: 500, overdueCount: 1 }
  });
  assert.equal(summary.overdue.length, 2);
  assert.match(api.render(), /850 EUR/);
  assert.match(api.render(), /500 MAD/);
  assert.doesNotMatch(api.render(), /1350|1 350/);
  assert.equal(summary.invoiceRows.find(invoice => invoice.row.id === 'paid').remaining, 0);
});

test('Unknown amounts, invalid payments and absent due dates remain distinct from a known zero', () => {
  const data = empty();
  data.finance = [
    { id: 'amount', kind: 'invoice', amount: ' ', currency: 'EUR', due: '2026-11-01' },
    { id: 'currency', kind: 'invoice', amount: '100', currency: '', due: '2026-11-01' },
    { id: 'payment', kind: 'invoice', amount: '200', currency: 'EUR', due: '2026-11-01' },
    { id: 'date', kind: 'invoice', amount: '500', currency: 'MAD', due: '2026-11-31' }
  ];
  data.payments = [{ id: 'unknown-payment', financeId: 'payment', amount: '' }];
  const { api } = boot(data);
  const summary = api.summarise(data, {}, '2026-12-02');
  assert.equal(summary.incompleteInvoices, 3);
  assert.equal(summary.missingDue.length, 1);
  assert.equal(summary.byCurrency.EUR.invoiceCount, 0);
  assert.equal(summary.byCurrency.MAD.amount, 500);
  assert.equal(summary.overdue.length, 0);
  assert.doesNotMatch(api.render(), />0 EUR</);
  const zero = api.summarise({ finance: [{ id: 'zero', kind: 'invoice', amount: 0, currency: 'EUR' }] }, {}, '2026-12-02');
  assert.equal(zero.incompleteInvoices, 0);
  assert.equal(zero.byCurrency.EUR.invoiceCount, 1);
  assert.equal(zero.byCurrency.EUR.amount, 0);
});

test('Only actual complete ready decisions are ready for review, while due incomplete decisions stay distinct', () => {
  const valid = gates(), unsafe = gates();
  unsafe.authority = { status: 'met', evidence: '', url: 'javascript:alert(1)' };
  valid.contract = { status: 'met', evidence: '', url: 'https://example.com/contract' };
  const decisions = [
    { id: 'ready', demo: false, status: 'ready', title: 'Complete decision', gates: valid },
    { id: 'incomplete', demo: false, status: 'ready', title: 'Incomplete decision', gates: unsafe, targetDate: '2026-12-01' },
    { id: 'draft', demo: false, status: 'draft', targetDate: '2026-12-02' },
    { id: 'demo', demo: true, status: 'ready', gates: gates() },
    { id: 'unmarked', status: 'ready', gates: gates() },
    { id: 'approved', demo: false, status: 'approval_recorded', gates: gates(), targetDate: '2026-11-01' },
    { id: 'declined', demo: false, status: 'declined', targetDate: '2026-11-01' },
    { id: 'removed', demo: false, status: 'ready', gates: gates(), deletedAt: '2026-12-01' }
  ];
  const data = empty();
  data.finance = ['one', 'two'].map((id, index) => ({ id, kind: 'invoice', amount: '100', currency: 'EUR', due: `2026-11-0${index + 1}` }));
  const { api } = boot(data, decisions);
  const summary = api.summarise(data, { decisions }, '2026-12-02');
  assert.deepEqual(plain(summary.readyDecisions.map(row => row.id)), ['ready']);
  assert.equal(summary.pendingDecisions.length, 2);
  assert.equal(summary.candidates.length, 5);
  assert.deepEqual(plain(summary.visible.map(item => item.id)), ['ready', 'one', 'two']);
  assert.equal(summary.candidates.find(item => item.id === 'incomplete').ready, false);
  assert.match(api.render(), /أول 3 بنود من أصل 5/);
  assert.doesNotMatch(api.render(), /href="javascript:/);
});

test('Recent results require real dated execution, collection or evidenced completion and never borrow due or update dates', () => {
  const data = empty();
  data.tasks = [
    { id: 'plan-completed', status: 'done', title: 'Completed execution', completedDate: '2026-12-01', evidence: 'Delivery receipt' },
    { id: 'seed-unfinished', status: 'todo', title: 'Proposed', completedDate: '2026-12-01', evidence: 'Plan' },
    { id: 'undated', status: 'done', due: '2026-12-01', updatedAt: '2026-12-02T10:00:00Z', evidence: 'Document' },
    { id: 'unproved', status: 'done', completedDate: '2026-12-01', evidence: ' ' },
    { id: 'future', status: 'done', completedDate: '2026-12-10', evidence: 'Scheduled' },
    { id: 'demo', status: 'done', completedDate: '2026-12-02', evidence: 'Example', demo: true }
  ];
  data.returns = [
    { id: 'trip', status: 'returned_loaded', completedDate: '2026-11-28' },
    { id: 'undated-trip', status: 'returned_empty', updatedAt: '2026-12-01T12:00:00Z' }
  ];
  data.finance = [{ id: 'invoice', kind: 'invoice', amount: '1000', currency: 'EUR' }];
  data.payments = [
    { id: 'collection', financeId: 'invoice', amount: '200', date: '2026-11-30' },
    { id: 'orphan', financeId: 'unknown', amount: '100', date: '2026-12-02' }
  ];
  const decisions = [{ id: 'approval', demo: false, status: 'approval_recorded', signedDate: '2026-11-29', approvalEvidence: 'Recorded approval' }];
  const { api } = boot(data, decisions);
  const summary = api.summarise(data, { decisions }, '2026-12-02');
  assert.deepEqual(plain(summary.results.map(item => item.id)), ['plan-completed', 'collection', 'approval', 'trip']);
  assert.deepEqual(plain(summary.recent.map(item => item.id)), ['plan-completed', 'collection', 'approval']);
  assert.match(api.render(), /Completed execution/);
  assert.doesNotMatch(api.render(), /Scheduled|Proposed/);
});

test('All four languages render escaped read-only disclosures and preserve frozen source data without editing or navigation', () => {
  const data = empty();
  data.settings.faiza = 'فايزة <ops>';
  data.tasks = [{ id: 'completed', title: 'Documented task', owner: 'faiza', status: 'done', completedDate: '2026-12-01', evidence: 'Receipt' }];
  data.finance = [{ id: 'f1', ref: '<script>alert(1)</script>', kind: 'invoice', amount: '100', currency: 'EUR', due: '2026-12-01' }];
  const decisions = [{ id: 'd1', title: '<img src=x onerror=alert(1)>', summary: 'A & B', owner: 'Hassan', demo: false, status: 'ready', gates: gates(), sourceUrl: 'https://example.com/source', approvalUrl: 'javascript:alert(1)' }];
  const before = JSON.stringify({ data, decisions });
  freeze(data); freeze(decisions);
  const { api, context, calls } = boot(data, decisions);
  for (const language of ['fr', 'ar', 'en', 'es']) {
    context.lang = language;
    const html = api.render();
    api.mount();
    assert.ok(html.includes('<h1>'+({ar:'الإدارة',fr:'Direction',en:'Management',es:'Dirección'}[language])+'</h1>'));
    assert.doesNotMatch(html, /Hassan|حسن/i);
    assert.match(html, /<details /);
    assert.match(html, /&lt;script&gt;/);
    assert.match(html, /فايزة &lt;ops&gt;/);
    assert.doesNotMatch(html, />faiza</);
    assert.match(html, /href="https:\/\/example.com\/source"/);
    assert.deepEqual([...html.matchAll(/<button type="button" class="([^"]+)"/g)].map(match => match[1]), ['has-map-play', 'has-map-close']);
    assert.doesNotMatch(html, /\bundefined\b|\bNaN\b|<script>|<img src=x|<button(?! type="button" class="has-map-(?:play|close)")|<form|<input|<select|<textarea|data-home-route|data-home-action|data-home-open|href="#|href="javascript:/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(match => match[1]);
    assert.equal(ids.length, new Set(ids).size);
  }
  assert.equal(JSON.stringify({ data, decisions }), before);
  assert.deepEqual(calls, []);
  assert.doesNotMatch(source, /\b(?:edit|go|save|setItem)\s*\(/);
});

test('The last recorded update comes from actual source timestamps and never from today or unfinished template dates', () => {
  const data = empty();
  data.returns = [{ id: 'trip', status: 'searching', createdAt: '2026-11-20T09:00:00Z', updatedAt: '2026-11-30T14:00:00Z' }];
  data.tasks = [{ id: 'seed-task', status: 'todo', updatedAt: '2026-12-02T09:00:00Z' }];
  data.payments = [{ id: 'example', demo: true, updatedAt: '2026-12-02T10:00:00Z' }];
  const { api } = boot(data);
  assert.equal(api.summarise(data, {}, '2026-12-02').latestUpdate, '2026-11-30T14:00:00Z');
  const html = api.render();
  assert.match(html, /آخر تعديل مسجل/);
  assert.match(html, /datetime="2026-11-30T14:00:00Z"/);
  assert.doesNotMatch(html, /datetime="2026-12-02/);
  assert.equal(api.summarise(empty(), {}, '2026-12-02').latestUpdate, null);
});

test('Owner metrics switch independently from examples to actual records and respect recorded zero balances', () => {
  const data = empty();
  const {api} = boot(data);
  const origin = key => api.render().match(new RegExp('data-metric="'+key+'" data-origin="([^"]+)"'))[1];
  assert.deepEqual(['trips','empty','balance'].map(origin), ['example','example','example']);
  data.returns.push({id:'trip', status:'searching'});
  assert.deepEqual(['trips','empty','balance'].map(origin), ['records','example','example']);
  data.returns[0].status='returned_loaded';
  data.finance.push({id:'paid', kind:'invoice', amount:'50', currency:'EUR'});
  data.payments.push({id:'p', financeId:'paid', amount:'50', date:'2026-12-01'});
  const html=api.render();
  assert.deepEqual(['trips','empty','balance'].map(origin), ['records','records','records']);
  assert.doesNotMatch(html,/مثال — بانتظار أرقام الإدارة/);
  assert.match(html,/data-count="0">0<\/bdi> <small>EUR/);
  assert.match(html,/0 \/ 1/);
});

test('Portfolio charts reconcile with all directory rows; missing official logos stay identified',()=>{
  const {context,api}=boot();
  const count=expr=>vm.runInContext(expr,context);
  assert.equal(count('formerClients.length'),13);
  assert.deepEqual(plain(count("['food','road','forwarding','hygiene'].map(key=>formerClients.filter(c=>c.sector===key).length)")),[4,4,4,1]);
  assert.deepEqual(plain(count("['MA','MA-FR','PT','ES'].map(key=>formerClients.filter(c=>c.market===key).length)")),[10,1,1,1]);
  assert.deepEqual(plain(count("['export','return'].map(key=>prospectCompanies.filter(c=>c.direction===key).length)")),[20,10]);
  const html=api.render();
  assert.equal((html.match(/src="client-logos\//g)||[]).length,12);
  assert.match(html,/SUN NATURE SARLAU<\/span><small>الشعار غير متوفر/);
  assert.match(html,/−64%/);
  assert.match(html,/40\.3/);
});
