import test from 'node:test';
import assert from 'node:assert/strict';
import {balanceView,inventoryTotals,yardIndex} from '../inventory.js';
import {summary} from '../farm-overview.js';
import {initial} from '../farm-plan.js';
import {balances} from '../move/model.js';
import {route} from '../assistant-routes.js';

const main='المزرعة الرئيسية',other='المزرعة ب',branch='الفرع',today='2026-12-31';
const io={key:r=>JSON.stringify([r.name,r.pot]),canonical:({name,pot})=>({name,pot}),spec:r=>r.pot};
const live=(name,qty,held=0,pot='مركن 16')=>({item:{name,pot},confirmed:true,qty,held,available:qty-held});
test('inventory totals separate units and count an active name once across grades and aliases',()=>{
 const rows=[live('سدر',10,2),live('سدر',7,1,'مركن 20'),live('سدر قديم',4),live('إنجيلة',12.25,2.5,'م²'),
  live('صنف منته',0),{...live('تجربة',99999),trial:true},{...live('قيد المراجعة',50),confirmed:false}];
 const t=inventoryTotals(rows,name=>name==='سدر قديم'?'سدر':name);
 assert.deepEqual([t.qty,t.held,t.available,t.area,t.areaHeld,t.areaFree,t.names,t.review.length],[21,3,18,12.25,2.5,9.75,2,1]);
 const view=balanceView(rows,false);
 assert.match(view.metrics,/12\.25/);assert.doesNotMatch(view.metrics,/99999/);
 assert.match(view.detail,/9\.75/);assert.equal(view.review,1);
});

test('loading, no count, a confirmed zero and turf alone are distinguishable',()=>{
 assert.match(balanceView(null,false).metrics,/مزامنة/);
 assert.match(balanceView(null,false,true).metrics,/تعذر/);
 const empty=balanceView([],true);
 assert.match(empty.metrics,/تحت الإنشاء/);assert.match(empty.metrics,/بانتظار أول جرد/);
 assert.equal(empty.detail,'');
 const zero=balanceView([live('سدر',0)],false);
 assert.match(zero.metrics,/>0</);assert.ok(zero.detail);
 const turf=inventoryTotals([live('إنجيلة',50.25,2,'م²')]);
 assert.equal(turf.qty,null);assert.equal(turf.area,50.25);
});

function sample(){
 const plan=initial(),planB=initial();
 planB.profile.site=other;planB.zones=planB.zones.slice(0,2);planB.zones[0].name='الظل';
 const count=(id,site,qty,extra={})=>({site,id,kind:'count',date:today,updated:today+'T08:00:00Z',rows:[{name:'سدر',pot:'مركن 16',qty}],...extra});
 const s={today,plan,loaded:true,online:true,sites:[main,other,branch],sheets:[],pending:new Map(),
  counts:[count('a',main,23),count('b',other,6),count('bed',other+' / الظل',5),count('branch',branch,8),
   count('trial',main,35000,{trial:true}),count('old',main,8000,{void:true})],
  moves:[{id:'hold',site:main,kind:'move',type:'hold',item:{name:'سدر',pot:'مركن 16'},qty:23,date:today,at:today+'T10:00:00Z'}]};
 const api={atlas:{sites:new Map([[other,{}]])},farms:{plan:name=>name===other?planB:plan},modelIO:io};
 const rows=balances({...s,...io,to:today,trial:false});
 return {api,rows,s,m:summary(s,io)};
}
test('each yard honours its own beds and reservations without adding to the combined balance',()=>{
 const {s,api,rows,m}=sample();
 const all=yardIndex(s,api,m,'',rows);
 assert.deepEqual(all.map(a=>[a.name,a.ready,a.done,a.total]),[[main,0,0,14],[other,1,1,2]]);
 assert.equal(inventoryTotals(rows).qty,42);
 assert.deepEqual(yardIndex(s,api,m,branch,rows),[]);
 assert.deepEqual(yardIndex(s,api,m,other,rows),[all[1]]);
 assert.deepEqual(yardIndex({...s,loaded:false},api,m,'',rows),[]);
});
test('guided access to data tools expands More and review remains reachable with no badge',()=>{
 for(const id of ['backup','trialReset']){
  const actions=route(id).steps;
  assert.equal(actions[0].selector,'#invMore>summary');
  assert.equal(actions[1].selector,'#manageStock11');
  assert.ok(actions.at(-1).stop);
 }
 const requests=route('approvals').steps;
 assert.match(requests[0].selector,/history/);
 assert.match(requests[1].selector,/waiting/);
});
