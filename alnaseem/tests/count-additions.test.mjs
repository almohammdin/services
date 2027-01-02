import {test} from 'node:test';
import assert from 'node:assert/strict';
import {approvedAdditions} from '../count-additions.js';

test('only accepted additions, using exact recorded spellings and original numbers',()=>{
 const name='أَلف  بــاء (M ١٤) 20-X';
 const record={name,localId:'8'.repeat(32),pot:'٢',barcode:'003'};
 const r={retail:true,state:'approved',decisions:{localItems:[record],1:'reject',2:'accept'},
  rows:[{name:'قديم'},{name:'مرفوض',proposal:true},{name,pot:'٢',barcode:'003',proposal:true}]};
 assert.deepEqual(approvedAdditions(r),[{line:3,id:record.localId,name,barcode:'003'}]);
 for(const state of ['pending','rejected','returned','finished'])assert.deepEqual(approvedAdditions({...r,state}),[]);
 assert.deepEqual(approvedAdditions({...r,retail:false}),[]);
 assert.deepEqual(approvedAdditions({...r,invalid:true}),[]);
 record.pot='4';assert.equal(approvedAdditions(r)[0].id,'');
 record.pot='٢';r.decisions.localItems.push({...record,localId:'5'.repeat(32)});
 assert.equal(approvedAdditions(r)[0].id,'');
});
