import test from 'node:test';
import assert from 'node:assert/strict';
import '../season-model.js';

const {build} = globalThis.NaseemSeasonModel;
const sales = (months,scale=1) => months.map(n => [n == null ? null : n*scale, 1]);
const constant = value => sales(Array(12).fill(value));
const trend = [20,10,30,80,180,200,220,100,90,90,90,90]; // total 1,200
const scope = (records,options={}) => build({
  years:[2023,2024,2025,2026],year:2026,through:'2026-11',
  ids:records.map((_,i)=>i),units:records.map(years=>({years})),...options
});
const close = (a,b) => assert.ok(Math.abs(a-b)<1e-8, a+' vs '+b);

test('each year has equal weight despite growth, with genuine full years and within-year normalization',()=>{
  const result=scope([{
    2023:sales(trend),2024:sales(trend,10),2025:sales(trend,100),2026:sales(trend,500)
  }],{years:[2026,2023,2025,2024]});
  assert.deepEqual(result.baseYears,[2023,2024,2025]);
  assert.equal(result.rows[0].year,2023);
  assert.deepEqual(result.top,[6,5,4]);
  assert.deepEqual(result.low,[1,0,2]);
  assert.equal(result.hits[6],3);
  close(result.profile[6],120);
  close(result.profile[1],-90);
  close(result.share,50);
  const last=result.rows.at(-1);
  assert.equal(last.complete,false);
  assert.equal(last.total,null);
  assert.equal(last.cells[11].closed,false);
  assert.equal(last.cells[11].sales,null);
  assert.equal(last.cells[11].growth,null);
  assert.equal(last.cells[6].strength,null);
  close(last.cells[6].growth,400);
});

test('partial, missing, and recorded zero sales stay distinct, even if expenses exist',()=>{
  const a=constant(20), b=constant(0);
  a[1][0]=null;
  a[2][0]=b[2][0]=null;
  a[3][0]=0;
  const result=scope([{2024:constant(5),2025:a},{2024:constant(5),2025:b}]);
  const cells=result.rows[2].cells;
  assert.equal(cells[1].sales,0);
  assert.equal(cells[1].partial,true);
  assert.equal(cells[1].growth,null);
  assert.equal(cells[2].sales,null);
  assert.equal(cells[2].partial,false);
  assert.equal(cells[3].sales,0);
  assert.equal(cells[3].partial,false);
  assert.equal(cells[3].growth,-100);
  assert.equal(result.rows[2].total,null);
  assert.deepEqual(result.baseYears,[2024]);
  assert.equal(result.rows[3].cells[1].growth,null);
});

test('year-on-year compares common sites only and discloses changes in composition',()=>{
  const result=scope([
    {2023:constant(10),2024:constant(20),2025:constant(30),2026:constant(45)},
    {2025:constant(90),2026:constant(60)}
  ]);
  const opened=result.rows[2].cells[0];
  assert.deepEqual([opened.sales,opened.prior,opened.compared,opened.growth],[120,20,30,50]);
  assert.equal(opened.sites,2);
  assert.equal(opened.matched,1);
  assert.equal(opened.subset,true);
  assert.match(opened.reason,/المشتركة/);
  assert.equal(result.rows[3].cells[0].growth,-12.5);
  assert.deepEqual(result.baseYears,[2023,2024,2025]);
  assert.deepEqual(result.commonIds,[0]);
  assert.equal(result.restricted,true);
  const one=scope([{2024:constant(10),2025:constant(12)},{2025:constant(15)}],{ids:[0]});
  assert.equal(one.rows[2].cells[0].sales,12);
  assert.equal(one.rows[2].cells[0].subset,false);
  assert.equal(one.rows[2].cells[0].growth,20);
});

test('changing active locations cannot distort the normalized pattern, peaks or contribution',()=>{
  const reverse = trend.slice().reverse();
  const result=scope([
    {2023:sales(reverse,10),2024:sales(reverse,20)},
    {2023:sales(trend),2024:sales(trend,2),2025:sales(trend,3)},
    {2024:sales(reverse,30),2025:sales(reverse,40)}
  ]);
  assert.equal(result.restricted,true);
  assert.deepEqual(result.commonIds,[1]);
  assert.deepEqual(result.baseYears,[2023,2024,2025]);
  assert.deepEqual(result.top,[6,5,4]);
  assert.deepEqual(result.hits.slice(4,7),[3,3,3]);
  close(result.share,50);
  close(result.profile[6],120);
  assert.equal(result.rows[1].total,1200*52);
  assert.equal(result.rows[1].strengthTotal,2400);
  assert.equal(result.rows[1].cells[6].strengthSales,440);
  assert.equal(result.rows[1].cells[6].sales,440+200*50);
});

test('disjoint or unscalable intersections fall back to the latest exact site set',()=>{
  const separate=scope([{2023:sales(trend),2025:sales(trend)},{2024:constant(90)}]);
  assert.deepEqual(separate.baseYears,[2023,2025]);
  assert.deepEqual(separate.commonIds,[0]);
  assert.equal(separate.restricted,false);
  const zero=scope([{2023:constant(0),2024:sales(trend),2025:sales(trend)},{2023:constant(90)}]);
  assert.deepEqual(zero.baseYears,[2024,2025]);
  assert.deepEqual(zero.commonIds,[0]);
  assert.equal(zero.restricted,false);
  assert.equal(zero.hits[4],2);
});

test('site closure, missing prior, nonconsecutive years, no shared sites and zero bases',()=>{
  const prev=constant(4);
  prev[0][0]=null;
  prev[1][0]=0;
  const result=scope([{2024:prev,2025:constant(8)},{2024:constant(70)}]);
  const cells=result.rows[2].cells;
  assert.equal(cells[0].growth,null);
  assert.equal(cells[1].growth,null);
  assert.equal(cells[2].growth,100);
  assert.equal(cells[2].subset,true);
  const none=scope([{2023:constant(5),2025:constant(10)},{2026:constant(12)}]);
  assert.equal(none.rows[2].cells[1].growth,null);
  assert.equal(none.rows[3].cells[1].growth,null);
  assert.equal(none.rows[3].cells[1].matched,0);
});

test('selected year caps the profile; only three most recent comparable complete years contribute',()=>{
  const options={years:[2021,2022,2023,2024,2025,2026]};
  const raw=[{2021:constant(8),2022:constant(8),2023:constant(0),2024:constant(8),2025:constant(8)}];
  assert.deepEqual(scope(raw,options).baseYears,[2022,2024,2025]);
  const earlier=scope(raw,{...options,year:2023});
  assert.deepEqual(earlier.baseYears,[2021,2022]);
  assert.equal(earlier.rows[2].cells[0].strength,null);
  assert.equal(earlier.rows[2].cells[0].sales,0);
  assert.equal(earlier.rows[3].cells[0].growth,null);
  assert.equal(earlier.rows.at(-2).cells[0].sales,8);
});

test('flat data, ties spanning third place and missing samples never favor arbitrary months',()=>{
  const empty=scope([]);
  assert.deepEqual(empty.top,[]);
  assert.deepEqual(empty.profile,Array(12).fill(null));
  assert.deepEqual(empty.hits,Array(12).fill(0));
  const flat=scope([{2025:constant(100)}]);
  assert.deepEqual(flat.top,[]);
  assert.deepEqual(flat.low,[]);
  assert.equal(flat.share,null);
  const ties=scope([{2025:sales([3,4,5,6,7,8,9,10,10,10,12,12])}]);
  assert.deepEqual(ties.top,[10,11]);
  assert.equal(ties.share,null);
  assert.equal(ties.hits[7],0);
  assert.deepEqual(ties.low,[0,1,2]);
});

test('an isolated peak is flagged without dominating the median',()=>{
  const exceptional=trend.slice();
  exceptional[1]=650;
  const result=scope([{2023:sales(trend),2024:sales(exceptional),2025:sales(trend)}]);
  assert.equal(result.hits[1],1);
  assert.equal(result.spikes.length,1);
  assert.equal(result.spikes[0].year,2024);
  assert.equal(result.spikes[0].month,1);
  close(result.profile[1],-90);
  assert.deepEqual(result.top,[6,5,4]);
  assert.deepEqual(scope([{2023:sales(trend),2024:sales(exceptional)}]).spikes,[]);
  assert.deepEqual(scope([{2023:sales(exceptional),2024:sales(exceptional),2025:sales(trend)}]).spikes,[]);
});

test('construction sites stay in raw reports but their missing, zero and recorded sales never affect seasonality or growth',()=>{
  const mixed=constant(0);
  mixed[0][0]=90000;
  mixed[1][0]=null;
  const operating={2023:sales(trend),2024:sales(trend,2),2025:sales(trend,3),2026:sales(trend,4)};
  const records=[operating,{2023:constant(0),2024:mixed,2025:constant(30),2026:constant(null)}];
  const raw=scope(records);
  const result=scope(records,{excluded:[1]});
  const expected=scope([operating]);
  assert.equal(result.restricted,true);
  for (const key of ['commonIds','baseYears','profile','top','low','hits','share','spikes']) {
    assert.deepEqual(result[key],expected[key]);
  }
  for (const [i,row] of result.rows.entries()) {
    const reference=raw.rows[i];
    assert.deepEqual(row.siteIds,reference.siteIds);
    assert.equal(row.total,reference.total);
    assert.equal(row.complete,reference.complete);
    assert.equal(row.strengthTotal,expected.rows[i].strengthTotal);
    for (const [m,cell] of row.cells.entries()) {
      for (const key of ['sales','sites','partial']) assert.equal(cell[key],reference.cells[m][key]);
      for (const key of ['growth','prior','compared','matched','strength','strengthSales']) {
        assert.equal(cell[key],expected.rows[i].cells[m][key]);
      }
      assert.equal(cell.subset,true);
    }
  }
  assert.equal(result.rows[1].cells[1].partial,true);
  assert.equal(result.rows[1].cells[1].growth,100);
  assert.equal(result.rows[2].cells[1].growth,50);
});

test('a construction-only selection never generates a peak or growth, even with positive historical sales',()=>{
  const records=[{2024:sales(trend),2025:sales(trend,2)}];
  const report=scope(records,{excluded:[0]});
  assert.equal(report.restricted,true);
  assert.deepEqual(report.commonIds,[]);
  assert.deepEqual(report.baseYears,[]);
  assert.deepEqual(report.top,[]);
  assert.equal(report.share,null);
  assert.equal(report.rows[2].total,2400);
  assert.equal(report.rows[2].complete,true);
  assert.equal(report.rows[2].cells[6].sales,440);
  assert.equal(report.rows[2].cells[6].strength,null);
  assert.equal(report.rows[2].cells[6].growth,null);
  assert.equal(report.rows[2].cells[6].matched,0);
  assert.deepEqual(scope(records,{excluded:[5]}),scope(records));
});

test('operating sites still match by ID across openings and closures after excluding construction',()=>{
  const result=scope([
    {2024:constant(50),2025:constant(75)},
    {2024:constant(20),2025:constant(30)},
    {2024:constant(60)},
    {2025:constant(120)}
  ],{excluded:[0]});
  const cell=result.rows[2].cells[0];
  assert.deepEqual([cell.sales,cell.sites,cell.matched,cell.prior,cell.compared,cell.growth],[225,3,1,20,30,50]);
  assert.deepEqual(result.commonIds,[1]);
});

import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as flow14 from '../move/model.js';
const script=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const atlas=runInNewContext(script('farm-atlas.js')+';window.NurseryAtlas',{window:{}});
const app=script('app.js');
const integration=app.slice(app.indexOf('function seasonBuilding('),app.indexOf('function heatMap('));

test('construction aliases are omitted from approved daily sales and availability even with a bed suffix',()=>{
  const rows=['مزرعة الهيج','النوارية B (الهيج) / 4','النوارية b','الهيج','الريان A / 1','الريان B / 2'].map((site,i)=>({
    site,type:'sale',date:'2026-06-22',qty:i+1,item:{name:'أراك'}
  }));
  const state={scope:'all'};
  const ctx={atlas,flow14,state,desk:{alive:true,stock11:{loaded:true,field14:{current:()=>rows}}},
    data:{units:[{name:'المزرعة أ'}]},plan11:()=>null,today11:()=>'2026-12-31',key11:x=>x.name,
    U:{},item11:x=>x,actual11:()=>rows};
  const source=runInNewContext(integration+';seasonSource',ctx);
  const read=()=>source({g:[0]},true);
  assert.deepEqual(read().moves.map(x=>x.qty),[5,6]);
  assert.deepEqual(read().balances.map(x=>x.qty),[5,6]);
  state.scope='0';
  assert.deepEqual(read().moves.map(x=>x.qty),[5]);
  assert.deepEqual(read().balances.map(x=>x.qty),[5]);
  ctx.desk=null;
  assert.ok(read().notice);
  assert.equal(read().moves,undefined);
});

test('a new farm without a financial year gets a missing-data row and no fabricated sales',()=>{
  let bound;
  const ctx={atlas,desk:null,$:()=>({}),state:{scope:'0'},data:{units:[{name:'النوارية B (الهيج)',years:{}}]},
    ranges:()=>[['auto','',0,10]],place:()=>'',month:[],num:null,amount:null,money:null,safe:null,glyph:null,
    window:{NaseemSeasonModel:{build},NaseemSeason:{mount:(_,config)=>{bound=config}}}};
  runInNewContext(integration+';bindSeason({y:2026,g:[0],years:[],a:0,b:10})',ctx);
  assert.equal(bound.buildingOnly,true);
  assert.equal(bound.model.rows.length,1);
  assert.equal(bound.model.baseYears.length,0);
  assert.ok(bound.model.rows[0].cells.every(c=>c.sales==null&&c.growth==null&&c.strength==null));
});
