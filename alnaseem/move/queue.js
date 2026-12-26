// Used in the form and its service worker. Only sealed envelopes ever leave the phone.
(()=>{
 const root='projects/alnaseem-nurseries/databases/(default)/documents';
 const endpoint='https://firestore.googleapis.com/v1/'+root;
 let instance;
 const db=()=>instance??=new Promise((resolve,reject)=>{
  const r=indexedDB.open('alnaseem-movements',1);
  r.onupgradeneeded=()=>{
   r.result.createObjectStore('cache');
   const events=r.result.createObjectStore('events',{keyPath:'rid'});
   events.createIndex('site','link');events.createIndex('status','state');
  };
  r.onsuccess=()=>{r.result.onversionchange=()=>{r.result.close();instance=null};resolve(r.result)};
  r.onerror=r.onblocked=()=>reject(Error('storage'));
 });
 async function tx(table,op){
  const conn=await db();
  return new Promise((resolve,reject)=>{
   const t=conn.transaction(table,'readwrite'),store=t.objectStore(table);
   t.onabort=t.onerror=()=>reject(Error('storage'));
   const req=op(store);
   t.oncomplete=()=>resolve(req?.result);
  });
 }
 async function remote(path,data){
  if(navigator.onLine===false)throw Error('offline');
  const controller=new AbortController(),timer=setTimeout(()=>controller.abort(),12000);
  try{
   const res=await fetch(endpoint+path,{method:data?'POST':'GET',body:data?JSON.stringify(data):undefined,headers:data?{'Content-Type':'application/json'}:{},cache:'no-store',referrerPolicy:'no-referrer',credentials:'omit',redirect:'error',signal:controller.signal});
   if(!res.ok)throw Object.assign(Error('remote'),{status:res.status});
   return await res.json();
  }finally{clearTimeout(timer)}
 }
 const list=link=>tx('events',s=>s.index('site').getAll(link));
 function change(r,state){
  return tx('events',s=>{
   const check=s.get(r.rid);
   check.onsuccess=()=>{
    const data=check.result;
    if(data&&data.state!=='sent')s.put({...data,state});
   };
  });
 }
 async function push(r){
  const {link,rid,box}=r;
  try{
   await remote(':commit',{writes:[
    {update:{name:root+'/countInbox/'+rid,fields:{link:{stringValue:link},state:{stringValue:'pending'},box:{bytesValue:box}}},
     updateTransforms:[{fieldPath:'at',setToServerValue:'REQUEST_TIME'}],currentDocument:{exists:false}},
    {update:{name:root+'/countReceipts/'+rid,fields:{stored:{booleanValue:true}}},currentDocument:{exists:false}}
   ]});
  }catch(e){
   // A lost response does not mean the transaction failed. Reuse this id forever.
   if(![400,401,403,409,412].includes(e.status))throw e;
   let receipt;
   try{receipt=await remote('/countReceipts/'+rid)}
   catch(err){if(![403,404].includes(err.status))throw err}
   if(!receipt?.fields?.stored?.booleanValue){
    if([401,403].includes(e.status)||e.status===400)return change(r,'blocked');
    throw e;
   }
  }
  await change(r,'sent');
 }
 async function flush(link,retry=false){
  const rows=link?await list(link):await tx('events',s=>s.index('status').getAll('pending'));
  const blocked=new Set();
  for(const r of rows.sort((a,b)=>a.time-b.time)){
   if(r.state==='sent'||(!retry&&r.state==='blocked')||blocked.has(r.link))continue;
   try{await push(r)}catch{blocked.add(r.link)}
  }
  if(blocked.size)throw Error('network');
 }
 // Queue all lines and remove their draft in the same local transaction.
 async function submit(rows,draft){
  const conn=await db();
  return new Promise((resolve,reject)=>{
   const tx=conn.transaction(['events','cache'],'readwrite');
   tx.onabort=tx.onerror=()=>reject(Error('storage'));
   tx.oncomplete=()=>resolve();
   for(const r of rows)tx.objectStore('events').add(r);
   tx.objectStore('cache').delete(draft);
  });
 }
 self.moveQueue={submit,remote,list,flush,load:k=>tx('cache',s=>s.get(k)),save:(k,v)=>tx('cache',s=>s.put(v,k)),
  put:r=>tx('events',s=>s.add(r)),prune:rows=>tx('events',s=>{for(const r of rows)if(r.state==='sent')s.delete(r.rid)})};
})();
