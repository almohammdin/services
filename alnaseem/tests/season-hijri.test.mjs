import test from 'node:test';
import assert from 'node:assert/strict';
import {area} from '../count/units.js';
import '../season-hijri.js';

const {group,windows,months}=globalThis.NaseemSeasonHijri;
const sale=(date,qty,extra={})=>({type:'sale',item:{name:'آس'},qty,date,...extra});
const turf=(date,qty)=>sale(date,qty,{item:{name:'إنجيلة',pot:'م²'}});
const run=(moves,today='2026-12-31')=>group({moves,today,area});

test('Umm al-Qura separates Ramadan and Shawwal on the actual sale dates',()=>{
 const m=run([sale('2024-03-11',5),sale('2025-03-01',21),sale('2025-03-29',3),
  sale('2025-03-30',4),sale('2025-04-01',3),sale('2025-04-02',7)]);
 assert.deepEqual(m.years,[1446,1445]);
 assert.equal(m.totals(1445,windows[0]).plants,5);
 assert.equal(m.totals(1446,windows[0]).plants,24);
 assert.equal(m.totals(1446,windows[1]).plants,7);
 assert.equal(m.totals(1446,months[9]).plants,14);
});
test('Eid subset stays inside the Hajj window without doubling monthly sales',()=>{
 const m=run([sale('2025-06-04',9),sale('2025-06-06',5),sale('2025-06-09',3),sale('2025-06-10',7)]);
 assert.equal(m.totals(1446,windows[2]).plants,17);
 assert.equal(m.totals(1446,windows[3]).plants,8);
 assert.equal(m.totals(1446,months[11]).plants,24);
});
test('area, plants, recorded zero and absent quantities remain distinct',()=>{
 const m=run([turf('2025-03-01',0.1234),turf('2025-03-01',0.1),sale('2025-03-01',0)]);
 assert.deepEqual(m.totals(1446,months[8]),{plants:0,area:0.2234});
 assert.deepEqual(m.totals(1446,months[9]),{plants:null,area:null});
});
test('ignore invalid dates, non-sales, invalid quantities and movements beyond the cutoff',()=>{
 const date='2025-03-01';
 const m=run([sale('2025-02-30',15),sale('2025-03-02',9),sale(date,2,{type:'return'}),
  sale(date,1,{void:true}),sale(date,4,{pending:true}),sale(date,5,{trial:true}),
  sale(date,-4),sale(date,''),sale(date,1.7),turf(date,1.12345)],date);
 assert.deepEqual(m.years,[]);
 assert.equal(group({moves:[],today:date,area},null),null);
});
