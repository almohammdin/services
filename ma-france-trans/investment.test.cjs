'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const investment = require('./investment.js');

function fixture(mode = 'bank') {
  const s = investment.blank({ mode, title: 'Test', currency: 'EUR' });
  for (const key of Object.keys(s.input)) s.input[key] = 0;
  Object.assign(s.input, { horizon: 12, loanMonths: 12, leaseMonths: 12, units: 1, cycles: 1, outbound: 3000, cycleCost: 1000 });
  return s;
}
function close(actual, expected, epsilon = 1e-7) { assert.ok(Math.abs(actual - expected) < epsilon, `${actual} ≠ ${expected}`); }

test('loan amortization repays principal; zero interest is explicit and valid', () => {
  const zero = investment.amortize(12000, 0, 12);
  close(zero.payment, 1000); close(zero.totalInterest, 0);
  close(zero.rows.reduce((n, r) => n + r.principal, 0), 12000);
  close(zero.rows.at(-1).balance, 0);
  const bearing = investment.amortize(12000, 6, 12);
  close(bearing.rows.reduce((n, r) => n + r.principal, 0), 12000);
  assert.ok(bearing.totalInterest > 0);
  close(bearing.rows.reduce((n, r) => n + r.payment, 0), 12000 + bearing.totalInterest);
  assert.equal(investment.amortize(12000, null, 12), null);
  assert.equal(investment.amortize(12000, 6, 0), null);
  assert.equal(investment.amortize(12000, 6, 12.5), null);
});

test('missing and zero are different; missing backhaul never silently becomes zero', () => {
  const s = fixture();
  assert.equal(investment.calculate(s).complete, true);
  s.input.backhaul = null;
  const result = investment.calculate(s);
  assert.equal(result.complete, false); assert.ok(result.missing.includes('backhaul'));
  assert.equal(result.company, null);
  s.input.backhaul = 0; s.input.annualRate = null; s.input.loanMonths = null;
  assert.equal(investment.calculate(s).complete, true, 'no debt does not require a pretend rate');
});

test('negative operating cash and financing gaps are retained', () => {
  const s = fixture(); s.input.outbound = 0; s.input.cycleCost = 500;
  const r = investment.calculate(s);
  assert.equal(r.complete, true); close(r.company.end, -6000); close(r.company.fundingGap, 6000);
  assert.equal(r.debtCoverage, null);
});

test('bank debt is paid by company and principal is not counted twice', () => {
  const s = fixture(); Object.assign(s.input, { assetPrice: 12000, principal: 12000 });
  const r = investment.calculate(s);
  assert.equal(r.complete, true); close(r.company.initial, 0); close(r.company.net, 12000);
  close(r.remainingDebt, 0); close(r.debtCoverage, 2); assert.equal(r.owner, null);
});

test('fixed investor rent and investor debt have separate ledgers', () => {
  const s = fixture('fixedRent'); Object.assign(s.input, { assetPrice: 12000, principal: 12000, rent: 1000 });
  const r = investment.calculate(s);
  assert.equal(r.complete, true); close(r.company.net, 12000); close(r.owner.net, 0);
  assert.equal(r.debtBorrower, 'owner'); close(r.debtCoverage, 1);
});

test('lease initial payment, rentals and exercised option are distinct cash events', () => {
  const s = fixture('creditLease'); Object.assign(s.input, { assetPrice: 100000, leaseInitial: 5000, leaseMonthly: 1000, buyout: 8000 });
  let r = investment.calculate(s);
  close(r.company.end, 7000); assert.equal(r.loan, null);
  s.buyOption = true; r = investment.calculate(s); close(r.company.end, -1000);
  s.buyOption = false; s.input.horizon = 13;
  assert.ok(investment.calculate(s).errors.includes('leaseHorizon'));
  s.input.horizon = 12; s.includeSale = true;
  assert.ok(investment.calculate(s).errors.includes('saleBeforeOwnership'));
});

test('collection lag creates an operating funding requirement, not an extra duplicate cost', () => {
  const s = fixture(); Object.assign(s.input, { horizon: 3, collectionDays: 45 });
  const r = investment.calculate(s);
  close(r.months[0].receipts, 0); close(r.months[1].receipts, 1500); close(r.months[2].receipts, 3000);
  close(r.receipts, 4500); close(r.outstandingReceivables, 4500);
  close(r.company.fundingGap, 1000); close(r.company.end, 1500);
});

test('cash sharing retains reserve as cash and allocates negative months honestly', () => {
  const s = fixture('sharing'); Object.assign(s.input, { assetPrice: 12000, principal: 12000, reserve: 200, operatorShare: 50 });
  let r = investment.calculate(s);
  close(r.months[0].fee, 400); close(r.company.net, 4800);
  close(r.owner.end, 7200); close(r.owner.reserve, 2400); close(r.owner.available, 4800);
  close(r.months[0].companyNet + r.months[0].ownerNet, 1000);
  s.shareBasis = 'collections'; r = investment.calculate(s);
  close(r.months[0].fee, 1500); close(r.months[0].ownerNet, -500);
  close(r.owner.fundingGap, 6000); close(r.owner.reserve, 0);
});

test('management revenue belongs to operator, underlying operating cash to owner', () => {
  const s = fixture('management'); Object.assign(s.input, { feeFixed: 200, feePercent: 10 });
  const r = investment.calculate(s);
  close(r.months[0].fee, 500); close(r.company.net, 6000); close(r.owner.net, 18000);
  close(r.company.net + r.owner.net, 24000);
});

test('new equity funds company, existing shares pay seller; dividends are not paid from negative cash', () => {
  const s = fixture('equity'); Object.assign(s.input, { assetPrice: 12000, equityCash: 10000, equityStake: 25, distribution: 50 });
  let r = investment.calculate(s);
  close(r.company.initial, 2000); close(r.owner.initial, 10000); close(r.months[0].dividend, 0);
  close(r.months[1].dividend, 1000); close(r.months[1].ownerNet, 250);
  s.equityEntry = 'secondary'; r = investment.calculate(s); close(r.company.initial, 12000);
  close(r.company.fundingGap, 12000); close(r.owner.initial, 10000);
});

test('terminal asset sale repays remaining loan once', () => {
  const s = fixture(); Object.assign(s.input, { horizon: 6, assetPrice: 12000, principal: 12000, resale: 9000 }); s.includeSale = true;
  const r = investment.calculate(s); close(r.terminal, 3000); close(r.company.end, 9000); close(r.remainingDebt, 0);
  close(r.company.operatingNet, 6000);
});

test('nonfinite, negative costs, overfunding and percentages above 100 are rejected', () => {
  const s = fixture();
  s.input.outbound = Infinity; assert.equal(investment.calculate(s).complete, false);
  s.input.outbound = 3000; s.input.cycleCost = -1; assert.equal(investment.calculate(s).complete, false);
  s.input.cycleCost = 1000; s.input.principal = 10; assert.ok(investment.calculate(s).errors.includes('principalExceedsAsset'));
  const equity = fixture('equity'); equity.input.equityStake = 101; assert.equal(investment.calculate(equity).complete, false);
});

function storageHarness(initial) {
  const storage = new Map(); if (initial) storage.set('maft_investment_v1', JSON.stringify(initial));
  const box = { console, Date, Math, JSON, Intl, Number, Object, Set, Array, String, Boolean, RegExp, URL, localStorage: { getItem: key => storage.get(key) ?? null, setItem: (key, val) => storage.set(key, val) }, crypto: { randomUUID: () => 'record-' + Math.random().toString(36).slice(2) } };
  box.globalThis = box;
  vm.runInNewContext(fs.readFileSync(require.resolve('./investment.js'), 'utf8'), box);
  return { api: box.MAFTInvestment, box, storage };
}

test('source-backed examples have known package facts and no invented finance results', () => {
  const { api } = storageHarness();
  const data = api.exportData(); assert.equal(api.validate(data), true);
  assert.equal(data.scenarios.length, 2);
  const janou = data.scenarios.find(s => s.sourceId === 'janou');
  assert.equal(janou.input.assetPrice, 533000); assert.equal(janou.input.units, 10);
  assert.equal(janou.input.leaseMonthly, null); assert.equal(api.calculate(janou).complete, false);
  assert.match(api.render(), /533/); assert.equal(api.stats().examples, 2);
  assert.doesNotThrow(() => api.mount(null));
});

test('remove examples preserves working records and persists after reload', () => {
  const { api, storage } = storageHarness();
  const data = api.exportData(), work = fixture(); work.id = 'real-record'; work.dataKind = 'actual';
  data.scenarios.push(work); data.activeId = work.id;
  assert.equal(api.importData(data).ok, true);
  assert.equal(api.clearExamples().ok, true);
  assert.equal(api.stats().examples, 0); assert.equal(api.stats().actual, 1);
  const reloaded = storageHarness(JSON.parse(storage.get('maft_investment_v1'))).api;
  assert.equal(reloaded.stats().total, 1); assert.equal(reloaded.exportData().examplesRemoved, true);
});

test('invalid import, unsafe source URL and write failure preserve saved records', () => {
  const { api, box } = storageHarness();
  const before = JSON.stringify(api.exportData());
  const invalid = api.exportData(); invalid.scenarios[0].input.assetPrice = 'NaN';
  assert.equal(api.importData(invalid).ok, false); assert.equal(JSON.stringify(api.exportData()), before);
  const unsafe = api.exportData(); unsafe.scenarios[0].sourceUrl = 'javascript:alert(1)';
  assert.equal(api.validate(unsafe), false);
  box.localStorage.setItem = () => { throw Error('quota'); };
  assert.equal(api.clearExamples().ok, false); assert.equal(JSON.stringify(api.exportData()), before);
});

test('cross-tab changes are not overwritten', () => {
  const { api, storage } = storageHarness(); const next = api.exportData();
  storage.set('maft_investment_v1', '{"changed":true}');
  const result = api.importData(next); assert.equal(result.ok, false); assert.equal(result.error, 'conflict');
  assert.equal(storage.get('maft_investment_v1'), '{"changed":true}');
});

test('explicit validated import recovers corrupt storage while preserving its exact raw copy', () => {
  const { api, storage } = storageHarness({ version: 999, importantLegacy: 'keep these bytes' });
  const raw = storage.get('maft_investment_v1');
  api.exportData();
  assert.equal(storage.get('maft_investment_v1'), raw, 'page loading does not overwrite unreadable data');
  assert.equal(api.clearExamples().ok, false, 'ordinary edits cannot erase unreadable storage');
  const validBackup = storageHarness().api.exportData();
  assert.equal(api.importData(validBackup).ok, true);
  const recovery = JSON.parse(storage.get('maft_investment_v1_recovery'));
  assert.equal(recovery[0].raw, raw);
  assert.equal(api.validate(JSON.parse(storage.get('maft_investment_v1'))), true);
  assert.equal(api.clearExamples().ok, true, 'successful recovery restores normal editing');
});

test('a working copy retains historical attribution and shows its supplementary evidence link', () => {
  const { api } = storageHarness(); const data = api.exportData();
  const s = data.scenarios[0]; s.id = 'working-copy'; s.isExample = false; s.dataKind = 'planning';
  s.sourceUrl = 'https://example.com/quote'; s.input.assetPrice = 99999; data.activeId = s.id;
  assert.equal(api.importData(data).ok, true);
  const html = api.render(); assert.match(html, /https:\/\/example.com\/quote/); assert.match(html, /Référence de départ uniquement/);
});
