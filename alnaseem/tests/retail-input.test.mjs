import assert from 'node:assert/strict';
import test from 'node:test';
import {retailEntryIssue,retailMatches,retailChoice,retailChange} from '../count/retail.js';

test('nursery proposals block non-Arabic/English entries in every free text field',()=>{
 const proposed={name:'سدر بلدي M20',pot:'كيس 20 L',barcode:'PL-900'};
 assert.equal(retailEntryIssue(proposed),undefined);
 for(const field of ['name','pot','barcode']){
  for(const extra of ['সিদ্র','മരം','पेड़','ዛፍ']){
   assert.equal(retailEntryIssue({...proposed,[field]:proposed[field]+extra}),field);
  }
 }
});
test('historical catalog labels stay unchanged and only an editable barcode is validated',()=>{
 const product=Object.freeze({productId:'0008',name:'سدر · সিদ্র',barcode:'সংকেত'});
 assert.equal(retailEntryIssue(product,product),undefined);
 const local=Object.freeze({localId:'a'.repeat(32),name:product.name,pot:'পাত্র',barcode:''});
 assert.equal(retailEntryIssue(local,local),undefined);
 assert.equal(retailEntryIssue({...local,barcode:'কোড'},local),'barcode');
 assert.equal(retailEntryIssue({...local,barcode:'Test-0003'},local),undefined);
});
test('non-Latin searches select canonical rows only and digit conversion preserves zeros',()=>{
 const p=Object.freeze({name:'سدر',productId:'0012',serial:'PR0023',barcode:'000123'});
 for(const query of ['সিদ্র','০০১২','PR০০২৩','۰۰۰۱۲۳','००१२','൦൦൧൨']){
  assert.equal(retailMatches([p],query)[0],p);
 }
 assert.equal(retailChoice([p],'০০১২'),p);
 assert.equal(retailChoice([p],'PR০০২৩'),p);
 const first=retailChange([],'initial','০০১২',1);
 assert.equal(first[0].total,12);
 assert.equal(retailChange(first,'add','٢۵',2)[1].total,37);
 assert.equal(retailChange(first,'add','১২খ').error,'amount');
});
