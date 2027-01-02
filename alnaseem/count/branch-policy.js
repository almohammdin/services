// Daftra product numbers are opaque text. Distinguish known exports without
// comparing a suffix, rewriting a code, or publishing a product list.
export function branchKey(site){
 const name=String(site||'').normalize('NFC').trim().replace(/^(?:(?:فرع|مشتل)\s+)+/,'').replace(/[ـ\u064B-\u065F]/g,'');
 return name==='الخيف'?'khayf':/^(?:الشرائع|الشرايع)$/.test(name)?'sharai':'';
}
export function acceptsCatalog(site,products){
 const key=branchKey(site);
 if(!key)return true;
 if(!Array.isArray(products))return false;
 // Old Khayf serials may be strictly numeric. The other branch also has
 // a legacy R prefix. A supervisor may import future, unrelated formats.
 const wrong=key==='khayf'?/^(?:PR|R)\d+$/i:/^KN\d+$/i;
 return !products.some(p=>p.productId&&wrong.test(String(p.serial||'').trim()));
}
export function acceptsSource(site,source){
 const key=branchKey(site);
 if(!key)return true;
 return branchKey(source)===key||(key==='sharai'&&String(source||'').normalize('NFC').trim()==='الراشدية');
}
