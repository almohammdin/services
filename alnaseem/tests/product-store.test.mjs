import {test} from 'node:test';
import assert from 'node:assert/strict';
import {parsePair,sourceFor,decidePair,directoryData,replacementsFor,validateList,csvFile} from '../product-store.js';
import {acceptsCatalog} from '../count/branch-policy.js';
const k='الخيف',s='الشرائع';
const item=(productId,serial)=>({name:'نبات اختبار M17',productId,serial,barcode:''});
const pair={khayf:{source:k,products:[item('001','KN00999'),item('002','119')]},
 sharai:{source:'الراشدية',products:[item('1001','PR00999'),item('1002','PR01000')]}};
const lists=parsePair(pair);
function change(prev,a='001',b='1001',status='approved'){
 return decidePair(directoryData(lists,prev),prev,{khayfId:a,sharaiId:b,status},'supervisor','2027-01-01','token');
}
test('shared document is never a fallback for another nursery and explicit branch imports have precedence',()=>{
 const legacy={id:'a',name:'a.csv',created:'2026-02-02',cat:'تشغيل',products:{version:1,sites:[s,k],source:'الراشدية',count:2}};
 const dedicated={...legacy,id:'b',created:'2026-02-01',products:{version:1,site:s,source:'الراشدية',count:2}};
 assert.equal(sourceFor(k,[legacy],[]),undefined);
 assert.equal(sourceFor(s,[legacy],[]),legacy);
 assert.equal(sourceFor(s,[dedicated,legacy],[]),dedicated);
 assert.equal(sourceFor(k,[{...dedicated,products:{...dedicated.products,site:k}}],[]),undefined);
 assert.equal(sourceFor(k,[legacy,dedicated],[{fileKey:'upload:b',archived:true}]),undefined);
});
test('a swapped file or mismatched row fails, numeric and zero-padded identifiers remain literal',async()=>{
 assert.throws(()=>parsePair({khayf:pair.sharai,sharai:pair.khayf}));
 assert.throws(()=>validateList(k,{...pair.sharai,source:k}));
 assert.throws(()=>validateList(s,{...pair.khayf,source:s}));
 assert(!acceptsCatalog('مشتل الخيف',[pair.khayf.products[1],pair.sharai.products[0]]));
 const csv=await csvFile('khayf',lists.khayf).text();
 assert(csv.includes('"001"')&&csv.includes('"KN00999"')&&csv.includes('"119"')&&!csv.includes('"PR00999"'));
});
test('no automatic replacement, approval is unique, auditable, reversible and bidirectional',()=>{
 assert.equal(replacementsFor(directoryData(lists), 'khayf').size,0);
 const first=change();
 const approved=directoryData(lists,first);
 assert.deepEqual(replacementsFor(approved,'khayf').get('1001').to,lists.khayf.products[0]);
 assert.equal(replacementsFor(approved,'sharai').get('001').to.productId,'1001');
 assert.throws(()=>change(first,'001','1002'));
 assert.throws(()=>change(first,'002','1001'));
 const undone=change(first,'001','1001','pending');
 const next=change(undone,'002','1001');
 assert.equal(next.history[0].status,'approved');
 assert.equal(replacementsFor(directoryData(lists,next),'khayf').get('1001').unifiedId,'NS0002');
 const rejected=change(next,'002','1001','rejected');
 assert.equal(replacementsFor(directoryData(lists,rejected),'khayf').size,0);
});
test('editing source identity flags a stale mapping even if the ID remains',()=>{
 const saved=change(),updated=structuredClone(lists);
 updated.sharai.products[0].name='اختبار ثان M32';
 const data=directoryData(updated,saved);
 assert.equal(data.decisions[0].stale,true);
 assert.equal(replacementsFor(data,'sharai').size,0);
});
