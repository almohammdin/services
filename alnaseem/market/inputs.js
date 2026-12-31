import {header,parseHistory} from './history.js?v=1';

export const esc = s => String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'})[c]);
export const fold = text => String(text??'').normalize('NFKC').toLowerCase().replace(/[أإآ]/g,'ا')
 .replace(/[\u064b-\u065fـ\u200e\u200f]/g,'').replace(/ة/g,'ه').replace(/\s+/g,' ').trim();
export function linkURL(value){
 try{
  const u=new URL(value);
  if(u.protocol==='https:'&&!u.username&&!u.password)return u.href;
 }catch{}
 return '';
}
const field=(label,key,value='',attrs='',type='text')=>'<label>'+label+'<input name="'+key+'" type="'+type+
 '" value="'+esc(value)+'" '+attrs+'></label>';
const numeric=(label,key,value,min,max,step='any',attrs='')=>field(label,key,value,
 'min="'+min+'" max="'+max+'" step="'+step+'" '+attrs,'number');
const optional=(data,k)=>data.get(k)===''?null:Number(data.get(k));
const info=s=>'<p class="mp-muted mp-wide">'+s+'</p>';
const choice=(k,label,list,value)=>'<label>'+label+'<select name="'+k+'" required>'+list.map(([id,t])=>
 '<option value="'+esc(id)+'" '+(value===id?'selected':'')+'>'+esc(t)+'</option>').join('')+'</select></label>';

export function edit(dialog,io,state,kind,{row,source,old,done}={}){
 const {today,catalog}=state;
 const label=item=>[item.name,io.label(item)].filter(Boolean).join(' · ');
 const current=old||{};
 let title='',body='',submit='حفظ',read,init;
 if(kind==='plan'){
  const p=row.plan||{};
  title='تجهيز '+label(row.item);
  body=info('تخص هذه القيم مقاس النبات المحدد. أدخل نتيجة دفعات سابقة أو اترك الحقل فارغا.')+
   numeric('مدة التجهيز بالأيام','lead',p.lead,0,3650,1)+
   numeric('نسبة النجاح في الموعد %','yieldPct',p.yieldPct,0.01,100,0.01)+
   '<details class="mp-wide"><summary>الجدوى لكل متر مربع</summary><div class="mp-fields">'+
   info('بالريال. التكلفة لكل وحدة تبدأ بها، وسعر البيع للوحدة المقبولة. يشمل وقت الإشغال كامل دورة التجهيز.')+
   numeric('سعر البيع','price',p.price,0,1e8,0.01)+numeric('التكلفة المتغيرة','cost',p.cost,0,1e8,0.01)+
   numeric('وحدات البداية لكل م²','density',p.density,0.001,1e6)+'</div></details>';
  read=data=>({kind,item:row.item,...Object.fromEntries(['lead','yieldPct','price','cost','density'].map(k=>[k,optional(data,k)]))});
 }else if(kind==='order'){
  title=old?'تعديل المتبقي من أمر الشراء':'أمر شراء مؤكد';
  const options=catalog.map((item,i)=>[i,label(item)]);
  const initial=old?.item||row?.item;
  const selected=initial?catalog.findIndex(i=>io.key(i)===io.key(initial)):-1;
  body=info('سجل المتبقي للتوريد بعد خصم المسلم والمحجوز لهذا الطلب. حدّث المتبقي عند التسليم أو الحجز.')+
   (source||old?.sourceTitle?info('مرتبط بـ '+esc(source?.title||old.sourceTitle)):'')+
   (old?info('المرجع '+esc(old.ref)+' · '+esc(label(old.item))):
   field('رقم الأمر أو البند','ref','','required maxlength="90"')+
   field('تصفية الأصناف','filter','','maxlength="90" placeholder="اسم النبات أو المقاس"')+
   '<div class="mp-wide">'+choice('sku','الصنف والمقاس',[['','اختر الصنف والمقاس'],...options],selected<0?'':selected)+'</div>')+
   numeric('المتبقي غير المحجوز','qty',current.qty,0.0001,9999999999,0.0001,'required')+
   field('موعد التسليم','deadline',current.deadline,'required min="'+today+'"','date')+
   '<label class="mp-wide mp-check"><input type="checkbox" required> تحققت من أمر الشراء والكمية المتبقية</label>';
  init=f=>{
   if(old)return;
   const select=f.elements.sku;
   f.elements.filter.oninput=e=>{
    const q=fold(e.target.value);
    select.replaceChildren(new Option('اختر الصنف والمقاس',''));
    for(const [id,t] of options)if(fold(t).includes(q))select.add(new Option(t,id));
    if(select.length===2)select.selectedIndex=1;
   };
  };
  read=data=>{
   const item=old?.item||catalog[Number(data.get('sku'))],ref=old?.ref||data.get('ref').trim(),qty=Number(data.get('qty'));
   if(!ref||!item)throw Error('تحقق من المرجع والصنف.');
   if(!io.area(item)&&!Number.isInteger(qty))throw Error('عدد الشتلات يجب أن يكون صحيحا.');
   return {kind,item,ref,qty,deadline:data.get('deadline'),sourceId:source?.id||old?.sourceId||'',sourceTitle:source?.title||old?.sourceTitle||''};
  };
 }else if(kind==='history'){
  title='استيراد مبيعات الأصناف';
  body=info('يوم واحد لكل صف ومقاس، بإجمالي جميع المواقع دون التوريد الداخلي. انسخ من جدول أو اختر ملف CSV بترميز UTF-8.')+
   '<code class="mp-wide">'+esc(header)+'</code>'+
   info('رتّب التاريخ بصيغة YYYY-MM-DD ثم انسخ أسماء الأصناف والمقاسات كما تظهر في الحركة. اترك المقاس غير المسجل فارغا.')+
   '<input class="mp-wide" type="file" name="file" accept=".csv,.tsv,.txt">'+
   '<textarea class="mp-wide" rows="5" aria-label="صفوف المبيعات" name="input" required maxlength="1000000" placeholder="'+esc(header)+'"></textarea>'+
   '<output class="mp-wide"></output>'+info('يحفظ سجل التحليل منفصلا عن المخزون. الأولوية لحركات النسيم في يوم الصنف نفسه. الحفظ يستبدل الاستيراد السابق بالكامل.')+
   '<label class="mp-wide mp-check" hidden><input type="checkbox" name="approved"> راجعت الملخص وأوافق على حفظ الاستيراد</label>';
  submit='معاينة';
  let rows;
  init=f=>{
   const area=f.elements.input;
   area.oninput=()=>{rows=null;f.querySelector('output').textContent='';f.elements.approved.checked=false;f.elements.approved.parentNode.hidden=true;f.querySelector('[type=submit]').textContent='معاينة'};
   f.elements.file.onchange=async e=>{
    const file=e.target.files[0];if(!file)return;
    area.value='';area.oninput();
    try{if(file.size>1000000)throw Error();area.value=await file.text();area.oninput()}
    catch{f.querySelector('[role=alert]').textContent='تعذر فتح الملف. الحد الأقصى 1 ميغابايت.'}
   };
  };
  read=(data,f)=>{
   if(!rows){
    const parsed=parseHistory(data.get('input'),{...io,today,catalog});
    const skus=new Set(parsed.map(m=>io.key(m.item))),dates=parsed.map(m=>m.date).sort();
    const {ignored}=state.merge(parsed);
    f.querySelector('output').textContent=skus.size+' صنف ومقاس · '+dates[0]+' إلى '+dates.at(-1)+
     ' · '+(parsed.length-ignored)+' حركة للتحليل · '+ignored+' مستبعدة لتداخلها مع السجل';
    if(ignored===parsed.length)throw Error('كل الحركات موجودة في سجل النسيم. لم يحفظ الملف.');
    rows=parsed;f.elements.approved.parentNode.hidden=false;
    f.querySelector('[type=submit]').textContent='حفظ المبيعات';return null;
   }
   if(!data.has('approved'))throw Error('راجع الملخص وحدد الموافقة أولا.');
   return {kind,rows};
  };
 }else if(kind==='archive'){
  title=old.kind==='order'?'إغلاق أمر الشراء':'إبعاد السجل عن التحليل';
  body=info(esc(old.ref||old.title||'ملف المبيعات المستورد')+' · سيتوقف احتسابه في الخطة. تبقى حركات المخزون كما هي.');
  read=()=>({...old,deleted:true});submit='تأكيد الإغلاق';
 }else{
  title=old?'تعديل المرجع':'إضافة مرجع للسوق';
  body=choice('kind','نوع المرجع',[['tender','منافسة معلنة'],['opportunity','فرصة توريد'],['study','دراسة أو دليل']],old?.kind||kind)+
   field('الجهة','publisher',current.publisher,'required maxlength="100"')+
   field('العنوان','title',current.title,'required maxlength="160" class="mp-wide"')+
   field('المصدر','url',current.url,'maxlength="1200" placeholder="https://" required dir="ltr"','url')+
   field('تاريخ النشر','date',current.date,'max="'+today+'"','date')+
   field('آخر تقديم للمنافسة','deadline',current.deadline,'','date')+
   field('أسماء الأصناف بفواصل','plants',current.plants?.join('، '),'maxlength="600"')+
   field('خلاصة ما ورد','summary',current.summary,'maxlength="320" required');
  read=data=>{
   const r=Object.fromEntries([...data].map(([k,v])=>[k,v.trim()]));
   if(!linkURL(r.url)||!r.publisher||!r.title||!r.summary)throw Error('أكمل بيانات المصدر وضع رابطا يبدأ بـ https://');
   if(r.kind==='tender'&&!r.deadline)throw Error('أدخل آخر موعد للتقديم.');
   if(r.kind==='study')r.deadline='';
   if(r.deadline&&r.date&&r.deadline<r.date)throw Error('موعد الإغلاق أسبق من تاريخ النشر.');
   r.plants=[...new Set(r.plants.split(/[,،]/).map(v=>v.trim()).filter(Boolean))];
   return r;
  };
 }
 dialog.innerHTML='<form><h2 id="mp-dialog-title">'+esc(title)+'</h2><fieldset class="mp-fields">'+body+
  '</fieldset><p role="alert"></p><footer><button type="submit" class="mp-primary">'+submit+'</button><button type="button">إلغاء</button></footer></form>';
 const form=dialog.querySelector('form'),submitBtn=form.querySelector('[type=submit]'),cancel=form.querySelector('[type=button]');
 const fieldset=form.querySelector('fieldset'),error=form.querySelector('[role=alert]');
 init?.(form);
 cancel.onclick=()=>dialog.close();
 dialog.oncancel=e=>{if(submitBtn.disabled)e.preventDefault()};
 dialog.onclose=()=>{if(!dialog.open)dialog.replaceChildren()};
 form.onsubmit=async e=>{
  e.preventDefault();
  if(submitBtn.disabled||!io.active())return;
  error.textContent='';
  let value;
  try{value=read(new FormData(form),form)}
  catch(e){error.textContent=e.message;return}
  if(!value)return;
  fieldset.disabled=cancel.disabled=submitBtn.disabled=true;
  try{
   await io.save(value,old);
   if(!io.active())return;
   dialog.close();done?.(value);
  }catch(e){
   error.textContent=e.message==='conflict'?'السجل موجود أو تغيّر على جهاز آخر. حدّث البيانات وعدّل السجل الموجود.':'تعذر تأكيد الحفظ. تحقق من المزامنة وأعد المحاولة.';
  }finally{fieldset.disabled=cancel.disabled=submitBtn.disabled=false}
 };
 dialog.showModal();
}
