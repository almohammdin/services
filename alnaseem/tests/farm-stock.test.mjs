// node --test alnaseem/tests/farm-stock.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {initial, sources, analyze, farmStock, bedGuide, bedMatch} from '../farm-plan.js';

const site='المزرعة الرئيسية', today='2026-12-29', item={name:'سدر',pot:'P8'};
const io={
 key:r=>JSON.stringify([r.name,r.pot,r.diameter||'',r.height||'']),
 canonical:({name,pot})=>({name,pot}), spec:r=>r.pot, plantTitle:name=>name
};
const count=(id,qty,bed='',plot='',extra={})=>({
 id,kind:'count',location:site,site:[site,bed].filter(Boolean).join(' / '),bed,
 date:today,updated:today+'T08:00:00.000Z',rows:[{...item,qty,plot}],...extra
});
const move=(id,type,qty,extra={})=>({
 id,kind:'move',item,site,plot:'',date:today,at:today+'T10:00:00.000Z',type,qty,...extra
});
function snapshot(counts,{plan=initial(),moves=[],sheets=[],pending=new Map()}={}){
 const groups=sources({today,counts,moves,sheets,pending,plan},io);
 return {...farmStock(plan,groups),map:analyze(plan,groups)};
}
const qty=rows=>rows.reduce((n,r)=>n+r.qty,0);
const bed=(rows,n)=>rows.find(a=>a.z.number===String(n));

test('only numbered beds count, regardless of shape order or labels',()=>{
 const plan=initial();
 plan.zones[2].name='الظل';
 plan.zones.reverse();
 plan.zones.push({id:'path',code:'X',name:'مدخل',points:[]});
 const guide=bedGuide(plan,site);
 assert.equal(guide.length,14);
 assert.equal(bedMatch(guide,'حوض ٠٣').number,'3');
 assert.equal(bedMatch(guide,'الظل').number,'3');
 assert.deepEqual(bedGuide(plan,site+' الجديدة'),[]);
 const a=snapshot([count('a',4,'3','',{farmBedId:'main-3'}),count('b',6,'','حوض ٣')],{plan});
 assert.equal(a.beds.length,14);
 assert.equal(qty(bed(a.beds,3).rows),10);
 assert.equal(qty(bed(a.map,3).rows),10);
 assert.equal(qty(a.assigned),10);
 assert.equal(a.waiting.length,0);
});

test('missing, unknown, ambiguous and conflicting beds stay in the waiting area',()=>{
 const plan=initial();
 plan.zones[0].name=plan.zones[1].name='النخيل';
 const a=snapshot([count('a',1),count('b',2,'99'),count('c',4,'النخيل'),count('d',8,'3','4')],{plan});
 assert.equal(qty(a.waiting),15);
 assert.equal(a.assigned.length,0);
 assert.equal(qty(a.beds.flatMap(b=>b.rows)),0);
});

test('only the latest approved observations count, and zero is distinct from no count',()=>{
 const other=site+' الجديدة';
 const a=snapshot([
  count('old',50,'','',{date:'2026-12-28'}),count('latest',5),count('zero',0,'7'),
  count('foreign',100,'','',{site:other,location:other}),count('void',100,'2','',{void:true}),
  count('future',100,'5','',{date:'2026-12-30'}),count('pending',100,'8')
 ],{pending:new Map([['pending',{}],['pendingMove',{}]]),moves:[move('pendingMove','sale',3)]});
 assert.equal(qty(a.waiting),5);
 assert.equal(a.assigned.length,0);
 assert.equal(bed(a.beds,7).stock,'zero');
 assert.equal(bed(a.beds,6).stock,'?');
});

test('an internal allocation preserves same-day stock, holds and the ledger after cancellation',()=>{
 const counts=[count('source',12)],hold=move('hold','hold',2);
 const transfer=move('allocate','transfer',7,{allocation:true,toSite:site+' / 3',toPlot:''});
 const a=snapshot(counts,{moves:[hold,transfer]});
 assert.equal(qty(a.waiting),5);
 assert.equal(a.waiting[0].held,2);
 assert.equal(qty(a.assigned),7);
 assert.equal(qty(bed(a.map,3).rows),7);
 assert.equal(qty(a.assigned)+qty(a.waiting),12);
 const b=snapshot(counts,{moves:[hold,{...transfer,void:true}]});
 assert.equal(qty(b.waiting),12);
 assert.equal(b.assigned.length,0);
 const c=snapshot(counts,{moves:[{...transfer,qty:12}]});
 assert.equal(c.waiting.length,0);
 assert.equal(qty(c.assigned),12);
});

test('workbook rows remain separate from current balances and unsourced movements',()=>{
 const row={site,name:'أثل',kind:'exact',qty:40};
 const sheets=[{name:'جرد سابق',rows:[row,{...row,hidden:true},{...row,site:'مزرعة أخرى'}]}];
 const a=snapshot([count('a',3,'1')],{sheets,moves:[move('in','purchase',2)]});
 assert.equal(qty(a.archive),40);
 assert.equal(qty(a.assigned),3);
 assert.equal(qty(a.waiting),2);
 assert.equal(a.waiting[0].unconfirmed,true);
});

import {allocation,workbookRows} from '../farm-plan.js';
import {summary,showFarm} from '../farm-overview.js';
// The browser loads the atlas before rendering farm titles.
globalThis.window={};
await import('../farm-atlas.js');
const state=()=>({plan:initial(),sites:[site,'المزرعة ب'],loaded:true,online:true,today,pending:new Map(),counts:[count('c',10)],moves:[],sheets:[]});
test('source cell moves from missing site to staged, then linked, never added twice',()=>{
 const s=state();
 const row={name:'سدر',qtyCell:'D4',qty:10,kind:'exact'};
 s.sheets=[{name:'أكتوبر',rows:[{...row,kind:'infinite',qty:'∞'}]},{name:'أغسطس',rows:[row,{...row,qtyCell:'D5',kind:'plus',qty:'12+'}]},{name:'مايو',rows:[row]}];
 const model=summary(s,io);
 assert.equal(model.book.length,3);
 assert.equal(model.staged.length,0);
 assert.equal(model.waiting.length,1);
 const ref=model.book[1].ref;
 s.placements=[{ref,site,rev:1},{ref:model.book[0].ref,site:'المزرعة ب',rev:2}];
 const tagged=summary(s,io);
 assert.equal(tagged.staged.length,1);
 assert.equal(tagged.staged[0].ref,ref);
 assert.equal(tagged.staged[0].rev,1);
 assert.equal(qty(tagged.waiting),10);
 s.counts[0].rows[0].sourceCell=ref;
 const confirmed=summary(s,io);
 assert.equal(confirmed.staged.length,0);
 assert.equal(confirmed.book[1].linked,site);
 assert.equal(qty(confirmed.waiting),10);
 s.counts[0].void=true;
 assert.equal(summary(s,io).staged.length,1);
});
test('no allocations over held or missing stock; one atomic transfer, no phantom bed',()=>{
 const s=state();s.moves.push(move('hold','hold',2));
 const row=summary(s,io).waiting[0];
 const request={row,number:'8',qty:'6',rev:0};
 const allocate=changes=>allocation(s,io,{...request,...changes},today+'T11:00:00.000Z');
 for(const q of ['9','0','-10','0.5','1e3',''])assert.throws(()=>allocate({qty:q}));
 assert.throws(()=>allocate({number:'15'}));
 assert.throws(()=>allocate({rev:99}));
 const m=allocate({});
 assert.equal(m.receipts,undefined);assert.equal(m.toSite,site+' / 8');
 s.moves.push(m);
 const a=summary(s,io);
 assert.equal(qty(a.waiting),4);assert.equal(qty(a.assigned),6);
 assert.equal(a.assigned[0].unconfirmed,false);
 assert.throws(()=>allocate({}));
});
test('same-day changes to a different grade do not erase a distribution',()=>{
 const s=state();
 const r=s.counts[0];
 const m=allocation(s,io,{row:summary(s,io).waiting[0],number:'11',qty:'3',rev:0},today+'T10:00:00.000Z');
 s.moves.push(m);
 r.rows[0].observedAt=r.updated;
 r.updated=today+'T11:00:00.000Z';
 r.rows.push({name:'غاف',qty:1,pot:'P8'});
 const a=summary(s,io);
 assert.equal(qty(a.waiting),8);
 assert.equal(qty(a.assigned),3);
});
test('a trial section, turf and other sites never inflate the main plant balance',()=>{
 const s=state();
 s.counts.push(count('test',500,'نموذج تجريبي جرد'),count('area',2,'','',{rows:[{name:'إنجيلة',pot:'م²',qty:2.5}]}));
 const a=summary(s,io);
 assert.equal(a.trial.length,1);assert.equal(a.waiting.length,2);
 const el={classList:{add(){}},innerHTML:''};
 showFarm(el,a,{view:'inventory'});
 assert.match(el.innerHTML,/الريان المزرعة الرئيسية/);
 assert.match(el.innerHTML,/10 شتلة · 2.5 م²/);
 assert.equal((el.innerHTML.match(/data-fs-bed=/g)||[]).length,14);
 assert.doesNotMatch(el.innerHTML,/510 شتلة/);
});
import {cancellationError} from '../farm-plan.js';
test('a later recount does not allow a one-sided reversal',()=>{
 const s=state();
 const m={...allocation(s,io,{row:summary(s,io).waiting[0],number:'4',qty:'7',rev:0},today+'T10:00:00.000Z'),id:'transfer1'};
 s.moves.push(m);
 assert.equal(cancellationError(s,io,m),'');
 assert.ok(cancellationError(s,io,s.counts[0]));
 s.counts.push(count('c2',7,'4','',{updated:today+'T12:00:00.000Z'}));
 assert.ok(cancellationError(s,io,m));
});
test('manual legacy links cannot promote a trial to confirmed inventory',()=>{
 const s=state();s.counts=[count('test',17,'نموذج تجريبي جرد')];
 s.plan.zones[0].link=[...sources(s,io).keys()][0];
 const a=summary(s,io);
 assert.equal(a.trial.length,1);
 assert.equal(a.assigned.length,0);
});

import {example} from '../farm-example.js';
import {rowMatches} from '../farm-overview.js';
test('no placeholder balance, confirmed zero remains explicit',()=>{
 const s=state(),el={classList:{add(){}},innerHTML:''};
 s.counts=[];
 for(const loaded of [false,true]){
  showFarm(el,summary({...s,loaded},io),{view:'sites'});
  assert.ok(el.innerHTML.includes('الرصيد المعتمد</span>'));
  assert.doesNotMatch(el.innerHTML,/—/);
 }
 s.counts=[count('zero',0,'4')];
 showFarm(el,summary(s,io),{view:'map'});
 assert.ok(el.innerHTML.includes('الرصيد المعتمد<b>0</b>'));
});
test('example yard stays separate from map numbers and real inventory',()=>{
 const demo=example();
 assert.equal(demo.plan.zones.length,14);
 assert.ok(demo.waiting.length);
 assert.ok(demo.waiting.every(row=>!row.number&&!row.id));
 assert.equal(demo.waiting.filter(row=>rowMatches(row,['سدر','40'])).length,1);
 const s=state();s.counts=[];
 const m=summary(s,io);
 assert.equal(m.waiting.length+m.staged.length,0);
 assert.equal(m.beds.length,14);
});
