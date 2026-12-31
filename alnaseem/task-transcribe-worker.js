'use strict';
// A dedicated worker loads only public, versioned inference files. Verify their
// contents before use. No recording, transcript or workspace identifier is cached.
const runtime='https://cdn.jsdelivr.net/npm/@huggingface/transformers@3.7.2/dist/';
const model='onnx-community/whisper-base';
const version='27a07b4b52b3a4c5886134bb4320e93e1a4bbc7c';
const files={
 "transformers.min.js": [
  871803,
  "489ae9fa3deae4eed28f83b9f94a32342c63cffdabd56ad990f76d28c858a1c2"
 ],
 "ort-wasm-simd-threaded.jsep.wasm": [
  21596019,
  "c46655e8a94afc45338d4cb2b840475f88e5012d524509916e505079c00bfa39"
 ],
 "config.json": [
  2243,
  "f4d0608f7d918166da7edb3e188de5ef1bfe70d9802e785d271fd88111e9cf4b"
 ],
 "generation_config.json": [
  3832,
  "61070cf8de25b1e9256e8e102ded49d8d24a8369ed36ef84fdf21549e68125a0"
 ],
 "onnx/decoder_model_merged_quantized.onnx": [
  53693315,
  "fa3ef9902734ce5ae6f9ef2bdb2ba9a6c4b5785b09f4f420ce036573dc9d090b"
 ],
 "onnx/encoder_model_quantized.onnx": [
  23201314,
  "5862993336bf33acd23736071aae2b32261d3b1b2f37780194460d4ef974dd46"
 ],
 "preprocessor_config.json": [
  339,
  "a6a76d28c93edb273669eb9e0b0636a2bddbb1272c3261e47b7ca6dfdbac1b8d"
 ],
 "tokenizer.json": [
  2480466,
  "27fc476bfe7f17299480be2273fc0608e4d5a99aba2ab5dec5374b4482d1a566"
 ],
 "tokenizer_config.json": [
  282682,
  "2e036e4dbacfdeb7242c7d4ec4149f4a16e86026048f94d1637e3a8ee9c6a573"
 ]
};
const total=Object.values(files).reduce((n,f)=>n+f[0],0);
const loaded=new Map();
let cache,engine;
function progress(file,size){
 loaded.set(file,size);
 const value=Math.floor([...loaded.values()].reduce((a,b)=>a+b,0)*100/total);
 if(value!==progress.last){progress.last=value;postMessage({type:'loading',value})}
}
async function checked(bytes,hash){
 const digest=await crypto.subtle.digest('SHA-256',bytes);
 return Array.from(new Uint8Array(digest),x=>x.toString(16).padStart(2,'0')).join('')===hash;
}
async function asset(file){
 if(!Object.hasOwn(files,file))throw Error('unknown');
 const [length,hash]=files[file];
 const remote=(file.endsWith('.js')||file.endsWith('.wasm')?runtime:'https://huggingface.co/'+model+'/resolve/'+version+'/')+file;
 const key=new URL('voice-assets/'+hash,self.location.href).href;
 if(cache){
  try{
   const hit=await cache.match(key);
   if(hit){
    const data=await hit.arrayBuffer();
    if(data.byteLength===length&&await checked(data,hash)){progress(file,length);return data}
    await cache.delete(key);
   }
  }catch{}
 }
 const response=await fetch(remote,{credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store'});
 if(!response.ok)throw Error('network');
 const bytes=new Uint8Array(length);
 let pos=0;
 if(response.body?.getReader){
  const reader=response.body.getReader();
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   bytes.set(value,pos);pos+=value.length;progress(file,pos);
  }
 }else{
  const buf=await response.arrayBuffer();
  bytes.set(new Uint8Array(buf));pos=buf.byteLength;
 }
 if(pos!==length||!await checked(bytes,hash))throw Error('asset');
 if(cache)try{await cache.put(key,new Response(bytes))}catch{}
 progress(file,length);
 return bytes.buffer;
}
async function prepare(){
 try{cache=await caches.open('naseem-public-voice-v1')}catch{}
 const runtimeFile=await asset('transformers.min.js');
 const url=URL.createObjectURL(new Blob([runtimeFile],{type:'text/javascript'}));
 let api;
 try{api=await import(url)}finally{URL.revokeObjectURL(url)}
 const {env,pipeline}=api;
 const wasm=env.backends.onnx.wasm;
 wasm.numThreads=1;wasm.proxy=false;wasm.wasmPaths=undefined;
 wasm.wasmBinary=await asset('ort-wasm-simd-threaded.jsep.wasm');
 env.useBrowserCache=false;env.useCustomCache=true;
 env.allowLocalModels=true;env.allowRemoteModels=false;
 // The runtime consumes already verified assets via its cache interface.
 const pending=new Map();
 let failure;
 env.customCache={
  async match(path){
   const name=String(path).split(model+'/').at(-1).replace(/^resolve\/[^/]+\//,'');
   if(!Object.hasOwn(files,name))return;
   try{
    if(!pending.has(name))pending.set(name,asset(name));
    return new Response(await pending.get(name));
   }catch(e){failure=e;throw e}
  },
  async put(){}
 };
 try{
  return await pipeline('automatic-speech-recognition',model,{device:'wasm',dtype:'q8',revision:version,local_files_only:true});
 }catch(e){throw failure||e}finally{pending.clear()}
}
self.onmessage=async event=>{
 const {samples}=event.data;
 if(!(samples instanceof Float32Array)||!samples.length||samples.length>16000*92)return;
 try{
  engine ||= await prepare();
  postMessage({type:'writing'});
  const out=await engine(samples,{language:'arabic',task:'transcribe',chunk_length_s:30,stride_length_s:4,return_timestamps:false,no_repeat_ngram_size:4});
  const text=String(out.text||'').trim().replace(/\s+/g,' ');
  postMessage({type:'text',text});
 }catch(error){
  postMessage({type:'error',reason:error?.message==='asset'?'asset':!engine?'load':'speech'});
 }
};
