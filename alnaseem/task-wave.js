'use strict';
// The recorder owns the stream. This meter only observes it and retains a short
// history of levels, never the recording or a connection to the speakers.
window.NaseemTaskWave=(()=>{
 const labels={
  listening:'ابدأ الحديث',sound:'يلتقط الصوت',low:'الصوت منخفض',
  silent:'لا صوت، تحقق من الميكروفون',unavailable:'قياس الصوت غير متاح'
 };
 const svgNS='http://www.w3.org/2000/svg';
 const bars=52,quietMs=2600;
 function mount({container}){
  const status=document.createElement('span');
  status.setAttribute('role','status');
  status.setAttribute('aria-live','polite');
  status.setAttribute('aria-atomic','true');
  const plot=document.createElementNS(svgNS,'svg'),trace=document.createElementNS(svgNS,'path');
  plot.setAttribute('class','nt-wave-plot');
  plot.setAttribute('aria-hidden','true');
  plot.setAttribute('viewBox','0 0 '+(bars*5)+' 32');
  plot.setAttribute('preserveAspectRatio','none');
  plot.append(trace);
  container.hidden=true;
  container.replaceChildren(status,plot);
  let context=null,active=null,disposed=false;

  function show(signal){
   if(container.dataset.signal===signal)return;
   container.dataset.signal=signal;
   status.textContent=labels[signal]||'';
  }
  // iOS may require creating and resuming the context during the original tap.
  function prepare(){
   if(disposed)return;
   try{
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    context ||= new Audio();
    if(context.state!=='running')context.resume()?.catch(()=>{});
   }catch{}
  }
  function release(){
   const job=active;active=null;
   if(job?.frame!=null)window.cancelAnimationFrame(job.frame);
   try{job?.source?.disconnect()}catch{}
   try{job?.meter?.disconnect()}catch{}
   try{context?.close()?.catch(()=>{})}catch{}
   context=null;
   trace.removeAttribute('d');
  }
  function unavailable(){release();show('unavailable')}
  function start(stream){
   if(disposed)return;
   if(active)release();
   if(!context)prepare();
   container.hidden=false;show('listening');
   if(!context||!window.requestAnimationFrame)return unavailable();
   const job=active={};
   try{
    const meter=job.meter=context.createAnalyser();
    meter.fftSize=2048;
    job.source=context.createMediaStreamSource(stream);
    job.source.connect(meter);
    const floats=typeof meter.getFloatTimeDomainData==='function';
    const data=floats?new Float32Array(meter.fftSize):new Uint8Array(meter.fftSize);
    const history=new Uint8Array(bars);
    const interval=window.matchMedia?.('(prefers-reduced-motion: reduce)').matches?100:40;
    let next=0,lastSound=null,lastLow=null,paused=null;
    function draw(now){
     if(context.state!=='running'){
      paused ??= now;
      if(now-paused>=800)show('unavailable');
      history.fill(0);trace.removeAttribute('d');lastSound=lastLow=null;
      return;
     }
     paused=null;
     if(floats)meter.getFloatTimeDomainData(data);
     else meter.getByteTimeDomainData(data);
     let sum=0;
     for(let i=0;i<data.length;i++){
      const level=floats?data[i]:(data[i]-128)/128;
      sum+=level*level;
     }
     // Mean square in dBFS. Allow normal pauses in speech before warning.
     const db=10*Math.log10(sum/data.length);
     if(db>=-46)lastSound=now;
     if(db>=-64)lastLow=now;
     lastSound ??= now;
     if(now-lastSound>=quietMs)show(lastLow!==null&&now-lastLow<quietMs?'low':'silent');
     else if(db>=-46)show('sound');
     else if(container.dataset.signal==='unavailable')show('listening');
     history.copyWithin(0,1);
     history[bars-1]=Math.round(14*Math.max(0,Math.min(1,(db+64)/50)));
     let d='';
     for(let i=0;i<bars;i++){
      const height=history[i];
      if(height)d+='M'+(i*5+2.5)+' '+(16-height)+'V'+(16+height);
     }
     trace.setAttribute('d',d);
    }
    function frame(now){
     if(active!==job)return;
     try{
      if(now>=next){draw(now);next=now+interval}
      job.frame=window.requestAnimationFrame(frame);
     }catch{unavailable()}
    }
    job.frame=window.requestAnimationFrame(frame);
   }catch{unavailable()}
  }
  function stop(){
   release();container.hidden=true;show('');
  }
  function dispose(){
   disposed=true;stop();container.replaceChildren();
  }
  return {prepare,start,stop,dispose};
 }
 return {mount};
})();
