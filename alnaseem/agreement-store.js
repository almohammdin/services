/* Isolated revision-checked document in the authenticated workspace.
   A sealed local draft is kept only until a successful acknowledgement. */
export async function openAgreement({api,user,read,write,seal,unseal,alive,preset}) {
 const local='naseem:pending:agreement:'+user;
 let draft=null,cloud=null,unavailable=false;
 try{const raw=localStorage.getItem(local);if(raw)draft=await unseal(raw)}catch{}
 try{cloud=await read()}catch(e){if(!draft)throw e;unavailable=true}
 if(!alive())throw Error('closed');
 if(cloud?.book)cloud.book=api.checkBook(cloud.book);
 if(draft?.book)draft.book=api.checkBook(draft.book);
 if(draft&&cloud?.book&&JSON.stringify(cloud.book)===JSON.stringify(draft.book))draft=null;
 const initial=!!(preset&&!cloud&&!draft);
 const book=draft?.book||cloud?.book||api.newBook(preset||{});
 let rev=draft?.rev??cloud?.rev??0;
 let conflict=!!(draft&&!unavailable&&rev!==(cloud?.rev||0));
 let seq=initial||draft?1:0,ack=0,timer=null,running=null,ownerTag='',staged=0;
 const io={book,online:true,changed,flush,close,reload,dirty:()=>seq>ack};
 function status(msg,extra={}){io.status={msg,...extra};io.watch?.(io.status)}
 const saved=()=>status('محفوظ سحابيا · '+new Date().toLocaleTimeString('en-GB',{hour:'2-digit',minute:'2-digit'}));
 const blocked=()=>status('تعارض في الحفظ',{conflict:true,error:'تغيرت المسودة على جهاز آخر. احتفظ بنسخة من تعديلاتك ثم افتح النسخة السحابية لمراجعتها.'});
 function warning(){
  status('لم يكتمل الحفظ',{error:staged===seq?'احتفظنا بالتعديلات على هذا الجهاز وسنعيد المحاولة عند الاتصال.':'تعذر تأكيد الحفظ. أعد المحاولة أو نزّل نسخة احتياطية قبل المغادرة.'});
 }
 async function cache(){
  const stamp=seq,base=rev;
  try{
   const encrypted=await seal({book:api.checkBook(book),rev:base});
   if(stamp!==seq||ack>=stamp||base!==rev)return;
   localStorage.setItem(local,encrypted);ownerTag=encrypted;staged=stamp;
  }catch{staged=0}
 }
 function changed(){
  seq++;cache();clearTimeout(timer);
  if(conflict)return blocked();
  status('جار الحفظ…',{pending:true});
  timer=setTimeout(flush,540);
 }
 async function flush(){
  clearTimeout(timer);
  if(!alive()||conflict||seq===ack)return;
  if(running)return running;
  if(!navigator.onLine){warning();return}
  status('جار الحفظ…',{pending:true});
  running=(async()=>{
   try{
    while(alive()&&ack<seq){
     const stamp=seq,record=api.checkBook(book);
     await write(record,rev);
     rev++;ack=stamp;
     if(ack===seq){
      try{if(ownerTag&&localStorage.getItem(local)===ownerTag)localStorage.removeItem(local)}catch{}
      saved();
     }else cache();
    }
   }catch(e){if(e.message==='conflict'){conflict=true;blocked()}else warning()}
  })();
  try{await running}finally{running=null}
 }
 function reload(){
  if(!conflict)return;
  try{localStorage.removeItem(local)}catch{}
  seq=ack;io.restart?.();
 }
 function online(){if(seq>ack)flush()}
 function leaving(e){if(seq>ack){e.preventDefault();e.returnValue=''}}
 function visible(){if(document.hidden)flush();else online()}
 function close(){
  clearTimeout(timer);
  window.removeEventListener('online',online);window.removeEventListener('beforeunload',leaving);
  document.removeEventListener('visibilitychange',visible);
 }
 window.addEventListener('online',online);
 window.addEventListener('beforeunload',leaving);
 document.addEventListener('visibilitychange',visible);
 if(conflict)blocked();
 else if(seq){cache();flush()}
 else if(cloud)saved();
 else status('حفظ تلقائي عند التعديل');
 return io;
}

