// Only the count sheet is localized. Data values and the rest of the dashboard
// retain their existing representation, including original names and barcodes.
const preference='alnaseem.count.lang';
const languages={ar:'العربية',en:'English',ur:'اردو',bn:'বাংলা',am:'አማርኛ'};
const columns={ur:0,bn:1,am:2};
const direction=lang=>lang==='ar'||lang==='ur'?'rtl':'ltr';
const labels={
 'Plant inventory':['پودوں کی گنتی','গাছের মজুত গণনা','የችግኝ ቆጠራ'],
 'Al Naseem Nurseries':['النسیم نرسریز','আল নাসিম নার্সারি','አል ነሲም ችግኝ ጣቢያ'],
 'Page':['صفحہ','পৃষ্ঠা','ገጽ'],
 'Paper count':['کاغذی گنتی','কাগজে গণনা','የወረቀት ቆጠራ'],
 'Prepare and print':['تیار کریں اور پرنٹ کریں','প্রস্তুত করে প্রিন্ট করুন','አዘጋጅና አትም'],
 'Enter from paper':['کاغذ سے درج کریں','কাগজ থেকে লিখুন','ከወረቀት አስገባ'],
 'Sheet no.':['فارم نمبر','ফর্ম নম্বর','የቅጽ ቁጥር'],
 'Back to forms':['فارم پر واپس','ফর্মে ফিরুন','ወደ ቅጾች ተመለስ'],
 'Count from last inventory':['پچھلی فہرست سے گنتی کریں','আগের তালিকা থেকে গুনুন','ከቀድሞው ዝርዝር ቁጠር'],
 'Previous':['پچھلا','আগেরটি','ቀዳሚ'],
 'Bed':['کیاری','বেড','መደብ'],
 'Next page':['اگلا صفحہ','পরের পৃষ্ঠা','ቀጣይ ገጽ'],
 'Plants on page':['صفحے پر کل پودے','এই পৃষ্ঠার মোট চারা','በገጹ ላይ ያሉ ችግኞች'],
 'Written total (optional)':['کاغذ پر کل تعداد (اختیاری)','কাগজে লেখা মোট (ঐচ্ছিক)','የተጻፈ ድምር (አማራጭ)'],
 'Check the total':['کل تعداد چیک کریں','মোট যাচাই করুন','ድምሩን ያረጋግጡ'],
 'Write 0 if absent. Leave uncounted items blank.':[
 'پودا نہ ہو تو 0 لکھیں۔ گنتی نہ ہوئی ہو تو خالی چھوڑیں۔',
 'না থাকলে 0 লিখুন। গণনা না করলে ঘর ফাঁকা রাখুন।',
 'ከሌለ 0 ይጻፉ። ካልቆጠሩ ባዶ ይተዉ።'],
 'Use a line per size and bed. Add new items on empty lines. Height is optional.':[
 'ہر سائز اور کیاری کے لیے الگ قطار رکھیں۔ نئی اقسام خالی قطاروں میں لکھیں۔ اونچائی اختیاری ہے۔',
 'প্রতি মাপ ও বেডের জন্য আলাদা সারি নিন। নতুন জাত ফাঁকা সারিতে লিখুন। উচ্চতা ঐচ্ছিক।',
 'ለእያንዳንዱ መጠንና መደብ የተለየ መስመር ይጠቀሙ። አዳዲስ ዓይነቶችን በባዶ መስመሮች ይጻፉ። ቁመት አማራጭ ነው።'],
 'Print / PDF':['پرنٹ / PDF','প্রিন্ট / PDF','አትም / PDF'],
 'Excel':['ڈاؤن لوڈ','ডাউনলোড','አውርድ'],
 'Save to files':['فائلوں میں محفوظ کریں','ফাইলে রাখুন','ፋይል ውስጥ አስቀምጥ'],
 'Count or print from last inventory':['پچھلی فہرست سے گنتی کریں یا پرنٹ کریں','আগের তালিকা থেকে গুনুন বা প্রিন্ট করুন','የቀድሞውን ዝርዝር ለቆጠራ ይጠቀሙ ወይም ያትሙ'],
 'Names and sizes only. Counts left blank.':['نام اور سائز درج ہیں۔ تعداد خالی ہے۔','নাম ও মাপ দেওয়া আছে। সংখ্যা ফাঁকা আছে।','ስምና መጠን ተሞልተዋል። ብዛት ባዶ ነው።'],
 'Site':['مقام','স্থান','ቦታ'],
 'Bed or section':['کیاری یا حصہ','বেড বা বিভাগ','መደብ ወይም ክፍል'],
 'Count date':['گنتی کی تاریخ','গণনার তারিখ','የቆጠራ ቀን'],
 'Counted by':['گنتی کرنے والا','গণনাকারী','ቆጣሪ'],
 'Checked by':['جانچنے والا','পরীক্ষাকারী','አረጋጋጭ'],
 'Plant name':['پودے کا نام','চারার নাম','የችግኙ ስም'],
 'Barcode':['بارکوڈ','বারকোড','ባርኮድ'],
 'Container':['گملا یا تھیلی اور سائز','পাত্র ও মাপ','መያዣና መጠን'],
 'Height (cm)':['کل اونچائی (cm)','উচ্চতা (cm)','ጠቅላላ ቁመት (cm)'],
 'Caliper (in)':['تنے کا قطر (انچ)','কাণ্ডের ব্যাস (ইঞ্চি)','የግንድ ዲያሜትር (ኢንች)'],
 'Count':['تعداد','সংখ্যা','ብዛት'],
 'Actual count':['اصل تعداد','প্রকৃত সংখ্যা','ትክክለኛ ብዛት'],
 'Actual qty':['اصل مقدار','প্রকৃত পরিমাণ','ትክክለኛ መጠን'],
 'Plant count':['پودوں کی کل تعداد','মোট চারা','ጠቅላላ የችግኝ ብዛት'],
 'Notes':['نوٹ','মন্তব্য','ማስታወሻ'],
 'Growth status':['نشوونما کی حالت','বৃদ্ধির অবস্থা','የእድገት ደረጃ'],
 'Sale specification':['فروخت کی پیمائش','বিক্রির মাপ','የሽያጭ መለኪያ'],
 'Sale specifications':['فروخت کی تفصیل','বিক্রির বিবরণ','የሽያጭ ዝርዝር'],
 'Area (m²)':['رقبہ (m²)','ক্ষেত্রফল (m²)','ስፋት (m²)'],
 'Add another size':['دوسرا سائز شامل کریں','আরেকটি মাপ যোগ করুন','ሌላ መጠን ጨምር'],
 'More options':['مزید تفصیل','আরও তথ্য','ተጨማሪ መረጃ'],
 'Add row':['قطار شامل کریں','সারি যোগ করুন','ረድፍ ጨምር'],
 'New sheet':['نئی فہرست','নতুন তালিকা','አዲስ ቅጽ'],
 'Confirm count':['گنتی منظور کریں','গণনা অনুমোদন করুন','ቆጠራውን አጽድቅ'],
 'Edit':['ترمیم','সম্পাদনা','አስተካክል'],
 'Done':['مکمل','সম্পন্ন','ተጠናቋል'],
 'Use a separate row for each plant and size. Enter 0 if none. Leave the count blank if not checked.':[
 'ہر قسم اور سائز الگ قطار میں درج کریں۔ پودے نہ ہوں تو 0 لکھیں۔ اگر ابھی گنتی نہیں کی تو خانہ خالی چھوڑ دیں۔',
 'প্রতিটি জাত ও মাপ আলাদা সারিতে লিখুন। না থাকলে 0 লিখুন। গণনা না করলে ঘর ফাঁকা রাখুন।',
 'እያንዳንዱን ዓይነትና መጠን በተለየ ረድፍ ይጻፉ። ከሌለ 0 ይጻፉ። ካልቆጠሩ ቦታውን ባዶ ይተዉ።'],
 'Count each plant once at its current size. Add any missing size in the (+) row. Write 0 if none.':[
 'ہر پودا موجودہ سائز کے مطابق صرف ایک بار گنیں۔ نیا سائز (+) والی قطار میں لکھیں۔ پودے نہ ہوں تو 0 لکھیں۔',
 'বর্তমান মাপ অনুযায়ী প্রতিটি চারা একবার গুনুন। তালিকায় নেই এমন মাপ (+) সারিতে লিখুন। না থাকলে 0 লিখুন।',
 'እያንዳንዱን ችግኝ በአሁኑ መጠኑ አንድ ጊዜ ይቁጠሩ። ያልተዘረዘረ መጠን በ(+) ረድፍ ይጻፉ። ከሌለ 0 ይጻፉ።'],
 'Growing on':['بڑھ رہا ہے','বেড়ে উঠছে','በማደግ ላይ'],
 'Pot up':['بڑا گملا درکار ہے','বড় পাত্র প্রয়োজন','ትልቅ መያዣ ያስፈልገዋል'],
 'Sale ready':['فروخت کے لیے تیار','বিক্রির জন্য প্রস্তুত','ለሽያጭ ዝግጁ'],
 'Auto':['فہرست کے مطابق','তালিকা অনুযায়ী','በዝርዝሩ መሠረት'],
 'Choose':['پیمائش منتخب کریں','মাপ বাছুন','መለኪያ ይምረጡ'],
 'Container + caliper':['گملا اور تنے کا قطر','পাত্র ও কাণ্ডের ব্যাস','መያዣና የግንድ ዲያሜትር'],
 'Container + height':['گملا اور اونچائی','পাত্র ও উচ্চতা','መያዣና ቁመት'],
 'Container only':['صرف گملا یا تھیلی','শুধু পাত্র','መያዣ ብቻ'],
 'Container + both':['گملا، قطر اور اونچائی','পাত্র, ব্যাস ও উচ্চতা','መያዣ፣ ዲያሜትርና ቁመት'],
 'Common':['عام سائز','প্রচলিত মাপ','የተለመዱ መጠኖች'],
 'Plant sizes':['پودے کے سائز','চারার মাপ','የችግኝ መጠኖች'],
 'Pots':['گملے','টব','ማሰሮዎች'],
 'Bags':['تھیلیاں','ব্যাগ','ከረጢቶች'],
 'Pot':['گملا','টব','ማሰሮ'],
 'Bag':['تھیلی','ব্যাগ','ከረጢት'],
 'Other container':['دوسرا برتن','অন্য পাত্র','ሌላ መያዣ'],
 'Other size':['دوسرا سائز','অন্য মাপ','ሌላ መጠን'],
 'Choose or type a plant':['پودا منتخب کریں یا نام لکھیں','চারা বাছুন বা নাম লিখুন','የችግኙን ስም ይምረጡ ወይም ይጻፉ'],
 'Remove row':['قطار ہٹائیں','সারি মুছুন','ረድፉን አስወግድ'],
 'Edit size':['سائز بدلیں','মাপ বদলান','መጠኑን ቀይር'],
 'Next':['اگلا','পরবর্তী','ቀጣይ'],
 'Next blank count':['اگلا خالی خانہ','পরের ফাঁকা ঘর','ቀጣዩ ባዶ ቦታ'],
 'Counted':['گنے گئے','গণনা হয়েছে','ተቆጥሯል'],
 'Stock movements':['اسٹاک کی نقل و حرکت','মজুতের পরিবর্তন','የክምችት እንቅስቃሴ'],
 'Closing stock':['دن کے آخر کا اسٹاک','দিন শেষে মজুত','የቀኑ መጨረሻ ክምችት'],
 'Size reference':['سائز کا حوالہ','মাপের উৎস','የመጠን ማጣቀሻ'],
 'Shrubs, ground cover & cacti':['جھاڑیاں، زمین پر پھیلنے والے پودے اور کیکٹس','গুল্ম, মাটি ঢেকে রাখা গাছ ও ক্যাকটাস','ቁጥቋጦዎች፣ መሬት ሸፋኝ ተክሎችና ቁልቋሎች'],
 'All farms · Trees and plants':['تمام فارموں کے درخت اور پودے','সব খামারের গাছ ও চারা','የሁሉም እርሻዎች ዛፎችና ችግኞች'],
 'Check row # for a duplicate.':['قطار # میں اسی سائز کی تعداد دوبارہ دیکھیں۔','একই মাপ আবার গোনা হয়েছে কি না # নম্বর সারিতে দেখুন।','ረድፍ # ላይ ድግግሞሽ እንዳለ ያረጋግጡ።'],
 'Saving…':['محفوظ ہو رہا ہے…','সংরক্ষণ হচ্ছে…','በማስቀመጥ ላይ…'],
 'Saved to files.':['فائلوں میں محفوظ ہو گیا۔','ফাইলে রাখা হয়েছে।','ፋይል ውስጥ ተቀምጧል።'],
 'Saved on device. Upload pending.':['آلے پر محفوظ ہے۔ اپ لوڈ باقی ہے۔','ডিভাইসে আছে। আপলোড বাকি।','በመሣሪያው ተቀምጧል። ገና አልተላከም።'],
 'Count recorded.':['گنتی درج ہو گئی۔','গণনা নথিভুক্ত হয়েছে।','ቆጠራው ተመዝግቧል።']
};

export function mountSheet({container,active}){
 const panel=container.querySelector('.f9-panel'), paper=container.querySelector('#paper9');
 if (!panel || !paper || !active()) return ()=>{};
 let lang='ar';
 try {const saved=localStorage.getItem(preference);if(Object.hasOwn(languages,saved))lang=saved;} catch {}
 const bar=document.createElement('div');
 bar.className='sheet-languages';
 bar.setAttribute('role','group');
 bar.setAttribute('aria-label','لغة نموذج الجرد / Sheet language');
 bar.dir='rtl';
 const originals=new WeakMap();
 function original(el,source=el.textContent){
  if(!originals.has(el))originals.set(el,source);
  return originals.get(el);
 }
 function text(el,value){
  if(el.textContent!==value)el.textContent=value;
 }
 const tr=(ar,en)=>lang==='ar'?ar:lang==='en'?en:labels[en]?.[columns[lang]]||en||ar;
 const pair=s=>{
  const pieces=s.split(/ (?:·|\/) /);
  return pieces.length===2&&Object.hasOwn(labels,pieces[1])?tr(...pieces):s;
 };
 const vessel=s=>{
  const m=s.match(/^(مركن|كيس) (\d+)(?: لتر)? · (Pot|Bag)$/);
  if(m)return tr(m[1],m[3])+' '+m[2]+(m[3]==='Bag'?(lang==='ar'?' لتر':' L'):'');
  return s;
 };
 function reference(s){
  for(const [ar,en] of [['شتلات جميع المزارع','All farms · Trees and plants'],['الشجيرات والغطاء الأرضي والصباريات','Shrubs, ground cover & cacti']]){
   if(s===ar||s.startsWith(ar+' · '))return tr(ar,en)+s.slice(ar.length);
  }
  return s;
 }
 function each(root,selector,fn){
  if(root.matches(selector))fn(root);
  root.querySelectorAll(selector).forEach(fn);
 }
 function apply(root){
  const dir=direction(lang);
  each(root,'.f9-sheet',s=>s.dir=dir);
  each(root,'.f9-label',el=>{
   const a=el.firstElementChild,b=el.lastElementChild;
   if(!a||a===b)return;
   const translated=tr(original(a),b.textContent);
   text(a,translated);
   b.hidden=true;
   const cell=el.parentElement;
   if(!cell.matches('.f9-cell,.pc-cell'))return;
   const suffix=cell.closest('[data-idx]')?' · '+(1+Number(cell.closest('[data-idx]').dataset.idx)):'';
   for(const field of cell.querySelectorAll('input,select')){
    let label=translated;
    if(field.dataset.free){
     label=field.dataset.free==='pot'?tr('وعاء آخر','Other container'):tr('مقاس آخر','Other size');
     field.placeholder=label;
    }
    if(field.dataset.input9==='name'&&!cell.classList.contains('pc-cell'))field.placeholder=tr('اختر أو اكتب الصنف','Choose or type a plant');
    field.setAttribute('aria-label',label+suffix);
    if(field.tagName!=='SELECT')continue;
    if(!['diameter','height'].includes(field.dataset.input9))field.dir=dir;
    for(const group of field.querySelectorAll('optgroup'))group.label=pair(original(group,group.label));
    for(const opt of field.options){
     if(!opt.hasAttribute('value'))continue;
     const s=original(opt);
     const other=field.dataset.input9==='pot'?tr('وعاء آخر','Other container'):tr('مقاس آخر','Other size');
     text(opt,opt.value==='_'?other:field.dataset.input9==='pot'?vessel(s):pair(s));
    }
   }
  });
  each(root,'[data-remove9],.g10-edit',b=>{
   const remove=b.hasAttribute('data-remove9');
   const t=remove?tr('حذف الصف','Remove row'):tr('تعديل المقاس','Edit size');
   b.title=t;b.setAttribute('aria-label',t+' '+(Number(remove?b.dataset.remove9:b.dataset.modify)+1));
  });
  each(root,'.g10-description strong',n=>n.dir='auto');
  each(root,'.g10-description span bdi',n=>text(n,vessel(original(n))));
  each(root,'.g10-repeat',n=>{
   const row=n.textContent.match(/[0-9]+/)?.[0];
   if(row)text(n,tr('نفس الصنف والمقاس في الصف #. راجع العدد.','Check row # for a duplicate.').replace('#',row));
  });
  each(root,'.mv11-approve>span',el=>text(el,tr('رصيد نهاية اليوم','Closing stock')));
  each(root,'#nextQty11',el=>{
   el.title=tr('الانتقال إلى العدد الفارغ التالي','Next blank count');
   if(el.lastChild?.nodeType===3)text(el.lastChild,' '+tr('التالي','Next'));
  });
  each(root,'.mv11-formline [data-tab="12"]',el=>{
   if(el.firstChild?.nodeType===3)text(el.firstChild,tr('حركة المخزون','Stock movements')+' ');
  });
  each(root,'#source10>span:first-child',el=>text(el,reference(original(el))));
  each(root,'#source10>span:nth-child(2)',el=>{
   if(el.lastChild?.nodeType===3)text(el.lastChild,' '+tr('تم تسجيلها','Counted'));
  });
  each(root,'.g10-reference',box=>{
   const left=box.firstElementChild,right=box.lastElementChild;
   if(!left||left===right)return;
   text(left,tr('مرجع المقاسات','Size reference')+' · '+reference(original(left).replace(/^مرجع المقاسات · /,'')));
   right.hidden=true;
  });
  each(root,'td.p10-spec',el=>{
   const first=el.firstChild;
   if(!first)return;
   if(first.nodeType===3 && first.nextSibling?.tagName==='BDI'){
    const raw=original(first);
    if(raw==='مركن · Pot '||raw==='كيس · Bag ')text(first,pair(raw.trim())+' ');
   }else if(first.nodeName==='B' && original(first)==='المساحة · Area (m²)'){
    text(first,tr('المساحة (م²)','Area (m²)'));
   }
  });
  each(root,'td.p10-notes>span:first-child',el=>{const s=original(el);if(['قيد النمو / Growing on','يحتاج وعاء أكبر / Pot up','جاهز للبيع / Sale ready'].includes(s))text(el,pair(s))});
 }
 function draw(){
  panel.lang=paper.lang=lang;
  panel.dir=paper.dir=direction(lang);
  for(const button of bar.children)button.setAttribute('aria-pressed',String(lang===button.lang));
  apply(panel);apply(paper);
 }
 for(const [code,name] of Object.entries(languages)){
  const b=document.createElement('button');
  b.type='button';b.lang=code;b.dir=direction(code);b.textContent=name;
  b.onclick=()=>{
   if(!active()||lang===code)return;
   lang=code;
   try{localStorage.setItem(preference,lang)}catch{}
   draw();
  };
  bar.append(b);
 }
 panel.prepend(bar);draw();
 // Only visit the new rows. Count totals update on every keystroke.
 const observer=new MutationObserver(changes=>{
  if(!active())return;
  for(const record of changes){
   if(record.target.classList?.contains('g10-repeat'))apply(record.target);
   for(const el of record.addedNodes){
    if(el.nodeType===1 && el.isConnected)apply(el);
   }
  }
 });
 for(const node of [panel,paper])observer.observe(node,{subtree:true,childList:true});
 // forms9 rebuilds the printable DOM immediately before invoking print.
 const beforePrint=()=>{if(active())apply(paper)};
 window.addEventListener('beforeprint',beforePrint);
 return ()=>{observer.disconnect();window.removeEventListener('beforeprint',beforePrint);bar.remove()};
}
