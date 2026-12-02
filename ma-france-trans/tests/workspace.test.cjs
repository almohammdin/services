const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const test = require('node:test');
const root = path.join(__dirname,'..');

function boot(initial = {}) {
  const storage = new Map(Object.entries(initial)), elements = new Map();
  const element = () => ({innerHTML:'',textContent:'',value:'',style:{},dataset:{},
    addEventListener(){},removeEventListener(){},focus(){},close(){},setAttribute(){},
    querySelector(){return null;},querySelectorAll(){return []},
    classList:{add(){},remove(){},toggle(){}},insertAdjacentHTML(){},isConnected:false});
  const document = {documentElement:{},activeElement:null,
    querySelector:s=>{if(!elements.has(s))elements.set(s,element());return elements.get(s)},
    getElementById(){return null;},createElement:()=>({...element(),click(){}}),
    addEventListener(){},querySelectorAll:()=>[]};
  const window = {addEventListener(){},removeEventListener(){},scrollTo(){},
    matchMedia:()=>({matches:false,addEventListener(){},removeEventListener(){}})};
  const context = {console,document,window,localStorage:{getItem:k=>storage.get(k)??null,setItem:(k,v)=>storage.set(k,String(v)),removeItem:k=>storage.delete(k)},
    setTimeout(){},clearTimeout(){},setInterval(){},clearInterval(){},URL,URLSearchParams,Blob,Intl,Date,Math,JSON,Number,String,Boolean,Set,Map,
    crypto:require('node:crypto').webcrypto,location:{hash:'#investment',search:'?lang=ar'},history:{replaceState(){}},
    confirm:()=>true,navigator:{},FormData,AbortController,requestAnimationFrame:()=>0,cancelAnimationFrame(){},
    performance:{now:()=>0},ResizeObserver:class {observe(){} disconnect(){}}};
  Object.assign(window,{document,localStorage:context.localStorage,location:context.location,matchMedia:window.matchMedia});
  vm.createContext(context);
  const scripts = [...fs.readFileSync(path.join(root,'index.html'),'utf8').matchAll(/<script src="([^"?]+)(?:\?[^\"]*)?"/g)].map(x=>x[1]);
  for(const file of scripts) vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),context,{filename:file});
  return {context,storage,elements,run:code=>vm.runInContext(code,context)};
}

test('All four languages render existing and new views with complete labels and stable operating data',()=>{
  const {run,elements}=boot();
  const original=run('JSON.stringify(data)');
  for(const language of ['ar','fr','en','es']) for(const route of ['dashboard','returns','return-planner','finance','investment','governance','team','settings']) {
    run(`lang='${language}';page='${route}';render()`);
    const html=elements.get('#main').innerHTML;
    assert.ok(html.length>200,`${language}/${route}`);
    assert.doesNotMatch(html,/\bundefined\b|\bNaN\b/,`${language}/${route}`);
    const ids=[...html.matchAll(/\sid="([^"]+)"/g)].map(x=>x[1]);
    assert.equal(new Set(ids).size,ids.length,`duplicate IDs ${language}/${route}`);
  }
  assert.equal(run('JSON.stringify(data)'),original);
  assert.equal(run('data.returns.length'),0,'Planning examples must not become actual operating trips');
  assert.equal(run('MAFTDomain.validate(data)'),true);
  assert.equal(run('Object.values(words).every(x=>x.length===4)'),true);
});

test('Unified v3 backup includes all modules and rejects malformed imports without changing them',()=>{
  const {run}=boot();
  assert.equal(run('MAFTWorkspace.validate(MAFTWorkspace.pack())'),true);
  const original=run('JSON.stringify(MAFTWorkspace.pack())');
  assert.equal(run(`MAFTWorkspace.apply({...MAFTWorkspace.pack(),investment:{version:999}})`),false);
  const after=JSON.parse(run('JSON.stringify(MAFTWorkspace.pack())'));
  const before=JSON.parse(original);delete after.exportedAt;delete before.exportedAt;
  assert.deepEqual(after,before);
  assert.equal(run('MAFTWorkspace.apply(MAFTWorkspace.pack())'),true);
  assert.equal(run('MAFTWorkspace.validate(JSON.parse(localStorage.getItem(MAFTWorkspace.RESTORE_KEY)))'),true);
});

test('Legacy v2 operating backup remains valid and new sample records survive a reload',()=>{
  const first=boot();
  assert.equal(first.run('MAFTDomain.validate(data)'),true);
  assert.equal(first.run('persist()'),true);
  const second=boot(Object.fromEntries(first.storage));
  for(const name of ['MAFTInvestment','MAFTBackhaul','MAFTGovernance']) {
    assert.equal(second.run(`window.${name}.validate(window.${name}.exportData())`),true);
    assert.deepEqual(JSON.parse(second.run(`JSON.stringify(window.${name}.exportData())`)),JSON.parse(first.run(`JSON.stringify(window.${name}.exportData())`)));
  }
});

test('A late storage failure rolls every module back even when an enlarged route dataset blocks restoration of investment',()=>{
  const {run,storage,context}=boot();
  run('MAFTWorkspace.apply(MAFTWorkspace.pack())');
  const previous=JSON.parse(run('JSON.stringify(MAFTWorkspace.pack())'));
  const next=JSON.parse(JSON.stringify(previous));
  next.investment.scenarios=[];next.investment.activeId='';next.investment.examplesRemoved=true;
  next.backhaul.plans[0].notes='LARGER_IMPORT_DATASET';
  const originalSet=context.localStorage.setItem;
  let failGovernance=true;
  context.localStorage.setItem=(key,value)=>{
    if(key==='maft_governance_v1'&&failGovernance){failGovernance=false;throw Error('Quota exceeded');}
    if(key==='maft_investment_v1'&&String(value).includes('example-janou-2022')&&String(storage.get('maft_return_planner_v1')).includes('LARGER_IMPORT_DATASET'))throw Error('Quota still occupied by enlarged routes');
    originalSet(key,value);
  };
  context.nextBundle=next;
  assert.equal(run('MAFTWorkspace.apply(nextBundle)'),false);
  const restored=JSON.parse(run('JSON.stringify(MAFTWorkspace.pack())'));
  delete previous.exportedAt;delete restored.exportedAt;
  assert.deepEqual(restored,previous);
  assert.equal(run('MAFTWorkspace.recoveryNeeded()'),false);
});
