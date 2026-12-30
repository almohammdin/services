import test from 'node:test';
import assert from 'node:assert/strict';
import {replaceBatch,checkedBatches,shiftRows} from '../count/batches.js';
import {cleanPayload} from '../count/format.js';

const row=(diameter='1',qty='',plot='')=>({name:'فيكس',diameter,pot:'مركن 20',height:'',barcode:'',qty,plot});
const key=r=>JSON.stringify([r.name,r.pot,r.diameter,r.height,r.barcode,r.plot]);
const grid={mode:'grid',lines:6,slots:10,gaps:2,progress:5,parts:[{item:row(),qty:50,index:0},{item:row('1.5'),qty:8}]};
const direct=(n,item=row())=>({mode:'direct',lines:0,slots:0,gaps:0,progress:1,parts:[{item,qty:n}]});
const replace=(s,index,next,fixed=1)=>replaceBatch(s.rows,s.batches,fixed,index,next,key);
const sheet={rows:[row()],batches:[]};
const first=replace(sheet,0,grid);
const mixed=replace(first,1,direct(7));
test('Rows are a stock total. Details of each physical count remain separate.',()=>{
 assert.deepEqual(mixed.rows.map(r=>r.qty),['57','8']);
 assert.equal(first.rows[0].qty,'50');
 assert.equal(sheet.rows[0].qty,'');
 assert.equal(mixed.batches[0].parts[0].qty,50);
 assert.equal(mixed.batches[1].parts[0].index,0);
 assert.equal(replace(mixed,1,direct(9)).rows[0].qty,'59');
 assert.deepEqual(replace(mixed,0,null).rows.map(r=>r.qty),['7']);
 assert.equal(replace(first,0,null).rows[0].qty,'');
});
test('No merging between different plots or barcodes',()=>{
 const extra=replace(mixed,2,direct(3,row('1','','A')));
 const result=replace(extra,3,direct(2,{...row(),barcode:'123'}));
 assert.equal(result.rows.length,4);
 const removed=replace(result,0,null);
 assert.deepEqual(removed.rows.map(r=>r.qty),['7','3','2']);
 assert.equal(removed.batches[1].parts[0].index,1);
 const batches=structuredClone(removed.batches);
 shiftRows(batches,1,1);shiftRows(batches,2,-1);
 assert.deepEqual(batches,removed.batches);
});
test('Manual quantities, including explicit zero, survive edits and removal',()=>{
 for(const qty of ['0','73']){
  const edited=replace({rows:[row('1',qty)],batches:[]},0,grid);
  assert.equal(edited.rows[0].qty,String(50+Number(qty)));
  assert.equal(replace(edited,0,null).rows[0].qty,qty);
 }
});
test('Reject duplicate references, cross-bed counts, inconsistent math and turf',()=>{
 for(const bad of [{gaps:1},{lines:-5},{progress:7},{slots:0},{mode:'x'},{parts:[{index:0,qty:29},{index:0,qty:29}]}]){
  assert.throws(()=>checkedBatches([{...first.batches[0],...bad}],first.rows));
 }
 assert.throws(()=>checkedBatches(first.batches,[row('1','50'),row('1.5','8','2')]));
 assert.throws(()=>checkedBatches(first.batches,[row('1','50'),{...row('1.5','8'),spec:'area'}]));
 assert.throws(()=>checkedBatches(mixed.batches,first.rows));
 assert.throws(()=>replace(mixed,2,direct(9999999999)));
});
test('Validate old and new payloads with the same assignment, retain original caliper',()=>{
 const task={site:'تجربة',bed:'2',rows:[row('0.5')]};
 const old={site:task.site,bed:'2',worker:'عامل',date:'2025-01-01',rows:mixed.rows};
 assert.ok(!cleanPayload(task,old).batches);
 const payload=cleanPayload(task,{...old,batches:mixed.batches});
 assert.equal(payload.rows[0].originalDiameter,'0.5');
 assert.deepEqual(payload.batches,mixed.batches);
 assert.throws(()=>cleanPayload(task,{...payload,bed:'3'}));
});
