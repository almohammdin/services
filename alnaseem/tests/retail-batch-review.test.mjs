import test from 'node:test';
import assert from 'node:assert/strict';
import {mount} from '../count-manager.js';

// Keep the real controller, number formatting, comparison and confirmation.
// This stub supplies just the controls used in the supervisor dialogs.
function fixture(t,additive=true){
 const restore=globalThis.window;
 globalThis.window={NurseryAtlas:{title:s=>s}};
 const batch=(index,final=false)=>({index,session:'a'.repeat(64),final});
 const link={id:'link',site:'الخيف',active:true,retail:true};
 const request={site:link.site,link:link.id,retail:true,state:'pending',worker:'اختبار',date:'2025-01-01',
  rows:[{productId:'T01',qty:'50',name:'صنف تجريبي',retail:true}]};
 const submissions=[
  {...request,id:'1',at:'2025-01-01T01:00:00Z',batch:batch(1)},
  {...request,id:'2',at:'2025-01-01T02:00:00Z',batch:batch(2)},
  {...request,id:'3',at:'2025-01-01T03:00:00Z',batch:batch(3,true),rows:[],finishedOnly:true,state:'finished'}
 ];
 const nodes=new Map(),dialogs=[];
 const dom={value:'',open:true,close(){},remove(){},addEventListener(){},classList:{toggle(){}},
  querySelectorAll(selector){return selector==='button'?[{},{}]:[]},
  querySelector(selector){
   if(selector==='.cm-proposals'||selector==='.cm-accept-corrections')return null;
   if(!nodes.has(selector))nodes.set(selector,{...dom});
   return nodes.get(selector);
  }};
 const manager=mount({host:dom,active:()=>true,modal:(title,body)=>{dialogs.push({title,body});return dom},
  snapshot:async()=>({links:[link],submissions}),review:async()=>({previous:[100],additive:[additive],remaining:0,confirmToken:'ok'})});
 t.after(()=>{manager();if(restore===undefined)delete globalThis.window;else globalThis.window=restore});
 const q=s=>dom.querySelector(s);
 const open=async view=>{manager.open(view);await manager.reload();return q('.cm-list').innerHTML};
 const show=async request=>{
  q('.cm-list').onclick({target:{closest:()=>({hasAttribute:()=>true,dataset:{request}})}});
  await Promise.resolve();return dialogs.at(-1).body;
 };
 return {q,open,show,dialogs};
}
test('supervisor sees pending deltas and previous + delta without adding quantities from pending requests',async t=>{
 const {q,open,show,dialogs}=fixture(t);
 const list=await open('waiting');
 assert.match(list,/الدفعة 2 · جزئية/);assert.match(list,/أنهى العامل الجرد/);
 assert.doesNotMatch(list,/إشعار إنهاء الجرد/);
 assert.match(await show(1),/اعتماد الدفعة/);
 assert.match(q('.cm-branch-items').innerHTML,/المعتمد .*100.*الدفعة .*\+ 50.*بعد الاعتماد .*150/);
 assert.match(q('.cm-impact').textContent,/دفعات بانتظار المراجعة/);
 assert.doesNotMatch(q('.cm-impact').textContent,/سيستبدل|سيحل العدد|الإرسال الأحدث/);
 assert.equal(q('.cm-approve').disabled,false);
 q('.cm-approve').onclick();
 assert.match(dialogs.at(-1).title,/اعتماد الدفعة 2/);
 assert.match(dialogs.at(-1).body,/50 وحدة في هذه الدفعة/);
});
test('unrelated previous stock is not presented as an addition, and a close-only receipt never offers approval',async t=>{
 const {q,open,show}=fixture(t,false);
 assert.match(await open('history'),/إشعار إنهاء الجرد/);
 const finish=await show(0);
 assert.match(finish,/دون كميات إضافية/);
 assert.doesNotMatch(finish,/cm-approve|cm-reject|cm-return/);
 await show(1);
 assert.match(q('.cm-impact').textContent,/سيحل العدد/);
 assert.doesNotMatch(q('.cm-branch-items').innerHTML,/بعد الاعتماد|150/);
});
