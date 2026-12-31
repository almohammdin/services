import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {monthlyMargin,signatures,validFeed} from '../market/production.js';
import {linkURL,esc} from '../market/inputs.js';
const get=path=>readFileSync(new URL('../'+path,import.meta.url),'utf8');
const refs=JSON.parse(get('market/signals.json'));
test('published references have safe links, unique references and deadlines separate from commitments',()=>{
 assert.ok(validFeed(refs));
 assert.ok(refs.sources.some(x=>x.kind==='tender'));
 assert.ok(refs.sources.some(x=>x.kind==='study'));
 for(const record of refs.sources)assert.equal(record.qty,undefined);
 const first=refs.sources[0];
 for(const changes of [{kind:'order'},{url:'javascript:alert(1)'},{deadline:'2027-02-31'},{id:'<invalid>'},{kind:'tender',deadline:''}]){
  assert.equal(validFeed({...refs,sources:[{...first,...changes}]}),false);
 }
 assert.equal(validFeed({...refs,sources:[first,first]}),false);
 assert.equal(linkURL('https://example.org@other.invalid/'),'');
 assert.equal(linkURL('data:text/html,test'),'');
 assert.ok(!esc('"><img src=x>').includes('<'));
});
test('recount and sales invalidate only the checked grade, offline invalidates all',()=>{
 const today='2026-12-31', key=i=>i.name;
 const balances=['A','B'].map(name=>({item:{name},available:20,confirmed:true,base:{id:name,rev:1,date:today}}));
 const sign=(mods={})=>signatures({balances,today,moves:[],...mods},key);
 const start=sign();
 assert.deepEqual(sign({balances:balances.slice().reverse()}),start);
 assert.equal(sign({notice:'offline'}).size,0);
 const moves=[{id:'sale1',type:'sale',date:today,item:{name:'A'},qty:4}];
 assert.notEqual(sign({moves}).get('A'),start.get('A'));
 assert.equal(sign({moves}).get('B'),start.get('B'));
 balances[0].base.rev++;
 assert.notEqual(sign().get('A'),start.get('A'));
 assert.notEqual(sign({today:'2027-01-01'}).get('B'),start.get('B'));
});
test('margin per square metre per 30 days includes yield loss and growing time',()=>{
 const plan={price:100,cost:70,density:4,lead:60,yieldPct:80};
 assert.equal(monthlyMargin(plan),20);
 assert.equal(monthlyMargin({...plan,cost:90}),-20);
 for(const field in plan)assert.equal(monthlyMargin({...plan,[field]:null}),null);
});
test('both entry points share assets and the prior market remains available',()=>{
 for(const [name,base] of [['index.html',''],['market/index.html','../']]){
  const html=get(name);
  assert.ok(html.includes(base+'market/production.css?'));
 }
 const app=get('app.js');
 assert.match(app,/if\(idx===2&&desk\)bindProduction11/);
 assert.ok(app.includes('id="marketArchive"'));
});
