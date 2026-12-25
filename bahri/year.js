(() => {
  'use strict';

  // Monthly inputs and payouts have at most two decimal places.
  const cents = value => Math.round(value * 100);
  function rounded(n, d) {
    if (!d) return null;
    if (n < 0) return -rounded(-n, d);
    const divisor = BigInt(d);
    return Number((2n * BigInt(n) + divisor) / (2n * divisor)) / 100;
  }

  function summarize(year, get, {personal = false} = {}) {
    const grouped = new Map();
    let count = 0, paid = 0, cap = 0, scores = 0;
    const months = Array.from({length:12}, (_, index) => {
      const key = year + '-' + String(index + 1).padStart(2, '0');
      const month = get(key);
      const items = month?.items || [];
      const value = id => items.find(r => r.id === id)?.value ?? null;
      const sales = value('sales'), profit = value('profit');
      const entry = {key, state:'empty', score:null, earned:null, cap:month?.cap ?? null, sales, profit};
      if (!items.some(r => Number.isFinite(r.value))) return entry;
      entry.state = 'partial';
      if ((!personal && (!Number.isFinite(sales) || sales <= 0 || !Number.isFinite(profit))) ||
          (personal && items.some(r => r.unit === 'ratio' || r.unit === 'sales')) ||
          !Number.isFinite(month.cap) || month.cap < 0 ||
          new Set(items.map(r => r.id)).size !== items.length ||
          items.some(r => !Number.isFinite(r.weight) || r.weight <= 0) ||
          items.reduce((sum, r) => sum + cents(r.weight), 0) !== 10000) return entry;
      const result = Bahri.calculate(month);
      if (result.missing) return entry;

      count++;
      paid += cents(result.earned);
      cap += cents(month.cap);
      scores += Math.round(result.score * 1000);
      for (const item of result.rows) {
        const {id, name, unit} = item;
        // A custom ratio uses sales from just the months in which it existed.
        const group = grouped.get(id) || {id, name, unit, sum:0, sales:0, count:0, hits:0};
        group.sum += cents(item.value);
        group.sales += cents(sales);
        group.count++;
        if (item.status === 'full') group.hits++;
        grouped.set(id, group);
      }
      return {...entry, state:'complete', score:result.score, earned:result.earned};
    });

    const rows = Array.from(grouped.values(), ({id, name, unit, sum, sales, count, hits}) => {
      // Operational percentages have no recorded denominators. Keep full precision for scoring.
      const avgOnly = unit === 'pct';
      const value = sum / (avgOnly ? 100 * count : 100);
      const actual = unit === 'ratio' ? rounded(BigInt(sum) * 10000n, sales)
        : avgOnly ? rounded(sum, count) : value;
      return {id, name, unit, value, actual, count, hits, avgOnly};
    });
    const profit = rows.find(r => r.id === 'profit');
    return {
      months, count, rows, paid:count ? paid / 100 : null, cap:count ? cap / 100 : null,
      sales:rows.find(r => r.id === 'sales')?.value ?? null,
      profit:profit?.value ?? null, margin:profit?.actual ?? null,
      average:count ? rounded(scores, 10 * count) : null
    };
  }

  function defaults() {
    const rules = Bahri.blank(Bahri.seed()['2026-12']);
    rules.cap = 10000;
    const sales = rules.items.find(r => r.id === 'sales');
    sales.target = 4320000;
    sales.partial = 3960000;
    for (const item of rules.items) {
      item.hint = item.unit === 'pct' ? 'متوسط النسب الشهرية للأشهر المكتملة.'
        : item.id === 'sales' ? 'مجموع المبيعات دون الضريبة للأشهر المكتملة.'
        : 'مجموع المبالغ للأشهر المكتملة كنسبة من مجموع مبيعاتها.';
    }
    return rules;
  }

  function hydrate(rules, summary) {
    const copy = structuredClone(rules);
    const rows = new Map(summary.rows.map(row => [row.id, row]));
    for (const item of copy.items) {
      if (item.id.startsWith('annual')) continue;
      const row = rows.get(item.id);
      item.value = summary.count && row?.count === summary.count && row.unit === item.unit ? row.value : null;
    }
    return copy;
  }

  globalThis.BahriYear = {summarize, defaults, hydrate};
})();
