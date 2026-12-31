import {test} from 'node:test';
import assert from 'node:assert/strict';
import {balances,balanceList} from '../move/desk.js';
import {csvExport,publicData} from '../stock-backup.js';

const site='فرع تجريبي',today='2026-12-31';
const product={retail:true,productId:'000103',serial:'PR0033',barcode:'00001720',name:'صنف افتراضي',pot:'',height:'',diameter:''};
const farm={name:'شتلة',pot:'P8',barcode:'000150'};
const key=r=>r.productId||r.name;
function snapshot(rows){
 const count={kind:'count',id:'count-1',site,date:today,updated:today+'T05:00:00.000Z',rows};
 const current=balances({counts:[count],moves:[],key,canonical:r=>r,to:today});
 return {today,records:[count],balances:current};
}
const csv=(s,type)=>new TextDecoder().decode(csvExport(s,type).bytes);
const view=(s,query)=>balanceList({site,to:today,prices:[],key,service:{current:()=>s.balances},
 match:(...values)=>values.includes(query)},query,20,()=>'');

test('branch balance search matches each separate identifier and displays a counted zero',()=>{
 const s=snapshot([{...product,qty:'0'}]);
 assert.equal(s.balances[0].confirmed,true);
 assert.equal(s.balances[0].qty,0);
 for(const query of [product.productId,product.serial,product.barcode]){
  const html=view(s,query);
  assert.match(html,/رقم المنتج .*?000103/);
  assert.match(html,/الرقم التسلسلي .*?PR0033/);
  assert.match(html,/الباركود .*?00001720/);
  assert.match(html,/المتاح 0/);
 }
 assert.doesNotMatch(view(s,'0000'),/صنف افتراضي/);
 const unsafe=snapshot([{...product,serial:'<img src=x>',barcode:'',qty:'1'}]);
 assert.match(view(unsafe,product.name),/&lt;img src=x&gt;/);
 assert.doesNotMatch(view(unsafe,product.name),/<img|الباركود/);
});

test('readable exports keep independent identifiers, blank barcodes and unit counts without photos',()=>{
 const row={...product,barcode:'',qty:'0',photo:'PRIVATE_IMAGE'};
 const s=snapshot([row,{...farm,qty:'8'}]);
 for(const type of ['count','balances']){
  const text=csv(s,type);
  assert.match(text,/"رقم المنتج","الرقم التسلسلي","الباركود"/);
  assert.match(text,/"000103","PR0033","","","","","وحدة","0"/);
  assert.match(text,/"شتلة","","","000150","P8"/);
  assert.doesNotMatch(text,/PRIVATE_IMAGE/);
 }
 const json=publicData(s);
 for(const value of [json.records[0].rows[0],json.balances.find(b=>b.item.retail).item]){
  assert.equal(value.productId,'000103');assert.equal(value.serial,'PR0033');
  assert.equal(value.barcode,'');assert.equal(value.retail,true);
  assert.equal(value.photo,undefined);
 }
});

test('movement CSV includes both product references, escapes formula cells and keeps the farm layout for farm exports',()=>{
 const s=snapshot([{...farm,qty:'2'}]);
 s.records.push({kind:'move',site,type:'sale',date:today,qty:1,item:product,toItem:{...product,serial:'=2+2'}});
 const text=csv(s,'move');
 assert.match(text,/"000103","PR0033","00001720"/);
 assert.match(text,/"رقم المنتج بعد التغيير","الرقم التسلسلي بعد التغيير"/);
 assert.match(text,/"'=2\+2"/);
 for(const type of ['count','balances']){
  assert.doesNotMatch(csv(s,type),/رقم المنتج|الرقم التسلسلي/);
  assert.match(csv(s,type),/"الصنف","الباركود","الوعاء"/);
 }
});

import {normalize,slim,receive} from '../move/model.js';
const at=today+'T06:00:00.000Z';
function approved(items,item,type='transfer'){
 const task={site,kind:'movements',worker:'عامل',created:at,initial:{items}};
 return normalize(task,{item,type,qty:1,at,toSite:'المشتل الثاني'},new Date(at));
}
test('worker guide, proposal, approval and receipt preserve product identity and no private fields',()=>{
 for(const p of [product,{...product,barcode:'',productId:'',serial:'',localId:'0008'}]){
  const row=slim({...p,photo:'private',price:900});
  assert.deepEqual(row,p);
  const guide=[{...row,balance:8,plot:''}];
  const proposal=approved(guide,row);
  const move=approved(guide,proposal.item);
  assert.deepEqual(move.item,p);
  move.id='z_n11_m_'+'a'.repeat(32);
  const received=receive(move,{transfer:move.id,date:today,qty:1,site:move.toSite,at},'a'.repeat(64));
  assert.deepEqual(received.item,p);
  const counts=snapshot([{...p,qty:'8'}]).records;
  const entries=balances({counts,moves:[received],key,canonical:r=>r,to:today});
  assert.equal(entries.find(r=>r.site===site).qty,7);
  assert.equal(entries.find(r=>r.site===move.toSite).qty,1);
 }
});
test('only a trusted, unambiguous branch item can restore identifiers from a legacy movement',()=>{
 const twin={...product,productId:'000104',serial:'001',barcode:''};
 const list=[product,twin];
 const legacy={name:product.name,pot:'',barcode:product.barcode};
 assert.deepEqual(approved(list,legacy).item,product);
 assert.deepEqual(approved(list,twin).item,twin);
 assert.throws(()=>approved(list,{...legacy,barcode:''}));
 for(const patch of [{productId:'999'},{serial:'altered'},{barcode:'altered'},{name:'altered'}])
  assert.throws(()=>approved(list,{...product,...patch}));
 assert.throws(()=>approved([],product));
 assert.deepEqual(approved([farm],farm).item,{...farm,diameter:'',height:''});
});
