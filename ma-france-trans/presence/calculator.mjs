/** Incremental return-load economics. All money is in MAD (DH). */
export const defaults = Object.freeze({subscription:1000, operations:500, revenue:8000, incremental:5000, loads:3});

export function parseAmount(raw) {
  let text = String(raw).trim().replace(/[٠-٩]/g, d=>String(d.charCodeAt(0)-1632)).replace(/[۰-۹]/g,d=>String(d.charCodeAt(0)-1776));
  text = text.replace(/[\s,٬]/g,'').replace(/٫/g,'.');
  return /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(text) ? Number(text) : NaN;
}

export function calculate(values) {
  const keys = Object.keys(defaults);
  if (keys.some(k=>!Number.isFinite(values[k]) || values[k]<0 || values[k]>1e9) || !Number.isInteger(values.loads)) {
    return {valid:false};
  }
  // Round to centimes before division so 0.10 + 0.20 does not require a fourth load.
  const cents = k => Math.round(values[k] * 100);
  const monthlyCents = cents('subscription') + cents('operations');
  const marginCents = cents('revenue') - cents('incremental');
  const monthly = monthlyCents / 100;
  const margin = marginCents / 100;
  const breakEven = monthlyCents === 0 ? 0 : marginCents > 0 ? Math.ceil(monthlyCents / marginCents) : null;
  const net = (marginCents * values.loads - monthlyCents) / 100;
  return {valid:true,monthly,margin,breakEven,net};
}
