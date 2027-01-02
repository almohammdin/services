import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {toASCII,entryMessage,allowedEntry} from '../count/entry.js';
import {languages} from '../count/languages.js';
test('all field languages get localized feedback and preserve entered text and significant digits',()=>{
 const messages=new Set();
 for(const [i,code] of languages.entries()){
  assert.equal(entryMessage(i),entryMessage(code));messages.add(entryMessage(i));
 }
 assert.equal(messages.size,7);
 assert.equal(toASCII('A-٠۱২३൪５６𝟕٨9'),'A-0123456789');
 for(const value of ['  محمد Ali-٠٠١٢','شتلات 1.5 م²، كيس P8','English (M12) ٢×৩','A.B.',"O'Connor",'حصى 20 ﷼'])assert(allowedEntry(value));
 for(const value of ['মাহমুদ','തോട്ടം','पेड़','ዛፍ','علی','Ahmed / অ','حوض Ж','種'])assert(!allowedEntry(value));
});
test('the movement form caches the exact revision of all transitively imported modules',()=>{
 const read=p=>readFileSync(new URL(p,import.meta.url),'utf8');
 const sw=read('../move/sw.js');
 const files=new Set([...sw.matchAll(/'([^']+\.js\?v=[\d.]+)'/g)].map(m=>new URL('../move/'+m[1],import.meta.url).href));
 const entry=read('../move/index.html').match(/src="(\.\/mobile\.js\?v=\d+)"/)[1];
 const visited=new Set();
 function check(url){
  if(visited.has(url))return;
  visited.add(url);
  assert(files.has(url),'uncached dependency '+url);
  for(const [,spec] of read(url).matchAll(/(?:from|import)\s*['"](\.[^'"]+\.js[^'"]*)['"]/g))check(new URL(spec,url).href);
 }
 check(new URL('../move/'+entry,import.meta.url).href);
 assert(visited.size>=12);
});
