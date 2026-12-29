// node --test alnaseem/tests/reconcile.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {mainSite} from '../move/model.js';
import {reconcile} from '../move/reconcile.js';

const one='2026-12-01',two='2026-12-02',three='2026-12-03',four='2026-12-04';
const clock=(day,hour)=>day+'T'+hour+':00:00.000Z';
const key=r=>JSON.stringify([r.name,r.pot,r.diameter,r.height]);
const canonical=({name,pot,diameter,height,area})=>({name,pot,diameter,height,area});
const tree={name:'سدر',pot:'مركن 40',diameter:'2'},large={...tree,diameter:'3'};
const grass={name:'إنجيلة',pot:'م²',area:true};
const qty=(n,item=tree,extra={})=>({...item,qty:n,...extra});
const bed=n=>mainSite+' / '+n;
const count=(date,site,rows,extra={})=>({date,site,rows,updated:clock(date,'12'),...extra});
const move=(date,site,type,qty,extra={})=>({date,site,type,qty,item:tree,at:clock(date,'09'),...extra});
const result=(counts,moves=[],opts={})=>reconcile({counts,moves,key,canonical,to:three,...opts});

test('reconciles each plot and grade using its own last two days, including legacy names',()=>{
 const plan={version:2,profile:{site:mainSite},zones:[{id:'main-3',number:'3',name:'الظل'},{id:'main-4',number:'4'}]};
 const counts=[
  count(one,mainSite,[qty(8,tree,{plot:'حوض ٣'}),qty(12,tree,{plot:'4'})]),
  count(one,bed(3),[qty(6,large)]),
  count(two,bed('الظل'),[qty(5,large)]),
  count(three,bed(3),[qty(7)]),count(three,bed(4),[qty(13)])
 ];
 const report=result(counts,[],{plan});
 assert.equal(report.matched,3);
 assert.equal(report.pairs,2);
 assert.deepEqual([report.diff,report.short,report.extra],[3,2,1]);
 const small=report.rows.find(r=>r.site===bed(3)&&r.item.diameter==='2');
 assert.deepEqual([small.start,small.end,small.opening,small.actual],[one,three,8,7]);
 assert.equal(report.rows.find(r=>r.item.diameter==='3').end,two);
 assert.equal(result(counts,[],{site:bed(3),plan}).matched,2);
 assert.equal(result(counts,[],{site:mainSite,plan}).matched,3);
});

test('a later partial approval does not shift the observation time of an untouched grade',()=>{
 const counts=[count(one,bed(3),[qty(10)]),
  count(two,bed(3),[qty(10,tree,{observedAt:clock(two,'08')}),qty(4,large)])];
 const moves=[move(two,bed(3),'sale',2),move(two,bed(3),'loss',2,{at:clock(two,'08')})];
 const report=result(counts,moves);
 const r=report.rows.find(r=>r.item.diameter==='2');
 assert.deepEqual([r.opening,r.expected,r.actual,r.delta],[10,8,10,2]);
 assert.deepEqual(r.parts,{loss:2});
 assert.equal(report.sale,2);
 const afterOnly=result(counts,moves.slice(0,1));
 assert.equal(afterOnly.diff,0);
 assert.equal(afterOnly.missing,1);
});

test('missing counts are not zero and valid zeroes and square metres are distinct',()=>{
 const counts=[count(one,bed(3),[qty(4),qty(3,large),qty(1.75,grass)]),
  count(two,bed(3),[qty(0),qty('',large),qty(1.5,grass)])];
 const r=result(counts,[move(two,bed(3),'sale',0.1,{item:grass})]);
 assert.deepEqual([r.missing,r.short,r.diff,r.areas.short,r.areas.sale],[1,4,4,0.15,0.1]);
 const missing=r.rows.find(line=>line.item.diameter==='3');
 assert.equal(missing.actual,null);assert.equal(missing.delta,null);
});

test('transfers, receipts and size changes apply once per side, even before the KPI range',()=>{
 const counts=[
  count(one,mainSite,[qty(20)]),count(three,mainSite,[qty(13)]),
  count(one,bed(2),[qty(4),qty(0,large)]),count(three,bed(2),[qty(7),qty(2,large)])
 ];
 const moves=[move(two,mainSite,'transfer',7,{toSite:bed(2),receipts:[
  {qty:5,date:two,at:clock(two,'10')},{qty:2,date:four,at:clock(four,'10')}]}),
  move(three,bed(2),'growth',2,{toItem:large})];
 const r=result(counts,moves,{from:three,site:mainSite});
 assert.deepEqual([r.matched,r.diff,r.growth,r.transfer],[3,0,2,0]);
 assert.deepEqual(r.rows.find(row=>row.opening===4).parts,{received:5,growthOut:2});
 const yard=result(counts,moves,{site:'__yard__'});
 assert.equal(yard.rows.length,1);
 assert.deepEqual([yard.rows[0].minus,yard.rows[0].actual,yard.diff],[7,13,0]);
 const target=result(counts,moves,{site:bed(2)});
 assert.equal(target.rows.length,2);
 assert.equal(target.diff,0);
});

test('excludes cancelled, unsynced, future and sample records, including sample rows',()=>{
 const demo=bed('نموذج تجريبي جرد');
 const counts=[
  count(one,bed(3),[qty(10),qty(100,tree,{plot:'نموذج تجريبي'})]),count(two,bed(3),[qty(9)]),
  count(three,bed(3),[qty(80)],{void:true}),count(three,bed(3),[qty(90)],{id:'local'}),
  count(four,bed(3),[qty(999)]),count(one,demo,[qty(60)]),count(two,demo,[qty(50)])
 ];
 const moves=[move(two,demo,'sale',10),move(two,bed(3),'sale',1),
  move(two,bed(3),'sale',12,{void:true}),move(four,bed(3),'sale',15)];
 const pending=new Map([['local',{}]]);
 const real=result(counts,moves,{pending});
 assert.deepEqual([real.matched,real.sale,real.diff,real.base],[1,1,0,0]);
 const testRun=result(counts,moves,{trial:true,pending});
 assert.deepEqual([testRun.matched,testRun.sale,testRun.diff,testRun.base],[1,10,0,1]);
});

test('same-day recount replaces the earlier alias and combines duplicates only within the latest observation',()=>{
 const counts=[count(one,bed(2),[qty(50)]),count(two,bed(2),[qty(10)]),
  count(three,bed(2),[qty(4),qty(6)],{id:'new'}),
  count(three,mainSite,[qty(30,tree,{plot:'2'})],{id:'old',updated:clock(three,'08')})];
 const r=result(counts);
 assert.deepEqual([r.rows[0].start,r.rows[0].opening,r.rows[0].actual,r.diff],[two,10,10,0]);
});

test('partial recount in a single record supersedes an earlier plot spelling in either order',()=>{
 const rows=[qty(15,tree,{plot:'حوض 3',observedAt:clock(two,'08')}),qty(7,tree,{plot:'3'})];
 for(const order of [rows,rows.slice().reverse()]){
  const r=result([count(one,bed(3),[qty(7)]),count(two,mainSite,order,{id:'one-record'})]);
  assert.deepEqual([r.matched,r.rows[0].actual,r.diff],[1,7,0]);
 }
});
