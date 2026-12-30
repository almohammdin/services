import * as U from './units.js?v=3.7.0';

// Rows remain the only source of stock. Batches account for how much of each
// row was counted with the tools. The balance, if any, is a manual entry.
const limit=9999999999;
const integer=(n,max=limit)=>Number.isSafeInteger(n)&&n>=0&&n<=max;
function valid(ok){if(!ok)throw Error('تحقق من بيانات الجرد.')}
export function checkedBatches(input,rows){
 if(input==null)return [];
 valid(Array.isArray(input)&&input.length<=1500);
 const used=new Map();
 let n=0;
 return input.map(({mode,lines,slots,gaps,progress,parts})=>{
  valid(mode==='grid'||mode==='direct');
  valid(integer(lines,99999)&&integer(slots,99999)&&integer(gaps)&&integer(progress,99999));
  valid(Array.isArray(parts)&&parts.length>0&&parts.length<=rows.length);
  n+=parts.length;valid(n<=15000);
  let total=0,plot;
  const seen=new Set();
  const entries=parts.map(({index,qty})=>{
   valid(integer(index,rows.length-1)&&!seen.has(index)&&integer(qty));
   const r=rows[index];
   valid(!U.area(r)&&U.validQty(r.qty));
   plot??=r.plot||'';valid((r.plot||'')===plot);
   seen.add(index);total+=qty;
   const amount=(used.get(index)||0)+qty;valid(amount<=Number(r.qty));
   used.set(index,amount);
   return {index,qty};
  });
  if(mode==='grid')valid(lines>0&&slots>0&&progress<=lines&&lines*slots===total+gaps);
  else valid(lines===0&&slots===0&&gaps===0);
  return {mode,lines,slots,gaps,progress,parts:entries};
 });
}
export function amounts(batches){
 const sum=new Map();
 for(const b of batches)for(const {index,qty} of b.parts)sum.set(index,(sum.get(index)||0)+qty);
 return sum;
}
export function shiftRows(batches,from,delta){
 for(const b of batches)for(const p of b.parts)if(p.index>=from)p.index+=delta;
}
// Rebuild totals from the untouched manual balance and the new batch list.
// Do not mutate a live form until every entry has passed validation.
export function replaceBatch(source,batches,fixed,position,next,identity){
 const rows=source.map(r=>({...r}));
 const out=structuredClone(batches);
 const before=amounts(out);
 for(const [index,qty] of before){
  const r=rows[index];
  const balance=Number(r.qty)-qty;
  valid(integer(balance));r.qty=balance||r.manualZero?String(balance):'';
 }
 if(next){
  const parts=next.parts.map(({item,index,qty})=>{
   const key=identity(item);
   if(!rows[index]||identity(rows[index])!==key)index=rows.findIndex(r=>identity(r)===key);
   if(index<0){
    index=rows.length;rows.push({...item,qty:''});
   }
   const r=rows[index];
   if(!before.has(index)&&r.qty!==''){
    valid(U.validQty(r.qty));r.manualZero=Number(r.qty)===0;
   }
   return {index,qty};
  });
  out[position]={...next,parts};
 }else out.splice(position,1);
 const counted=amounts(out);
 for(const [index,qty] of counted){
  const row=rows[index],sum=Number(row.qty)+qty;
  valid(integer(sum));row.qty=String(sum);
 }
 // Presets are a locked prefix. Remove only obsolete batch-created items.
 const remap=new Map(),remaining=[];
 for(const [i,r] of rows.entries()){
  if(before.has(i)&&!counted.has(i)){
   delete r.manualZero;
   if(i>=fixed&&r.qty==='')continue;
  }
  remap.set(i,remaining.length);remaining.push(r);
 }
 valid(remaining.length<=1500);
 for(const b of out)for(const p of b.parts)p.index=remap.get(p.index);
 return {rows:remaining,batches:checkedBatches(out,remaining)};
}
