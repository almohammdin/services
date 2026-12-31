import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';
import {webcrypto} from 'node:crypto';

const read=file=>readFileSync(new URL('../'+file,import.meta.url),'utf8');
const tick=()=>new Promise(resolve=>setImmediate(resolve));
const input=new Blob(['mock'],{type:'audio/mp4'});
const voice=Float32Array.from({length:16000},(_,i)=>Math.sin(i/10)*.2);
const silence=new Float32Array(16000);
function client(channels=[silence,voice]){
 const workers=[],events=[];
 class Worker{
  constructor(script){this.src=script.href;workers.push(this)}
  postMessage({samples},transfer){this.samples=samples;assert.equal(transfer[0],samples.buffer)}
  terminate(){this.terminated=true}
  emit(data){this.onmessage({data})}
 }
 class OfflineAudioContext{
  constructor(n,length,rate){assert.equal(rate,16000)}
  async decodeAudioData(){
   if(!channels)throw Error();
   return {sampleRate:16000,length:channels[0].length,numberOfChannels:channels.length,getChannelData:k=>channels[k]};
  }
 }
 const window={WebAssembly,Worker,OfflineAudioContext};
 const document={currentScript:{src:'https://example.test/alnaseem/task-transcribe.js?v=1'}};
 runInNewContext(read('task-transcribe.js'),{Worker,window,URL,document,setTimeout,clearTimeout,Float32Array});
 const api=window.NaseemTranscribe.create();
 return {api,run:()=>api.run(input,s=>events.push(s.type)),events,workers};
}

test('lazy speech worker picks an audible channel and never receives the original file',async()=>{
 const c=client();assert.equal(c.workers.length,0);
 const out=c.run();await tick();
 const w=c.workers[0];
 assert.equal(w.src,'https://example.test/alnaseem/task-transcribe-worker.js?v=1');
 assert.deepEqual(w.samples,voice);
 w.emit({type:'loading',value:11});w.emit({type:'writing'});
 w.emit({type:'text',text:'  مراجعة شبكة الري  '});
 assert.equal(await out,'مراجعة شبكة الري');
 assert.deepEqual(c.events,['decode','loading','writing']);
 c.api.dispose();assert.ok(w.terminated);
});

test('silence, steady offsets, unreadable and overlong files never load a model',async()=>{
 for(const [samples,reason] of [[[silence],/quiet/],[[new Float32Array(16000).fill(.4)],/quiet/],[null,/format/],[[new Float32Array(16000*93)],/format/]]){
  const c=client(samples);await assert.rejects(c.run(),reason);assert.equal(c.workers.length,0);c.api.dispose();
 }
});

test('skip and logout discard late results, including during decoding',async()=>{
 const c=client(),first=c.run();c.api.cancel();await assert.rejects(first,/cancel/);
 await tick();assert.equal(c.workers.length,0);
 const next=c.run();await tick();c.api.cancel();await assert.rejects(next,/cancel/);
 assert.ok(c.workers[0].terminated);
 const last=c.run();await tick();c.workers[0].emit({type:'text',text:'قديم'});
 c.api.dispose();await assert.rejects(last,/cancel/);assert.ok(c.workers[1].terminated);
 await assert.rejects(c.run(),/busy/);
});

test('worker errors and empty results leave the next recording usable',async()=>{
 const c=client();
 for(const [event,reason] of [[{type:'error',reason:'load'},/load/],[{type:'text',text:'...'},/speech/]]){
  const output=c.run();await tick();c.workers.at(-1).emit(event);
  await assert.rejects(output,reason);assert.ok(c.workers.at(-1).terminated);
 }
 const next=c.run();await tick();c.workers.at(-1).emit({type:'text',text:'فحص المضخة'});
 assert.equal(await next,'فحص المضخة');c.api.dispose();
});

test('only pinned public model URLs are requested, and corrupt assets cannot be executed or cached',async()=>{
 const requests=[],messages=[];
 const self={location:{href:'https://example.test/alnaseem/task-transcribe-worker.js?v=1'}};
 const context={self,URL,Float32Array,crypto:webcrypto,Response,
  caches:{open:async()=>({match:async()=>null,put(){throw Error('unexpected cache write')}})},
  fetch:async(url,options)=>{requests.push({url,options});return new Response(new Uint8Array(871803))},
  postMessage:data=>messages.push(data)};
 runInNewContext(read('task-transcribe-worker.js'),context);
 await self.onmessage({data:{samples:voice}});
 assert.equal(requests.length,1);
 const {options,url}=requests[0];
 assert.equal(url,'https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/transformers.min.js');
 assert.equal(options.credentials,'omit');assert.equal(options.referrerPolicy,'no-referrer');
 assert.equal(options.body,undefined);assert.equal(messages.at(-1).reason,'asset');
});

test('shell includes the controls and worker, and no model binaries or remote speech APIs',()=>{
 const sw=read('sw.js');
 for(const asset of ['task-wave.css','task-wave.js','task-transcribe.js']){
  for(const page of ['index.html','market/index.html']){
   const source=read(page);
   assert.ok(source.includes(asset+'?')&&source.indexOf(asset+'?')<source.indexOf('task-chat.js?'));
  }
  assert.ok(sw.includes(asset+'?'));
 }
 assert.ok(sw.includes('task-transcribe-worker.js?v=1'));
 assert.doesNotMatch(sw,/huggingface|jsdelivr|\.onnx|\.wasm/);
 assert.doesNotMatch(read('task-transcribe.js'),/fetch\(|SpeechRecognition|localStorage|indexedDB/);
});
