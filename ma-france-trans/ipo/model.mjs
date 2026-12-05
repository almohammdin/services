export function evaluateDeal({value,primary,secondary,holding,debt,pe,evMultiple}) {
  const inputs=[value,primary,secondary,holding,debt,pe,evMultiple];
  if (inputs.some(x=>!Number.isFinite(x)) || value<=0 || primary<0 || secondary<0 || value<=primary || holding<0 || holding>100 || pe<=0 || evMultiple<=0) return null;
  const pre=value-primary;
  const originalValue=holding/100*pre;
  if (secondary>originalValue || pre+debt<0) return null;
  return {
    pre,enterprise:pre+debt,profit:pre/pe,ebitda:(pre+debt)/evMultiple,
    founder:(originalValue-secondary)/value*100,
    other:(1-holding/100)*pre/value*100,
    public:(primary+secondary)/value*100,
    proceeds:primary+secondary
  };
}
export const REFERENCE={value:200,primary:15,secondary:45,holding:100,debt:40,pe:11,evMultiple:2433.6/336.9};
export const DEALS=[[100,40,10],[150,40,15],[150,40,5],[200,40,20],[200,45,15],[200,50,10]];
