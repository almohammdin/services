import {test} from 'node:test';
import assert from 'node:assert/strict';
import {buildDirectory,assertCompatible} from '../product-directory.js';

const item=(productId,name,serial='X'+productId)=>({productId,name,serial,barcode:''});
const decide=(khayfId,sharaiId,status='approved')=>({khayfId,sharaiId,status,by:'مراجع',unifiedId:'T1'});
test('normalizes name and vessel notation while preserving both exact Daftra references',()=>{
 const source={khayf:[item('003','ألف مركن ٢٧','009'),item('77','نبتة كيس')],
  sharai:[item('A','الف - m 27','ZZ009'),item('B','نبته | K')]};
 const before=structuredClone(source);
 const {totals,rows,busyK,busyS}=buildDirectory(source);
 assert.equal(totals.sized,1);assert.equal(totals.other,1);
 assert.deepEqual(rows.map(r=>[r.ka[0].productId,r.sa[0].productId]),[['003','A'],['77','B']]);
 assert.equal(totals.approved,0);assert.equal(busyK.size+busyS.size,0);
 assert.deepEqual(source,before);
});
test('numeric suffixes, unlike sizes, decimal punctuation or different vessel codes do not make a match',()=>{
 const khayf=[item('01','صنف ب M25','X01'),item('02','عينة K'),item('03','عبوة 1.5 لتر'),item('04','غصن M7')];
 const sharai=[item('01','صنف ب M27','Y01'),item('02','عينة B'),item('03','عبوة 15 لتر'),item('04','غصن K7')];
 const m=buildDirectory({khayf,sharai});
 assert.equal(m.totals.single,8);assert.equal(m.rows.length,8);
});
test('a missing pot type is a separate review in either direction, never an approval',()=>{
 const {totals,rows}=buildDirectory({khayf:[item('1','صنف 7'),item('2','نبات M55')],
  sharai:[item('a','صنف M7'),item('b','نبات 55')]});
 assert.equal(totals.vessel,2);assert.equal(totals.approved,0);assert.equal(rows.length,2);
});
test('duplicates stay grouped even if a supervisor selects a specific reference',()=>{
 const source={khayf:[item('a','زهرة M8'),item('b','زهره مركن 8')],sharai:[item('01','زهرة M8')]};
 const m=buildDirectory(source);
 assert.equal(m.totals.duplicate,1);assert.equal(m.totals.sized,0);
 assert.equal(m.rows[0].ka.length,2);
 const next=buildDirectory({...source, decisions:[decide('b','01')]});
 assert.equal(next.totals.approved,1);assert.equal(next.totals.sized,0);
 assert.equal(next.rows.find(r=>r.type==='duplicate').ka[0].productId,'a');
 assert.deepEqual([...next.busyK],['b']);assert.deepEqual([...next.busyS],['01']);
});
test('rejection hides the suggestion, undo restores it, and manual approvals reserve both IDs',()=>{
 const source={khayf:[item('1','وردة M8')],sharai:[item('2','ورده مركن 8'),item('3','وردة موسمية M8')]};
 const withStatus=status=>buildDirectory({...source,decisions:[decide('1','2',status)]});
 const rejected=withStatus('rejected');
 assert.equal(rejected.totals.rejected,1);assert.equal(rejected.totals.sized,0);
 assert.equal(rejected.busyK.size,0);
 assert.equal(withStatus('pending').totals.sized,1);
 const manual=buildDirectory({...source,decisions:[decide('1','3')]});
 assert.equal(manual.totals.sized,0);assert.equal(manual.totals.approved,1);assert.equal(manual.totals.single,1);
 assert.equal(manual.rows.find(r=>r.type==='single').sa[0].productId,'2');
 assert.throws(()=>buildDirectory({...source,decisions:[decide('1','2'),decide('1','3')]}),/ربط معتمد/);
});
test('removed or changed source items cannot retain an active approval',()=>{
 const source={khayf:[item('1','عينه')],sharai:[item('2','عينة')]};
 const m=buildDirectory({...source,decisions:[{...decide('1','2'),stale:true},decide('1','gone')]});
 assert.equal(m.totals.stale,2);assert.equal(m.totals.approved,0);assert.equal(m.busyK.size,0);
 assert.equal(m.totals.other,1);
});
test('local suggestions without Daftra IDs are excluded and duplicate IDs fail closed',()=>{
 const local={localId:'test',name:'غصن صغير'};
 const empty=buildDirectory({khayf:[local]});
 assert.equal(empty.k.size,0);assert.equal(empty.rows.length,0);
 assert.throws(()=>buildDirectory({khayf:[item('a','نوع أول'),item('a','نوع ثان')]}),/تكرر رقم دفترة/);
});
test('manual link validation blocks only contradictory explicit containers and sizes',()=>{
 const check=(a,b)=>assertCompatible(item('1',a),item('2',b));
 assert.throws(()=>check('نبات مركن ١٠','نبات M12'),/المقاس/);
 assert.throws(()=>check('نبات كيس','نبات M10'),/الوعاء/);
 assert.throws(()=>check('نبات B27','نباتK27'),/الوعاء/);
 assert.throws(()=>check('نبات | m 12','نبات - M 24'),/المقاس/);
 check('نبات 28','نبات مركن 28');
 check('نبات m 12','نبات مركن ١٢');
 check('نبات m','نبات مركن ١٢');
 check('سماد 15kg','سماد');
 check('سماد NPK','سماد 50L');
 check('PALM','PLANT K');
 check('نبات M2001','نبات M55');
});
