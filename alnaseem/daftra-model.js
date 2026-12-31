// Counts are scoped to the chosen site and physical location. Never reconcile
// using approximate text, ledger estimates, prices or uncounted products.
import * as U from './count/units.js?v=3.7.0';
import {exactProduct} from './count/product-match.js?v=1';
const clean=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ');
const fold=s=>clean(s).toLowerCase().replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));
const full=p=>[p.name,p.pot].filter(Boolean).join(' ');
const check=(ok,message)=>{if(!ok)throw Error(message)};
const identities=['productId','serial','barcode'];
export function exportLines(record,key){
 check(record&&!record.void&&!record.trial&&record.kind==='count','اختر جردا معتمدا.');
 const selected=new Map();
 for(const item of record.rows){
  if(item.qty==null||String(item.qty).trim()==='')continue;
  check(!item.trial&&!item.proposal&&U.validQty(String(item.qty),U.area(item)),'راجع الأصناف والكميات في الجرد المعتمد.');
  check(!item.tracking&&!item.lotNumber&&!item.batchNumber&&!item.expiryDate&&!item.serials?.length,'راجع بيانات تتبع هذا المنتج في دفترة.');
  const id=key(item);
  const product=item.daftraProduct||(item.localId?full(item):item.name);
  const unit=item.daftraUnit||'';
  let line=selected.get(id);
  if(!line){
   line={item,product,qty:'0',unit};
   selected.set(id,line);
  }
  check(line.unit===unit&&line.product===product&&(!item.serial||line.item.serial===item.serial),'للصنف نفسه وحدات أو أكواد مختلفة. راجع ورقة الجرد.');
  line.qty=String(Math.round((Number(line.qty)+Number(item.qty))*10000)/10000);
 }
 return [...selected.values()];
}
export function checkExport(lines){
 const seen=new Set();
 for(const r of lines){
  const name=fold(r.product);
  check(name,'أدخل اسم المنتج في دفترة أو كوده.');
  check(!seen.has(name),'يتكرر «'+r.product+'». أدخل كود دفترة المميز لكل مقاس في الجدول.');
  seen.add(name);
 }
 return lines;
}
export function indexDirectory(items,key){
 const byKey=new Map(),lookup=new Map();
 function remember(field,value,id){
  if(!clean(value))return;
  const k=field+':'+fold(value);
  if(!lookup.has(k))lookup.set(k,new Set());
  lookup.get(k).add(id);
 }
 for(const item of items){
  const id=key(item);
  if(!byKey.has(id))byKey.set(id,item);
  for(const f of identities){
   remember(f,item[f],id);
   remember('product',item[f],id);
  }
  for(const value of [item.name,item.daftraProduct,full(item)])remember('product',value,id);
 }
 return {byKey,find:(field,value)=>lookup.get(field+':'+fold(value))||new Set()};
}
function locate(row,directory){
 let candidates;
 for(const field of [...identities,'product']){
  if(!row[field])continue;
  const found=directory.find(field,row[field]);
  if(!found.size){
   if(field==='product'&&candidates?.size)return {error:'اسم المنتج أو كوده لا يطابق بياناته'};
   if(field!=='product')return {error:'لم يتطابق '+({productId:'رقم المنتج',serial:'الرقم التسلسلي',barcode:'الباركود'})[field]};
   return {};
  }
  candidates=candidates?[...candidates].reduce((s,id)=>found.has(id)?s.add(id):s,new Set()):found;
  if(!candidates.size)return {error:'تعارضت بيانات المنتج'};
 }
 if(!candidates?.size)return {error:'حدد المنتج'};
 if(candidates.size>1)return {options:[...candidates]};
 return {item:directory.byKey.get([...candidates][0])};
}
export function inspectRows(rows,context,choices=new Map()){
 const {items,key,retail,site,title,unmatched=[],balances=[]}=context;
 const directory=indexDirectory(items,key);
 const previous=new Map(balances.map(r=>[key(r.item),r.qty]));
 const stock=[],issues=[],skipped=[],assigned=new Map(),newNames=[];
 const locations=new Set(rows.filter(r=>r.qty!=='').map(r=>clean(r.location)).filter(Boolean));
 check(locations.size<2,'الملف يتضمن أكثر من مستودع. صدّر ورقة مستقلة لكل مستودع.');
 const location=Array.from(locations)[0];
 if(location){
  const place=v=>fold(v).replace(/^(فرع|مستودع|مشتل)\s+/,'');
  check([site,title].some(s=>s&&place(s)===place(location)),'موقع الملف «'+location+'» يختلف عن الموقع المحدد. راجع المستودع.');
 }
 const units=new Set();
 for(const r of rows){
  if(r.qty===''){skipped.push(r);continue}
  const selection=choices.get(r.line)||{};
  const fail=message=>issues.push({r,error:message});
  const match=locate(r,directory);
  if(match.error){fail(match.error);continue}
  let item=match.item;
  if(match.options){
   if(!match.options.includes(selection.id)){
    issues.push({r,options:match.options.map(id=>({id,item:directory.byKey.get(id)}))});continue;
   }
   item=directory.byKey.get(selection.id);
  }
  if(!item){
   if(!r.product||r.product.length>(retail?128:96)||/^[\d٠-٩۰-۹]+$/.test(r.product)){
    fail('استخدم اسم الصنف أو كودا موجودا');continue;
   }
   if(retail&&exactProduct(items,r.product)){fail('يوجد اسم مشابه جدا. اختر الكود المسجل في دفترة');continue}
   if(!selection.accept||(!retail&&!clean(selection.pot)&&!U.isTurf(r.product))){
    issues.push({r,fresh:true,needsPot:!retail&&!U.isTurf(r.product)});continue;
   }
   const pot=retail?'':U.isTurf(r.product)?U.areaUnit:clean(selection.pot);
   if(pot.length>64||U.invalidProduction(pot)||(!U.isTurf(r.product)&&U.area({pot}))){
    fail('راجع الوعاء أو المقاس');continue;
   }
   if(retail&&exactProduct(newNames,r.product)){fail('الصنف مكرر في الملف');continue}
   item={name:r.product,pot,height:'',diameter:'',barcode:'',localApproved:true,...(retail?{retail:true,productId:'',serial:''}:{})};
   newNames.push(item);
  }
  if(retail&&exactProduct(unmatched,item.name,item.barcode,item.pot)){fail('للصنف رصيد سابق بمعرف آخر');continue}
  const id=key(item),area=U.area(item);
  if(!U.validQty(r.qty,area)){fail('العدد لا يناسب وحدة الصنف');continue}
  if(assigned.has(id)){fail('الصنف مكرر مع السطر '+assigned.get(id)+'، اجمع كمياته في سطر واحد');continue}
  assigned.set(id,r.line);
  if(r.unit){
   if(item.daftraUnit&&fold(item.daftraUnit)!==fold(r.unit)){fail('وحدة العد مختلفة عن الجرد السابق');continue}
   const surface=/^(متر مربع|م²|م2|m2|m²|sqm|square meters?)$/i.test(r.unit);
   if(area!==surface){fail('وحدة المساحة مختلفة عن وحدة الصنف');continue}
   if(!surface&&!/^(?:شتلة|شتله|حبة|حبه|قطعة|قطعه|وحدة|وحده|unit|piece|pcs|pc|each|ea)$/i.test(r.unit))units.add(r.unit);
  }
  stock.push({line:r.line,item,from:previous.get(id),qty:r.qty,product:r.product||item.name,unit:r.unit||item.daftraUnit||''});
 }
 return {stock,issues,skipped,units:[...units],ready:!!stock.length&&!issues.length,newCount:newNames.length,location};
}
// Keep the observation time of lines omitted from today's import, so a
// later movement is not silently swallowed by a partial recount.
export function mergeCount(prior,next,key){
 if(!prior||prior.void)return next;
 const incoming=new Set(next.map(key));
 const keep=prior.rows.filter(row=>!incoming.has(key(row))).map(row=>({...row,observedAt:row.observedAt||prior.updated}));
 return [...keep,...next];
}
