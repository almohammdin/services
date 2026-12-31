import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {inviteHeading,inviteText,inviteUrl,shareUrl} from '../count-invite.js';
import {randomId,taskKey,unseal,unpackTask} from '../count/format.js';
import {service} from '../count-desk.js';

const base='https://example.invalid/nursery/';
const text=(item,url)=>inviteText(inviteHeading(item),url);
const site='جدة',label='خاص بالإدارة',shareTitle='فرع جدة / مشتل جدة كاملا جرد نهاية السنة';
function fixture(){
 const links=[],keys=[];
 const api=service({active:()=>true,ownerKey:taskKey(randomId()),baseURL:base,
  storage:{issue(id,box,priv){links.push({id,box,active:true});keys.push({id,box:priv})},
   list:()=>({links,keys,inbox:[]})},
  retailSites:[site],branchCatalog:async()=>({catalogId:'demo',products:[]})});
 async function read(url){
  const [id,secret]=new URL(url).hash.slice(1).split('.');
  const key=await taskKey(secret);
  return unpackTask(await unseal(key,'task/'+id,links.find(r=>r.id===id).box));
 }
 return {api,read,links};
}
test('bilingual invitation preserves a complete manager caption once and uses exactly two Bengali words',()=>{
 const item={retail:true,site,label,shareTitle};
 const msg=text(item,'URL').split('\n');
 assert.deepEqual(msg,[shareTitle,'Jeddah Branch / Year-end inventory for the entire nursery','গাছ গুনুন','URL']);
 assert.equal(msg[2].split(' ').length,2);
 assert.equal(text({...item,shareTitle:'مشتل جدة كاملا جرد نهاية السنة'},'URL'),msg.join('\n'));
 assert.equal(inviteHeading({...item,shareEnglish:'Jeddah / Full count'}).en,'Jeddah / Full count');
});
test('general inventory is scoped to its assigned farm, beds and branch zones remain distinct',()=>{
 assert.equal(inviteHeading({site:'المزرعة أ'},'الريان A').ar,'جرد عام / الريان A');
 const h=inviteHeading({site:'المزرعة أ',bed:'3'},'الريان A','حوض 3 · الورود');
 assert.match(h.ar,/الريان A \/ حوض 3 · الورود/);
 assert.match(h.en,/Al Rayyan A \/ Bed 3/);
 assert.doesNotMatch(h.ar,/جرد عام/);
 assert.match(inviteHeading({site,retail:true,bed:'الصالة'}).ar,/فرع جدة \/ الصالة/);
 assert.doesNotMatch(text({site,retail:true,label,review:true,shareTitle,worker:'موظف',note:'سري'},'URL'),/موظف|سري|خاص|نهاية السنة/);
});
test('direct form paths depend only on scope, private data never enters the path or query',()=>{
 const id=randomId(),secret=randomId(),unique=new Set();
 for(const [page,task] of [['branch',{retail:true}],['general',{}],['section',{bed:'2'}],['review',{followUp:{}}]]){
  const url=new URL(inviteUrl(base,id,secret,{...task,site,label,shareTitle}));
  assert.equal(url.href,base+'count/'+page+'.html#'+id+'.'+secret);
  const html=readFileSync(new URL('../count/'+page+'.html',import.meta.url),'utf8');
  unique.add(html.match(/property="og:title" content="([^"]+)"/)[1]);
  assert.match(html,/invitation\.js\?v=/);
  assert.doesNotMatch(html,/جدة|خاص بالإدارة|نهاية السنة/);
 }
 assert.equal(unique.size,4);
});
test('different team descriptions for the same branch have distinct public preview URLs',()=>{
 const site='الخيف',retail=true,id=randomId(),secret=randomId();
 const direct=inviteUrl(base,id,secret,{site,retail});
 const paths=new Set();
 for(const caption of ['فرع الخيف / مشتل الخيف كاملا جرد بداية السنة','جرد نهاية الشهر','فريق 2 & "الورد" 🌱']){
  const heading=inviteHeading({site,retail,label,shareTitle:caption,note:'سري',quantity:731});
  const link=new URL(shareUrl(direct,heading));
  assert.equal(link.hash,'#'+id+'.'+secret);
  assert.equal(link.origin,'https://alnaseem-count.almohammdin.chatgpt.site');
  assert.equal(link.search,'');
  assert.match(link.pathname,/^\/i\/[a-zA-Z0-9_-]+$/);
  const payload=Buffer.from(link.pathname.slice(3),'base64url').toString('utf8');
  assert.deepEqual(JSON.parse(payload),[heading.ar,heading.en]);
  assert.ok(heading.ar.includes(caption));
  for(const value of [id,secret,label,'سري','731'])assert.ok(!payload.includes(value));
  paths.add(link.pathname);
 }
 assert.equal(paths.size,3);
});
test('missing descriptions, reviews and malformed fragments stay on the direct form',()=>{
 const direct=inviteUrl(base,randomId(),randomId(),{site});
 for(const item of [{site,label},{site,shareTitle:'  '},{site,review:true,shareTitle}]){
  assert.equal(shareUrl(direct,inviteHeading(item)),direct);
 }
 const invalid=base+'count/#incomplete';
 assert.equal(shareUrl(invalid,inviteHeading({site,shareTitle})),invalid);
});
test('the public caption survives an encrypted invitation and history round trip while the private label remains separate',async()=>{
 const {api,read}=fixture();
 for(const scope of [{retail:true,site,catalogId:'demo'},{site:'مزرعة تجريبية',bed:'12'}]){
  const payload={...scope,label,rows:[],shareTitle:'فريق الصباح',shareEnglish:'Morning inventory'};
  const {url}=await api.issue(payload);
  const task=await read(url);
  assert.equal(task.shareTitle,payload.shareTitle);
  assert.equal(task.shareEnglish,payload.shareEnglish);
  assert.equal(task.label,undefined);
  const item=(await api.snapshot()).links.find(r=>r.url===url);
  assert.equal(item.label,label);
  assert.equal(text(item,url),text(task,url));
  assert.equal(shareUrl(item.url,inviteHeading(item)),shareUrl(url,inviteHeading(task)));
  assert.notEqual(shareUrl(item.url,inviteHeading(item)),url);
  assert.ok(!text(item,url).includes(label));
 }
});
test('empty, legacy and invalid captions cannot turn private fields into shared instructions',async()=>{
 const {api,links}=fixture();
 const data={site:'مزرعة تجريبية',label,rows:[]};
 const {url}=await api.issue(data);
 const {links:[item]}=await api.snapshot();
 assert.equal(text(item,url),'جرد عام / مزرعة تجريبية\nGeneral inventory / مزرعة تجريبية\nগাছ গুনুন\n'+url);
 for(const invalid of [{shareTitle:'x'.repeat(121)},{shareEnglish:'x'.repeat(281)},{shareTitle:'a\nb'}]){
  await assert.rejects(api.issue({...data,...invalid}));
 }
 assert.equal(links.length,1);
});
test('legacy and scoped previews include a public canonical address, title, description and image without JavaScript',()=>{
 const sw=readFileSync(new URL('../count/sw.js',import.meta.url),'utf8');
 for(const alias of ['','general','section','review','branch','branch-khayf','branch-sharai','branch-rashidiyah']){
  const path=alias?alias+'.html':'';
  const html=readFileSync(new URL('../count/'+(path||'index.html'),import.meta.url),'utf8');
  const meta=key=>html.match(new RegExp('<meta property="og:'+key+'" content="([^"]+)"'))?.[1];
  assert.equal(meta('url'),'https://almohammdin.github.io/services/alnaseem/count/'+path);
  assert.match(meta('title'),/[a-z]/i);assert.match(meta('title'),/جرد/);
  assert.match(meta('description'),/\p{Script=Bengali}/u);
  assert.match(meta('image'),/^https:\/\/almohammdin\.github\.io\/services\/alnaseem\/share\.jpg/);
  if(alias)assert.ok(sw.includes("'"+alias+"'"));
 }
});
test('only public branch presets get named previews and narrower assignments keep their own routes',()=>{
 for(const [name,slug] of [['الخيف','khayf'],['الشرائع','sharai'],['الراشدية','rashidiyah']]){
  const item={site:name,retail:true,shareTitle:'نص خاص بالفريق',label};
  const id=randomId(),secret=randomId();
  const path=task=>new URL(inviteUrl(base,id,secret,task)).pathname;
  assert.equal(path(item),'/nursery/count/branch-'+slug+'.html');
  assert.equal(path({...item,site:'فرع '+name}),path(item));
  assert.equal(path({...item,bed:'2'}),'/nursery/count/section.html');
  assert.equal(path({...item,bed:'2',followUp:{}}),'/nursery/count/review.html');
  assert.equal(path({...item,site:'أي اسم آخر'}),'/nursery/count/branch.html');
  assert.equal(path({...item,retail:false}),'/nursery/count/general.html');
  const html=readFileSync(new URL('../count/branch-'+slug+'.html',import.meta.url),'utf8');
  assert.ok(html.includes(name)&&!html.includes(item.shareTitle)&&!html.includes(label));
 }
});
