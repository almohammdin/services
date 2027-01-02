// node --test alnaseem/tests/nav.test.mjs
import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as mod from '../farm-plan.js';

const atlas=runInNewContext(readFileSync(new URL('../farm-atlas.js',import.meta.url),'utf8')+';window.NurseryAtlas',{window:{}});

const src=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const section=(start,end)=>src.slice(src.indexOf(start),src.indexOf(end,src.indexOf(start)));
const snippet=section('const tabs=','const sectionNames=')+section('function navMarkup(','// The header persists');
const ids=html=>Array.from(html.matchAll(/data-tab="(\d+)"/g),m=>Number(m[1]));

test('each role keeps its own pages, with the secondary tools collapsed at both widths',()=>{
 for(const desk of [true,false])for(const narrow of [true,false]){
  const render=runInNewContext(snippet+';navMarkup',{desk,ic:()=>''});
  const main=desk?(narrow?[4,14,6,12]:[4,14,6,12,0]):(narrow?[4,6,1,0]:[4,1,6,0,7]);
  const more=desk?[...(narrow?[0]:[]),15,7,9,2,3,8,13]:[...(narrow?[7]:[]),2,3,8];
  assert.equal(main.length,narrow?4:5);
  if(desk)assert.equal(main[1],14,'map is next to the overview at both widths');
  assert.deepEqual([...main,...more,5].sort((a,b)=>a-b),desk?[0,2,3,4,5,6,7,8,9,12,13,14,15]:[0,1,2,3,4,5,6,7,8]);
  for(const idx of [...main,...more,5,...(desk?[1,11]:[])]){
   const html=render(idx,narrow),[visible,collapsed]=html.split('<div id="moreSections"');
   assert.deepEqual(ids(visible),main);
   if(desk&&idx===14)assert.match(visible,/data-tab="14"[^>]*aria-current="page"/);
   if(desk&&idx===11)assert.match(html,/data-tab="6"[^>]*aria-current="page"/);
   if(desk&&idx===1)assert.match(html,/data-tab="0"[^>]*aria-current="page"/);
   assert.deepEqual(ids(collapsed),more);
   assert.match(html,/aria-label="فريق العمل"/);
   assert.match(collapsed,/data-tab="3"[^>]*aria-label="التخطيط"/);
   assert.doesNotMatch(collapsed,/data-tab="5"/);
   if(idx===5)assert.match(collapsed,/data-tab="3"[^>]*aria-current="page"/);
   assert.match(visible,/aria-expanded="false" aria-controls="moreSections"/);
   assert.match(collapsed,/^[^>]* hidden>/);
   assert.equal(visible.includes('s6-more-nav selected'),more.includes(idx===5?3:desk&&idx===1?0:idx));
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
 for(const [key,id] of Object.entries({finance:0,inventory:6,forms:11,map:14,workshop:8,swot:3,planning:3,priorities:5,unknown:4,constructor:4})){
  assert.equal(runInNewContext(source+';routeTab()',{URLSearchParams,location:{search:'?section='+key}}),id);
 }
});
test('all dashboard entry points load shared assets before the dashboard',()=>{
 for(const [name,base] of [['index.html',''],['market/index.html','../']]){
  const html=readFileSync(new URL('../'+name,import.meta.url),'utf8');
  for(const asset of ['workspace.js','workspace.css','tables-ui.js','tables-ui.css','overview.css','farm-atlas.css','farm-atlas.js','experience.js','canopy.css','journey.css','entrance.css']){
   assert.ok(html.indexOf('"'+base+asset+'?')>0);
   assert.ok(html.indexOf('"'+base+asset+'?')<html.indexOf('"'+base+'app.js?'));
  }
 }
});
test('financial tabs share a period and operational sites keep the map permission',()=>{
 for(const desk of [true,false]){
  const render=runInNewContext(section('function locationViews(','function locationChoices(')+';locationViews',{desk,state:{scope:'2'},ic:()=>''});
  for(const id of [0,1]){
   const html=render(id);
   assert.deepEqual(ids(html),[0,1]);
   assert.ok(html.includes('data-tab="'+id+'" aria-pressed="true" disabled'));
   assert.equal(html.includes('nsBackToSite'),desk);
  }
  assert.equal(render(14).includes('nsSitePick'),desk);
  assert.equal(render(6),'');
 }
});
test('main farm aliases, other locations and unlinked stock stay distinct',()=>{
 const choices=runInNewContext(section('function locationChoices(','function openStockSite(')+';locationChoices',{atlas});
 const rows=choices('Main farm',[{name:'Main'},{name:'Shop'}],['Shop','Other'],(a,b)=>a.split(' ')[0]===b.split(' ')[0]);
 assert.deepEqual(Array.from(rows,r=>[r.name,r.unit]),[['Main farm',0],['Shop',1],['Other',-1]]);
});
test('operational plant rollup separates units and excludes trial and review quantities',()=>{
 const summarize=runInNewContext(section('function sitePlantSummary(','function renderSitePlants(')+';sitePlantSummary',{U:{area:r=>!!r.area,round:v=>v},label11:r=>r.pot});
 const plant=(qty,more={})=>({qty,item:{name:'Tree',pot:'M25'},confirmed:true,...more});
 const v=summarize([plant(4,{plot:'1'}),plant(2,{held:1,plot:'2'}),plant(3.5,{item:{name:'Grass',area:true}}),plant(10,{trial:true}),plant(20,{confirmed:false})]);
 assert.equal(v.plants,6);assert.equal(v.metres,3.5);assert.equal(v.names,2);assert.equal(v.review,1);assert.equal(v.beds,2);
 assert.equal(v.list[0].held,1);assert.equal(summarize(null).plants,0);
});
test('the upcoming illustration has no selectable plots or inventory actions',()=>{
 const html=runInNewContext(section('function upcomingSiteMap(','function showUnmappedLocation(')+';upcomingSiteMap()',{ic:()=>''});
 assert.match(html,/قريبا/);assert.match(html,/رسم رمزي/);
 assert.doesNotMatch(html,/<button|data-(do|plot|bed)|tabindex|href=/);
});
test('a site map replaces only its own illustration and never depends on list order',()=>{
 const resolve=runInNewContext(section('function activeSiteMap(','function siteMapSlot(')+';activeSiteMap');
 const first={siteMap:{version:1,site:'North'},created:'2026-12-01',id:'a',cat:'خرائط',name:'old.jpg'};
 const next={...first,id:'b',name:'new.webp',created:'2026-12-02'};
 const south={...first,id:'c',name:'south.png',siteMap:{version:1,site:'South'}};
 const files=[next,south,first];
 assert.equal(resolve('North',[],[]),undefined);
 assert.equal(resolve('North',[first],[]),first);
 assert.equal(resolve('North',files,[]),next);
 assert.equal(resolve('South',files,[]),south);
 assert.equal(resolve('East',files,[]),undefined);
 assert.equal(resolve('North',files,[{fileKey:'upload:b',archived:true}]),first);
 assert.equal(resolve('North',[{...first,name:'page.html'},south],[]),undefined);
 assert.equal(resolve('North',files,[{fileKey:'upload:b',cat:'جرد'},{fileKey:'upload:a',archived:true}]),undefined);
});

test('the old forms link and the new sheet open the same inventory editor',()=>{
 const code=section('const sectionNames=','const marketRoute=');
 for(const [search,id] of [['?section=forms',11],['?section=inventory&view=sheet',11],['?section=inventory',6],['?section=map&view=sheet',14]]){
  assert.equal(runInNewContext(code+';routeTab()',{URLSearchParams,location:{search}}),id);
 }
 const rootURL=new URL('https://example.invalid/alnaseem/'),location=new URL('?section=forms',rootURL);
 const state={tab:11};
 const save=(s,title,url)=>{location.href=url.href};
 const navigate=runInNewContext(code+';let visit=0,seq=0;'+section('function switchPage(','if(\'scrollRestoration\'')+';switchPage',
  {rootURL,location,state,desk:null,URL,URLSearchParams,history:{pushState:save,replaceState:save},rememberView(){},render(){},isOpen:true});
 navigate(6);assert.equal(location.search,'?section=inventory');
 navigate(11);assert.equal(location.search,'?section=inventory&view=sheet');
 navigate(6);assert.equal(location.search,'?section=inventory');
});

test('inventory has three primary actions and mapped counts keep site and bed together',()=>{
 const source=section('const daftraPanel11=','function bindDaftra11(')+section('const farmRoot11=','const farmState11=')+section('function countActions11(','function countError11(');
 const {farmRoot11,countActions11,validCountScope11,countDraft11}=runInNewContext(source+';({farmRoot11,countActions11,validCountScope11,countDraft11})',{URL,deskRoot:'https://example.test/',esc7:String,ic:()=>'',networkBar11:()=>'',visible11:(_,v)=>v});
 assert.deepEqual(Array.from(farmRoot11().matchAll(/data-daftra="(\w+)"/g),m=>m[1]),['help','export','import']);
 assert.deepEqual(Array.from((countActions11()+farmRoot11()).matchAll(/data-count-action="(\w+)"/g),m=>m[1]),['new','waiting','history']);
 const north=mod.initial();
 north.profile.site='North';north.zones=north.zones.slice(0,2);
 const farms=runInNewContext(section('const plan=site=>{\n  const source=atlas.sites.get','return {plan,get mapSite()')+';({match})',{
  atlas,mod,farmDoc11:site=>site,d:{stock11:{records:new Map([['North',north]])}}
 });
 assert.equal(validCountScope11(farms,{site:'الريان A',bed:'2'}),true);
 assert.equal(validCountScope11(farms,{site:'الريان A',bed:'999'}),false);
 assert.equal(validCountScope11(farms,{site:'North',bed:'2'}),true);
 for(const scope of [null,{site:'North',bed:''},{site:'Other',bed:'2'},{site:'North',bed:'3'}])assert.equal(validCountScope11(farms,scope),false);
 const form={site:'North',bed:'1',rows:[{qty:'0'}]};
 assert.equal(countDraft11({stock11:{draft:{form}}}),form);
 assert.equal(countDraft11({form9:{s:form,initialSheet:JSON.stringify(form)}}),null);
 assert.equal(countDraft11({form9:{s:form,approved:'v1',snapshot:()=> 'v2'}}),form);
 assert.equal(countDraft11({form9:{s:form,approved:'v1',snapshot:()=> 'v1'}}),null);
});

test('a monthly view shares chart selection, preserves a missing expense and restores the period',()=>{
 const root={querySelector(){},querySelectorAll(){return []}};
 const {periodView}=runInNewContext(
  section('function bindFinanceStory(v)', ' const phrase=value=>')+
  ' function display(i){index=Math.max(0,Math.min(n-1,i))} } bindFinanceStory(v); root',
  {
   document:{getElementById:()=>root}, root, data:{units:[]},
   summaryMetrics:(view,selected)=>[view.c.s,view.c.e,view.c.f,selected],
   v:{y:2026,a:0,c:{s:120,e:60,f:60},ms:[
    {label:'يناير',c:{s:100,e:null,f:100},p:{s:80,e:30,f:50}},
    {label:'فبراير',c:{s:20,e:0,f:20},p:{s:15,e:10,f:5}}
   ]}
  });
 assert.equal(periodView.count,2);
 assert.deepEqual(periodView.read(true).metrics,[20,0,20,1]);
 periodView.select(0);
 assert.equal(periodView.read(true).partial,true);
 assert.deepEqual(periodView.read(true).metrics,[100,null,null,0]);
 assert.deepEqual(periodView.read(false).metrics,[120,60,60,null]);
 assert.equal(periodView.index,0);
});

test('planning tabs expose both established views and use one active stop',()=>{
 const nav=runInNewContext(section('function planningTabs(','function bindPlanning(')+';planningTabs');
 for(const id of [3,5]){
  const html=nav(id);
  assert.match(html,/role="tablist" aria-label="التخطيط"/);
  assert.equal((html.match(/role="tab"/g)||[]).length,2);
  assert.equal((html.match(/aria-selected="true"/g)||[]).length,1);
  assert.match(html,new RegExp('data-plan="'+id+'"[^>]*aria-selected="true" tabindex="0"'));
 }
});
test('the map picker opens each branch directly and allows cancelling a change while drawing',()=>{
 const select={replaceChildren(...items){this.items=items;this.value=items.find(o=>o.selected).value}};
 const report={},heading={},info={},d={stock11:{},selectedSite:'Farm'},changes=[];
 let drawing=false;
 const data={units:['Farm','A','B','C','D','Shop A','Shop B'].map(name=>({name}))};
 const scope=runInNewContext(section('function bindLocationScope(','function upcomingSiteMap(')+';bindLocationScope',{
  $:s=>s==='#nsSitePick'?select:s==='#nsSiteReport'?report:s==='#nsSiteName'?heading:info,sites11:()=>[],data,atlas,URL,
  site:i=>data.units[i].name,location:{href:'https://example.test/?section=map'},pinSuggestion:'',
  Option:function(text,value,_,selected){Object.assign(this,{text,value,selected})},confirm:()=>false,
  locationChoices:()=>data.units.map(({name},unit)=>({name,unit})),openStockSite:name=>changes.push(name)
 });
 scope({d,active:()=>true,container:{querySelector:()=>drawing}},{mapSite:'Farm'},(a,b)=>a===b);
 assert.deepEqual(select.items.map(o=>o.text),data.units.map(u=>u.name));
 assert.equal(heading.textContent,'Farm');assert.equal(heading.className,'');
 select.value='6';select.onchange();assert.deepEqual(changes,['Shop B']);
 drawing=true;select.value='5';select.onchange();
 assert.equal(select.value,'0');assert.equal(changes.length,1);
 assert.equal(heading.textContent,'Farm');
 d.selectedSite='Shop B';
 scope({d,active:()=>true,container:{querySelector:()=>drawing}},{mapSite:'Farm'},(a,b)=>a===b);
 assert.equal(heading.textContent,select.items[6].text);
 assert.equal(heading.className,'ns-branch-name');
 select.value='0';select.onchange();
 assert.equal(select.value,'6');assert.equal(heading.textContent,'Shop B');
});
test('Heij retains its recorded sales while operating sites rank separately',()=>{
 const data={units:[{name:'مزرعة الهيج'},{name:'مزرعة النورية'},{name:'المزرعة أ'}]};
 const render=runInNewContext(section('function ranking(','function seasonSource(')+';ranking',{
  data,atlas,site:i=>atlas.title(data.units[i].name),state:{rank:'s'},money:String,amount:String,num:String,segments:()=>''
 });
 const html=render({rows:[900,350,500].map((s,i)=>({i,c:{s}}))});
 assert.equal((html.match(/class="f3-rankrow/g)||[]).length,2);
 assert.match(html,/data-unit="2"[^>]*>[\s\S]*?class="f3-no">1</);
 assert.match(html,/class="ns-building-row"[^>]*>.*تحت الإنشاء.*900/);
 assert.doesNotMatch(html,/class="f3-no">3</);
});

test('map scroll offsets follow the sticky header, focus exit, and line wrapping until the view closes',()=>{
 const sizes=new Map(),nodes={'#app>header':{offsetHeight:93},'#wsExit':{offsetHeight:0},'.ns-map-context':{isConnected:true,offsetHeight:62}};
 const style={setProperty:(key,v)=>sizes.set(key,v),removeProperty:key=>sizes.delete(key)};
 let resize,stopped=false,cleaned=false;
 const track=runInNewContext(section('function trackMapHeading(','async function farmMap(')+';trackMapHeading',{
  $:sel=>nodes[sel],document:{documentElement:{style}},
  ResizeObserver:class {constructor(fn){resize=fn}observe(node){assert.ok(node)}disconnect(){stopped=true}}
 });
 const token={cleanup(){cleaned=true}};
 track(token);
 assert.equal(sizes.get('--ns-map-top'),'93px');
 assert.equal(sizes.get('--ns-map-offset'),'161px');
 nodes['#app>header'].offsetHeight=35;nodes['#wsExit'].offsetHeight=40;nodes['.ns-map-context'].offsetHeight=90;
 resize();
 assert.equal(sizes.get('--ns-map-top'),'44px');
 assert.equal(sizes.get('--ns-map-offset'),'140px');
 token.cleanup();assert.ok(stopped&&cleaned);assert.equal(sizes.size,0);
});
