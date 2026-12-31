import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {webcrypto as crypto} from 'node:crypto';
import * as U from '../count/units.js';

const read=name=>readFileSync(new URL('../'+name,import.meta.url),'utf8');
const app=read('app.js');
function section(start,end,source=app){
 const a=source.indexOf(start),b=source.indexOf(end,a+1);
 assert.ok(a>=0&&b>a,'Missing source section: '+start);
 return source.slice(a,b);
}

// The app uses only the Firebase uid and this browser's opt-in marker for idle policy.
function browser(){
 const items=new Map(),events={},persistence=[];
 let uid='alice',lost=false;
 const window={addEventListener:(name,fn)=>{events[name]=fn}};
 const document={
  createElement:()=>({querySelector:()=>({checked:false})}),
  querySelector:()=>({after(){}}),addEventListener(){}
 };
 const localStorage={getItem:k=>items.get(k)??null,setItem:(k,v)=>items.set(k,v),removeItem:k=>items.delete(k)};
 runInNewContext(read('device.js'),{window,document,localStorage,crypto,navigator:{},matchMedia:()=>({matches:true})});
 const client=()=>({uid:()=>uid,persist:async enabled=>{persistence.push(enabled)}});
 const launch=()=>window.NaseemDevice({client,onLost:()=>{lost=true}});
 return {launch,items,events,persistence,change:id=>{uid=id},lost:()=>lost};
}
const grant={uid:'alice',canImport:true,workspaceId:'farm',key:'private',noteSecret:'private'};
const idleSource=section('const activityKey=','const idleMessage=')+section('function expired(','function agreementGate13(');

test('shared sessions expire after 30 minutes, personal sessions survive a restart only for the matching user',async()=>{
 const b=browser(),device=b.launch(),now=1800000000000;
 const idle=device=>runInNewContext(idleSource+';expired',{device,Date:{now:()=>now}});
 await device.accept(grant,false);
 assert.equal(idle(device)(now-30*60000+1),false);
 assert.equal(idle(device)(now-30*60000),true);
 assert.equal(idle(device)(0),true);
 assert.equal(b.items.size,0);
 assert.equal(await device.accept(grant,true),true);
 const restored=b.launch();
 assert.equal(idle(restored)(now-7*86400000),false);
 assert.equal(idle(restored)(0),false);
 assert.doesNotMatch([...b.items.values()].join(''),/private|noteSecret/);
 b.change('bob');
 assert.equal(idle(restored)(0),true);
 b.change('alice');
 device.forget();
 b.events.storage({key:null});
 assert.equal(b.lost(),true);
 assert.equal(restored.trusted(),false);
 assert.equal(b.launch().owner(),'');
});

test('a downgraded role or changed workspace removes trust for the previous copy',async()=>{
 for(const change of [{canImport:false},{workspaceId:'other'}]){
  const b=browser(),device=b.launch();
  await device.accept(grant,true);
  await device.accept({...grant,...change},false);
  assert.deepEqual(b.persistence,[true,false]);
  assert.equal(device.trusted(),false);
  assert.equal(b.items.size,0);
 }
});

const copySource=section('const label11=','const day11=')+section('const busyStock11=','function savedEntries11(')+
 section('function saveDeviceCopy(','function notify11(');
const at='2026-10-02T09:30:00.000Z';
function fieldCopy(){
 const copies=[],calls=[];
 const bed={number:1,id:'main-1',name:'North',points:[[0,0],[2,2],[0,2]],notes:'private'};
 const plan={profile:{site:'Farm'},zones:[bed,{...bed,demo:true},{...bed,readOnly:true},{...bed,id:'draft'}]};
 const row={site:'Farm',section:'North',plot:'1',item:{name:'Palm',pot:'M12',cost:99},qty:35,held:2,confirmed:true,client:'private'};
 const field14={current(...args){
  calls.push(args);
  return [row,{...row,trial:true},{...row,confirmed:false},{...row,ambiguous:true},{...row,qty:NaN},{...row,item:{}}];
 }};
 const stock11={loaded:true,lastSync:at,pending:new Map(),field14};
 const ctx={
  U,isOpen:true,desk:{alive:true,stock11},navigator:{onLine:true},plan11:()=>plan,today11:()=>at.slice(0,10),
  device:{trusted:()=>true,save:value=>copies.push(structuredClone(value))},
  data:{units:[{name:'Farm',manager:'private'}],sales:[{}],people:{},documents:[{}]}
 };
 const save=runInNewContext(copySource+';saveDeviceCopy',ctx);
 return {save,copies,calls,ctx,stock11};
}

test('offline inventory contains only confirmed actual balances and editable bed geometry',()=>{
 const {save,copies,calls,ctx}=fieldCopy();
 save(ctx.desk);
 assert.deepEqual(calls,[['','2026-10-02',false,false]]);
 assert.deepEqual(copies,[{
  at,sites:['Farm'],mainSite:'Farm',inventory:true,review:4,
  beds:[{number:1,name:'North',points:[[0,0],[2,2],[0,2]]}],
  rows:[{name:'Palm',site:'Farm',bed:'North / 1',spec:'M12',qty:35,held:2,area:false}]
 }]);
});

test('viewers receive sites only and cannot reuse an old administrator desk',()=>{
 const {save,copies,calls,ctx}=fieldCopy();
 const previous=ctx.desk;
 ctx.desk=null;
 save(previous);
 save(null);
 assert.equal(copies.length,1);
 assert.ok(Number.isFinite(Date.parse(copies[0].at)));
 assert.deepEqual(copies[0],{at:copies[0].at,sites:['Farm'],inventory:false});
 assert.deepEqual(calls,[]);
});

test('untrusted, incomplete or pending stock cannot replace the last synchronized copy',()=>{
 const {save,copies,ctx,stock11}=fieldCopy();
 for(const flag of ['reading','netError','failed14','failedLocal','badLocal']){
  stock11[flag]=true;save(ctx.desk);stock11[flag]=false;
 }
 for(const kind of ['count','move']){
  stock11.pending.set('local',{kind});save(ctx.desk);stock11.pending.clear();
 }
 stock11.loaded=false;save(ctx.desk);stock11.loaded=true;
 ctx.navigator.onLine=false;save(ctx.desk);ctx.navigator.onLine=true;
 ctx.device.savedAt=at;save(ctx.desk);ctx.device.savedAt='';
 ctx.device.trusted=()=>false;save(ctx.desk);
 assert.deepEqual(copies,[]);
});

test('restoring a remembered Firebase user refreshes identity and checks membership on each verification',async()=>{
 const makeSession=runInNewContext(section('function Dt(){','async function ng(',read('access.js'))+';mu',{atob});
 const uid='alice',email='alice@example.test',refreshes=[];
 const user={uid,email,emailVerified:true,async getIdTokenResult(refresh){
  refreshes.push(refresh);
  return {signInProvider:'google.com',claims:{email_verified:true,email,sub:uid}};
 }};
 const key=Buffer.alloc(32,1).toString('base64');
 const member={uid,active:true,canImport:true,key,noteSecret:key};
 const session=makeSession({currentUser:()=>user,read:async id=>({id,exists:()=>true,data:()=>member})});
 await session.resume();
 assert.equal(session.deskId(uid),uid);
 member.canImport=false;
 await assert.rejects(session.check(uid),{code:'permission-denied'});
 member.active=false;
 await assert.rejects(session.resume(),{code:'permission-denied'});
 assert.throws(()=>session.deskId(uid),{code:'permission-denied'});
 assert.deepEqual(refreshes,[true,true,true]);
});
