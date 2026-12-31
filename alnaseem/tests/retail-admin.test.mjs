import {test} from 'node:test';
import assert from 'node:assert/strict';
import {branchReview,proposalPlan} from '../count-manager.js';

test('branch groups use the exact product identity, keep leading zeros and distinguish uncounted from zero',()=>{
 const catalog=[{productId:'011',serial:'A1',barcode:'001',name:'X'},{productId:'11',serial:'A2',barcode:'',name:'X'},{productId:'',localId:'local-a',name:'Y'},{productId:'',localId:'local-b',name:'Z'}];
 const rows=[{...catalog[2],qty:'1'},{...catalog[0],qty:'0'},{name:'X',proposal:true,qty:'0'}];
 const {counts,entries}=branchReview(rows,catalog);
 assert.deepEqual(counts,{stock:1,zero:1,fresh:1,missing:2});
 assert.deepEqual(entries.map(e=>e.index),[0,1,2,-1,-1]);
 assert.equal(entries[1].row.barcode,'001');
 assert.equal(entries[3].row.productId,'11');
 assert.equal(entries[4].row.localId,'local-b');
 assert.equal(entries[4].row.qty,undefined);
 assert.equal(branchReview(rows,[]).counts.missing,0);
});

test('all proposed rows require an explicit decision, preserving original indices and excluding rejected quantities',()=>{
 const rows=[{name:'A',qty:'7',proposal:true},{name:'B',qty:'0'},{name:'C',qty:'2',proposal:true}];
 const decisions={0:'reject'};
 assert.equal(proposalPlan(rows,decisions).ready,false);
 assert.equal(proposalPlan(rows,{...decisions,2:true}).ready,false);
 const plan=proposalPlan(rows,{...decisions,2:'accept'});
 assert.deepEqual(plan.included,[rows[1],rows[2]]);
 assert.equal(plan.accepted,1);assert.equal(plan.rejected,1);
 assert.equal(plan.pending,0);assert.ok(plan.ready);
 assert.equal(proposalPlan([rows[0]],decisions).ready,false);
 assert.ok(proposalPlan([rows[1]]).ready);
 assert.ok(proposalPlan(rows,{0:'reject',2:'reject'}).ready);
 assert.equal(rows.length,3);
});
