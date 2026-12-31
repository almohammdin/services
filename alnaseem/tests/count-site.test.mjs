import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {countPlaces,mount} from '../count-manager.js';

const atlas=runInNewContext(readFileSync(new URL('../farm-atlas.js',import.meta.url),'utf8')+';window.NurseryAtlas',{window:{}});
const main='المزرعة الرئيسية',other='المزرعة ب';
const links=[other,main].map((site,i)=>({id:String(i),site,active:true,created:'2026-01-0'+(3-i)}));
const submission=(id,index,state,site=links[index].site)=>({
 id:String(id),at:'2026-01-0'+id,link:links[index].id,site,state,worker:'sender'+id,rows:[]
});
const submissions=[submission(1,1,'returned'),submission(2,1,'approved'),submission(3,1,'rejected'),
 submission(4,1,'pending','الرئيسية / 2'),submission(5,1,'pending','الريان المزرعة الرئيسية'),
 submission(6,0,'pending','الريان B')];
function fixture(t,site){
 const old=globalThis.window;
 globalThis.window={NurseryAtlas:atlas};
 const nodes=new Map(),node={open:true,close(){},remove(){},addEventListener(){},classList:{toggle(){}},
  querySelector(selector){
   if(!nodes.has(selector))nodes.set(selector,{...node});
   return nodes.get(selector);
  }};
 const q=sel=>node.querySelector(sel);
 const state={site,calls:0};
 const manager=mount({host:node,active:()=>true,modal:()=>node,
  inventorySite:site===undefined?null:()=>state.site,onPending:n=>state.badge=n,
  snapshot:async()=>{
   state.calls++;
   if(state.failed)throw Error('offline');
   return {links,submissions};
  }});
 t.after(()=>{manager();if(old===undefined)delete globalThis.window;else globalThis.window=old});
 return {manager,q,state};
}

test('pending count follows the inventory location without reloading or counting earlier versions',async t=>{
 const {manager,state}=fixture(t,'');
 await manager.reload();
 assert.equal(state.badge,3);
 const calls=state.calls;
 for(const [site,expected] of [[main,2],[other,1],['مزرعة الهيج',0],['',3]]){
  state.site=site;manager.updateScope();
  assert.equal(state.badge,expected);
 }
 assert.equal(state.calls,calls);
 state.failed=true;await manager.reload();state.site=other;manager.updateScope();
 assert.equal(state.badge,null,'a failed snapshot must not appear as zero requests');
});

test('scoped review and link actions retain full snapshot indices and show all sites only inside the dialog',async t=>{
 const {manager,q,state}=fixture(t,main);
 manager.open('waiting');await manager.reload();
 const html=()=>q('.cm-list').innerHTML;
 assert.deepEqual(Array.from(html().matchAll(/data-request="(\d+)"/g),m=>m[1]),['1','2']);
 assert.doesNotMatch(html(),/sender[1236]/);
 manager.open('links');
 assert.match(html(),/data-link="1"/);assert.doesNotMatch(html(),/data-link="0"/);
 manager.open('history');
 assert.match(html(),/sender1/);assert.doesNotMatch(html(),/sender6/);
 q('.cm-site').onchange({target:{value:'all'}});
 assert.match(html(),/sender6/);assert.equal(state.badge,2);
 manager.open('waiting');
 assert.doesNotMatch(html(),/sender6/);
 state.site='';manager.updateScope();
 assert.match(html(),/sender6/);assert.equal(q('.cm-site').hidden,true);
});

test('the standalone manager still lists every site when no inventory selector is present',async t=>{
 const {manager,q,state}=fixture(t);
 manager.open('links');await manager.reload();
 assert.equal(state.badge,3);
 assert.match(q('.cm-list').innerHTML,/data-link="0"/);
 assert.match(q('.cm-list').innerHTML,/data-link="1"/);
});

test('location buttons keep original site keys, deduplicate atlas titles and separate shops',()=>{
 const farmSites=[main,'المزرعة أ',other,'مزرعة النورية','مزرعة الهيج'];
 const retailSites=['مشتل أول','مشتل ثان'];
 const config=[...farmSites.map(k=>atlas.title(k)),main,retailSites[0],''];
 const result=countPlaces(atlas,config,[...retailSites,retailSites[1],''],main);
 assert.deepEqual(result.farms,farmSites);
 assert.deepEqual(result.shops,retailSites);
 assert.equal(result.farms.length+result.shops.length,7);
});
test('the map shortcut still works without a site directory and never substitutes a shop',()=>{
 assert.deepEqual(countPlaces(atlas,[],[],atlas.title(main)),{farms:[main],shops:[]});
 assert.deepEqual(countPlaces(atlas,[],['فرع أول'],''),{farms:[],shops:['فرع أول']});
});
