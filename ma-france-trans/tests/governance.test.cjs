const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');
const assert = require('node:assert/strict');
const { webcrypto } = require('node:crypto');

const source = fs.readFileSync(path.join(__dirname, '..', 'governance.js'), 'utf8');
const KEY = 'maft_governance_v1';
const plain = value => JSON.parse(JSON.stringify(value));

function boot(initial = {}, withDOM = false) {
  const storage = new Map(Object.entries(initial));
  const listeners = {};
  let failWrites = false;
  const root = {
    dataset: {}, outerHTML: '', contains: () => true,
    querySelector: () => null, querySelectorAll: () => [],
    addEventListener: (name, handler) => { listeners[name] = handler; }
  };
  const document = {
    documentElement: { lang: 'fr' },
    getElementById: id => withDOM && id === 'maft-governance' ? root : null
  };
  class FormData {
    constructor(form) { this.values = new Map(Object.entries(form.values || {})); }
    has(key) { return this.values.has(key); }
    get(key) { return this.values.get(key) ?? null; }
  }
  const context = { document, lang: 'fr', URL, Date, Math, JSON, Intl, Set, Object, Array, String, Number, RegExp, FormData };
  context.q = (fr, ar, en, es) => ({ fr, ar, en, es }[context.lang]);
  context.window = {
    document, crypto: webcrypto, confirm: () => true,
    localStorage: {
      getItem: key => storage.get(key) ?? null,
      setItem(key, value) {
        if (failWrites) throw new Error('Quota exceeded');
        storage.set(key, String(value));
      }
    }
  };
  vm.createContext(context);
  vm.runInContext(source, context, { filename: 'governance.js' });
  const api = context.window.MAFTGovernance;
  if (withDOM) { root.outerHTML = api.render(); api.mount(); }
  return {
    context, api, root, storage,
    failWrites(value) { failWrites = value; },
    action(action, id) {
      assert.equal(typeof listeners.click, 'function', 'mount must register click handling');
      listeners.click({ target: { closest: () => ({ dataset: { govAction: action, id } }) } });
    },
    input(values, demo = true) {
      const form = { id: 'gov-editor-form', values, elements: { demo: { checked: demo } } };
      listeners.input({ target: { matches: () => false, form } });
    }
  };
}

test('Governance starts with labelled source-based examples and no adopted financial limits', () => {
  const { api, context } = boot();
  const data = api.exportData();
  assert.equal(api.validate(data), true);
  assert.deepEqual(plain(api.stats()), {
    matrix: 3, decisions: 3, demoRecords: 6, ready: 0, needsData: 3, realMatrix: 0, realDecisions: 0
  });
  for (const rule of data.matrix) {
    assert.equal(rule.demo, true);
    assert.equal(rule.limitKind, 'unset');
    assert.equal(rule.limit, '');
    assert.equal(rule.currency, '');
    assert.equal(rule.status, 'proposed');
  }
  for (const decision of data.decisions) {
    assert.equal(decision.demo, true);
    assert.equal(decision.status, 'draft');
    for (const gate of Object.values(decision.gates)) assert.equal(gate.status, 'unknown');
  }
  for (const language of ['fr', 'ar', 'en', 'es']) {
    context.lang = language;
    const markup = api.render();
    assert.ok(markup.includes('maft-governance'));
    assert.doesNotMatch(markup, /\bundefined\b|\bNaN\b/);
    assert.ok(markup.includes('ebrdgeff.com'));
    assert.ok(markup.includes('adala.justice.gov.ma'));
    assert.doesNotThrow(() => api.mount(), 'mount without its container must be harmless');
  }
});

test('Governance imports reject unsafe URLs, invalid dates and invalid limits; user text is escaped', () => {
  const { api } = boot();
  const entry = api.exportData();
  entry.matrix[0].decision = '<img src=x onerror=alert(1)>';
  entry.matrix[0].demo = false;
  assert.equal(api.importData(entry), true);
  assert.ok(api.render().includes('&lt;img'));
  assert.ok(!api.render().includes('<img src=x'));
  const original = plain(api.exportData());
  for (const url of ['javascript:alert(1)', 'data:text/html,test', 'https://user:password@example.com']) {
    const invalid = api.exportData();
    invalid.matrix[0].sourceUrl = url;
    assert.equal(api.validate(invalid), false);
    assert.equal(api.importData(invalid), false);
  }
  let invalid = api.exportData();
  invalid.decisions[0].gates.permits.url = 'javascript:alert(1)';
  assert.equal(api.validate(invalid), false);
  invalid = api.exportData();
  invalid.matrix[0].startDate = '2026-02-30';
  assert.equal(api.validate(invalid), false);
  invalid = api.exportData();
  invalid.matrix[0].startDate = '2026-12-02';
  invalid.matrix[0].endDate = '2026-11-30';
  assert.equal(api.validate(invalid), false);
  invalid = api.exportData();
  invalid.matrix[0].id = undefined;
  assert.equal(api.validate(invalid), false);
  invalid = api.exportData();
  invalid.matrix[0].limitKind = 'amount';
  invalid.matrix[0].currency = 'MAD';
  assert.equal(api.validate(invalid), false, 'blank amount must not silently become zero');
  invalid.matrix[0].limit = '0';
  assert.equal(api.validate(invalid), true, 'an explicit zero is distinguishable from an unknown threshold');
  invalid.matrix[0].limit = '-1';
  assert.equal(api.validate(invalid), false);
  assert.deepEqual(plain(api.exportData()), original);
});

test('A decision cannot be ready or have a recorded approval without evidence', () => {
  const { api } = boot();
  const data = api.exportData();
  const decision = data.decisions[0];
  decision.status = 'ready';
  assert.equal(api.validate(data), false);
  for (const gate of Object.values(decision.gates)) gate.status = 'met';
  assert.equal(api.validate(data), false, 'status alone must not satisfy a condition');
  for (const gate of Object.values(decision.gates)) gate.evidence = 'Reviewed document reference';
  assert.equal(api.validate(data), true);
  decision.gates.cash.status = 'failed';
  assert.equal(api.validate(data), false);
  decision.gates.cash.status = 'met';
  decision.status = 'approval_recorded';
  assert.equal(api.validate(data), false);
  decision.signatory = 'Named approver';
  decision.signedDate = '2026-12-02';
  decision.approvalEvidence = 'Signed decision reference';
  assert.equal(api.validate(data), true);
  const rule = data.matrix[0];
  rule.status = 'recorded';
  assert.equal(api.validate(data), false, 'a role suggestion is not a documented delegation');
  rule.startDate = '2026-12-02';
  rule.evidenceUrl = 'https://example.com/authority-document';
  assert.equal(api.validate(data), true);
});

test('Delete-examples preserves actual data, and actual entries cannot be relabelled as examples in forms', () => {
  const { api, action, root } = boot({}, true);
  const data = api.exportData();
  data.matrix[0].demo = false;
  data.decisions[0].demo = false;
  assert.equal(api.importData(data), true);
  action('edit-rule', data.matrix[0].id);
  assert.ok(!root.outerHTML.includes('name="demo"'));
  action('cancel');
  action('edit-rule', data.matrix[1].id);
  assert.ok(root.outerHTML.includes('name="demo"'), 'an example may be converted into a team record');
  action('cancel');
  action('clear-demo');
  const kept = api.exportData();
  assert.equal(kept.matrix.length, 1);
  assert.equal(kept.decisions.length, 1);
  assert.deepEqual(plain(kept.matrix[0]), plain(data.matrix[0]));
  assert.deepEqual(plain(kept.decisions[0]), plain(data.decisions[0]));
  assert.equal(api.stats().demoRecords, 0);
  action('seed');
  assert.equal(api.stats().matrix, 3);
  assert.equal(api.stats().decisions, 3);
  assert.equal(api.stats().demoRecords, 4, 'restoring examples must not overwrite converted team records');
  action('new-rule');
  assert.ok(!root.outerHTML.includes('name="demo"'));
});

test('Deleted examples stay deleted across reload, while corrupt storage is preserved for recovery', () => {
  const first = boot();
  assert.equal(first.api.importData({ version: 1, matrix: [], decisions: [] }), true);
  const reloaded = boot(Object.fromEntries(first.storage));
  assert.equal(reloaded.api.stats().demoRecords, 0);
  const broken = boot({ [KEY]: '{broken-json' });
  assert.equal(broken.storage.get(KEY), '{broken-json');
  assert.ok(broken.api.render().includes('illisible'));
  assert.equal(broken.api.importData({ version: 1, matrix: [], decisions: [] }), true);
  assert.equal(broken.storage.get(KEY), '{"version":1,"matrix":[],"decisions":[]}');
});

test('Storage failure does not mutate saved or in-memory governance data', () => {
  const { api, storage, failWrites, action } = boot({}, true);
  const original = plain(api.exportData());
  const raw = storage.get(KEY);
  failWrites(true);
  assert.equal(api.importData({ version: 1, matrix: [], decisions: [] }), false);
  assert.deepEqual(plain(api.exportData()), original);
  assert.equal(storage.get(KEY), raw);
  action('clear-demo');
  assert.deepEqual(plain(api.exportData()), original);
  assert.equal(storage.get(KEY), raw);
  failWrites(false);
  action('clear-demo');
  assert.equal(api.stats().demoRecords, 0);
});

test('Dashboard navigation opens existing decisions without creating records or writing approvals', () => {
  const { api, root, storage, action } = boot({}, true);
  const before = plain(api.exportData()), raw = storage.get(KEY);
  assert.equal(api.openDecisions().ok, true);
  assert.match(root.outerHTML, /id="gov-tab-decisions"[^>]*aria-selected="true"/);
  const id = before.decisions[1].id;
  assert.deepEqual(plain(api.openDecision(id)), { ok: true, id });
  assert.match(root.outerHTML, /id="gov-editor-form"/);
  assert.ok(root.outerHTML.includes(before.decisions[1].title.fr));
  action('cancel');
  const markup = root.outerHTML;
  for (const invalid of [undefined, '', 'missing-decision', before.matrix[0].id, '<bad>']) {
    assert.deepEqual(plain(api.openDecision(invalid)), { ok: false, reason: 'not-found' });
    assert.equal(root.outerHTML, markup, 'invalid targets must leave the current view intact');
  }
  assert.deepEqual(plain(api.exportData()), before);
  assert.equal(storage.get(KEY), raw, 'navigation must not persist any data');
});

test('Dashboard navigation preserves an open draft and refuses to overwrite it with another decision', () => {
  const { api, root, storage, input, action } = boot({}, true);
  const before = plain(api.exportData()), raw = storage.get(KEY);
  const record = before.decisions[0];
  api.openDecision(record.id);
  const fields = { ...record, title: 'Pending review written by Hassan' };
  for (const [gate, value] of Object.entries(record.gates)) {
    for (const [key, entry] of Object.entries(value)) fields[`gate-${gate}-${key}`] = entry;
  }
  input(fields);
  assert.deepEqual(plain(api.openDecision(before.decisions[1].id)), { ok: false, reason: 'draft-open' });
  assert.equal(api.openDecisions().draftPreserved, true);
  assert.ok(root.outerHTML.includes('Pending review written by Hassan'));
  assert.equal(api.openDecision(record.id).ok, true);
  assert.ok(root.outerHTML.includes('Pending review written by Hassan'), 'reopening the same decision must retain its current draft');
  assert.deepEqual(plain(api.exportData()), before);
  assert.equal(storage.get(KEY), raw);
  action('cancel');
  assert.equal(api.openDecision(before.decisions[1].id).ok, true);
});
