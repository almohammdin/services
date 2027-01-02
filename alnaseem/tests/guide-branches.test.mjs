import test from 'node:test';
import assert from 'node:assert/strict';
import {service} from '../count-desk.js';
import {randomId,taskKey,seal,unseal,unpackTask,applyRetailGuide,returnAddress} from '../count/format.js';

// Synthetic references deliberately share their numeric suffix.
const west='الخيف',east='الشرائع';
const k={productId:'K-demo',name:'نبات تجريبي 7',serial:'KN000007',barcode:'K-BAR'};
const s={productId:'S-demo',name:'مثال تجريبي 7',serial:'PR000007',barcode:'S-BAR'};
const payload=(p=s)=>({site:west,date:'2025-04-06',worker:'عامل',bed:'',retail:true,rows:[{...p,qty:'37',pot:''}]});
const pair={from:s,to:k,unifiedId:'TEST-01'};

async function fixture(){
 const ownerKey=await taskKey(randomId());
 const state={links:[],keys:[],inbox:[],guides:[]},writes=[],approved=[];
 const catalogs=new Map([
  [west,{products:[{...k,qty:500,notes:'private'}],catalogId:'W',source:west,replacements:new Map(),unmatched:[]}],
  [east,{products:[s],catalogId:'E',source:'الراشدية',replacements:new Map(),unmatched:[]}]
 ]);
 function issue(id,box,priv,active=true){
  state.links.push({id,active,box});state.keys.push({id,box:priv});
 }
 const storage={
  list:async()=>structuredClone(state),issue,
  saveGuide(id,box,rev){
   const i=state.guides.findIndex(g=>g.id===id);
   assert.equal(rev,(state.guides[i]?.rev||0)+1);
   assert.equal(state.links.find(l=>l.id===id)?.active,true);
   state.guides[i<0?state.guides.length:i]={id,box,rev};writes.push(id);
  },
  returnCount:(_rid,_link,_root,id,body,priv)=>issue(id,body,priv),
  decide(id,decision,record){approved.push({id,decision,record})}
 };
 const api=service({storage,active:()=>true,ownerKey,baseURL:'https://example.invalid/app/',
  retailSites:[west,east],branchCatalog:site=>catalogs.get(site),
  keyOf:r=>r.productId,stock:async()=>({previous:{rows:[{...k,qty:'14'}]}}),
  prepare:async(sub,_,keep)=>({wire:{sub,keep},done(){}})});
 const invite=async({site=west,products=[s],active=true,guide,followUp,root,parent}={})=>{
  const id=randomId(),secret=randomId(),key=await taskKey(secret);
  const task={retail:true,site,products,rows:[],bed:'',followUp};
  const box=await seal(key,'task/'+id,task);
  issue(id,box,await seal(ownerKey,'manager/'+id,{secret,created:'2025-04-06',root,parent}),active);
  if(guide)state.guides.push({id,rev:2,box:await seal(key,'guide/'+id,guide)});
  return {id,secret,key,box};
 };
 const submit=async({id,key},data=payload(),rid=randomId())=>{
  const box=await seal(key,'count/'+id+'/'+rid,data);
  state.inbox.push({id:rid,link:id,box,at:'2025-04-06',state:'pending'});
  return rid;
 };
 const read=async({id,key})=>{
  const task=unpackTask(await unseal(key,'task/'+id,state.links.find(l=>l.id===id).box));
  const guide=state.guides.find(g=>g.id===id);
  if(guide)applyRetailGuide(task,await unseal(key,'guide/'+id,guide.box));
  return task;
 };
 return {state,writes,approved,catalogs,invite,submit,read,api};
}
test('new invitations require the correct current source and preserve exact branch IDs',async()=>{
 const {api,catalogs,state,read}=await fixture();
 for(const [site,catalogId,p] of [[west,'W',k],[east,'E',s]]){
  const {url}=await api.issue({site,catalogId,retail:true,rows:[]});
  const [id,secret]=new URL(url).hash.slice(1).split('.');
  assert.deepEqual((await read({id,key:await taskKey(secret)})).products,[p]);
 }
 const create=()=>api.issue({site:west,catalogId:'W',retail:true,rows:[]});
 for(const patch of [{catalogId:'replaced'},{products:[]},{source:'الراشدية'},{products:[s]}]){
  catalogs.set(west,{source:west,catalogId:'W',products:[k],...patch});
  await assert.rejects(create);
 }
 assert.equal(state.links.length,2);
});
test('existing invitations and private returns update in place, retaining history across revisions',async()=>{
 const {api,state,invite,read,submit,writes,catalogs}=await fixture();
 const embedded=await invite(),old=await invite({products:[],guide:{kind:'retail-v1',site:west,products:[s]}});
 const stopped=await invite({active:false}),empty=await invite({products:[]});
 const direct=await invite({site:east}),parent=await submit(embedded),responseId=randomId();
 const followUp={kind:'edit',data:payload(),note:'مراجعة',fixed:0,responseId};
 const child=await invite({root:embedded.id,parent,followUp});
 await invite({root:stopped.id,parent,followUp});
 await submit(child,payload(),responseId);await submit(old);await submit(stopped);
 assert.deepEqual(await api.syncRetail(west),{updated:4,unsynced:0});
 assert.deepEqual(writes,[embedded.id,old.id,empty.id,child.id]);
 assert.equal(state.guides.find(g=>g.id===old.id).rev,3);
 assert.deepEqual((await read(direct)).products,[s]);
 assert.deepEqual((await read(stopped)).products,[s]);
 assert.deepEqual((await read(empty)).products,[k]);
 for(const link of [embedded,old,child]){
  const t=await read(link);
  assert.deepEqual(t.products,[k]);assert.deepEqual(t.legacyProducts,[s]);
  assert.deepEqual(state.links.find(l=>l.id===link.id).box,link.box);
 }
 assert.deepEqual(await api.syncRetail(),{updated:0,unsynced:0});
 await submit(old,payload(k));
 catalogs.get(west).products=[{...k,name:'تعديل الاسم'}];
 assert.deepEqual(await api.syncRetail(),{updated:4,unsynced:0});
 const {links,submissions}=await api.snapshot('summary');
 assert.equal(links.length,5);assert.equal(submissions.length,5);
 assert.ok(submissions.every(sub=>!sub.invalid&&sub.rows[0].qty==='37'));
 assert.deepEqual((await read(old)).legacyProducts,[k,s]);
});
test('missing current source never overwrites an existing guide',async()=>{
 const {api,catalogs,invite,writes,submit}=await fixture();
 await submit(await invite());catalogs.get(west).products=[];
 assert.deepEqual(await api.syncRetail(west),{updated:0,unsynced:1});
 const {links,submissions}=await api.snapshot('summary');
 assert.ok(links[0].blocked);assert.equal(links[0].url,'');
 assert.deepEqual(submissions[0].products,[]);
 assert.equal(submissions[0].rows[0].qty,'37');
 assert.equal(writes.length,0);
});
test('mixed historical and current rows resolving to one ID are never added together',async()=>{
 const {api,catalogs,invite,submit,approved}=await fixture();
 catalogs.get(west).replacements.set(s.productId,pair);
 const link=await invite();await api.syncRetail();
 const data=payload();data.rows.push(...payload(k).rows);
 const id=await submit(link,data);await api.snapshot();
 const {changes,confirmToken}=await api.review(id);
 assert.ok(changes.some(c=>c.reason));
 await assert.rejects(()=>api.decide(id,'approved',confirmToken,{},true));
 assert.equal(approved.length,0);
});
test('unmatched pending rows can be returned with quantity intact and just the correct branch for search',async()=>{
 const {api,invite,submit,read}=await fixture();
 const link=await invite(),id=await submit(link);await api.snapshot();
 const {changes,confirmToken}=await api.review(id);
 assert.ok(changes[0].reason);
 await assert.rejects(()=>api.decide(id,'approved',confirmToken,{},true));
 await api.returnCount(id,'edit','اختر رقم الفرع');
 const target=await returnAddress(link.secret,id);
 const t=await read({...target,key:await taskKey(target.secret)});
 assert.deepEqual(t.products,[k]);assert.deepEqual(t.legacyProducts,[s]);
 assert.equal(t.followUp.data.rows[0].qty,'37');
});
test('only an approved, unchanged match and explicit correction produce the destination ID',async()=>{
 const {api,invite,submit,catalogs,approved}=await fixture();
 const link=await invite(),id=await submit(link);await api.snapshot();
 const catalog=catalogs.get(west);
 catalog.replacements.set(s.productId,pair);
 const {changes,previous,confirmToken}=await api.review(id);
 assert.deepEqual(previous,[14]);assert.deepEqual(changes[0].to,k);
 await assert.rejects(()=>api.decide(id,'approved',confirmToken,{}));
 catalog.replacements.clear();
 await assert.rejects(()=>api.decide(id,'approved',confirmToken,{},true));
 catalog.replacements.set(s.productId,{...pair,from:{...s,serial:'wrong'}});
 assert.ok((await api.review(id)).changes[0].reason);
 catalog.replacements.set(s.productId,pair);catalog.unmatched=[s];
 assert.ok((await api.review(id)).changes[0].reason);
 catalog.unmatched=[];assert.equal(approved.length,0);
 await api.decide(id,'approved',(await api.review(id)).confirmToken,{},true);
 const {sub,keep}=approved[0].record;
 assert.deepEqual(keep,[]);assert.equal(sub.rows[0].productId,k.productId);
 assert.equal(sub.rows[0].barcode,k.barcode);assert.equal(sub.rows[0].qty,'37');
 assert.equal(sub.decisions.legacy[0].unifiedId,pair.unifiedId);
 assert.equal((await api.snapshot('summary')).submissions[0].rows[0].productId,s.productId);
});
