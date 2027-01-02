import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import test from 'node:test';
import assert from 'node:assert/strict';

const source=readFileSync(new URL('../app.js',import.meta.url),'utf8');
import {sourceFor as pick} from '../product-store.js';
const {parse}=runInNewContext(source.slice(source.indexOf('function productList7('),source.indexOf('function siteMapSlot('))+
 ';({parse:productList7})');
const row=(...items)=>({items:items.map((value,i)=>[i,value])});
const head=row('الرقم التسلسلي','رقم المنتج','الاسم','الرقم التعريفي للفرع');
const entry=(code,id,site='المصدر')=>row(code,id,'اسم تجريبي',site);
const list={rows:[head,entry('X1','01'),entry('X2','02')]};
test('recognizes distributor CSV by column labels and counts references without quantities',()=>{
 const result=parse(list);
 assert.deepEqual({...result},{source:'المصدر',version:1,count:2});
 assert.equal(result.site,undefined);
 assert.equal(parse({rows:[head]}),null);
 assert.equal(parse({rows:[row('الاسم','الكمية'),row('منتج','10')]}),null);
});
test('mixed sites, missing codes and duplicate references cannot be linked by accident',()=>{
 for(const r of [entry('X1','03'),entry('X3','02'),entry('','03'),entry('X3','03','فرع آخر'),row('X3','03','','المصدر')]){
  assert.equal(parse({rows:[...list.rows,r]}),null);
 }
});
test('only the latest matching active operations document is shown in its chosen branch',()=>{
 const a={id:'a',name:'a.csv',cat:'تشغيل',created:'2026-01-01',products:{...parse(list),site:'شمال'}};
 const b={...a,id:'b',created:'2026-01-02'};
 const c={...b,id:'c',products:{...b.products,site:'جنوب'}};
 const other={...a,id:'d',created:'2026-01-03',products:undefined};
 const docs=[b,other,a,c];
 assert.equal(pick('شمال',docs,[]),b);
 assert.equal(pick('جنوب',docs,[]),c);
 assert.equal(pick('المصدر',docs,[]),undefined);
 const meta=[{fileKey:'upload:b',archived:true}];
 assert.equal(pick('شمال',docs,meta),a);
 assert.equal(pick('شمال',docs,[...meta,{fileKey:'upload:a',cat:'جرد'}]),undefined);
 assert.equal(pick('شمال',[{...a,name:'a.jpg'}],[]),undefined);
});
test('a shared document serves exactly the selected shops, with independent overrides',()=>{
 const common={id:'s',name:'shared.csv',cat:'تشغيل',created:'2026-01-01',products:{...parse(list),sites:['شمال','جنوب']}};
 const local={...common,id:'n',created:'2026-01-02',products:{...parse(list),site:'شمال'}};
 assert.equal(pick('شمال',[common],[]),common);
 assert.equal(pick('جنوب',[common,local],[]),common);
 assert.equal(pick('شمال',[common,local],[]),local);
 assert.equal(pick('المصدر',[common],[]),undefined);
 assert.equal(pick('مزرعة',[common],[]),undefined);
 assert.equal(pick('جنوب',[common],[{fileKey:'upload:s',archived:true}]),undefined);
});
