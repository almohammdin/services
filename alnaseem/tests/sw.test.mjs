import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const root = 'https://example.test/services/alnaseem/';
const read = name => readFileSync(new URL('../' + name, import.meta.url), 'utf8');

async function worker() {
  const listeners = {}, stored = new Set(), deleted = [], fetched = [];
  const self = {
    navigator:{onLine:false}, location:new URL('sw.js', root),
    addEventListener(name, handler) { listeners[name] = handler; },
    async skipWaiting() {}, clients:{async claim() {}}
  };
  const add = async r => {
    assert.equal(r.credentials, 'omit');
    assert.equal(r.referrerPolicy, 'no-referrer');
    assert.equal(r.redirect, 'error');
    stored.add(r.url);
  };
  let release;
  const caches = {
    async open(name) { release = name; return {add, addAll:batch => Promise.all(batch.map(add))}; },
    async keys() { return [release, 'alnaseem-dashboard-old', 'alnaseem-field-v4', 'alnaseem-move-5', 'other']; },
    async delete(key) { deleted.push(key); },
    async match(url, opts) {
      assert.equal(opts.cacheName, release);
      if (stored.has(url)) return {saved:url};
    }
  };
  const fetch = async r => { fetched.push(r.url); return {ok:true, live:r.url}; };
  runInNewContext(read('sw.js'), {
    self, URL, Request, Response, AbortController, caches, fetch, setTimeout, clearTimeout
  });
  for (const name of ['install','activate']) {
    let work;
    listeners[name]({waitUntil(promise) { work = promise; }});
    await work;
  }
  function request(path, mode = 'navigate', method = 'GET', headers = {}) {
    let result;
    listeners.fetch({
      request:{url:new URL(path, root).href, mode, method, headers:new Headers(headers)},
      respondWith(promise) { result = promise; }
    });
    return result;
  }
  return {request, stored, deleted, fetched, self};
}

test('both entry points preload their public dependencies, including the auth module', async () => {
  const {stored, deleted} = await worker();
  assert.deepEqual(deleted, ['alnaseem-dashboard-old']);
  for (const page of ['index.html', 'market/index.html']) {
    for (const [, ref] of read(page).matchAll(/<(?:link|script|img)\b[^>]*?\s(?:href|src)="([^"]+)"/g)) {
      const href = new URL(ref, root + page).href;
      assert.ok(stored.has(href), 'Update the worker release and shell list for ' + href);
    }
  }
  const auth = read('app.js').match(/['"](access\.js\?v=[\w.-]+)['"]/)[1];
  for (const path of [auth, 'config.json', 'count/beds.js']) assert.ok(stored.has(root + path), path);
  for (const href of stored) {
    assert.equal(new URL(href).origin, new URL(root).origin);
    assert.match(new URL(href).search, /^(?:\?v=[\w.-]+)?$/);
    assert.doesNotMatch(href, /vault|archive|signals\.json|count\/(?!beds\.js$)|move\/index/);
  }
});

test('offline navigation and retries use canonical shell paths only', async () => {
  const {request, self, fetched} = await worker();
  assert.equal((await request('?section=map&private=abc')).saved, root);
  assert.equal((await request('index.html?section=inventory')).saved, root);
  assert.equal((await request('market/index.html?private=abc')).saved, root + 'market/');
  assert.equal((await request('config.json','cors')).saved, root + 'config.json');
  assert.deepEqual(fetched, []);
  self.navigator.onLine = true;
  assert.equal((await request('?section=inventory')).live, root);
  assert.deepEqual(fetched, [root]);
});

test('guest apps, new releases, private data and non-public requests pass through', async () => {
  const {request} = await worker();
  for (const path of ['count/', 'move/', 'archive/a.bin', 'vault.json?v=5', 'market/signals.json',
    'https://identitytoolkit.googleapis.com/', 'brand.svg?secret=x', 'app.js?v=next']) {
    for (const mode of ['navigate', 'cors']) assert.equal(request(path, mode), undefined);
  }
  assert.equal(request('config.json','cors','POST'), undefined);
  assert.equal(request('config.json','cors','GET',{Authorization:'test'}), undefined);
  assert.equal(request('brand.svg','cors','GET',{Range:'bytes=0-1'}), undefined);
});
