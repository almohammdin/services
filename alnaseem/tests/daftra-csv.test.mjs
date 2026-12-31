import {readCsv,parseRows,writeCsv} from '../daftra-csv.js';
import assert from 'node:assert/strict';
import test from 'node:test';

const read=s=>readCsv(new TextEncoder().encode(s));
const rows=s=>parseRows(read(s));
const code=value=>error=>error.code===value;
const base={product:'',qty:'',productId:'',serial:'',barcode:'',unit:'',location:''};

test('CSV uses three stocktaking fields, UTF-8 BOM, quoted text, CRLF, literal identifiers and explicit zeros',()=>{
 const items=[
  {product:'نبتة "أ", M12',unit:'صندوق',qty:'0012.5000',productId:'ignored',serial:'ignored',barcode:'ignored'},
  {product:'000009',qty:0}
 ];
 const csv=writeCsv(items);
 assert.equal(csv,'\ufeff"المنتجات","اسم الوحدة الأكبر","العدد بالمخزون"\r\n"نبتة ""أ"", M12","صندوق","12.5"\r\n"000009","","0"\r\n');
 assert.deepEqual(rows(csv),[
  {...base,line:2,product:items[0].product,unit:'صندوق',qty:'12.5'},
  {...base,line:3,product:'000009',qty:'0'}
 ]);
});

test('actual and system counts remain distinct in English and Arabic',()=>{
 const english=read('Product;Unit Name;System Count;Physical Count;Variance;Qty\rA;box;100;44;-56;500');
 assert.equal(english.delimiter,';');
 assert.deepEqual(parseRows(english),[{...base,line:2,product:'A',unit:'box',qty:'44'}]);
 const arabic=read('رقم المنتج,العدد بالبرنامج,الرقم التسلسلي,الباركود,العدد الفعلي,الكمية,الاسم,الفرع,المستودع\n003,45,PR-0004,0003,٥,99,ورد,فرع أول,مستودع أ');
 assert.deepEqual(parseRows(arabic),[{...base,line:2,product:'ورد',productId:'003',barcode:'0003',serial:'PR-0004',qty:'5',location:'مستودع أ'}]);
 assert.throws(()=>parseRows(arabic,{product:6,qty:1}),/رصيد البرنامج/);
 for(const heading of ['الفرق','العجز','الرصيد','الزيادة','فرق الجرد','فروق الجرد','فرق','عجز','زيادة','رصيد النظام','الكمية في البرنامج','System Count','Expected Qty','Stock Difference','العدد بالبرنامج']){
  const sheet=read('اسم المنتج,'+heading+'\nأ,99');
  assert.equal(sheet.mapping.qty,-1);
  assert.throws(()=>parseRows(sheet,{product:0,qty:1}),/العدد/);
 }
});

test('multiple identifiers and branch IDs are separate even without the product name',()=>{
 const file=read('الرقم التعريفي للفرع\tرقم المنتج\tرقم الباركود\tالعدد بالمخزون\n01\t0023\t000000000004\t11');
 assert.equal(file.delimiter,'\t');
 assert.deepEqual(parseRows(file),[{...base,line:2,productId:'0023',barcode:'000000000004',qty:'11',location:'01'}]);
 assert.throws(()=>parseRows(file,{location:0,qty:3}),/المنتج/);
});

test('blank counts remain uncounted, zeros are real counts and template blanks are explicit opt-in',()=>{
 assert.deepEqual(rows('Product,Physical Count\nA,\nB,٠').map(r=>r.qty),['','0']);
 assert.throws(()=>writeCsv([{product:'A',qty:''}]),/فارغة/);
 assert.throws(()=>writeCsv([]),/لا توجد/);
 assert.equal(rows(writeCsv([{product:'A'}],{template:true}))[0].qty,'');
 assert.equal(writeCsv([],{template:true}).split('\r\n').length,2);
});

test('the parser reports actual physical line numbers through blank lines and quoted notes',()=>{
 const sheet=read('\ufeffsep=;\r\nProduct;Notes;Physical Count\r\n\r\nA;"two\r\nlines, ""x""";0009\r\nB;;1');
 assert.deepEqual(sheet.lines,[4,6]);
 assert.equal(sheet.data[0][1],'two\nlines, "x"');
 assert.deepEqual(parseRows(sheet).map(r=>r.qty),['9','1']);
});

test('quantities support Arabic and Persian digits, strict grouping and four decimal places without rounding',()=>{
 const examples={'٠٠٠٠':'0','۱۲۳':'123','1,200':'1200','١٬٠٠١٫٠٠٠١':'1001.0001','999999999.000':'999999999','0.50000':'0.5'};
 for(const [value,expected] of Object.entries(examples)){
  const r=rows('المنتجات,العدد بالمخزون\nأ,"'+value+'"')[0];
  assert.equal(r.qty,expected);
 }
 for(const bad of ['-1','+2','1e5','3.00001','∞','2-3','12,5','1,00,000','9.','NaN','999999999.0001','1000000000']){
  assert.throws(()=>rows('Product,Physical Count\nA,"'+bad+'"'),/السطر 2/);
  assert.throws(()=>writeCsv([{product:'A',qty:bad}]),/السطر 2/);
 }
});

test('catalogue files with no physical counts are recognizable without confusing serial or ID columns for counts',()=>{
 for(const csv of [
  'رقم المنتج,الاسم,الرقم التسلسلي,الرقم التعريفي للفرع\n12,نبات,PR-01,فرع أول',
  'Product ID,Product Name,Barcode,Branch ID\n005,Blue,0005,01'
 ])assert.throws(()=>read(csv),code('catalog'));
});

test('tracking data cannot be dropped through an unmapped or unrecognized product column',()=>{
 for(const title of ['Serial','Lot Number','تاريخ الانتهاء','رقم الشحنة','رقم شحنة','رقم دفعة','تاريخ انتهاء','Expiry Date','Batch No','تاريخ انتهاء الصلاحية','الأرقام التسلسلية']){
  assert.throws(()=>read('Product,Physical Count,'+title+'\nA,1,001'),code('tracking'));
 }
 assert.throws(()=>read('المنتجات,العدد بالمخزون,الرقم التسلسلي\nأ,2,"SN1,SN2"'),code('tracking'));
 assert.throws(()=>writeCsv([{product:'A',qty:1,lotNumber:'L1'}]),code('tracking'));
 assert.equal(rows('Product,Physical Count,Serial,Lot Number,Expiry Date\nA,1,,,')[0].product,'A');
});

test('manual column selection is bounded and requires a distinct identity and quantity column',()=>{
 const sheet=read('نوع الشتلة,عد المستودع,عد المستودع\nنبتة,14,15');
 assert.equal(sheet.mapping.qty,-1);
 assert.throws(()=>parseRows(sheet),/اختر/);
 assert.equal(parseRows(sheet,{product:0,qty:1})[0].qty,'14');
 assert.throws(()=>parseRows(sheet,{product:0,qty:0}),/مختلفا/);
 assert.throws(()=>parseRows(sheet,{product:0,qty:3}),/الأعمدة/);
 assert.throws(()=>parseRows(sheet,{product:-2,qty:1}),/الأعمدة/);
 assert.throws(()=>rows('Product,Qty\n,55'),/منتجا/);
 assert.equal(read('Product,Physical Count,Physical Count\nA,1,2').mapping.qty,-1);
});

test('malformed CSV cannot silently drop or shift counts; invalid encodings and oversized inputs are rejected',()=>{
 for(const csv of ['','Product,Qty','Product,Qty\nA,5,4','Product,Qty\nA','Product,Qty\n"A,3','Product,Qty\n"A"x,3','Product,Qty\nA"b,0','Product,Qty\nA\0,0'])
  assert.throws(()=>read(csv));
 assert.throws(()=>readCsv(Uint8Array.of(0xff,0x80)),/UTF-8/);
 assert.throws(()=>readCsv(new Uint8Array(5*1024*1024+1)),/ميغابايت/);
 assert.throws(()=>read('Product,Qty\n'+'A,1\n'.repeat(5001)),/5,000/);
 assert.throws(()=>read('A,'.repeat(97)+'Qty\nA,1'),/الأعمدة/);
 assert.equal(parseRows(readCsv(Buffer.from('\ufeffProduct\tQty\nA\t1','utf16le')))[0].qty,'1');
});

test('formula-like text is never passed to a spreadsheet, even when quoted',()=>{
 for(const value of ['=1+1','+A','-1','@test','\t=9','\u200f＠SUM','\u200b＋9']){
  assert.throws(()=>writeCsv([{product:value,qty:'2'}]),/صيغة/);
  assert.throws(()=>writeCsv([{product:'A',unit:value,qty:'2'}]),/صيغة/);
  assert.throws(()=>rows('Product,Qty\n"'+value+'",2'),/صيغة/);
 }
});
