// node --test alnaseem/tests/farm-example.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {example,exampleBlock,distributeExample} from '../farm-example.js';
import {analyze,farmStock} from '../farm-plan.js';
import {totals} from '../count/units.js';

const beds=s=>analyze(s.plan,s.groups);
const bed=(s,n)=>beds(s).find(b=>b.z.number===String(n));
const waiting=(s,key)=>s.waiting.find(r=>r.key===key);
const sidr=s=>s.waiting.find(r=>r.name==='سدر بلدي'&&r.spec==='مركن 40');
const matching=(s,n,item)=>bed(s,n).rows.filter(r=>r.name===item.name&&r.spec===item.spec);
const part=(n,qty)=>({number:String(n),qty});
const balance=s=>totals([...s.waiting,...beds(s).flatMap(b=>b.rows)]);

test('a partial split fills an empty bed and merges only the matching plant and size',()=>{
 const s=example(),original=structuredClone(s),item=sidr(s);
 assert.ok(item.key);
 assert.equal(new Set(s.waiting.map(r=>r.key)).size,s.waiting.length);
 assert.equal(bed(s,3).stock,'empty');
 const updated=distributeExample(s,item.key,[part(3,3),part(14,4),part(1,2)]);
 assert.deepEqual(s,original);
 assert.equal(waiting(updated,item.key).qty,item.qty-9);
 assert.equal(bed(updated,3).stock,'sample');
 assert.notEqual(bed(updated,3).space,'free');
 assert.notEqual(bed(updated,3).use,'open');
 assert.deepEqual(matching(updated,3,item).map(r=>r.qty),[3]);
 assert.deepEqual(matching(updated,14,item).map(r=>r.qty),[matching(s,14,item)[0].qty+4]);
 assert.deepEqual(matching(updated,1,item).map(r=>r.qty),[2]);
 assert.deepEqual(matching(updated,1,bed(s,1).rows[0]).map(r=>r.qty),[bed(s,1).rows[0].qty]);
 assert.deepEqual(balance(updated),balance(s));
 assert.equal(beds(updated).length,14);
 assert.deepEqual(farmStock(updated.plan,updated.groups).assigned,[]);
});

test('successive distributions can empty the yard and be undone by restoring snapshots',()=>{
 const first=example(),original=structuredClone(first),item=sidr(first);
 const history=[first];
 let current=distributeExample(first,item.key,[part(3,1)]);
 const partial=structuredClone(current);
 history.push(current);
 for(const row of current.waiting){
  current=distributeExample(current,row.key,[part(3,row.qty)]);
  assert.deepEqual(balance(current),balance(original));
 }
 assert.deepEqual(current.waiting.map(r=>r.key),first.waiting.map(r=>r.key));
 assert.ok(current.waiting.every(r=>r.qty===0));
 assert.deepEqual(matching(current,3,item).map(r=>r.qty),[item.qty]);
 assert.throws(()=>distributeExample(current,item.key,[part(14,1)]));
 current=history.pop();
 assert.deepEqual(current,partial);
 assert.deepEqual(matching(current,3,item).map(r=>r.qty),[1]);
 current=history.pop();
 assert.deepEqual(current,original);
 assert.equal(bed(current,3).stock,'empty');
});

test('invalid quantities, repeated beds, facilities and unknown destinations fail atomically',()=>{
 const s=example(),original=structuredClone(s),{key,qty}=sidr(s);
 assert.equal(exampleBlock(bed(s,3).z),'');
 for(const n of [9,13])assert.ok(exampleBlock(bed(s,n).z));
 const invalid=[
  [],[part(3,qty+1)],[part(3,2),part(14,qty-1)],[part(3,1),part(3,2)],
  ...[0,-1,0.5,NaN,Infinity].map(n=>[part(3,n)]),
  ...[9,13,0,-1,15,'','3x'].map(n=>[part(3,1),part(n,1)])
 ];
 for(const parts of invalid){
  assert.throws(()=>distributeExample(s,key,parts),JSON.stringify(parts));
  assert.deepEqual(s,original);
 }
 assert.throws(()=>distributeExample(s,'missing',[part(3,1)]));
 assert.deepEqual(s,original);
});

import {splitEvenly} from '../farm-trial.js';
test('automatic splits preserve individual plants, even with an odd remainder',()=>{
 const numbers=['3','6','8'];
 assert.deepEqual(splitEvenly(20,numbers),[part(3,7),part(6,7),part(8,6)]);
 assert.deepEqual(splitEvenly(20,['3','14']),[part(3,10),part(14,10)]);
 assert.deepEqual(splitEvenly(2,numbers),[]);
 assert.deepEqual(splitEvenly(5,[]),[]);
 for(let t=3;t<=20;t++){
  const parts=splitEvenly(t,numbers);
  assert.equal(parts.reduce((n,p)=>n+p.qty,0),t);
  assert.ok(parts.every(p=>Number.isInteger(p.qty)&&p.qty>0));
 }
});
