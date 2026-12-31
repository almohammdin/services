// Monthly sales for one authorized financial scope. No access to storage or the DOM.
(() => {
  'use strict';
  const months = fn => Array.from({length:12}, (_,m) => fn(m));
  const sum = xs => xs.reduce((total,n) => total+n, 0);
  const mean = xs => xs.length ? sum(xs)/xs.length : null;
  function median(xs) {
    if (!xs.length) return null;
    const sorted = xs.slice().sort((a,b) => a-b);
    const mid = Math.floor(sorted.length/2);
    return sorted.length%2 ? sorted[mid] : (sorted[mid-1]+sorted[mid])/2;
  }

  // A tie spanning third and fourth place has no unique winner. Keep equally
  // ranked months together or omit the tied group, never choose by calendar order.
  function ranked(values, sign=1) {
    const order = months(m => m).filter(m => Number.isFinite(values[m]))
      .sort((a,b) => sign*(values[b]-values[a]));
    if (order.length <= 3) return order;
    return order.slice(0,3).filter(m => sign*(values[m]-values[order[3]]) > 1e-9);
  }

  function build({years, year, units, ids, through, excluded=[]}) {
    const scope = [...new Set(ids)];
    const omitted = new Set(excluded);
    const registered = y => scope.filter(i => units[i]?.years?.[y]);
    const active = y => registered(y).filter(i => !omitted.has(i));
    const get = (i,y,m) => units[i]?.years?.[y]?.[m]?.[0];
    const valid = Number.isFinite;
    const aggregate = (sites,y,m,closed) => {
      const recorded = closed ? sites.map(i => get(i,y,m)).filter(valid) : [];
      const sales = recorded.length ? sum(recorded) : null;
      return {sales,partial:sales != null && recorded.length !== sites.length};
    };
    const totals = cells => {
      const complete = cells.every(c => c.sales != null && !c.partial);
      return {complete,total:complete ? sum(cells.map(c => c.sales)) : null};
    };
    // Work only on operating sites until every ratio and ranking is final.
    const rows = [...new Set(years)].sort((a,b) => a-b).map(y => {
      const siteIds = active(y);
      const last = active(y-1);
      const shared = siteIds.filter(id => last.includes(id));
      const excludedInPair = omitted.size && (siteIds.length !== registered(y).length ||
        last.length !== registered(y-1).length);
      const subset = !!excludedInPair || shared.length !== siteIds.length || shared.length !== last.length;
      const cells = months(m => {
        const closed = y+'-'+String(m+1).padStart(2,'0') <= through;
        const {sales,partial} = aggregate(siteIds,y,m,closed);
        const pairs = closed ? shared.filter(i => valid(get(i,y,m)) && valid(get(i,y-1,m))) : [];
        const matched = pairs.length;
        const prior = matched ? sum(pairs.map(i => get(i,y-1,m))) : null;
        const compared = matched ? sum(pairs.map(i => get(i,y,m))) : null;
        let growth = null, reason = '';
        if (!closed) reason = 'خارج الفترة المسجلة';
        else if (excludedInPair && !siteIds.length) reason = 'لا توجد مواقع تشغيلية للمقارنة';
        else if (sales == null) reason = 'المبيعات غير مسجلة';
        else if (partial) reason = 'مبيعات الشهر غير مكتملة';
        else if (!last.length) reason = 'لا توجد بيانات للسنة السابقة';
        else if (!shared.length) reason = 'لا توجد مواقع مشتركة';
        else if (matched !== shared.length) reason = 'بيانات الشهر المقابل غير مكتملة';
        else if (prior <= 0) reason = 'لا يمكن حساب النمو من أساس صفري أو سالب';
        else {
          growth = (compared-prior)/prior*100;
          if (excludedInPair) reason = 'المقارنة للمواقع التشغيلية المشتركة فقط';
          else if (subset) reason = 'المقارنة للمواقع المشتركة فقط';
        }
        return {sales,partial,growth,strength:null,reason,matched,sites:siteIds.length,subset,prior,compared,closed};
      });
      return {year:y,siteIds,cells,...totals(cells)};
    });

    // Keep every actual sale visible but compare only shared locations when
    // openings or closures changed the mix across complete years.
    const eligible = rows.filter(r => r.year <= year && r.total > 0);
    const reference = eligible.at(-1)?.siteIds || [];
    let base = eligible.slice(-3);
    let commonIds = reference.filter(id => base.every(r => r.siteIds.includes(id)));
    const commonMonthly = r => months(m => sum(commonIds.map(id => get(id,r.year,m))));
    // An empty or zero-sales intersection cannot supply a denominator. Fall
    // back to the latest exact site set, never splice together disjoint scopes.
    if (!commonIds.length || base.some(r => sum(commonMonthly(r))<=0)) {
      commonIds = reference.slice();
      base = eligible.filter(r => r.siteIds.length === reference.length &&
        reference.every(i => r.siteIds.includes(i))).slice(-3);
    }
    let restricted = base.some(r => r.siteIds.length !== commonIds.length);
    for (const row of rows) {
      const shared = base.includes(row) && row.siteIds.length !== commonIds.length;
      const amounts = shared ? commonMonthly(row) : row.cells.map(c => c.sales);
      const total = shared ? sum(amounts) : row.total;
      row.strengthTotal = total;
      row.cells.forEach((cell,m) => {
        cell.strengthSales = amounts[m];
        if (total > 0) cell.strength = (amounts[m]*12-total)/total*100;
      });
    }
    const baseYears = base.map(r => r.year);
    const profile = months(m => median(base.map(r => r.cells[m].strength)));
    const top = ranked(profile), low = ranked(profile,-1);
    const peaks = base.map(r => ranked(r.cells.map(c => c.strength)));
    const hits = months(m => peaks.filter(indices => indices.includes(m)).length);
    const share = top.length === 3 ?
      mean(base.map(r => sum(top.map(m => r.cells[m].strengthSales))/r.strengthTotal*100)) : null;

    // Flag an observed one-off high only with two below-average counterexamples.
    const spikes = [];
    if (base.length === 3) {
      for (const [i,row] of base.entries()) {
        for (const month of peaks[i]) {
          const strength = row.cells[month].strength;
          if (hits[month] !== 1 || strength <= 0) continue;
          const other = base.filter(r => r !== row).map(r => r.cells[month].strength);
          if (other.every(s => s < 0)) {
            spikes.push({year:row.year,month,strength,gap:strength-mean(other)});
          }
        }
      }
      spikes.sort((a,b) => b.gap-a.gap);
    }
    // Historical amounts stay exactly as recorded, even for a location under
    // construction. Never infer completeness of its sales from the comparison.
    if (omitted.size) for (const row of rows) {
      const raw = registered(row.year);
      if (raw.length === row.siteIds.length) continue;
      restricted = true;
      row.siteIds = raw;
      row.cells.forEach((cell,m) => {
        Object.assign(cell,aggregate(raw,row.year,m,cell.closed),{sites:raw.length});
      });
      Object.assign(row,totals(row.cells));
    }
    return {rows,baseYears,commonIds,restricted,profile,top,low,hits,share,spikes};
  }
  globalThis.NaseemSeasonModel = {build};
})();
