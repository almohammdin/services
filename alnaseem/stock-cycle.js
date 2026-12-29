import {isTrial} from './move/model.js?v=3';

// The original documents keep their revision history. One encrypted decision
// changes which revisions are shown across the workspace.
export const cycleId='z_n11_b_d96777a608d0423f801e69fddeab740d';
const kinds=new Set(['count','move','paper','paperEntry','draft','workbookSite','importSheet']);
const scoped=r=>!!r&&kinds.has(r.kind);
const indexed=new WeakMap(),busy=new WeakSet();
const copy=value=>JSON.parse(JSON.stringify(value));
const revision=r=>r.rev??0;

export function visible(records,record){
 if(!scoped(record))return record;
 const state=records.get(cycleId);
 if(!state||state.kind!=='stockCycle'||!Object.hasOwn(state.hidden,record.id)||
    state.hidden[record.id]!==revision(record))return record;
 if(!indexed.has(state))indexed.set(state,new Map(state.overrides.map(row=>[row.id,row])));
 return indexed.get(state).get(record.id);
}

const invalid='تعذر التحقق من النسخة الاحتياطية. لم يتم تبديل الأرصدة.';
const conflict='تغيّر الجرد أو الحركات أثناء العملية. حدّث البيانات وأعد المحاولة.';
function check(ok,message=invalid){if(!ok)throw Error(message)}

function validate(data){
 check(data&&Array.isArray(data.records)&&Array.isArray(data.balances)&&typeof data.today==='string');
 const seen=new Set();
 for(const row of data.records){
  check(scoped(row)&&typeof row.id==='string'&&row.id&&row.id!==cycleId&&!seen.has(row.id)&&
   Number.isSafeInteger(revision(row))&&revision(row)>=0);
  seen.add(row.id);
 }
 return data;
}

// Trial rows can share a document with real observations.
function withoutTrial(record){
 if(isTrial(record)||isTrial(record.form))return;
 const trim=r=>{
  if(!Array.isArray(r.rows))return r;
  const rows=r.rows.filter(row=>!isTrial(row));
  return rows.length===r.rows.length?r:{...r,rows};
 };
 const out=trim(record);
 return out.form?{...out,form:trim(out.form)}:out;
}

function projection(records,target){
 const wanted=new Map(target.map(row=>[row.id,row]));
 const hidden=Object.create(null),overrides=[];
 for(const row of records.values()){
  if(!scoped(row))continue;
  const restored=wanted.get(row.id);
  if(restored){
   check(restored.kind===row.kind);
   wanted.delete(row.id);
   // A subsequent edit should advance the real storage revision. The next
   // revision automatically supersedes this overlay, even on another device.
   const view={...restored,rev:revision(row)};
   if(JSON.stringify(view)===JSON.stringify(row))continue;
   overrides.push(view);
  }
  hidden[row.id]=revision(row);
 }
 check(!wanted.size);
 return {hidden,overrides};
}

export function cycleIO({active,ready,refresh,get,put,snapshot,changed,uid,hash,today,session,storePayload,loadPayload}){
 const header=({id,updated,manual,count,today})=>({id,updated,manual,count,today});
 const list=()=>[...get().values()].filter(r=>r.kind==='stockBackup').map(header)
  .sort((a,b)=>b.updated.localeCompare(a.updated)||b.id.localeCompare(a.id));
 const assertActive=()=>check(active(),'أعد فتح قسم المخزون.');
 async function synchronized(){
  assertActive();
  check(await ready(),'انتظر اكتمال مزامنة الجرد والحركات ثم أعد المحاولة.');
  assertActive();
 }
 const stamp=()=>JSON.stringify([...get().values()].filter(r=>scoped(r)||r.id===cycleId)
  .map(r=>[r.id,revision(r),r.token]).sort(([a],[b])=>a.localeCompare(b)));
 const digest=(id,data)=>hash(['stock-backup-v1',id,data]);
 async function read(id){
  assertActive();
  const saved=get().get(id);
  check(saved?.kind==='stockBackup'&&saved.payload&&saved.digest);
  const data=validate(await loadPayload(saved.payload));
  check(saved.count===data.records.length&&saved.today===data.today&&saved.digest===await digest(id,data));
  assertActive();
  return copy(data);
 }
 async function locked(job){
  assertActive();
  check(!busy.has(session),'هناك عملية نسخ أو استعادة قيد التنفيذ.');
  busy.add(session);
  try{
   await refresh();
   await synchronized();
   const state=get().get(cycleId);
   check(!state||state.kind==='stockCycle');
   return await job(stamp());
  }finally{busy.delete(session)}
 }
 async function save(manual,start,dailyId){
  const data=validate(copy(await snapshot()));
  const current=get(),actual=[...current.values()].filter(scoped).map(r=>visible(current,r)).filter(Boolean);
  const rows=new Map(actual.map(r=>[r.id,r]));
  check(rows.size===data.records.length&&data.records.every(r=>JSON.stringify(r)===JSON.stringify(rows.get(r.id))),conflict);
  const id=dailyId||'z_n11_b_'+uid();
  check(/^z_n11_b_[a-f0-9]{32}$/.test(id)&&id!==cycleId&&!current.has(id));
  const checksum=await digest(id,data);
  const payload=await storePayload(data);
  const record={kind:'stockBackup',id,updated:new Date().toISOString(),manual:!!manual,
   count:data.records.length,today:data.today,payload,digest:checksum};
  await synchronized();
  check(stamp()===start,conflict);
  await put(record,0);
  // Verify the encrypted payload through the same loader used for restore.
  const verified=await read(id);
  return {saved:header(record),verified};
 }
 const create=({manual=true}={})=>locked(async start=>{
  const existing=!manual&&list().find(h=>h.today===today());
  if(existing)return existing;
  const dailyId=manual?'':'z_n11_b_'+await hash(['stock-daily-v1',today()]);
  const {saved}=await save(manual,start,dailyId);
  await changed();
  return saved;
 });
 const switchView=(scope,id)=>locked(async start=>{
  check(['all','trial','restore'].includes(scope),'حدد نطاق التصفير.');
  const restored=scope==='restore'?await read(id):null;
  const {saved,verified}=await save(false,start);
  const target=restored?restored.records:scope==='trial'?verified.records.map(withoutTrial).filter(Boolean):[];
  await refresh();
  await synchronized();
  check(stamp()===start,conflict);
  const current=get(),base=current.get(cycleId)?.rev||0;
  const state={kind:'stockCycle',id:cycleId,updated:new Date().toISOString(),today:today(),
   scope,previous:saved.id,restored:id||'',...projection(current,target)};
  await put(state,base);
  await changed();
 });
 return {list,create,read,restore:id=>switchView('restore',id),reset:scope=>switchView(scope)};
}
