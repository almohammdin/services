(() => {
  'use strict';

  // All figures below are illustrative. Ratio inputs are riyals, not percentages.
  function seed() {
    const specs = [
      ['sales', 'المبيعات دون الضريبة', 360000, 20, 'min', 'sales', 330000, 'إجمالي مبيعات الشهر بعد الخصومات والمرتجعات ودون ضريبة القيمة المضافة.'],
      ['profit', 'هامش صافي الربح', 12, 25, 'min', 'ratio', 10, 'أدخل صافي ربح الشهر بالريال بعد جميع المصروفات، وسجل الخسارة بالسالب.'],
      ['food', 'تكلفة البضاعة', 42, 15, 'max', 'ratio', 44, 'قيمة المخزون أول الشهر مع صافي المشتريات، بعد طرح مخزون آخر الشهر.'],
      ['labor', 'تكلفة العمالة', 21, 10, 'max', 'ratio', 23, 'إجمالي تكاليف العاملين خلال الشهر، بما فيها الرواتب والبدلات.'],
      ['fees', 'عمولات التطبيقات', 5, 10, 'max', 'ratio', 6, 'إجمالي عمولات تطبيقات التوصيل بالريال. تحسب النسبة من مبيعات المطعم كلها.'],
      ['quality', 'جودة التشغيل', 95, 10, 'min', 'pct', 90, 'نسبة البنود المطابقة من إجمالي البنود المفحوصة في جولات الجودة.'],
      ['reports', 'دقة التقارير', 100, 5, 'min', 'pct', 95, 'نسبة التقارير الصحيحة من أول تسليم من إجمالي التقارير المطلوبة.'],
      ['plan', 'إنجاز الخطط', 90, 5, 'min', 'pct', 80, 'نسبة المهام المنجزة في موعدها من إجمالي المهام المستحقة هذا الشهر.']
    ];
    const samples = [
      [335000, 36180, 147400, 73700, 20100, 94, 100, 88],
      [365000, 43435, 156950, 76650, 20440, 96, 98, 92],
      [349000, 42578, 146580, 76780, 20242, 93, 100, 86],
      [378000, 48384, 156870, 77490, 18522, 97, 100, 86],
      [365000, 39420, 159140, 75920, 19345, 96, 100, 94],
      [382000, 49660, 164260, 76400, 24830, 97, 100, 93]
    ];
    const months = {};
    samples.forEach((values, i) => {
      const items = specs.map(([id, name, target, weight, dir, unit, partial, hint], j) => {
        let note = '';
        const decision = i === 5 && id === 'fees';
        if (i === 5 && id === 'food') note = 'زاد الهدر في تجهيز الأسماك. بدأنا وزن الكميات قبل التجهيز وبعده، ونراجع الفرق نهاية الأسبوع.';
        if (decision) note = 'ارتفعت تكلفة الطلبات عبر التطبيقات. نطلب الموافقة على تجربة عرض للطلبات المباشرة لمدة أسبوعين وقياس أثره على الربح.';
        return {id, name, target, weight, dir, unit, value: values[j], partial, hint, note, decision};
      });
      months['2026-' + String(7 + i).padStart(2, '0')] = {cap: 5000, items};
    });
    return months;
  }

  function blank(month) {
    return {...month, items: month.items.map(item => ({...item, value: null, note: '', decision: false}))};
  }

  // Preserve decimal boundaries when comparing amounts to percentages.
  function fraction(number) {
    const [decimal, exp = '0'] = String(number).toLowerCase().split('e');
    const digits = (decimal.split('.')[1] || '').length - Number(exp);
    return [BigInt(decimal.replace('.', '')) * 10n ** BigInt(Math.max(-digits, 0)), 10n ** BigInt(Math.max(digits, 0))];
  }

  function round(n, d) {
    if (n < 0n) return -round(-n, d);
    return (2n * n + d) / (2n * d);
  }

  function calculate(month) {
    const sales = month.items.find(item => item.id === 'sales')?.value;
    const [salesN, salesD] = Number.isFinite(sales) && sales > 0 ? fraction(sales) : [0n, 1n];
    const [capN, capD] = fraction(Number.isFinite(month.cap) && month.cap >= 0 ? month.cap : 0);
    const capCents = round(capN * 100n, capD);
    const weights = month.items.map(item => fraction(Number.isFinite(item.weight) && item.weight > 0 ? item.weight : 0));
    const scale = weights.reduce((m, [, d]) => d > m ? d : m, 1n);
    let weight = 0n, allocated = 0n, points = 0n, paid = 0n, full = 0, missing = 0, carry = 1n;

    const rows = month.items.map((item, i) => {
      const [wn, wd] = weights[i];
      const w = wn * (scale / wd);
      weight += w;
      // Round cumulative shares so allocated cents add up to the cap at 100%.
      const next = round(capCents * weight, 100n * scale);
      const possibleCents = next - allocated;
      allocated = next;
      const possible = Number(possibleCents) / 100;
      if (!Number.isFinite(item.value) || !Number.isFinite(item.target) || (item.unit === 'ratio' && salesN === 0n)) {
        missing++;
        return {...item, actual: null, status: 'empty', possible, earned: null, lost: null};
      }

      let [n, d] = fraction(item.value);
      if (item.unit === 'ratio') {
        n *= 100n * salesD;
        d *= salesN;
      }
      function meets(threshold) {
        const [tn, td] = fraction(threshold);
        return item.dir === 'max' ? n * td <= tn * d : n * td >= tn * d;
      }
      const status = meets(item.target) ? 'full' : Number.isFinite(item.partial) && meets(item.partial) ? 'half' : 'miss';
      const units = status === 'full' ? 2n : status === 'half' ? 1n : 0n;
      if (status === 'full') full++;
      points += units * w;
      const twice = units * possibleCents + carry;
      const earnedCents = twice / 2n;
      carry = twice % 2n;
      paid += earnedCents;
      return {...item, actual: Number(round(n * 100n, d)) / 100, status, possible,
        earned: Number(earnedCents) / 100, lost: Number(possibleCents - earnedCents) / 100};
    });
    return {rows, score: missing ? null : Number(points) / (2 * Number(scale)),
      earned: missing ? null : Number(paid) / 100, lost: missing ? null : Number(allocated - paid) / 100, full, missing};
  }

  globalThis.Bahri = {seed, calculate, blank};
})();
