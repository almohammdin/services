import test from 'node:test';
import assert from 'node:assert/strict';
import {balances,placeOf,inScope,affects,isTrial} from '../move/model.js?v=3';
import {initial,sources,farmStock,cancellationError} from '../farm-plan.js?v=6';

const site='المزرعة الرئيسية',today='2026-12-29',prev='2026-12-28';
const at=(h,date=today)=>date+'T'+String(h).padStart(2,'0')+':00:00.000Z';
const item={name:'سدر',pot:'P8',diameter:'1'};
const io={key:r=>JSON.stringify([r.name,r.pot,r.diameter,r.height]),
 canonical:({name,pot,diameter,height})=>({name,pot,diameter,height}),spec:r=>r.pot};
const count=(id,qty,bed='',plot='',more={})=>({
 id,kind:'count',site:bed?site+' / '+bed:site,location:site,bed,
 date:today,updated:at(8),rows:[{...item,plot,qty}],...more
});
const move=(id,type,qty,more={})=>({id,kind:'move',site,item,plot:'',type,qty,date:today,at:at(10),...more});
const snapshot=(counts,moves=[],plan=initial())=>({counts,moves,plan,today,pending:new Map()});
const rows=(s,filter='',trial=false)=>balances({...s,...io,to:s.today,site:filter,trial});
const stock=s=>farmStock(s.plan,sources(s,io));
const total=list=>list.reduce((sum,r)=>sum+(r.unconfirmed?0:r.qty),0);

test('a physical bed has a stable key across old plots, sections, labels, and numerals',()=>{
 const plan=initial();
 plan.zones[2].name='الظل';
 const id=placeOf(site+' / 3','',plan).key;
 for(const plot of ['٣','03','الحوض 3','رقم الحوض ٠٣','حوض رقم ۳','Bed #3','الظل','main-3']){
  assert.equal(placeOf('الرئيسية',plot,plan).key,id);
  assert.equal(placeOf(site+' / '+plot,'',plan).key,id);
 }
 assert.equal(placeOf(site,'',plan,{farmBedId:'main-3'}).key,id);
 const sale=move('sale','sale',2,{plot:'حوض ٣'});
 const latest=count('last',10,'الظل');
 const s=snapshot([latest,count('earlier',16,'','3',{date:prev,updated:at(9,prev)})],[sale],plan);
 const r=rows(s);
 assert.equal(r.length,1);
 assert.equal(r[0].qty,8);
 assert.equal(r[0].baseRow,latest.rows[0]);
 assert.equal(total(stock(s).assigned),8);
 s.counts.push(count('later',6,'3','',{updated:at(12)}));
 assert.equal(total(rows(s)),6);
});

test('ambiguous, inconsistent, and out-of-map references require review',()=>{
 const plan=initial();
 plan.zones[4].name=plan.zones[5].name='البيت المحمي';
 const s=snapshot([count('a',5,'3'),count('b',7,'3','4'),count('c',4,'البيت المحمي'),
  count('d',12,'99'),count('e',2,'3','',{farmBedId:'main-8'})],[],plan);
 assert.equal(rows(s).length,5);
 assert.equal(total(rows(s)),5);
 assert.equal(rows(s,site+' / 3').length,1);
 assert.ok(stock(s).waiting.every(r=>r.ambiguous&&r.unconfirmed));
 assert.equal(stock(s).waiting.length,4);
 assert.equal(total(stock(s).assigned),5);
});

test('a partial approval supersedes the older spelling of the same plot',()=>{
 const s=snapshot([count('record',0,'','',{updated:at(12),rows:[
  {...item,plot:'حوض ٣',qty:30,observedAt:at(8)},
  {...item,plot:'3',qty:7},
  {...item,plot:'3',qty:2}
 ]})],[move('early','sale',4,{plot:'3'}),move('late','sale',3,{at:at(14),plot:'٣'})]);
 const [r]=rows(s);
 assert.equal(r.start,9);
 assert.equal(r.qty,6);
 assert.equal(r.baseRows.length,2);
 assert.equal(total(stock(s).assigned),6);
});

test('parent, bed and yard filters include only their own positions and movement legs',()=>{
 const other=site+' الجديدة',shipment=move('t','transfer',2,{toSite:site,toPlot:'حوض ٢'});
 const s=snapshot([count('a',10),count('b',3,'2'),count('c',7,'','12'),
  count('d',100,'','',{site:other,location:other})],[shipment]);
 assert.equal(total(rows(s,site)),20);
 assert.equal(total(rows(s,'__yard__')),8);
 assert.equal(total(rows(s,site+' / 2')),5);
 assert.equal(total(rows(s,site+' / 12')),7);
 assert.equal(inScope(other,site),false);
 assert.equal(inScope(site,'__yard__','3'),false);
 assert.equal(inScope(site,'__yard__'),true);
 assert.equal(inScope(site+' / 12',site+' / 2'),false);
 assert.deepEqual(affects(shipment,'__yard__').map(a=>a.delta),[-2]);
 assert.deepEqual(affects(shipment,site+' / 2').map(a=>a.delta),[2]);
 assert.deepEqual(affects(shipment,site).map(a=>a.delta),[-2,2]);
});

test('legacy trial stock and its movements stay in a separate read-only ledger',()=>{
 const trial='نموذج تجريبي جرد',trialSite=site+' / '+trial;
 const t=count('sample',9,trial),sale=move('sale','sale',1,{site:trialSite});
 const transfer=move('transfer','transfer',4,{site:trialSite,toSite:site+' / 3',
  receipts:[{qty:4,at:at(13),date:today,plot:''}]});
 const s=snapshot([count('live',12),t],[sale,transfer]);
 assert.ok(isTrial(transfer));
 assert.equal(isTrial({site,toSite:trialSite}),true);
 assert.equal(rows(s).length,1);
 assert.equal(total(rows(s)),12);
 assert.equal(total(rows(s,'',true)),8);
 assert.ok(rows(s,'',true).every(r=>r.readOnly));
 assert.equal(stock(s).assigned.length,0);
 assert.equal(stock(s).trial.reduce((sum,r)=>sum+r.qty,0),8);
 assert.ok(cancellationError(s,io,t));
});

test('verified provenance follows growth, repotting, and internal moves without an opening destination count',()=>{
 const larger={...item,diameter:'2'},repotted={...larger,pot:'P25'};
 const growth=move('g','growth',8,{toItem:larger});
 const repot=move('r','repot',6,{at:at(11),item:larger,toItem:repotted});
 const t=move('t','transfer',4,{at:at(12),item:repotted,toSite:site,toPlot:'3'});
 const s=snapshot([count('a',10)],[t,repot,growth]);
 assert.equal(total(rows(s)),10);
 assert.equal(total(stock(s).assigned),4);
 assert.equal(total(stock(s).waiting),6);
 assert.ok(rows(s).every(r=>r.confirmed));
 assert.equal(cancellationError(s,io,t),'');
 assert.ok(cancellationError(s,io,growth));
 assert.ok(cancellationError(s,io,repot));
 assert.ok(cancellationError(s,io,s.counts[0]));
});

test('partial receipts retain their own dates, plots and source proof before filtering',()=>{
 const other='المزرعة ب';
 const m=move('m','transfer',8,{site:other,toSite:site,toPlot:'1',receipts:[
  {id:'r1',date:today,at:at(11),qty:2,plot:''},
  {id:'r2',date:today,at:at(12),qty:3,plot:'2'},
  {id:'r3',date:'2026-12-30',at:at(10,'2026-12-30'),qty:3,plot:'2'}]});
 const s=snapshot([count('a',10,'','',{site:other,location:other})],[m]);
 assert.equal(total(rows(s,other)),2);
 assert.equal(total(rows(s,site)),5);
 assert.equal(total(rows(s,site+' / 1')),2);
 assert.equal(total(stock(s).assigned),5);
 assert.equal(total(rows({...s,today:'2026-12-30'},site)),8);
 assert.ok(rows({...s,counts:[]},site).every(r=>r.unconfirmed));
});

test('an ordinary transfer cannot be reversed after a destination recount or reservation',()=>{
 const t=move('m','transfer',4,{toSite:site+' / 3',receipts:[{id:'r',qty:4,date:today,at:at(12)}]});
 const s=snapshot([count('c',10)],[t]);
 assert.equal(cancellationError(s,io,t),'');
 s.moves.push(move('h','hold',2,{plot:'3',at:at(13)}));
 assert.ok(cancellationError(s,io,t));
 s.moves.pop();
 s.counts.push(count('later',4,'','حوض ٣',{updated:at(14)}));
 assert.ok(cancellationError(s,io,t));
 assert.equal(total(rows(s)),10);
});

test('a later deposit cannot fund an earlier sale after a cancellation',()=>{
 const first=move('first','transfer',3,{toSite:site+' / 3'});
 const s=snapshot([count('open',10)],[first,
  move('sale','sale',2,{plot:'3',at:at(11)}),
  move('second','transfer',4,{toSite:site+' / 3',at:at(12)})]);
 assert.equal(total(rows(s)),8);
 assert.ok(cancellationError(s,io,first));
 assert.equal(cancellationError(s,io,s.moves[2]),'');
 s.moves.shift();
 assert.equal(rows(s,site+' / 3')[0].unconfirmed,true);
 s.counts.push(count('recount',2,'3','',{updated:at(14)}));
 assert.equal(total(rows(s)),8);
});

test('unverified origins, negative and over-reserved rows remain visible outside the confirmed total',()=>{
 const s=snapshot([count('open',5),count('held',3,'2')],[
  move('hold','hold',4,{plot:'2'}),move('bad','transfer',5,{plot:'1',toSite:site,toPlot:'3'}),
  move('orphan','purchase',10,{plot:'4'})]);
 const a=rows(s);
 assert.equal(a.filter(r=>r.unconfirmed).length,4);
 assert.equal(total(a),5);
 assert.equal(total(stock(s).assigned),0);
 assert.equal(total(stock(s).waiting),5);
});

test('unrelated same-day row edits do not swallow movements or mutate the input',()=>{
 const record=count('first',0,'3','',{updated:at(13),rows:[
  {...item,qty:8,observedAt:at(8),sourceCell:'D1'},
  {...item,qty:2,sourceCell:'D2'}
 ]});
 const s=snapshot([record],[move('sale','sale',3,{plot:'3'})]);
 const original=structuredClone(s),[row]=rows(s);
 assert.equal(row.qty,7);
 assert.equal(row.baseRows.length,2);
 assert.equal(total(stock(s).assigned),7);
 assert.deepEqual(s,original);
});
