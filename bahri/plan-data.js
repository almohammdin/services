// Planning is separate from actual results. The two documents are joined only at approval.
import {doc,runTransaction,serverTimestamp} from 'https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js';
import {decode} from './data.js?v=6';

const validPeriod=p=>typeof p==='string'&&/^20\d\d(?:-(?:0[1-9]|1[0-2]))?$/.test(p);
const changed='تغيرت الخطة. أعد فتح الفترة لمراجعة آخر تحديث.';
const unavailable='هذه الخطوة غير متاحة لحسابك أو في المرحلة الحالية.';
const check=(ok,text='راجع بيانات الخطة.')=>{if(!ok)throw new Error(text)};
const number=(v,max=999999999999)=>Number.isFinite(v)&&v>=0&&v<=max&&Number(v.toFixed(2))===v;
const fixedUnits={sales:'sales',profit:'ratio',food:'ratio',labor:'ratio',fees:'ratio',quality:'pct',reports:'pct',plan:'pct'};
const states={send:'directions',draft:'draft',propose:'review',return:'returned',approve:'approved'};
const canWrite=(role,status,version)=>role==='owner'
  ? ['directions','returned','approved'].includes(status)||(status==='review'&&version===1)
  : role==='manager'&&['draft','review'].includes(status);

function validateDirections(list){
  check(Array.isArray(list)&&list.length>=1&&list.length<=12,'أدخل من 1 إلى 12 توجها.');
  for(const s of list)check(typeof s==='string'&&s.trim()&&s===s.trim()&&s.length<=240,'اكتب كل توجه في 240 حرفا أو أقل.');
  check(new Set(list).size===list.length,'احذف التوجه المكرر.');
}

function validateItems(period,directions,items,draft){
  check(Array.isArray(items)&&items.length<=20&&(draft||items.length>0),'أضف مؤشرا لكل توجه، بحد أقصى 20 مؤشرا.');
  const topics=new Set(),ids=new Set(),names=new Set();
  for(const row of items){
    check(row&&typeof row==='object'&&Object.keys(row).length===8);
    const {id,name,unit,dir,target,partial,hint,topic}=row;
    check(Number.isInteger(topic)&&topic>=0&&topic<directions.length,'اربط كل مؤشر بتوجه من القائمة.');
    check(typeof id==='string'&&/^[a-zA-Z][a-zA-Z0-9_-]{0,60}$/.test(id)&&!ids.has(id)&&
      (period.length===4||!id.startsWith('annual')),'راجع المؤشرات المكررة ومصدر كل مؤشر.');
    check(typeof name==='string'&&name===name.trim()&&name.length<=42&&(draft||name.length>0),'اكتب اسم كل مؤشر في 42 حرفا أو أقل.');
    check(draft||!names.has(name),'استخدم اسما مختلفا لكل مؤشر.');
    check(['min','max'].includes(dir)&&['sales','money','count','ratio','pct'].includes(unit)&&
      (Object.hasOwn(fixedUnits,id)?fixedUnits[id]===unit:unit!=='sales'),'راجع وحدة القياس ونوع الهدف.');
    const max=unit==='pct'?100:999999999999;
    check((draft&&target===null)||number(target,max),'حدد مستهدفا صالحا لكل مؤشر.');
    check(partial===null||number(partial,max),'راجع حد النصف للمؤشر.');
    check(draft||partial===null||(dir==='min'?partial<target:partial>target),'اجعل حد النصف أسهل من المستهدف.');
    check(typeof hint==='string'&&hint.length<=300,'اختصر شرح المؤشر إلى 300 حرف أو أقل.');
    ids.add(id);topics.add(topic);names.add(name);
  }
  if(!draft){
    check(topics.size===directions.length,'أضف مؤشرا لكل توجه قبل رفع المقترح.');
    check(ids.has('sales')||!items.some(i=>i.unit==='ratio'),'أضف مؤشر المبيعات لحساب النسب المالية.');
  }
}

function validatePlan(period,d){
  check(validPeriod(period)&&Number.isSafeInteger(d?.version)&&d.version>0&&d.version<1000000000);
  check(canWrite(d.actorRole,d.status,d.version));
  check(typeof d.feedback==='string'&&d.feedback.length<=500&&(d.status!=='returned'||d.feedback.trim()),
    'اكتب ملاحظة للمدير التنفيذي في 500 حرف أو أقل.');
  validateDirections(d.directions);
  if(d.status==='directions'){
    check(Array.isArray(d.items)&&!d.items.length&&d.feedback==='');
  }else validateItems(period,d.directions,d.items,d.status==='draft');
}

// Return only validated business fields, not authentication or SDK objects.
function visible(d){
  const {version,status,directions,items,feedback,actorRole}=d;
  return {version,status,directions,items,feedback,actorRole};
}
export function asPlans(snapshot){
  const plans={};
  for(const entry of snapshot.docs){
    const key=entry.id;
    if(!validPeriod(key))continue;
    const value=entry.data();
    try{
      validatePlan(key,value);
      plans[key]=visible(value);
    }catch{
      // A malformed record must not prevent access to unrelated periods.
      plans[key]={version:Number.isSafeInteger(value?.version)?value.version:0,status:'invalid',directions:[],items:[],feedback:''};
    }
  }
  return plans;
}

function nextStep(period,op,previous,uid,role,payload){
  const status=states[op],prior=previous?.status;
  const plan={version:(previous?.version||0)+1,updatedAt:serverTimestamp(),actor:uid,actorRole:role,status,
    directions:previous?.directions||[],items:previous?.items||[],feedback:previous?.feedback||''};
  if(!previous||op==='send'){
    check(!previous||prior==='directions',unavailable);
    check(Array.isArray(payload?.directions));
    plan.directions=payload.directions.map(s=>typeof s==='string'?s.trim():s);
  }
  if(op==='draft'||op==='propose'){
    check(!previous||['directions','draft','returned'].includes(prior),unavailable);
    check(Array.isArray(payload?.items));
    // Accept only proposal fields, never weights, money caps, notes or actual results.
    plan.items=payload.items.map(({id,name,unit,dir,target,partial,hint,topic})=>({
      id,name:typeof name==='string'?name.trim():name,unit,dir,target:target??null,
      partial:partial??null,hint:hint??'',topic
    }));
  }else if(op!=='send'){
    check(prior==='review',unavailable);
    if(op==='return')plan.feedback=typeof payload?.feedback==='string'?payload.feedback.trim():'';
  }
  validatePlan(period,plan);
  return plan;
}

function approve(tx,periodRef,plan,{cap,weights}){
  check(number(cap,99999999),'أدخل سقف الحافز أو اكتب 0 إذا لم يوجد حافز.');
  check(Array.isArray(weights)&&weights.length===plan.items.length&&weights.every(w=>number(w,100)&&w>0)&&
    weights.reduce((total,w)=>total+Math.round(w*100),0)===10000,'حدد وزنا لكل مؤشر بحيث يكون المجموع 100%.');
  // Derive every KPI from the proposal read by this transaction, never from the approver's form.
  const items=plan.items.map(({topic,...item},i)=>({...item,weight:weights[i]}));
  const log={version:1,op:'rules',actor:plan.actor,actorRole:plan.actorRole,updatedAt:plan.updatedAt};
  const period={...log,rules:{cap,items},results:{items:[]},status:'draft'};
  const record=decode(period);
  tx.set(periodRef,period);
  tx.set(doc(periodRef,'history','1'),log);
  return record;
}

export async function savePlan(db,cloud,period,op,version,body,guard){
  const {uid,role}=cloud;
  check(validPeriod(period)&&Object.hasOwn(states,op)&&Number.isSafeInteger(version)&&version>=0);
  check(!cloud.preview&&!cloud.preset&&cloud.workspace==='main'&&uid&&canWrite(role,states[op],version+1),unavailable);
  const payload=structuredClone(body);
  const ref=doc(db,'boards','main','plans',period),periodRef=doc(db,'boards','main','periods',period);
  const year=period.length===4?null:doc(db,'boards','main','periods',period.slice(0,4));
  return runTransaction(db,async tx=>{
    guard();
    const [planSnap,recordSnap,yearSnap]=await Promise.all([tx.get(ref),tx.get(periodRef),year?tx.get(year):null]);
    guard();
    const previous=planSnap.data();
    check((previous?.version??0)===version&&!recordSnap.exists(),changed);
    check(!yearSnap?.exists()||yearSnap.data().status==='draft','العام مقفل أو بانتظار الاعتماد. أعد فتحه أولا.');
    if(previous)validatePlan(period,previous);
    const next=nextStep(period,op,previous,uid,role,payload);
    const result={plan:visible(next)};
    if(op==='approve')result.record=approve(tx,periodRef,next,payload||{});
    tx.set(ref,next);
    return result;
  });
}
