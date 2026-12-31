import test from 'node:test';
import assert from 'node:assert/strict';
import {plantBreakdown} from '../count/plants.js';
import {replaceBatch} from '../count/batches.js';

const plant=(name,qty,pot='مركن 20')=>({name,qty,pot});
const turf=qty=>plant('إنجيلة',qty,'م²');
const rows=[plant('أراك','1200'),plant('سواك','20','P8'),plant('أثل','4'),plant('آس','15'),turf('5.1234'),turf('0.1')];

test('Different names and sizes of a variety add quantity without inflating variety counts',()=>{
 const data=plantBreakdown(rows,'ar');
 assert.equal(data.total,4);
 assert.equal(data.types,'أشجار 2 · شجيرات 1 · نجيل وحشائش 1');
 assert.equal(data.plants,1239);
 assert.equal(data.metres,5.2234);
 assert.deepEqual(data.categories.map(c=>[c.count,c.plants,c.metres]),[[2,1224,0],[1,15,0],[1,0,5.2234]]);
});
test('Explicit zeros retain their unit, absent units stay hidden and unlisted plants count',()=>{
 const empty=plantBreakdown([],'ar');
 assert.equal(empty.hasArea||empty.hasPlants,false);
 const grass=plantBreakdown([turf('0')],'en');
 assert.equal(grass.hasArea,true);
 assert.equal(grass.hasPlants,false);
 const plants=plantBreakdown([plant('Unlisted','0')],'en');
 assert.equal(plants.hasPlants,true);
 assert.equal(plants.hasArea,false);
 assert.equal(plants.types,'Unclassified 1');
});
test('Changing language leaves all counts intact',()=>{
 const labels=new Set();
 for(const lang of ['ar','en','ur','bn','am']){
  const {total,plants,metres,types}=plantBreakdown(rows,lang);
  assert.deepEqual([total,plants,metres],[4,1239,5.2234]);
  labels.add(types);
 }
 assert.equal(labels.size,5);
});
test('Manual, grid and direct counts share the row quantity across edits and deletion',()=>{
 const item=plant('أثل','10');
 const grid={mode:'grid',lines:3,slots:5,gaps:1,progress:3,parts:[{item,qty:14,index:0}]};
 const direct={mode:'direct',lines:0,slots:0,gaps:0,progress:1,parts:[{item,qty:11,index:0}]};
 const apply=(s,i,next)=>replaceBatch(s.rows,s.batches,1,i,next,r=>r.name);
 const first=apply({rows:[item],batches:[]},0,grid);
 const second=apply(first,1,direct);
 const last=apply(second,0,null);
 assert.deepEqual([first,second,last].map(s=>plantBreakdown(s.rows,'ar').plants),[24,35,21]);
});
