// node --test alnaseem/tests/nav.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const src=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const section=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
const snippet=section('const tabs=','const sectionNames=')+section('function navMarkup(','// The header persists');
const ids=html=>Array.from(html.matchAll(/data-tab="(\d+)"/g),m=>Number(m[1]));

test('each role keeps its own pages, with the secondary tools collapsed at both widths',()=>{
 for(const desk of [true,false])for(const narrow of [true,false]){
  const render=runInNewContext(snippet+';navMarkup',{desk,ic:()=>''});
  const main=desk?(narrow?[4,6,12,0]:[4,1,6,12,0]):(narrow?[4,6,1,0]:[4,1,6,0,7]);
  const more=desk?[...(narrow?[1]:[]),14,11,7,9,2,5,3,8,13]:[...(narrow?[7]:[]),2,5,3,8];
  assert.equal(main.length,narrow?4:5);
  assert.deepEqual([...main,...more].sort((a,b)=>a-b),desk?[0,1,2,3,4,5,6,7,8,9,11,12,13,14]:[0,1,2,3,4,5,6,7,8]);
  for(const idx of [...main,...more]){
   const html=render(idx,narrow),[visible,collapsed]=html.split('<div id="moreSections"');
   assert.deepEqual(ids(visible),main);
   assert.deepEqual(ids(collapsed),more);
   assert.match(visible,/aria-expanded="false" aria-controls="moreSections"/);
   assert.match(collapsed,/^[^>]* hidden>/);
   assert.equal(visible.includes('s6-more-nav selected'),more.includes(idx));
   assert.equal(html.match(/aria-current="page"/g)?.length,1);
  }
 }
});

test('opening More, moving through it and closing it return keyboard focus correctly',()=>{
 let focus,expanded;
 const control=()=>({focus(){focus=this}});
 const btn={...control(),setAttribute(k,v){if(k==='aria-expanded')expanded=v}};
 const actions=[control(),control(),control()];
 const panel={hidden:true,querySelectorAll:()=>actions,contains:t=>actions.includes(t)};
 const nav={querySelector:s=>s==='#moreSections'?panel:btn};
 runInNewContext(snippet+';bindNav()',{ $:()=>nav });
 const key=k=>nav.onkeydown({target:focus,key:k,preventDefault(){}});
 btn.onclick({detail:0});
 assert.equal(expanded,'true');assert.equal(panel.hidden,false);
 assert.equal(focus,actions[0]);
 key('ArrowUp');assert.equal(focus,actions[2]);
 key('ArrowDown');assert.equal(focus,actions[0]);
 key('Escape');assert.equal(focus,btn);assert.equal(expanded,'false');
 key('ArrowDown');assert.equal(focus,actions[0]);
 nav.onfocusout({relatedTarget:control()});assert.equal(panel.hidden,true);
});

test('the guide distinguishes deployed tools, design references and testing references',()=>{
 const html=runInNewContext(section('function guideReferences(','function usageGuide(')+';guideReferences()');
 assert.match(html,/<details class="tour-research">/);
 assert.equal(html.match(/<h3>/g)?.length,3);
 assert.equal(html.match(/<a href="https:\/\/github.com\/[^"]+" target="_blank" rel="noopener noreferrer">/g)?.length,10);
});

test('direct routes keep finance (index 0), aliases and unknown sections distinct',()=>{
 const source=section('const sectionNames=','const marketRoute=');
 for(const [key,id] of Object.entries({finance:0,inventory:6,forms:11,map:14,workshop:8,swot:3,priorities:5,unknown:4,constructor:4})){
  assert.equal(runInNewContext(source+';routeTab()',{URLSearchParams,location:{search:'?section='+key}}),id);
 }
});
test('all dashboard entry points load shared assets before the dashboard',()=>{
 for(const [name,base] of [['index.html',''],['market/index.html','../']]){
  const html=readFileSync(new URL('../'+name,import.meta.url),'utf8');
  for(const asset of ['workspace.js','workspace.css','tables-ui.js','tables-ui.css','overview.css']){
   assert.ok(html.indexOf('"'+base+asset+'?')>0);
   assert.ok(html.indexOf('"'+base+asset+'?')<html.indexOf('"'+base+'app.js?'));
  }
 }
});
