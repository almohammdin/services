// node --test alnaseem/tests/stock-backup.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {autoBackup,csvExport,publicData,manageBackups} from '../stock-backup.js';

const today='2026-12-29',site='المزرعة الرئيسية',trial=site+' / نموذج تجريبي ١';
const item={name:'سدر',pot:'P8',barcode:'000118'},sample={name:'نبات التجربة',pot:'P25'};
const snapshot=()=>({today,records:[
 {kind:'count',date:today,site,rows:[{...item,qty:'0'},{...sample,plot:'نموذج تجريبي ٢',qty:'2'}]},
 {kind:'count',site:trial,rows:[{...sample,qty:9}]},
 {kind:'move',date:today,type:'sale',site,item,qty:3,note:'=1+1'},
 {kind:'move',date:today,type:'transfer',site,toSite:trial,item:sample,qty:6}
],balances:[
 {site,item,qty:12,available:9,held:3},
 {site:trial,item:sample,qty:90,held:0,available:90}
]});
function store(overrides={}){
 const history=[];
 const io={session:{},active:()=>true,ready:()=>true,snapshot,list:()=>history,
  create:async({manual})=>{const h={id:String(history.length),today,manual,updated:today+'T11:00:00Z'};history.push(h);return h},
  ...overrides};
 return {io,history};
}
const decode=file=>new TextDecoder().decode(file.bytes);

test('automatic backup skips unsynced, closed and empty sessions',async()=>{
 for(const override of [{ready:()=>false},{active:()=>false},{snapshot:()=>({today,records:[],balances:[]})}]){
  const {io,history}=store(override);
  assert.equal(await autoBackup(io),null);assert.equal(history.length,0);
 }
});

test('one write per workspace per Riyadh day across parallel calls and repeated mounts',async()=>{
 const {io,history}=store();
 const [first]=await Promise.all([autoBackup(io),autoBackup({...io}),autoBackup(io)]);
 assert.equal(first.manual,false);assert.equal(history.length,1);
 assert.equal(await autoBackup(io),null);
 assert.equal(await autoBackup({...io,session:{}}),null);
 const later={...io,snapshot:()=>({...snapshot(),today:'2026-12-30'})};
 await autoBackup(later);assert.equal(history.length,2);
 const next=store();await autoBackup(next.io);assert.equal(next.history.length,1);
});

test('midnight in Riyadh uses the local date, including manual copies',async()=>{
 const {io,history}=store();
 history.push({id:'existing',updated:'2026-12-28T21:00:00.000Z',manual:true});
 assert.equal(await autoBackup(io),null);assert.equal(history.length,1);
 const other=store();
 other.history.push({id:'yesterday',updated:'2026-12-28T20:59:59.999Z'});
 await autoBackup(other.io);assert.equal(other.history.length,2);
});

test('an interrupted session and a failed save do not suppress the retry',async()=>{
 let attempts=0;
 const {io}=store({create:async()=>{if(!attempts++)throw Error('write failed');return {id:'ok'}}});
 await assert.rejects(autoBackup(io),/write failed/);
 assert.equal((await autoBackup(io)).id,'ok');
 assert.equal(attempts,2);
 let ready=true;
 const interrupted=store({ready:()=>ready,list:async()=>{ready=false;return []}});
 assert.equal(await autoBackup(interrupted.io),null);assert.equal(interrupted.history.length,0);
});

test('Arabic CSV separates trial counts, movement endpoints, and balances',()=>{
 for(const type of ['balances','move','count']){
  const actual=csvExport(snapshot(),type),demo=csvExport(snapshot(),type,true);
  assert.equal(actual.count,1);assert.equal(demo.count,type==='count'?2:1);
  assert.deepEqual([...actual.bytes.slice(0,3)],[239,187,191]);
  assert.match(actual.name,/فعلي/);assert.match(demo.name,/تجريبي/);
  assert.match(decode(actual),/000118/);assert.doesNotMatch(decode(actual),/نبات التجربة/);
  assert.match(decode(demo),/نبات التجربة/);
 }
 assert.match(decode(csvExport(snapshot(),'count')),/"0"/);
});

test('CSV protects text formulas and quotes, and distinguishes each partial receipt',()=>{
 const data=snapshot();
 data.records.push({kind:'move',type:'transfer',site,item,qty:10,toSite:'مشتل آخر',
  receipts:[{qty:3,worker:'مسؤول، "أ"'},{qty:2,note:'  @حقل'}]});
 const file=csvExport(data,'move'),body=decode(file);
 assert.equal(file.count,4);assert.match(body,/"'=1\+1"/);assert.match(body,/"'  @حقل"/);
 assert.match(body,/""أ""/);assert.equal(body.match(/"استلام"/g).length,2);
});

test('readable JSON only picks inventory fields even in nested drafts, imports and balances',()=>{
 const data=snapshot(),extra={secret:'SECRET',token:'TOKEN',key:'KEY',link:'LINK',photos:['IMAGE'],scope:{access:'PASS'}};
 Object.assign(data,extra);
 Object.assign(data.records[0].rows[0],extra);
 data.records.push({kind:'paperEntry',...extra,form:{site,...extra,rows:[{...item,...extra}]}},
  {kind:'importSheet',batches:[{sheet:'جدول',...extra,rows:[{...item,...extra,rawQty:'∞'}]}]});
 data.balances[0].base={...extra};
 const result=publicData(data),body=JSON.stringify(result);
 assert.doesNotMatch(body,/SECRET|TOKEN|KEY|LINK|IMAGE|PASS/);
 assert.match(body,/000118/);assert.match(body,/∞/);
 assert.equal(result.records[0].rows[0].qty,'0');
 assert.equal(data.records[0].rows[0].token,'TOKEN');
});

test('management requires the correct typed phrase before each reset or restore',async()=>{
 const calls=[],nodes=new Map(),tick=()=>new Promise(resolve=>setImmediate(resolve));
 const q=k=>{
  if(!nodes.has(k))nodes.set(k,{value:'',classList:{toggle(){}},replaceChildren(){},focus(){}});
  return nodes.get(k);
 };
 const box={open:true,querySelector:q,addEventListener(){},setAttribute(){},classList:{add(){}}};
 const {io,history}=store({modal:()=>box,reset:async scope=>calls.push(scope),restore:async id=>calls.push(id)});
 history.push({today,id:'selected-copy',updated:today+'T02:01:01Z'});
 manageBackups(io);await tick();
 const click=sb=>q('.sb-main').onclick({target:{closest:()=>({dataset:{sb}})}});
 const confirm=async phrase=>{
  const input=q('.sb-confirm input');
  input.value=phrase;input.oninput();
  q('.sb-confirm').onsubmit({preventDefault(){}});
  await tick();
 };
 for(const [action,phrase,target] of [['trial','تصفير التجريبي','trial'],['all','تصفير الكل','all'],['restore-0','استعادة النسخة','selected-copy']]){
  const n=calls.length;
  click(action);await confirm('تصفير');
  assert.equal(calls.length,n);
  await confirm(phrase);assert.equal(calls.length,n+1);
  assert.equal(calls.at(-1),target);
 }
});
