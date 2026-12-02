const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const source = fs.readFileSync(path.join(__dirname, '..', 'decision-home.js'), 'utf8');
const empty = () => ({ settings: {}, tasks: [], leads: [], returns: [], finance: [], payments: [], quotes: [], activities: [] });
const plain = v => JSON.parse(JSON.stringify(v));
function boot(data = empty(), decisions = []) {
  const calls = [], handlers = {};
  const root = { addEventListener: (event, fn) => { handlers[event] = fn; }, contains: () => true };
  const context = { window: {}, document: { getElementById: id => id === 'maft-home' ? root : null }, data, lang: 'ar',
    Intl, Date, JSON, Object, Array, Math, Number, String, Set,
    q: (...values) => values[{ fr: 0, ar: 1, en: 2, es: 3 }[context.lang]],
    esc: value => String(value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]),
    today: () => '2026-12-02', taskTitle: x => context.lang === 'ar' ? x.titleAr || x.title : x.title,
    svg: () => '<svg aria-hidden="true"></svg>',
    edit: (...args) => calls.push(['edit', ...args]), go: route => calls.push(['go', route]) };
  context.window.MAFTGovernance = { exportData: () => ({ decisions }),
    openDecision: id => calls.push(['decision', id]), openDecisions: () => calls.push(['decisions']) };
  vm.createContext(context); vm.runInContext(source, context);
  const api = context.window.MAFTHome;
  api.mount();
  const click = (dataset, tagName = 'BUTTON', extra = {}) => {
    let prevented = false;
    const control = { dataset, tagName };
    handlers.click({ target: { closest: () => control }, button: 0, preventDefault: () => { prevented = true; }, ...extra });
    return prevented;
  };
  return { api, context, calls, click };
}
test('Blank home excludes sourced examples and untouched suggested plan tasks from real action counts', () => {
  const data = empty();
  data.tasks.push({ id: 'plan-1', title: 'Template', status: 'todo', priority: 'high', due: '' });
  const gov = [{ id: 'demo', demo: true, title: 'Example', status: 'ready', targetDate: '2026-12-01' }];
  const { api } = boot(data, gov);
  const summary = api.summarise(data, { decisions: gov }, '2026-12-02');
  assert.equal(summary.candidates.length, 0);
  assert.equal(summary.decisions.length, 0);
  const html = api.render();
  assert.match(html, /ابدأ بملف عمل واحد/);
  assert.doesNotMatch(html, /maft-home-money/);
  assert.match(html, /تسجل بعد الضغط على الحفظ/);
  assert.match(html, /المراحل إرشادية/);
});
test('Overdue receivables respect partial payments, deletions and separate EUR and MAD', () => {
  const data = empty();
  data.finance = [
    { id: 'eur', kind: 'invoice', amount: '1000', currency: 'EUR', due: '2026-12-01' },
    { id: 'mad', kind: 'invoice', amount: '500', currency: 'MAD', due: '2026-11-29' },
    { id: 'paid', kind: 'invoice', amount: '90', currency: 'EUR', due: '2026-11-25' },
    { id: 'today', kind: 'invoice', amount: '150', currency: 'EUR', due: '2026-12-02' },
    { id: 'expense', kind: 'expense', amount: '800', currency: 'EUR', due: '2026-11-20' },
    { id: 'removed', kind: 'invoice', amount: '9000', currency: 'EUR', due: '2026-11-20', deletedAt: '2026-12-01' }
  ];
  data.payments = [{ id: 'p1', financeId: 'eur', amount: '300' }, { id: 'p2', financeId: 'paid', amount: '90' }, { id: 'removed-p', financeId: 'mad', amount: '400', deletedAt: '2026-12-01' }];
  const { api } = boot(data);
  const s = api.summarise(data, { decisions: [] }, '2026-12-02');
  assert.deepEqual(plain(s.byCurrency), { EUR: { amount: 700, count: 1 }, MAD: { amount: 500, count: 1 } });
  assert.equal(s.overdue.length, 2);
  assert.equal(s.openInvoices.length, 3);
  assert.match(api.render(), /700 EUR/);
  assert.match(api.render(), /500 MAD/);
  assert.doesNotMatch(api.render(), /1200|1 200/);
});
test('Action list includes current work, excludes terminal/deleted/opted-out records and caps visible rows at five', () => {
  const data = empty();
  data.leads = [
    { id: 'l1', status: 'qualified', company: 'Client', follow: '2026-12-02' },
    { id: 'l2', status: 'optout', company: 'Do not contact', follow: '2026-11-01' },
    { id: 'l3', status: 'lost', company: 'Closed', follow: '2026-11-01' },
    { id: 'l4', status: 'new', company: 'Removed', follow: '2026-11-01', deletedAt: '2026-11-30' }
  ];
  data.tasks = [{ id: 't1', title: 'Task', status: 'blocked', due: '' }, { id: 'plan-2', title: 'Dated plan', status: 'todo', due: '2026-12-02' }, { id: 't3', title: 'Done', status: 'done', due: '2026-11-20' }];
  data.returns = [{ id: 'r1', ref: 'R1', status: 'searching', available: '2026-12-02' }, { id: 'r2', ref: 'R2', status: 'negotiating', available: '2026-12-01' }, { id: 'r3', ref: 'Closed return', status: 'returned_empty', available: '2026-11-01' }];
  const decisions = [{ id: 'd1', title: 'Ready', demo: false, status: 'ready' }, { id: 'd2', title: 'Approved', demo: false, status: 'approval_recorded' }, { id: 'd3', title: 'Declined', demo: false, status: 'declined' }];
  const { api } = boot(data, decisions);
  const s = api.summarise(data, { decisions }, '2026-12-02');
  assert.equal(s.candidates.length, 6);
  assert.equal(s.visible.length, 5);
  assert.equal(s.visible[0].id, 'd1');
  assert.deepEqual(plain(s.candidates.map(x => x.id).filter(x => ['l2', 'l3', 'l4', 't3', 'r3', 'd2', 'd3'].includes(x))), []);
  assert.match(api.render(), /أول 5 متابعات من أصل/);
});
test('Unknown amounts or missing due dates do not become zero-valued overdue invoices', () => {
  const data = empty();
  data.finance = [{ id: 'missing', kind: 'invoice', amount: '', currency: 'EUR', due: '2026-12-01' }, { id: 'date', kind: 'invoice', amount: '500', currency: 'MAD', due: '' }];
  const { api } = boot(data);
  const s = api.summarise(data, { decisions: [] }, '2026-12-02');
  assert.equal(s.incompleteInvoices, 1);
  assert.equal(s.missingDue.length, 1);
  assert.equal(s.overdue.length, 0);
  assert.match(api.render(), /تحتاج استكمال المبلغ أو العملة/);
  assert.match(api.render(), /تحتاج تاريخ استحقاق/);
  assert.doesNotMatch(api.render(), /0 EUR|0 MAD/);
});
test('All four languages render safely, retain unique IDs and leave every source unchanged', () => {
  const data = empty();
  data.leads = [{ id: 'l1', status: 'qualified', company: '<img src=x onerror=alert(1)>', follow: '2026-12-01' }];
  const decisions = [{ id: 'd1', title: '<script>alert(1)</script>', summary: 'Example', demo: false, status: 'ready', owner: 'Hassan' }];
  const before = JSON.stringify({ data, decisions });
  const { api, context } = boot(data, decisions);
  for (const language of ['fr', 'ar', 'en', 'es']) {
    context.lang = language;
    const html = api.render();
    assert.match(html, /<h1>/);
    assert.doesNotMatch(html, /\bundefined\b|\bNaN\b|<script>|<img src=x/);
    assert.match(html, /&lt;script&gt;/);
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(x => x[1]);
    assert.equal(ids.length, new Set(ids).size);
  }
  assert.equal(JSON.stringify({ data, decisions }), before);
});
test('Next-action button prepares an editable task without saving or claiming completion', () => {
  const data = empty(), { click, calls } = boot(data);
  const before = JSON.stringify(data);
  assert.equal(click({ homeAction: 'prepare-task' }), true);
  assert.equal(calls.length, 1);
  const [action, kind, id, preset] = calls[0];
  assert.equal(action, 'edit'); assert.equal(kind, 'tasks'); assert.equal(id, null);
  assert.equal(preset.status, 'todo'); assert.equal(preset.evidence, ''); assert.equal(preset.due, '');
  assert.match(preset.notes, /عرض الحمولة/);
  assert.equal(JSON.stringify(data), before);
});
test('Record buttons open existing records and governance, preserving normal modified-link behavior', () => {
  const data = empty();
  data.finance = [{ id: 'f1', kind: 'invoice', amount: '100', currency: 'EUR', due: '2026-12-01' }];
  const { click, calls } = boot(data);
  click({ homeOpen: 'invoice', homeId: 'f1' });
  click({ homeOpen: 'invoice', homeId: 'missing' });
  click({ homeOpen: 'decision', homeId: 'd1' });
  click({ homeRoute: 'governance' }, 'A');
  assert.deepEqual(plain(calls), [['edit', 'finance', 'f1'], ['go', 'governance'], ['decision', 'd1'], ['go', 'governance'], ['decisions']]);
  assert.equal(click({ homeRoute: 'investment' }, 'A', { ctrlKey: true }), false);
  assert.equal(calls.length, 5);
});
