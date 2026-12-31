import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {File} from 'node:buffer';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../task-voice.js',import.meta.url),'utf8');
const settle=()=>new Promise(resolve=>setImmediate(resolve));
function client({format='audio/mp4',permission=Promise.resolve()}={}){
 const messages=[],busy=[],files=[],tracks=[],recorders=[],timers=new Map(),urls=new Set();
 const target=()=>Object.assign(new EventTarget(),{fire(name){this.dispatchEvent(new Event(name))}});
 const button=Object.assign(target(),{dataset:{},setAttribute(k,v){this[k]=v},after(){}});
 const picker={clicks:0,click(){this.clicks++},remove(){this.removed=true}};
 const audio={};
 const document=Object.assign(target(),{createElement:tag=>tag==='audio'?audio:picker});
 const window=target();
 if(format)window.MediaRecorder=class{
  static isTypeSupported(type){return type===format}
  constructor(stream,options){this.mimeType=options.mimeType;recorders.push(this)}
  start(){this.state='recording'}
  stop(){this.state='inactive';queueMicrotask(()=>this.onstop())}
  chunk(size){this.ondataavailable({data:new Blob([new Uint8Array(size)],{type:this.mimeType})})}
 };
 const navigator={mediaDevices:{async getUserMedia({audio}){
  assert.equal(audio,true);await permission;
  const track={stopped:false,stop(){this.stopped=true}};
  tracks.push(track);return {getTracks:()=>[track]};
 }}};
 const URL={createObjectURL:file=>{urls.add(file);return file},revokeObjectURL:file=>urls.delete(file)};
 const timer=(fn,ms)=>{timers.set(ms,fn);return ms},clear=ms=>timers.delete(ms);
 runInNewContext(source,{window,navigator,document,URL,File,setInterval:timer,setTimeout:timer,clearInterval:clear,clearTimeout:clear});
 const control=window.NaseemTaskVoice.mount({button,onFile:f=>files.push(f),onBusy:x=>busy.push(x),onStatus:x=>messages.push(x)});
 const click=async()=>{button.fire('click');await settle()};
 return {window,document,button,picker,audio,urls,tracks,recorders,timers,messages,busy,files,control,click};
}

test('captures on demand, waits for final data, then returns an audio-only MP4 file',async()=>{
 const c=client();
 assert.equal(c.tracks.length,0);
 await c.click();
 assert.equal(c.button.dataset.recording,'true');
 assert.match(c.button['aria-label'],/إيقاف/);
 c.recorders[0].chunk(20);
 c.button.fire('click');
 assert.equal(c.busy.at(-1),true);
 assert.ok(c.tracks[0].stopped);
 c.recorders[0].chunk(10);
 await settle();
 assert.deepEqual(c.busy,[true,false]);
 assert.equal(c.timers.size,0);
 assert.equal(c.files.length,1);
 assert.match(c.files[0].name,/\.m4a$/);
 assert.equal(c.files[0].type,'audio/mp4');
 assert.equal(c.files[0].size,30);
 assert.equal(c.button.dataset.recording,undefined);
});

test('90 second stop keeps audio, oversize and empty recordings do not become attachments',async()=>{
 const c=client({format:'audio/webm;codecs=opus'});
 await c.click();c.recorders[0].chunk(25);
 c.timers.get(90000)();await settle();
 assert.equal(c.files[0].type,'audio/webm');
 assert.match(c.files[0].name,/\.webm$/);
 await c.click();c.recorders[1].chunk(3.5*1024*1024);c.recorders[1].chunk(1);await settle();
 assert.match(c.messages.at(-1),/3\.5/);
 await c.click();c.control.stop();await settle();
 assert.match(c.messages.at(-1),/لم يتم/);
 assert.ok(c.tracks.every(t=>t.stopped));
 assert.equal(c.files.length,1);
 assert.equal(c.timers.size,0);
});

test('a grant after cancellation or disposal cannot leave an open microphone',async()=>{
 let resolve;
 const promise=new Promise(done=>{resolve=done});
 const c=client({permission:promise});
 await c.click();assert.equal(c.button.dataset.waiting,'true');
 await c.click();await c.click();c.control.dispose();
 resolve();await settle();
 assert.equal(c.tracks.length,2);
 assert.ok(c.tracks.every(t=>t.stopped));
 assert.equal(c.recorders.length,0);
 assert.deepEqual(c.busy,[true,false,true,false]);
 assert.equal(c.picker.removed,true);
});

test('cancel, pagehide, dispose and recorder errors discard unfinished recordings',async()=>{
 for(const event of ['cancel','pagehide','dispose','error']){
  const c=client();
  await c.click();c.recorders[0].chunk(10);
  if(event==='pagehide')c.window.fire(event);
  else if(event==='error')c.recorders[0].onerror();
  else c.control[event]();
  await settle();
  assert.equal(c.files.length,0);
  assert.ok(c.tracks[0].stopped);
  assert.equal(c.timers.size,0);
  assert.equal(c.busy.at(-1),false);
 }
});

test('denied microphone offers an audio picker on the next user gesture',async()=>{
 const c=client({permission:Promise.reject(new Error('denied'))});
 await c.click();assert.equal(c.picker.clicks,0);
 await c.click();assert.equal(c.picker.clicks,1);
 assert.equal(c.picker.accept,'audio/*');
 assert.equal(c.busy.at(-1),false);
});

test('putting the app in the background immediately stops audio capture',async()=>{
 const c=client();
 await c.click();c.recorders[0].chunk(10);
 c.document.hidden=true;c.document.fire('visibilitychange');
 assert.ok(c.tracks[0].stopped);
 await settle();
 assert.equal(c.files.length,1);
 assert.equal(c.timers.size,0);
});

test('fallback checks size, media and duration and releases temporary URLs',async()=>{
 const c=client({format:null});
 await c.click();assert.equal(c.picker.clicks,1);
 const file={type:'audio/wav',size:1024};
 const select=f=>{c.picker.files=[f];c.picker.onchange()};
 select({...file,type:'image/png'});select({...file,size:3700000});
 assert.equal(c.urls.size,0);
 select(file);c.audio.duration=91;c.audio.onloadedmetadata();
 select(file);c.audio.onerror();
 assert.equal(c.urls.size,0);
 assert.equal(c.files.length,0);
 select(file);c.audio.duration=45;c.audio.onloadedmetadata();
 assert.deepEqual(c.files,[file]);
 select(file);c.control.dispose();
 assert.equal(c.urls.size,0);
 assert.equal(c.timers.size,0);
});
