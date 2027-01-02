import test from 'node:test';
import assert from 'node:assert/strict';
import {service} from '../count-desk.js';
import {randomId,taskKey,seal,unseal,unpackTask} from '../count/format.js';

// Encrypted invitation fixtures only. They exercise the actual approval path,
// with a revision-checked in-memory store instead of a live ledger.
const site='الخيف',date='2025-01-02',worker='عامل تجريبي',bed='الشمال';
const item={productId:'EX-1',serial:'KN000012345',name:'نبات تجريبي 1',barcode:''};
const second={...item,productId:'EX-2',serial:'KN000012346',name:'نبات تجريبي 2'};
const qty=(n,p=item)=>({...p,qty:String(n)});
const part=(session,index=1,final=false)=>({session,index,final});

async function fixture(){
 const state={inbox:[],links:[],keys:[],guides:[]},products=[item,second],ledger=new Map();
 const issue=(id,box,priv)=>{state.links.push({id,box,active:true});state.keys.push({id,box:priv})};
 const storage={
  list:()=>structuredClone(state),issue,returnCount:(_id,_link,_root,...args)=>issue(...args),
  saveGuide(id,box,rev){state.guides=state.guides.filter(g=>g.id!==id);state.guides.push({id,box,rev})},
  decide(id,status,wire){
   const entry=state.inbox.find(r=>r.id===id);
   if(entry.state!=='pending')throw Error('reviewed');
   if(wire){
    if((ledger.get(wire.key)?.rev||0)!==wire.base)throw Error('conflict');
    ledger.set(wire.key,wire.document);
   }
   entry.state=status;
  }
 };
 const key=r=>r.date+'/'+r.bed;
 const api=service({storage,active:()=>true,baseURL:'https://example.invalid/test/',ownerKey:taskKey(randomId()),
  retailSites:[site],branchCatalog:()=>({products,source:site,catalogId:'example'}),
  keyOf:r=>r.productId||r.name+':'+(r.pot||''),
  stock:r=>({previous:structuredClone(ledger.get(key(r)))}),
  prepare(sub,{previous},keep){
   const base=previous?.rev||0;
   const document={rows:[...keep,...sub.rows],location:site,bed:sub.bed,date:sub.date,
    fieldSubmission:sub.id,appliedBatches:sub.appliedBatches,rev:base+1};
   return {wire:{document,base,key:key(sub)},done(){}};
  }});
 async function open({url}){
  const [id,secret]=new URL(url).hash.slice(1).split('.');
  const key=await taskKey(secret);
  const task=unpackTask(await unseal(key,'task/'+id,state.links.find(r=>r.id===id).box));
  return {id,task,async send(rows,batch,change={}){
   const rid=task.followUp?.responseId||randomId();
   const box=await seal(key,'count/'+id+'/'+rid,{site,worker,bed,date,rows,batch,...change});
   state.inbox.push({id:rid,link:id,box,at:new Date(state.inbox.length*1000).toISOString(),state:'pending'});
   return (await api.snapshot()).submissions.find(r=>r.id===rid);
  }};
 }
 const invite=async()=>open(await api.issue({site,catalogId:'example',retail:true,rows:[]}));
 const approve=async(r,votes={})=>{
  const preview=await api.review(r.id);
  await api.decide(r.id,'approved',preview.confirmToken,votes);
  return preview;
 };
 const saved=(r={date,bed})=>ledger.get(key(r));
 return {api,products,open,invite,approve,saved,link:await invite()};
}

test('100 then 50 accumulates once, preserves barcodes and untouched items, even when approved backwards',async()=>{
 for(const backwards of [false,true]){
  const {api,link,approve,saved}=await fixture(),session=randomId();
  const a=await link.send([{...qty(100),barcode:'000056'},qty(7,second)],part(session));
  const b=await link.send([qty(50)],part(session,2,true));
  const [first,last]=backwards?[b,a]:[a,b];
  const stale=await api.review(last.id);
  await approve(first);
  await assert.rejects(api.decide(last.id,'approved',stale.confirmToken),/تغير رصيد/);
  const preview=await approve(last);
  assert.equal(preview.additive[0],true);
  assert.equal(preview.previous[0],backwards?50:100);
  const row=saved().rows.find(r=>r.productId===item.productId);
  assert.equal(row.qty,'150');assert.equal(row.barcode,'000056');
  assert.equal(saved().rows.find(r=>r.productId===second.productId).qty,'7');
  assert.equal(saved().appliedBatches.length,2);
  await assert.rejects(approve(last));
  const repeated=await link.send([qty(50)],part(session,2,true));
  await assert.rejects(approve(repeated));
  assert.equal(saved().rev,2);
 }
});

test('same invitation adds across devices, other dates/zones are independent, and legacy submissions replace',async()=>{
 const {link,invite,approve,saved}=await fixture();
 const submit=async(form,n,extra={})=>approve(await form.send([qty(n)],part(randomId(),1,true),extra));
 await submit(link,100);await submit(link,50,{worker:'عامل تجريبي آخر'});
 assert.equal(saved().rows[0].qty,'150');
 for(const change of [{date:'2025-01-03'},{bed:'الجنوب'}]){
  const result=await submit(link,15,change);
  assert.deepEqual(result.previous,[null]);assert.deepEqual(result.additive,[false]);
  assert.equal(saved({bed,date,...change}).rows[0].qty,'15');
 }
 const other=await invite();
 assert.deepEqual((await submit(other,60)).additive,[false]);
 assert.equal(saved().rows[0].qty,'60');
 await approve(await other.send([qty(5)]));assert.equal(saved().rows[0].qty,'5');
 delete saved().rows[0].batchLink;
 assert.deepEqual((await submit(other,2)).additive,[true]);
 assert.equal(saved().rows[0].qty,'7');
});

test('empty completion closes only a matching previous installment and never writes a stock entry',async()=>{
 const {api,link,approve,saved}=await fixture(),session=randomId();
 const a=await link.send([qty(4)],part(session));
 const end=await link.send([],part(session,2,true));
 assert.equal(end.state,'finished');assert.equal(end.finishedOnly,true);
 await assert.rejects(approve(end));await assert.rejects(api.decide(end.id,'rejected'));
 assert.equal(saved(),undefined);
 await approve(a);assert.equal(saved().rows[0].qty,'4');
 const orphan=await link.send([],part(randomId(),2,true));
 assert.equal(orphan.invalid,true);
 assert.equal((await link.send([qty(1)],part(session,3))).invalid,true);
 const other=randomId();await link.send([qty(8)],part(other));
 assert.equal((await link.send([],part(other,2,true),{bed:'غرب'})).invalid,true);
});

test('returned quantity retains its batch, is added once, and a rejected proposal never erases stock',async()=>{
 const {link,api,open,approve,saved}=await fixture(),session=randomId();
 const first=await link.send([qty(100)],part(session));
 const original=await link.send([qty(60)],part(session,2,true));
 await approve(first);
 const corrected=await open(await api.returnCount(original.id,'edit','مراجعة العدد'));
 assert.deepEqual(corrected.task.followUp.data.batch,part(session,2,true));
 const response=await corrected.send([qty(50),{name:'اقتراح تجريبي',qty:'89'}]);
 assert.deepEqual(response.batch,original.batch);
 await approve(response,{1:'reject'});
 assert.equal(saved().rows.length,1);assert.equal(saved().rows[0].qty,'150');
 await assert.rejects(approve(original));
});

test('an intervening approved local product is reused only on exact proposal identity, after an explicit vote',async()=>{
 const {products,link,saved,approve}=await fixture(),session=randomId();
 const plant={name:'اقتراح تجريبي',pot:'M31',barcode:'000067'};
 const first=await link.send([qty(100,plant)],part(session));
 const second=await link.send([qty(50,plant)],part(session,2,true));
 await approve(first,{0:'accept'});
 const local={...plant,localId:'a'.repeat(32),productId:'',serial:''};
 products.push(local);
 Object.assign(saved().rows[0],local);
 await assert.rejects(approve(second),/قبول أو رفض/);
 await approve(second,{0:'accept'});
 assert.equal(saved().rows[0].qty,'150');
 assert.equal(saved().rows[0].localId,local.localId);
 const conflict=await link.send([qty(9,{...plant,barcode:'000068'})],part(randomId()));
 await assert.rejects(approve(conflict,{0:'accept'}),/مطابق/);
 assert.equal(saved().rows[0].qty,'150');
});

test('quantity overflow and conflicting barcodes cannot corrupt a saved batch',async()=>{
 const {link,saved,approve}=await fixture();
 await approve(await link.send([{...qty(999999999),barcode:'000011'}],part(randomId())));
 await assert.rejects(approve(await link.send([qty(1)],part(randomId()))),/الحد/);
 await assert.rejects(approve(await link.send([{...qty(0),barcode:'000022'}],part(randomId()))),/الباركود/);
 assert.equal(saved().rows[0].qty,'999999999');
});
