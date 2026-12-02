/* Data-loss and import boundaries for the independently stored return planner. */
const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const directory=path.join(__dirname,'..'),key='maft_return_planner_v1';
function boot(storage=new Map()){
  const ctx={console,URL,Intl,Date,Math,crypto:require('crypto').webcrypto,localStorage:{getItem:k=>storage.has(k)?storage.get(k):null,setItem:(k,v)=>storage.set(k,v)},document:{documentElement:{lang:'fr'},getElementById:()=>null,removeEventListener(){}},window:{},cancelAnimationFrame(){},confirm:()=>true};
  vm.createContext(ctx);for(const file of ['route-geography.js','return-planner.js'])vm.runInContext(fs.readFileSync(path.join(directory,file),'utf8'),ctx);
  return {api:ctx.window.MAFTBackhaul,ctx,storage};
}
let {api,ctx,storage}=boot();const baseline=api.exportData();assert(api.validate(baseline));assert.equal(baseline.plans.length,4);
assert(baseline.plans.every(p=>p.isExample===true&&p.sourceUrl.startsWith('https://')));
for(const language of ['fr','ar','en','es']){ctx.document.documentElement.lang=language;const html=api.render();assert(html.includes('id="maft-backhaul"'));assert(!/undefined|NaN/.test(html));}
const own=JSON.parse(JSON.stringify(baseline.plans[0]));own.id='my-preserved-plan';own.isExample=false;own.title='<img src=x onerror=alert(1)>';own.notes='User-owned operating note';own.stops.forEach(s=>s.date='');
let incoming=api.exportData();incoming.plans.push(own);incoming.selectedId=own.id;assert(api.importData(incoming));assert(api.render().includes('&lt;img'));
assert(api.removeExamples(false));assert.equal(api.stats().examples,0);assert.equal(api.stats().userPlans,1);assert.equal(api.exportData().plans[0].notes,own.notes);
({api}=boot(storage));assert.equal(api.stats().plans,1,'deleted examples must not reappear on reload');assert(api.addExamples());assert.equal(api.stats().plans,5);assert(api.addExamples());assert.equal(api.stats().plans,5,'restoration must be idempotent');
for(const mutate of [
  d=>d.plans[0].sourceUrl='javascript:alert(1)',
  d=>d.plans[0].stops[0].date='2026-02-30',
  d=>{d.plans[0].stops[0].date='2027-01-02';d.plans[0].stops[1].date='2027-01-01';},
  d=>d.plans[0].stops[0].placeId='invented-place',
  d=>d.plans.push(JSON.parse(JSON.stringify(d.plans[0]))),
  d=>d.plans[0].sourceIds=['unverified-source'],
  d=>d.plans[0].unexpected={nested:'payload'}
]){const bad=api.exportData();mutate(bad);const before=storage.get(key);assert(!api.validate(bad));assert(!api.importData(bad));assert.equal(storage.get(key),before,'invalid import must not replace data');}
const broken=new Map([[key,'{damaged json']]);const corrupt=boot(broken).api;assert.equal(corrupt.stats().plans,0);assert.equal(corrupt.addExamples(),false);assert.equal(broken.get(key),'{damaged json','unreadable storage must remain untouched');
console.log('PASS: four locales; source-labelled examples; own-plan preservation; deletion and reload; idempotent restore; invalid imports; chronological dates; escaping; malformed-storage protection.');
