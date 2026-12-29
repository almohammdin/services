// node --test alnaseem/tests/stock-import.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {headerPlan,importRef,makeBatch,mapSheet,reviewRows,versionOf} from '../stock-import.js';
import {initial,bedGuide} from '../farm-plan.js?v=6';
import {placeOf} from '../move/model.js?v=3';

const site='المزرعة الرئيسية',plan=initial(),version='fixture-1',file={id:'file1',name:'جرد.xlsx'};
const io={sites:[site,'المشتل'],getBeds:s=>bedGuide(plan,s),place:(s,p)=>placeOf(s,p,plan),used:[],balances:[]};
const makeSheet=(table,name='جرد')=>({name,rows:table.map((values,i)=>({n:i+1,items:values.map((v,j)=>[j,v]).filter(([,v])=>v!=='')}))});
const parse=table=>{const sheet=makeSheet(table);return mapSheet(sheet,headerPlan(sheet),version)};
const opts={site,bed:'3',stage:false,mode:'replace'};
const batch=(rows,extra={})=>makeBatch({file,version,sheet:'جرد',io,selected:new Set(rows.map(r=>r.importRef)),rows,...opts,confirmed:true,...extra});
const core=['Plant name','Container','Quantity','Barcode','Location','Bed number'];

test('the app workbook format preserves sparse coordinates, metadata, ranges and text barcodes',()=>{
 const rows=parse([
  ['جرد النباتات | Plant inventory'],['الموقع\nSite','',site,'الحوض أو القسم\nBed or section','','','حوض ٣'],
  ['القائم بالجرد\nCounted by','','اسم المستخدم'],
  ['#','الصنف\nPlant','الباركود\nBarcode','الوعاء والمقاس\nContainer / size','الارتفاع (سم)\nHeight (cm)','قطر الساق (بوصة)\nStem Ø (in)','العدد\nCount','ملاحظات\nNotes'],
  ['1','ليمون','00001230','P8','٥٠ - ٦٠ سم','٢٫٥','١٬٢٣٤'],['2']
 ]);
 assert.equal(rows.length,1);
 const row=rows[0];
 assert.deepEqual([row.name,row.site,row.bed,row.pot,row.height,row.diameter,row.spec,row.qty,row.barcode,row.cell],
  ['ليمون',site,'حوض ٣','P8','50–60','2.5','both','1234','00001230','G5']);
 assert.equal(row.importRef,JSON.stringify(['doc',version,'جرد',5]));
 assert.equal(batch(rows).rows[0].barcode,'00001230');
});

test('ambiguous headings require an explicit column choice, also supports row zero',()=>{
 const s=makeSheet([['Name','Count','Qty','Pot'],['سدر','3','6','P25']]);
 const p=headerPlan(s);assert.equal(p.map.qty,-1);
 assert.throws(()=>mapSheet(s,p,version),/عمودي/);
 p.map.qty=0;assert.throws(()=>mapSheet(s,p,version),/مختلف/);
 p.map.qty=2;assert.equal(mapSheet(s,p,version)[0].qty,'6');
 const noHeader=makeSheet([['نخيل','P25','8']]);
 const manual={header:0,map:{name:0,pot:1,qty:2}};
 assert.equal(mapSheet(noHeader,manual,version)[0].cell,'C1');
 assert.throws(()=>mapSheet({...noHeader,hidden:true},manual,version),/ظاهرة/);
});

test('safe amounts, unknown measurements and missing quantities are never inferred as zero',()=>{
 const rows=parse([core,...['0','+','∞','16+','+٧','-1','1.5','', '1,5','أكثر من ٥'].map((v,i)=>['Plant '+i,'P8',v])]);
 assert.deepEqual(rows.map(r=>r.kind),['exact','plus','infinite','plus','plus','unknown','unknown','unknown','unknown','unknown']);
 assert.equal(batch(rows.slice(0,1)).rows[0].qty,'0');
 assert.throws(()=>batch(rows),/تغيّرت/);
 const refs=batch(rows,{stage:true,site:'',bed:''});
 assert.equal(refs.site,'');assert.equal(refs.rows.length,10);
 assert.equal(refs.rows[2].rawQty,'∞');assert.equal(refs.rows[7].qty,'');
 assert.throws(()=>batch(rows.slice(0,1),{site:'',bed:''}),/الموقع/);
});

test('area, invalid units and decimal heights use the same units as the count form',()=>{
 const area=parse([['الصنف','المساحة (م²)'],['إنجيلة','١٢٫٥']]);
 assert.equal(area[0].spec,'area');assert.equal(batch(area).rows[0].qty,'12.5');
 const height=parse([['Plant','Height (m)','Count'],['Palm','2.5','5']]);
 assert.equal(height[0].height,'250');
 const bad=parse([['Plant','Height (cm)','Diameter (cm)','Container','Count'],['Palm','-2','12','P12','10']]);
 assert.throws(()=>batch(bad,{stage:true}));
 const formula=parse([core,['Palm','P8','=SUM(A1:A2)']]);
 assert.throws(()=>batch(formula,{stage:true}));
 const missing=parse([core,['Palm','','4']]);
 assert.throws(()=>batch(missing));
 assert.equal(batch(missing,{stage:true}).rows[0].spec,'');
});

test('site plus section and plot aliases map to the same approved balance, never another bed or the yard',()=>{
 const rows=parse([core,['سدر','P8','14','0004',site,'3']]),item=rows[0];
 const ctx={...io,balances:[
  {site,plot:'حوض ٣',item,qty:10},{site:site+' / 4',plot:'',item,qty:40},{site,plot:'',item,qty:80},
  {site:site+' / 3',item:{...item,pot:'P25'},qty:88}
 ]};
 const review=(extra={})=>reviewRows(rows,ctx,{...opts,...extra})[0];
 assert.equal(review().balance,10);assert.equal(review().delta,4);
 assert.equal(review({mode:'add'}).next,24);assert.equal(review({bed:''}).balance,80);
 assert.equal(review({bed:'4'}).balance,40);assert.equal(review({bed:'5'}).balance,null);
 ctx.balances[0].unconfirmed=true;
 assert.equal(review().balance,null);assert.ok(review({mode:'add'}).blocked.length);
 assert.equal(batch(rows,{bed:''}).waiting,true);
 assert.throws(()=>batch(rows,{bed:'999'}));
});

test('single-destination batches, explicit consent and unique item identities',()=>{
 const rows=parse([core,['سدر','P8','14','001',site,'3'],['سدر','P8','14','002',site,'3'],['ورد','P25','8','003',site,'4']]);
 assert.throws(()=>batch(rows),/واحد/);
 const first=rows.slice(0,2);
 assert.ok(reviewRows(first,io,opts).every(r=>r.duplicate));
 assert.throws(()=>batch(first),/واحد/);
 assert.throws(()=>batch([rows[0]],{confirmed:false}),/أكّد/);
 const single=batch(first,{selected:new Set([rows[1].importRef]),mode:'add'});
 assert.equal(single.rows.length,1);assert.equal(single.mode,'add');assert.equal(single.rows[0].qty,'14');
 assert.equal(single.rows[0].cell,'C3');
});

test('immutable version plus worksheet and row blocks an identical file uploaded under a new ID',async()=>{
 const a=await versionOf(new Uint8Array([1,2])),b=await versionOf(new Uint8Array([1,3]));
 assert.notEqual(a,b);
 assert.notEqual(importRef(a,'A',2),importRef(a,'A',3));
 assert.notEqual(importRef(a,'A',2),importRef(a,'B',2));
 const sheet=makeSheet([core,['ليمون','P8','3']]);
 const rows=mapSheet(sheet,headerPlan(sheet),a);
 const ctx={...io,used:[importRef(a,sheet.name,2)]};
 assert.throws(()=>batch(rows,{version:a,io:ctx,file:{id:'different',name:'copy.xlsx'}}),/سبق نقلها/);
 assert.throws(()=>batch(rows,{version:b}),/تغيّرت/);
});

test('the bundled reader worker parses the entire CSV beyond preview pagination, with explicit batch bounds',async()=>{
 const bytes=new TextEncoder().encode(['Plant,Container,Count,Barcode',...Array.from({length:105},(_,n)=>'Plant '+n+',P25,5,00'+n)].join('\n'));
 const prior={WorkerGlobalScope:globalThis.WorkerGlobalScope,postMessage:globalThis.postMessage,onmessage:globalThis.onmessage};
 try{
  let data;
  globalThis.WorkerGlobalScope=Object;
  globalThis.postMessage=msg=>{data=msg};
  await import('../reader.js?v=7');
  globalThis.onmessage({data:{bytes,ext:'csv'}});
  const [sheet]=data.sheets;
  const rows=mapSheet(sheet,headerPlan(sheet),version);
  assert.equal(rows.length,105);assert.equal(rows.at(-1).barcode,'00104');
  assert.throws(()=>batch(rows,{sheet:sheet.name}),/100/);
  assert.equal(batch(rows.slice(0,100),{sheet:sheet.name}).rows.length,100);
  assert.equal(batch(rows.slice(100),{sheet:sheet.name}).rows.length,5);
 }finally{for(const [k,v] of Object.entries(prior))if(v===undefined)delete globalThis[k];else globalThis[k]=v}
});
