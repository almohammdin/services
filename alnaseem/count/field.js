import {languagePicker,languages as langs,preferredLanguage} from './languages.js?v=1';
import * as U from './units.js?v=3.7.0';
import {setupSmart,containerPicker,diameterPicker,sizeIcon,canonical} from './smart.js?v=4.5.0';
import {plantPicker,plantThumb,plantCaption,plantText,initPlants,plantMatches,guideResults,plantBreakdown} from './plants.js?v=4.5.0';
import {openTask,loadDraft,saveDraft,clearDraft,sendCount,newCount,findReturn} from './transport.js?v=4.6.0';
import {createTally,generalEntryIssue} from './tally.js?v=4.6.0';
import {guardPicker,toASCII as digits,allowedEntry,entryMessage} from './entry.js?v=1';
import {mountRetail} from './retail.js?v=10';
import {words as tallyWords} from './tally-words.js?v=4.6.0';
// Use only the geometry included with this invitation. Older tasks keep their original keys.
const nurseryNames=new Map([
 ['المزرعة الرئيسية','الريان المزرعة الرئيسية'],['المزرعة أ','الريان A'],
 ['المزرعة ب','الريان B'],['مزرعة النورية','النوارية A'],['مزرعة الهيج','النوارية B (الهيج)']
]);
import {workerSvg,mainBeds} from './beds.js?v=1';

const byId=id=>document.getElementById(id);
const sheet=byId('sheet'), list=byId('rows'), modal=byId('confirm');
const date=byId('date'),worker=byId('worker'),bed=byId('bed'),search=byId('search');
const PAGE=35,MAX=1500;
// Practice mode uses the language preference but never opens, saves or sends an assignment.
const practice=!location.hash&&new URLSearchParams(location.search).get('sample')==='1';
let task,retail,rows=[],page=0,visible=[],saving=Promise.resolve(),timer,busy=false,version=0,payload;
const words={
 entry:langs.map(entryMessage),
 branch:['فرع {0}','{0} branch','{0} برانچ','{0} শাখা','{0} ቅርንጫፍ','{0} शाखा','{0} ശാഖ'],
 nameHelp:['كيف أبحث باسم الشتلة؟','How do I find a plant?','پودا کیسے تلاش کروں؟','কীভাবে গাছ খুঁজব?','ተክል እንዴት ልፈልግ?','पौधा कैसे खोजूँ?','ചെടി എങ്ങനെ തിരയാം?'],
 nameTip:['اكتب الاسم العربي مثل سدر، أو نطقه بحروف لغتك. طابق النوع والمقاس ثم اختر الصنف.','Type the Arabic name سدر or its sound, Sidr. Check the variety and size before selecting.','عربی نام سدر یا اس کا تلفظ سِدْر لکھیں۔ قسم اور سائز دیکھ کر منتخب کریں۔','আরবি নাম سدر বা তার উচ্চারণ সিদ্র লিখুন। জাত ও মাপ দেখে বেছে নিন।','የአረብኛውን ስም سدر ወይም አነባበቡን ሲድር ይጻፉ። ዝርያውንና መጠኑን አረጋግጠው ይምረጡ።','अरबी नाम سدر या उसका उच्चारण सिद्र लिखें। किस्म और आकार देखकर चुनें।','അറബി പേര് سدر അല്ലെങ്കിൽ അതിന്റെ ഉച്ചാരണം സിദ്ർ എന്ന് എഴുതുക. ഇനവും വലുപ്പവും നോക്കി തിരഞ്ഞെടുക്കുക.'],
 help:['مساعد النسيم','Al Naseem help','النسیم رہنما','আল নাসিম সহায়তা','የአል ነሲም እገዛ','अल नसीम सहायक','അൽ നസീം സഹായി'],
 showHere:['أرني مكانه','Show me where','جگہ دکھائیں','কোথায় দেখান','ቦታውን አሳየኝ','जगह दिखाएँ','സ്ഥലം കാണിക്കുക'],
 bedHelp:['اختر رقم الحوض من الخريطة أو القائمة. تغيير الحوض ينقل كل البنود إليه.','Pick the bed number on the map or list. Changing beds moves the whole count.','نقشے یا فہرست سے کیاری کا نمبر چنیں۔ کیاری بدلنے پر پوری گنتی منتقل ہو گی۔','মানচিত্র বা তালিকায় বেডের নম্বর বাছুন। বেড বদলালে সব হিসাব নতুন বেডে যাবে।','ከካርታው ወይም ከዝርዝሩ የመደቡን ቁጥር ይምረጡ። መደቡን ሲቀይሩ ቆጠራው በሙሉ ይዛወራል።','नक्शे या सूची से क्यारी का नंबर चुनें। क्यारी बदलने पर पूरी गिनती नई क्यारी में चली जाएगी।','മാപ്പിലോ പട്ടികയിലോ നിന്ന് തടത്തിന്റെ നമ്പർ തിരഞ്ഞെടുക്കുക. തടം മാറ്റിയാൽ മുഴുവൻ കണക്കും പുതിയ തടത്തിലേക്ക് മാറും.'],
 bedLocked:['هذا الرابط مخصص للحوض المعروض. لحوض آخر اطلب رابطا آخر.','This link is for the bed shown. Ask for a new link for a different bed.','یہ لنک صرف دکھائی گئی کیاری کے لیے ہے۔ دوسری کیاری کے لیے الگ لنک مانگیں۔','এই লিংক শুধু দেখানো বেডের জন্য। অন্য বেডের জন্য আলাদা লিংক চান।','ይህ አገናኝ ለተመለከተው መደብ ብቻ ነው። ለሌላ መደብ ሌላ አገናኝ ይጠይቁ።','यह लिंक सिर्फ दिखाई गई क्यारी के लिए है। दूसरी क्यारी के लिए नया लिंक माँगें।','കാണിച്ചിരിക്കുന്ന തടത്തിന് മാത്രമുള്ള ലിങ്കാണിത്. മറ്റൊരു തടത്തിന് പുതിയ ലിങ്ക് ചോദിക്കുക.'],
 bedFree:['افتح تفاصيل الموقع واكتب اسم الحوض أو رقمه للقسم كله، أو حدده لكل بند.','Open the site details. Enter the bed name or number for the whole count or for each item.','تفصیل کھول کر پوری گنتی یا ہر اندراج کے لیے کیاری کا نام یا نمبر لکھیں۔','বিবরণ খুলে পুরো গণনার জন্য বা প্রতিটি আইটেমে বেডের নাম বা নম্বর লিখুন।','ዝርዝሩን ይክፈቱ። የመደቡን ስም ወይም ቁጥር ለጠቅላላ ቆጠራው ወይም ለእያንዳንዱ ረድፍ ያስገቡ።','जगह का विवरण खोलें। पूरी गिनती के लिए या हर मद के लिए क्यारी का नाम या नंबर लिखें।','സ്ഥലവിവരങ്ങൾ തുറക്കുക. മുഴുവൻ കണക്കിനും പൊതുവായോ ഓരോ ഇനത്തിനും വെവ്വേറെയോ തടത്തിന്റെ പേരോ നമ്പറോ നൽകുക.'],
 gridHelp:['للصفوف المتساوية، اختر الصنف والوعاء. أدخل عدد الصفوف والأماكن في الصف. سجل الفراغات والمختلف ثم تحقق من الباقي. مثال 6 × 10 وفيها فراغان تعطي 58 شتلة.','For even rows, select the plant and container. Enter rows and spaces per row. Record gaps and other sizes or plants, then check the remainder. 6 × 10 with 2 gaps gives 58 plants.','برابر قطاروں کے لیے پودا اور برتن چنیں۔ قطاریں اور فی قطار جگہیں لکھیں۔ خالی جگہیں اور مختلف پودے درج کر کے باقی چیک کریں۔ 6 × 10 میں 2 جگہیں خالی ہوں تو 58 پودے ہیں۔','সমান সারিতে গাছ ও পাত্র বাছুন। সারির সংখ্যা আর প্রতি সারির স্থান লিখুন। ফাঁকা স্থান ও ভিন্ন চারা লিখে বাকি গাছ মিলিয়ে নিন। 6 × 10 এ 2টি ফাঁকা হলে 58টি চারা।','ለእኩል ረድፎች ችግኙንና መያዣውን ይምረጡ። የረድፎቹን ብዛትና በየረድፉ ያሉ ቦታዎችን ያስገቡ። ባዶ ቦታዎችንና የተለዩ ችግኞችን መዝግበው ቀሪውን ያረጋግጡ። ከ6 × 10 ውስጥ 2 ባዶ ከሆኑ 58 ችግኞች ናቸው።','बराबर कतारों के लिए पौधा और पात्र चुनें। कतारों की संख्या और हर कतार में कुल जगहें लिखें। खाली जगहें और अलग किस्म या आकार के पौधे दर्ज करें। बाकी की जाँच करें। 6 × 10 में 2 जगहें खाली हैं तो 58 पौधे हैं।','ഒരേ നീളമുള്ള വരികൾക്ക് തൈയും പാത്രവും തിരഞ്ഞെടുക്കുക. വരികളുടെ എണ്ണവും ഓരോ വരിയിലെയും സ്ഥാനങ്ങളുടെ എണ്ണവും നൽകുക. ഒഴിഞ്ഞ സ്ഥാനങ്ങളും ഇനമോ വലുപ്പമോ മാറുന്ന തൈകളും രേഖപ്പെടുത്തുക. ബാക്കി പരിശോധിക്കുക. 6 × 10 സ്ഥാനങ്ങളിൽ 2 എണ്ണം ഒഴിഞ്ഞാൽ 58 തൈകൾ.'],
 directHelp:['للشتلات المختلطة افتح عدادا لكل صنف ومقاس. اضغط + أو اكتب العدد. أضف الرصة للجرد ثم اختر طريقة أخرى للرصة التالية في الحوض نفسه.','For mixed plants, use a counter for each plant and size. Tap + or type a number. Add the batch, then choose either method for the next batch in this bed.','ملے جلے پودوں میں ہر قسم اور سائز کا الگ کاؤنٹر رکھیں۔ + دبائیں یا تعداد لکھیں۔ گروپ شامل کریں، پھر اسی کیاری کے اگلے گروپ کے لیے طریقہ چنیں۔','মিশ্র চারার প্রতিটি জাত ও মাপের জন্য আলাদা কাউন্টার নিন। + চাপুন বা সংখ্যা লিখুন। দল যোগ করে একই বেডের পরের দলে যেকোনো পদ্ধতি বেছে নিন।','ለተቀላቀሉ ችግኞች በዓይነትና በመጠን ቆጣሪ ይጨምሩ። + ይጫኑ ወይም ብዛቱን ይጻፉ። ቡድኑን ከጨመሩ በኋላ በዚያው መደብ ለሚቀጥለው ቡድን ዘዴ ይምረጡ።','मिले-जुले पौधों के लिए हर किस्म और आकार का अलग काउंटर रखें। + दबाएँ या संख्या लिखें। बैच जोड़ें और इसी क्यारी के अगले बैच के लिए कोई भी तरीका चुनें।','പലതരം തൈകളുണ്ടെങ്കിൽ ഓരോ ഇനത്തിനും വലുപ്പത്തിനും പ്രത്യേകം കൗണ്ടർ ചേർക്കുക. + അമർത്തുക അല്ലെങ്കിൽ എണ്ണം നൽകുക. ബാച്ച് ചേർത്ത് ഇതേ തടത്തിലെ അടുത്ത ബാച്ചിന് ഇഷ്ടമുള്ള രീതി തിരഞ്ഞെടുക്കാം.'],
 gradeHelp:['اختر قطر الساق بالبوصة أو اكتبه. إذا اختلف السمك فأضف مقاسا آخر للصنف نفسه. لتصحيح رصة مسجلة، افتح الرصات ثم اختر تعديل.','Select or type the stem diameter in inches. Add a separate size for thicker or thinner stems. For a saved batch, open Batches and choose Edit.','تنے کا قطر انچ میں چنیں یا لکھیں۔ موٹائی مختلف ہو تو اسی قسم کا دوسرا سائز شامل کریں۔ محفوظ گروپ بدلنے کے لیے گروپ کھول کر ترمیم چنیں۔','কাণ্ডের ব্যাস ইঞ্চিতে বাছুন বা লিখুন। পুরুত্ব আলাদা হলে একই জাতের আরেকটি মাপ যোগ করুন। আগের দল বদলাতে দলগুলো খুলে সম্পাদনা বাছুন।','የግንዱን ዲያሜትር በኢንች ይምረጡ ወይም ይጻፉ። ውፍረቱ ከተለየ ለዚያው ዓይነት ሌላ መጠን ይጨምሩ። የተቀመጠ ቡድን ለማስተካከል ቡድኖችን ከፍተው አርትዕ ይምረጡ።','तने का व्यास इंच में चुनें या लिखें। मोटाई अलग हो तो उसी किस्म का दूसरा आकार जोड़ें। सहेजे गए बैच को सुधारने के लिए बैच सूची खोलें और «बदलें» चुनें।','തണ്ടിന്റെ വ്യാസം ഇഞ്ചിൽ തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ നൽകുക. കനം മാറിയാൽ അതേ ഇനത്തിന് മറ്റൊരു വലുപ്പം ചേർക്കുക. സേവ് ചെയ്ത ബാച്ച് തിരുത്താൻ ബാച്ച് പട്ടിക തുറന്ന് «തിരുത്തുക» തിരഞ്ഞെടുക്കുക.'],
 draftHelp:['انتظر ظهور رسالة حفظ المسودة. للمتابعة افتح الرابط نفسه على الجهاز والمتصفح نفسيهما. إذا تعذر الحفظ أبق الصفحة مفتوحة.','Wait for the draft saved message. Resume with the same link, device and browser. Keep this page open if saving fails.','مسودہ محفوظ ہونے کا پیغام دیکھیں۔ اسی ڈیوائس اور براؤزر میں وہی لنک کھولیں۔ محفوظ نہ ہو تو صفحہ کھلا رکھیں۔','খসড়া সেভ হওয়ার বার্তা দেখুন। একই ডিভাইস ও ব্রাউজারে একই লিংক খুলুন। সেভ না হলে পাতা খোলা রাখুন।','ረቂቁ መቀመጡን የሚያሳይ መልዕክት ይጠብቁ። በዚያው መሣሪያና አሳሽ ተመሳሳዩን አገናኝ ይክፈቱ። ካልተቀመጠ ገጹን ክፍት ይተዉ።','ड्राफ़्ट सहेजे जाने का संदेश आने दें। फिर से शुरू करने के लिए इसी डिवाइस और ब्राउज़र में यही लिंक खोलें। अगर ड्राफ़्ट न सहेजा जाए तो पेज खुला रखें।','ഡ്രാഫ്റ്റ് സേവ് ചെയ്തെന്ന സന്ദേശം വരാൻ കാത്തിരിക്കുക. തുടരാൻ ഇതേ ഉപകരണത്തിലും ബ്രൗസറിലും ഇതേ ലിങ്ക് തുറക്കുക. സേവ് ആയില്ലെങ്കിൽ പേജ് തുറന്നുവെക്കുക.'],
 sendHelp:['أكمل اسمك والأعداد. اضغط زر الإرسال، وراجع الحوض والإجمالي ثم أكد الإرسال. انتظر رسالة نجاح الإرسال.','Enter your name and counts. Tap send, check the bed and total, then confirm. Wait for the sent message.','نام اور تعداد درج کریں۔ بھیجنے کا بٹن دبائیں، کیاری اور کل تعداد چیک کر کے تصدیق کریں۔ ارسال کے پیغام کا انتظار کریں۔','নাম ও সংখ্যা লিখুন। পাঠানোর বোতাম চাপুন। বেড ও মোট সংখ্যা মিলিয়ে নিশ্চিত করুন। পাঠানোর বার্তার জন্য অপেক্ষা করুন।','ስምዎንና ብዛቱን ያስገቡ። ላክን ይጫኑ። መደቡንና ድምሩን አይተው ያረጋግጡ። የመላኪያውን ማረጋገጫ ይጠብቁ።','अपना नाम और गिनती लिखें। भेजने का बटन दबाएँ। क्यारी और कुल संख्या जाँचकर पुष्टि करें। भेजे जाने के संदेश का इंतज़ार करें।','പേരും എണ്ണവും നൽകുക. അയയ്ക്കാനുള്ള ബട്ടൺ അമർത്തുക. തടവും ആകെ എണ്ണവും പരിശോധിച്ച് സ്ഥിരീകരിക്കുക. അയച്ചെന്ന സന്ദേശം വരാൻ കാത്തിരിക്കുക.'],
 practice:['تجربة محلية بلا حفظ أو إرسال','Practice only · Not saved or sent','مشق، نہ محفوظ ہو گی نہ بھیجی جائے گی','অনুশীলন, সংরক্ষণ বা পাঠানো হবে না','ልምምድ ብቻ፣ አይቀመጥም አይላክም','सिर्फ अभ्यास · न सहेजा जाएगा, न भेजा जाएगा','പരിശീലനം മാത്രം · സേവ് ചെയ്യുകയോ അയയ്ക്കുകയോ ഇല്ല'],
 preview:['مراجعة تجريبية','Preview count','جائزہ','পর্যালোচনা','ቆጠራ ይመልከቱ','गिनती देखें','കണക്ക് നോക്കുക'],
 hideDetails:['طي التفاصيل','Hide details','تفصیل چھپائیں','বিবরণ লুকান','ዝርዝሩን ደብቅ','विवरण छिपाएँ','വിവരങ്ങൾ മറയ്ക്കുക'],
 showDetails:['عرض التفاصيل','Show details','تفصیل دکھائیں','বিবরণ দেখুন','ዝርዝሩን አሳይ','विवरण देखें','വിവരങ്ങൾ കാണുക'],
 removed:['تم حذف البند {0}','Row {0} removed','قطار {0} ہٹا دی گئی','সারি {0} মুছে ফেলা হয়েছে','ረድፍ {0} ተሰርዟል','मद {0} हटा दी गई','ഇനം {0} നീക്കി'],
 undo:['تراجع','Undo','واپس لائیں','ফিরিয়ে আনুন','መልስ','वापस लाएँ','പഴയപടിയാക്കുക'],
 dismiss:['إغلاق','Close','بند کریں','বন্ধ করুন','ዝጋ','बंद करें','അടയ്ക്കുക'],
 chooseBed:['اختر الحوض من الخريطة أو القائمة','Pick a bed on the map or list','نقشے یا فہرست سے کیاری منتخب کریں','মানচিত্র বা তালিকা থেকে বেড বেছে নিন','ከካርታው ወይም ከዝርዝሩ መደብ ይምረጡ','नक्शे या सूची से क्यारी चुनें','മാപ്പിലോ പട്ടികയിലോ നിന്ന് തടം തിരഞ്ഞെടുക്കുക'],
 bedMap:['خريطة الأحواض','Bed map','کیاریوں کا نقشہ','বেডের মানচিত্র','የመደቦች ካርታ','क्यारियों का नक्शा','തടങ്ങളുടെ മാപ്പ്'],
 fixedBed:['الحوض المحدد للجرد','Assigned bed','مقررہ کیاری','নির্ধারিত বেড','የተመደበው መደብ','तय क्यारी','നിശ്ചയിച്ച തടം'],
 anotherCount:['جرد حوض آخر','Count another bed','دوسری کیاری کی گنتی','অন্য বেডের গণনা','ሌላ መደብ ይቁጠሩ','दूसरी क्यारी गिनें','മറ്റൊരു തടം എണ്ണുക'],
 changeBed:['ستنتقل كل بنود الجرد إلى {0}. هل تريد تغيير الحوض؟','Move all rows in this count to {0}?','اس گنتی کی تمام قطاریں {0} میں منتقل کریں؟','এই গণনার সব সারি কি {0} এ নেওয়া হবে?','ሁሉንም ረድፎች ወደ {0} ይውሰዱ?','इस गिनती की सभी मदें {0} में ले जाएँ?','ഈ കണക്കിലെ എല്ലാ ഇനങ്ങളും {0} എന്ന തടത്തിലേക്ക് മാറ്റണോ?'],
 productionSize:['مقاس كيس الإنتاج','Grow bag size','نرسری بیگ کا سائز','নার্সারি ব্যাগের মাপ','የችግኝ ከረጢት መጠን','ग्रो बैग का आकार','ഗ്രോ ബാഗ് വലുപ്പം'],
 productionType:['كيس إنتاج {0}','Grow bag {0}','نرسری بیگ {0}','নার্সারি ব্যাগ {0}','የችግኝ ከረጢት {0}','ग्रो बैग {0}','ഗ്രോ ബാഗ് {0}'],
 areaQty:['المساحة (م²)','Area (m²)','رقبہ (m²)','ক্ষেত্রফল (m²)','ስፋት (m²)','क्षेत्रफल (m²)','വിസ്തീർണം (m²)'],
 enterArea:['أدخل المساحة بالمتر المربع أو 0.','Enter the area in m² or 0.','رقبہ مربع میٹر میں یا 0 درج کریں۔','বর্গমিটারে ক্ষেত্রফল বা 0 লিখুন।','ስፋቱን በካሬ ሜትር ወይም 0 ያስገቡ።','क्षेत्रफल m² में लिखें या 0 लिखें।','വിസ്തീർണം m² ൽ നൽകുക, ഇല്ലെങ്കിൽ 0 നൽകുക.'],
 newUnit:['تغيير الوحدة يمسح الكمية. متابعة؟','Changing units clears this quantity. Continue?','اکائی بدلنے سے مقدار مٹ جائے گی۔ جاری رکھیں؟','একক বদলালে পরিমাণ মুছে যাবে। চালিয়ে যাবেন?','መለኪያውን ሲቀይሩ መጠኑ ይሰረዛል። ይቀጥሉ?','इकाई बदलने से यह मात्रा मिट जाएगी। जारी रखें?','യൂണിറ്റ് മാറ്റിയാൽ ഈ അളവ് മായും. തുടരണോ?'],
 plot:['اسم الحوض أو رقمه','Bed name or number','کیاری کا نام یا نمبر','বেডের নাম বা নম্বর','የመደብ ስም ወይም ቁጥር','क्यारी का नाम या नंबर','തടത്തിന്റെ പേരോ നമ്പറോ'],
 plotLabel:['حوض {0}','Bed {0}','کیاری {0}','বেড {0}','መደብ {0}','क्यारी {0}','തടം {0}'],
 repeatBed:['نفس الصنف في حوض آخر','Same plant, new bed','یہی پودا دوسری کیاری میں','একই গাছ অন্য বেডে','ተመሳሳይ ችግኝ በሌላ መደብ','यही किस्म, दूसरी क्यारी','ഇതേ ഇനം മറ്റൊരു തടത്തിൽ'],
 change:['تغيير','Change','بدلیں','বদলান','ቀይር','बदलें','മാറ്റുക'],
 working:['قيد الإدخال','In progress','جاری ہے','চলছে','በሂደት ላይ','जारी है','നടക്കുന്നു'],
 counted:['تم العد','Counted','مکمل','গণনা শেষ','ተቆጥሯል','गिन लिया','എണ്ണി'],
 potSize:['مقاس المركن','Pot size','گملے کا سائز','টবের মাপ','የማሰሮ መጠን','गमले का आकार','ചട്ടിയുടെ വലുപ്പം'],
 bagVolume:['حجم الكيس باللتر','Bag size in liters','تھیلے کا سائز (لیٹر)','ব্যাগের মাপ (লিটার)','የከረጢት መጠን በሊትር','बैग का आकार लीटर में','ബാഗിന്റെ അളവ് ലിറ്ററിൽ'],
 otherType:['غيره','Other','دیگر','অন্য','ሌላ','अन्य','മറ്റുള്ളവ'],
 otherSize:['مقاس الوعاء','Container size','برتن کا سائز','পাত্রের মাপ','የመያዣ መጠን','पात्र का आकार','പാത്രത്തിന്റെ വലുപ്പം'],
 sizeEntry:['اختر المقاس أو اكتبه','Choose or type a size','سائز چنیں یا لکھیں','মাপ বাছুন বা লিখুন','መጠን ይምረጡ ወይም ይጻፉ','आकार चुनें या लिखें','വലുപ്പം തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ നൽകുക'],
 writeDia:['اكتب البوصة هنا','Type inches here','انچ یہاں لکھیں','এখানে ইঞ্চি লিখুন','ኢንች እዚህ ይጻፉ','यहाँ इंच लिखें','ഇവിടെ ഇഞ്ച് നൽകുക'],
 writeAction:['كتابة','Type','لکھیں','লিখুন','ጻፍ','लिखें','നൽകുക'],
 section:['تحديد قسم للجرد كله','Section for this count','پوری گنتی کا حصہ','পুরো গণনার এলাকা','የቆጠራ ክፍል','पूरी गिनती का भाग चुनें','മുഴുവൻ കണക്കിനും സ്ഥലം തിരഞ്ഞെടുക്കുക'],
 finishRow:['تم','Done','مکمل','শেষ','ጨርስ','हो गया','കഴിഞ്ഞു'],
 editRow:['تعديل','Edit','تبدیل','সম্পাদনা','አርትዕ','बदलें','തിരുത്തുക'],
 rowNo:['بند {0}','Row {0}','قطار {0}','সারি {0}','ረድፍ {0}','मद {0}','ഇനം {0}'],

 language:['اللغة','Language','زبان','ভাষা','ቋንቋ','भाषा','ഭാഷ'],
 brand:['مشاتل النسيم','Al Naseem Nurseries','النسیم نرسری','আল নাসিম নার্সারি','አል ነሲም ችግኝ ጣቢያ','अल नसीम नर्सरी','അൽ നസീം നഴ്സറി'],
 title:['جرد النباتات','Plant count','پودوں کی گنتی','গাছ গণনা','የችግኝ ቆጠራ','पौधों की गिनती','തൈകളുടെ കണക്ക്'],
 loading:['جار فتح الجرد…','Opening count…','گنتی کا فارم کھل رہا ہے…','গণনার ফর্ম খুলছে…','የቆጠራ ቅጹ እየተከፈተ ነው…','गिनती खुल रही है…','കണക്ക് തുറക്കുന്നു…'],
 restart:['جرد جديد','New count','نئی گنتی','নতুন গণনা','አዲስ ቆጠራ','नई गिनती','പുതിയ കണക്ക്'],
 editRequest:['طلب المدير تعديل الجرد','The manager requested a correction','منیجر نے ترمیم کی درخواست کی ہے','ম্যানেজার সংশোধন চেয়েছেন','ሥራ አስኪያጁ ማስተካከያ ጠይቀዋል','मैनेजर ने गिनती सुधारने को कहा है','കണക്ക് തിരുത്താൻ മാനേജർ ആവശ്യപ്പെട്ടു'],
 confirmRequest:['طلب المدير تأكيد الأعداد','The manager asked you to verify the counts','منیجر نے تعداد کی تصدیق مانگی ہے','ম্যানেজার সংখ্যা যাচাই করতে বলেছেন','ሥራ አስኪያጁ ብዛቱን እንዲያረጋግጡ ጠይቀዋል','मैनेजर ने गिनती जाँचने को कहा है','എണ്ണം പരിശോധിക്കാൻ മാനേജർ ആവശ്യപ്പെട്ടു'],
 openReturn:['مراجعة الطلب','Review request','درخواست دیکھیں','অনুরোধ দেখুন','ጥያቄውን ይመልከቱ','अनुरोध देखें','അഭ്യർഥന കാണുക'],
 resend:['إعادة إرسال الجرد','Resend count','دوبارہ بھیجیں','আবার পাঠান','በድጋሚ ይላኩ','गिनती फिर भेजें','കണക്ക് വീണ്ടും അയയ്ക്കുക'],
 verifyCount:['تأكيد الأعداد','Confirm counts','تعداد کی تصدیق کریں','সংখ্যা নিশ্চিত করুন','ብዛቱን ያረጋግጡ','गिनती की पुष्टि करें','എണ്ണം സ്ഥിരീകരിക്കുക'],
 responseSent:['تم استلام الرد','Response received','جواب موصول ہو گیا','উত্তর পাওয়া গেছে','ምላሹ ደርሷል','जवाब मिल गया','മറുപടി ലഭിച്ചു'],
 retry:['إعادة المحاولة','Try again','دوبارہ کوشش کریں','আবার চেষ্টা করুন','እንደገና ይሞክሩ','फिर कोशिश करें','വീണ്ടും ശ്രമിക്കുക'],
 worker:['اسمك','Your name','آپ کا نام','আপনার নাম','ስምዎ','आपका नाम','നിങ്ങളുടെ പേര്'],
 date:['تاريخ الجرد','Count date','گنتی کی تاریخ','গণনার তারিখ','የቆጠራ ቀን','गिनती की तारीख','എണ്ണിയ തീയതി'],
 bed:['القسم العام للجرد','Section for all rows','تمام قطاروں کا حصہ','সব সারির এলাকা','የሁሉም ረድፎች ክፍል','सभी मदों का भाग','എല്ലാ ഇനങ്ങൾക്കുമുള്ള സ്ഥലം'],
 yourName:['اكتب اسمك','Enter your name','اپنا نام لکھیں','আপনার নাম লিখুন','ስምዎን ያስገቡ','अपना नाम लिखें','പേര് നൽകുക'],
 optional:['اختياري','Optional','اختیاری','ঐচ্ছিক','አማራጭ','वैकल्पिक','നിർബന്ധമില്ല'],
 unfilled:['العدد التالي','Next blank','اگلا خالی خانہ','পরের খালি ঘর','ቀጣዩ ባዶ ቦታ','अगली खाली मद','അടുത്ത ഒഴിവ്'],
 progress:['تقدم الجرد','Count progress','گنتی کی پیش رفت','গণনার অগ্রগতি','የቆጠራ ሂደት','गिनती की प्रगति','എണ്ണിയവയുടെ നില'],
 done:['البنود المكتملة {0} من {1}','{0} of {1} counted','{1} میں سے {0} مکمل','{1}টির মধ্যে {0}টি গণনা হয়েছে','ከ{1} ውስጥ {0} ተቆጥሯል','{1} में से {0} गिने','{1} ൽ {0} എണ്ണി'],
 hint:['اكتب 0 إذا لم تجد الصنف، واترك العدد فارغا حتى تعده.','Enter 0 if there are none. Leave the field blank until you count.','اگر اس قسم کا کوئی پودا نہ ہو تو 0 لکھیں۔ گنتی سے پہلے خانہ خالی رکھیں۔','গাছ না থাকলে 0 লিখুন। গোনা শেষ না হওয়া পর্যন্ত ঘর খালি রাখুন।','የዚህ ዓይነት ችግኝ ከሌለ 0 ይጻፉ። እስኪቆጥሩ ድረስ ባዶ ይተዉት።','पौधा नहीं मिला तो 0 लिखें। गिनने तक संख्या खाली छोड़ें।','തൈ ഇല്ലെങ്കിൽ 0 നൽകുക. എണ്ണും വരെ കളം ഒഴിച്ചിടുക.'],
 search:['بحث','Search','تلاش','খুঁজুন','ፈልግ','खोजें','തിരയുക'],
 searchHint:['الصنف أو المقاس أو الحوض','Plant name, size or barcode','پودے کا نام، سائز یا بارکوڈ','গাছের নাম, মাপ বা বারকোড','የችግኝ ስም፣ መጠን ወይም ባርኮድ','पौधे का नाम, आकार, क्यारी या बारकोड','തൈയുടെ പേര്, വലുപ്പം, തടം, ബാർകോഡ്'],
 items:['بنود الجرد','Count items','گنتی کی فہرست','গণনার তালিকা','የቆጠራ ዝርዝር','गिनती की मदें','എണ്ണാനുള്ള ഇനങ്ങൾ'],
 noResults:['لا توجد نتائج لهذا البحث.','No matches found.','کوئی نتیجہ نہیں ملا۔','কোনো ফল পাওয়া যায়নি।','ምንም ውጤት አልተገኘም።','कोई नतीजा नहीं मिला।','ഒന്നും കണ്ടെത്തിയില്ല.'],
 prev:['السابق','Previous','پچھلا','আগের পৃষ্ঠা','ቀዳሚ','पिछला','മുമ്പത്തെ'],
 next:['التالي','Next','اگلا','পরের পৃষ্ঠা','ቀጣይ','अगला','അടുത്തത്'],
 add:['إضافة صنف جديد','Add another plant','نیا پودا شامل کریں','নতুন গাছ যোগ করুন','አዲስ ችግኝ ይጨምሩ','नई किस्म जोड़ें','പുതിയ ഇനം ചേർക്കുക'],
 total:['إجمالي الأصناف','Total varieties','کل اقسام','মোট জাত','ጠቅላላ ዝርያዎች','कुल किस्में','ആകെ ഇനങ്ങൾ'],
 totalPlants:['إجمالي الشتلات','Total plants','کل پودے','মোট চারা','ጠቅላላ ችግኞች','कुल पौधे','ആകെ തൈകൾ'],
 totalArea:['إجمالي المساحة (م²)','Total area (m²)','کل رقبہ (m²)','মোট ক্ষেত্রফল (m²)','ጠቅላላ ስፋት (m²)','कुल क्षेत्रफल (m²)','ആകെ വിസ്തീർണം (m²)'],
 plantUnit:['شتلة','plants','پودے','চারা','ችግኞች','पौधे','തൈകൾ'],
 send:['إرسال الجرد','Send count','گنتی بھیجیں','গণনা পাঠান','ቆጠራውን ይላኩ','गिनती भेजें','കണക്ക് അയയ്ക്കുക'],
 confirmQuestion:['إرسال الجرد للمدير لاعتماده؟','Send the count to the manager for approval?','گنتی منظوری کے لیے منیجر کو بھیجیں؟','অনুমোদনের জন্য গণনা ম্যানেজারের কাছে পাঠাবেন?','ቆጠራው ለማጽደቅ ወደ ሥራ አስኪያጁ ይላክ?','मंज़ूरी के लिए गिनती मैनेजर को भेजें?','അംഗീകാരത്തിനായി കണക്ക് മാനേജർക്ക് അയയ്ക്കണോ?'],
 confirm:['تأكيد الإرسال','Confirm & send','تصدیق کر کے بھیجیں','নিশ্চিত করে পাঠান','አረጋግጠው ይላኩ','पुष्टि करके भेजें','ഉറപ്പിച്ച് അയയ്ക്കുക'],
 back:['رجوع','Go back','واپس','ফিরুন','ተመለስ','पीछे जाएँ','മടങ്ങുക'],
 sending:['جار الإرسال…','Sending…','بھیجا جا رہا ہے…','পাঠানো হচ্ছে…','እየተላከ ነው…','भेज रहे हैं…','അയയ്ക്കുന്നു…'],
 review:['البنود {0}','Rows {0}','اندراجات {0}','{0}টি আইটেম','{0} የቆጠራ ረድፎች','मदें {0}','ഇനങ്ങൾ {0}'],
 name:['اسم الشتلة','Plant name','پودے کا نام','গাছের নাম','የችግኙ ስም','पौधे का नाम','തൈയുടെ പേര്'],
 pot:['الوعاء','Container','برتن','পাত্র','የዕቃ ዓይነትና መጠን','पात्र','പാത്രം'],
 potType:['مركن {0}','Pot {0}','گملا {0}','টব {0}','ማሰሮ {0}','गमला {0}','ചട്ടി {0}'],
 bagType:['كيس {0} لتر','Bag {0} L','تھیلا {0} لیٹر','ব্যাগ {0} লিটার','ከረጢት {0} ሊትር','बैग {0} लीटर','ബാഗ് {0} ലിറ്റർ'],
 diameter:['القطر (بوصة)','Stem dia. (in)','تنے کا قطر (انچ)','কাণ্ডের ব্যাস (ইঞ্চি)','የግንድ ዲያሜትር (ኢንች)','तने का व्यास (इंच)','തണ്ടിന്റെ വ്യാസം (ഇഞ്ച്)'],
 height:['الطول بالسم (اختياري)','Height in cm (optional)','اونچائی سینٹی میٹر میں (اختیاری)','উচ্চতা সেমি (ঐচ্ছিক)','ቁመት በሴሜ (አማራጭ)','ऊँचाई सेमी में (वैकल्पिक)','ഉയരം സെ.മീ. (നിർബന്ധമില്ല)'],
 barcode:['الباركود','Barcode','بارکوڈ','বারকোড','ባርኮድ','बारकोड','ബാർകോഡ്'],
 qty:['العدد','Count','تعداد','সংখ্যা','ብዛት','संख्या','എണ്ണം'],
 inches:['{0} بوصة','{0} in','{0} انچ','{0} ইঞ্চি','{0} ኢንች','{0} इंच','{0} ഇഞ്ച്'],
 cm:['{0} سم','{0} cm','{0} سینٹی میٹر','{0} সেমি','{0} ሴሜ','{0} सेमी','{0} സെ.മീ.'],
 dimensions:['تفاصيل إضافية','More details','اضافی تفصیل','আরও তথ্য','ተጨማሪ ዝርዝር','और विवरण','കൂടുതൽ വിവരങ്ങൾ'],
 size:['+ مقاس آخر','+ Another size','+ دوسرا سائز','+ অন্য মাপ','+ ሌላ መጠን','+ दूसरा आकार','+ മറ്റൊരു വലുപ്പം'],
 remove:['حذف الصف','Remove row','قطار ہٹائیں','সারি মুছুন','ረድፉን ያስወግዱ','मद हटाएँ','ഇനം നീക്കുക'],
 deleteQuestion:['حذف هذا الصف من المسودة؟','Remove this row from the draft?','مسودے سے یہ قطار ہٹائیں؟','খসড়া থেকে এই সারিটি মুছবেন?','ይህ ረድፍ ከረቂቁ ውስጥ ይወገድ?','ड्राफ़्ट से यह मद हटाएँ?','ഡ്രാഫ്റ്റിൽ നിന്ന് ഈ ഇനം നീക്കണോ?'],
 local:['نسخة الجهاز','Local copy','مقامی نقل','স্থানীয় কপি','የመሣሪያ ቅጂ','डिवाइस की कॉपी','ഉപകരണത്തിലെ പകർപ്പ്'],
 offline:['دون اتصال','Offline','آف لائن','অফলাইন','ኢንተርኔት የለም','ऑफ़लाइन','ഓഫ്‌ലൈൻ'],
 saved:['مسودة محفوظة على الجهاز','Draft saved on this device','مسودہ اس ڈیوائس پر محفوظ ہے','খসড়া এই ডিভাইসে সেভ হয়েছে','ረቂቁ በዚህ መሣሪያ ላይ ተቀምጧል','ड्राफ़्ट इस डिवाइस पर सहेजा गया','ഡ്രാഫ്റ്റ് ഇവിടെ സേവ് ചെയ്തു'],
 saving:['جار الحفظ…','Saving…','محفوظ ہو رہا ہے…','সেভ হচ্ছে…','እየተቀመጠ ነው…','सहेज रहे हैं…','സേവ് ചെയ്യുന്നു…'],
 restored:['استعدنا مسودة هذا الجهاز','Draft restored from this device','مسودہ بحال ہو گیا ہے','খসড়া ফিরে এসেছে','ረቂቁ ተመልሷል','इस डिवाइस का ड्राफ़्ट फिर खुल गया','സേവ് ചെയ്ത ഡ്രാഫ്റ്റ് വീണ്ടും തുറന്നു'],
 tooMany:['الحد الأعلى للجرد {0} بند.','Limit reached ({0} items).','گنتی میں زیادہ سے زیادہ {0} اندراجات ہو سکتے ہیں۔','সর্বোচ্চ {0}টি আইটেম রাখা যাবে।','ከ{0} በላይ መጨመር አይቻልም።','अधिकतम {0} मदें दर्ज कर सकते हैं।','പരമാവധി {0} ഇനങ്ങൾ ചേർക്കാം.'],
 enterDate:['حدد تاريخ الجرد حتى اليوم.','Choose today or an earlier date.','آج کی یا اس سے پہلے کی تاریخ منتخب کریں۔','আজ বা আগের কোনো তারিখ দিন।','የዛሬን ወይም ቀደም ያለ ቀን ይምረጡ።','आज की या पहले की तारीख चुनें।','ഇന്നത്തെയോ നേരത്തെയോ തീയതി തിരഞ്ഞെടുക്കുക.'],
 item:['البند {0} · {1}','Item {0} · {1}','قطار {0} · {1}','সারি {0} · {1}','ረድፍ {0} · {1}','मद {0} · {1}','ഇനം {0} · {1}'],
 enterName:['اكتب اسم الشتلة.','Enter the plant name.','پودے کا نام لکھیں۔','গাছের নাম লিখুন।','የችግኙን ስም ያስገቡ።','पौधे का नाम लिखें।','തൈയുടെ പേര് നൽകുക.'],
 enterPot:['حدد الوعاء ومقاسه.','Enter the container and size.','گملا اور اس کا سائز درج کریں۔','পাত্র ও তার মাপ দিন।','የዕቃውን ዓይነትና መጠን ያስገቡ።','पात्र और उसका आकार चुनें।','പാത്രവും വലുപ്പവും തിരഞ്ഞെടുക്കുക.'],
 enterQty:['أدخل عددا صحيحا أو 0 إذا لم تجد الشتلة.','Enter a whole number or 0 if none.','پورا عدد لکھیں، اگر پودا نہ ہو تو 0 لکھیں۔','পূর্ণসংখ্যা লিখুন। গাছ না থাকলে 0 দিন।','ሙሉ ቁጥር ያስገቡ። ችግኝ ከሌለ 0 ይጻፉ።','पूरी संख्या लिखें। पौधा नहीं है तो 0 लिखें।','പൂർണസംഖ്യ നൽകുക. തൈ ഇല്ലെങ്കിൽ 0 നൽകുക.'],
 enterSize:['أدخل المقاس بالأرقام.','Use numbers for the size.','سائز ہندسوں میں لکھیں۔','মাপ সংখ্যায় লিখুন।','መጠኑን በቁጥር ይጻፉ።','आकार अंकों में लिखें।','വലുപ്പം അക്കങ്ങളിൽ നൽകുക.'],
 pending:['محفوظ على هذا الجهاز','Saved on this device','اس ڈیوائس پر محفوظ ہے','এই ডিভাইসে সেভ হয়েছে','በዚህ መሣሪያ ላይ ተቀምጧል','इस डिवाइस पर सहेजा गया','ഈ ഉപകരണത്തിൽ സേവ് ചെയ്തു'],
 pendingInfo:['بانتظار الاتصال لإرسال الجرد. اترك الصفحة مفتوحة أو افتح الرابط نفسه على هذا الجهاز عند عودة الإنترنت.','Waiting for internet to send your count. Keep this page open or reopen the same link on this device when back online.','انٹرنیٹ ملتے ہی گنتی بھیج دی جائے گی۔ یہ صفحہ کھلا رکھیں یا انٹرنیٹ بحال ہونے پر اسی ڈیوائس پر یہی لنک دوبارہ کھولیں۔','ইন্টারনেট ফিরলে গণনা পাঠানো হবে। এই পৃষ্ঠা খোলা রাখুন অথবা সংযোগ ফিরলে এই ডিভাইসে একই লিংক আবার খুলুন।','ቆጠራው ኢንተርኔት ሲገኝ ይላካል። ገጹን ክፍት ይተዉ ወይም ኢንተርኔት ሲመለስ በዚሁ መሣሪያ ተመሳሳዩን አገናኝ ይክፈቱ።','गिनती भेजने के लिए इंटरनेट का इंतज़ार है। पेज खुला रखें या इंटरनेट आने पर इसी डिवाइस पर यही लिंक फिर खोलें।','കണക്ക് അയയ്ക്കാൻ ഇന്റർനെറ്റ് ലഭിക്കാൻ കാത്തിരിക്കുന്നു. പേജ് തുറന്നുവെക്കുക അല്ലെങ്കിൽ ഇന്റർനെറ്റ് വന്നാൽ ഇതേ ഉപകരണത്തിൽ ഇതേ ലിങ്ക് വീണ്ടും തുറക്കുക.'],
 sent:['تم إرسال الجرد','Count sent','گنتی بھیج دی گئی','গণনা পাঠানো হয়েছে','ቆጠራው ተልኳል','गिनती भेज दी गई','കണക്ക് അയച്ചു'],
 sentInfo:['نسختك بانتظار اعتماد المدير. يمكنك إغلاق الصفحة الآن.','Your count is waiting for manager approval. You can close this page now.','گنتی منیجر کی منظوری کی منتظر ہے۔ اب آپ صفحہ بند کر سکتے ہیں۔','গণনা ম্যানেজারের অনুমোদনের অপেক্ষায় আছে। এখন পৃষ্ঠা বন্ধ করতে পারেন।','ቆጠራው የሥራ አስኪያጁን ይሁንታ ይጠብቃል። አሁን ገጹን መዝጋት ይችላሉ።','मैनेजर की मंज़ूरी का इंतज़ार है। अब आप पेज बंद कर सकते हैं।','മാനേജറുടെ അംഗീകാരത്തിനായി കാത്തിരിക്കുന്നു. ഇനി പേജ് അടയ്ക്കാം.'],
 failed:['تعذر إرسال الجرد','Count not sent','گنتی نہیں بھیجی جا سکی','গণনা পাঠানো যায়নি','ቆጠራው አልተላከም','गिनती नहीं भेजी गई','കണക്ക് അയയ്ക്കാനായില്ല'],
 keep:['احتفظ بالبيانات على هذا الجهاز.','Keep your data on this device.','ڈیٹا اسی ڈیوائس پر محفوظ رکھیں۔','এই ডিভাইসে তথ্য রেখে দিন।','መረጃውን በዚህ መሣሪያ ላይ ያስቀምጡ።','जानकारी इसी डिवाइस पर रखें।','വിവരങ്ങൾ ഈ ഉപകരണത്തിൽ സൂക്ഷിക്കുക.'],
 openFailed:['تعذر فتح الجرد','Cannot open count','گنتی کا فارم نہیں کھل سکا','গণনার ফর্ম খোলা যায়নি','የቆጠራ ቅጹ አልተከፈተም','गिनती नहीं खुली','കണക്ക് തുറക്കാനായില്ല'],
 restartFailed:['تعذر فتح جرد جديد','Cannot start a new count','نئی گنتی شروع نہیں ہو سکی','নতুন গণনা শুরু করা যায়নি','አዲስ ቆጠራ መጀመር አልተቻለም','नई गिनती शुरू नहीं हुई','പുതിയ കണക്ക് തുടങ്ങാനായില്ല'],
 invalid:['الرابط غير صالح أو تم إيقافه.','This link is invalid or disabled.','یہ لنک درست نہیں یا اسے بند کر دیا گیا ہے۔','লিংকটি ভুল বা বন্ধ করা হয়েছে।','አገናኙ ልክ አይደለም ወይም ተዘግቷል።','लिंक गलत है या बंद कर दिया गया है।','ലിങ്ക് തെറ്റാണ് അല്ലെങ്കിൽ പ്രവർത്തനരഹിതമാണ്.'],
 first:['افتح الرابط أول مرة مع اتصال بالإنترنت.','Connect to the internet the first time you open this link.','پہلی بار یہ لنک کھولنے کے لیے انٹرنیٹ سے جڑیں۔','প্রথমবার লিংক খোলার সময় ইন্টারনেট চালু রাখুন।','አገናኙን ለመጀመሪያ ጊዜ ሲከፍቱ ከኢንተርኔት ጋር ይገናኙ።','लिंक पहली बार खोलते समय इंटरनेट से जुड़ें।','ആദ്യമായി ലിങ്ക് തുറക്കുമ്പോൾ ഇന്റർനെറ്റ് വേണം.'],
 saveFailed:['تعذر حفظ الجرد على الجهاز. لا تغلق الصفحة.','Could not save on this device. Keep this page open.','گنتی محفوظ نہیں ہو سکی۔ صفحہ بند نہ کریں۔','গণনা সেভ করা যায়নি। পৃষ্ঠা বন্ধ করবেন না।','ቆጠራውን ማስቀመጥ አልተቻለም። ገጹን አይዝጉ።','इस डिवाइस पर सहेज नहीं सके। पेज खुला रखें।','ഇവിടെ സേവ് ചെയ്യാനായില്ല. പേജ് തുറന്നുവെക്കുക.'],
 sendFailed:['تعذر الإرسال. حاول مرة أخرى.','Could not send. Try again.','بھیجا نہیں جا سکا۔ دوبارہ کوشش کریں۔','পাঠানো যায়নি। আবার চেষ্টা করুন।','መላክ አልተቻለም። እንደገና ይሞክሩ።','भेज नहीं सके। फिर कोशिश करें।','അയയ്ക്കാനായില്ല. വീണ്ടും ശ്രമിക്കുക.'],
 large:['حجم الجرد كبير. قلل عدد البنود.','Count too large. Use fewer items.','گنتی بہت بڑی ہے۔ اندراجات کم کریں۔','গণনার ফাইল বড়। আইটেম কমান।','የቆጠራው ፋይል ትልቅ ነው። የረድፎቹን ብዛት ይቀንሱ።','गिनती बहुत बड़ी है। मदें कम करें।','കണക്ക് വളരെ വലുതാണ്. ഇനങ്ങൾ കുറയ്ക്കുക.'],
 reopen:['أعد فتح الرابط لبدء جرد جديد.','Reopen this link to start a new count.','نئی گنتی کے لیے لنک دوبارہ کھولیں۔','নতুন গণনার জন্য লিংকটি আবার খুলুন।','አዲስ ቆጠራ ለመጀመር አገናኙን እንደገና ይክፈቱ።','नई गिनती के लिए यह लिंक फिर खोलें।','പുതിയ കണക്ക് തുടങ്ങാൻ ഇതേ ലിങ്ക് വീണ്ടും തുറക്കുക.'],
 stopped:['تم إيقاف الرابط. تواصل مع المدير.','This link has been disabled. Contact the manager.','لنک بند کر دیا گیا ہے۔ منیجر سے رابطہ کریں۔','লিংকটি বন্ধ করা হয়েছে। ম্যানেজারের সঙ্গে যোগাযোগ করুন।','አገናኙ ተዘግቷል። ሥራ አስኪያጁን ያነጋግሩ።','लिंक बंद कर दिया गया है। मैनेजर से संपर्क करें।','ലിങ്ക് നിർത്തിയിരിക്കുന്നു. മാനേജറെ ബന്ധപ്പെടുക.'],
 badData:['تحقق من بيانات الجرد.','Check the count details.','گنتی کی تفصیلات چیک کریں۔','গণনার তথ্য যাচাই করুন।','የቆጠራውን መረጃ ያረጋግጡ።','गिनती का विवरण जाँचें।','കണക്കിലെ വിവരങ്ങൾ പരിശോധിക്കുക.'],
 fallback:['تحقق من الاتصال وحاول مجددا.','Check your connection and try again.','انٹرنیٹ چیک کر کے دوبارہ کوشش کریں۔','ইন্টারনেট সংযোগ দেখে আবার চেষ্টা করুন।','የኢንተርኔት ግንኙነቱን አረጋግጠው እንደገና ይሞክሩ።','इंटरनेट जाँचें और फिर कोशिश करें।','ഇന്റർനെറ്റ് പരിശോധിച്ച ശേഷം വീണ്ടും ശ്രമിക്കുക.']
};
let locale=0;
const t=(key,...args)=>key?words[key][locale].replace(/\{(\d+)\}/g,(_,i)=>args[i]):'';
const getError=e=>['invalid','first','saveFailed','sendFailed','large','reopen','stopped','badData'].find(k=>words[k][0]===(e?.message||e))||'fallback';
const today=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Asia/Riyadh',year:'numeric',month:'2-digit',day:'2-digit'}).format(new Date());
function normalizeInput(input){
  let value=digits(input.value);
  if(input.dir==='ltr')value=value.replace(/٫/g,'.');
  if(value===input.value)return;
  const start=input.selectionStart,end=input.selectionEnd;
  input.value=value;
  if(start!=null)input.setSelectionRange(start,end);
}
const clean=s=>digits(s).normalize('NFC').replace(/[\u200e\u200f\u061c\u202a-\u202e\u2066-\u2069]/g,'').trim().replace(/\s+/g,' ');
const norm=s=>clean(s).toLowerCase();
const measure=s=>clean(s).replace(/٫/g,'.').replace(/\s*(?:إلى|الى|[-–])\s*/g,'–').split('–').map(x=>/^\d+(\.\d+)?$/.test(x)?String(Number(x)):x).join('–');
const number=U.fmt;
const counted=r=>U.validQty(r.qty,U.area(r));
function setUnit(r,area){
  r.pot=area?U.areaUnit:'';r.spec=area?'area':'';
  r.diameter=r.height='';delete r.area;
  delete r.pickKind;delete r.otherType;delete r.sizeQuery;
  if(area)r.name=U.turf;
}
const initial=(name='')=>({name,pot:'',height:'',diameter:'',spec:'',barcode:'',plot:'',qty:''});
const presets=()=>task.rows.map(r=>({...initial(),...r,qty:''}));
let choices=[],legacyDraft=false;
const bedText=b=>[t('plotLabel',b.number),b.name].filter(Boolean).join(' · ');
// Both forms use the decrypted invitation. Keep its heading outside collapsible details.
function invitationTitle(){
 const site=nurseryNames.get(task?.site)||task?.site;
 const heading=document.querySelector('header h1').textContent;
 if(!site){document.title=heading+' | '+t('brand');return}
 const branchName=site.replace(/^(?:فرع|مشتل)\s+/,'');
 const branch=task.retail?'فرع '+branchName:site;
 const fixed=task.farmBeds?.find(b=>b.number===task.bed);
 const place=[branch,fixed?bedText(fixed):task.bed].filter(Boolean).join(' / ');
 const english=langs[locale]==='en'&&typeof task.shareEnglish==='string'&&task.shareEnglish.trim();
 const title=english||(typeof task.shareTitle==='string'?task.shareTitle.trim():'');
 // A manager can also paste the complete "location / assignment" caption.
 let detail=title;
 for(const prefix of [place,branch,site,task.site]){
  if(title===prefix){detail='';break}
  if(!title.startsWith(prefix))continue;
  const rest=title.slice(prefix.length);
  if(/^[\s/·:–—،-]/.test(rest)){detail=rest.replace(/^[\s/·:–—،-]+/,'');break}
 }
 const line=byId('shareTitle');
 line.textContent=detail;line.hidden=!detail;
 const localizedPlace=task.retail?t('branch',branchName)+place.slice(branch.length):place;
 const caption=english||[localizedPlace,detail].filter(Boolean).join(' / ');
 document.title=[caption,!title&&heading,t('brand')].filter(Boolean).join(' | ');
}
const chosenBed=()=>choices.find(b=>b.number===bed.value);
function selectBed(number){
 if(busy||task.bed||!choices.some(b=>b.number===number)||bed.value===number)return;
 const next=choices.find(b=>b.number===number);
 if(chosenBed()&&rows.some(counted)&&!confirm(t('changeBed',bedText(next))))return;
 bed.value=number;clearUndo();
 const focused=document.activeElement?.closest?.('[data-bed-number]');
 const parent=focused?.closest('#bedMap,#bedChoices');
 renderBeds();dirty();
 // Repainting a selected polygon must not lose the keyboard's position.
 if(parent)Array.from(parent.querySelectorAll('[data-bed-number]')).find(b=>b.dataset.bedNumber===number)?.focus({preventScroll:true});
}
// Folding location details is purely visual. The same controls and draft stay mounted.
function detailsOpen(open){
  byId('fieldDetails').hidden=!open;
  const control=byId('fieldFocus'),label=control.querySelector('span');
  control.setAttribute('aria-expanded',String(open));
  label.dataset.t=open?'hideDetails':'showDetails';
  label.textContent=t(label.dataset.t);
  const badge=byId('focusBed');
  badge.textContent=chosenBed()?bedText(chosenBed()):task.bed?'':clean(bed.value);
  badge.hidden=open||!badge.textContent;
}
byId('fieldFocus').onclick=()=>detailsOpen(byId('fieldDetails').hidden);
function renderBeds(){
 const picker=byId('bedPicker'),map=byId('bedMap'),buttons=byId('bedChoices');
 const offered=(task.farmBeds||[]).filter(b=>!task.bed||b.number===task.bed);
 // A draft from the earlier multi-plot form must never silently move to a
 // single bed when its manager later enables a map for the same link.
 if(offered.length&&task.legacyBeds&&(rows.some(r=>clean(r.plot))||
    (bed.value&&!offered.some(b=>b.number===bed.value))))legacyDraft=true;
 choices=legacyDraft?[]:offered;
 const mapped=!!choices.length,fixed=!!task.bed;
 byId('bedField').hidden=bed.disabled=mapped||fixed;
 picker.hidden=!mapped;
 byId('place').textContent=[nurseryNames.get(task.site)||task.site,!mapped&&task.bed].filter(Boolean).join(' · ');
 if(!mapped){map.replaceChildren();buttons.replaceChildren();detailsOpen(!byId('fieldDetails').hidden);return}
 if(fixed)bed.value=task.bed;
 else if(!chosenBed())bed.value='';
 detailsOpen(!byId('fieldDetails').hidden||!chosenBed());
 byId('bedHeading').textContent=t(fixed?'fixedBed':'chooseBed');
 const status=byId('bedChoice');
 status.textContent=chosenBed()?bedText(chosenBed()):'';
 buttons.hidden=fixed;buttons.removeAttribute('aria-invalid');buttons.replaceChildren();
 map.innerHTML=workerSvg(choices,bed.value);
 const svg=map.querySelector('svg');
 svg?.setAttribute('aria-label',t('bedMap'));
 if(svg&&nurseryNames.has(task.site)&&task.site!=='المزرعة الرئيسية'){
  // The shared renderer includes the main farm perimeter and lanes.
  // Keep the assigned polygons and labels, and fit the view to their own extent.
  svg.querySelectorAll(':scope > polygon,:scope > path').forEach(e=>e.remove());
  const pts=choices.flatMap(b=>b.points),xs=pts.map(p=>p[0]),ys=pts.map(p=>p[1]);
  const x=Math.min(...xs),y=Math.min(...ys);
  svg.setAttribute('viewBox',[x-32,y-32,Math.max(...xs)-x+64,Math.max(...ys)-y+64].join(' '));
  if(choices.length>1)for(const label of svg.querySelectorAll('[data-bed-number] > g')){
   label.setAttribute('transform',label.getAttribute('transform')+' scale(0.55)');
  }
 }
 for(const mark of map.querySelectorAll('[data-bed-number]')){
  const b=choices.find(v=>v.number===mark.dataset.bedNumber);
  if(!b)continue;
  mark.setAttribute('aria-label',bedText(b));
  if(fixed){mark.setAttribute('aria-disabled','true');mark.setAttribute('tabindex','-1')}
 }
 if(!fixed)for(const b of choices){
  const option=button('bed-choice','',()=>selectBed(b.number));
  option.dataset.bedNumber=b.number;
  option.setAttribute('aria-pressed',String(b.number===bed.value));
  option.setAttribute('aria-label',bedText(b));
  option.append(node('bdi','',b.number));
  if(b.name)option.append(node('bdi','bed-name',b.name));
  buttons.append(option);
 }
}
function pickFromMap(e){
 if(e.type==='keydown'&&!['Enter',' '].includes(e.key))return;
 const mark=e.target.closest('[data-bed-number]');
 if(mark){e.preventDefault();selectBed(mark.dataset.bedNumber)}
}
byId('bedMap').onclick=byId('bedMap').onkeydown=pickFromMap;
let lastMessage=['loading','','…'],draftKey='',lastError=[],returnOffer,checkingReturn=false;
const requestHeading=f=>t(f.kind==='confirm'?'confirmRequest':'editRequest');
function reviewLabels(){
  if(practice){
   sheet.querySelector('.send span').textContent=t('preview');
   byId('title').textContent=t('preview');
   byId('submit').hidden=true;
   modal.querySelector('[data-t=practice]').hidden=false;
  }
  const f=task?.followUp;
  byId('managerReview').hidden=!f?.data;
  if(!f?.data)return;
  byId('managerRequest').textContent=requestHeading(f);
  byId('managerNote').textContent=f.note;
  sheet.querySelector('.send span').textContent=t(f.kind==='confirm'?'verifyCount':'resend');
}
function renderMessage(){
  const [heading,body,icon,action]=lastMessage;
  byId('status').setAttribute('aria-busy',String(heading==='loading'));
  byId('heading').textContent=t(heading);
  byId('explain').textContent=t(body)+(heading==='failed'?'\n'+t('keep'):'');
  byId('symbol').textContent=icon; byId('restart').hidden=action!=='restart'||!!task?.followUp; byId('retry').hidden=action!=='retry';
  byId('restart').textContent=t(!task?.bed&&task?.farmBeds?.length>1?'anotherCount':'restart');
  byId('openReturn').hidden=!returnOffer;
  if(returnOffer){
    byId('heading').textContent=requestHeading(returnOffer);
    byId('explain').textContent=returnOffer.note;
    byId('symbol').textContent='↩';byId('restart').hidden=true;
  }
  reviewLabels();
}
async function checkReturn(){
  if(checkingReturn||!task?.sent||!sheet.hidden||busy||document.hidden)return;
  const receipt=task.completedId;
  checkingReturn=true;
  try{
    const offer=await findReturn(task);
    if(task.sent&&task.completedId===receipt&&sheet.hidden&&!busy){returnOffer=offer;renderMessage()}
  }catch{}finally{checkingReturn=false}
}
byId('openReturn').onclick=()=>{if(returnOffer&&!busy)location.hash=returnOffer.hash};
document.addEventListener('visibilitychange',checkReturn);
window.addEventListener('online',checkReturn);
window.addEventListener('focus',checkReturn);
setInterval(()=>{if(navigator.onLine&&!returnOffer)checkReturn()},60000);
function message(...args){
  retail?.hide();
  lastMessage=args;sheet.hidden=true;byId('status').hidden=false;renderMessage();
}
function syncState({queued,error,continued,draft,reopen}){
  if(continued){
    // A page reopened mid-flight has a receipt but no loaded template.
    if(reopen||!retail){location.reload();return}
    returnOffer=null;retail.hide();retail.start(draft);network();
    return;
  }
  if(error)message('failed',getError(error),'!','retry');
  else if(queued)message('pending','pendingInfo','↑','retry');
  else{
    message(task.followUp?'responseSent':'sent','sentInfo','✓','restart');
    if(!busy)checkReturn();
  }
}
function network(){
  byId('connection').hidden=navigator.onLine && !task?.offline;
  byId('connection').textContent=t(navigator.onLine?'local':'offline');
}
function draftStatus(key,warning=false){
  draftKey=key;byId('memory').dataset.state=key;byId('memory').textContent=t(key);
  byId('memory').classList.toggle('alert',warning);
  const notice=document.querySelector('#tally .bt-issue');
  if(notice){notice.hidden=!warning;notice.textContent=warning?t(key):''}
}
function showError(){
  const [key,row]=lastError;
  const text=t(key,number(MAX));
  byId('error').textContent=row?t('item',row,text):text;
}
// Session-only undo. Never reinsert a deleted entry into a different bed or count.
let removedRow=null;
function updateUndo(){
  const ok=removedRow&&removedRow.bed===bed.value&&rows.length<MAX;
  byId('lastRemoval').hidden=!ok;
  byId('removedLabel').textContent=ok?t('removed',removedRow.index+1):'';
}
function clearUndo(){removedRow=null;updateUndo()}
byId('dropUndo').onclick=clearUndo;
byId('undoRow').onclick=()=>{
  if(!removedRow||busy||sheet.hidden||removedRow.bed!==bed.value||rows.length>=MAX)return;
  const {index,row}=removedRow;
  if(index<task.rows.length||index>rows.length)return;
  tally.shift(index,1);rows.splice(index,0,row);activeRow=index;search.value='';page=Math.floor(index/PAGE);
  clearUndo();draw();dirty();
  const item=list.querySelector('[data-row="'+index+'"]');
  item.tabIndex=-1;item.focus({preventScroll:true});item.scrollIntoView({block:'center'});
};
// Keep language slots stable, switching the selected one back to Arabic.
const showLanguage=languagePicker(byId('languages'),language);
function language(code){
  locale=Math.max(0,langs.indexOf(code));code=langs[locale];
  showLanguage(code);
  for(const hint of sheet.querySelectorAll('.entry-hint'))hint.textContent=t('entry');
  for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);
  for(const e of document.querySelectorAll('[data-ph]'))e.placeholder=t(e.dataset.ph);
  for(const e of document.querySelectorAll('[data-aria]'))e.setAttribute('aria-label',t(e.dataset.aria));
  network();renderMessage();showError();updateUndo();
  byId('memory').textContent=t(draftKey);
  retail?.language();
  invitationTitle();
  if(!sheet.hidden){
    renderBeds();
    const unfolded=Array.from(list.querySelectorAll('details[open]'),el=>el.closest('article').dataset.row);
    draw();
    for(const i of unfolded){const d=list.querySelector('[data-row="'+i+'"] details');if(d)d.open=true}
  }
}
language(preferredLanguage());

// The guide only points to existing controls. It never opens an editor,
// changes a draft, or clicks an action on the worker's behalf.
const guide=byId('fieldGuide');
byId('guideClose').onclick=()=>guide.close();
byId('fieldHelp').onclick=()=>{
 const topics=byId('guideTopics');
 topics.replaceChildren();
 function topic(title,answer,target){
  const box=node('details');
  box.setAttribute('name','field-tip');
  box.append(node('summary','',title),node('p','',answer));
  if(target&&!target.closest('[hidden]')){
   const jump=button('',t('showHere'),()=>{
    guide.close();
    if(!target.isConnected||target.closest('[hidden]'))return;
    target.scrollIntoView({block:'center'});
    target.classList.add('guide-target');
    setTimeout(()=>target.classList.remove('guide-target'),2400);
   });
   jump.setAttribute('aria-label',t('showHere')+' · '+title);
   box.append(jump);
  }
  topics.append(box);return box;
 }
 let first;
 if(retail?.visible()){
  first=retail.help(topic);
 }else if(!sheet.hidden){
  const folded=byId('fieldDetails').hidden;
  const bedHelp=topic(t(task.bed?'fixedBed':'plot'),(folded?t('showDetails')+' · ':'')+
    t(task.bed?'bedLocked':choices.length?'bedHelp':'bedFree'),
    folded?byId('fieldFocus'):choices.length?byId('bedPicker'):task.bed?byId('place'):byId('bedField'));
  const openCard=list.querySelector('article:not(.is-compact):not(.surface)');
  const card=openCard?.matches('.entry:not([data-stage="4"])')||openCard?.querySelector('.plant-panel:not([hidden])')?null:openCard;
  const existing=openCard||byId('batchBar').querySelector('.bt-new')||list.querySelector('article:not(.surface)')||byId('add');
  const grid=topic(tallyWords.grid[locale],t('gridHelp'),card?.querySelector('.bt-grid')||existing);
  topic(tallyWords.direct[locale],t('directHelp'),card?.querySelector('.bt-direct')||existing);
  topic(t('diameter'),t('gradeHelp'),card?.querySelector('.diameter')||byId('batchBar').querySelector('.bt-history')||existing);
  const turf=list.querySelector('article.surface');
  const area=turf&&topic(t('areaQty'),t('enterArea'),turf);
  const offline=topic(t('offline'),practice?t('practice'):t('first')+' '+t('draftHelp'),byId('counter'));
  const send=topic(sheet.querySelector('.send span').textContent,practice?t('practice'):t('sendHelp'),sheet.querySelector('.send'));
  first=!practice&&(!navigator.onLine||draftKey==='saveFailed')?offline:choices.length&&!chosenBed()?bedHelp:
    rows.every(complete)?send:!card&&area?area:grid;
 }else{
  first=topic(byId('heading').textContent,byId('explain').textContent||t('first'),byId('status'));
  if(!task?.sent&&!task?.pending)topic(t('offline'),t('first')+' '+t('draftHelp'));
 }
 if(retail?.visible()||!sheet.hidden){
  const target=retail?.visible()?byId('rt-product'):byId('finder').hidden?byId('add'):search;
  topic(t('nameHelp'),t('nameTip'),target);
 }
 first.open=true;
 guide.showModal();guide.scrollTop=0;
};
function displayPot(v){
  v=canonical(v);
  if(U.productionCode(v))return t('productionType',v);
  if(U.area({pot:v}))return langs[locale]==='ar'?'م²':'m²';
  const pot=/^مركن (\d+(?:\.\d+)?)$/.exec(v),bag=/^كيس (\d+(?:\.\d+)?) لتر$/.exec(v);
  return pot?t('potType','M'+pot[1]):bag?t('bagType','K'+bag[1]):v;
}
function canonicalPot(v){
  const n=digits(v).match(/\d+(?:\.\d+)?/)?.[0];if(!n)return v;
  for(const key of ['potType','bagType']){
    const labels=words[key].map(label=>label.replace('{0}',n));
    if(labels.some(label=>norm(label)===norm(v)))return labels[0];
  }
  return v;
}
let activeRow=0;
function rowIssue(r,i){
  // Applied batches have no editable fields. Check fresh parts in the tally picker.
  if(tally.active(i))return;
  return generalEntryIssue(r,task,i,canonicalPot);
}
const tally=createTally({
 state:()=>({rows,task,lang:langs[locale],locale,bed:chosenBed()?bedText(chosenBed()):clean(bed.value)}),
 commit(next,i){
  clearUndo();rows=next.length?next:[initial()];activeRow=Math.max(0,Math.min(i,rows.length-1));
  page=Math.floor(activeRow/PAGE);search.value='';draw();dirty();
  const target=list.querySelector('[data-row="'+activeRow+'"]');
  target?.scrollIntoView({block:'nearest'});
 },
 eligible(i){
  if(choices.length&&!chosenBed()){fail('chooseBed',byId('bedChoices').querySelector('button'));return false}
  const r=rows[i];
  if(!r||U.area(r))return false;
  const key=rowIssue(r,i);
  if(key){fail('entry',go(i,key),i+1);return false}
  if(!clean(r.name)){fail('enterName',go(i,'name'),i+1);return false}
  if(i>=task.rows.length&&(!clean(r.pot)||U.invalidProduction(r.pot))){fail('enterPot',go(i,'pot'),i+1);return false}
  if(!validDiameter(r,i)){fail('enterSize',go(i,'diameter'),i+1);return false}
  if(i>=task.rows.length&&!validMeasure(r.height)){fail('enterSize',go(i,'height'),i+1);return false}
  if(r.qty!==''&&!counted(r)){fail('enterQty',go(i,'qty'),i+1);return false}
  activeRow=i;return true;
 },
 displayPot,t,clean,measure,normalizeInput,validMeasure,initial,dirty
});
function store(){
  clearTimeout(timer);timer=null;
  if(practice){draftStatus("practice");return saving}
  const v=version;
  const data={...tally.snapshot(),worker:worker.value,bed:bed.value,date:date.value,rows:rows.map(r=>({...r})),page,activeRow,
    extraOpen:!!list.querySelector('[data-row="'+activeRow+'"] details[open]')};
  saving=saving.then(()=>saveDraft(task,data)).then(()=>{
    if(v===version)draftStatus('saved');
  }).catch(()=>{
    if(v===version)draftStatus('saveFailed',true);
  });
  return saving;
}
function dirty(){
  version++;
  // Coalesce handlers from a single tap, not the whole typing session.
  if(!timer)timer=setTimeout(store,0);
  draftStatus(practice?'practice':'saving');byId('error').hidden=true;summary();
}
document.addEventListener('visibilitychange',()=>{if(document.hidden && timer)store()});
window.addEventListener('pagehide',()=>{if(timer)store()});
window.addEventListener('offline',()=>{if(timer)store()});
list.addEventListener('focusin',e=>{
  const item=e.target.closest('article');if(item)activeRow=Number(item.dataset.row);
});
list.addEventListener('input',e=>{
  const item=e.target.closest('article');if(item)activeRow=Number(item.dataset.row);
},true);
function summary(){
  const finished=rows.filter(complete),done=finished.length;
  const breakdown=plantBreakdown(finished,langs[locale],clean);
  byId('progress').textContent=t('done',number(done),number(rows.length));
  byId('gauge').max=Math.max(rows.length,1);byId('gauge').value=done;
  for(const [id,value,show] of [
    ['total',breakdown.total,true],
    ['totalPlants',breakdown.plants,breakdown.hasPlants||!done],
    ['totalArea',breakdown.metres,breakdown.hasArea]
  ]){
    const el=byId(id),formatted=number(value);
    if(el.textContent!==formatted)el.textContent=formatted;
    el.parentElement.hidden=!show;
  }
  const types=byId('plantTypes');
  byId('typeDetails').hidden=!done;
  if(types.textContent!==breakdown.types)types.textContent=breakdown.types;
  byId('typeAmounts').replaceChildren(...breakdown.categories.map(c=>{
    const amount=[c.hasPlants&&number(c.plants)+' '+t('plantUnit'),c.hasArea&&number(c.metres)+' '+displayPot(U.areaUnit)];
    const row=node('li');
    row.append(node('span','',c.label),node('bdi','',amount.filter(Boolean).join(' · ')));
    return row;
  }));
  byId('next').hidden=rows.length<2||done===rows.length;byId('add').disabled=rows.length>=MAX;
  return breakdown;
}
function fail(key,input,row){
  lastError=[key,row];byId('error').hidden=false;showError();
  if(input){
    if(byId('fieldDetails').contains(input))detailsOpen(true);
    if(input===bed)byId('bedField').open=true;
    input.setAttribute('aria-invalid','true');
    input.focus({preventScroll:true});input.scrollIntoView({block:'center'});
  }
}
function node(tag,cls,text){
  const e=document.createElement(tag);if(cls)e.className=cls;
  if(text!==undefined)e.textContent=text;return e;
}
function button(cls,text,fn){
  const btn=node('button',cls,text);btn.type='button';btn.onclick=fn;return btn;
}
function entryHint(input){
  const hint=input.parentElement.querySelector('.entry-hint');
  if(allowedEntry(input.value)){hint?.remove();return}
  input.setAttribute('aria-invalid','true');
  if(hint)return;
  const notice=node('small','alert entry-hint',t('entry'));
  notice.setAttribute('role','alert');input.after(notice);
}
function field(row,i,key,max){
  const label=node('label',key,t(key));
  const input=node('input');input.type='text';input.maxLength=max;input.value=row[key]||'';
  input.dataset.key=key;
  input.setAttribute('aria-label',t(key)+' · '+(i+1));
  input.dir=['name','pot','plot'].includes(key)?'auto':'ltr';
  if(key==='name'){input.placeholder=t('name')}
  if(key==='plot'){
    input.placeholder=t('optional');input.enterKeyHint='done';
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(counted(row))finish(i);else go(i,'qty')}};
  }
  if(key==='diameter'||key==='height')input.inputMode='decimal';
  if(key==='qty'){
    input.required=true;input.inputMode='numeric';input.enterKeyHint='done';
    input.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();if(finish(i)&&rows.some(r=>!counted(r)))next(i)}};
  }
  input.oninput=e=>{
    if(!e.isComposing&&key!=='name')normalizeInput(input);
    if(key==='name'&&U.isTurf(input.value)!==U.area(row)){
      if(row.qty&&!window.confirm(t('newUnit'))){input.value=row.name;return}
      row.qty='';row.barcode='';setUnit(row,U.isTurf(input.value));
      if(U.area(row))input.value=U.turf;
      input.closest('article').resetUnit?.();
    }
    row[key]=input.value;
    const item=input.closest('article');item.classList.toggle('done',complete(row,i));
    dirty();
  };
  label.append(input);return label;
}
// Preserve the visual distinction between presets that differ only by height.
const sizeKey=r=>JSON.stringify([r.name,r.pot,r.diameter].map(norm));
const heightKeys=new Set();
function card(i){
  const r=rows[i],fixed=i<task.rows.length;
  if(!fixed&&U.isTurf(r.name)&&!r.pot)setUnit(r,true);
  const item=node('article',complete(r,i)?'done':'');item.dataset.row=i;
  const n=node('bdi','number',i+1),qty=field(r,i,'qty',10);
  n.setAttribute('aria-label',t('rowNo',i+1));
  item.setAttribute('aria-label',t('rowNo',i+1));
  const split=node('div','split'),size=button('size',t('size'),()=>add(i));
  size.setAttribute('aria-label',t('size')+' · '+(i+1));
  const opts={r,i,rows,assigned:task.rows,sizes:task.sizes,calipers:task.calipers,lang:langs[locale],t,field,displayPot,dirty};
  const head=node('div','heading'),status=node('span','row-state',t('working'));
  head.append(n,status);item.append(head);
  if(!fixed&&!tally.active(i)&&rows.length>1)head.append(button('remove',t('remove'),()=>{
    if(Object.values(r).some(Boolean)&&!window.confirm(t('deleteQuestion')))return;
    removedRow={index:i,row:{...r},bed:bed.value};
    rows.splice(i,1);tally.shift(i+1,-1);activeRow=Math.max(0,Math.min(rows.length-1,i));draw();dirty();
    const undo=byId('undoRow');
    undo.focus({preventScroll:true});undo.scrollIntoView({block:'nearest'});
  }));
  const fields=node('div','fields'),extra=node('div','row-extra');
  if(fixed){
    item.classList.add('assigned');
    const description=node('div','description'),name=node('div','assignment-name');
    const info=node('span','preset-container');
    const badge=sizeIcon(r.pot);if(badge)info.append(badge);
    info.append(node('bdi','',displayPot(r.pot)));
    name.append(plantCaption(r.name,langs[locale]),info);
    if(r.height||r.barcode){
      const more=node('details','preset-more');
      const peek=heightKeys.has(sizeKey(r))&&r.height?t('cm',r.height):t('dimensions');
      more.append(node('summary','',peek));
      if(r.height)more.append(node('span','',t('cm',r.height)));
      if(r.barcode)more.append(node('bdi','',t('barcode')+' '+r.barcode));
      name.append(more);
    }
    description.append(plantThumb(r.name,langs[locale]),name);fields.append(description);
  }else{
    item.classList.add('entry');
    const newVessel=()=>guardPicker(containerPicker,{...opts,onPick(){
      const hasDiameter=rows.some((o,j)=>i!==j&&o.diameter&&norm(r.name)===norm(o.name)&&norm(o.pot)===norm(r.pot));
      if((hasDiameter||item.querySelector('.diameter').hasSuggestions)&&!r.diameter)go(i,'diameter');
      else go(i,'qty');
    }});
    let vessel=newVessel();
    fields.append(guardPicker(plantPicker,opts),vessel);
    const more=node('details'),dims=node('div','dims');
    const barcode=field(r,i,'barcode',32);barcode.classList.add('wide');
    dims.append(field(r,i,'height',10),barcode);
    more.append(node('summary',null,t('dimensions')),dims);
    extra.append(more);
    item.resetUnit=()=>{
      const replacement=newVessel();vessel.replaceWith(replacement);vessel=replacement;
      const dia=item.querySelector('.diameter');dia.replaceWith(diameterPicker(opts));
      for(const key of ['height','barcode','qty'])item.querySelector('[data-key="'+key+'"]').value='';
      syncUnit();
    };
    item.refreshSteps=()=>{
      const stage=!clean(r.name)?1:U.area(r)?4:!vessel.classList.contains('sizing')&&!vessel.classList.contains('picked')?2:
        !r.pot||!vessel.classList.contains('picked')?3:4;
      item.dataset.stage=stage;
      item.classList.toggle('done',complete(r,i));
    };
    item.addEventListener('input',item.refreshSteps);
    item.addEventListener('plant-step',item.refreshSteps);
    item.addEventListener('picked',item.refreshSteps);
    item.refreshSteps();
  }
  split.classList.add('measure-count');split.append(diameterPicker(opts),qty,tally.methods(i));
  extra.append(size);item.append(fields,split,extra);
  function syncUnit(){
    const area=U.area(r),label=t(area?'areaQty':'qty'),input=qty.querySelector('input');
    item.classList.toggle('surface',area);
    input.inputMode=area?'decimal':'numeric';input.maxLength=area?15:10;
    input.setAttribute('aria-label',label+' · '+(i+1));input.removeAttribute('aria-invalid');
    qty.replaceChildren(label,input);
    for(const el of item.querySelectorAll('.pot-picker,.diameter,.height,.size'))el.hidden=area;
    if(!fixed){
      for(const [cls,num] of [['.plant-picker label',1],['.pot-label',2],['.vessel-size',3],['.diameter-label',3],['.qty',area?2:4]]){
        const el=item.querySelector(cls);el.classList.add('step-title');
        el.querySelector('.step-no')?.remove();
        const badge=node('span','step-no',num);badge.setAttribute('aria-hidden','true');el.prepend(badge);
      }
    }
    item.refreshSteps?.();
  }
  syncUnit();
  const line=node('div','plot-line');
  const done=button('row-done',t('finishRow')+' ✓',()=>finish(i));
  done.setAttribute('aria-label',t('finishRow')+' · '+t('rowNo',i+1));
  if(choices.length){
    line.classList.add('single-bed');line.append(done);extra.before(line);
  }else{
    const plot=field(r,i,'plot',34),chips=node('div','plot-suggest');
    line.append(plot,done);chips.hidden=true;extra.before(line,chips);
    plot.querySelector('input').addEventListener('focus',()=>suggestPlots(item,i));
    plot.querySelector('input').addEventListener('input',()=>suggestPlots(item,i));
  }
  const compact=button('row-compact','',()=>tally.active(i)?tally.history(i):go(i));
  const repeat=button('repeat-bed',t('repeatBed'),()=>anotherBed(i));
  repeat.setAttribute('aria-label',t('repeatBed')+' · '+t('rowNo',i+1));
  repeat.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="8" y="8" width="13" height="13" rx="3"/><path d="M5 16H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2v1m-1 6v7m-3.5-3.5h7"/></svg>');
  compact.hidden=repeat.hidden=true;
  item.prepend(compact,repeat);
  if(tally.active(i)){
    item.classList.add('batch-row');
    // The details view edits each contribution, never a second copy of the total.
    for(const e of item.querySelectorAll('input,button,select'))if(e!==compact&&e!==repeat)e.disabled=true;
  }
  if(complete(r,i))fold(item,true);
  return item;
}
function validMeasure(input){
  const s=measure(input);
  return !s||s.length<=10&&/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(s);
}
function validDiameter(r,i){
  const preset=task.rows[i];
  return preset&&preset.diameter===r.diameter||validMeasure(r.diameter);
}
function complete(r,i){
  if(rowIssue(r,i))return false;
  if(U.area(r))return counted(r)&&!!clean(r.name)&&(i<task.rows.length||U.isTurf(r.name));
  return counted(r)&&!!clean(r.name)&&validDiameter(r,i)&&(i<task.rows.length||(
    !!clean(r.pot)&&!/متر مربع|م²|m²/i.test(r.pot)&&validMeasure(r.height)
  ));
}
function fold(item,closed){
  const i=Number(item.dataset.row),r=rows[i];
  if(closed&&!complete(r,i))return;
  const compact=item.querySelector('.row-compact'),repeat=item.querySelector('.repeat-bed');
  if(!compact)return;
  if(closed){
    const desc=node('span','brief');
    const title=plantCaption(clean(r.name),langs[locale]);title.classList.add('brief-title');
    const spec=[U.area(r)?'':displayPot(r.pot),r.diameter?t('inches',r.diameter):'',r.height?t('cm',r.height):''].filter(Boolean).join(' · ');
    desc.append(title);
    if(clean(r.plot))desc.append(node('bdi','brief-plot',clean(r.plot)));
    desc.append(node('span','brief-size',spec));
    const qty=node('span','brief-count');
    qty.append(node('bdi','',number(Number(r.qty))+(U.area(r)?' '+displayPot(r.pot):'')),node('span','brief-edit',t('editRow')));
    compact.replaceChildren(node('bdi','number',i+1),desc,qty);
    compact.setAttribute('aria-label',[t('editRow'),t('rowNo',i+1),plantText(r.name,langs[locale]),spec,r.plot,t(U.area(r)?'areaQty':'qty'),r.qty].filter(Boolean).join(' · '));
  }else compact.replaceChildren();
  item.classList.toggle('is-compact',closed);
  item.setAttribute('aria-label',t('rowNo',i+1)+' · '+t(closed?'counted':'working'));
  compact.hidden=!closed;
  repeat.hidden=!!choices.length||!closed||!clean(r.pot)||rows.length>=MAX;
}
function finish(i){
  const item=list.querySelector('[data-row="'+i+'"]'),r=rows[i];
  if(!item)return false;
  const fieldKey=rowIssue(r,i);
  if(fieldKey){fail('entry',go(i,fieldKey),i+1);return false}
  if(!complete(r,i)){
    if(U.area(r)){fail('enterArea',go(i,'qty'),i+1);return false}
    const key=!clean(r.name)?'name':i>=task.rows.length&&(!clean(r.pot)||/متر مربع|م²|m²/i.test(r.pot))?'pot':
      !counted(r)?'qty':!validDiameter(r,i)?'diameter':'height';
    fail(({name:'enterName',pot:'enterPot',qty:'enterQty'})[key]||'enterSize',go(i,key),i+1);
    return false;
  }
  activeRow=i;fold(item,true);if(timer)store();item.querySelector('.row-compact').focus({preventScroll:true});
  item.scrollIntoView({block:'nearest'});return true;
}
function anotherBed(i){
  if(choices.length)return;
  if(rows.length>=MAX)return fail('tooMany');
  const {name,pot,diameter,height}=rows[i];
  rows.push({...initial(name),pot,diameter,height,...(U.area(rows[i])?{spec:'area'}:{})});activeRow=rows.length-1;
  search.value='';page=Math.floor((rows.length-1)/PAGE);
  draw();dirty();go(rows.length-1,'qty');
}
function suggestPlots(item,i){
  const group=item.querySelector('.plot-suggest'),input=item.querySelector('input[data-key=plot]');
  const matches=item.priorPlots||[];
  if(!group||!input)return;
  const show=!clean(input.value)&&(matches.length>0||input===document.activeElement);
  group.hidden=!show;
  if(!show)return;
  const used=new Map();
  let next=matches.length+1;
  for(const [j,row] of rows.entries()){
    const name=clean(row.plot);
    if(j===i||!name)continue;
    used.set(norm(name),name);
    if(/^\d{1,4}$/.test(name)||words.plotLabel.some(v=>v.replace('{0}',name.match(/\d{1,4}$/)?.[0])===name))
      next=Math.max(next,Number(name.match(/\d+$/)[0])+1);
  }
  const others=[...used.values()].reverse().filter(v=>!matches.some(j=>norm(rows[j].plot)===norm(v)));
  const choices=[t('plotLabel',next),...others.filter(allowedEntry).slice(0,2)];
  group.replaceChildren(...choices.map((value,j)=>button('plot-choice',value,()=>{
    // Localize the button, keep the suggested plot name consistent across workers.
    input.value=j?value:words.plotLabel[0].replace('{0}',next);
    input.dispatchEvent(new Event('input',{bubbles:true}));go(i,'qty');
  })));
}
function onDuplicate(i,prior){
  const item=list.querySelector('[data-row="'+i+'"]');
  if(!item)return;
  item.priorPlots=prior;suggestPlots(item,i);
}
// Defer shrinking a card until the tap on the next control has landed.
let pressingRow=false;
function foldOthers(target){
  const current=target?.closest?.('article');
  for(const item of list.querySelectorAll('article.done:not(.is-compact)')){
    if(item!==current&&complete(rows[+item.dataset.row],+item.dataset.row))fold(item,true);
  }
}
document.addEventListener('pointerdown',()=>{pressingRow=true},true);
document.addEventListener('pointercancel',()=>{pressingRow=false},true);
document.addEventListener('pointerup',()=>setTimeout(()=>{pressingRow=false},0),true);
document.addEventListener('focusin',e=>{
  if(!pressingRow&&!e.target.closest('dialog'))foldOthers(e.target);
});
document.addEventListener('click',e=>{
  pressingRow=false;
  if(!e.target.closest('dialog')&&e.target.isConnected)foldOthers(e.target);
});
list.addEventListener('focusout',()=>setTimeout(()=>{
  if(!pressingRow&&document.hasFocus()&&document.activeElement===document.body)foldOthers(null);
},150));
function draw(){
  updateUndo();tally.draw();
  const query=norm(search.value);
  visible=rows.map((r,i)=>i).filter(i=>{
    const r=rows[i];
    return !query||plantMatches(r.name,query)||norm([r.name,r.pot,displayPot(r.pot),r.diameter,r.height,r.barcode,r.plot].join(' ')).includes(query);
  });
  const pages=Math.ceil(visible.length/PAGE);page=Math.max(0,Math.min(page,pages-1));
  list.replaceChildren(...visible.slice(PAGE*page,PAGE*(page+1)).map(card));
  byId('finder').hidden=rows.length<10&&!query;
  const matches=byId('guideMatches');
  matches.replaceChildren();
  if(query&&!visible.length&&rows.length<MAX){
    const results=guideResults(query,langs[locale],name=>add(null,name));
    if(results.childElementCount)matches.append(results);
  }
  matches.hidden=!matches.childElementCount;
  byId('empty').hidden=!!visible.length||!matches.hidden;
  byId('pager').hidden=pages<2;byId('page').textContent=(page+1)+' / '+pages;
  byId('back').disabled=!page;byId('forward').disabled=page>=pages-1;
  summary();
}
function go(i,key='qty'){
  let input=list.querySelector('[data-row="'+i+'"] [data-key="'+key+'"]');
  if(!input){
    search.value='';page=Math.floor(i/PAGE);draw();
    input=list.querySelector('[data-row="'+i+'"] [data-key="'+key+'"]');
  }
  if(input){
    const article=input.closest('article');if(article?.classList.contains('is-compact'))fold(article,false);
    activeRow=i;
    if(key==='pot')article.querySelector('.pot-picker')?.showSize();
    if(key==='name'&&article.querySelector('.selected-plant'))article.querySelector('.plant-picker').editPlant();
    const more=input.closest('details');if(more)more.open=true;
    input.focus({preventScroll:true});input.scrollIntoView({block:'center'});
  }
  return input;
}
function add(i,chosenName){
  // A new sheet already has an empty row. Repeated taps should open it, not add blanks.
  const last=rows.length-1;
  if(i==null&&!chosenName&&last>=task.rows.length&&!Object.values(rows[last]).some(Boolean)){
    activeRow=last;
    if(search.value||page!==Math.floor(last/PAGE)){search.value='';page=Math.floor(last/PAGE);draw()}
    const picker=list.querySelector('[data-row="'+last+'"] .plant-picker');
    if(picker.querySelector('.plant-panel').hidden)picker.querySelector('.plant-browse').click();
    picker.scrollIntoView({block:'nearest'});
    return;
  }
  if(rows.length>=MAX)return fail('tooMany');
  const name=chosenName||(i==null?'':clean(rows[i].name));
  if(i!=null&&!name)return fail('enterName',go(i,'name'));
  rows.push(initial(name));activeRow=rows.length-1;search.value='';page=Math.floor((rows.length-1)/PAGE);
  draw();dirty();
  if(U.isTurf(name)){go(rows.length-1,'qty');return}
  if(name){
    const first=list.querySelector('[data-row="'+(rows.length-1)+'"] .kind-button');
    first.focus({preventScroll:true});first.scrollIntoView({block:'center'});
  }else list.querySelector('[data-row="'+(rows.length-1)+'"] .plant-browse').click();
}
function next(after=-1){
  const missing=(r,n)=>!complete(r,n);
  let i=rows.findIndex((r,n)=>n>after&&missing(r,n));
  if(i<0)i=rows.findIndex(missing);
  if(i>=0)go(i,rowIssue(rows[i],i)||(!clean(rows[i].name)?'name':i>=task.rows.length&&!rows[i].pot?'pot':!validDiameter(rows[i],i)?'diameter':'qty'));
  else sheet.querySelector('[type=submit]').focus();
}
function start(draft){
  returnOffer=null;reviewLabels();clearUndo();detailsOpen(true);
  const restored=!!draft;
  draft??=task.followUp?.data;
  worker.value=draft?.worker||'';bed.value=task.bed||draft?.bed||'';
  for(const input of [worker,bed]){
    input.removeAttribute('aria-invalid');input.parentElement.querySelector('.entry-hint')?.remove();
  }
  legacyDraft=false;
  byId('bedField').open=!!bed.value&&!task.bed;
  date.max=today();date.value=draft?.date||date.max;
  rows=presets();
  heightKeys.clear();
  const seenSizes=new Map();
  for(const r of rows){
    const k=sizeKey(r);
    if(seenSizes.has(k)&&seenSizes.get(k)!==r.height)heightKeys.add(k);
    seenSizes.set(k,r.height);
  }
  if(draft&&Array.isArray(draft.rows)){
    for(let i=0;i<rows.length;i++){rows[i].qty=String(draft.rows[i]?.qty??'');rows[i].plot=clean(draft.rows[i]?.plot);
      if(draft.rows[i]?.manualZero===true)rows[i].manualZero=true;
      if(typeof draft.rows[i]?.diameter==='string')rows[i].diameter=draft.rows[i].diameter}
    rows.push(...draft.rows.slice(rows.length,MAX).map(r=>({...initial(),...r})));
  }
  if(!rows.length)rows.push(initial());
  tally.reset(draft);renderBeds();
  byId('hint').hidden=!task.rows.length;
  activeRow=Number.isInteger(draft?.activeRow)?Math.min(Math.max(draft.activeRow,0),rows.length-1):0;
  search.value='';page=Math.floor(activeRow/PAGE);byId('status').hidden=true;sheet.hidden=false;byId('error').hidden=true;
  draftStatus(restored?'restored':'');draw();
  tally.resume();
  const resume=list.querySelector('[data-row="'+activeRow+'"]');
  if(resume&&draft?.extraOpen){const d=resume.querySelector('details');if(d)d.open=true}
  if(resume&&activeRow>1&&!complete(rows[activeRow],activeRow))resume.scrollIntoView({block:'start'});
}
function review(e){
  e.preventDefault();if(busy)return;
  if(!clean(worker.value))return fail('yourName',worker);
  if(!allowedEntry(clean(worker.value)))return fail('entry',worker);
  if(!task.bed&&!choices.length&&!allowedEntry(clean(bed.value)))return fail('entry',bed);
  if(choices.length&&!chosenBed())return fail('chooseBed',byId('bedChoices').querySelector('button'));
  if(choices.length&&rows.some(r=>clean(r.plot)))return fail('badData');
  date.max=today();
  if(!date.value||date.value>date.max)return fail('enterDate',date);
  const items=[];
  for(const [i,row] of rows.entries()){
    const fixed=i<task.rows.length;
    const issue=(code,key)=>fail(code,go(i,key),i+1);
    const invalid=rowIssue(row,i);
    if(invalid)return issue('entry',invalid);
    if(!clean(row.name))return issue('enterName','name');
    if(U.area(row)){
      if(!fixed&&!U.isTurf(row.name))return issue('enterName','name');
      if(!counted(row))return issue('enterArea','qty');
      items.push({name:fixed?row.name:U.turf,pot:U.areaUnit,spec:'area',area:true,diameter:'',height:'',barcode:clean(row.barcode),plot:clean(row.plot),qty:row.qty});
      continue;
    }
    if(!fixed&&(!clean(row.pot)||/متر مربع|م²|m²/i.test(row.pot)))return issue('enterPot','pot');
    if(!counted(row))return issue('enterQty','qty');
    const plot=clean(row.plot);
    if(fixed){
      if(!validDiameter(row,i))return issue('enterSize','diameter');
      const diameter=row.diameter===task.rows[i].diameter?row.diameter:measure(row.diameter);
      items.push({...task.rows[i],diameter,plot,qty:row.qty});continue;
    }
    const diameter=measure(row.diameter),height=measure(row.height);
    for(const [key,value] of [['diameter',diameter],['height',height]]){
      if(value&&(value.length>10||!/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(value)))return issue('enterSize',key);
    }
    const pot=clean(canonicalPot(row.pot));
    if(U.invalidProduction(pot))return issue('enterPot','pot');
    items.push({name:clean(row.name),pot:/^\d+$/.test(pot)?'مركن '+pot:pot,diameter,height,spec:diameter?(height?'both':'diameter'):height?'height':'pot',barcode:clean(row.barcode),plot,qty:row.qty});
  }
  if(choices.length)for(const item of items)delete item.plot;
  payload={worker:clean(worker.value),date:date.value,site:task.site,bed:task.bed||chosenBed()?.number||clean(bed.value),rows:items};
  const totals=summary();
  const {batches}=tally.snapshot();if(batches.length)payload.batches=batches;
  tally.review();
  byId('review').textContent=[
    [payload.site,chosenBed()?bedText(chosenBed()):payload.bed].filter(Boolean).join(' · '),
    payload.worker+' · '+payload.date,
    t('review',number(items.length))+' · '+t('total')+' '+number(totals.total),
    totals.hasPlants&&t('totalPlants')+' '+number(totals.plants),
    totals.hasArea&&t('totalArea')+' '+number(totals.metres),
    totals.types
  ].filter(Boolean).join('\n');
  modal.showModal();
}
async function submit(){
  if(practice||busy||!payload)return;
  busy=true;byId('submit').disabled=byId('cancel').disabled=true;byId('submit').textContent=t('sending');
  try{
    await store();
    const result=await sendCount(task,payload);
    payload=null;clearUndo();modal.close();syncState(result);
    if(!result.queued)await clearDraft(task).catch(()=>{});
  }catch(e){modal.close();fail(getError(e))}
  finally{busy=false;byId('submit').disabled=byId('cancel').disabled=false;byId('submit').textContent=t('confirm')}
}
sheet.oninput=e=>{
  e.target.removeAttribute('aria-invalid');
  if(!e.isComposing){
    if(e.target===worker||e.target===bed)normalizeInput(e.target);
    if(e.target===worker||e.target===bed||['plot','barcode'].includes(e.target.dataset.key))entryHint(e.target);
  }
  if(e.target===bed)clearUndo();
  if([worker,bed,date].includes(e.target))dirty();
};
sheet.onsubmit=review;
search.oninput=()=>{page=0;draw()};
search.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();search.blur()}};
byId('next').onclick=()=>next();
byId('add').onclick=()=>add();
for(const [id,delta] of [['back',-1],['forward',1]]){
  byId(id).onclick=()=>{page+=delta;draw();list.scrollIntoView({block:'start'})};
}
byId('submit').onclick=submit;
modal.oncancel=e=>{if(busy)e.preventDefault()};
byId('cancel').onclick=()=>modal.close();
byId('restart').onclick=async()=>{
  if(busy)return;
  busy=true;
  try{
    const sameWorker=worker.value;
    await newCount(task);invitationTitle();
    if(retail){returnOffer=null;retail.start(null);return}
    start(null);
    if(!task.bed&&choices.length){worker.value=sameWorker;byId('bedPicker').scrollIntoView({block:'start'})}
  }
  catch(e){message('restartFailed',getError(e),'!','retry')}
  finally{busy=false}
};
byId('retry').onclick=()=>location.reload();
window.addEventListener('online',network);window.addEventListener('offline',network);
// Online updates never replace an in-progress editor or a pending submission.
let guideWaiting=false,updateWaiting=false,reloading=false;
function applyChanges(){
  if(task?.retail){
    if(guideWaiting&&retail?.visible()&&!task.pending&&!task.sent){
      guideWaiting=false;retail.language();network();
    }
    return;
  }
  if(!task||busy||task.pending||reloading||document.hidden||document.querySelector('dialog[open]'))return;
  if(pressingRow||document.activeElement?.matches('input,textarea,select,[contenteditable=true]'))return;
  if(guideWaiting&&!sheet.hidden){guideWaiting=false;renderBeds();draw();network()}
  if(!updateWaiting||removedRow||!navigator.onLine||timer||draftKey==='saving'||draftKey==='saveFailed')return;
  // Reload only while idle. All edits must already be durable in IndexedDB.
  if(!sheet.hidden&&version&&draftKey!=='saved'&&draftKey!=='restored')return;
  if(!sheet.hidden&&(langs[locale]!==preferredLanguage()||page||search.value||list.querySelector('details[open],[aria-expanded=true]')))return;
  reloading=true;location.reload();
}
window.addEventListener('count-update',()=>{updateWaiting=true;applyChanges()});
window.addEventListener('count-hints',()=>{guideWaiting=true;applyChanges()});
document.addEventListener('visibilitychange',applyChanges);
document.addEventListener('focusout',()=>{if(guideWaiting||updateWaiting)setTimeout(applyChanges,800)});
window.addEventListener('count-sync',e=>{if(task&&sheet.hidden)syncState(e.detail)});
async function open(){
  try{
    if(practice){
      task={site:'المزرعة الرئيسية · تجربة',bed:'',plants:['فيكس','جاكرندا'],rows:[{...initial('فيكس'),pot:'مركن 20',diameter:'1',spec:'diameter'}],
       sizes:[['فيكس','مركن 20','1'],['فيكس','مركن 20','1.5'],['فيكس','مركن 20','2']],
       farmBeds:mainBeds()};
      start();worker.value='تجربة';bed.value='2';renderBeds();detailsOpen(false);draftStatus('practice');return;
    }
    task=await openTask();network();
    if(task.retail){
      retail=mountRetail({task,t,locale:()=>locale,today,clean,digits,number,saveDraft,sendCount,syncState,getError});
      invitationTitle();
      if(task.pending||task.sent)return syncState({queued:!!task.pending});
      retail.start(await loadDraft(task));
      return;
    }
    invitationTitle();
    if(navigator.serviceWorker?.ready&&navigator.onLine){
      navigator.serviceWorker.ready.then(reg=>reg.active?.postMessage('cache-plant-photos')).catch(()=>{});
    }
    if(task.pending||task.sent)return syncState({queued:!!task.pending});
    start(await loadDraft(task));
  }catch(e){message('openFailed',getError(e),'!','retry')}
}
initPlants({sheet,getRows:()=>rows,getTask:()=>task,getLang:()=>langs[locale],go,dirty,draw});
setupSmart({sheet,getRows:()=>rows,go,draw,dirty,onDuplicate,getLang:()=>langs[locale]});
open();
