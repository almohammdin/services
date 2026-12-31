'use strict';
// Recording is local. The task composer decides whether to attach and save the file.
window.NaseemTaskVoice=(()=>{
 const maxBytes=3.5*1024*1024,maxSeconds=90;
 const limit='الحد الأقصى للتسجيل 90 ثانية و3.5 ميغابايت.';
 const formats=['audio/mp4;codecs=mp4a.40.2','audio/mp4','audio/webm;codecs=opus','audio/webm','audio/ogg;codecs=opus'];
 const release=stream=>stream?.getTracks().forEach(track=>track.stop());

 function mount({button,wave,onFile,onStatus,onBusy}){
  const Recorder=window.MediaRecorder;
  let pickerOnly=!Recorder||!navigator.mediaDevices?.getUserMedia;
  let active=null,disposed=false;
  const picker=document.createElement('input');
  picker.type='file';picker.accept='audio/*';picker.hidden=true;
  button.after(picker);
  function display(state){
   const recording=state==='recording';
   const label=recording?'إيقاف التسجيل':state==='request'?'إلغاء طلب الميكروفون':
    state==='finishing'?'جار تجهيز التسجيل':pickerOnly?'اختيار تسجيل صوتي':'تسجيل صوتي';
   button.title=label;
   button.setAttribute('aria-label',label);
   button.setAttribute('aria-pressed',String(recording));
   if(recording)button.dataset.recording='true';else delete button.dataset.recording;
   if(state==='request'||state==='finishing')button.dataset.waiting='true';else delete button.dataset.waiting;
  }
  function begin(state){
   const job=active={};
   display(state);onBusy(true);
   return job;
  }
  // Each attempt owns its callbacks. A late permission grant or stop event
  // must never attach a recording to a different task.
  function finish(job,message='',file=null){
   if(!job||job!==active)return;
   active=null;
   clearTimeout(job.limit);clearInterval(job.tick);
   wave?.stop();
   job.unload?.();
   if(job.recorder?.state==='recording')try{job.recorder.stop()}catch{}
   release(job.stream);
   display('idle');onStatus(message);onBusy(false);
   if(file&&!disposed)onFile(file);
  }
  function cancel(){finish(active)}
  function stop(){
   const job=active;
   if(!job||job.finishing)return;
   if(!job.recorder)return cancel();
   job.finishing=true;
   wave?.stop();
   clearTimeout(job.limit);clearInterval(job.tick);
   display('finishing');onStatus('جار تجهيز التسجيل…');
   try{
    if(job.recorder.state==='recording')job.recorder.stop();
    release(job.stream);job.stream=null;
    job.limit=setTimeout(()=>finish(job,'تعذر تجهيز التسجيل. أعد المحاولة.'),10000);
   }catch{finish(job,'تعذر إنهاء التسجيل. أعد المحاولة.')}
  }
  function fallback(job){
   if(job!==active)return;
   pickerOnly=true;
   finish(job,'تعذر تشغيل الميكروفون. اضغط مجددا لاختيار تسجيل صوتي من الجهاز.');
  }
  async function toggle(){
   if(disposed)return;
   if(active)return stop();
   if(pickerOnly){picker.click();return}
   const job=begin('request');
   wave?.prepare();
   onStatus('اسمح باستخدام الميكروفون لبدء التسجيل.');
   try{
    const stream=await navigator.mediaDevices.getUserMedia({audio:true});
    if(job!==active||document.hidden){release(stream);finish(job);return}
    job.stream=stream;
    const mimeType=formats.find(type=>Recorder.isTypeSupported?.(type));
    const recorder=job.recorder=new Recorder(stream,mimeType?{mimeType,audioBitsPerSecond:64000}:{});
    const chunks=[];
    let size=0;
    recorder.ondataavailable=({data})=>{
     if(job!==active||!data?.size)return;
     if((size+=data.size)>maxBytes)return finish(job,limit);
     chunks.push(data);
    };
    recorder.onerror=()=>fallback(job);
    recorder.onstop=()=>{
     if(job!==active)return;
     if(!size)return finish(job,'لم يتم التقاط صوت. أعد التسجيل.');
     const type=(chunks[0].type||recorder.mimeType||mimeType||'audio/webm').split(';')[0].replace(/^video\//,'audio/');
     const ext=type.includes('mp4')?'m4a':type.includes('ogg')?'ogg':'webm';
     finish(job,'',new File(chunks,'تسجيل-'+Date.now()+'.'+ext,{type}));
    };
    recorder.start(1000);
    wave?.start(stream);
    display('recording');
    const started=Date.now();
    function tick(){
     const s=Math.min(maxSeconds,Math.floor((Date.now()-started)/1000));
     onStatus('جار التسجيل · '+Math.floor(s/60)+':'+String(s%60).padStart(2,'0')+' / 1:30 · اضغط للإيقاف');
    }
    tick();job.tick=setInterval(tick,1000);
    job.limit=setTimeout(stop,maxSeconds*1000);
   }catch{fallback(job)}
  }
  picker.onchange=()=>{
   const file=picker.files?.[0];picker.value='';
   if(!file||disposed||active)return;
   if(!file.size||!file.type.startsWith('audio/'))return onStatus('اختر ملفا صوتيا صالحا.');
   if(file.size>maxBytes)return onStatus(limit);
   const job=begin('finishing'),audio=document.createElement('audio');
   const url=URL.createObjectURL(file);
   job.finishing=true;
   onStatus('جار التحقق من التسجيل…');
   job.unload=()=>{audio.onloadedmetadata=audio.onerror=null;URL.revokeObjectURL(url)};
   const invalid=()=>finish(job,'تعذر قراءة مدة التسجيل. جرب ملفا صوتيا آخر.');
   audio.preload='metadata';audio.onerror=invalid;
   audio.onloadedmetadata=()=>{
    if(!Number.isFinite(audio.duration)||audio.duration<=0)return invalid();
    if(audio.duration>maxSeconds)return finish(job,limit);
    finish(job,'',file);
   };
   job.limit=setTimeout(invalid,10000);
   audio.src=url;
  };
  function visibility(){if(document.hidden&&active&&!active.finishing)stop()}
  function dispose(){
   disposed=true;cancel();wave?.dispose();
   button.removeEventListener('click',toggle);
   document.removeEventListener('visibilitychange',visibility);
   window.removeEventListener('pagehide',cancel);
   picker.onchange=null;picker.remove();
  }
  display('idle');
  button.addEventListener('click',toggle);
  document.addEventListener('visibilitychange',visibility);
  window.addEventListener('pagehide',cancel);
  return {dispose,stop,cancel};
 }
 return {mount};
})();
