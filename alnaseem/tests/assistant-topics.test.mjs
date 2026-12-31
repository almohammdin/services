import test from 'node:test';
import assert from 'node:assert/strict';
import {topics,search} from '../assistant-topics.js';

const beds=[{id:'x',number:'5',name:'الوردية'},{id:'y',number:8,name:'ساحة الورد'}];
const opts={admin:true,tab:14,beds};
const first=(q,o=opts)=>search(q,o)[0];

test('guidance follows the current tab, includes all controls and does not mutate caller data',()=>{
 const all=topics(opts);
 assert.equal(new Set(all.map(t=>t.id)).size,31);
 for(const tab of [0,1,2,4,6,7,8,9,11,12,14])assert.equal(topics({...opts,tab})[0].page,tab===1?0:tab);
 for(const row of all){
  assert(row.steps.length&&row.answer&&row.title&&row.keywords);
  assert.doesNotMatch([row.title,row.answer,...row.steps].join(' '),/[:;؛]/);
  assert.equal(first(row.title).id,row.id);
 }
 all[0].steps.length=0;
 assert(topics(opts)[0].steps.length);
 assert.match(first('كيف احول التسجيل الصوتي الى نص').steps.join(' '),/تحويل إلى نص/);
 assert.match(first('كيف اعدل اسم الحوض').steps.join(' '),/اسم الحوض/);
});
test('guest cannot search privileged topics or resolve private bed details',()=>{
 const allowed=['search','finance','team','notes','overview','favorites','tour'].sort();
 for(const admin of [false,undefined,'true']){
  const guest={...opts,admin};
  assert.deepEqual(topics(guest).map(t=>t.id).sort(),allowed);
  for(const t of topics(opts))for(const r of search(t.title,guest)){
   assert(allowed.includes(r.id));assert(!r.bed&&!r.bedQuery);
  }
  for(const q of ['كيف أسوي جرد لحوض ٥','وين اعدل اسم الوردية','كيف أرسل رابط للعامل','تصفير التجريبي','ملاحظات التطوير','استيراد إكسل'])assert.deepEqual(search(q,guest),[],q);
 }
});
test('match a unique bed by supplied name or Arabic, Persian or Western number',()=>{
 for(const [q,id,b] of [
  ['وين اعدل اسم الوردية','renameBed',0],['أبغى أجرد حوض ٥','countBed',0],['ابغى اجرد حوض٥','countBed',0],
  ['كيف أحذف اسم الحوض رقم ۵؟','renameBed',0],['سجل جرد يدوي للحوض 8','manual',1],['اطبع ورقة لحوض ٥','paper',0],
  ['كيف ارسل رابط للعامل لحوض ٥','workerLink',0],['وين ساحة الورد','map',1],['احذف اسم حوض ساحة الورد','renameBed',1],
  ['ابغى جرد الوَرْدِيّه','countBed',0],['كيف اغّير إسم الحوظ ٥','renameBed',0]
 ]){
  const t=first(q);
  assert.equal(t?.id,id,q);assert.equal(t.bedStatus,'matched',q);assert.deepEqual(t.bed,beds[b],q);
 }
});
test('never guesses unknown, duplicate or conflicting beds',()=>{
 for(const [q,status,o] of [
  ['كيف أحذف اسم الحوض','unspecified'],['جرد حوض 99','unknown'],['وين اعدل اسم الشتاء','unknown'],
  ['كيف اعدل اسم الورديه','ambiguous',{...opts,beds:[...beds,{id:'z',number:2,name:'الورديه'}]}],
  ['جرد حوض ٥ و ٨','ambiguous'],['جرد حوض ٥ مع ٨','ambiguous'],['جرد حوض ٥ ساحة الورد','ambiguous'],['جرد حوض ٥','unknown',{admin:true}]
 ]){
  const result=first(q,o);
  assert.equal(result?.bedStatus,status,q);assert(!result.bed);
 }
});
test('Arabic workflow intent, shortcuts and common typos',()=>{
 const pairs={
  renameBed:'كيف أحذف اسم الحوض',countBed:'ابغى اجرد حوض 5',workerLink:'اصدر رابط للعامل',links:'كيف أوقف رابط الجرد',
  approvals:'كيف اعتمد طلب عامل',history:'وين سجل الجرد',inventory:'ابي جرد جديد',manual:'أجرد بنفسي',paper:'اطبع جرد ورقي',
  backup:'النسخ الاحتياطي',trialReset:'كيف أصفر البيانات التجريبية؟',trial:'حذف البيانات الافتراضية من الخريطة',
  tasks:'كيف اسند مهمة صوتية',transfer:'أنقل شتلات من حوض لحوض',missingCount:'ليش ما ظهر الجرد على الخريطة',plantLibrary:'كيف اضيف صورة نبات',
  movements:'تسجيل حركة بيع',balance:'من وين الرصيد',feedback:'ارسل ملاحظة تطوير',import:'ارفع ملف اكسل',
  documents:'ابغى ارفع مستند',map:'وين الخريطه',team:'وين احصل الرواتب',finance:'مقارنة المصروفات',notes:'مراجعة الملاحظات',
  overview:'الرجوع للرئيسية',search:'ابحث عن باركود',tour:'الجولة التعريفية',favorites:'كيف اثبت المفضلة'
 };
 for(const [id,q] of Object.entries(pairs))assert.equal(first(q)?.id,id,q);
 for(const q of ['','  ؟','ما ادري','طقس اليوم','اختبار البرمجة'])assert.deepEqual(search(q,opts),[],q);
});

import {route} from '../assistant-routes.js';
test('questions from the nursery resolve to the task and never confuse another farm',()=>{
 for(const [query,id] of [
  ['وين تعريف الأحواض','renameBed'],['وين الجرد اللي أرسله العامل؟','approvals'],
  ['كيف أحسب الطول في العرض','mixedCount'],['كيف أجرد أكثر من سمك','mixedCount'],
  ['كيف أغير اسم الوردية','renameBed']
 ])assert.equal(first(query)?.id,id,query);
 assert.equal(first('جرد حوض 5 بمزرعة ثانية')?.bed,undefined);
 assert.equal(first('جرد حوض 5 مزرعة ثانية')?.bed,undefined);
 assert.equal(first('كيف أغير اسم المستخدم'),undefined);
});
test('every subject has a destination, with no destructive action as an automatic step',()=>{
 const bed={id:'main-5',number:'5',name:'نموذج'};
 for(const topic of topics(opts)){
  const plan=route(topic.id,bed);
  assert.ok(plan?.label,topic.id);
  if(topic.id==='tour')continue;
  assert.ok(plan.steps.at(-1).stop,topic.id);
  for(const item of plan.steps.filter(s=>!s.stop))assert.doesNotMatch(item.selector,/submit|confirm|reset|revoke|delete|approve|save|remove/);
 }
 assert.equal(route('unknown'),null);
 for(const id of ['renameBed','countBed']){
  assert.equal(route(id),null);
  assert.equal(route(id,{id:'main-1',number:'2'}),null);
  assert.equal(route(id,{id:'main-X',number:'X'}),null);
 }
});
