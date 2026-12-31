import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {webcrypto, randomBytes} from 'node:crypto';
import {runInNewContext} from 'node:vm';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const access=read('access.js'),app=read('app.js');
const snippet=(first,last)=>app.slice(app.indexOf(first),app.indexOf(last,app.indexOf(first)));
function fixture(){
 const rows=new Map();
 const navigator={onLine:true};
 let live=true;
 const storage=runInNewContext(access.slice(access.indexOf('function feedbackStore('))+';feedbackStore',{
  $e:(kind,id)=>kind+'/'+id,Z:{fromUint8Array:b=>b.slice()},
  async Ec(db,callback){
   const pending=[];
   await callback({
    get:id=>({exists:()=>db.has(id),get:k=>db.get(id)?.[k]}),
    set:(id,row)=>pending.push([id,row])
   });
   for(const [k,v] of pending)db.set(k,v);
  }
 })(rows,()=>{if(!live)throw Error('lock')},k=>k);
 const io=runInNewContext(
  snippet("const keyContext=",'const size7=')+
  snippet("const blockId=",'async function packed7')+
  snippet("async function bytes7(",'async function upload7')+
  snippet("async function zip11(",'async function hashStock11')+
  snippet("async function packNoteFiles(",'function developmentNotes(')+
  ';({read11,write11,bytes7,fileBlock7,uid7,taskChanges})',{
   navigator,
   window:{CompressionStream},crypto:webcrypto,encoder:new TextEncoder(),decoder:new TextDecoder(),
   CompressionStream,DecompressionStream,Blob,Response,Uint8Array,list:n=>Array.from({length:n},(_,i)=>i)
  });
 const d={alive:true,key:webcrypto.subtle.generateKey({name:'AES-GCM',length:256},false,['encrypt','decrypt']),
  storage:{feedback:storage,read:async id=>rows.get('blocks/'+id).box},stock11:{records:new Map()}};
 return {io,d,rows,navigator,lock(){live=false}};
}

test('task, long thread and media are committed together and decoded with the workspace key',async()=>{
 const {io,d,rows}=fixture();
 const id='z_n11_b_'+io.uid7(),audio=io.uid7(),bytes=randomBytes(4200);
 const work='متابعة طلب تجريبي';
 const task={kind:'teamTask',id,work,messages:[{by:'اختبار',text:randomBytes(24500).toString('base64'),files:[{id:audio,parts:1,size:bytes.length,type:'audio/mp4'}]}]};
 const blocks=[await io.fileBlock7(await d.key,audio,new Blob([bytes]),0)];
 await io.write11(d,task,0,blocks);
 assert.equal(rows.size,3);
 const row=rows.get('decisions/'+id);
 assert.equal(row.rev,1);
 for(const [k,r] of rows){
  assert.deepEqual(Object.keys(r).sort(),['box','rev'],k);
  assert.equal(Buffer.from(r.box).includes(work),false);
  assert.equal(Buffer.from(r.box).includes(bytes),false);
 }
 const decoded=await io.read11(d,{id,...row});
 assert.equal(decoded.work,work);
 assert.equal(decoded.messages[0].text,task.messages[0].text);
 assert.deepEqual(Buffer.from(await io.bytes7(d,decoded.messages[0].files[0])),bytes);
});

test('conflict and revoked access never write attachments or replace another revision',async()=>{
 const {io,d,rows,lock}=fixture();
 const task={id:'z_n11_b_'+io.uid7(),kind:'developmentTask',note:io.uid7(),work:'ملاحظة تجريبية'};
 await io.write11(d,task,0,[]);
 const block=await io.fileBlock7(await d.key,io.uid7(),new Blob(['test']),0);
 await assert.rejects(io.write11(d,{...task,work:'تغيير'},0,[block]),/conflict/);
 lock();
 await assert.rejects(io.write11(d,task,1,[block]),/lock/);
 assert.equal(rows.size,1);
 const row=rows.get('decisions/'+task.id);
 assert.equal(row.rev,1);
 assert.equal((await io.read11(d,{...row,id:task.id})).work,task.work);
});

test('only a live manager can remove an active task, never a note or inventory record',async()=>{
 const {io,d,rows,navigator,lock}=fixture();
 const grant={canImport:true,name:'مدير'};
 const api=io.taskChanges(grant,d,()=>d.alive,()=>{});
 for(const canImport of [false,'true',undefined]){
  assert.equal(io.taskChanges({canImport},d,()=>true,()=>{}).removeTask,undefined);
 }
 const id='z_n11_b_'+io.uid7(),task=await api.save({id,kind:'teamTask',work:'طلب تجريبي'},[]);
 const other={id:'z_n11_b_'+io.uid7(),kind:'count',rev:1};
 d.stock11.records.set(other.id,other);
 await assert.rejects(api.removeTask({...other,kind:'teamTask'}),/conflict/);
 await assert.rejects(api.removeTask({id:'note-'+io.uid7(),state:'note'}),/conflict/);
 await assert.rejects(api.save({...task,kind:'deletedTask'},[]),/conflict/);
 grant.canImport=false;
 await assert.rejects(api.removeTask(task),/lock/);
 grant.canImport=true;
 navigator.onLine=false;
 await assert.rejects(api.removeTask(task),/offline/);
 navigator.onLine=true;
 lock();
 await assert.rejects(api.removeTask(task),/lock/);
 assert.equal(rows.size,1);
 assert.equal(rows.get('decisions/'+id).rev,1);
 assert.equal(api.records()[0],task);
});

test('a deleted assignment leaves its source and attachments intact and can be assigned again',async()=>{
 const {io,d,rows}=fixture();
 let refreshes=0;
 const api=io.taskChanges({canImport:true,name:'مدير'},d,()=>d.alive,()=>refreshes++);
 const id='z_n11_b_'+io.uid7(),note=io.uid7();
 const media=await io.fileBlock7(await d.key,io.uid7(),new Blob(['photo']),0);
 await d.storage.feedback.post(note,new Uint8Array([1,2,3]),'user','كاتب',[media]);
 const source=rows.get('feedback/'+note),block=rows.get('blocks/'+media.id);
 const task=await api.save({id,note,kind:'developmentTask',work:'متابعة',messages:[{text:'تعليق'}]},[]);
 assert.equal(api.removedRev(id),0);
 await api.removeTask(task);
 assert.equal(api.records().length,0);
 assert.equal(api.removedRev(id),2);
 const deleted=await io.read11(d,{id,...rows.get('decisions/'+id)});
 assert.equal(deleted.kind,'deletedTask');
 assert.equal(deleted.note,note);
 assert.equal(deleted.work,undefined);
 assert.equal(deleted.messages,undefined);
 assert.equal(rows.get('feedback/'+note),source);
 assert.equal(rows.get('blocks/'+media.id),block);
 assert.equal(refreshes,2);
 await assert.rejects(api.removeTask(task),/conflict/);
 await assert.rejects(api.save(task,[]),/conflict/);
 await assert.rejects(api.save({...task,note:io.uid7(),rev:2},[]),/conflict/);
 const reassigned=await api.save({id,note,kind:'developmentTask',work:'إسناد جديد',rev:api.removedRev(id)},[]);
 assert.equal(reassigned.rev,3);
 assert.equal(api.removedRev(id),0);
 assert.equal(api.records()[0],reassigned);
 assert.equal(refreshes,3);
});

test('deletion checks the confirmed revision on the server and blocks stale writes afterwards',async()=>{
 const {io,d,rows}=fixture();
 const api=io.taskChanges({canImport:true,name:'مدير'},d,()=>d.alive,()=>{});
 const id='z_n11_b_'+io.uid7(),task=await api.save({id,kind:'teamTask',work:'طلب'},[]);
 const changed=await io.write11(d,{...task,work:'تحديث'},task.rev,[]);
 await assert.rejects(api.removeTask(task),/conflict/);
 assert.equal(rows.get('decisions/'+id).rev,2);
 d.stock11.records.set(id,changed);
 await assert.rejects(api.removeTask(task),/conflict/);
 await api.removeTask(changed);
 await assert.rejects(io.write11(d,changed,changed.rev,[]),/conflict/);
 await assert.rejects(api.save({...changed,rev:3},[]),/conflict/);
 assert.equal(api.removedRev(id),3);
 assert.equal(api.records().length,0);
});

test('task entry points stay inside the existing desk and media playback is local',()=>{
 assert.match(app,/const notes=desk\?developmentNotes\(grant,desk,alive\):null/);
 assert.match(app,/if\(!grant.canImport\)return;\s*const key=grant.workspaceKey/);
 for(const page of ['index.html','market/index.html']){
  const html=read(page);
  assert.match(html,/media-src blob:;/);
  assert.ok(html.indexOf('task-chat.js?')<html.indexOf('app.js?'));
 }
 for(const file of ['task-voice.js','task-writer.js','task-chat.js']){
  assert.doesNotMatch(read(file),/localStorage|sessionStorage|\bfetch\(|XMLHttpRequest|sendBeacon|indexedDB/);
 }
});
