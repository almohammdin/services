// Daftra stocktaking files, not the product catalogue or the balance report.
// Keep identifiers as text. Only the physical count is a numeric field.
const MAX_ROWS=5000,MAX_BYTES=5*1024*1024,MAX_COLS=96;
const csvHead=['المنتجات','اسم الوحدة الأكبر','العدد بالمخزون'];
const fields=['product','qty','unit','productId','serial','barcode','location'];
const identity=['product','productId','serial','barcode'];
const fail=(message,code='csv')=>{throw Object.assign(Error(message),{code})};
const text=v=>String(v??'').trim();
const label=value=>text(value).normalize('NFKC').toLowerCase()
 .replace(/[\u064b-\u065f\u0670\u200b-\u200f\u061c\u2066-\u2069ـ]/g,'')
 .replace(/[أإآٱ]/g,'ا').replace(/ة/g,'ه')
 .replace(/[-_.,:;#*()،/\s]+/g,' ').trim();
const titles=new Map();
function names(field,words,rank=1){
 for(const title of words.split('|'))titles.set(label(title),{field,rank});
}
names('product','المنتجات|المنتج|اسم المنتج|الصنف|اسم الصنف|اسم المنتج أو كوده|اسم أو كود المنتج|product|products|product name|item|item name');
names('product','الاسم|اسم|name|كود المنتج|رمز المنتج|كود الصنف|الكود|product code|item code|sku|code',2);
names('qty','العدد بالمخزون|العدد في المخزون|العدد الفعلي|الكمية الفعلية|العدد بالجرد|الكمية المجردة|الكمية المعدودة|كمية الجرد|عدد الجرد|physical count|physical quantity|actual count|actual quantity|actual qty|counted quantity|counted qty|counted stock');
names('qty','الكمية|كمية|العدد|عدد|qty|quantity|count',2);
names('unit','اسم الوحدة الأكبر|الوحدة الأكبر|اسم الوحدة|اسم وحدة القياس|unit name|larger unit name|largest unit name');
names('unit','الوحدة|وحدة القياس|وحدة|unit|larger unit|uom|unit of measure',2);
names('productId','رقم المنتج|معرف المنتج|الرقم التعريفي للمنتج|معرف الصنف|رقم الصنف|product id|product number|product no|item id');
names('serial','الرقم التسلسلي|رقم تسلسلي|رقم المنتج التسلسلي|الرقم التسلسلي للمنتج|السيريال|serial|serial no|serial number|product serial|product serial number');
names('barcode','الباركود|باركود|رقم الباركود|الرمز الشريطي|barcode|bar code|ean|gtin');
names('location','اسم المستودع|المستودع|المخزن|اسم المخزن|الموقع|اسم الموقع|warehouse|warehouse name|store|store name|location');
names('location','الفرع|اسم الفرع|اسم المشتل|اسم المزرعة|branch|branch name',2);
names('location','معرف الفرع|الرقم التعريفي للفرع|رقم الفرع|معرف المستودع|رقم المستودع|الرقم التعريفي للمستودع|branch id|warehouse id|store id',3);
const masterFields=new Set('الرقم التعريفي للفرع|معرف الفرع|اسم الفرع|الفرع|التصنيف|سعر البيع|سعر الشراء|branch id|branch|category|purchase price|sale price'.split('|').map(label));
// A manual override must not turn the system balance, shortage or surplus
// into a physical count. Arabic labels can occur with or without the article.
const nonCount=/برنامج|نظام|دفتري|متوقع|فرو?ق|عجز|نقص|زياد|رصيد|تكلف|سعر|قيمه|شحنه|دفعه|صلاحيه|تاريخ|\b(system|program|expected|balance|diff|differences?|shortage|surplus|variance|price|cost|batch|expiry|expiration|date|overage)\b/;
function mappingFor(headers){
 const keys=headers.map(label),recognized=keys.map(k=>titles.get(k));
 const mapping={};
 for(const field of fields){
  const hits=recognized.map((v,i)=>v?.field===field?i:-1).filter(i=>i>=0);
  const top=Math.min(...hits.map(i=>recognized[i].rank));
  const preferred=hits.filter(i=>recognized[i].rank===top);
  // Ambiguous headings go back to the user for a choice.
  mapping[field]=preferred.length===1?preferred[0]:-1;
 }
 if(!recognized.some(h=>h?.field==='qty')&&identity.some(k=>mapping[k]>=0)&&
  keys.every((k,i)=>!k||recognized[i]||masterFields.has(k))){
  fail('هذا ملف منتجات بلا كميات جرد. ارفعه في «المستندات» لربطه بالفرع، أو اختر ملف ورقة الجرد من دفترة.','catalog');
 }
 return mapping;
}

// 'Serial' on Daftra's stocktaking template refers to unit tracking, not
// the product record's serial. Never discard a populated tracking column.
const tracking=/شحنه|شحنات|دفعه|دفعات|انتهاء|صلاحيه|تتبع|ارقام تسلسليه|ارقام التسلسليه|\b(lot|shipment|batch|expiry|expiration|tracking|serials)\b/;
function guardTracking(headers,data){
 const keys=headers.map(label),trackedLayout=keys.some(k=>tracking.test(k));
 keys.forEach((key,i)=>{
  const serial=titles.get(key)?.field==='serial';
  if(!serial&&!tracking.test(key))return;
  const whole=tracking.test(key)||key==='serial'||trackedLayout;
  if(data.some(row=>row[i]&&(whole||/[,،;؛\n]/.test(row[i]))))
   fail('الملف يتضمن أرقام تتبع أو شحنات أو تواريخ انتهاء. راجع هذه المنتجات في دفترة واستورد الأصناف غير المتتبعة في ملف مستقل.','tracking');
 });
}

function decode(bytes){
 if(!(bytes instanceof Uint8Array)||!bytes.length)fail('اختر ملف جرد CSV يحتوي على بيانات.');
 if(bytes.length>MAX_BYTES)fail('يتجاوز الملف 5 ميغابايت. قسمه إلى ملفات أصغر.');
 const encoding=bytes[0]===255&&bytes[1]===254?'utf-16le':bytes[0]===254&&bytes[1]===255?'utf-16be':'utf-8';
 let raw;
 try{raw=new TextDecoder(encoding,{fatal:true}).decode(bytes)}
 catch{fail('تعذرت قراءة الملف. احفظه بصيغة CSV UTF-8 ثم أعد المحاولة.')}
 if(raw.includes('\0')||raw.startsWith('PK\x03\x04'))fail('اختر ملف CSV، أو احفظ ورقة Excel بصيغة CSV UTF-8.');
 return raw.replace(/\r\n?/g,'\n');
}
function separator(raw){
 const counts=new Map([[',',0],[';',0],['\t',0]]);
 let quoted=false;
 for(const c of raw){
  if(c==='"')quoted=!quoted;
  else if(!quoted){
   if(c==='\n')break;
   if(counts.has(c))counts.set(c,counts.get(c)+1);
  }
 }
 const best=Math.max(...counts.values()),choices=[...counts.keys()].filter(k=>counts.get(k)===best);
 if(!best||choices.length!==1)fail('اختر ملف CSV بعناوين أعمدة مفصولة بفاصلة أو فاصلة منقوطة أو علامة جدولة.');
 return choices[0];
}

// Reject incomplete records instead of losing the last quantity or shifting
// values to a different product. Physical line numbers also count quoted lines.
export function readCsv(bytes){
 let raw=decode(bytes);
 let line=1;
 const prefix=raw.match(/^(?:[ \t]*\n)*(?:sep=([,;\t])\n)?/i)[0];
 const explicit=prefix.match(/sep=([,;\t])/i)?.[1];
 line+=(prefix.match(/\n/g)||[]).length;
 raw=raw.slice(prefix.length);
 const delimiter=explicit||separator(raw),data=[],lines=[];
 let headers,row=[],value='',quoted=false,closed=false,first=line;
 const malformed=()=>fail('راجع علامات الاقتباس في السطر '+first+'.');
 function field(){
  if(row.length>=MAX_COLS)fail('الأعمدة كثيرة. صدّر أعمدة المنتج والوحدة والعدد بالمخزون فقط.');
  row.push(value.trim());value='';closed=false;
 }
 function record(){
  field();
  if(row.some(Boolean)){
   if(!headers)headers=row;
   else{
    if(row.length!==headers.length)fail('عدد الأعمدة مختلف في السطر '+first+'. راجع الفواصل في الملف.');
    if(data.length>=MAX_ROWS)fail('الملف يتجاوز 5,000 بند. قسمه إلى ملفات أصغر.');
    data.push(row);lines.push(first);
   }
  }
  row=[];first=++line;
 }
 for(let i=0;i<raw.length;i++){
  const c=raw[i];
  if(quoted){
   if(c==='"'){
    if(raw[i+1]==='"'){value+='"';i++}
    else{quoted=false;closed=true}
   }else{
    if(c==='\n')line++;
    value+=c;
   }
  }else if(c===delimiter)field();
  else if(c==='\n')record();
  else if(closed){if(!/[ \t]/.test(c))malformed()}
  else if(c==='"'){
   if(value.trim())malformed();
   quoted=true;value='';
  }else value+=c;
  if(value.length>16384)fail('النص طويل جدا في السطر '+first+'. اختر أعمدة الجرد فقط.');
 }
 if(quoted)malformed();
 record();
 if(!headers||!data.length)fail('ملف الجرد فارغ. اختر ملفا يضم عناوين الأعمدة وبنود الجرد.');
 const mapping=mappingFor(headers);
 guardTracking(headers,data);
 return {headers,data,lines,delimiter,mapping};
}

function count(v,line){
 const original=text(v);
 if(!original)return '';
 const q=original.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/٫/g,'.');
 const normalized=/^\d{1,3}([,٬]\d{3})+(\.\d+)?$/.test(q)?q.replace(/[,٬]/g,''):q;
 const clean=normalized.includes('.')?normalized.replace(/0+$/,'').replace(/\.$/,''):normalized;
 if(!/^\d+(?:\.\d+)?$/.test(normalized)||!/^\d+(?:\.\d{1,4})?$/.test(clean)||Number(clean)>999999999)
  fail('تحقق من العدد الفعلي في السطر '+line+'. أدخل رقما من 0 إلى 999,999,999 وبحد أقصى 4 منازل عشرية.');
 return String(Number(clean));
}
function cell(v,line,key){
 if(key==='qty')return count(v,line);
 const s=text(v);
 if(s.length>(key==='product'?160:key==='location'?100:64))fail('النص طويل في السطر '+line+'. تحقق من اختيار الأعمدة.');
 if(/[\x00-\x1f\x7f\u202a-\u202e\u2066-\u2069]/.test(s)||/^[\s\u200b-\u200f\u061c\ufeff]*[=+@-]/.test(s.normalize('NFKC')))
  fail('يحتوي السطر '+line+' على صيغة أو رمز غير صالح. استخدم نصا عاديا للمنتج والوحدة.');
 return s;
}

export function parseRows(sheet,mapping=sheet.mapping){
 const {headers,data,lines}=sheet;
 const column={};
 const seen=new Set();
 for(const key of fields){
  const i=mapping[key]??-1;
  if(i===-1)continue;
  if(!Number.isInteger(i)||i<0||i>=headers.length)fail('تحقق من اختيار الأعمدة.');
  if(seen.has(i))fail('اختر عمودا مختلفا لكل حقل.');
  seen.add(i);column[key]=i;
 }
 if(!identity.some(k=>k in column))fail('اختر عمود المنتج أو رقمه أو الرقم التسلسلي أو الباركود.');
 if(!('qty' in column))fail('اختر عمود العدد بالمخزون من ورقة الجرد.');
 const quantityLabel=label(headers[column.qty]),known=titles.get(quantityLabel);
 if(known?known.field!=='qty':nonCount.test(quantityLabel)||masterFields.has(quantityLabel))
  fail('اختر العدد الذي جرى عده فعليا. لا تستخدم رصيد البرنامج أو فرق الجرد.');
 return data.map((record,index)=>{
  const line=lines[index],row={line};
  for(const key of fields)row[key]=cell(record[column[key]],line,key);
  if(!identity.some(k=>row[k]))fail('لم أجد منتجا في السطر '+line+'. راجع عمود المنتج.');
  return row;
 });
}

const quote=s=>'"'+s.replace(/"/g,'""')+'"';
export function writeCsv(rows,{template=false}={}){
 if(!Array.isArray(rows)||(!rows.length&&!template))fail('لا توجد بنود جرد للتصدير.');
 if(rows.length>MAX_ROWS)fail('اختر 5,000 بند أو أقل لكل ملف.');
 const lines=[csvHead.map(quote).join(',')];
 for(const r of rows){
  const line=lines.length+1;
  const product=cell(r.product,line,'product'),unit=cell(r.unit,line,'unit'),qty=count(r.qty,line);
  if(r.tracking||r.lotNumber||r.batchNumber||r.expiryDate||r.serials?.length)
   fail('راجع بيانات التتبع في دفترة قبل تصدير الأصناف غير المتتبعة.','tracking');
  if(!product)fail('حدد اسم المنتج أو كوده في السطر '+line+'.');
  if(qty===''&&!template)fail('أدخل العدد الفعلي في السطر '+line+'. لا تترك الكمية فارغة.');
  lines.push([product,unit,qty].map(quote).join(','));
 }
 return '\ufeff'+lines.join('\r\n')+'\r\n';
}
