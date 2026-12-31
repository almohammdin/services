'use strict';
// Decode on the same device that holds the attachment. No speech API or remote inference.
window.NaseemTranscribe=(()=>{
 const script=new URL('task-transcribe-worker.js?v=1',document.currentScript.src);
 const rate=16000;
 async function decode(file){
  const Offline=window.OfflineAudioContext||window.webkitOfflineAudioContext;
  if(!Offline||!window.Worker||!window.WebAssembly)throw Error('unsupported');
  if(!file?.size||file.size>5*1024*1024)throw Error('format');
  let audio;
  try{
   const context=new Offline(1,1,rate);
   audio=await context.decodeAudioData(await file.arrayBuffer());
  }catch{throw Error('format')}
  if(audio.sampleRate!==rate||audio.length>rate*92)throw Error('format');
  const samples=new Float32Array(audio.length);
  // Use the strongest channel, including for stereo recordings with an empty channel.
  let best=0;
  for(let k=0;k<Math.min(2,audio.numberOfChannels);k++){
   const channel=audio.getChannelData(k);
   let energy=0;
   for(const s of channel)energy+=s*s;
   if(energy>best){samples.set(channel);best=energy}
  }
  // Avoid generating words from silence, DC offsets and isolated taps.
  let active=0;
  for(let i=0;i+320<=samples.length;i+=320){
   let sum=0,squared=0;
   for(let j=i;j<i+320;j++){sum+=samples[j];squared+=samples[j]*samples[j]}
   if(squared/320-(sum/320)**2>.003**2)active++;
  }
  if(active<8)throw Error('quiet');
  return samples;
 }
 function create(){
  let worker,job,timer,idle,dead=false;
  function release(){
   clearTimeout(idle);
   worker?.terminate();worker=null;
  }
  function finish(token,reason,text){
   if(token!==job)return;
   clearTimeout(timer);job=null;
   if(reason){release();token.reject(Error(reason))}
   else{idle=setTimeout(release,60000);token.resolve(text)}
  }
  function cancel(){if(job)finish(job,'cancel')}
  function run(file,progress=()=>{}){
   if(dead||job)return Promise.reject(Error('busy'));
   clearTimeout(idle);
   return new Promise((resolve,reject)=>{
    const token=job={resolve,reject};
    const timeout=ms=>{clearTimeout(timer);timer=setTimeout(()=>finish(token,'timeout'),ms)};
    timeout(20000);
    progress({type:'decode'});
    decode(file).then(samples=>{
     if(job!==token)return;
     timeout(90000);
     worker ||= new Worker(script,{type:'module'});
     worker.onerror=e=>{e.preventDefault();finish(token,'load')};
     worker.onmessage=({data})=>{
      if(job!==token)return;
      if(data.type==='error')return finish(token,data.reason||'speech');
      if(data.type==='text'){
       const text=String(data.text||'').trim();
       return finish(token,/[\p{L}\p{N}]/u.test(text)?'':'speech',text);
      }
      timeout(data.type==='writing'?180000:90000);
      progress(data);
     };
     worker.postMessage({samples},[samples.buffer]);
    }).catch(e=>finish(token,e.message));
   });
  }
  return {run,cancel,dispose(){dead=true;cancel();release()}};
 }
 return {create};
})();
