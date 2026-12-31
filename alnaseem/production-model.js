// Pure planner. The caller supplies the signed-in workspace's saved, non-trial
// ledger, canonical grade key and unit classifier. No monetary or inferred sales.
const dayMs = 86400000;
const validDay = d => typeof d === 'string' && /^\d{4}-\d\d-\d\d$/.test(d) &&
  Number.isFinite(Date.parse(d)) && new Date(d).toISOString().slice(0,10) === d;
const shift = (d,n) => new Date(Date.parse(d) + n*dayMs).toISOString().slice(0,10);
const round = n => Math.round(n*10000)/10000;
const numeric = x => typeof x === 'number' || typeof x === 'string' && /^\d+(?:\.\d+)?$/.test(x) ? Number(x) : NaN;
const validQty = (x,area) => Number.isFinite(x) && x >= 0 && x <= 9999999999.9999 &&
  (area ? round(x) === x : Number.isInteger(x));
const live = r => r && !r.void && !r.trial && !r.pending && !r.cancelled && !r.deleted &&
  !['cancelled','void','pending','draft','rejected'].includes(r.status);

// Prefer the latest saved revision including tombstones. Identical-looking
// independent transactions are valid, so never deduplicate sales by quantity.
function latest(list) {
  const byId = new Map();
  for (const r of list) {
    if (!r) continue;
    const id = r.id || r, prev = byId.get(id);
    if (!prev || (Number(r.rev)||0) >= (Number(prev.rev)||0)) byId.set(id,r);
  }
  return [...byId.values()].filter(live);
}

export function forecast({today,days=90,moves=[],balances=[],records=[],key,area,verified=false}) {
  if (!validDay(today) || !Number.isInteger(days) || days < 1 || days > 365) return [];
  const until = shift(today,days), first = shift(today,-89), previous = shift(today,-179);
  const lastYear = (Number(today.slice(0,4))-1) + today.slice(4);
  const anchor = validDay(lastYear) ? lastYear : lastYear.slice(0,8)+'28';
  const seasonEnd = shift(anchor,days);
  const rows = new Map();
  const usable = item => typeof item?.name === 'string' && !!item.name.trim();
  function row(item) {
    const id = key(item);
    if (!rows.has(id)) rows.set(id,{
      id,item,area:!!area(item),sales:0,returns:0,salesCount:0,lastSale:null,
      priorNet:null,seasonNet:null,orders:0,by:until,records:[],plan:null,
      available:null,held:0,oldestCount:null,stale:false,
      daily:new Map(),seenOrders:new Set(),places:new Set(),invalidStock:false
    });
    return rows.get(id);
  }

  for (const m of latest(moves)) {
    if (!['sale','return'].includes(m.type) || m.internal || !usable(m.item) ||
        !validDay(m.date) || m.date > today || m.date <= anchor) continue;
    const qty = numeric(m.qty);
    if (!validQty(qty,area(m.item)) || qty <= 0) continue;
    if (m.date < previous && m.date > seasonEnd) continue;
    const r = row(m.item), delta = m.type === 'sale' ? qty : -qty;
    if (m.date <= seasonEnd) r.seasonNet = round((r.seasonNet ?? 0) + delta);
    if (m.date < previous) continue;
    if (m.date < first) r.priorNet = round((r.priorNet ?? 0) + delta);
    else if (m.type === 'return') r.returns = round(r.returns + qty);
    else {
      r.sales = round(r.sales + qty);
      r.salesCount++;
      r.daily.set(m.date,round((r.daily.get(m.date)||0) + qty));
      if (!r.lastSale || r.lastSale < m.date) r.lastSale = m.date;
    }
  }

  for (const rec of latest(records)) {
    if (!usable(rec.item)) continue;
    if (rec.kind === 'plan') {
      row(rec.item).plan = rec;
      continue;
    }
    // Only unfulfilled, unallocated commitments enter the quantity. A tender
    // or study alone is evidence for the UI and never an outstanding order.
    if (rec.kind !== 'order' || !validDay(rec.deadline) || rec.deadline < today || rec.deadline > until) continue;
    const qty = numeric(rec.qty);
    if (!validQty(qty,area(rec.item)) || qty <= 0) continue;
    const ref = String(rec.ref || rec.id || '').normalize('NFKC').trim().toLowerCase();
    if (!ref) continue;
    const r = row(rec.item), shipment = JSON.stringify([ref,rec.deadline]);
    if (r.seenOrders.has(shipment)) continue;
    r.seenOrders.add(shipment);
    r.orders = round(r.orders + qty);
    r.records.push(rec);
    if (rec.deadline < r.by) r.by = rec.deadline;
  }

  // Ledger availability is already net of holds. Never subtract them twice.
  // A single questionable plot disqualifies the combined grade from deduction.
  for (const b of balances) {
    if (!live(b) || !usable(b.item)) continue;
    const r = rows.get(key(b.item));
    if (!r) continue;
    if (b.key != null) {
      if (r.places.has(b.key)) { r.invalidStock = true; continue; }
      r.places.add(b.key);
    }
    const held = b.held ?? 0, at = b.base?.date;
    if (validDay(at) && (!r.oldestCount || at < r.oldestCount)) r.oldestCount = at;
    if (at && validDay(at) && at < first) r.stale = true;
    if (b.confirmed !== true || b.unconfirmed || b.unverified || b.ambiguous ||
        !validDay(at) || at > today || !validQty(b.available,r.area) || !validQty(held,r.area) ||
        (b.qty != null && b.qty !== round(b.available + held))) r.invalidStock = true;
    if (Number.isFinite(b.available)) r.available = round((r.available ?? 0) + b.available);
    if (Number.isFinite(held)) r.held = round(r.held + held);
  }

  const result = [];
  for (const r of rows.values()) {
    const {daily,places,seenOrders,invalidStock,...out} = r;
    const saleDates = daily.size;
    const largestDay = Math.max(0,...daily.values());
    const concentrated = !!saleDates && largestDay >= r.sales/2;
    const periods = new Set([...daily.keys()].map(d => Math.floor((Date.parse(today)-Date.parse(d))/(30*dayMs)))).size;
    const confidence = !saleDates ? 'none' : concentrated || saleDates < 3 || periods < 2 ?
      'low' : saleDates >= 6 && periods === 3 ? 'high' : 'medium';
    const net = round(r.sales-r.returns);
    const up = n => r.area ? round(n) : Math.ceil(n-1e-9);
    const forecast = saleDates ? up(Math.max(net,0)*days/90) : null;
    // Existing orders consume the forecast, rather than adding the same
    // expected business twice. Unverified stock never changes this target.
    const target = forecast == null && !r.orders ? null : Math.max(forecast ?? 0,r.orders);
    const canVerify = r.available !== null && !r.stale && !invalidStock;
    const trusted = canVerify && (typeof verified === 'function' ? verified(r.id) : verified) === true;
    const gap = trusted && target != null ? round(Math.max(0,target-r.available)) : null;
    const rate = numeric(r.plan?.yieldPct), leadDays = numeric(r.plan?.lead);
    const yieldPct = rate > 0 && rate <= 100 ? rate : null;
    const lead = Number.isInteger(leadDays) && leadDays >= 0 && leadDays <= 9999 ? leadDays : null;
    const startBy = lead == null ? null : shift(r.by,-lead);
    const rawStart = gap != null && yieldPct != null ? up(gap*100/yieldPct) : null;
    const start = rawStart != null && Number.isFinite(rawStart) && rawStart <= Number.MAX_SAFE_INTEGER ? rawStart : null;
    const status = target == null ? 'review' : !target || gap === 0 ? 'covered' :
      !trusted ? 'verify' : startBy && startBy < today ? 'late' : start == null ? 'yield' : lead == null ? 'lead' : 'plan';
    result.push({...out,net,saleDates,largestDay,concentrated,periods,confidence,forecast,target,
      canVerify,verified:trusted,gap,lead,yieldPct,startBy,start,status});
  }
  return result.sort((a,b) => Number(a.area)-Number(b.area) || (b.target ?? -1)-(a.target ?? -1) ||
    b.saleDates-a.saleDates || a.item.name.localeCompare(b.item.name,'ar'));
}
