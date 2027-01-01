import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {languages,preferredLanguage} from '../count/languages.js';
import {plantMatches,plantText,plantReading} from '../count/plants.js';
import {referenceNames} from '../count/plant-data.js';
import {retailMatches,retailChoice} from '../count/retail.js';
import {formWords,dictionary} from '../move/words.js';
import {words as tally} from '../count/tally-words.js';

const sidr={ar:'سدر',en:'Sidr',ur:'سِدْر',bn:'সিদ্র',am:'ሲድር',hi:'सिद्र',ml:'സിദ്ർ'};
test('the two guest forms agree on languages, order, and translated controls',()=>{
 for(const folder of ['count','move']){
  const html=readFileSync(new URL('../'+folder+'/index.html',import.meta.url),'utf8');
  const codes=Array.from(html.matchAll(/<option value="([a-z]+)" lang=/g),m=>m[1]);
  assert.deepEqual(codes,languages);
 }
 const placeholders=s=>s.match(/\{\d+\}/g)?.sort()||[];
 const messages=[...Object.values(formWords),...Object.values(dictionary).map(v=>v.split('|')),...Object.values(tally)];
 for(const texts of messages){
  assert.equal(texts.length,languages.length,texts[0]);
  for(const text of texts){
   assert.ok(text.trim());assert.deepEqual(placeholders(text),placeholders(texts[0]),text);
  }
 }
});
test('Sidr is spoken, Arabic is retained and private names do not require an online lookup',()=>{
 for(const code of languages){
  const expected=code==='ar'?'سدر':sidr[code]+' · سدر';
  assert.equal(plantText('سدر',code),expected);
  assert.equal(plantMatches('سدر بلدي',sidr[code]),true);
 }
 assert.ok(plantMatches('سدر بلدي','Christ\'s thorn jujube'));
 assert.ok(plantMatches('سدر بلدي','सिदर'));
 assert.ok(plantMatches('سدر بلدي','സിദർ'));
 assert.equal(plantText('سِدْر','en'),'Sidr · سِدْر');
 assert.equal(plantText('اَلـسدر','en'),'Alsidr · اَلـسدر');
 assert.equal(plantText('X-01','ml'),'X-01');
});
test('all reference names are searchable in the six other scripts, including new compound names',()=>{
 for(const name of [...referenceNames,'إنجيلة','سدر تفاحي M20','سدر هندي M28']){
  for(const code of languages){
   const {arabic,reading}=plantReading(name,code);
   assert.equal(arabic,name);
   assert.ok(plantMatches(name,reading||name),name+' '+code);
   if(code!=='ar'&&code!=='ur'){
    assert.ok(reading,name+' '+code);
    assert.doesNotMatch(reading,/undefined|[ء-ي]/u);
   }
  }
 }
});
test('phonetic search never merges different products or changes their IDs',()=>{
 const rows=Object.freeze(['سدر بلدي','سدر تفاحي','سدر هندي'].map((name,i)=>
  Object.freeze({name,productId:'01'+i,barcode:'000'+i,serial:'A'+i})));
 for(const term of Object.values(sidr)){
  assert.deepEqual(retailMatches(rows,term),rows);assert.equal(retailChoice(rows,term),null);
 }
 assert.equal(retailMatches(rows,'Sidr Baladi')[0],rows[0]);
 assert.equal(retailMatches(rows,'सिद्र हिन्दी')[0],rows[2]);
 for(const code of ['०००१','൦൦൦൧','০০০১','٠٠٠١','۰۰۰۱'])assert.equal(retailChoice(rows,code),rows[1]);
});
test('remembered codes are validated, blocked storage falls back to Arabic',()=>{
 const old=Object.getOwnPropertyDescriptor(globalThis,'localStorage');
 try{
  for(const [pref,legacy,want] of [['ml','hi','ml'],[null,'hi','hi'],['unknown',null,'ar']]){
   Object.defineProperty(globalThis,'localStorage',{configurable:true,value:{getItem:key=>key==='movement-language'?legacy:pref}});
   assert.equal(preferredLanguage(),want);
  }
  Object.defineProperty(globalThis,'localStorage',{configurable:true,get(){throw new Error('denied')}});
  assert.equal(preferredLanguage(),'ar');
 }finally{
  if(old)Object.defineProperty(globalThis,'localStorage',old);
  else delete globalThis.localStorage;
 }
});
