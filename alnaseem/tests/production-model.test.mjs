import {test} from 'node:test';
import assert from 'node:assert/strict';
import {forecast} from '../production-model.js';

const item = {name:'سدر',pot:'مركن 35',diameter:'1.5',height:'200'};
const grade = {...item,diameter:'2'};
const key = a => JSON.stringify([a.name,a.pot,a.diameter,a.height,!!a.area]);
const area = a => a.area === true;
const today = '2026-12-31';
const move = (qty,extra={}) => ({item,qty,date:today,type:'sale',...extra});
const balance = (available,extra={}) => ({item,available,confirmed:true,base:{date:today},...extra});
const order = (qty,extra={}) => ({item,qty,ref:'A',deadline:'2027-02-20',kind:'order',...extra});
const plan = {kind:'plan',item,lead:30,yieldPct:80,price:12,cost:7};
const run = input => forecast({key,area,today,...input});

test('only current, saved external sales and customer returns drive the last 90 days',()=>{
  const moves=[
    move(60,{date:'2026-10-03'}),move('40'),move(10,{type:'return'}),
    move(15,{date:'2026-10-02'}),move(25,{date:'2026-07-05'}),move(35,{date:'2026-07-04'}),
    move(22,{date:'2026-01-01'}),move(23,{date:'2026-03-31'}),move(30,{date:'2026-04-01'}),
    move(14,{date:'2025-12-31'}),move(20,{date:'2026-02-29'}),move(20,{date:'2027-01-01'}),
    ...['issue','transfer','growth','repot','loss','purchase','production','hold','release','adjustDown','adjustUp']
      .map(type=>move(700,{type})),
    ...['pending','void','trial','cancelled','internal','deleted'].map(k=>move(500,{[k]:true})),
    ...[NaN,Infinity,1.5,-1,0,'','1+','2e3',true,null].map(q=>move(q)),move(700,{item:null}),
    move(800,{status:'pending'}),move(19,{item:{name:'   '}})
  ];
  const [r] = run({moves});
  assert.equal(r.sales,100);
  assert.equal(r.returns,10);
  assert.equal(r.salesCount,2);
  assert.equal(r.net,90);
  assert.equal(r.priorNet,40);
  assert.equal(r.seasonNet,45);
  assert.equal(r.forecast,90);
  assert.equal(r.target,90);
  assert.equal(r.lastSale,today);
  assert.equal(r.by,'2027-03-31');
  assert.equal(r.status,'verify');
  assert.equal(r.available,null);
  assert.equal(r.gap,null);
  assert.equal(r.start,null);
});

test('sales adjust immediately without counting the same record twice or resurrecting cancellations',()=>{
  const a = move(12,{id:'a',rev:1}), b=move(12,{id:'b',rev:1});
  const [r]=run({moves:[a,b,a,{...a,rev:2,qty:37},{...b,rev:2,void:true},b,move(37)]});
  assert.equal(r.sales,74);
  assert.equal(r.salesCount,2);
  assert.equal(r.saleDates,1);
  assert.equal(r.largestDay,74);
  assert.ok(r.concentrated);
  assert.equal(r.confidence,'low');
  assert.equal(run({moves:[a,{...a,rev:2,void:true}]}).length,0);
  assert.equal(run({moves:[a,move(12)]})[0].sales,24);
});

test('inventory and public signals cannot create demand; undated sales do not become a zero estimate',()=>{
  const records=['study','tender','quote','opportunity'].map(kind=>order(500,{kind}));
  assert.deepEqual(run({records,balances:[balance(200)]}),[]);
  const [review] = run({records:[plan,...records],balances:[balance(120)],verified:true});
  for (const k of ['target','forecast','start','gap','priorNet','seasonNet']) assert.equal(review[k],null);
  assert.equal(review.confidence,'none');
  assert.equal(review.status,'review');
  const [previous]=run({moves:[move(40,{date:'2026-01-11'})]});
  assert.equal(previous.seasonNet,40);
  assert.equal(previous.target,null);
  const [returned] = run({moves:[move(30),move(31,{type:'return'})]});
  assert.equal(returned.net,-1);
  assert.equal(returned.target,0);
  assert.equal(returned.status,'covered');
});

test('forecast follows the horizon, keeps matched product grades and square metres separate',()=>{
  const turf = {...item,area:true};
  const moves=[move(31),move(11,{item:grade}),move('1.2345',{item:turf}),move(0.00001,{item:turf})];
  const rows=run({moves,days:30,balances:[balance(5,{item:grade}),balance(.11,{item:turf})],
    records:[{...plan,item:turf}],verified:true});
  assert.deepEqual(rows.map(r=>r.forecast),[11,4,.4115]);
  assert.deepEqual(rows.map(r=>r.id),[key(item),key(grade),key(turf)]);
  assert.equal(rows[0].gap,null);
  assert.equal(rows[1].gap,0);
  assert.equal(rows[1].status,'covered');
  assert.equal(rows[2].gap,.3015);
  assert.equal(rows[2].start,.3769);
  assert.equal(run({moves,days:180})[0].forecast,62);
});

test('stock deduction is opt-in per matching grade, net of prior reservations',()=>{
  const balances=[balance(10,{key:'a',held:8,qty:18}),balance(20,{key:'b',held:5,qty:25}),
    balance(200,{trial:true}),balance(500,{pending:true})];
  const input={moves:[move(121)],records:[plan],balances};
  const [r]=run(input);
  assert.equal(r.available,30);
  assert.equal(r.held,13);
  assert.ok(r.canVerify);
  assert.equal(r.verified,false);
  assert.equal(r.target,121);
  assert.equal(r.start,null);
  const [wrong]=run({...input,verified:id=>id===key(grade)});
  assert.equal(wrong.gap,null);
  const [trusted]=run({...input,verified:id=>id===key(item)});
  assert.equal(trusted.forecast,121);
  assert.equal(trusted.gap,91);
  assert.equal(trusted.start,114);
  assert.equal(trusted.startBy,'2027-03-01');
  assert.equal(trusted.status,'plan');
  assert.equal(trusted.plan,plan);
  assert.equal(run({...input,balances:[balance(110)],verified:true})[0].start,14);
});

test('one stale, conflicting or uncertain plot disqualifies the entire grade even when explicitly selected',()=>{
  for(const issue of [
    {base:{date:'2026-10-02'}},{base:{date:'2027-01-01'}},{base:{date:'2026-11-31'}},{base:null},{base:undefined,date:today},{base:{}},
    {key:'A'},{confirmed:false},{unconfirmed:true},{ambiguous:true},{unverified:true},
    {available:-2},{held:-2},{qty:22},{available:NaN},{available:3.5},{available:null}
  ]) {
    const [r]=run({moves:[move(50)],verified:true,balances:[balance(5,{key:'A'}),balance(4,issue)]});
    assert.equal(r.canVerify,false,JSON.stringify(issue));
    assert.equal(r.gap,null);
    assert.equal(r.start,null);
    assert.equal(r.target,50);
  }
  const [stale]=run({moves:[move(10)],balances:[balance(20,{base:{date:'2026-08-01'}})]});
  assert.ok(stale.stale);
  assert.equal(stale.oldestCount,'2026-08-01');
});

test('orders use outstanding commitments as a floor, deduplicate shipments, respect deadlines and update the start date',()=>{
  const a=order(110),b=order(12,{ref:'B',deadline:'2027-01-11'});
  const records=[plan,a,b,{...b,id:'copy',ref:' b '},order(23,{deadline:'2027-04-01'}),
    order(20,{deadline:'2026-12-30'}),order(700,{ref:'C',cancelled:true}),order(28,{ref:'D',status:'draft'}),
    order(34,{ref:'E',deadline:'2027-02-29'}),order(0,{ref:'F'}),order(77,{ref:''})];
  const [r]=run({moves:[move(95)],records,balances:[balance(2)],verified:true});
  assert.equal(r.orders,122);
  assert.equal(r.forecast,95);
  assert.equal(r.target,122);
  assert.equal(r.gap,120);
  assert.equal(r.start,150);
  assert.equal(r.by,'2027-01-11');
  assert.equal(r.startBy,'2026-12-12');
  assert.equal(r.status,'late');
  assert.deepEqual(r.records,[a,b]);
  assert.equal(run({moves:[move(170)],records})[0].target,170);
  const [only]=run({records:[order(10,{deadline:today}),order(6,{deadline:'2027-03-31'})]});
  assert.equal(only.target,16);
  assert.equal(only.forecast,null);
  assert.equal(only.by,today);
  assert.equal(only.start,null);
});

test('unknown or malformed yield and lead never generate invented starting quantities or dates',()=>{
  for(const yieldPct of [undefined,0,101,-1,NaN,'-',null,'']) {
    const [r]=run({moves:[move(5)],balances:[balance(0)],verified:true,records:[{...plan,yieldPct,lead:null}]});
    assert.equal(r.gap,5);
    assert.equal(r.start,null);
    assert.equal(r.startBy,null);
    assert.equal(r.status,'yield');
  }
  const [unscheduled] = run({moves:[move(15)],balances:[balance(0)],verified:true,records:[{...plan,lead:null}]});
  assert.equal(unscheduled.start,19);
  assert.equal(unscheduled.startBy,null);
  assert.equal(unscheduled.status,'lead');
  assert.deepEqual(run({today:'2026-02-31',moves:[move(99)]}),[]);
  assert.deepEqual(run({days:-3,moves:[move(99)]}),[]);
});

test('repeated purchases across periods support more confidence than a single spike',()=>{
  const moves=['2026-12-31','2026-12-18','2026-11-30','2026-11-22','2026-10-21','2026-10-05']
    .map(date=>move(10,{date}));
  assert.equal(run({moves})[0].confidence,'high');
  assert.equal(run({moves:moves.slice(0,3)})[0].confidence,'medium');
  assert.equal(run({moves:[...moves,move(500)]})[0].confidence,'low');
  const [leap]=run({today:'2024-02-29',days:30,moves:[move(10,{date:'2023-03-01'}),move(6,{date:'2024-02-29'})]});
  assert.equal(leap.by,'2024-03-30');
  assert.equal(leap.seasonNet,10);
});
