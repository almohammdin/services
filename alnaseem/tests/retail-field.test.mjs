import test from 'node:test';
import assert from 'node:assert/strict';
import {retailStats,retailMatches,retailChoice,retailChange,retailHistory} from '../count/retail.js';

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
test('a repeat count adds only the increment and undo affects the last addition only',()=>{
 const first=retailChange([],'initial','30',1);
 const second=retailChange(first,'add','20',2);
 const third=retailChange(second,'add','5',3);
 assert.deepEqual(third.map(x=>x.total),[30,50,55]);
 assert.deepEqual(first,[{kind:'initial',total:30,time:1}]);
 const restored=retailHistory('55',JSON.parse(JSON.stringify(third)));
 assert.deepEqual(retailChange(restored,'undo'),second);
 assert.deepEqual(retailChange(second,'undo'),first);
 assert.deepEqual(retailChange(first,'undo'),first);
});
test('correction replaces the total, keeps the log and protects the corrected quantity from stale undo',()=>{
 const a=retailChange(retailHistory('30'),'add','20',2);
 const corrected=retailChange(a,'edit','26',3);
 assert.deepEqual(corrected.map(({kind,total})=>[kind,total]),[['initial',30],['add',50],['edit',26]]);
 assert.deepEqual(retailChange(corrected,'undo'),corrected);
 assert.deepEqual(retailChange(corrected,'edit','26'),corrected);
 assert.deepEqual(retailChange(retailChange(corrected,'add','4'),'undo'),corrected);
});
test('zero is a counted baseline, never a repeat addition, and total stays within the retail envelope',()=>{
 const zero=retailChange([],'initial','0');
 assert.equal(zero[0].total,0);
 assert.equal(retailChange(zero,'add','0').error,'positiveQty');
 assert.deepEqual(retailChange(retailChange(zero,'add','20'),'undo'),zero);
 assert.equal(retailChange(retailHistory('999999998'),'add','1')[1].total,999999999);
 assert.equal(retailChange(retailHistory('999999999'),'add','1').error,'limit');
 for(const n of ['','-3','1.5','1000000000','1e2','NaN'])assert.equal(retailChange(zero,'add',n).error,'amount');
});
test('a draft without compatible history uses its saved total and exposes no phantom additions',()=>{
 const base=retailHistory('38');
 assert.deepEqual(base,[{kind:'initial',total:38,time:0}]);
 assert.deepEqual(retailHistory(null,base),[]);
 const prior={kind:'initial',total:55,time:1};
 const fake={kind:'add',total:38,time:2};
 for(const bad of [undefined,[],[null],[prior],[fake],[prior,fake],[{...prior,total:-1},fake],[{...fake,time:Infinity}]]){
  assert.deepEqual(retailHistory('38',bad),base);
 }
 assert.deepEqual(retailChange(retailChange(base,'add','7'),'undo'),base);
});
