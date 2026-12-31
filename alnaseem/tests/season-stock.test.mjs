import test from 'node:test';
import assert from 'node:assert/strict';
import '../season-stock.js';
import {area} from '../count/units.js';
const {plan,startDay}=globalThis.NaseemSeasonStock;
const item={name:'أراك',pot:'مركن 12'};
const sale=(date,qty,extra={})=>({date,qty,item,type:'sale',...extra});
const balance=(available,extra={})=>({item,available,confirmed:true,...extra});
const options={area,key:it=>[it.name,it.pot].join('|'),today:'2026-12-31',month:2};

test('season plan uses completed occurrences, median by grade and availability after holds',()=>{
 const second={...item,pot:'مركن 16'};
 const moves=[sale('2023-03-10',3000),sale('2024-03-10','100'),sale('2024-03-11',20),
  sale('2025-03-01',2000),sale('2026-03-31',110),sale('2026-04-01',600),
  sale('2025-03-01',20,{item:second}),sale('2026-03-20',23,{item:second})];
 const balances=[balance(20,{held:5}),balance(22),balance(30,{item:second})];
 const result=plan({...options,moves,balances});
 assert.equal(result.target,'2027-03-01');
 assert.deepEqual(result.rows.map(r=>[r.basis,r.held,r.available,r.gap]),[[120,5,42,78],[22,0,30,0]]);
});
test('current month, absent data, cancellations and missing or disputed balances stay distinct from zero',()=>{
 const moves=[sale('2025-03-01',10),sale('2026-03-10',300),sale('2026-03-15',200),
  ...[{type:'issue'},{void:true},{trial:true},{pending:true}].map(flags=>sale('2024-03-10',80,flags))];
 const current=plan({...options,today:'2026-03-12',moves,balances:[balance(0)]}).rows[0];
 assert.deepEqual([...current.sales],[[2025,10],[2026,300]]);
 assert.equal(current.basis,null);
 const year=balances=>plan({...options,moves,balances}).rows[0];
 assert.equal(year([]).gap,null);
 assert.equal(year([balance(20),balance(25,{confirmed:false})]).gap,null);
 assert.equal(year([balance(0)]).gap,255);
});
test('an area sale never combines with the same plant key and retains decimals',()=>{
 const grass={name:'إنجيلة',pot:'م²'};
 const moves=[sale('2024-03-01',4),sale('2025-03-01',3.45,{item:grass}),sale('2026-03-01',8.55,{item:grass})];
 const {rows}=plan({...options,moves,key:()=>'',balances:[balance(2.1,{item:grass})]});
 assert.equal(rows.length,2);
 assert.equal(rows[1].gap,3.9);
});
test('lead days are explicit and work over year boundaries and leap days',()=>{
 assert.equal(plan({...options,today:'2026-02-27'}).target,'2026-03-01');
 assert.equal(startDay('2027-01-01','٣٠'),'2026-12-02');
 assert.equal(startDay('2028-03-01','1'),'2028-02-29');
 for(const bad of ['','4.5','-1','abc'])assert.equal(startDay('2027-01-01',bad),null);
});
