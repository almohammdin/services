const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const test = require('node:test');

const root = path.join(__dirname, '..');
const elements = new Map();
function element(id) {
  if (!elements.has(id)) elements.set(id, {setAttribute(){}, addEventListener(){}});
  return elements.get(id);
}
const ctx = vm.createContext({
  URL, URLSearchParams, location:{search:'?lang=ar'},
  document:{documentElement:{}, getElementById:element}
});
for (const file of ['clients.js','prospects/data.js','prospects/prospects.js']) {
  vm.runInContext(fs.readFileSync(path.join(root,file),'utf8'),ctx);
}
const run = code => vm.runInContext(code,ctx);

test('Every prospect has a distinct local logo, sources and an existing client reference', () => {
  const rows = run('prospectCompanies');
  const clients = run('formerClients');
  assert.equal(rows.length,30);
  assert.equal(new Set(rows.map(x => x.name)).size,30);
  assert.equal(new Set(rows.map(x => x.file)).size,30);
  for (const row of rows) {
    assert.ok(fs.statSync(path.join(root,'prospects','logos',row.file)).size);
    assert.ok(clients.some(x => x.name===row.similar && x.file.split('.')[0]===row.similarSlug));
    for (const key of ['activity','location','reason']) assert.ok(row[key].length===2 && row[key].every(Boolean));
    assert.ok(row.sources.length);
    for (const url of [row.official,row.logoUrl,...row.sources.map(x=>x.url)]) assert.match(url,/^https?:\/\//);
  }
});

test('Filters keep the original card numbers in Arabic and French', () => {
  for (const lang of ['ar','fr']) {
    run(`language='${lang}'; direction='all'; render()`);
    assert.equal(ctx.document.documentElement.dir,lang==='ar'?'rtl':'ltr');
    for (const filter of ['all','export','return']) {
      run(`direction='${filter}'; renderResults()`);
      const actual = Array.from(element('results').innerHTML.matchAll(/<li value="(\d+)">/g),m=>Number(m[1]));
      const expected = Array.from(run('prospectCompanies'),(r,i)=>(filter==='all'||r.direction===filter)?i+1:0).filter(Boolean);
      assert.deepEqual(actual,expected);
      assert.ok(actual.length);
    }
  }
});
