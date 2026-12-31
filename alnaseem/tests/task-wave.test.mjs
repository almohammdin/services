import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../task-wave.js',import.meta.url),'utf8');

function client({safari=false,bytes=false,available=true}={}){
 const node=()=>({
  dataset:{},attrs:{},setAttribute(key,value){this.attrs[key]=value},
  removeAttribute(key){delete this.attrs[key]},append(child){this.child=child},
  replaceChildren(...children){this.children=children}
 });
 const container=node(),stream={getTracks(){throw Error('The recorder owns the tracks')}};
 const document={createElement:node,createElementNS:node};
 const contexts=[],frames=new Map();
 let index=0;
 class Audio{
  constructor(){contexts.push(this);this.state='suspended';this.level=0;this.connections=[]}
  resume(){this.resumed=true}
  createAnalyser(){
   const read=data=>{
    if(this.failure)throw Error('input interrupted');
    data.fill(bytes?Math.round(128+128*this.level):this.level);
   };
   const key=bytes?'getByteTimeDomainData':'getFloatTimeDomainData';
   return this.meter={[key]:read,disconnect:()=>this.meterClosed=true};
  }
  createMediaStreamSource(input){
   this.input=input;
   return {connect:dst=>this.connections.push(dst),disconnect:()=>this.sourceClosed=true};
  }
  close(){this.closed=true}
 }
 const window={
  requestAnimationFrame(fn){frames.set(++index,fn);return index},
  cancelAnimationFrame(id){frames.delete(id)}
 };
 if(available)window[safari?'webkitAudioContext':'AudioContext']=Audio;
 runInNewContext(source,{window,document});
 const control=window.NaseemTaskWave.mount({container});
 const [label,plot]=container.children;
 function tick(now,level=0){
  const ctx=contexts.at(-1);ctx.level=level;
  assert.equal(frames.size,1);
  const [[id,callback]]=frames;frames.delete(id);callback(now);
 }
 return {control,stream,container,label,plot,contexts,frames,tick,
  state:()=>container.dataset.signal,trace:()=>plot.child.attrs.d};
}

test('prepares WebKit audio on tap and uses an analyser without speaker output',()=>{
 const c=client({safari:true});
 assert.equal(c.container.hidden,true);
 assert.equal(c.contexts.length,0);
 c.control.prepare();c.control.prepare();
 assert.equal(c.contexts.length,1);
 const ctx=c.contexts[0];
 assert.ok(ctx.resumed);
 assert.equal(c.container.hidden,true);
 c.control.start(c.stream);
 assert.equal(c.container.hidden,false);
 assert.equal(c.label.attrs.role,'status');
 assert.equal(c.plot.attrs['aria-hidden'],'true');
 assert.equal(ctx.input,c.stream);
 assert.deepEqual(ctx.connections,[ctx.meter]);
 ctx.state='running';c.tick(0,0.1);
 assert.equal(c.state(),'sound');
 assert.ok(c.trace());
 c.control.stop();
 assert.ok(ctx.sourceClosed&&ctx.meterClosed&&ctx.closed);
 assert.equal(c.frames.size,0);
 assert.equal(c.container.hidden,true);
 assert.equal(c.trace(),undefined);
});

test('measured audio drives the graph and a long quiet interval prompts a warning',()=>{
 const c=client();c.control.start(c.stream);c.contexts[0].state='running';
 c.tick(0);c.tick(1500);
 assert.equal(c.state(),'listening');
 assert.equal(c.trace(),'');
 c.tick(2800);assert.equal(c.state(),'silent');
 assert.match(c.label.textContent,/الميكروفون/);
 c.tick(3000,0.002);assert.equal(c.state(),'low');
 c.tick(3200,0.15);
 const lines=c.trace().split('M').filter(Boolean);
 assert.equal(lines.length,2);
 const height=line=>{const [y1,y2]=line.split(' ')[1].split('V');return y2-y1};
 assert.ok(height(lines[1])>height(lines[0]));
 assert.equal(c.state(),'sound');
 c.tick(4000);assert.equal(c.state(),'sound');
 for(let i=1;i<=60;i++)c.tick(4000+50*i);
 assert.equal(c.trace(),'');
 assert.equal(c.state(),'silent');
});

test('missing, interrupted or failed metering never substitutes an animated signal',()=>{
 const off=client({available:false});off.control.prepare();off.control.start(off.stream);
 assert.equal(off.state(),'unavailable');
 assert.equal(off.frames.size,0);
 assert.equal(off.trace(),undefined);
 const c=client({bytes:true});c.control.start(c.stream);
 c.tick(0);c.tick(1200);
 assert.equal(c.state(),'unavailable');
 const ctx=c.contexts[0];ctx.state='running';
 c.tick(1500);assert.equal(c.state(),'listening');assert.equal(c.trace(),'');
 c.tick(1700,0.07);assert.equal(c.state(),'sound');assert.ok(c.trace());
 ctx.failure=true;c.tick(1900);
 assert.equal(c.state(),'unavailable');
 assert.equal(c.trace(),undefined);
 assert.equal(c.frames.size,0);
 assert.ok(ctx.closed);
});

test('a cancelled prompt, a restart and disposal release each context and ignore stale frames',()=>{
 const c=client();c.control.prepare();c.control.stop();
 assert.ok(c.contexts[0].closed);
 c.control.start(c.stream);
 const [oldFrame]=c.frames.values();
 c.control.stop();c.control.start(c.stream);
 oldFrame(10);
 assert.equal(c.frames.size,1);
 assert.equal(c.state(),'listening');
 c.control.dispose();c.control.prepare();c.control.start(c.stream);
 assert.equal(c.contexts.length,3);
 assert.ok(c.contexts.every(ctx=>ctx.closed));
 assert.equal(c.frames.size,0);
 assert.equal(c.container.children.length,0);
 assert.equal(c.container.hidden,true);
});
