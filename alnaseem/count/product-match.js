// Compare only with the products made available to this invitation.
// Keep codes literal, including leading zeros. Approximate results are hints only.
export const productText=value=>String(value??'').normalize('NFKC').toLowerCase()
 .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[০-৯०-९൦-൯]/g,c=>String((c.charCodeAt(0)&15)-6))
 .replace(/[\u064b-\u065f\u0670\u200e\u200f\u061c\u2066-\u2069ـ]/g,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/[^\p{L}\p{M}\p{N}.]+/gu,' ').trim();
const code=value=>String(value??'').trim().toLowerCase().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[০-৯०-९൦-൯]/g,c=>String((c.charCodeAt(0)&15)-6));
const words=s=>productText(s).replace(/(^| )ال(?=[ء-ي]{3})/g,'$1').replace(/([a-z])(?=[0-9])/g,'$1 ');
const full=p=>[p.name,p.pot].filter(Boolean).join(' ');
export function exactProduct(products,name,barcode='',pot=''){
 const typed=code(name),bar=code(barcode),label=words([name,pot].filter(Boolean).join(' '));
 if(bar){
  const hit=products.find(p=>code(p.barcode)===bar);
  if(hit)return hit;
 }
 if(typed){
  const hit=products.find(p=>[p.productId,p.serial,p.barcode].some(value=>value&&code(value)===typed));
  if(hit)return hit;
 }
 return label?products.find(p=>words(full(p))===label)||null:null;
}
// One omitted, repeated, substituted or transposed letter in a word.
// Do not approximate a size, barcode or serial.
function close(a,b){
 if(a.length<3||b.length<3||Math.abs(a.length-b.length)>1||/\d/.test(a+b))return false;
 let i=0;while(i<a.length&&a[i]===b[i])i++;
 if(a.length!==b.length)return a.length>b.length?a.slice(i+1)===b.slice(i):b.slice(i+1)===a.slice(i);
 return a.slice(i+1)===b.slice(i+1)||
  a[i]===b[i+1]&&a[i+1]===b[i]&&a.slice(i+2)===b.slice(i+2);
}
export function suggestProducts(products,query,limit=12){
 const q=words(query),ref=code(query);
 if(!q||!ref)return [];
 const terms=q.split(' '),matches=[];
 for(const p of products){
  const title=words(full(p)),keys=[p.barcode,p.productId,p.serial].map(code).filter(Boolean);
  let score=keys.includes(ref)?0:title===q?1:title.startsWith(q+' ')?2:
   title.startsWith(q)?3:keys.some(k=>k.startsWith(ref))?4:title.includes(q)?5:
    keys.some(k=>k.includes(ref))?6:0;
  if(!score&&!keys.includes(ref)){
   const tokens=title.split(' ');
   if(terms.every(t=>tokens.some(w=>w.startsWith(t))))score=7;
   else if(terms.every(t=>tokens.some(w=>w===t||close(t,w))))score=8;
   else continue;
  }
  matches.push({score,p});
 }
 // When a literal match exists, unrelated one-letter variants add noise.
 const direct=matches.filter(r=>r.score<8);
 return (direct.length?direct:matches).sort((a,b)=>a.score-b.score).slice(0,limit).map(m=>m.p);
}
