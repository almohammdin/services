// Historical daily totals are read-only inputs to the planner, not stock moves.
export const header = 'التاريخ,الصنف,الوعاء,السمك,الطول,المباع,المرتجع';
const clean = s => String(s ?? '').normalize('NFC').replace(/[\u200e\u200f\u061c\u2066-\u2069]/g,'')
  .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/٫/g,'.').trim();
const validDay = d => /^\d{4}-\d\d-\d\d$/.test(d) && Number.isFinite(Date.parse(d)) &&
  new Date(d).toISOString().slice(0,10) === d;
const identity = item => [item.name,item.pot,item.diameter,item.height]
  .map(s=>clean(s).toLowerCase().replace(/\s+/g,' '));

// A record must fit on one physical line so validation can name the exact
// line to correct. Handle quoted delimiters and escaped quotes from spreadsheets.
function split(line,delimiter,fail) {
  const cells = [];
  let value='', quoted=false, closed=false;
  for (let i=0;i<line.length;i++) {
    const c=line[i];
    if (quoted) {
      if (c !== '"') value+=c;
      else if (line[i+1] === '"') { value+='"'; i++; }
      else { quoted=false; closed=true; }
    } else if (c === delimiter) {
      cells.push(clean(value)); value=''; closed=false;
    } else if (c === '"' && !closed && !value.trim()) quoted=true;
    else if (c === '"' || closed && c.trim()) fail('راجع علامات الاقتباس حول الخلايا.');
    else value+=c;
  }
  if (quoted) fail('أغلق علامات الاقتباس في السطر نفسه.');
  cells.push(clean(value));
  return cells;
}

export function parseHistory(text,{today,key,area,canonical,catalog}) {
  function error(n,reason) { throw Error('السطر '+n+' · '+reason); }
  if (!validDay(today)) error(1,'تعذر تحديد تاريخ اليوم.');
  const known = new Map();
  const signature = x=>JSON.stringify([key(x),!!area(x),...identity(x)]);
  for (const raw of catalog) {
    if (!raw?.name) continue;
    const item=canonical(raw);
    known.set(signature(item),item);
  }
  const lines=String(text??'').replace(/^\ufeff/,'').split(/\r\n|\r|\n/);
  const out=[], seen=new Set();
  let delimiter, count=0;
  for (let i=0;i<lines.length;i++) {
    const line=lines[i];
    if (!line.trim()) continue;
    const fail=msg=>error(i+1,msg);
    const first=!delimiter;
    if (first) delimiter=line.includes('\t')?'\t':',';
    const fields=split(line,delimiter,fail);
    if (first && fields[0]==='التاريخ') {
      if (fields.length!==7 || fields.join(',')!==header) fail('رتب الأعمدة حسب النموذج.');
      continue;
    }
    if (++count>3000) fail('الحد الأقصى 3,000 صف بيانات.');
    if (fields.length<6 || fields.length>7) fail('يلزم 7 أعمدة حسب النموذج. يمكن ترك المرتجع فارغا.');
    const [date,name,pot,diameter,height,sold,returned]=fields;
    if (!validDay(date)) fail('أدخل تاريخا صحيحا بصيغة YYYY-MM-DD.');
    if (date>today) fail('تاريخ المبيعات يتجاوز اليوم.');
    if (!name) fail('أدخل اسم الصنف.');
    const input=canonical({name,pot,diameter,height});
    const item=known.get(signature(input));
    if (!item) fail('الصنف أو الوعاء أو المقاس غير مطابق لدليل الأصناف.');
    const surface=area(item);
    if (surface && (diameter||height)) fail('اترك السمك والطول فارغين عند قياس المساحة.');
    const pattern=surface?/^\d{1,10}(?:\.\d{1,4})?$/:/^\d{1,10}$/;
    if (!pattern.test(sold) || returned && !pattern.test(returned))
      fail(surface?'أدخل مساحة غير سالبة بدقة 4 منازل عشرية كحد أقصى.':'أدخل المباع والمرتجع كأعداد صحيحة غير سالبة.');
    const batch=JSON.stringify([date,key(item)]);
    if (seen.has(batch)) fail('تكرر الصنف بالمقاس نفسه في اليوم نفسه. اجمع كميات المواقع في صف واحد.');
    seen.add(batch);
    for (const [type,qty] of [['sale',Number(sold)],['return',Number(returned||0)]]) {
      if (qty>0) out.push({item,date,type,qty,id:'history:'+type+':'+batch});
    }
  }
  if (!out.length) error(1,'لم نجد أي كمية بيع أو مرتجع موجبة.');
  return out;
}

// Any saved sale or return takes precedence over the entire corresponding
// daily aggregate. Transfers and non-final entries must not censor real sales.
export function mergeHistory(moves,imported,key) {
  const live = m => m?.item?.name && (m.type==='sale'||m.type==='return') && !m.pending &&
    !m.trial && !m.internal && !m.void && !m.cancelled && !m.deleted &&
    !['pending','rejected','draft','cancelled','void'].includes(m.status) &&
    validDay(m.date) && Number.isFinite(+m.qty) && +m.qty>0;
  const day = m=>JSON.stringify([m.date,key(m.item)]);
  const saved=new Set(moves.filter(live).map(day));
  const used=new Set(), result=moves.slice();
  for (const m of imported) {
    if (!live(m)) continue;
    const group=day(m), id=m.type+':'+group;
    if (saved.has(group) || used.has(id)) continue;
    result.push(m);
    used.add(id);
  }
  return {moves:result,ignored:imported.length-(result.length-moves.length)};
}
