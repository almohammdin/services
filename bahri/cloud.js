import {endpoint,publishableKey} from './connection.js?v=5';
const messages={
 invalid_invite:'رمز التفعيل غير صالح أو منتهي الصلاحية. تحقق من البريد والرمز.',
 existing_account:'البريد مسجل سابقا. أدخل كلمة مرور الحساب الأصلية لإعادة تفعيله.',
 activation_failed:'تعذر تفعيل الحساب. تحقق من البريد وكلمة المرور.',
 duplicate_email:'هذا البريد مخصص لحساب آخر.', invalid_request:'تحقق من البيانات المدخلة.',
 session:'انتهت الجلسة. سجل الدخول مجددا.', forbidden:'هذا الحساب لا يملك الصلاحية المطلوبة.',
 locked:'لا يمكن تعديل الفترة في حالتها الحالية.', year_locked:'أعد السنة إلى المسودة قبل فتح الشهر.',
 conflict:'حفظ شخص آخر تعديلا. انسخ تعديلاتك وأغلق النموذج ثم حدّث الصفحة قبل إعادة المحاولة.',
 invalid_rules:'راجع أسماء المؤشرات وأهدافها وحدودها.',invalid_weights:'راجع أوزان المؤشرات. يجب أن يكون مجموعها 100%.',
 invalid_results:'راجع النتائج المدخلة. لا يمكن تغيير الأهداف من شاشة النتائج.',
 incomplete:'أكمل نتائج الشهر وتحقق من أن المبيعات أكبر من صفر.',
 months_incomplete:'تحتاج السنة إلى 12 شهرا مقفلا تتضمن جميع المؤشرات المرتبطة بها.',
 service:'تعذر الاتصال بالخدمة. تحقق من الاتصال ثم حاول مرة أخرى.',
 login:'تحقق من البريد وكلمة المرور ومن تفعيل الحساب.',rate:'تكررت المحاولات. انتظر قليلا ثم حاول مجددا.'
};
function fail(code){const e=new Error(messages[code]||messages.service);e.code=code;throw e}
const configOK=/^https:\/\/[a-z0-9-]+\.supabase\.co$/.test(endpoint)&&publishableKey.startsWith('sb_publishable_');
const apiRoot=endpoint+'/functions/v1/bahri';
async function request(url,body,token='',auth=false){
 const controller=new AbortController(),timeout=setTimeout(()=>controller.abort(),20000);
 try{
  const headers={'content-type':'application/json','apikey':publishableKey};
  if(token)headers.Authorization='Bearer '+token;
  const res=await fetch(url,{method:'POST',headers,body:JSON.stringify(body),signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer',cache:'no-store',redirect:'error'});
  const payload=res.status===204?{}:await res.json();
  if(res.status===429)fail('rate');
  if(!res.ok){
   if(auth)fail(url.includes('refresh_token')?'session':'login');
   fail(res.status===401?'session':Object.hasOwn(messages,payload.error)?payload.error:'service')
  }
  return payload;
 }catch(e){if(e?.code&&Object.hasOwn(messages,e.code))throw e;fail('service')}
 finally{clearTimeout(timeout)}
}
function consumeInvite(){
 const key=location.hash.match(/^#activate=([a-f0-9]{64})$/i);
 if(!key)return '';
 history.replaceState(null,'',location.pathname+location.search);
 return key[1].toLowerCase();
}
export async function connect(open,demo){
 if(!configOK||location.hash==='#demo'){demo(configOK);return}
 const invite=consumeInvite();
 await import('./account.js?v=5');
 // Session tokens stay in this tab's memory; no data or credential is persisted client-side.
 let session=null,loggedIn=false,refreshing=null,running=false,timer=null,signature='',generation=0,pending=false;
 const notice=document.querySelector('#syncNotice');
 const visible=()=>document.visibilityState!=='hidden';
 const authCall=(grant,body)=>request(endpoint+'/auth/v1/token?grant_type='+grant,body,'',true);
 async function token(){
  if(!session)fail('session');
  if(session.expires_at*1000<Date.now()+60000){
   if(!refreshing)refreshing=authCall('refresh_token',{refresh_token:session.refresh_token})
    .then(next=>{if(session)session=next}).finally(()=>{refreshing=null});
   await refreshing;
  }
  if(!session)fail('session');
  return session.access_token
 }
 async function call(payload){
  try{return await request(apiRoot,payload,await token())}
  catch(e){if(e.code==='session'&&loggedIn)await logout(); throw e}
 }
 function applyProfile(p){
  for(const name of ['role','email','seats','canRead','hostAccess'])api[name]=p[name];
 }
 function applySnapshot(s){
  applyProfile(s);api.records=s.canRead?s.records:{};api.history=s.canRead?s.history:[];
  const next=JSON.stringify([s.canRead,s.role,Object.keys(api.records).sort().map(k=>[k,api.records[k].version])]);
  const changed=signature!==next;signature=next;return changed
 }
 function warn(message){if(notice){notice.hidden=!message;notice.textContent=message}}
 function clear(){
  clearInterval(timer);session=null;loggedIn=false;generation++;api.records={};api.history=[];api.seats=[];api.canRead=false;
  document.querySelectorAll('dialog[open]').forEach(d=>d.close());
  document.querySelector('#dashboard').hidden=true;
 }
 async function logout(){
  const old=session?.access_token;clear();
  document.querySelector('#gate').hidden=true;
  if(old)await Promise.race([request(endpoint+'/auth/v1/logout?scope=local',{},old,true).catch(()=>{}),new Promise(r=>setTimeout(r,2000))]);
  history.replaceState(null,'',location.pathname+location.search);location.reload()
 }
 async function update(){
  if(!loggedIn||running||!visible())return;
  running=true;const revision=generation;
  try{
   const fresh=await call({action:'snapshot'});
   if(!loggedIn||revision!==generation)return;
   if(applySnapshot(fresh))pending=true;
   if(!api.canRead&&pending)document.querySelector('dialog.account-dialog[open]')?.close();
   if(pending&&globalThis.BahriRefresh?.()!==false)pending=false;
   warn(pending?'توجد نتائج أحدث. أغلق التعديل الحالي لعرضها.':'')
  }catch(e){
   if(e.code==='forbidden'){await logout();return}
   if(loggedIn)warn('تعذر تحديث البيانات. قد تكون الأرقام المعروضة قديمة. ستتم إعادة المحاولة تلقائيا.')
  }finally{running=false}
 }
 async function login(email,password){
  session=await authCall('password',{email,password});
  try{
   const fresh=await call({action:'snapshot'});
   applySnapshot(fresh);
   globalThis.BahriCloud=api;
   await open(logout);
   loggedIn=true;api.invite='';
   window.addEventListener('focus',update);
   document.addEventListener('visibilitychange',update);
   window.addEventListener('pagehide',clear);
   timer=setInterval(update,20000);
  }catch(e){
   const old=session?.access_token;delete globalThis.BahriCloud;session=null;
   if(old)request(endpoint+'/auth/v1/logout?scope=local',{},old,true).catch(()=>{});
   throw e
  }
 }
 async function manage(payload){
  const result=await call(payload);generation++;applyProfile(result.profile);return result
 }
 const api={
  invite,login,logout,demo,records:{},seats:[],history:[],
  async activate(email,code,password){
   const raw=code.split('#activate=').pop().trim().toLowerCase();
   if(!/^[a-f0-9]{64}$/.test(raw))fail('invalid_invite');
   if(new TextEncoder().encode(password).length>72)throw new Error('اختر كلمة مرور أقصر مع 12 حرفا على الأقل.');
   await request(apiRoot,{action:'activate',email,code:raw,password});
   try{await login(email,password)}catch{throw new Error('تم تفعيل حسابك. اختر تسجيل الدخول وأدخل البريد وكلمة المرور.')}
  },
  async save(period,op,version,body){
   generation++;
   try{
    const {record}=await call({action:'save',period,op,version,body});
    generation++;
    api.records[period]=record;
    api.history.unshift({period,actor_role:api.role,op,at:record.updated_at,version:record.version});
    warn('')
   }catch(e){
    if(e.code==='conflict')update();
    if(e.code==='service')throw new Error('لم نتأكد من حفظ التغييرات. تحقق من الاتصال وراجع آخر إصدار قبل إعادة المحاولة.');
    throw e
   }
  },
  async inviteUser(role,email){const {code}=await manage({action:'invite',role,email});
   return location.origin+location.pathname+'?v=5#activate='+code},
  async removeManager(){await manage({action:'remove'})},
  async setAccess(allow){await manage({action:'access',allow})},
  openHistory(period){globalThis.BahriAccount.history(api,period)},
  openTeam(){globalThis.BahriAccount.team(api)}
 };
 globalThis.BahriAccount.start(api)
}
