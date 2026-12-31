import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {service} from '../count-desk.js';
import {randomId,taskKey,seal,unseal,unpackTask} from '../count/format.js';
import {suggestProducts,exactProduct} from '../count/product-match.js';

const site='مشتل تجريبي';
const product={name:'شجرة زرقاء M12',productId:'002',serial:'PR-03',barcode:''};
const first={...product,qty:'0',barcode:'0007'};
const proposal={name:'شجرة بيضاء',proposal:false,localApproved:true,pot:'M15',qty:'8'};
const old={name:'شجرة صفراء',qty:'9'};
function setup(products=[{...product}]){
 const unmatched=[],inbox=[],links=[],keys=[],history=new Map(),writes=[];
 const issue=(id,box,priv)=>{links.push({id,box,active:true});keys.push({id,box:priv})};
 const storage={issue,list:()=>({inbox,links,keys}),
  returnCount:(id,link,root,...args)=>issue(...args),
  decide(id,state,wire){
   inbox.find(r=>r.id===id).state=state;
   if(wire){writes.push(wire);history.set(id,wire.decisions)}
  }};
 const api=service({storage,active:()=>true,ownerKey:taskKey(randomId()),baseURL:'https://test.invalid/store/',
  retailSites:[site],branchCatalog:async()=>({products,catalogId:'doc',unmatched}),reviewHistory:()=>history,
  groups:[{rows:[{name:'ورد',pot:'M12'}]}],
  stock:async()=>({previous:{rows:[{...first,qty:'15'},old]}}),
  keyOf:r=>r.productId||r.name,
  prepare:async (sub,context,other)=>({wire:{rows:[...other,...sub.rows],decisions:sub.decisions},done(){}})});
 async function open({url}){
  const [link,secret]=new URL(url).hash.slice(1).split('.');
  const key=await taskKey(secret);
  const task=unpackTask(await unseal(key,'task/'+link,links.find(r=>r.id===link).box));
  return {task,async send(rows){
   const id=task.followUp?.responseId||randomId();
   const box=await seal(key,'count/'+link+'/'+id,{site:task.site,bed:task.bed,worker:'عامل',date:'2025-01-01',rows});
   inbox.push({id,link,box,at:new Date().toISOString(),state:'pending'});
   return (await api.snapshot()).submissions.find(r=>r.id===id);
  }};
 }
 const invite=async(overrides={})=>open(await api.issue({site,retail:true,catalogId:'doc',rows:[],...overrides}));
 return {api,invite,open,writes,products,unmatched};
}

test('name variants and one-letter errors suggest choices without choosing a size or serial',()=>{
 const items=Array.from({length:7},(_,i)=>({name:'سدر تجريبي M'+(20+i),productId:String(i),serial:'REF'+i}));
 assert.equal(suggestProducts([...items,{name:'سمر'}],'السدر').length,7);
 assert.equal(suggestProducts(items,'سددر').length,7);
 assert.equal(exactProduct(items,'سدر'),null);
 assert.equal(exactProduct(items,'السدر تجريبي','','M ٢٠'),items[0]);
 assert.equal(suggestProducts(items,'REF5')[0],items[5]);
 assert.equal(exactProduct(items,'ref5'),items[5]);
 assert.equal(suggestProducts(items,'REF9').length,0);
 assert.equal(exactProduct(items,'سدر تجريبي M29'),null);
});

test('the source serial never supplies a missing barcode, and optional barcode zeros survive',()=>{
 const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
 const parse=runInNewContext(source.slice(source.indexOf('function productList7('),source.indexOf('function siteMapSlot('))+';productList7');
 const row=(...cells)=>({items:cells.map((v,i)=>[i,v])});
 const headers=['رقم المنتج','الاسم','الرقم التسلسلي','الرقم التعريفي للفرع'];
 const values=[product.productId,product.name,product.serial,site];
 assert.deepEqual({...parse({rows:[row(...headers),row(...values)]},true).products[0]},product);
 assert.deepEqual({...parse({rows:[row(...headers,'رقم الباركود'),row(...values,'00070')]},true).products[0]},{...product,barcode:'00070'});
});

test('supervisor decides each proposal, retaining a rejected prior balance and applying an explicit zero',async()=>{
 const {invite,api,writes}=setup();
 const form=await invite();
 assert.equal(form.task.plants,undefined);
 const r=await form.send([first,proposal,{...old,qty:'40'}]);
 assert.deepEqual(r.rows.map(row=>!!row.proposal),[false,true,true]);
 assert.equal(r.rows[1].localApproved,undefined);
 const {confirmToken}=await api.review(r.id);
 await assert.rejects(api.decide(r.id,'approved',confirmToken,{1:'accept'}),/قبول أو رفض/);
 assert.equal(writes.length,0);
 await api.decide(r.id,'approved',confirmToken,{1:'accept',2:'reject'});
 const [a,b,c]=writes[0].rows;
 assert.equal(a.qty,'9');assert.equal(a.name,old.name);
 assert.equal(b.qty,'0');assert.equal(b.serial,product.serial);assert.equal(b.barcode,'0007');
 assert.equal(c.name,proposal.name);assert.equal(c.localApproved,true);
 assert.deepEqual((await api.snapshot()).submissions[0].decisions,{1:'accept',2:'reject'});
});

test('wrong site, stale catalog, forged product references and serials cannot bypass review',async()=>{
 const {invite,api,writes}=setup();
 for(const p of [{retail:false},{site:'آخر'},{catalogId:'other'},{catalogId:undefined}])await assert.rejects(invite(p));
 const form=await invite();
 for(const row of [{...first,productId:'02'},{...first,name:'آخر'},{...first,serial:'03'},{...proposal,serial:'unknown'},{...proposal,localId:'a'.repeat(32)}]){
  const r=await form.send([row]);assert.equal(r.invalid,true);await assert.rejects(api.review(r.id));
 }
 assert.equal(writes.length,0);
});

test('exact product, same-request duplicates and new records added after issue block acceptance',async()=>{
 for(const variant of ['original','newer','both']){
  const {invite,api,writes,products}=setup();
  const form=await invite();
  const rows=variant==='original'?[{name:product.name,qty:'6'}]:[proposal];
  if(variant==='both')rows.push({...proposal,pot:'M ١٥'});
  const r=await form.send(rows);
  const {confirmToken}=await api.review(r.id);
  if(variant==='newer')products.push({name:proposal.name+' M15',serial:'D4',productId:'4'});
  await assert.rejects(api.decide(r.id,'approved',confirmToken,{0:'accept',1:'accept'}),/مطابق/);
  assert.equal(writes.length,0);
 }
});

test('stale invitation cannot change a newer barcode or erase it with a blank',async()=>{
 for(const barcode of ['','0002']){
  const {invite,api,writes,products}=setup();
  const r=await (await invite()).send([{...first,barcode}]);
  const {confirmToken}=await api.review(r.id);products[0].barcode='0003';
  const result=api.decide(r.id,'approved',confirmToken);
  if(barcode)await assert.rejects(result,/تغير دليل/);
  else {await result;assert.equal(writes[0].rows.at(-1).barcode,'0003')}
 }
});

test('a returned farm proposal and an empty-catalog retail proposal both stay unapproved until reviewed',async()=>{
 for(const shopping of [false,true]){
  const {invite,api,open,writes}=setup([]);
  const form=await invite(shopping?{}:{site:'مزرعة',retail:false});
  const row={...proposal,height:'',diameter:'',barcode:'',pot:'مركن 12'};
  const first=await form.send([row]);
  assert.equal(first.rows[0].proposal,true);
  const next=await open(await api.returnCount(first.id,'edit','راجع الكمية'));
  assert.ok(!next.task.plants?.includes(row.name));
  const reply=await next.send([{...row,qty:'9'}]);
  assert.equal(reply.rows[0].proposal,true);
  const {confirmToken}=await api.review(reply.id);
  await assert.rejects(api.decide(reply.id,'approved',confirmToken,{0:'reject'}),/لا توجد بنود/);
  await api.decide(reply.id,'rejected');
  assert.equal(writes.length,0);
 }
});

test('a source entry may not duplicate active local stock after a file replacement',async()=>{
 const {api,invite,writes,unmatched}=setup();
 unmatched.push({name:'شجرة زرقاء',pot:'M12',localId:'b'.repeat(32)});
 const form=await invite();assert.equal(form.task.unmatched,undefined);
 const r=await form.send([first]);
 const {confirmToken}=await api.review(r.id);
 await assert.rejects(api.decide(r.id,'approved',confirmToken),/رصيد سابق/);
 assert.equal(writes.length,0);
});

test('an empty branch uses the same issue action, never a fallback for a missing or outdated lookup',async()=>{
 const {invite,api}=setup([]);
 const {task}=await invite();
 assert.deepEqual(task.products,[]);
 assert.equal(task.retail,true);
 for(const catalogId of [undefined,'','stale'])await assert.rejects(invite({catalogId}),/تغيرت أصناف/);
 assert.equal((await api.snapshot()).links.length,1);
});
