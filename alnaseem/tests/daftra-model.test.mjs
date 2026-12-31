import test from 'node:test';
import assert from 'node:assert/strict';
import {exportLines,checkExport,inspectRows,mergeCount} from '../daftra-model.js';
const a={retail:true,productId:'001',name:'شجرة',serial:'S1',barcode:'00110'};
const b={retail:true,productId:'002',name:'شجرة',serial:'S2',barcode:'00120'};
const key=item=>item.productId||item.name;
const ctx={key,items:[a,b],retail:true,site:'شمال',title:'مشتل شمال',balances:[{item:a,qty:3}]};
const row={line:2,product:'شجرة',qty:'0',location:'مشتل شمال'};
test('disambiguation is explicit and conflicting IDs cannot be forced',()=>{
 const result=inspectRows([row],ctx);
 assert.equal(result.ready,false);
 assert.equal(result.issues[0].options.length,2);
 const choices=new Map([[2,{id:'001'}]]);
 const resolved=inspectRows([row],ctx,choices);
 assert.deepEqual(resolved.stock.map(x=>[x.qty,x.from,x.item.productId]),[['0',3,'001']]);
 for(const conflict of [{barcode:'110'},{productId:'002',barcode:'00110'},{serial:'S2',barcode:'00110'}]){
  assert.equal(inspectRows([{...row,...conflict}],ctx,choices).ready,false);
 }
 assert.equal(inspectRows([{...row,barcode:'00120'}],ctx).stock[0].item,b);
});
test('wrong warehouse, multiple warehouses and repeated item are blocked',()=>{
 const first={...row,product:'001'};
 const second={...row,line:3,product:'S1'};
 const other={...row,line:4,location:'جنوب'};
 assert.throws(()=>inspectRows([other],{...ctx,source:other.location}),/يختلف/);
 assert.throws(()=>inspectRows([first,other],ctx),/أكثر/);
 const repeated=inspectRows([first,second],ctx);
 assert.equal(repeated.ready,false);
 assert.match(repeated.issues[0].error,/مكرر/);
});
test('a blank or missing quantity leaves the previous observation intact',()=>{
 const first={...row,product:'001'};
 const blank={...row,line:3,product:'002',qty:''};
 const res=inspectRows([first,blank],ctx);
 assert.equal(res.ready,true);
 assert.equal(res.skipped.length,1);
 const prior={updated:100,rows:[{...a,qty:'3'},{...b,qty:'9'},{name:'ثالث',qty:'1',observedAt:50}]};
 const updated=mergeCount(prior,res.stock.map(x=>({...x.item,qty:x.qty})),key);
 assert.deepEqual(updated.map(x=>[x.qty,x.observedAt]),[['9',100],['1',50],['0',undefined]]);
 assert.equal(prior.rows[0].qty,'3');
});
test('export preserves zero, requires unique labels and omits uncounted rows',()=>{
 const record={kind:'count',rows:[{...a,qty:'0'},{...b,qty:'5'},{name:'غير معدود',qty:''}]};
 const lines=exportLines(record,key);
 assert.deepEqual(lines.map(r=>r.qty),['0','5']);
 assert.throws(()=>checkExport(lines),/يتكرر/);
 assert.equal(checkExport(lines.map(x=>({...x,product:x.item.productId}))).length,2);
 for(const state of [{void:true},{trial:true}])assert.throws(()=>exportLines({...record,...state},key));
});
