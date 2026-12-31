import test from 'node:test';
import assert from 'node:assert/strict';
import {service} from '../count-desk.js';
import {applyRetailGuide,as64,cleanPayload,randomId,seal,taskKey,unseal} from '../count/format.js';

const site='بهجة',other='الورد';
const product={name:'ورد مميز',productId:'007',serial:'PR012',barcode:'0034'};
const proposal={name:'اسم اقترحه العامل',barcode:product.barcode,qty:'2'};
const catalog={source:'اسم الفرع في المصدر',products:[
 {...product,price:100,qty:45,notes:'خاص'},
 {name:'اسم محلي',localId:'a'.repeat(32)}
]};
const payload=(task,rows)=>({site:task.site,bed:task.bed,worker:'اختبار',date:'2025-01-01',rows});

async function fixture(){
 const ownerKey=await taskKey(randomId()),links=[],keys=[],inbox=[],guides=[];
 const catalogs=new Map([[site,catalog]]),history=new Map(),calls=[];
 const storage={
  list:()=>({links,keys,guides,inbox}),
  saveGuide(id,box,rev){
   assert.ok(!guides.some(g=>g.id===id));guides.push({id,box,rev});
  },
  returnCount(id,link,root,next,box,own){
   links.push({id:next,box,active:true});keys.push({id:next,box:own});
  }
 };
 const config={active:()=>true,storage,ownerKey,retailSites:[site,other],baseURL:'https://example.invalid/',
  branchCatalog:async s=>{calls.push(s);return catalogs.get(s)},reviewHistory:()=>history,
  stock:async()=>({}),keyOf:r=>r.productId||r.name};
 async function add(data={},active=true){
  const id=randomId(),secret=randomId(),key=await taskKey(secret);
  const task={site,bed:'الباب',retail:true,rows:[],products:[],...data};
  const link={id,active,box:await seal(key,'task/'+id,task)};
  links.push(link);
  keys.push({id,box:await seal(ownerKey,'manager/'+id,{secret,created:'2026-01-01'})});
  async function submit(rows,state='pending'){
   const rid=randomId();
   inbox.push({id:rid,link:id,at:'2026-01-02',state,box:await seal(key,'count/'+id+'/'+rid,payload(task,rows))});
   return rid;
  }
  async function guide(){
   return unseal(key,'guide/'+id,guides.find(x=>x.id===id).box);
  }
  return {task,link,secret,key,submit,guide};
 }
 return {config,api:service(config),storage,add,links,keys,guides,inbox,catalogs,history,calls};
}

test('only active empty retail invitations of the configured site get one official list',async()=>{
 const {api,add,guides,catalogs,calls}=await fixture();
 const first=await add(),second=await add({bed:'الباب الثاني'});
 await add({site:other});await add({site:'خارج القائمة'});
 await add({products:[product]});await add({},false);
 await add({retail:false});
 catalogs.set(other,{...catalog,products:[{...product,name:'فرع آخر'}]});
 assert.deepEqual(await api.syncRetail(site),{updated:2,unsynced:0});
 assert.deepEqual(calls,[site]);
 assert.deepEqual(guides.map(g=>[g.id,g.rev]),[[first.link.id,1],[second.link.id,1]]);
 assert.notDeepEqual(guides[0].box,guides[1].box);
 assert.deepEqual(await first.guide(),{kind:'retail-v1',site,products:[product]});
 assert.deepEqual(await second.guide(),await first.guide());
 assert.deepEqual(await unseal(first.key,'task/'+first.link.id,first.link.box),first.task);
 assert.deepEqual(await api.syncRetail(site),{updated:0,unsynced:0});
 assert.deepEqual(calls,[site]);
 const snap=await api.snapshot('summary');
 assert.equal(snap.links.find(x=>x.id===first.link.id).productCount,1);
 assert.equal(snap.links.find(x=>x.site===other).productCount,0);
 assert.equal(guides.length,2);
});

test('summary does not write, missing sources and failed saves never change the assignment',async()=>{
 const {api,add,storage,guides,catalogs,calls}=await fixture();
 const link=await add();
 await api.snapshot('summary');assert.equal(calls.length,0);
 for(const incomplete of [{...catalog,source:''},{source:'فرع',products:[]},{source:'فرع',products:[catalog.products[1]]}]){
  catalogs.set(site,incomplete);
  assert.deepEqual(await api.syncRetail(),{updated:0,unsynced:0});
 }
 catalogs.set(site,catalog);
 const save=storage.saveGuide;
 storage.saveGuide=async()=>{throw Error('offline')};
 const blocked=await api.snapshot();
 assert.equal(blocked.links[0].productCount,0);assert.equal(blocked.unsynced,1);
 storage.saveGuide=save;
 const retry=await api.snapshot();
 assert.equal(retry.links[0].productCount,1);assert.equal(guides.length,1);
 catalogs.set(site,{...catalog,products:[{...product,name:'تغير بعد الإصدار'}]});
 await api.snapshot();assert.deepEqual((await link.guide()).products,[product]);
});

test('manual proposals survive a matching new barcode, private returns and historical decisions',async()=>{
 const {api,add,history,guides,links,keys,config}=await fixture();
 const orig=await add();
 const prior=await orig.submit([proposal],'approved');
 history.set(prior,{0:'accept'});
 const pending=await orig.submit([proposal]);
 const before=await api.snapshot('summary');
 assert.ok(before.submissions.every(s=>s.rows[0].proposal));
 const returned=await api.returnCount(pending,'edit','راجع العدد');
 const oldReturn=new URL(returned.url).hash.slice(1).split('.')[0];
 const now=await orig.submit([proposal]);
 await api.syncRetail();
 assert.deepEqual(guides.map(g=>g.id),[orig.link.id]);
 assert.ok(links.find(l=>l.id===oldReturn).active);
 const {submissions}=await api.snapshot();
 const approved=submissions.find(s=>s.id===prior),manual=submissions.find(s=>s.id===now);
 assert.deepEqual(approved.decisions,{0:'accept'});assert.ok(approved.rows[0].proposal);
 assert.equal(manual.rows[0].qty,'2');assert.equal(manual.rows[0].productId,'');assert.ok(manual.rows[0].proposal);
 assert.equal(submissions.find(s=>s.id===pending).state,'returned');
 const {confirmToken}=await api.review(now);
 await assert.rejects(api.decide(now,'approved',confirmToken,{}),/قبول أو رفض/);
 await assert.rejects(api.decide(now,'approved',confirmToken,{0:'accept'}),/مطابق/);
 const returnedNow=await api.returnCount(now,'edit','اختر المنتج');
 const newReturn=new URL(returnedNow.url).hash.slice(1).split('.')[0];
 const priv=await unseal(config.ownerKey,'manager/'+newReturn,keys.find(k=>k.id===newReturn).box);
 const fresh=await unseal(await taskKey(priv.secret),'task/'+newReturn,links.find(l=>l.id===newReturn).box);
 assert.equal(fresh.followUp.data.rows[0].barcode,proposal.barcode);
 const valid=await orig.submit([{...product,qty:'0'}]);
 const altered=await orig.submit([{...product,name:'تعديل',qty:'2'}]);
 orig.link.active=false;
 const saved=(await service({...config,branchCatalog:undefined}).snapshot()).submissions;
 assert.equal(saved.find(s=>s.id===valid).rows[0].qty,'0');
 assert.ok(saved.find(s=>s.id===altered).invalid);
 assert.ok(saved.find(s=>s.id===now).returned);
 assert.deepEqual(saved.find(s=>s.id===prior).decisions,{0:'accept'});
});

test('the worker never replaces an issued directory or accepts a foreign or local-only guide',()=>{
 const task={retail:true,site,bed:'2',rows:[],products:[]};
 const guide={kind:'retail-v1',site,products:[product]};
 for(const g of [{...guide,site:other},{...guide,kind:'farm'},{...guide,products:[catalog.products[1]]}]){
  assert.throws(()=>applyRetailGuide(task,g));assert.equal(task.products.length,0);
 }
 assert.equal(applyRetailGuide({...task,followUp:{}},guide),false);
 const frozen={...task,products:[product]};
 assert.equal(applyRetailGuide(frozen,guide),false);
 assert.throws(()=>cleanPayload(frozen,payload(frozen,[proposal])));
 assert.ok(applyRetailGuide(task,guide));
 assert.equal(applyRetailGuide(task,{...guide,products:[]}),false);
 assert.equal(cleanPayload(task,payload(task,[proposal])).rows[0].productId,'');
 assert.throws(()=>cleanPayload(task,payload(task,[{...proposal,productId:'bad'}])));
});
