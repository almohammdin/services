import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {manager} from '../move/desk.js';
import {digits,fold,normalize,slim} from '../move/model.js';
import {allowedEntry,toASCII,entryMessage} from '../count/entry.js';
import {languages as codes} from '../count/languages.js';
import {randomId,taskKey,unseal} from '../count/format.js';
import {plantMatches} from '../count/plants.js';
import * as U from '../count/units.js';

const mobile=readFileSync(new URL('../move/mobile.js',import.meta.url),'utf8');
function source(start,end){
 const i=mobile.indexOf(start),j=mobile.indexOf(end,i);
 assert.ok(i>=0&&j>i);
 return mobile.slice(i,j);
}
const branchMatches=runInNewContext(source('function branchMatches(','function card(')+'branchMatches',{toASCII,fold,plantMatches});
const prepare=source('const measure=','q(\'#add\').onclick');
const task={kind:'movements',worker:'عامل পুরনো',site:'الخيف',created:new Date().toISOString()};
const base={name:'سدر',pot:'مركن 20',barcode:'',qty:'1',plot:'',note:'',photos:[]};
function form(kind='sale',items=[],special=null){
 const context={task,kind,special,guide:{items},editing:0,lang:codes.indexOf('bn'),codes,
  U,fold,digits,slim,normalize,allowedEntry,toASCII,entryMessage,t:k=>k,
  msg:text=>{context.message=text},q:key=>key==='#status'?{scrollIntoView(){}}:null};
 context.send=runInNewContext(prepare+'\nrow=>prepare(row,0)',context);
 return context;
}

test('movement links check new names and preserve authorized site labels',async t=>{
 const previous=Object.getOwnPropertyDescriptor(globalThis,'navigator');
 Object.defineProperty(globalThis,'navigator',{value:{onLine:true},configurable:true});
 t.after(()=>previous?Object.defineProperty(globalThis,'navigator',previous):delete globalThis.navigator);
 const owner=await taskKey(randomId()),site='المشتل ١',issued=[];
 const desk=manager({owner,key:JSON.stringify,active:()=>true,stock:{},siteNames:()=>[site],saved:()=>[],plan:()=>null,
  catalog:()=>({items:[],choices:{pot:[]}}),storage:{issue:(...args)=>issued.push(args)},root:'https://example.test/'});
 t.after(()=>desk.stop());
 for(const name of ['আব্দুল','عامل नाम'])await assert.rejects(desk.issue(site,name),{message:entryMessage('ar')});
 await assert.rejects(desk.issue('موقع নতুন','Ali'),{message:entryMessage('ar')});
 assert.equal(issued.length,0);
 await desk.issue(site,' علي Ali ٠০2 ');
 const [id,body,priv]=issued[0];
 const meta=await unseal(owner,'manager/'+id,priv);
 const link=await unseal(await taskKey(meta.secret),'task/'+id,body);
 assert.equal(link.worker,'علي Ali 002');
 assert.equal(meta.label,link.worker);
 assert.equal(link.site,site);
});

test('search accepts native names and prioritizes exact numbers, returning canonical products',()=>{
 const product=Object.freeze({retail:true,name:'سدر',productId:'0012',serial:'S-003',barcode:'0007',pot:'',height:'',diameter:''});
 const other=Array.from({length:17},(_,i)=>({name:'فل',productId:'0012'+i}));
 for(const value of ['সিদ্র','০০১২','S-००३','٠٠٠٧','００１２']){
  assert.equal(branchMatches([...other,product],value)[0],product);
 }
 const record=form('sale',[product]).send({...base,...product,qty:'২৩'});
 assert.equal(record.qty,23);
 assert.deepEqual(record.item,product);
 assert.equal(record.worker,task.worker);
});

test('new movement free text is checked before submission, including restored drafts',()=>{
 for(const [kind,patch] of [
  ['sale',{name:'সিদ্র'}],['sale',{pot:'পাত্র'}],['sale',{barcode:'কোড'}],['loss',{note:'ক্ষতি'}],
  ['production',{plot:'क्षेत्र'}],['transfer',{toSite:'الشرائع',toPlot:'নতুন'}],['repot',{target:{pot:'পাত্র'}}]
 ]){
  const view=form(kind);
  assert.throws(()=>view.send({...base,...patch}),/invalid/);
  assert.equal(view.message,entryMessage('bn'));
 }
 const draft=Object.freeze({...base,name:'Plant ০৪',pot:'M١٠',barcode:'০০৭',note:'Test ३',qty:'২',plot:'حوض ৭',toSite:'الشرائع',toPlot:'B ৪'});
 const record=form('transfer').send(draft);
 assert.equal(record.item.name,'Plant 04');
 assert.equal(record.item.pot,'M10');
 assert.equal(record.item.barcode,'007');
 assert.equal(record.note,'Test 3');
 assert.equal(record.qty,2);
 assert.equal(record.plot,'حوض 7');
 assert.equal(record.toPlot,'B 4');
 assert.equal(draft.name,'Plant ০৪');
});

test('existing inventory and transfers retain their original labels and history remains reviewable',()=>{
 const item={name:'سدر ০৩',pot:'পাত্র',barcode:'কোড',diameter:'',height:''};
 const sale=form('sale',[item]).send({...base,...item});
 assert.deepEqual(sale.item,item);
 const incoming={item,id:'z_n11_m_'+'a'.repeat(32),qty:2,toPlot:'জমি'};
 const receipt=form('receive',[],incoming).send({...base,...item,plot:incoming.toPlot});
 assert.equal(receipt.plot,incoming.toPlot);
 const legacy=normalize(task,{...sale,note:'পুরনো'});
 assert.equal(legacy.note,'পুরনো');
});
