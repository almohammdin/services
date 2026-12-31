import test from 'node:test';
import assert from 'node:assert/strict';
import {retailStats,retailMatches,retailChoice} from '../count/retail.js';

const directory=[
 {productId:'18',serial:'PR004',name:'شجرة تجريبية M 20',barcode:'0073'},
 {productId:'73',serial:'PR020',name:'شجرة تجريبية M 28',barcode:'004'},
 {localId:'private',productId:'',serial:'',name:'منتج تجريبي',pot:'صغير',barcode:''}
];
test('worker lookup searches all public identifiers independently, preserving leading zeros',()=>{
 for(const [text,index] of [['PR004',0],['pr020',1],['004',1],['0073',0],['73',1],['شجره تجريبيه m28',1],['صغير',2]]){
  assert.equal(retailMatches(directory,text)[0],directory[index],text);
 }
 assert.deepEqual(retailMatches(directory,'private'),[]);
 assert.equal(retailMatches(directory,'شجرة').length,2);
});
test('local approvals count as products and suggestions do not consume missing slots',()=>{
 const rows=[{...directory[0],qty:'0'},{...directory[2],qty:'3'},{name:'مقترح',qty:'2'}];
 assert.deepEqual(retailStats(directory,rows),{positive:1,zero:1,missing:1,unknown:1,units:5});
 assert.deepEqual(retailStats(directory,[]),{positive:0,zero:0,missing:3,unknown:0,units:0});
});
test('add by name, product number, serial or barcode opens only a unique exact item',()=>{
 for(const [query,index] of [[' PR004 ',0],['٠٠٧٣',0],['73',1],['شجرة تجريبية M 28',1],['منتج تجريبي صغير',2]]){
  assert.equal(retailChoice(directory,query),directory[index]);
 }
 for(const query of ['','  ','شجرة','M','PR00','صنف جديد','private']){
  assert.equal(retailChoice(directory,query),null);
 }
 assert.equal(retailChoice([], 'شجرة'),null);
 const row={...directory[0],qty:'0'};
 const another={...directory[1],name:row.name};
 assert.equal(retailChoice([row,another],row.name),null);
 assert.equal(retailChoice([row,another],row.serial),row);
 assert.equal(retailChoice([row,{name:row.serial}],row.serial),null);
});
