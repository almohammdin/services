import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {applyRetailGuide,cleanPayload,mergeLegacyProducts,unpackTask,seal,unseal,taskKey,randomId,as64} from '../count/format.js';
import {partitionRetail,retailMatches,retailChoice,retailHistory,retailStats} from '../count/retail.js';

// All fixtures here are synthetic. No active invitation or user data.
const site='الخيف';
const product=(productId,serial,name)=>({productId,serial,name,barcode:''});
const old=product('9100001','PR009900','صنف تجريبي أ');
const current=product('9100002','KN009900','صنف تجريبي ب');
const counted=(p,qty='13')=>({...p,pot:'',qty,retail:true});
const payload=(...rows)=>({site,worker:'اختبار',date:'2025-01-01',bed:'',rows});
const issue=(products=[old])=>({site,retail:true,rows:[],products,bed:''});
const update=(products=[current])=>({site,kind:'retail-v2',products});
const initial={site,kind:'retail-v1',products:[old]};

test('an issued list and a v1 upgrade both move to v2 without losing history',()=>{
 for(const task of [issue(),issue([])]){
  const empty=!task.products.length;
  assert.equal(applyRetailGuide(task,initial),empty);
  const before=cleanPayload(task,payload(counted(old)));
  assert.ok(applyRetailGuide(task,update()));
  assert.deepEqual(task.products,[current]);
  assert.deepEqual(task.legacyProducts,[old]);
  assert.deepEqual(cleanPayload(task,before),before);
  assert.throws(()=>cleanPayload(task,payload(counted({...old,serial:current.serial}))));
  assert.deepEqual(retailMatches(task.products,old.serial),[]);
  assert.equal(retailChoice(task.products,current.productId).serial,current.serial);
  assert.equal(applyRetailGuide(task,initial),false);
  assert.equal(applyRetailGuide(task,update()),true);
  assert.deepEqual(task.legacyProducts,[old]);
 }
});

test('malformed, cross-site and duplicate guides leave the assignment intact',()=>{
 const task=issue();
 for(const guide of [{...update(),site:'الشرائع'},update([]),update([current,current]),{...update(),legacyProducts:[{}]}]){
  assert.throws(()=>applyRetailGuide(task,guide));
  assert.deepEqual(task,issue());
 }
 assert.ok(applyRetailGuide(task,{...update(),bed:'X',worker:'Y',rows:[counted(current)]}));
 assert.equal(task.bed,'');
 assert.equal(task.worker,undefined);
 assert.deepEqual(task.rows,[]);
});

test('a return can read the old identifiers but only its active list is searchable',()=>{
 const changed={...current,serial:'KN00099',name:'صنف تجريبي ج'};
 const previous=mergeLegacyProducts([changed],[current,current,changed],[old]);
 const followUp={kind:'edit',note:'مراجعة',responseId:randomId(),fixed:0,data:payload(counted(old))};
 const task=unpackTask({...issue([changed]),legacyProducts:previous,followUp});
 assert.deepEqual(task.legacyProducts,[current,old]);
 assert.equal(task.followUp.data.rows[0].qty,'13');
 assert.deepEqual(cleanPayload(task,payload(counted(current))).rows,[counted(current)]);
 assert.throws(()=>cleanPayload(task,payload(counted({...current,name:changed.name}))));
 assert.ok(applyRetailGuide(task,update()));
 assert.deepEqual(task.followUp.data.rows,[counted(old)]);
 assert.deepEqual(task.products,[current]);
 assert.deepEqual(mergeLegacyProducts(task.products,task.legacyProducts),[changed,old]);
});

test('stale rows never reduce the remaining branch count or erase a manual suggestion',()=>{
 const stale=counted(old),other=counted({...current,serial:'KN77777'});
 const manual=counted(product('','','اقتراح تجريبي'));
 const {active,legacy}=partitionRetail([current],[stale,manual,other]);
 assert.deepEqual(legacy,[stale,other]);
 assert.deepEqual(active,[manual]);
 assert.deepEqual(retailStats([current],active),{zero:0,positive:0,unknown:1,missing:1,units:13});
 const history=[{kind:'initial',total:3,time:0},{kind:'add',total:13,time:42}];
 assert.deepEqual(retailHistory(stale.qty,history),history);
});

test('field cache uses the same module versions as the form',async()=>{
 const read=name=>readFile(new URL('../count/'+name,import.meta.url),'utf8');
 const sw=await read('sw.js'),html=await read('index.html');
 const version=sw.match(/const release='([^']+)'/)[1];
 const pinned=new Map([...sw.match(/const pinned=\{([^}]+)\}/)[1].matchAll(/'([^']+)':'([^']+)'/g)].map(m=>[m[1],m[2]]));
 const names=sw.match(/const names=\[([^\]]+)\]/)[1].replaceAll("'","").split(',');
 for(const name of ['field.js','field.css','plants.css','retail.css'])assert.ok(html.includes('./'+name+'?v='+(pinned.get(name)||version)));
 for(const name of [...names,...pinned.keys()].filter(n=>n.endsWith('.js'))){
  for(const [,dep,v] of (await read(name)).matchAll(/from '\.\/([^'?]+)\?v=([^']+)'/g)){
   assert.ok(pinned.has(dep)||names.includes(dep),dep+' must be cached');
   assert.equal(v,pinned.get(dep)||version,name+' imports '+dep);
  }
 }
});

// Minimal asynchronous in-memory stand-in for the encrypted guest stores.
function memoryDB(cache){
 return {open(){
  const req={result:{transaction(){
   const tx={objectStore:()=>({
    get(k){
     const read={result:cache.get(k)};
     queueMicrotask(()=>read.onsuccess?.());
     return read;
    },
    put(v,k){cache.set(k,v)},
    delete(k){cache.delete(k)}
   })};
   setImmediate(()=>tx.oncomplete());
   return tx;
  }}};
  queueMicrotask(()=>req.onsuccess());
  return req;
 }};
}

test('encrypted transport blocks the shared list, upgrades in place and keeps drafts and the offline directory',async t=>{
 const id=randomId(),secret=randomId(),key=await taskKey(secret);
 const hash='#'+id+'.'+secret;
 const cache=new Map(),events=new EventTarget(),net={onLine:true};
 let assigned=issue(),guide=null,rev=1;
 const fakeFetch=async url=>{
  const isGuide=url.includes('/countGuides/');
  if(isGuide&&!guide)return {ok:false,status:404};
  const raw=await seal(key,(isGuide?'guide/':'task/')+id,isGuide?guide:assigned);
  return {ok:true,json:async()=>({fields:{active:{booleanValue:true},box:{bytesValue:as64(raw)},rev:{integerValue:String(rev)}}})};
 };
 const fakes={location:{hash,href:'https://example.invalid/count/'+hash},history:{replaceState(){}},window:events,
  navigator:net,document:new EventTarget(),indexedDB:memoryDB(cache),fetch:fakeFetch,setInterval:()=>0};
 for(const [key,value] of Object.entries(fakes)){
  const orig=Object.getOwnPropertyDescriptor(globalThis,key);
  Object.defineProperty(globalThis,key,{value,configurable:true});
  t.after(()=>orig?Object.defineProperty(globalThis,key,orig):delete globalThis[key]);
 }
 const {openTask,saveDraft,loadDraft,sendCount}=await import('../count/transport.js');
 let task=await openTask();
 assert.equal(task.blockedRetail,true);
 assert.deepEqual(task.products,[]);
 const draft={...payload(counted(old)),retailHistory:{['id:'+old.productId]:[{kind:'initial',time:0,total:13}]}};
 await saveDraft(task,draft);
 assigned=issue([]);guide=initial;
 assert.equal((await openTask()).blockedRetail,true);
 assigned=issue();guide=update();rev=2;
 task=await openTask();
 assert.deepEqual(task.products,[current]);
 assert.deepEqual(await loadDraft(),draft);
 await assert.rejects(sendCount(task,draft));
 assert.equal(cache.has(id+'/outbox'),false);
 const cached=await unseal(key,'guide/'+id,cache.get(id+'/guide'));
 assert.deepEqual(cached,guide);
 guide=update([old]);rev++;
 assert.deepEqual((await openTask()).products,[current]);
 guide={...update(),site:'الشرائع'};rev++;
 assert.deepEqual((await openTask()).products,[current]);
 net.onLine=false;
 task=await openTask();
 assert.equal(task.offline,true);
 assert.deepEqual(task.products,[current]);
 assert.deepEqual(await loadDraft(),draft);
 assert.deepEqual(await sendCount(task,payload(counted(current))),{queued:true});
 const pending=cache.get(id+'/outbox');
 const synced=new Promise(resolve=>events.addEventListener('count-sync',resolve,{once:true}));
 assert.ok((await openTask()).pending);
 assert.equal((await synced).detail.queued,true);
 assert.deepEqual(cache.get(id+'/outbox'),pending);
 assert.deepEqual(await loadDraft(),draft);
});
