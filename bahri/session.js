import {initializeApp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js';
import {getAuth,onAuthStateChanged,GoogleAuthProvider,signInWithPopup,signOut,browserSessionPersistence,setPersistence} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js';
import {getFirestore,collection,getDocFromServer,getDocsFromServer,doc,runTransaction,onSnapshot,query,orderBy,limit,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import {installGuide} from './guide.js?v=10';
import config from './connection.js?v=6';
import {decode,isAdmin,message,saveMember,saveRecord} from './data.js?v=6';
import {asPlans,savePlan} from './plan-data.js?v=10';

const $=q=>document.querySelector(q),login=$('#signIn'),status=$('#loginStatus'),gate=$('#gate'),admin=$('#adminPanel'),board=$('#dashboard');
const app=initializeApp(config,'bahri'),db=getFirestore(app),auth=getAuth(app);
auth.languageCode='ar';
const labels={admin:'الإدارة',owner:'رئيس مجلس الإدارة',manager:'المدير التنفيذي',employee:'موظف',viewer:'مشاهد'};
const ops={rules:'حفظ المؤشرات',results:'حفظ النتائج',submit:'رفع النتائج',return:'إعادة للتصحيح',close:'اعتماد وإقفال',reopen:'إعادة فتح'};
let user,revision=0,screenID=0,roster=[],prefs,updateAdmin,launch,mainAdmin=false,pending='',stopBoard,stops=[];
function showLogin(text='',busy=false){
  gate.hidden=false;admin.hidden=board.hidden=true;
  status.textContent=text;status.classList.toggle('problem',!!text&&!busy);
  login.disabled=busy;
}
let removeGuide,checkedGuide=false;
function firstVisit(){
  const ref=doc(db,'onboarding',user.uid);
  const own=revision,ticket=screenID;
  return runTransaction(db,async tx=>{
    const seen=await tx.get(ref);
    if(seen.exists()||own!==revision||ticket!==screenID)return false;
    tx.set(ref,{seenAt:serverTimestamp()});
    return true;
  });
}
function help(root,settings){
  const auto=!checkedGuide&&!settings.preview&&(settings.home||!mainAdmin);
  if(auto)checkedGuide=true;
  removeGuide=installGuide(root,{...settings,first:auto?firstVisit:null});
}
function resetView(){
  removeGuide?.();removeGuide=null;
  screenID++;
  stopBoard?.();stopBoard=null;
  globalThis.BahriUnmount?.();
  delete globalThis.BahriCloud;
  $('#accountDetail')?.remove();
  for(const section of [board,admin]){
    section.querySelector('dialog[open]')?.close();
    section.replaceChildren();section.hidden=true;
  }
  updateAdmin=null;
  history.replaceState(null,'',location.pathname+location.search);
}
function clear(){
  revision++;stops.splice(0).forEach(unsub=>unsub());
  resetView();checkedGuide=false;user=null;roster=[];prefs=null;mainAdmin=false;
}
async function logout(msg=''){
  pending=msg;clear();showLogin('جار تسجيل الخروج…',true);
  try{await signOut(auth);showLogin(msg)}
  catch{showLogin('تعذر تسجيل الخروج. أغلق علامة التبويب وأعد فتحها.');login.disabled=true}
}
function notify(text){
  const target=$('#syncNotice')||$('.ba-global');
  if(target){target.textContent=text;target.hidden=!text}
}
const wrap=async fn=>{try{return await fn()}catch(e){throw new Error(message(e))}};
const profileRef=doc(db,'admin','status');
async function prefWrite(show,version){
  return runTransaction(db,async tx=>{
    const current=(await tx.get(profileRef)).data();
    if(version===undefined&&current)return current;
    if(version!==undefined&&current?.version!==version)throw new Error('تغيرت إعدادات الإدارة. أعد المحاولة.');
    const next={showPreviews:show,version:(current?.version||0)+1,updatedAt:serverTimestamp()};
    tx.set(profileRef,next);return next;
  });
}
function showAdmin(){
  if(!user||!mainAdmin)return;
  resetView();
  const own=revision;
  updateAdmin=mountAdmin(admin,{
    email:user.email,members:roster,showPreviews:prefs.showPreviews,
    savePreviews:show=>wrap(async()=>{
      const next=await prefWrite(show,prefs.version);
      if(own===revision&&prefs.version<next.version)prefs=next;
    }),
    saveMember:input=>wrap(async()=>{
      const row=await saveMember(db,input);
      if(own!==revision)return;
      const existing=roster.find(m=>m.email===row.email);
      if(!existing||existing.version<row.version){
        roster=[...roster.filter(m=>m.email!==row.email),row];
        updateAdmin?.(roster,prefs.showPreviews);
      }
    }),
    openBoard:(member,preview)=>wrap(()=>openBoard(member,preview)),logout:()=>logout()
  });
  admin.hidden=false;gate.hidden=true;window.scrollTo(0,0);
  help(admin,{role:"admin",home:true});
}
function modal(title,lines){
  const dialog=document.createElement('dialog');dialog.id='accountDetail';
  const heading=document.createElement('h2');heading.textContent=title;heading.id='accountHeading';
  dialog.setAttribute('aria-labelledby','accountHeading');
  dialog.append(heading);
  for(const line of lines){const p=document.createElement('p');p.dir='auto';p.textContent=line;dialog.append(p)}
  const close=document.createElement('button');close.textContent='إغلاق';close.onclick=()=>dialog.close();
  dialog.append(close);document.body.append(dialog);dialog.onclose=()=>dialog.remove();
  dialog.showModal();return {dialog,close};
}
async function historyFor(workspace,period){
  const {dialog,close}=modal('سجل التعديلات',['جار تحميل السجل…']);
  try{
    const q=query(collection(db,'boards',workspace,'periods',period,'history'),orderBy('version','desc'),limit(40));
    const entries=await getDocsFromServer(q);
    if(!dialog.open)return;
    const dateFormat=new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{timeZone:'Asia/Riyadh',dateStyle:'medium',timeStyle:'short'});
    const list=document.createElement('ol');
    for(const item of entries.docs){
      const {actorRole,updatedAt,op,version}=item.data();
      const row=document.createElement('li');row.value=version;row.textContent=ops[op]+' · '+labels[actorRole];
      const info=document.createElement('small');info.textContent=dateFormat.format(updatedAt.toDate());row.append(info);list.append(row);
    }
    dialog.querySelector('p').textContent=entries.empty?'لا يوجد سجل بعد.':'آخر التعديلات بتوقيت الرياض';
    dialog.insertBefore(list,close);
  }catch(e){dialog.querySelector('p').textContent=message(e)}
}
function asRecords(snapshot){
  return Object.fromEntries(snapshot.docs.map(d=>[d.id,decode(d.data())]));
}
// Templates contain settings only. Removing a template preserves its revision.
function templateBody(body){
  if(body===null)return null;
  if(!Array.isArray(body?.items)||!body.items.length||body.items.length>50)throw new Error('راجع مؤشرات النموذج الاسترشادي.');
  return {cap:body.cap,items:body.items.map(item=>Object.fromEntries(
    ['id','name','unit','target','partial','dir','weight','hint'].filter(k=>Object.hasOwn(item,k)).map(k=>[k,item[k]])
  ))};
}
async function openBoard(member,preview=false){
  const own=revision,oldScreen=screenID;
  const preset=!!(mainAdmin&&member?.preset&&preview);
  const workspace=member?.workspace||'main',role=mainAdmin&&!preview?'admin':member.role;
  const scope=preset?null:collection(db,'boards',workspace,'periods');
  const planScope=scope&&workspace==='main'&&['admin','owner','manager'].includes(role)
    ?collection(db,'boards','main','plans'):null;
  const [records,plans]=await Promise.all([
    scope?getDocsFromServer(scope).then(asRecords):{},
    planScope?getDocsFromServer(planScope).then(asPlans):{}
  ]);
  if(own!==revision||oldScreen!==screenID)return;
  if(mainAdmin&&member&&!preset&&!roster.some(m=>m.email===member.email&&m.version===member.version))throw new Error('تغيرت بيانات العضو. أعد فتح لوحته.');
  resetView();
  const ticket=screenID;
  const cloud={role,preview,preset,workspace,uid:user.uid,name:member?.name||'حتى',email:preset?'':member?.email||user.email,records,plans,
    memberEmail:member?.email,memberVersion:member?.version,
    openTeam:()=>mainAdmin?showAdmin():modal('حسابي',[member.name,labels[role],member.email]),
    openHistory:key=>preset?undefined:historyFor(workspace,key),
    save:(period,op,version,body)=>wrap(async()=>{
      if(ticket!==screenID||own!==revision||preview||preset)throw new Error('الحفظ غير متاح في هذه الشاشة.');
      if(workspace==='main'&&op==='rules'&&(!cloud.records[period]||cloud.plans[period]))
        throw new Error('تعتمد مؤشرات المطعم من الخطة، ثم تقفل الأهداف والأوزان.');
      const saved=await saveRecord(db,cloud,period,op,version,body);
      if(ticket===screenID&&(cloud.records[period]?.version||0)<saved.version)cloud.records[period]=saved;
      notify('');
    }),
    logout:()=>logout()
  };
  if(planScope&&!preview&&['owner','manager'].includes(role)){
    const guard=()=>{
      if(ticket!==screenID||own!==revision||user?.uid!==cloud.uid||auth.currentUser?.uid!==cloud.uid||
        cloud.role!==role||cloud.preview||cloud.preset||cloud.workspace!==workspace)
        throw new Error('تغيرت جلسة الحساب. أعد فتح اللوحة.');
    };
    cloud.savePlan=(period,op,version,payload)=>wrap(async()=>{
      const saved=await savePlan(db,cloud,period,op,version,payload,guard);
      guard();
      if((cloud.plans[period]?.version||0)<saved.plan.version)cloud.plans[period]=saved.plan;
      if(saved.record&&(cloud.records[period]?.version||0)<saved.record.version)cloud.records[period]=saved.record;
      notify('');
      return saved;
    });
  }
  if(!preview&&!preset&&['admin','owner'].includes(role)){
    function guardTemplate(kind){
      if(ticket!==screenID||own!==revision||!user||user.uid!==cloud.uid||auth.currentUser?.uid!==cloud.uid||
        cloud.preview||cloud.preset||cloud.role!==role||!['monthly','annual'].includes(kind))
        throw new Error('النموذج غير متاح في هذه الشاشة.');
    }
    cloud.loadTemplate=kind=>wrap(async()=>{
      guardTemplate(kind);
      const snap=await getDocFromServer(doc(db,'boards',workspace,'templates',kind));
      guardTemplate(kind);
      if(!snap.exists())return {version:0,body:null};
      const {version,body}=snap.data();
      return {version,body:templateBody(body)};
    });
    cloud.saveTemplate=(kind,version,body)=>wrap(async()=>{
      guardTemplate(kind);
      const ref=doc(db,'boards',workspace,'templates',kind);
      const next={version:version+1,body:templateBody(body)};
      return runTransaction(db,async tx=>{
        guardTemplate(kind);
        const snap=await tx.get(ref);
        guardTemplate(kind);
        if(!Number.isSafeInteger(version)||version<0||version!==(snap.exists()?snap.data().version:0))
          throw new Error('تغير النموذج على جهاز آخر. أعد فتح الإعدادات لمراجعة التحديث.');
        tx.set(ref,{...next,updatedAt:serverTimestamp()});
        return next;
      });
    });
  }
  globalThis.BahriCloud=cloud;
  try{await launch(cloud.logout)}catch(e){
    if(ticket===screenID&&mainAdmin){showAdmin();notify('تعذر تحميل اللوحة. أعد المحاولة.');return}
    throw e;
  }
  if(ticket!==screenID)return;
  help(board,{role,preview,personal:workspace!=='main'});
  if(preset)return;
  const listen=(ref,key,read)=>onSnapshot(ref,{includeMetadataChanges:true},snap=>{
    if(ticket!==screenID||snap.metadata.hasPendingWrites)return;
    if(snap.metadata.fromCache){notify('بانتظار الاتصال للتحقق من أحدث البيانات.');return}
    try{
      const next=read(snap),current=cloud[key];
      // Both collections are append/update only. Ignore stale listener events that
      // predate the local transaction result or a newer snapshot.
      let changed=false;
      for(const [period,row] of Object.entries(next)){
        if(!current[period]||row.version>current[period].version){
          current[period]=row;
          changed=true;
        }
      }
      if(changed&&globalThis.BahriRefresh?.()===false)notify('تغيرت البيانات على جهاز آخر. أغلق التعديل وراجع آخر تحديث.');
      else if(!globalThis.BahriBusy?.())notify('');
    }catch{notify('تعذر عرض التحديث الأخير. أعد تحميل اللوحة.')}
  },e=>{if(ticket===screenID)logout(message(e))});
  const stopRecords=listen(scope,'records',asRecords);
  const stopPlans=planScope?listen(planScope,'plans',asPlans):null;
  stopBoard=()=>{stopRecords();stopPlans?.()};
}
function monitor(ref,own,process){
  const error=e=>{if(own===revision)logout(message(e))};
  stops.push(onSnapshot(ref,{includeMetadataChanges:true},async snap=>{
    if(own!==revision||snap.metadata.fromCache||snap.metadata.hasPendingWrites)return;
    try{await process(snap)}catch(e){error(e)}
  },error));
}
async function enter(account){
  clear();const own=revision;
  if(!account){showLogin(pending);pending='';return}
  showLogin('جار التحقق من الصلاحيات…',true);
  if(!account.emailVerified||!account.email||account.email.includes('/'))return logout('استخدم حساب Google ببريد موثق.');
  user={email:account.email.toLowerCase(),uid:account.uid};
  const manager=await isAdmin(db);
  if(own!==revision)return;
  if(manager){
    mainAdmin=true;
    const [initial,team]=await Promise.all([prefWrite(true),getDocsFromServer(collection(db,'members')),import('./admin.js?v=10')]);
    if(own!==revision)return;
    prefs=initial;roster=team.docs.map(m=>m.data());showAdmin();
    monitor(profileRef,own,snap=>{
      if(snap.exists()&&snap.data().version>=prefs.version){prefs=snap.data();updateAdmin?.(roster,prefs.showPreviews)}
    });
    monitor(collection(db,'members'),own,snap=>{
      roster=snap.docs.map(m=>m.data());
      const view=globalThis.BahriCloud;
      if(view?.memberEmail&&!view.preset&&!roster.some(m=>m.email===view.memberEmail&&m.version===view.memberVersion)){
        showAdmin();notify('تغيرت صلاحيات العضو. افتح لوحته مجددا.');
      }else updateAdmin?.(roster,prefs.showPreviews);
    });
    return;
  }
  let membership;
  monitor(doc(db,'members',user.email),own,async snap=>{
    const member=snap.data();
    if(!member?.active)return logout('هذا الحساب غير مفعل في بحري. اختر البريد الذي أضافته الإدارة.');
    if(membership===member.version)return;
    if(membership)return logout('تغيرت بيانات حسابك. سجل الدخول مجددا.');
    membership=member.version;
    await openBoard(member);
  });
}
export async function start(startDashboard){
  launch=startDashboard;
  await setPersistence(auth,browserSessionPersistence);
  const provider=new GoogleAuthProvider();provider.setCustomParameters({prompt:'select_account'});
  login.onclick=async()=>{
    pending='';showLogin('اختر حسابك في نافذة Google',true);
    try{await signInWithPopup(auth,provider)}
    catch(e){
      const msgs={'auth/popup-closed-by-user':'','auth/cancelled-popup-request':'','auth/popup-blocked':'اسمح بالنوافذ المنبثقة لهذا الموقع، ثم أعد المحاولة.','auth/unauthorized-domain':'افتح اللوحة من رابط بحري المعتمد.'};
      if(!auth.currentUser)showLogin(msgs[e.code]??'تعذر تسجيل الدخول. أعد المحاولة من متصفحك.');
    }
  };
  onAuthStateChanged(auth,account=>{const done=enter(account),current=revision;done.catch(e=>{if(current===revision)logout(message(e))})});
  window.addEventListener('pagehide',()=>{admin.hidden=board.hidden=true});
  window.addEventListener('pageshow',event=>{if(event.persisted)location.reload()});
  window.addEventListener('offline',()=>notify('انقطع الاتصال. لن تحفظ التعديلات حتى يعود الإنترنت.'));
  window.addEventListener('online',()=>notify(''));
}
