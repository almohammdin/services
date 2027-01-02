import test from 'node:test';
import assert from 'node:assert/strict';
import {taskKey,randomId,seal,unseal,as64,from64,cleanPayload,returnAddress} from '../count/format.js';

// Test only synthetic tasks. Independent module instances represent browser tabs
// on the same device, sharing IndexedDB and the same encrypted invitation.
const site='الخيف',worker='عامل اختبار',bed='منطقة أولى',date='2025-03-04';
const product={name:'نبات تجريبي',productId:'T-33',serial:'KN000033',barcode:''};
const template={site,bed:'',retail:true,products:[product],rows:[]};
const draft=(session,index,n,final=false)=>({site,worker,bed,date,batch:{session,index,final},
 rows:n==null?[]:[{...product,retail:true,pot:'',qty:String(n)}]});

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

async function fixture(t){
 const id=randomId(),secret=randomId(),key=await taskKey(secret),session=randomId();
 const cache=new Map(),inbox=new Map(),attempts=[],network={onLine:true},events=new EventTarget(),timers=[];
 const links=new Map([[id,as64(await seal(key,'task/'+id,template))]]);
 const location={hash:'#'+id+'.'+secret,href:'https://example.invalid/count/#'+id+'.'+secret};
 const ok=fields=>({ok:true,json:async()=>({fields})}),missing={ok:false,status:404};
 const fetch=async(url,options)=>{
  if(url.endsWith(':commit')){
   const [entry,receipt]=JSON.parse(options.body).writes;
   const rid=entry.update.name.split('/').at(-1);
   attempts.push(rid);
   assert.ok(entry.update.name.endsWith('/countInbox/'+rid));
   assert.ok(receipt.update.name.endsWith('/countReceipts/'+rid));
   assert.equal(entry.currentDocument.exists,false);assert.equal(receipt.currentDocument.exists,false);
   assert.equal(entry.update.fields.state.stringValue,'pending');
   if(inbox.has(rid))return {ok:false,status:409};
   const fields=entry.update.fields;
   inbox.set(rid,{link:fields.link.stringValue,box:from64(fields.box.bytesValue)});
   if(network.loseAck){network.loseAck=false;throw Error('connection interrupted after write')}
   return ok({});
  }
  const k=url.split('/').at(-1);
  if(url.includes('/countLinks/')&&links.has(k))return ok({active:{booleanValue:true},box:{bytesValue:links.get(k)}});
  if(url.includes('/countReceipts/')&&inbox.has(k))return ok({stored:{booleanValue:true}});
  return missing;
 };
 const nativeTimeout=globalThis.setTimeout;
 const fakes={location,history:{replaceState(){}},window:events,document:new EventTarget(),navigator:network,
  indexedDB:memoryDB(cache),fetch,setInterval:()=>0,
  setTimeout(fn,delay,...args){
   if(fn.name==='sync'){timers.push(fn);return 0}
   return nativeTimeout(fn,delay,...args);
  }};
 for(const [k,value] of Object.entries(fakes)){
  const original=Object.getOwnPropertyDescriptor(globalThis,k);
  Object.defineProperty(globalThis,k,{value,configurable:true});
  t.after(()=>original?Object.defineProperty(globalThis,k,original):delete globalThis[k]);
 }
 const tab=async()=>{
  const api=await import('../count/transport.js?tab='+randomId());
  return {...api,task:await api.openTask()};
 };
 const read=k=>unseal(key,id+'/'+k,cache.get(id+'/'+k));
 const delivered=rid=>unseal(key,'count/'+id+'/'+rid,inbox.get(rid).box);
 const sync=async trigger=>{
  const done=new Promise(resolve=>events.addEventListener('count-sync',e=>resolve(e.detail),{once:true}));
  await trigger();return done;
 };
 return {id,secret,session,tab,read,delivered,inbox,attempts,network,cache,location,links,
  reconnect:()=>sync(()=>{network.onLine=true;events.dispatchEvent(new Event('online'))}),
  replay:()=>sync(()=>timers.pop()())};
}

test('same legacy URL resumes a fresh empty draft after each acknowledged installment, sending only new quantities',async t=>{
 const f=await fixture(t),a=await f.tab(),first=draft(f.session,1,100);
 await a.saveDraft(a.task,first);
 const result=await a.sendCount(a.task,first);
 assert.equal(result.continued,true);assert.equal(result.reopen,false);
 assert.deepEqual(result.draft,{site,worker,bed,date,rows:[],batch:{session:f.session,index:2},batchProgress:{units:100,lines:1}});
 assert.equal(f.cache.has(f.id+'/outbox'),false);
 assert.deepEqual(await f.read('draft'),result.draft);
 assert.deepEqual((await f.read('sequence')).earlier,f.attempts);
 const b=await f.tab();
 assert.equal(b.task.id,f.id);assert.equal(b.task.sent,false);
 assert.deepEqual(await b.loadDraft(),result.draft);
 assert.equal((await b.sendCount(b.task,draft(f.session,2,45))).draft.batchProgress.units,145);
 const c=await f.tab(),last=draft(f.session,3,5,true);
 assert.deepEqual(await c.sendCount(c.task,last),{queued:false});
 assert.equal(c.task.sent,true);assert.equal(f.inbox.size,3);
 assert.deepEqual(await Promise.all(f.attempts.map(async rid=>(await f.delivered(rid)).rows[0].qty)),['100','45','5']);
 assert.ok([...f.inbox.values()].every(r=>r.link===f.id));
 assert.equal(f.location.hash,'#'+f.id+'.'+f.secret);
 assert.equal(await c.loadDraft(),null);
 const closed=await f.tab();
 assert.equal(closed.task.sent,true);assert.deepEqual(closed.task.earlier,f.attempts.slice(0,2));
 await assert.rejects(closed.sendCount(closed.task,last));
 await closed.newCount(closed.task);
 assert.equal(closed.task.sent,false);assert.equal(f.cache.has(f.id+'/sequence'),false);
 assert.equal((await closed.sendCount(closed.task,draft(randomId(),1,2))).draft.batchProgress.units,2);
});

test('an offline batch stays encrypted, waits for its receipt, then continues exactly once on reconnection',async t=>{
 const f=await fixture(t),a=await f.tab(),data=draft(f.session,1,100);
 await a.saveDraft(a.task,data);f.network.onLine=false;
 assert.deepEqual(await a.sendCount(a.task,data),{queued:true});
 assert.equal(a.task.pending,true);assert.equal(f.inbox.size,0);
 assert.ok(f.cache.get(f.id+'/outbox') instanceof Uint8Array);
 const pending=await f.read('outbox');
 assert.equal(pending.next.batch.index,2);
 assert.deepEqual(await a.loadDraft(),data);
 await assert.rejects(a.sendCount(a.task,data));
 const resumed=await f.reconnect();
 assert.equal(resumed.continued,true);assert.equal(resumed.reopen,false);
 assert.deepEqual(f.attempts,[pending.rid]);
 assert.equal(a.task.pending,false);assert.deepEqual(await a.loadDraft(),pending.next);
 assert.equal((await f.delivered(pending.rid)).rows[0].qty,'100');
 assert.equal(f.cache.has(f.id+'/outbox'),false);
});

test('a lost acknowledgement and page restart replay the same encrypted receipt, never a second credit',async t=>{
 const f=await fixture(t),a=await f.tab();
 f.network.loseAck=true;
 assert.deepEqual(await a.sendCount(a.task,draft(f.session,1,100)),{queued:true});
 const pending=await f.read('outbox');
 assert.equal(f.inbox.size,1);
 const b=await f.tab();
 assert.equal(b.task.pending,true);
 // Replay the timer registered by the reopened tab. The first tab is gone.
 const result=await f.replay();
 assert.equal(result.continued,true);assert.equal(result.reopen,true);
 assert.equal(f.inbox.size,1);assert.deepEqual(f.attempts,[pending.rid,pending.rid]);
 const c=await f.tab();
 assert.deepEqual(await c.loadDraft(),pending.next);
 assert.equal((await c.loadDraft()).batchProgress.units,100);
});

test('a stale second tab cannot overwrite or replay a delivered batch, including after an empty final',async t=>{
 const f=await fixture(t),a=await f.tab(),stale=await f.tab();
 const first=draft(f.session,1,17);
 const {draft:next}=await a.sendCount(a.task,first);
 await assert.rejects(stale.saveDraft(stale.task,first));
 await assert.rejects(stale.sendCount(stale.task,first));
 await assert.rejects(stale.sendCount(stale.task,draft(f.session,2,5)));
 assert.deepEqual(await a.loadDraft(),next);
 const b=await f.tab();
 await b.sendCount(b.task,draft(f.session,2,null,true));
 assert.deepEqual((await f.delivered(f.attempts[1])).rows,[]);
 assert.equal(b.task.sent,true);assert.equal(f.inbox.size,2);
 await assert.rejects(a.saveDraft(a.task,first));
 await assert.rejects(a.sendCount(a.task,draft(f.session,2,1,true)));
 assert.equal(await a.loadDraft(),null);
});

test('sequence identity and counted area cannot drift, and empty sends require a preceding receipt',async t=>{
 const f=await fixture(t),a=await f.tab();
 for(const p of [draft(f.session,1,null,true),draft(f.session,1,null),draft(f.session,2,null,true),draft(f.session,2,3)])
  await assert.rejects(a.sendCount(a.task,p));
 const first=draft(f.session,1,15);
 await a.sendCount(a.task,first);
 const next=draft(f.session,2,3);
 for(const changes of [{worker:'آخر'},{date:'2025-03-05'},{site:'الشرائع'},{bed:'الجنوب'},
   {batch:undefined},{batch:{...next.batch,index:3}},{batch:{...next.batch,session:randomId()}},{rows:[]}]){
  await assert.rejects(a.sendCount(a.task,{...next,...changes}));
 }
 assert.equal(f.inbox.size,1);
 await a.sendCount(a.task,{...next,batchProgress:{lines:800,units:900}});
 assert.deepEqual((await a.loadDraft()).batchProgress,{lines:2,units:18});
});

test('earlier installments can be returned after completion; a correction retains its scope and single receipt',async t=>{
 const f=await fixture(t),a=await f.tab(),first=draft(f.session,1,15);
 await a.sendCount(a.task,first);
 await a.sendCount(a.task,draft(f.session,2,null,true));
 const target=await returnAddress(f.secret,f.attempts[0]),key=await taskKey(target.secret);
 const responseId=randomId(),followUp={data:first,responseId,kind:'edit',fixed:0,note:'راجع العدد'};
 const child={...template,bed,followUp};
 f.links.set(target.id,as64(await seal(key,'task/'+target.id,child)));
 const offer=await a.findReturn(a.task);
 assert.equal(offer.hash,'#'+target.id+'.'+target.secret);
 f.location.hash=offer.hash;
 const b=await f.tab(),update={...draft(f.session,1,9),batch:undefined};
 assert.deepEqual(cleanPayload(b.task,update).batch,first.batch);
 for(const changes of [{worker:'آخر'},{date:'2025-03-05'},{bed:''},{rows:[]},
  {batch:{...first.batch,index:2}},{batch:{...first.batch,final:true}},{batch:{...first.batch,session:randomId()}}])
  await assert.rejects(b.sendCount(b.task,{...update,...changes}));
 assert.deepEqual(await b.sendCount(b.task,update),{queued:false});
 assert.equal(b.task.completedId,responseId);
 assert.equal(f.inbox.size,3);
 const corrected=await unseal(key,'count/'+target.id+'/'+responseId,f.inbox.get(responseId).box);
 assert.equal(corrected.rows[0].qty,'9');assert.deepEqual(corrected.batch,first.batch);
 await assert.rejects(b.newCount(b.task));
 assert.equal(await a.findReturn(a.task),null);
});
