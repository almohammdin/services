// Firebase web client. The database, not the URL, authorizes every request.
import {doc, collection, getDocFromServer, runTransaction, serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
const changed='تغيرت البيانات على جهاز آخر. أعد فتح الفترة لمراجعة التحديثات.';
function check(condition,msg='تحقق من صحة البيانات المدخلة.'){if(!condition)throw new Error(msg)}
export function message(e) {
  if(!e?.code&&/^[\u0600-\u06ff]/.test(e?.message||''))return e.message;
  if(e?.code==='permission-denied')return 'تغيرت الصلاحيات أو حالة الفترة. أعد فتح اللوحة.';
  return 'تعذر الاتصال بقاعدة بحري. تحقق من الإنترنت وحاول مجددا.';
}
export async function isAdmin(db) {
  try{await getDocFromServer(doc(db,'admin','status'));return true}
  catch(e){if(e.code==='permission-denied')return false;throw e}
}
export async function saveMember(db,{name,email,role,active,version}) {
  name=name.trim();email=email.trim().toLowerCase();
  check(/^[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}$/.test(email)&&email.length<=254,'تحقق من بريد حساب Google.');
  check(name&&name.length<=100&&['owner','manager','employee','viewer'].includes(role)&&typeof active==='boolean');
  const ref=doc(db,'members',email);
  return runTransaction(db,async tx=>{
    const old=(await tx.get(ref)).data();
    check((old?.version||0)===version,'تغير سجل الفريق. راجع قائمة الأعضاء.');
    const workspace=old?.workspace||(role==='employee'?doc(collection(db,'boards')).id:'main');
    check((role==='employee')===(workspace!=='main'),'نوع اللوحة مرتبط بحساب العضو.');
    const row={name,email,role,active,version:version+1,workspace,updatedAt:serverTimestamp()};
    tx.set(ref,row);return row;
  });
}
const safeNumber=(v,min=0,max=999999999999)=>Number.isFinite(v)&&v>=min&&v<=max&&Number(v.toFixed(2))===v;
function answer(input,goal){
  const v=input?.value, min=goal.id==='profit'?-999999999999:0, max=goal.unit==='pct'?100:999999999999;
  return {value:safeNumber(v,min,max)?v:null, note:typeof input?.note==='string'?input.note.slice(0,550):'', decision:input?.decision===true};
}
export function decode(row) {
  const {rules,results,version,status,updatedAt}=row;
  const observations=new Map();
  for(const entry of results.items)if(typeof entry?.id==='string'){
    observations.set(entry.id,observations.has(entry.id)?null:entry);
  }
  const items=rules.items.map(g=>{
    check(/^[a-zA-Z][a-zA-Z0-9_-]{0,60}$/.test(g.id)&&typeof g.name==='string'&&g.name.trim()&&
      safeNumber(g.weight,.01,100)&&safeNumber(g.target)&&
      (g.partial==null||safeNumber(g.partial))&&['min','max'].includes(g.dir),'تحتاج إعدادات المؤشرات إلى مراجعة.');
    const {id,name,unit,dir,target,partial,weight}=g;
    return {id,name,unit,dir,target,partial:partial??null,weight,hint:typeof g.hint==='string'?g.hint:'',
      ...answer(observations.get(id),g)};
  });
  return {body:{items,cap:rules.cap},status,version,updated_at:updatedAt?.toDate?.()?.toISOString()||null};
}
const states={rules:'draft',results:'draft',submit:'submitted',return:'draft',close:'closed',reopen:'draft'};
export async function saveRecord(db,cloud,period,op,version,body){
  check(!cloud.preview&&!cloud.preset,'المعاينة للعرض فقط.');
  check(Object.hasOwn(states,op)&&/^20\d\d(-(0[1-9]|1[0-2]))?$/.test(period));
  const annual=period.length===4,workspace=cloud.workspace;
  const ref=doc(db,'boards',workspace,'periods',period);
  const monthVersions=annual?Object.fromEntries(Object.entries(cloud.records).map(([k,v])=>[k,v.version])):{};
  return runTransaction(db,async tx=>{
    const old=(await tx.get(ref)).data();
    check((old?.version||0)===version,changed);
    const rules=op==='rules'?body:old?.rules;
    const results=op==='results'?body:old?.results||{items:[]};
    check(rules?.items?.length>0&&rules.items.length<=50&&safeNumber(rules.cap,0,99999999));
    const log={version:version+1,actor:cloud.uid,actorRole:cloud.role,op,updatedAt:serverTimestamp()};
    const next={...log,status:states[op],rules,results};
    const record=decode(next);
    check(record.body.items.reduce((s,g)=>s+Math.round(g.weight*100),0)===10000&&
      new Set(record.body.items.map(g=>g.id)).size===record.body.items.length,'راجع المؤشرات ومجموع الأوزان.');
    if(op==='submit'||op==='close'){
      let evaluated=record.body;
      if(annual){
        const months={};
        const ids=Array.from({length:12},(_,i)=>period+'-'+String(i+1).padStart(2,'0'));
        await Promise.all(ids.map(async k=>{
          const month=(await tx.get(doc(db,'boards',workspace,'periods',k))).data();
          check(month?.status==='closed'&&month.version===monthVersions[k],changed);
          months[k]=decode(month).body;
        }));
        const summary=BahriYear.summarize(period,k=>months[k],{personal:workspace!=='main'});
        check(summary.count===12,'راجع نتائج الأشهر أولا.');
        evaluated=BahriYear.hydrate(evaluated,summary);
      }
      check(!Bahri.calculate(evaluated).missing,'أكمل النتائج الناقصة.');
    }
    tx.set(ref,next);
    tx.set(doc(ref,'history',String(log.version)),log);
    return record;
  });
}
