import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {runInNewContext} from 'node:vm';

const source=readFileSync(new URL('../task-writer.js',import.meta.url),'utf8');
function load(userAgent='',maxTouchPoints=0){
 const window={navigator:{userAgent,maxTouchPoints}};
 runInNewContext(source,{window});
 return window.NaseemTaskWriter;
}
const {draft,digest,links,late}=load();
const today='2027-01-01';
const task={work:'تجهيز حوض 2',owner:'باسم',due:'2026-12-31',state:'open'};

test('overdue uses supplied Riyadh calendar date, excludes completed, undated and invalid records',()=>{
 assert.equal(late(task,today),true);
 assert.equal(late({...task,state:'doing'},today),true);
 assert.equal(late({...task,state:'done'},today),false);
 for(const due of [today,'2027-01-02','','2026-02-30','2026-13-30','2026-01-02T13:00:00Z',undefined]){
  assert.equal(late({...task,due},today),false);
 }
});

test('each intent has two concise versions addressed to the owner',()=>{
 for(const [changes,intent] of [
  [{},'تذكير'],[{due:today},'تكليف'],[{due:'',state:'doing'},'متابعة'],
  [{state:'blocked'},'حل عائق'],[{state:'done',messages:[{text:'تأخر المورد'}]},'شكر'],[{messages:[{text:'تسرب المياه'}]},'حل عائق']
 ]){
  const subject={...task,...changes},a=draft(subject,today),b=draft(subject,today,1);
  assert.notEqual(a.text,b.text);
  for(const result of [a,b]){
   assert.equal(result.intent,intent);
   assert.match(result.text,/يا باسم/);
   assert.match(result.text,/تجهيز حوض 2/);
   assert.doesNotMatch(result.text,/undefined|null/);
  }
 }
 assert.match(draft(task,today).text,/31\/12\/2026/);
 assert.match(draft({...task,due:today},today).text,/اليوم/);
 for(const work of ['تكليف صوتي','مهمة بالصور']){
  assert.match(draft({...task,work,due:''},today).text,/منصة النسيم/);
 }
});

test('latest written update chooses a topic without disclosing its words, author or files',()=>{
 const delay={text:'المضخة إلى الآن ما وصلت والمورد يقول يحتاج يومين. جواله 0555555555',by:'كاتب خاص'};
 const photo={files:[{name:'خاص.jpg'}]};
 const subject={...task,work:'إصلاح المضخة',messages:[{text:'تسرب في المحبس'},delay,photo]};
 const result=draft(subject,today);
 assert.equal(result.intent,'حل عائق');
 assert.match(result.text,/وصول الطلب/);
 assert.doesNotMatch(result.text,/يومين|05555|خاص|المحبس/);
 subject.messages.push({text:'تم حل المشكلة'});
 assert.equal(draft(subject,today).intent,'تذكير');
 assert.match(draft({...task,work:'تسرب مياه الري'},today).text,/سبب العطل/);
 assert.match(draft({...task,work:'جرد الحوض',messages:[{text:'الكميّة غير مطابِقة'}]},today).text,/الكمية الفعلية/);
});

test('local classifier recognizes unseen dialect variations and rejects weak evidence',()=>{
 const draftFor=text=>draft({...task,due:'',state:'doing',messages:[{text}]},today);
 for(const [text,request] of [
  ['الدينمو خربان من أمس',/عودة التشغيل/],
  ['للآن الشغل واقف على توقيع المشرف',/اعتماد/],
  ['الطلبية عالقة عند الموزع من أمس',/وصول الطلب/],
  ['الأرقام مو متطابقة معنا',/الكمية الفعلية/],
  ['الفريق ما يكفي اليوم',/كم شخص/]
 ]){
  assert.equal(draftFor(text).intent,'حل عائق');
  assert.match(draftFor(text).text,request);
 }
 assert.match(draftFor('باقي لنا شوي ونخلص').text,/على التحديث/);
 for(const text of ['مكينة','سأعود للموقع مساء','تمت صيانة الدينمو الخربان']){
  assert.equal(draftFor(text).intent,'متابعة');
 }
 assert.equal(draftFor('ما تم حل المشكلة').intent,'حل عائق');
});

test('completion report asks for confirmation without changing the task or assuming partial work is done',()=>{
 const subject={...task,messages:[{text:'تَمَّ التَنْفِيذ بحمد الله'}]};
 const report=draft(subject,today);
 assert.equal(report.intent,'متابعة');
 assert.match(report.text,/هل نغلق/);
 assert.equal(subject.state,'open');
 for(const text of ['ما خلصنا الشغل بالكامل','متى تم التنفيذ؟','تم التنفيذ جزئيا','تم تنفيذ جزء من المهمة','خلصنا نصف الشغل']){
  const response=draft({...subject,messages:[{text}]},today);
  assert.doesNotMatch(response.text,/نغلق/);
 }
});

test('digest orders only overdue work by due date and omits the underlying conversation',()=>{
 const tasks=[{...task,messages:[{text:'رقم جوال خاص'}],note:'داخلي'},
  {...task,work:'منتهية',state:'done'},{...task,work:'مجدولة',due:today},
  {...task,work:'جرد\nحوض 3',due:'2026-12-11',owner:'خالد'}];
 const result=digest(tasks,today);
 assert.match(result,/جرد حوض 3.*خالد.*11\/12\/2026\n.*تجهيز حوض 2.*باسم.*31\/12\/2026/);
 assert.match(result,/01\/01\/2027/);
 assert.doesNotMatch(result,/خاص|داخلي|منتهية|مجدولة/);
 assert.equal(tasks[0].owner,'باسم');
 assert.match(digest([],today),/لا توجد/);
});

test('WhatsApp chooser links preserve Arabic, line breaks and special characters without specifying a recipient',()=>{
 const message='فحص حوض #1 & + 2\n🌱 50% ?phone=1234';
 const {native,universal}=links(message);
 assert.ok(native.startsWith('whatsapp://send?text='));
 assert.ok(universal.startsWith('https://wa.me/?text='));
 for(const url of [native,universal]){
  assert.deepEqual([...new URL(url).searchParams],[['text',message]]);
 }
 for(const ua of ['Macintosh; Intel Mac OS X','Windows NT 10.0']){
  assert.equal(load(ua).links(message).preferred,native);
 }
 for(const ua of ['iPhone','Android','Macintosh','Linux']){
  assert.equal(load(ua,5).links(message).preferred,universal);
 }
 assert.doesNotThrow(()=>links(message+'\ud83d'));
});
