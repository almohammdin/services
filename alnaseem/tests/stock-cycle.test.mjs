import test from 'node:test';
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {cycleId,cycleIO,visible} from '../stock-cycle.js';

const site='المزرعة الرئيسية',trial='نموذج تجريبي جرد',today='2026-12-29';
const make=(kind,id,extra={})=>({kind,id,rev:1,site,...extra});
const seed=()=>[
 make('count','live',{rows:[{name:'سدر',qty:7}]}),
 make('move','sale',{type:'sale',qty:3}),
 make('count','demo',{site:site+' / '+trial,rows:[{name:'سدر',qty:30}]}),
 make('move','shipment',{type:'transfer',toSite:site+' / '+trial,qty:4}),
 make('count','mixed',{rows:[{name:'ورد',qty:6},{name:'سدر',qty:5,plot:trial}]}),
 make('paper','paper'),make('paperEntry','entry',{form:{site,bed:trial}}),
 make('draft','draft',{form:{site,rows:[{qty:2}]}}),make('workbookSite','book'),make('importSheet','import')
];
const excluded=[make('farmPlan','map'),make('photo','photo'),make('unitPrice','price')];
function setup(){
 const current=seed(),all=[...current,...excluded];
 const map=new Map(all.map(r=>[r.id,r])),payloads=new Map(),writes=[];
 const view=()=>current.map(r=>visible(map,map.get(r.id))).filter(Boolean);
 let n=0;
 const options={
  active:()=>true,ready:()=>true,refresh:async()=>{},get:()=>map,session:{},
  today:()=>today,uid:()=>(++n).toString(16).padStart(32,'0'),
  hash:async a=>createHash('sha256').update(JSON.stringify(a)).digest('hex').slice(0,32),
  snapshot:()=>({records:view(),balances:[{qty:4}],today}),changed:()=>{},
  async put(row,rev){
   assert.equal(map.get(row.id)?.rev||0,rev);
   assert.match(row.id,/^z_n11_b_[a-f0-9]{32}$/);
   writes.push(row.kind);
   map.set(row.id,structuredClone({...row,rev:rev+1}));
  },
  async storePayload(data){
   const id=String(++n),text=JSON.stringify(data);
   payloads.set(id,text);
   return {id,parts:1,size:text.length};
  },
  async loadPayload(p){return JSON.parse(payloads.get(p.id))}
 };
 return {options,map,writes,payloads,view,api:cycleIO(options)};
}

test('backup headers are lightweight and reads verify the stored content',async()=>{
 const {api,map,payloads}=setup();
 const header=await api.create({manual:true});
 assert.equal(header.count,seed().length);
 assert.ok(header.manual);
 assert.deepEqual(api.list(),[header]);
 const stored=map.get(header.id);
 assert.ok(!stored.records&&!stored.balances);
 const snapshot=await api.read(header.id);
 assert.deepEqual(snapshot.records,seed());
 snapshot.records[0].rows[0].qty=200;
 assert.equal((await api.read(header.id)).records[0].rows[0].qty,7);
 payloads.set(stored.payload.id,JSON.stringify(snapshot));
 await assert.rejects(api.restore(header.id),/النسخة/);
 assert.ok(!map.has(cycleId));
});

test('trial reset preserves real rows, unrelated data, and a restorable automatic snapshot',async()=>{
 const {api,map,view,writes}=setup();
 await api.reset('trial');
 assert.deepEqual(writes,['stockBackup','stockCycle']);
 assert.deepEqual(view().map(r=>r.id),['live','sale','mixed','paper','draft','book','import']);
 assert.deepEqual(view().find(r=>r.id==='mixed').rows,[{name:'ورد',qty:6}]);
 assert.equal(map.get('mixed').rows.length,2);
 const [auto]=api.list();
 assert.equal(auto.manual,false);
 await api.restore(auto.id);
 assert.deepEqual(view(),seed());
 assert.deepEqual(writes,['stockBackup','stockCycle','stockBackup','stockCycle']);
 assert.equal(map.get(cycleId).rev,2);
 for(const row of excluded)assert.equal(visible(map,row),row);
});

test('reset and restore switch one pointer, retaining newer revisions for later recovery',async()=>{
 const {api,map,view}=setup();
 await api.reset('all');
 const original=map.get(cycleId).previous;
 assert.deepEqual(view(),[]);
 for(const row of seed())assert.deepEqual(map.get(row.id),row);
 const newer={...map.get('live'),rev:2,rows:[{name:'سدر',qty:19}]};
 map.set(newer.id,newer);
 assert.deepEqual(view(),[newer]);
 await api.restore(original);
 const second=map.get(cycleId).previous;
 const expected=seed();expected[0].rev=2;
 assert.deepEqual(view(),expected);
 assert.deepEqual(map.get('live'),newer);
 await api.restore(second);
 assert.deepEqual(view(),[newer]);
 await api.restore(original);
 const edited={...newer,rev:3,rows:[{name:'سدر',qty:8}]};
 map.set(edited.id,edited);
 assert.equal(visible(map,edited),edited);
});

test('invalid payload, pending edits, stale captures and conflicts never switch the view',async()=>{
 for(const mode of ['offline','partial','broken','changed','race','invalid']){
  const {options,map,writes}=setup();
  if(mode==='offline')options.ready=()=>false;
  if(mode==='partial')options.snapshot=()=>({records:[],balances:[],today});
  if(mode==='broken')options.loadPayload=async()=>({records:[],balances:[],today});
  if(mode==='changed')options.refresh=async()=>{
   if(writes.length)map.set('live',{...map.get('live'),rev:2});
  };
  if(mode==='race'){
   const save=options.put;
   options.put=(r,base)=>{if(r.id===cycleId)throw Error('conflict');return save(r,base)};
  }
  await assert.rejects(cycleIO(options).reset(mode==='invalid'?'bad':'all'));
  assert.equal(map.has(cycleId),false);
  assert.ok(!writes.includes('stockCycle'));
 }
});

test('only one operation per session can run at once, including from a second panel',async()=>{
 const {options,api}=setup();
 const other=cycleIO(options);
 const first=api.create({manual:true});
 await assert.rejects(other.reset('all'),/قيد التنفيذ/);
 await first;
 await other.reset('all');
 assert.equal(api.list().length,2);
});
