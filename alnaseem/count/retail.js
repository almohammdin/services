import {suggestProducts,exactProduct} from './product-match.js?v=2';
import {plantText,plantMatches,plantReading} from './plants.js?v=4.5.0';
import {productMatchesRow,randomId} from './format.js?v=4.6.0';
import {toASCII,allowedEntry,entryMessage} from './entry.js?v=1';
// Retail invitations carry only the selected branch's product directory.
// Missing entries are absent from the submitted rows, never inferred as zero.
const words={
 sendBatch:['إرسال دفعة ومواصلة الجرد','Send batch and continue','کھیپ بھیجیں اور گنتی جاری رکھیں','ব্যাচ পাঠিয়ে গণনা চালিয়ে যান','ክፍሉን ልክና ቆጠራውን ቀጥል','बैच भेजें और गिनती जारी रखें','ബാച്ച് അയച്ച് എണ്ണൽ തുടരുക'],
 finish:['إنهاء الجرد','Finish count','گنتی مکمل کریں','গণনা শেষ করুন','ቆጠራውን ጨርስ','गिनती पूरी करें','എണ്ണൽ പൂർത്തിയാക്കുക'],
 batch:['الدفعة','Batch','کھیپ','ব্যাচ','ክፍል','बैच','ബാച്ച്'],
 delivered:['آخر دفعة مرسلة','Last batch sent','آخری بھیجی گئی کھیپ','সর্বশেষ পাঠানো ব্যাচ','መጨረሻ የተላከ ክፍል','पिछला भेजा हुआ बैच','അവസാനം അയച്ച ബാച്ച്'],
 sentUnits:['إجمالي الوحدات المرسلة','Units sent so far','اب تک بھیجی گئی کل تعداد','এ পর্যন্ত পাঠানো মোট সংখ্যা','የተላከ ጠቅላላ ብዛት','अब तक भेजी गई कुल संख्या','ഇതുവരെ അയച്ച ആകെ എണ്ണം'],
 newOnly:['سجل الكميات الجديدة فقط.','Enter only newly counted quantities.','صرف نئی گنتی درج کریں۔','শুধু নতুন করে গোনা পরিমাণ লিখুন।','አዲስ የተቆጠረውን ብዛት ብቻ ያስገቡ።','सिर्फ़ नई गिनी गई संख्या लिखें।','പുതുതായി എണ്ണിയ എണ്ണം മാത്രം നൽകുക.'],
 mergeNote:['عند اعتماد المشرف تجمع كميات الصنف نفسه على هذا الرابط لنفس اليوم والمنطقة، حتى عند بدء «جرد جديد».','After approval, quantities of the same item add up on this link for the same day and zone, even after “New count”.','منظوری پر اس لنک پر ایک ہی دن اور حصے میں اسی شے کی تعداد جمع ہو گی، نئی گنتی میں بھی۔','অনুমোদনের পর এই লিংকে একই দিন ও এলাকায় একই পণ্যের সংখ্যা যোগ হবে, নতুন গণনাতেও।','ከጸደቀ በኋላ በዚህ ሊንክ በአንድ ቀንና ዞን የተቆጠረ ተመሳሳይ ዕቃ ብዛት ይደመራል። ይህ ለአዲስ ቆጠራም ይሠራል።','मंज़ूरी पर इसी लिंक, दिन और क्षेत्र की समान वस्तु की संख्या जुड़ती है, नई गिनती में भी।','അംഗീകാരം ലഭിച്ചാൽ ഈ ലിങ്കിൽ ഒരേ ദിവസം ഒരേ മേഖലയിലെ ഒരേ ഇനത്തിന്റെ എണ്ണങ്ങൾ കൂട്ടും. പുതിയ കണക്കിലും ഇത് ബാധകമാണ്.'],
 askBatch:['إرسال هذه الدفعة وفتح دفعة جديدة؟','Send this batch and open another?','یہ کھیپ بھیج کر اگلی شروع کریں؟','এই ব্যাচ পাঠিয়ে নতুন ব্যাচ শুরু করবেন?','ይህን ክፍል ልከው ቀጣዩን ይጀምራሉ?','यह बैच भेजकर अगला शुरू करें?','ഈ ബാച്ച് അയച്ച് അടുത്തത് തുടങ്ങണോ?'],
 askFinish:['إرسال الكميات الأخيرة وإنهاء الجرد؟','Send the last quantities and finish the count?','آخری تعداد بھیج کر گنتی مکمل کریں؟','শেষ পরিমাণ পাঠিয়ে গণনা শেষ করবেন?','የመጨረሻውን ብዛት ልከው ቆጠራውን ይጨርሳሉ?','आखिरी संख्या भेजकर गिनती पूरी करें?','അവസാന എണ്ണം അയച്ച് എണ്ണൽ പൂർത്തിയാക്കണോ?'],
 askClose:['إنهاء الجرد دون كميات إضافية؟','Finish the count without more items?','مزید تعداد کے بغیر گنتی مکمل کریں؟','আর কিছু না যোগ করে গণনা শেষ করবেন?','ተጨማሪ ብዛት ሳያስገቡ ቆጠራውን ይጨርሳሉ?','बिना और कुछ जोड़े गिनती पूरी करें?','കൂടുതൽ എണ്ണം ചേർക്കാതെ എണ്ണൽ പൂർത്തിയാക്കണോ?'],
 waitList:['بانتظار دليل هذا المشتل. محفوظات الجرد باقية على جهازك. اتصل بالإنترنت واطلب من المشرف تحديث الرابط.','Waiting for this branch’s list. Your draft stays on this device. Connect to the internet and ask the supervisor to update the link.','اس شاخ کی فہرست کا انتظار ہے۔ مسودہ محفوظ ہے۔ آن لائن ہو کر نگران سے لنک اپ ڈیٹ کروائیں۔','শাখার তালিকার জন্য অপেক্ষা করুন। খসড়া সুরক্ষিত আছে। অনলাইনে এসে সুপারভাইজারকে লিংক আপডেট করতে বলুন।','የቅርንጫፉን ዝርዝር በመጠበቅ ላይ። ረቂቁ ተቀምጧል። ኢንተርኔት ያገናኙና ኃላፊው ሊንኩን እንዲያዘምን ይጠይቁ።','इस शाखा की सूची की प्रतीक्षा है। ड्राफ्ट सुरक्षित है। इंटरनेट से जुड़ें और सुपरवाइज़र से लिंक अपडेट करवाएँ।','ശാഖയുടെ പട്ടികയ്ക്കായി കാത്തിരിക്കുന്നു. കരട് സുരക്ഷിതമാണ്. ഇന്റർനെറ്റിൽ കണക്റ്റ് ചെയ്ത് ലിങ്ക് പുതുക്കാൻ മേൽനോട്ടക്കാരനോട് ആവശ്യപ്പെടുക.'],
 oldList:['بنود محفوظة من الدليل السابق','Counts from the previous list','پچھلی فہرست کی گنتی','আগের তালিকার গণনা','ከቀድሞው ዝርዝር የተቆጠሩ','पुरानी सूची में गिने गए सामान','മുൻ പട്ടികയിലെ കണക്കുകൾ'],
 correctItem:['اختر لكل بند صنفه في هذا المشتل أو اقترحه على المشرف لإكمال الإرسال.','Select each item in this branch or propose it for approval before sending.','بھیجنے کے لیے ہر شے اس شاخ سے چنیں یا منظوری کے لیے تجویز دیں۔','পাঠানোর আগে শাখার তালিকা থেকে প্রতিটি পণ্য বাছুন বা অনুমোদনের জন্য প্রস্তাব করুন।','ከመላክዎ በፊት እያንዳንዱን እቃ ከቅርንጫፉ ይምረጡ ወይም ለማጽደቅ ያቅርቡ።','भेजने से पहले हर सामान को इस शाखा से चुनें या मंज़ूरी के लिए सुझाएँ।','അയയ്ക്കുന്നതിനുമുമ്പ് ശാഖയിൽ നിന്ന് ഓരോ ഇനവും തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ അംഗീകാരത്തിന് നിർദേശിക്കുക.'],
 chooseItem:['تحديد الصنف','Select item','شے منتخب کریں','পণ্য বাছুন','እቃ ይምረጡ','सामान चुनें','ഇനം തിരഞ്ഞെടുക്കുക'],
 proposeInstead:['اقتراح صنف للمشرف','Propose to supervisor','نگران کو تجویز دیں','সুপারভাইজারকে প্রস্তাব দিন','ለኃላፊው ያቅርቡ','सुपरवाइज़र को सुझाएँ','മേൽനോട്ടക്കാരന് നിർദേശിക്കുക'],
 title:['جرد المشتل','Shop count','دکان کی گنتی','দোকানের গণনা','የሱቅ ቆጠራ','नर्सरी की गिनती','നഴ്സറി കണക്ക്'],
 find:['اسم المنتج أو رقمه أو التسلسلي أو الباركود','Name, product ID, serial or barcode','نام، نمبر، سیریل یا بارکوڈ','নাম, নম্বর, সিরিয়াল বা বারকোড','ስም፣ ቁጥር፣ ተከታታይ ወይም ባርኮድ','नाम, उत्पाद नंबर, सीरियल नंबर या बारकोड','പേര്, ഉൽപ്പന്ന നമ്പർ, സീരിയൽ നമ്പർ അല്ലെങ്കിൽ ബാർകോഡ്'],
 example:['مثلا سدر','e.g. Sidr','مثلا سِدْر','যেমন সিদ্র','ለምሳሌ ሲድር','जैसे सिद्र','ഉദാ. സിദ്ർ'],
 begin:['ابدأ بالبحث عن الصنف','Start by finding an item','یہاں شے تلاش کریں','এখানে পণ্য খুঁজুন','እቃ በመፈለግ ይጀምሩ','पहले सामान खोजें','ആദ്യം ഇനം തിരയുക'],
 enterQty:['إدخال العدد','Enter count','تعداد لکھیں','সংখ্যা লিখুন','ቁጥር ያስገቡ','संख्या लिखें','എണ്ണം നൽകുക'],
 out:['إذا نفد الصنف، اكتب 0.','Enter 0 if out of stock.','اگر ختم ہو گیا ہے تو 0 لکھیں۔','স্টক না থাকলে 0 লিখুন।','ካለቀ 0 ያስገቡ።','स्टॉक खत्म हो तो 0 लिखें।','സ്റ്റോക്ക് തീർന്നെങ്കിൽ 0 നൽകുക.'],
 unlisted:['إضافة صنف غير موجود في القائمة','Add an item not on the list','فہرست میں شامل نہ ہونے والی شے شامل کریں','তালিকায় নেই এমন পণ্য যোগ করুন','በዝርዝሩ ውስጥ የሌለ እቃ ያክሉ','सूची से बाहर का सामान जोड़ें','പട്ടികയിൽ ഇല്ലാത്ത ഇനം ചേർക്കുക'],
 lookup:['اسم الصنف أو رقمه أو الباركود','Item name, number or barcode','نام یا بارکوڈ','নাম বা বারকোড','ስም ወይም ባርኮድ','नाम, नंबर या बारकोड','പേര്, നമ്പർ, ബാർകോഡ്'],
 product:['اسم الصنف','Product name','مصنوعات کا نام','পণ্যের নাম','የምርት ስም','सामान का नाम','ഇനത്തിന്റെ പേര്'],
 productId:['رقم دفترة','Daftra ID','دفترہ نمبر','Daftra নম্বর','Daftra ቁጥር','Daftra नंबर','Daftra നമ്പർ'],
 serial:['الرقم التسلسلي','Serial number','سیریل نمبر','সিরিয়াল নম্বর','ተከታታይ ቁጥር','सीरियल नंबर','സീരിയൽ നമ്പർ'],
 zone:['المنطقة','Zone','حصہ','এলাকা','ዞን','क्षेत्र','മേഖല'],
 zoneError:['اكتب اسم المنطقة دون علامة /','Enter the zone without /','حصے میں / نہ لکھیں','এলাকায় / লিখবেন না','ዞን ያለ / ያስገቡ','क्षेत्र का नाम बिना / के लिखें।','മേഖലയുടെ പേരിൽ / ഉപയോഗിക്കരുത്.'],
 unknown:['اقتراح','Proposed','نیا برائے جائزہ','নতুন যাচাই বাকি','አዲስ ለግምገማ','प्रस्तावित','നിർദേശം'],
 pendingApproval:['ينتظر موافقة المشرف','Pending supervisor approval','نگران کی منظوری کا انتظار','অনুমোদনের অপেক্ষায়','ማጽደቅ ይጠበቃል','सुपरवाइज़र की मंज़ूरी बाकी है','സൂപ്പർവൈസറുടെ അനുമതി കാത്തിരിക്കുന്നു'],
 suggest:['إضافة للجرد','Add to count','گنتی میں شامل کریں','গণনায় যোগ করুন','ወደ ቆጠራ ያክሉ','गिनती में जोड़ें','കണക്കിൽ ചേർക്കുക'],
 notice:['يراجع المشرف الصنف الجديد عند إرسال الجرد.','Sent with the count for supervisor approval.','تجویز گنتی کے ساتھ بھیجی جائے گی۔','প্রস্তাব গণনার সঙ্গে পাঠানো হবে।','ከቆጠራ ጋር ይላካል።','गिनती भेजने पर सुपरवाइज़र नए सामान की जाँच करेगा।','കണക്ക് അയയ്ക്കുമ്പോൾ സൂപ്പർവൈസർ പുതിയ ഇനം പരിശോധിക്കും.'],
 similar:['هل تقصد؟','Did you mean?','کیا آپ کا مطلب ہے؟','আপনি কি এটি খুঁজছেন?','ይህን ይፈልጋሉ?','क्या आप यह खोज रहे हैं?','ഇതാണോ തിരയുന്നത്?'],
 size:['المقاس','Size','سائز','মাপ','መጠን','साइज़','വലുപ്പം'],
 missing:['لم يجرد','Not counted','باقی','গণনা হয়নি','ያልተቆጠረ','गिनना बाकी','എണ്ണാത്തവ'],
 positive:['متوفر','In stock','موجود','মজুত আছে','ያለ','उपलब्ध','സ്റ്റോക്കുണ്ട്'],
 zero:['رصيده صفر','Zero','صفر','শূন্য','ዜሮ','शून्य','പൂജ്യം'],
 addProduct:['إضافة صنف','Add item','شے شامل کریں','পণ্য যোগ করুন','ዕቃ ጨምር','सामान जोड़ें','ഇനം ചേർക്കുക'],
 save:['حفظ العدد','Save quantity','تعداد محفوظ کریں','সংখ্যা সংরক্ষণ','ቁጥር ያስቀምጡ','संख्या सहेजें','എണ്ണം സേവ് ചെയ്യുക'],
 photo:['صورة المنتج','Photo','تصویر','ছবি','ፎቶ','सामान की फ़ोटो','ഇനത്തിന്റെ ഫോട്ടോ'],
 noPhoto:['تعذر إرفاق الصورة. اختر صورة أصغر أو تابع دونها.','Cannot attach photo. Try a smaller one or skip it.','چھوٹی تصویر چنیں یا چھوڑ دیں۔','ছোট ছবি বেছে নিন বা এড়িয়ে যান।','ትንሽ ፎቶ ይምረጡ ወይም ይዝለሉ።','फ़ोटो नहीं जुड़ी। छोटी फ़ोटो चुनें या बिना फ़ोटो के आगे बढ़ें।','ഫോട്ടോ ചേർക്കാനായില്ല. ചെറിയ ഫോട്ടോ തിരഞ്ഞെടുക്കുക അല്ലെങ്കിൽ ഫോട്ടോ ഇല്ലാതെ തുടരുക.'],
 dropPhoto:['إزالة الصورة','Remove photo','تصویر ہٹائیں','ছবি সরান','ፎቶ አስወግድ','फ़ोटो हटाएँ','ഫോട്ടോ നീക്കുക'],
 duplicate:['الصنف أو الباركود موجود. ابحث عنه لتعديل العدد.','Product or barcode already exists. Search to edit it.','یہ پہلے سے موجود ہے۔ تلاش کریں۔','ইতিমধ্যেই আছে। খুঁজুন।','አስቀድሞ አለ። ይፈልጉ።','यह सामान या बारकोड पहले से है। संख्या बदलने के लिए इसे खोजें।','ഇനമോ ബാർകോഡോ നിലവിലുണ്ട്. എണ്ണം തിരുത്താൻ ഇനം തിരയുക.'],
 amount:['أدخل عددا صحيحا من 0 إلى 999999999.','Enter a whole number from 0 to 999999999.','0 سے 999999999 تک عدد لکھیں۔','0 থেকে 999999999 পর্যন্ত সংখ্যা লিখুন।','ከ0 እስከ 999999999 ቁጥር ያስገቡ።','0 से 999999999 तक की पूर्ण संख्या लिखें।','0 മുതൽ 999999999 വരെയുള്ള പൂർണ്ണസംഖ്യ നൽകുക.'],
 all:['الكل','All','سب','সব','ሁሉም','सभी','എല്ലാം'],
 units:['إجمالي الوحدات','Total units','کل یونٹ','মোট ইউনিট','ድምር','कुल इकाइयाँ','ആകെ യൂണിറ്റുകൾ'],
 need:['سجل عدد منتج لإرسال الجرد.','Count a product first.','پہلے گنتی کریں۔','আগে একটি পণ্য গুনুন।','መጀመሪያ ምርት ይቁጠሩ።','भेजने से पहले कम से कम एक सामान की गिनती दर्ज करें।','അയയ്ക്കാൻ ഒരു ഇനത്തിന്റെയെങ്കിലും എണ്ണം നൽകുക.'],
 manual:['اكتب اسم الصنف ثم اضغط الزر الأصفر لإدخال العدد.','Enter the item and quantity for supervisor review.','نگران کی جانچ کے لیے نام اور مقدار درج کریں۔','পর্যালোচনার জন্য পণ্যের নাম ও পরিমাণ লিখুন।','ተቆጣጣሪው እንዲያየው የእቃውን ስምና መጠን ያስገቡ።','सामान का नाम लिखें और संख्या दर्ज करने के लिए पीला बटन दबाएँ।','ഇനത്തിന്റെ പേര് എഴുതുക. എണ്ണം നൽകാൻ മഞ്ഞ ബട്ടൺ അമർത്തുക.'],
 lastStep:['الخطوة الأخيرة','Final step','آخری مرحلہ','শেষ ধাপ','የመጨረሻ ደረጃ','अंतिम चरण','അവസാന ഘട്ടം'],
 checkSend:['هل تريد إرسال الجرد للمدير لاعتماده؟','Send this count to the manager for approval?','کیا یہ گنتی منظوری کے لیے منیجر کو بھیجیں؟','এই গণনা অনুমোদনের জন্য ম্যানেজারকে পাঠাবেন?','ይህን ቆጠራ ለማጽደቅ ለሥራ አስኪያጁ ይላኩ?','क्या यह गिनती मंज़ूरी के लिए मैनेजर को भेजें?','അംഗീകാരത്തിനായി ഈ കണക്ക് മാനേജർക്ക് അയയ്ക്കണോ?'],
 backEdit:['رجوع للتعديل','Back to edit','ترمیم کے لیے واپس','ফিরে সংশোধন করুন','ለማስተካከል ይመለሱ','सुधार के लिए लौटें','തിരുത്താൻ മടങ്ങുക'],
 unchanged:['تبقى أرصدة الأصناف غير المجرودة كما هي.','Uncounted items keep their previous balances.','جن اشیا کی گنتی نہیں ہوئی ان کی پچھلی تعداد برقرار رہے گی۔','গণনা না করা পণ্যের আগের পরিমাণ অপরিবর্তিত থাকবে।','ያልተቆጠሩ እቃዎች ብዛት አይቀየርም።','जिस सामान की गिनती नहीं हुई, उसकी पिछली संख्या बनी रहेगी।','എണ്ണാത്ത ഇനങ്ങളുടെ പഴയ സ്റ്റോക്ക് കണക്ക് മാറില്ല.'],
 startHelp:['كيف أبدأ الجرد؟','How do I start?','گنتی کیسے شروع کروں؟','কীভাবে শুরু করব?','እንዴት ልጀምር?','गिनती कैसे शुरू करूँ?','എങ്ങനെ തുടങ്ങാം?'],
 choose:['ابحث بالاسم أو الرقم، ثم اختر الصنف.','Search by name or number and select the item.','نام یا نمبر سے تلاش کر کے شے چنیں۔','নাম বা নম্বর দিয়ে খুঁজে পণ্য বাছুন।','በስም ወይም በቁጥር ፈልገው እቃውን ይምረጡ።','नाम या नंबर से खोजें और सामान चुनें।','പേരോ നമ്പറോ നൽകി തിരഞ്ഞ് ഇനം തിരഞ്ഞെടുക്കുക.'],
 countStep:['اكتب العدد واضغط «حفظ العدد».','Enter the count and tap Save quantity.','تعداد لکھیں اور تعداد محفوظ کریں دبائیں۔','সংখ্যা লিখে সংখ্যা সংরক্ষণ চাপুন।','ብዛቱን ያስገቡና ብዛት ያስቀምጡ ይጫኑ።','संख्या लिखें और «संख्या सहेजें» दबाएँ।','എണ്ണം നൽകി «എണ്ണം സേവ് ചെയ്യുക» അമർത്തുക.'],
 moreStep:['وجدت المزيد؟ افتح الصنف واختر «إضافة كمية».','Found more? Open the same item and choose Add quantity.','مزید ملے؟ اسی شے کو کھول کر تعداد بڑھائیں دبائیں۔','আরও পেয়েছেন? একই পণ্য খুলে পরিমাণ যোগ করুন চাপুন।','ተጨማሪ ካገኙ ያንኑ እቃ ይክፈቱና ብዛት ይጨምሩ።','और मिला? वही सामान खोलें और «संख्या जोड़ें» चुनें।','കൂടുതൽ കണ്ടോ? അതേ ഇനം തുറന്ന് «എണ്ണം കൂട്ടുക» തിരഞ്ഞെടുക്കുക.'],
 countedQty:['العدد المسجل','Counted so far','درج شدہ تعداد','আগের সংখ্যা','የተቆጠረ ብዛት','अब तक की संख्या','ഇതുവരെ എണ്ണിയത്'],
 addQty:['إضافة كمية','Add quantity','تعداد بڑھائیں','পরিমাণ যোগ করুন','ብዛት ይጨምሩ','संख्या जोड़ें','എണ്ണം കൂട്ടുക'],
 editQty:['تعديل العدد','Edit total','کل تعداد بدلیں','মোট সংশোধন','ድምር ያስተካክሉ','कुल संख्या बदलें','ആകെ എണ്ണം തിരുത്തുക'],
 moreQty:['الكمية الإضافية فقط','Additional quantity only','صرف اضافی تعداد','শুধু অতিরিক্ত পরিমাণ','ተጨማሪ ብዛት ብቻ','सिर्फ़ अतिरिक्त संख्या','അധിക എണ്ണം മാത്രം'],
 newTotal:['الإجمالي الجديد','New total','نیا مجموعہ','নতুন মোট','አዲስ ድምር','नई कुल संख्या','പുതിയ ആകെ എണ്ണം'],
 saveEdit:['حفظ التعديل','Save correction','تبدیلی محفوظ کریں','সংশোধন সংরক্ষণ','ለውጡን ያስቀምጡ','सुधार सहेजें','തിരുത്തൽ സേവ് ചെയ്യുക'],
 saveAdd:['حفظ الإضافة','Save addition','اضافہ محفوظ کریں','যোগ সংরক্ষণ','ጭማሪውን ያስቀምጡ','जोड़ सहेजें','കൂട്ടിയത് സേവ് ചെയ്യുക'],
 history:['سجل الدفعات','Batch history','گنتی کی تفصیل','গণনার ইতিহাস','የቆጠራ ታሪክ','बैच का रिकॉर्ड','ബാച്ച് വിവരങ്ങൾ'],
 initial:['العدد الأول','First count','پہلی گنتی','প্রথম গণনা','የመጀመሪያ ቆጠራ','पहली गिनती','ആദ്യ കണക്ക്'],
 corrected:['تصحيح','Correction','تصحیح','সংশোধন','እርማት','सुधार','തിരുത്തൽ'],
 added:['إضافة','Added','اضافہ','যোগ','ጭማሪ','जोड़ा गया','കൂട്ടിയത്'],
 undoAdd:['تراجع عن آخر إضافة','Undo last addition','آخری اضافہ واپس لیں','শেষ সংযোজন বাতিল করুন','የመጨረሻውን ጭማሪ ይመልሱ','पिछला जोड़ रद्द करें','അവസാനം കൂട്ടിയത് റദ്ദാക്കുക'],
 undoAsk:['هل تريد التراجع عن آخر إضافة؟','Undo the last addition?','آخری اضافہ واپس لیں؟','শেষ সংযোজন বাতিল করবেন?','የመጨረሻውን ጭማሪ ይመልሱ?','पिछला जोड़ रद्द करें?','അവസാനം കൂട്ടിയത് റദ്ദാക്കണോ?'],
 positiveQty:['اكتب كمية أكبر من 0.','Enter a quantity above 0.','صفر سے زیادہ تعداد لکھیں۔','০ এর বেশি সংখ্যা লিখুন।','ከ0 በላይ ያስገቡ።','0 से बड़ी संख्या लिखें।','0-ൽ കൂടുതലുള്ള എണ്ണം നൽകുക.'],
 limit:['الحد الأعلى للإجمالي 999,999,999.','The maximum total is 999,999,999.','زیادہ سے زیادہ مجموعہ 999,999,999 ہے۔','সর্বোচ্চ মোট 999,999,999।','ከፍተኛው ድምር 999,999,999 ነው።','कुल संख्या 999,999,999 से अधिक नहीं हो सकती।','ആകെ എണ്ണം 999,999,999 കവിയരുത്.'],
};
const fold=value=>String(value??'').normalize('NFKC').toLowerCase().replace(/[ً-ْـ]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[\s\-_]+/g,'');
const known=r=>r?.productId||r?.localId;
// An approved directory label is immutable. Workers can add a barcode only
// when this specific catalog entry does not already carry one.
export function retailEntryIssue(row,product){
 const fields=known(row)?(product?.barcode?[]:['barcode']):['name','pot','barcode'];
 return fields.find(k=>!allowedEntry(row[k]||''));
}
const key=r=>r.productId?'id:'+r.productId:r.localId?'local:'+r.localId:'added:'+JSON.stringify([fold(r.name),fold(r.pot)]);
const group=r=>!known(r)?'unknown':r.qty==null?'missing':Number(r.qty)>0?'positive':'zero';
const groups=['positive','zero','unknown','missing'];
// A counted item can be absent from the branch now, even when the same
// numeric ID has since been issued with a different name or serial.
export function partitionRetail(products,rows){
 const byId=new Map(products.map(p=>[key(p),p])),active=[],legacy=[];
 for(const row of rows){
  const stale=known(row)&&!productMatchesRow(byId.get(key(row)),row);
  (stale?legacy:active).push(row);
 }
 return {active,legacy};
}
export function retailStats(products,rows){
 const totals={positive:0,zero:0,unknown:0,units:0};
 for(const r of rows){totals[group(r)]++;totals.units+=Number(r.qty)}
 totals.missing=products.length-totals.positive-totals.zero;
 return totals;
}
const searchFold=value=>toASCII(fold(value));
export function retailMatches(rows,q){
 const query=searchFold(q);
 if(!query)return rows;
 // A pronunciation can narrow the list, but never becomes the saved item name or ID.
 const byName=/\p{L}/u.test(query),parts=String(q).trim().split(/\s+/);
 const suffix=parts.length>1?searchFold(parts[parts.length-1]):'';
 const base=parts.slice(0,-1).join(' ');
 const ranked=[];
 for(const row of rows){
  const ids=[row.productId,row.serial,row.barcode].filter(Boolean).map(searchFold);
  const name=searchFold(row.name+' '+(row.pot||''));
  const score=ids.includes(query)?0:name===query?1:name.startsWith(query)?2:
   name.includes(query)||ids.some(id=>id.includes(query))?3:
   byName&&(plantMatches(row.name,q)||(suffix&&row.pot&&searchFold(row.pot).includes(suffix)&&plantMatches(row.name,base)))?4:5;
  if(score<5)ranked.push({row,score});
 }
 return ranked.sort((a,b)=>a.score-b.score).map(x=>x.row);
}
// Never select a variety on a fuzzy match, or guess between duplicate names.
export function retailChoice(rows,value){
 const query=toASCII(value||'').trim();
 if(!query)return null;
 let match=null;
 for(const row of rows){
  if(!exactProduct([row],query))continue;
  if(match)return null;
  match=row;
 }
 return match;
}
// Quantities are totals throughout. History belongs to the local draft only.
// A legacy draft or a returned count provides a baseline, never an inferred addition.
const validTotal=n=>Number.isInteger(n)&&n>=0&&n<=999999999;
export function retailHistory(qty,saved){
 if(qty==null)return [];
 const total=Number(qty);
 if(Array.isArray(saved)&&saved.length&&saved[saved.length-1]?.total===total&&saved.every((event,i)=>
  validTotal(event?.total)&&Number.isSafeInteger(event.time)&&event.time>=0&&event.time<8640000000000000&&
  (i===0?event.kind==='initial':event.kind==='edit'||(event.kind==='add'&&event.total>saved[i-1].total))
 ))return saved;
 return [{kind:'initial',total,time:0}];
}
export function retailChange(history,mode,value,time=Date.now()){
 const last=history[history.length-1];
 // A correction establishes a new baseline. Never subtract a pre-correction batch.
 if(mode==='undo')return last?.kind==='add'?history.slice(0,-1):history;
 value=toASCII(value??'');
 if(!/^\d{1,9}$/.test(value))return {error:'amount'};
 const amount=Number(value);
 if(mode==='add'&&last&&!amount)return {error:'positiveQty'};
 const total=mode==='add'&&last?last.total+amount:amount;
 if(!validTotal(total))return {error:'limit'};
 if(last?.total===total)return history;
 return [...history,{kind:!last?'initial':mode==='add'?'add':'edit',total,time}];
}
// Decode and re-encode locally. Keep only a small JPEG without camera metadata.
async function thumbnail(file){
 if(!/^image\/(jpeg|png|webp|avif|heic|heif)$/i.test(file.type)||file.size>20*1024*1024)throw Error();
 const image=new Image(),reader=new FileReader();
 image.src=await new Promise((resolve,reject)=>{
  reader.onload=()=>resolve(reader.result);reader.onerror=reject;reader.readAsDataURL(file);
 });
 await image.decode();
 const canvas=document.createElement('canvas');
 for(const max of [480,320,200]){
  const scale=Math.min(1,max/Math.max(image.width,image.height));
  canvas.width=Math.max(1,Math.round(image.width*scale));canvas.height=Math.max(1,Math.round(image.height*scale));
  canvas.getContext('2d').drawImage(image,0,0,canvas.width,canvas.height);
  const jpeg=canvas.toDataURL('image/jpeg',.68);
  if(jpeg.startsWith('data:image/jpeg;base64,')&&jpeg.length<=40000)return jpeg;
 }
 throw Error();
}
const node=(tag,text)=>{const el=document.createElement(tag);if(text!=null)el.textContent=text;return el};
export function mountRetail({task,t,locale,today,clean,digits,number,saveDraft,sendCount,syncState,getError}){
 const tr=k=>words[k]?.[locale()]??t(k);
 const caption=row=>[plantText(row.name,document.documentElement.lang),row.pot].filter(Boolean).join(' · ');
 const root=node('section');root.id='retail';root.hidden=true;
 root.innerHTML=`<aside class="rt-note" hidden><strong></strong><p dir="auto"></p></aside>
 <div class="rt-find">
  <div class="rt-location">
   <div class="rt-start"><label for="rt-product" data-label="begin"></label>
    <button type="button" class="rt-help" aria-controls="rt-help-text" aria-expanded="false"></button>
   </div>
   <h2><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 10c0 5-8 12-8 12S4 15 4 10a8 8 0 1 1 16 0Z"/><circle cx="12" cy="10" r="3"/></svg><bdi dir="auto"></bdi></h2>
  </div>
  <ol id="rt-help-text" hidden></ol>
  <div class="rt-lookup">
   <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5 5"/></svg>
   <input id="rt-product" type="search" name="search" maxlength="128" enterkeyhint="search" autocomplete="off" autocorrect="off" data-tip="lookup" aria-controls="rt-results">
  </div>
 </div>
 <p role="alert" class="rt-alert" hidden></p>
 <div class="rt-progress" role="status" hidden><strong></strong><span data-label="newOnly"></span></div>
 <div class="panel rt-details">
  <div class="rt-fields">
   <label><span data-label="worker"></span><input name="worker" dir="auto" maxlength="42" autocomplete="off"></label>
   <label><span data-label="date"></span><input name="date" type="date" dir="ltr" lang="en-GB"></label>
   <label><span data-label="zone"></span><input name="bed" dir="auto" maxlength="34" data-tip="optional"></label>
  </div>
 </div>
 <div class="rt-save" role="status"></div>
 <p class="rt-wait" role="status" hidden data-label="waitList"></p>
 <details class="rt-legacy" open hidden><summary></summary><p data-label="correctItem"></p><div></div></details>
 <div class="rt-tabs"></div>
 <p class="rt-tip" hidden></p>
 <div class="rt-results" id="rt-results"></div>
 <div class="rt-page" hidden><button type="button" data-label="prev"></button><bdi dir="ltr"></bdi><button type="button" data-label="next"></button></div>
 <button type="button" class="rt-new" data-label="unlisted"></button>
 <div class="rt-send">
  <div><strong></strong><span></span></div>
  <button type="button" class="primary rt-finish" aria-haspopup="dialog" aria-controls="rt-check"></button>
  <button type="button" class="rt-continue" data-label="sendBatch" aria-haspopup="dialog" aria-controls="rt-check" hidden></button>
 </div>
 <dialog class="rt-editor" aria-labelledby="rt-title">
  <form autocomplete="off" novalidate>
   <h2 id="rt-title" dir="auto"></h2><p class="rt-ids"></p>
   <p class="rt-prior" hidden></p>
   <div class="rt-repeat" hidden>
    <div class="rt-current"><span data-label="countedQty"></span><bdi dir="ltr"></bdi></div>
    <div class="rt-modes" role="group">
     <button type="button" data-mode="add" data-label="addQty"></button>
     <button type="button" data-mode="edit" data-label="editQty"></button>
    </div>
   </div>
   <label><span data-label="product"></span><input name="name" maxlength="128" dir="auto"></label>
   <div class="rt-suggestions" hidden><strong data-label="similar"></strong><div></div></div>
   <label><span data-label="qty"></span><input name="qty" maxlength="9" dir="ltr" inputmode="numeric" enterkeyhint="done" required></label>
   <div class="rt-equation" role="status" hidden><span data-label="newTotal"></span><bdi dir="ltr"></bdi></div>
   <p class="rt-out" data-label="out" hidden></p>
   <label><span data-label="size"></span><input name="pot" maxlength="64" dir="auto" data-tip="optional"></label>
   <label><span data-label="barcode"></span><input name="barcode" maxlength="64" dir="ltr" data-tip="optional"></label>
   <label><span data-label="photo"></span><input name="photo" type="file" accept="image/*"></label>
   <div class="rt-photo" hidden><img alt="" width="60" height="60"><button type="button" data-label="dropPhoto"></button></div>
   <p role="alert" hidden></p>
   <p class="rt-notice" data-label="notice" hidden></p>
   <div class="actions"><button type="submit" data-label="save" class="primary"></button><button type="button" data-label="back"></button></div>
   <div class="rt-log" hidden>
    <details class="rt-history"><summary></summary><ol></ol></details>
    <button type="button" class="rt-undo" hidden></button>
   </div>
   <button type="button" class="rt-remove" data-label="remove" hidden></button>
  </form>
 </dialog>
 <dialog class="rt-review" id="rt-check" aria-labelledby="rt-question" aria-describedby="rt-review-summary rt-summary-details">
  <h2 id="rt-question"></h2>
  <div class="rt-check-site"></div>
  <div class="rt-check-worker"></div>
  <p id="rt-review-summary"></p>
  <div id="rt-summary-details"></div>
  <div class="actions">
   <button type="button" class="primary" data-label="confirm"></button>
   <button type="button" class="rt-return" data-label="backEdit" autofocus></button>
  </div>
 </dialog>`;
 document.querySelector('#status').after(root);
 const q=s=>root.querySelector(s),form=q('form'),f=name=>form.elements.namedItem(name);
 const editor=q('.rt-editor'),review=q('.rt-review'),worker=q('[name=worker]'),date=q('[name=date]'),bed=q('[name=bed]');
 const search=q('[name=search]'),results=q('.rt-results'),save=q('.rt-save'),alert=q('.rt-alert'),confirmBtn=q('.rt-review .primary');
 const rows=new Map(),histories=new Map();
 const help=q('.rt-help'),steps=q('#rt-help-text'),historyBox=q('.rt-history'),undo=q('.rt-undo');
 const qty=f('qty'),equation=q('.rt-equation'),submit=q('.rt-editor [type=submit]');
 let entryMode='initial',batch,progress,finish=false;
 const finishBtn=q('.rt-finish'),continueBtn=q('.rt-continue');
 const canClose=()=>!task.followUp&&batch?.index>1;
 const batchName=()=>tr('batch')+' '+number(batch.index);
 const previousSummary=()=>tr('delivered')+' '+number(batch.index-1)+' · '+tr('sentUnits')+' '+number(progress.units);
 const currentHistory=()=>editing?histories.get(key(editing))||[]:[];
 function showHelp(open){
  help.setAttribute('aria-expanded',String(open));steps.hidden=!open;
 }
 help.onclick=()=>showHelp(steps.hidden);
 help.onkeydown=e=>{if(e.key==='Escape')showHelp(false)};

 let products=[],editing=null,image='',pictureBusy=false,sending=false,page=0,mode='all',status='',saving=Promise.resolve(),revision=0,ready=false;
 function hide(){root.hidden=true;editor.close();review.close()}
 function warn(msg,field){
  const el=editor.open?q('.rt-editor [role=alert]'):alert;
  el.textContent=msg;el.hidden=!msg;
  if(field){
   if(q('.rt-details').contains(field))q('.rt-details').hidden=false;
   field.focus();
  }
  else if(msg)el.scrollIntoView({block:'nearest'});
 }
 function draftState(value){
  status=value;save.textContent=value?t(value):'';save.classList.toggle('rt-bad',value==='saveFailed');
 }
 function normalizeDigits(input){
  if(input.readOnly)return;
  const value=toASCII(input.value);
  if(value===input.value)return;
  const start=input.selectionStart,end=input.selectionEnd;
  input.value=value;
  if(start!=null)input.setSelectionRange(start,end);
 }
 // Drafts may predate the input rules. Keep the last valid identity while the
 // user is correcting it, and never change the identity of an existing batch.
 const identity=new Map();
 function entered(field){
  if(field.readOnly)return field.value;
  const value=toASCII(clean(field.value));
  if(allowedEntry(value))identity.set(field,value);
  return identity.get(field)||'';
 }
 function snapshot(){
  const data={site:task.site,bed:task.bed||entered(bed),date:date.value,worker:entered(worker),rows:[...rows.values()]};
  if(batch)data.batch={...batch};
  if(progress)data.batchProgress={...progress};
  return data;
 }
 function store(){
  if(!ready||task.sent||task.pending)return saving;
  const rev=++revision,data={...snapshot(),retailHistory:Object.fromEntries(histories)};
  draftState('saving');
  saving=saving.then(()=>saveDraft(task,data)).then(()=>{if(rev===revision)draftState('saved')})
   .catch(()=>{if(rev===revision)draftState('saveFailed')});
  return saving;
 }
 const partition=()=>partitionRetail(products,rows.values());
 function all(active=partition().active){
  const counted=new Set(active.map(key));
  return [...active.slice().reverse(),...products.filter(r=>!counted.has(key(r)))];
 }
 const badges=r=>['productId','serial','barcode'].filter(k=>r[k]).map(k=>tr(k)+' \u2066'+r[k]+'\u2069').join(' · ');
 const clearFilter=()=>{mode='all';page=0;search.value=''};
 const previous=q('.rt-legacy');
 function reviewPrior(legacy){
  const blocked=task.blockedRetail;
  q('.rt-wait').hidden=!blocked;
  search.disabled=!!blocked;
  q('.rt-new').hidden=!!blocked;
  previous.hidden=!legacy.length||!!clean(search.value);
  previous.querySelector('p').hidden=!!blocked;
  const holder=previous.querySelector('div');holder.replaceChildren();
  if(previous.hidden)return;
  previous.querySelector('summary').textContent=tr('oldList')+' ('+number(legacy.length)+')';
  for(const row of legacy){
   const item=node('div'),label=node('div');
   label.append(node('strong',caption(row)+' · '+number(row.qty)),node('small',badges(row)));
   item.append(label);
   if(!blocked){
    const choose=node('button',tr('chooseItem'));choose.type='button';
    choose.onclick=()=>{
     if(sending||editor.open)return;
     edit(null);
     replaceProposal=row;
     f('name').value=row.name;f('pot').value=row.pot||'';qty.value=row.qty;
     suggest();modeLabels();f('name').focus();f('name').select();
    };
    item.append(choose);
   }
   holder.append(item);
  }
 }
 function draw(){
  const {active,legacy}=partition(),stats=retailStats(products,active),tabs=q('.rt-tabs');
  reviewPrior(legacy);
  if((legacy.length||task.blockedRetail)&&review.open&&!sending)review.close();
  const query=clean(search.value),looking=!!query;
  // Keep matches next to the search field, without discarding form values.
  q('.rt-details').hidden=looking;
  tabs.hidden=looking||!products.length;
  q('.rt-tip').hidden=!!products.length||!!task.blockedRetail;
  q('.rt-location label').textContent=tr(products.length?'begin':'product');
  search.placeholder=tr(products.length?'lookup':'example');
  search.setAttribute('aria-label',tr(products.length?'find':'product'));
  tabs.replaceChildren();
  for(const id of ['all',...groups]){
   if(!products.length&&['positive','zero','missing'].includes(id))continue;
   const tab=node('button');tab.type='button';tab.dataset.filter=id;tab.setAttribute('aria-pressed',String(mode===id));
   tab.append(node('bdi',number(id==='all'?products.length+stats.unknown:stats[id])),node('span',tr(id)));
   tab.onclick=()=>{mode=id;page=0;search.value='';draw()};
   tabs.append(tab);
  }
  const source=all(active).filter(r=>mode==='all'||group(r)===mode);
  let matched=retailMatches(source,query);
  const tentative=query&&!matched.length;
  if(tentative)matched=suggestProducts(source,query);
  const size=25,pages=Math.ceil(matched.length/size);
  page=Math.min(Math.max(0,page),Math.max(0,pages-1));
  results.replaceChildren();
  if(query&&matched.length&&(tentative||matched.length>1))results.append(node('strong',tr('similar')));
  for(const row of matched.slice(page*size,(page+1)*size)){
   const b=node('button');b.type='button';b.dataset.group=group(row);
   const desc=node('span'),title=node('strong');
   // Separate directional runs keep Latin size codes and Arabic labels in order.
   const {arabic,reading}=plantReading(row.name,document.documentElement.lang);
   if(reading){
    const spoken=node('span',reading),tag=node('span',[arabic,row.pot].filter(Boolean).join(' · '));
    spoken.dir='auto';tag.dir='auto';tag.lang='ar';tag.className='rt-arabic';
    title.append(spoken,tag);
   }else title.textContent=caption(row);
   title.dir='auto';desc.append(title);
   const ids=badges(row);
   if(ids)desc.append(node('small',ids));
   if(!known(row))desc.append(node('em',tr('pendingApproval')));
   const value=node('bdi',row.qty==null?tr('enterQty'):number(row.qty));
   b.append(desc,value);b.onclick=()=>edit(row);results.append(b);
  }
  if(!matched.length&&products.length)results.append(node('p',t('noResults')));
  q('.rt-page').hidden=pages<2;
  q('.rt-page bdi').textContent=(page+1)+' / '+pages;
  q('.rt-page [data-label=prev]').disabled=page===0;
  q('.rt-page [data-label=next]').disabled=page+1>=pages;
  finishBtn.disabled=(!rows.size&&!canClose())||!!task.blockedRetail;
  continueBtn.disabled=!rows.size||!!task.blockedRetail;
  q('.rt-send strong').textContent=task.followUp?tr('lastStep'):batchName();
  q('.rt-progress').hidden=!canClose();
  if(canClose())q('.rt-progress strong').textContent=previousSummary();
  const pendingUnits=legacy.reduce((sum,r)=>sum+Number(r.qty),0);
  q('.rt-send span').textContent=t('review',number(rows.size))+' · '+tr('units')+' '+number(stats.units+pendingUnits);
 }
 function setPicture(value){
  image=value||'';q('.rt-photo').hidden=!image;
  if(image)q('.rt-photo img').src=image;else q('.rt-photo img').removeAttribute('src');
 }
 let replaceProposal=null;
 function suggest(exact){
  const panel=q('.rt-suggestions'),holder=q('.rt-suggestions div');
  holder.replaceChildren();
  const query=clean(f('name').value);
  let list=query?retailMatches(products,query).slice(0,12):[];
  if(query&&!list.length)list=suggestProducts(products,query);
  const items=exact?[exact,...list.filter(r=>key(r)!==key(exact))]:list;
  panel.hidden=!items.length;
  for(const r of items){
   const button=node('button');button.type='button';
   button.append(node('strong',caption(r)),node('small',badges(r)));
   button.onclick=()=>{
    if(pictureBusy)return;
    const prior=replaceProposal||editing;
    if(rows.has(key(r))&&rows.get(key(r))!==prior)return warn(tr('duplicate')+' '+caption(r));
    const qty=f('qty').value,barcode=f('barcode').value;
    editor.close();edit(r);
    replaceProposal=prior;
    modeLabels();
    f('qty').value=qty;
    if(!r.barcode)f('barcode').value=barcode;
    f('qty').focus();f('qty').select();
   };
   holder.append(button);
  }
 }
 f('name').oninput=f('pot').oninput=f('barcode').oninput=e=>{
  if(e.isComposing)return;
  normalizeDigits(e.target);
  warn(allowedEntry(e.target.value)?'':entryMessage(locale()));
  if(!known(editing))suggest(exactProduct(products,f('name').value,f('barcode').value,f('pot').value));
 };
 const clock=new Intl.DateTimeFormat('en-GB',{hour:'2-digit',minute:'2-digit',timeZone:'Asia/Riyadh'});
 function renderHistory(){
  const events=currentHistory(),latest=events[events.length-1];
  q('.rt-log').hidden=!latest;
  undo.hidden=latest?.kind!=='add';
  if(!latest)return;
  historyBox.querySelector('summary').textContent=tr('history')+' ('+number(events.length)+')';
  if(!undo.hidden){
   const delta=latest.total-events[events.length-2].total;
   undo.textContent=tr('undoAdd')+' ('+number(delta)+')';
  }
  const list=historyBox.querySelector('ol');
  list.replaceChildren();
  for(let i=events.length-1;i>=0;i--){
   const {kind,total,time}=events[i],li=node('li'),prior=events[i-1]?.total;
   const value=kind==='add'?'+'+number(total-prior)+' = '+number(total):
     kind==='edit'?number(prior)+' → '+number(total):number(total);
   const amount=node('bdi',value);amount.dir='ltr';
   li.append(node('span',tr(kind==='add'?'added':kind==='edit'?'corrected':'initial')),amount);
   if(time)li.append(node('time',clock.format(time)));
   list.append(li);
  }
 }
 function previewTotal(){
  const value=digits(qty.value.trim());
  const add=entryMode==='add';
  const total=Number(editing?.qty)+Number(value);
  equation.hidden=!add||!/^\d{1,9}$/.test(value)||!Number(value)||!validTotal(total);
  if(!equation.hidden)equation.querySelector('bdi').textContent=number(editing.qty)+' + '+number(value)+' = '+number(total);
 }
 qty.oninput=e=>{if(!e.isComposing)normalizeDigits(qty);warn('');previewTotal()};
 function modeLabels(){
  const add=entryMode==='add',edit=entryMode==='edit',manual=!known(editing);
  const propose=manual&&!editing;
  const correcting=known(replaceProposal);
  const prior=q('.rt-prior');
  prior.hidden=!correcting;
  prior.textContent=correcting?[tr('oldList'),caption(replaceProposal),badges(replaceProposal),tr('qty')+' '+number(replaceProposal.qty)].join(' · '):'';
  q('.rt-repeat').hidden=!add&&!edit;
  q('.rt-current bdi').textContent=number(editing?.qty);
  q('.rt-modes').setAttribute('aria-label',tr('qty'));
  for(const button of form.querySelectorAll('[data-mode]'))button.setAttribute('aria-pressed',String(button.dataset.mode===entryMode));
  qty.previousElementSibling.textContent=tr(qty.previousElementSibling.dataset.label=add?'moreQty':edit?'newTotal':canClose()?'moreQty':'qty');
  submit.textContent=tr(submit.dataset.label=add?'saveAdd':edit?'saveEdit':propose?(correcting?'proposeInstead':'suggest'):'save');
  submit.classList.toggle('rt-propose',propose);
  q('.rt-out').hidden=manual||add;
  q('.rt-notice').hidden=!manual||add;
  q('.rt-remove').hidden=!edit&&!(correcting&&manual);
  for(const k of ['name','pot','photo'])f(k).parentElement.hidden=!manual||add;
  f('barcode').parentElement.hidden=add||(!manual&&f('barcode').readOnly);
  q('.rt-photo').hidden=add||!image;
  if(add)q('.rt-suggestions').hidden=true;
  previewTotal();
 }
 function setMode(value){
  entryMode=value;
  qty.value=value==='edit'?editing.qty:'';
  modeLabels();
 }
 for(const button of form.querySelectorAll('[data-mode]'))button.onclick=()=>{
  if(pictureBusy||!editing)return;
  if(entryMode!==button.dataset.mode){
   warn('');
   setMode(button.dataset.mode);
   if(entryMode==='edit'&&!known(editing))suggest();
  }
  qty.focus();qty.select();
 };
 function edit(row,correction){
  if(sending||editor.open)return;
  showHelp(false);alert.hidden=true;editing=row;replaceProposal=null;form.reset();
  const manual=!known(row);
  q('#rt-title').textContent=row?caption(row):tr('addProduct');
  q('.rt-ids').textContent=row?badges(row):'';q('.rt-ids').hidden=manual||!badges(row);
  // The search field also accepts phonetic spellings in the worker's own
  // script. Never turn that query into an inventory label automatically.
  f('name').value=row?.name||'';f('pot').value=row?.pot||'';
  f('barcode').value=row?.barcode||'';
  f('barcode').readOnly=!!known(row)&&!!products.find(p=>key(p)===key(row))?.barcode;
  setPicture(row?.photo);
  q('.rt-suggestions').hidden=true;
  setMode(row?.qty==null?'initial':task.followUp||correction?'edit':'add');
  historyBox.open=false;renderHistory();
  if(manual&&entryMode!=='add')suggest();
  q('.rt-editor [role=alert]').hidden=true;
  editor.showModal();editor.scrollTop=0;
  if(correction)return warn(entryMessage(locale()),f(correction));
  const focus=f(manual&&!f('name').value?'name':'qty');
  focus.focus();focus.select();
 }
 undo.onclick=()=>{
  const history=currentHistory(),next=retailChange(history,'undo');
  if(next===history||pictureBusy||sending)return;
  const total=next[next.length-1].total;
  if(!confirm(caption(editing)+'\n'+tr('undoAsk')+'\n'+number(editing.qty)+' − '+number(Number(editing.qty)-total)+' = '+number(total)))return;
  const id=key(editing);
  histories.set(id,next);
  rows.delete(id);rows.set(id,{...editing,qty:String(total)});finishEdit();
 };
 f('photo').onchange=async()=>{
  const file=f('photo').files[0];if(!file)return;
  pictureBusy=true;
  for(const control of form.querySelectorAll('button,input[type=file]'))control.disabled=true;
  try{
   const jpeg=await thumbnail(file);
   const used=[...rows.values()].reduce((n,r)=>n+(r!==editing&&r.photo?.length||0),0);
   if(jpeg.length+used>250000)throw Error();
   setPicture(jpeg);warn('');
  }catch{warn(tr('noPhoto'))}
  finally{
   pictureBusy=false;f('photo').value='';
   for(const control of form.querySelectorAll('button,input[type=file]'))control.disabled=false;
  }
 };
 function showFirst(){
  const top=root.getBoundingClientRect().top;
  if(top<0)window.scrollBy(0,top);
 }
 function finishEdit(){
  editor.close();clearFilter();draw();store();
  search.focus({preventScroll:true});
  showFirst();
 }
 form.onsubmit=e=>{
  e.preventDefault();if(!editor.open||pictureBusy||sending)return;
  if(task.blockedRetail)return warn(tr('waitList'));
  if(known(editing)&&!products.some(p=>productMatchesRow(p,editing)))return warn(tr('correctItem'));
  const row=entryMode==='add'?{...editing,qty:digits(qty.value.trim())}:{productId:editing?.productId||'',serial:editing?.serial||'',
   ...(editing?.localId?{localId:editing.localId}:{}),
   name:known(editing)?editing.name:toASCII(clean(f('name').value)),pot:known(editing)?editing.pot||'':toASCII(clean(f('pot').value)),
   qty:digits(f('qty').value.trim()),barcode:f('barcode').readOnly?editing.barcode:toASCII(clean(f('barcode').value)),...(image?{photo:image}:{})};
  if(!row.name)return warn(tr('product'),f('name'));
  const issue=retailEntryIssue(row,known(row)&&products.find(p=>key(p)===key(row)));
  if(issue){
   if(entryMode==='add')setMode('edit');
   return warn(entryMessage(locale()),f(issue));
  }
  if(!known(row)&&entryMode!=='add'){
   const exact=exactProduct(products,row.name,row.barcode,row.pot);
   if(exact){
    suggest(exact);
    warn(tr('duplicate')+' '+caption(exact));
    q('.rt-suggestions button').focus();
    return;
   }
  }
  const prior=replaceProposal?histories.get(key(replaceProposal))||[]:currentHistory();
  const history=retailChange(prior,entryMode,row.qty);
  if(history.error)return warn(tr(history.error),qty);
  row.qty=String(history[history.length-1].total);
  if(rows.size>=1500&&editing?.qty==null&&!replaceProposal)return warn(t('tooMany',number(1500)));
  const previousRow=rows.get(key(row));
  if(previousRow&&previousRow!==editing&&previousRow!==replaceProposal)return warn(tr('correctItem'));
  const match=all().find(r=>r!==editing&&r!==replaceProposal&&(key(r)===key(row)||
   (row.barcode&&r.barcode&&r.barcode.toLowerCase()===row.barcode.toLowerCase())));
  if(match)return warn(tr('duplicate')+' '+caption(match),f(match.barcode&&row.barcode===match.barcode?'barcode':'name'));
  if(replaceProposal)forget(replaceProposal);
  if(editing)forget(editing);
  histories.set(key(row),history);
  rows.set(key(row),row);finishEdit();
 };
 function forget(row){rows.delete(key(row));histories.delete(key(row))}
 q('.rt-remove').onclick=()=>{
  const row=replaceProposal||editing;
  if(row&&!pictureBusy&&confirm(caption(row)+' · '+number(row.qty)+'\n'+t('deleteQuestion'))){forget(row);finishEdit()}
 };
 q('[data-label=dropPhoto]').onclick=()=>setPicture('');
 q('.rt-editor [data-label=back]').onclick=()=>editor.close();
 editor.oncancel=e=>{if(pictureBusy)e.preventDefault()};
 search.oninput=()=>{
  showHelp(false);mode='all';page=0;alert.hidden=true;draw();
  // A scan can start halfway down a long list. Show the very first match.
  showFirst();
 };
 search.onkeydown=e=>{
  if(e.key!=='Enter'||e.isComposing)return;
  e.preventDefault();
  const query=clean(search.value),hit=retailChoice(all(),query);
  if(hit)return edit(hit);
  const first=results.querySelector('button');
  if(!first&&query)return edit(null);
  if(query&&first&&!first.nextElementSibling&&!first.previousElementSibling)first.click();else search.blur();
 };
 q('.rt-new').onclick=()=>edit(retailChoice(all(),clean(search.value)));
 for(const [k,step] of [['prev',-1],['next',1]])q('.rt-page [data-label='+k+']').onclick=()=>{
  page+=step;draw();search.scrollIntoView({block:'start'});
 };
 for(const el of [worker,date,bed])el.oninput=e=>{
  if(e.isComposing)return;
  if(el!==date)normalizeDigits(el);
  warn(el!==date&&!allowedEntry(el.value)?entryMessage(locale()):'');
  store();
 };
 finishBtn.onclick=()=>openReview(true);
 continueBtn.onclick=()=>openReview(false);
 function openReview(final){
  if(sending||task.pending||task.sent||task.blockedRetail||(!final&&task.followUp))return;
  if(partition().legacy.length){
   clearFilter();draw();previous.open=true;previous.scrollIntoView({block:'center'});
   previous.querySelector('button')?.focus({preventScroll:true});return;
  }
  if(!clean(worker.value))return warn(t('yourName'),worker);
  for(const el of [worker,bed]){
   if(el.readOnly)continue;
   normalizeDigits(el);
   if(!allowedEntry(el.value))return warn(entryMessage(locale()),el);
  }
  const catalog=new Map(products.map(p=>[key(p),p]));
  for(const row of rows.values()){
   const issue=retailEntryIssue(row,catalog.get(key(row)));
   if(issue)return edit(row,issue);
  }
  if(bed.value.includes('/'))return warn(tr('zoneError'),bed);
  if(!date.value||date.value>today()||!date.validity.valid)return warn(t('enterDate'),date);
  if(!rows.size&&!(final&&canClose()))return warn(tr('need'),search);
  finish=final;
  reviewContent();
  alert.hidden=true;review.showModal();
 }
 function reviewContent(){
  const stats=retailStats(products,rows.values());
  q('#rt-question').textContent=tr(task.followUp?'checkSend':!finish?'askBatch':rows.size?'askFinish':'askClose');
  confirmBtn.textContent=!task.followUp&&finish?tr('finish'):t('confirm');
  q('.rt-check-site').textContent=[task.site,clean(bed.value)].filter(Boolean).join(' · ');
  q('.rt-check-worker').textContent=clean(worker.value)+' · '+date.value;
  const summary=q('#rt-review-summary');
  summary.textContent=rows.size?(task.followUp?'':batchName()+' · ')+q('.rt-send span').textContent:previousSummary();
  const details=q('#rt-summary-details');
  details.textContent=rows.size?groups.filter(k=>stats[k]).map(k=>tr(k)+' '+number(stats[k])).join(' · '):'';
  if(canClose()&&rows.size)details.append(node('div',previousSummary()));
  if(stats.missing&&rows.size)details.append(node('div',tr('unchanged')));
  if(batch&&rows.size)details.append(node('strong',tr('mergeNote')));
 }
 q('.rt-return').onclick=()=>review.close();
 review.oncancel=e=>{if(sending)e.preventDefault()};
 confirmBtn.onclick=async()=>{
  if(sending||!review.open)return;
  sending=true;confirmBtn.textContent=t('sending');
  for(const btn of review.querySelectorAll('button'))btn.disabled=true;
  try{
   await store();
   const data=snapshot();
   if(!task.followUp)data.batch.final=finish;
   const result=await sendCount(task,data);
   review.close();syncState(result);
  }catch(e){
   review.close();
   if(task.pending)syncState({error:e.message});else warn(t(getError(e)));
  }finally{
   sending=false;confirmBtn.textContent=t('confirm');
   for(const btn of review.querySelectorAll('button'))btn.disabled=false;
  }
 };
 function language(){
  products=task.products||[];
  help.setAttribute('aria-label',tr('startHelp'));
  help.textContent=[0,2].includes(locale())?'؟':'?';
  const instructions=products.length?['choose','countStep','moreStep']:['manual','moreStep'];
  steps.replaceChildren(...instructions.map(k=>node('li',tr(k))));
  document.querySelector('header h1').textContent=tr('title');
  for(const el of root.querySelectorAll('[data-label]'))el.textContent=tr(el.dataset.label);
  for(const el of root.querySelectorAll('[data-tip]'))el.placeholder=tr(el.dataset.tip);
  const follow=task.followUp;
  q('.rt-note').hidden=!follow?.data;
  if(follow?.data){
   q('.rt-note strong').textContent=t(follow.kind==='confirm'?'confirmRequest':'editRequest');
   q('.rt-note p').textContent=follow.note;
  }
  finishBtn.textContent=follow?t(follow.kind==='confirm'?'verifyCount':'resend'):tr('finish');
  continueBtn.hidden=!!follow;
  q('.rt-send').classList.toggle('rt-batching',!follow);
  if(!follow)steps.append(node('li',tr('mergeNote')));
  q('.rt-tip').textContent=tr('manual');
  draftState(status);
  if(ready)draw();
  if(review.open&&!sending)reviewContent();
  if(editor.open){
   q('#rt-title').textContent=editing?caption(editing):tr('addProduct');
   q('.rt-ids').textContent=editing?badges(editing):'';
   modeLabels();renderHistory();
  }
  if(editor.open&&entryMode!=='add'&&!known(editing)&&!pictureBusy)suggest(exactProduct(products,f('name').value,f('barcode').value,f('pot').value));
 }
 function start(draft){
  const data=draft||task.followUp?.data;
  review.close();
  batch=task.followUp?task.followUp.data.batch:draft?.batch||{session:randomId(),index:1};
  progress=task.followUp?null:draft?.batchProgress||{units:0,lines:0};
  const locked=!!task.followUp?.data?.batch||canClose();
  rows.clear();histories.clear();showHelp(false);
  for(const row of data?.rows||[]){
   const id=key(row);
   rows.set(id,row);histories.set(id,retailHistory(row.qty,draft?.retailHistory?.[id]));
  }
  q('.rt-location bdi').textContent=[task.site,task.bed].filter(Boolean).join(' · ');
  const details=locked&&task.followUp?task.followUp.data:data;
  worker.value=details?.worker||'';date.max=today();date.value=details?.date||date.max;
  worker.readOnly=date.readOnly=locked;
  bed.value=task.bed||details?.bed||'';bed.readOnly=locked||!!task.bed;
  for(const field of [worker,bed]){
   normalizeDigits(field);
   identity.set(field,field.value);
  }
  document.getElementById('status').hidden=true;
  ready=true;root.hidden=false;clearFilter();alert.hidden=true;
  draftState(draft&&!canClose()||draft?.rows?.length?'restored':'');language();
  if(canClose())showFirst();
 }
 language();
 return {start,hide,language,visible:()=>!root.hidden,help(topic){
  if(!products.length){
   const first=topic(tr('product'),tr('manual'),search);
   topic(tr('unlisted'),tr('notice'),q('.rt-new'));
   topic(t('offline'),t('draftHelp'),save);
   return first;
  }
  const first=topic(tr('begin'),[tr('choose'),tr('countStep'),tr('moreStep')].join(' '),search);
  if(!task.followUp)topic(tr('sendBatch'),tr('newOnly')+' '+tr('mergeNote'),continueBtn);
  topic(tr('unlisted'),tr('notice'),q('.rt-new'));
  topic(t('offline'),t('draftHelp'),save);
  return first;
 }};
}
