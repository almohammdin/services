import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import * as U from '../count/units.js';
import * as flow14 from '../move/desk.js';
import * as cycle11 from '../stock-cycle.js';
import {initial,allocation} from '../farm-plan.js';
import {summary as mapped} from '../farm-overview.js';
import {csvExport} from '../stock-backup.js';
const src=readFileSync(new URL('../app.js',import.meta.url),'utf8');
const extract=(a,b)=>{const i=src.indexOf(a),j=src.indexOf(b,i);assert.ok(i>0&&j>i,a);return src.slice(i,j)};
const main='المزرعة الرئيسية',date='2026-01-01',item={name:'صنف اختبار',pot:'مركن 40',height:'100–200'};
const code=extract('const barDigits7=','\n')+extract('const clean11=','let flow14')+
 extract('const sourceRefs11=','function canPrepare11')+extract('const plan11=','// Local queue')+
 extract('function visible11','const icons11')+extract('function report11','function goBalance11')+
 extract('const farmRoot11=','function openSheet11')+
 '({sourceRefs11,linkedBatch11,key:key11,canonical:item11,spec:label11,report11,stockBand11,savedEntries11,farmState11,importDraft11,refsUsed11})';
const rt=runInNewContext(code,{U,cycle11,flow14,plants7:()=>({id:v=>v}),farmDoc11:()=>'plan',data:{stock:{sheets:[]},units:[{name:main}]},today11:()=>date,esc7:String,num:String,navigator:{onLine:true}});
const {key,canonical}=rt;
const count=(id,site,qty)=>({id,rev:1,kind:'count',site,location:site,date,updated:date+'T03:00:00.000Z',rows:[{...item,qty:String(qty)}]});
const move=(type,qty,site,extra={})=>({kind:'move',site,item,qty,type,at:date+'T05:00:00.000Z',date,...extra});
function desk(counts=[],moves=[]){
 const records=new Map([['plan',initial()],...[...counts,...moves].map((r,i)=>{r.id||='r'+i;r.updated||=r.at;return [r.id,r]})]);
 const stock={loaded:true,pending:new Map(),prior:new Map(),records},d={stock11:stock};
 const saved=k=>rt.savedEntries11(d,k);
 const service=stock.field14=flow14.manager({key,canonical,active:()=>true,stock,saved,entries:saved,plan:()=>records.get('plan'),siteNames:()=>[main]});
 service.stop();const state=()=>rt.farmState11(d);
 return {d,stock,service,state,rows:(site='',trial=false)=>service.current(site,date,false,trial)};
}
test('100 plants split 60 + 25 + 15, sold 7 and held 8, all views and trace agree',()=>{
 const data=desk([count('seed',main,100)]),{stock,state,rows,service,d}=data;
 for(const [number,qty] of [['1',60],['2',25]]){
  const snapshot=state(),row=mapped(snapshot,rt).waiting[0];
  const record=allocation(snapshot,rt,{number,qty,rev:0,row},date+'T04:00:00.000Z');
  stock.records.set(number,{...record,id:number,updated:record.at});
 }
 for(const r of [move('sale',7,main,{plot:'حوض 01'}),move('hold',8,main+' / 2')]){
  assert.equal(flow14.guard({...state(),key,canonical},r),'');
  stock.records.set(r.type,{...r,id:r.type,updated:r.at});
 }
 const totals=flow14.totals(rows(main));
 assert.equal(totals.qty,93);assert.equal(totals.available,85);assert.equal(totals.held,8);
 assert.equal(rows('__yard__')[0].qty,15);assert.equal(rows(main+' / 1')[0].qty,53);
 const map=mapped(state(),rt);assert.equal(map.beds.length,14);
 assert.equal([...map.assigned,...map.waiting].reduce((t,r)=>t+r.available,0),85);
 const ctx={service,stock,site:main,to:date,from:date,entries:k=>rt.savedEntries11(d,k),key,match:()=>true,plan:initial(),trial:false,prices:[]};
 const host={querySelector:()=>null};
 flow14.insights(ctx,host,{});
 for(const value of [93,85,8]){
  assert.ok(host.innerHTML.includes('>'+value+'<'));assert.ok(rt.stockBand11(d).includes('>'+value+'<'));
 }
 assert.equal(rt.report11(d,main).sale,7);
 assert.match(flow14.balanceList(ctx,'',20,()=>''),/تفاصيل الرصيد/);
 assert.match(rt.stockBand11(d),/تفاصيل الرصيد/);
 assert.deepEqual(flow14.trace(rows(main+' / 1')[0],{...ctx,moves:state().moves}).map(s=>s.delta),[60,-7]);
 assert.ok(flow14.guard({...state(),key,canonical},move('sale',18,main+' / 2')));
 assert.ok(flow14.guard({...state(),key,canonical},move('transfer',5,main+' / 2',{toSite:main,toPlot:'02'})));
 assert.equal(csvExport({balances:rows(),records:[],today:date},'balances').count,3);
});
test('review, trial and pending replacement do not change the published balance',()=>{
 const trial=main+' / نموذج تجريبي جرد';
 const {d,rows,stock}=desk([count('seed',main,40),count('demo',trial,100)],[move('loss',6,trial),move('loss',1,'موقع آخر')]);
 stock.prior.set('seed',stock.records.get('seed'));
 stock.pending.set('seed',count('seed',main,200));stock.records.set('seed',stock.pending.get('seed'));
 assert.equal(flow14.totals(rows()).qty,40);
 assert.equal(flow14.totals(rows()).review[0].qty,-1);
 assert.equal(flow14.totals(rows('',true)).qty,94);
 assert.equal(rt.report11(d).loss,1);assert.equal(rt.report11(d,'',date,date,true).loss,6);
 assert.equal(flow14.trace(rows('',true)[0],{trial:true,to:date,moves:rt.savedEntries11(d,'move'),key}).at(-1).delta,-6);
 assert.match(rt.stockBand11(d),/للمراجعة/);
});
test('equivalent Arabic units use the same grade; draft import never mutates totals',()=>{
 const source={...item,pot:'٤٠',height:'1-2 متر',kind:'exact',qty:'12',spec:'height',cell:'C1',importRef:'sample'};
 assert.equal(key(source),key(item));
 const {rows,d,stock}=desk([count('base',main,35)]);
 const batch={site:main,bed:'',waiting:true,mode:'add',rows:[source],fileName:'test.xlsx',sheet:'plants'};
 const draft=rt.importDraft11(batch,rows(),initial());
 assert.equal(draft.rows[0].qty,'47');
 assert.equal(rt.importDraft11({...batch,mode:'replace'},rows(),initial()).rows[0].qty,'12');
 assert.throws(()=>rt.importDraft11({...batch,rows:[{...source,kind:'plus'}]},rows(),initial()));
 stock.records.set('stage',{kind:'importSheet',batches:[batch],id:'stage',updated:date});
 assert.ok(rt.refsUsed11(d).has(source.importRef));assert.equal(rows()[0].qty,35);
 const book=mapped(rt.farmState11(d),rt);
 assert.equal(book.staged[0].ref,source.importRef);assert.equal(book.waiting[0].qty,35);
});

test('independent lots preserve source lineage while recounts replace it',()=>{
 const previous={baseRows:[{...item,sourceCell:'first',qty:'8'}]};
 const added=rt.linkedBatch11({...item,importRef:'second',importInfo:{mode:'add'},qty:'13'},previous);
 assert.deepEqual([...rt.sourceRefs11({rows:[added]})].sort(),['first','second']);
 const replaced=rt.linkedBatch11({...item,importRef:'third',qty:'5'},{baseRows:[added]});
 assert.deepEqual([...rt.sourceRefs11({rows:[replaced]})],['third']);
});
