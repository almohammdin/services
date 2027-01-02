import test from 'node:test';
import assert from 'node:assert/strict';
import {generalEntryIssue} from '../count/tally.js';
import {canonical} from '../count/smart.js';
import {toASCII} from '../count/entry.js';

const task={rows:[],plants:['ليمون']};
const row={name:'ليمون Meyer',pot:'مركن 20',barcode:'PL-0001',plot:'حوض A'};

test('free count and new tally items validate each editable label',()=>{
 assert.equal(generalEntryIssue(row,task),undefined);
 assert.equal(generalEntryIssue({...row,plot:'',barcode:''},task,0),undefined);
 for(const field of ['plot','name','pot','barcode']){
  const invalid={...row,[field]:row[field]+' গাছ'};
  assert.equal(generalEntryIssue(invalid,task),field);
  assert.equal(generalEntryIssue(invalid,task,0),field);
 }
});

test('assigned rows and exact catalog selections keep their labels, plots remain editable',()=>{
 const fixed=Object.freeze({...row,name:'লেবু',pot:'পাত্র',barcode:'কোড'});
 const issued={rows:[fixed],plants:['লতা']};
 assert.equal(generalEntryIssue(fixed,issued,0),undefined);
 assert.equal(generalEntryIssue({...fixed,plot:'বেড 1'},issued,0),'plot');
 for(const name of ['লেবু','লতা'])assert.equal(generalEntryIssue({...row,name},issued,1),undefined);
 assert.equal(generalEntryIssue({...row,name:'লতা A'},issued,1),'name');
});

test('unchanged return labels survive corrections, edited labels follow current policy',()=>{
 const original=Object.freeze({...row,name:'লেবু',plot:'বেড 1',qty:'25'});
 const follow={...task,followUp:{data:{rows:[original]}}};
 assert.equal(generalEntryIssue({...original,qty:'42'},follow,0),undefined);
 assert.equal(generalEntryIssue({...original,plot:'বেড 2'},follow,0),'plot');
 assert.equal(generalEntryIssue({...original,name:'আম'},follow,0),'name');
 assert.equal(generalEntryIssue(original,follow,1),'plot');
});

test('local digits and localized pot sizes produce canonical entries',()=>{
 assert.equal(toASCII('PL-০١۰૨൩'),'PL-01023');
 assert.equal(canonical('M২০'),'مركن 20');
 assert.equal(generalEntryIssue({...row,pot:canonical('M২০'),plot:'حوض ৭'},task),undefined);
});
