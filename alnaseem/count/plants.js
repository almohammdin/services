import {pronunciation,spokenForms} from './pronunciation.js?v=1';
import {languages} from './languages.js?v=1';
import * as U from './units.js?v=3.7.0';
import {lookupPlant,referenceNames} from './plant-data.js?v=3';
import {sizeIcon} from './smart.js?v=4.5.0';
import {productText,suggestProducts} from './product-match.js?v=2';

// Display and search names only. Submission keys always keep the original name.
// Former translations remain searchable for workers familiar with the old list.
const localNames={
 'إنجيلة':['Turf','گھاس','ঘাস','ሣር'],
 "آس":["Myrtle", "مورد", "মার্টল", "ሚርትል"],
 "أثل":["Athel tamarisk", "فراش", "ঝাউ তামারিস্ক", "አቴል ታማሪስክ"],
 "أراك":["Toothbrush tree", "پیلو (مسواک)", "মেসওয়াক গাছ", "የመፋቂያ ዛፍ"],
 "أغاف أمريكي":["Century plant", "امریکی اگیو", "আমেরিকান আগাভে", "አሜሪካዊ አጋቬ"],
 "أغاف مبرقش":["Variegated agave", "دھاری دار اگیو", "ডোরাকাটা আগাভে", "ባለቀለም አጋቬ"],
 "أكاسيا جلوكا":["Glaucous cassia", "گلوکا کیسیا", "গ্লকা ক্যাসিয়া", "ግላውካ ካሲያ"],
 "أكاسيا سالجنا":["Orange wattle", "سالیگنا اکیشیا", "অ্যাকেশিয়া স্যালিগনা", "አካሺያ ሳሊኛ"],
 "أكاليفا":["Copperleaf", "اکالیفا", "তাম্রপাতা", "አካሊፋ"],
 "ألترنانثيرا":["Joseph's coat", "الٹرنینتھیرا", "অল্টারন্যানথেরা", "አልተርናንቴራ"],
 "ألستونيا":["Blackboard tree", "چھتیم", "ছাতিম", "አልስቶኒያ"],
 "ألوفيرا":["Aloe vera", "ایلو ویرا", "ঘৃতকুমারী", "እሬት"],
 "إكسورا تايلندية":["Thai ixora", "تھائی اکسورا", "থাই রঙ্গন", "የታይላንድ ኢክሶራ"],
 "إكسورا نعناع":["Mint ixora", "منٹ اکسورا", "মিন্ট রঙ্গন", "ሚንት ኢክሶራ"],
 "إكليل الجبل":["Rosemary", "روزمیری", "রোজমেরি", "የፈረንጅ ጥብስ ቅጠል"],
 "القطف الملحي":["Saltbush", "سالٹ بش", "সল্টবুশ", "ሳልትቡሽ"],
 "اللوز المدغشقري":["Madagascar almond", "مڈغاسکر بادام", "মাদাগাস্কার বাদাম", "የማዳጋስካር አልሞንድ"],
 "باركنسونيا":["Jerusalem thorn", "ولایتی کیکر", "পারকিনসোনিয়া", "ፓርኪንሶኒያ"],
 "باوباب":["Baobab", "باؤباب", "বাওবাব", "ባኦባብ"],
 "بلومباغو":["Cape leadwort", "پلمبیگو", "নীল চিত্রক", "ፕለምባጎ"],
 "بلوميريا":["Frangipani", "چمپا", "কাঠগোলাপ", "ፕሉሜሪያ"],
 "بوستاشيا حمراء":["Red eranthemum", "سرخ ایرانتھیمم", "লাল এরান্থেমাম", "ቀይ ኤራንቴመም"],
 "بوستاشيا خضراء":["Green eranthemum", "سبز ایرانتھیمم", "সবুজ এরান্থেমাম", "አረንጓዴ ኤራንቴመም"],
 "بونسيانا":["Royal poinciana", "گل مہر", "কৃষ্ণচূড়া", "ጉልሞሃር"],
 "بونسيانا صفراء":["Yellow flame tree", "پیلا گل مہر", "রাধাচূড়া", "ቢጫ ጉልሞሃር"],
 "تابوبيا صفراء":["Yellow trumpet tree", "پیلی ٹیبی بویا", "হলুদ ট্যাবেবুইয়া", "ቢጫ ታቤቡያ"],
 "تابوبيا وردية":["Pink trumpet tree", "گلابی ٹیبی بویا", "গোলাপি ট্যাবেবুইয়া", "ሮዝ ታቤቡያ"],
 "تمر حناء":["Crape myrtle", "گل حنا", "ফুরুস", "ክሬፕ ሚርትል"],
 "تمر هندي":["Tamarind", "املی", "তেঁতুল", "ሁመር"],
 "تيكوما صفراء":["Yellow bells", "پیلی ٹیکوما", "হলুদ টেকোমা", "ቢጫ ቴኮማ"],
 "تيكوماريا":["Cape honeysuckle", "ٹیکومیریا", "টেকোমারিয়া", "ቴኮማሪያ"],
 "تين":["Fig", "انجیر", "ডুমুর", "በለስ"],
 "جاتروفا":["Peregrina", "جیٹروفا", "জ্যাট্রোফা", "ጃትሮፋ"],
 "جلد النمر الأحمر":["Red snake plant", "سرخ سنیک پلانٹ", "লাল স্নেক প্ল্যান্ট", "ቀይ ሳንሴቪዬሪያ"],
 "جلد النمر الأصفر":["Yellow snake plant", "پیلا سنیک پلانٹ", "হলুদ স্নেক প্ল্যান্ট", "ቢጫ ሳንሴቪዬሪያ"],
 "جميز":["Sycamore fig", "گولر کی قسم", "সিকামোর ডুমুর", "ሾላ"],
 "جهنمية":["Bougainvillea", "بوگن ویلیا", "বাগানবিলাস", "ቡገንቪሊያ"],
 "جهنمية برتقالية":["Orange bougainvillea", "نارنجی بوگن ویلیا", "কমলা বাগানবিলাস", "ብርቱካናማ ቡገንቪሊያ"],
 "جهنمية بيضاء":["White bougainvillea", "سفید بوگن ویلیا", "সাদা বাগানবিলাস", "ነጭ ቡገንቪሊያ"],
 "جهنمية جلابرا":["Bougainvillea glabra", "بوگن ویلیا گلابرا", "বাগানবিলাস গ্ল্যাব্রা", "ቡገንቪሊያ ግላብራ"],
 "جهنمية حمراء":["Red bougainvillea", "سرخ بوگن ویلیا", "লাল বাগানবিলাস", "ቀይ ቡገንቪሊያ"],
 "جهنمية قزمية":["Dwarf bougainvillea", "بونی بوگن ویلیا", "বামন বাগানবিলাস", "አጭር ቡገንቪሊያ"],
 "جهنمية مبرقشة":["Variegated bougainvillea", "چتکبری بوگن ویلیا", "চিতল পাতার বাগানবিলাস", "ባለቀለም ቡገንቪሊያ"],
 "حبق":["Basil", "ریحان", "বেসিল", "ባዚል"],
 "حشيشة الليمون":["Lemongrass", "لیمن گراس", "লেমন গ্রাস", "ሎሚ ሳር"],
 "حلفا حمراء":["Red fountain grass", "سرخ فاؤنٹین گھاس", "লাল ফাউন্টেন ঘাস", "ቀይ ፋውንቴን ሳር"],
 "حلفا خضراء":["Green fountain grass", "سبز فاؤنٹین گھاس", "সবুজ ফাউন্টেন ঘাস", "አረንጓዴ ፋውንቴን ሳር"],
 "حناء":["Henna", "مہندی", "মেহেদি", "ሂና"],
 "حناء فرنسية":["French crape myrtle", "فرانسیسی گل حنا", "ফরাসি ফুরুস", "የፈረንሳይ ክሬፕ ሚርትል"],
 "خبازى ساحلية":["Sea hibiscus", "ساحلی گڑہل", "সমুদ্র জবা", "የባሕር ሂቢስከስ"],
 "خزامى":["Lavender", "لیونڈر", "ল্যাভেন্ডার", "ላቬንደር"],
 "دفلى":["Oleander", "کنیر", "করবী", "ኦሊያንደር"],
 "دودونيا":["Hopbush", "ڈوڈونیا", "ডোডোনিয়া", "ዶዶኒያ"],
 "دورانتا":["Golden dewdrop", "ڈیورانٹا", "ডুরান্টা", "ዱራንታ"],
 "رجلة الزهور":["Moss rose", "گل دوپہری", "টাইম ফুল", "ፖርቱላካ"],
 "رمان":["Pomegranate", "انار", "ডালিম", "ሮማን"],
 "رويليا مكسيكية":["Mexican petunia", "میکسیکن پیٹونیا", "মেক্সিকান পিটুনিয়া", "የሜክሲኮ ፔቱኒያ"],
 "ريحان":["Sweet basil", "میٹھی تلسی", "মিষ্টি বেসিল", "ባሶብላ"],
 "زعتر":["Thyme", "تھائم", "থাইম", "ጦስኝ"],
 "زنزلخت":["Chinaberry", "دھریک", "ঘোড়ানিম", "ሜሊያ"],
 "زيتون":["Olive", "زیتون", "জলপাই", "ወይራ"],
 "ست الحسن المتسلقة":["Cairo morning glory", "قاہرہ مارننگ گلوری", "কায়রো মর্নিং গ্লোরি", "የካይሮ ኢፖሞያ"],
 "سدر":["Sidr (Christ's thorn jujube)", "بیری (سدر)", "বরই (সিদর)", "ቁርቁራ (ሲድር)"],
 "سلك تلفون":["Elephant creeper", "سمندر سوکھ", "বৃদ্ধদারক", "ኤሊፋንት ክሪፐር"],
 "سلم":["Salam acacia", "سلم کیکر", "সালাম বাবলা", "ሰላም አካሺያ"],
 "سمر":["Umbrella thorn", "سمر کیکر", "সামার বাবলা", "ግራር ቶርቲሊስ"],
 "سيزالبينيا حمراء":["Red peacock flower", "سرخ چھوٹا گل مہر", "লাল রাধাচূড়া", "ቀይ ሴሳልፒኒያ"],
 "سيزالبينيا صفراء":["Yellow peacock flower", "پیلا چھوٹا گل مہر", "হলুদ রাধাচূড়া", "ቢጫ ሴሳልፒኒያ"],
 "سيسوفيوم":["Sea purslane", "ساحلی قلفہ", "সামুদ্রিক নুনিয়া", "ሴሱቪየም"],
 "شاي أخضر":["Green tea", "سبز چائے", "সবুজ চা", "አረንጓዴ ሻይ"],
 "شاي الزينة":["Ornamental tea plant", "سجاوٹی چائے", "শোভাবর্ধক চা", "የጌጥ ሻይ"],
 "شوكة المسيح":["Crown of thorns", "کانٹوں کا تاج", "কাঁটামুকুট", "የእሾህ አክሊል"],
 "شيح أبيض":["White wormwood", "سفید افسنتین", "সাদা আর্টেমিসিয়া", "ነጭ አርቴሚዚያ"],
 "طربوش الملك":["Flaming glorybower", "سرخ کلیروڈینڈرم", "লাল ক্লেরোডেনড্রাম", "ቀይ ክሌሮዴንድረም"],
 "طلح ملحي":["Salt wattle", "نمکین اکیشیا", "লবণসহিষ্ণু অ্যাকেশিয়া", "ሳልት አካሺያ"],
 "طلح نجدي":["Najdi acacia", "نجدی کیکر", "নাজদি বাবলা", "የነጅድ ግራር"],
 "عطرة":["Rose geranium", "گلابی جیرانیم", "গোলাপি জেরানিয়াম", "ሮዝ ጄራኒየም"],
 "غاردينيا":["Gardenia", "گندھ راج", "গন্ধরাজ", "ጋርዴኒያ"],
 "غاف":["Ghaf tree", "کھجڑی", "খেজড়ি", "ጋፍ"],
 "فتنة":["Sweet acacia", "ولایتی ببول", "মিষ্টি বাবলা", "ጣፋጭ ግራር"],
 "فرشاة الزجاج":["Bottlebrush", "بوتل برش", "বোতল ব্রাশ", "ቦትል ብራሽ"],
 "فل بلدي":["Local Arabian jasmine", "دیسی موتیا", "দেশি বেলি", "አገር በቀል ጃስሚን"],
 "فل جيزاني":["Jizan jasmine", "جازانی موتیا", "জিজান বেলি", "የጂዛን ጃስሚን"],
 "فل مغربي":["Moroccan jasmine", "مراکشی موتیا", "মরক্কোর বেলি", "የሞሮኮ ጃስሚን"],
 "فيتكس أبيض":["White vitex", "سفید وائٹیکس", "সাদা ভাইটেক্স", "ነጭ ቫይቴክስ"],
 "فيتكس أخضر":["Green vitex", "سبز وائٹیکس", "সবুজ ভাইটেক্স", "አረንጓዴ ቫይቴክስ"],
 "فيتكس أرجواني":["Purple vitex", "جامنی وائٹیکس", "বেগুনি ভাইটেক্স", "ሐምራዊ ቫይቴክስ"],
 "فيتكس مبرقش":["Variegated vitex", "چتکبرا وائٹیکس", "চিতল পাতার ভাইটেক্স", "ባለቀለም ቫይቴክስ"],
 "فيكس ألتيسيما":["Ficus altissima", "فیکس الٹیسیما", "ফাইকাস আল্টিসিমা", "ፊከስ አልቲሲማ"],
 "قرض":["Egyptian thorn", "ببول", "বাবলা", "አኬሻ"],
 "كاريسا":["Natal plum", "کریسا", "ক্যারিসা", "ካሪሳ"],
 "كازورينا":["Casuarina", "کاسورینا", "ঝাউ", "ካዙዋሪና"],
 "كزبرة":["Coriander", "دھنیا", "ধনেপাতা", "ድንብላል"],
 "كف مريم":["Chaste tree", "کف مریم", "নির্গুণ্ডী ভিটেক্স", "ቫይቴክስ አግነስ"],
 "كنا حمراء":["Red canna", "سرخ کینا", "লাল কলাবতী", "ቀይ ካና"],
 "كنا خضراء":["Green canna", "سبز کینا", "সবুজ কলাবতী", "አረንጓዴ ካና"],
 "كورديا":["Geiger tree", "کارڈیا", "কর্ডিয়া", "ኮርዲያ"],
 "لانتانا":["Common lantana", "لینٹانا", "ল্যান্টানা", "ላንታና"],
 "لبخ":["Lebbeck", "سرس", "শিরীষ", "ሌቤክ"],
 "لسان العصفور":["Sacred fig", "پیپل", "অশ্বত্থ", "ፊከስ ሪሊጂዮሳ"],
 "لوز بجلي":["Bajali almond", "بجلی بادام", "বাজালি বাদাম", "ባጃሊ አልሞንድ"],
 "لوز هندي":["Indian almond", "جنگلی بادام", "কাঠবাদাম", "የህንድ አልሞንድ"],
 "ليمون":["Lemon", "لیموں", "লেবু", "ሎሚ"],
 "ليوكوفيلوم":["Texas sage", "ٹیکساس سیج", "টেক্সাস সেজ", "ቴክሳስ ሴጅ"],
 "مانجو":["Mango", "آم", "আম", "ማንጎ"],
 "مسك الليل":["Night-blooming jasmine", "رات کی رانی", "হাসনাহেনা", "የሌሊት ጃስሚን"],
 "مسك النهار":["Day-blooming jasmine", "دن کا راجا", "দিনের রাজা", "የቀን ጃስሚን"],
 "ملينغتونيا":["Indian cork tree", "آکاش نیم", "আকাশনিম", "ሚሊንግቶኒያ"],
 "مورينجا عربية":["Arabian moringa", "عربی سہانجنا", "আরব সজনে", "የአረብ ሞሪንጋ"],
 "ميرمية":["Sage", "سیج", "সেজ", "ሴጅ"],
 "نجيل بحري":["Seashore paspalum", "ساحلی پاسپالم", "উপকূলীয় প্যাসপালাম", "የባሕር ፓስፓለም"],
 "نخيل التمر":["Date palm", "کھجور", "খেজুর", "የተምር ዛፍ"],
 "نعناع":["Spearmint", "پودینہ", "পুদিনা", "ናና"],
 "نيم":["Neem", "نیم", "নিম", "ኒም"],
 "هجليج":["Desert date", "صحرائی کھجور", "মরু খেজুর", "ባላኒቴስ"],
 "هيبسكس":["Hibiscus", "گڑہل", "জবা", "ሂቢስከስ"],
 "ونكا بلدية":["Local periwinkle", "دیسی سدا بہار", "দেশি নয়নতারা", "አገር በቀል ቪንካ"],
 "ونكا تايلندية":["Thai periwinkle", "تھائی سدا بہار", "থাই নয়নতারা", "የታይላንድ ቪንካ"],
 "ويدليا":["Singapore daisy", "ویڈیلیا", "ওয়েডেলিয়া", "ዌዴሊያ"],
 "ياسمين أبيض":["White jasmine", "سفید چنبیلی", "সাদা জুঁই", "ነጭ ጃስሚን"],
 "ياسمين أحمر متسلق":["Rangoon creeper", "مدھو مالتی", "মাধবীলতা", "ራንጉን ክሪፐር"],
 "ياسمين أسترالي":["Australian jasmine", "آسٹریلوی چنبیلی", "অস্ট্রেলীয় জুঁই", "የአውስትራሊያ ጃስሚን"],
 "ياسمين برتقالي":["Orange jasmine", "کامنی", "কামিনী", "ካሚኒ"],
 "ياسمين بلدي":["Spanish jasmine", "چنبیلی", "চামেলি", "የስፔን ጃስሚን"],
 "ياسمين تايلندي":["Thai jasmine", "تھائی چنبیلی", "থাই জুঁই", "የታይላንድ ጃስሚን"],
 "ياسمين عراقي":["Iraqi jasmine", "عراقی چنبیلی", "ইরাকি জুঁই", "የኢራቅ ጃስሚን"]
};
const localized=plant=>Object.hasOwn(localNames,plant?.name)?localNames[plant.name]:[];
function arabicLabel(name,plant){
 return labelFor(name)||(/[ء-غف-ي]/.test(name)?name:plant?.name||name);
}
// Display only. IDs, draft keys, product names and submitted values stay unchanged.
export function plantReading(name,lang){
 const arabic=arabicLabel(name,lookup(name));
 const reading=pronunciation(arabic,lang);
 return {arabic,reading:reading===arabic?'':reading};
}
export function plantText(name,lang){
 if(!name||!lang||lang==='ar')return name||'';
 const {arabic,reading}=plantReading(name,lang);
 return reading?reading+' · '+arabic:arabic;
}
export function plantCaption(name,lang){
 const box=make('span','plant-caption');
 const {arabic:original,reading:other}=plantReading(name,lang);
 if(other){
  const second=make('bdi','plant-local',other);second.lang=lang;second.dir='auto';box.append(second);
 }
 const arabic=make('bdi','plant-ar',original);
 arabic.dir='auto';arabic.lang='ar';box.append(arabic);
 return box;
}
const labels={
 photos:['الصور','Photos','تصاویر','ছবি','ፎቶዎች','तस्वीरें','ചിത്രങ്ങൾ'],
 search:['ابحث عن الشتلة','Search for a plant','نام تلاش کریں یا لکھیں','নাম খুঁজুন বা লিখুন','ስም ይፈልጉ ወይም ይጻፉ','पौधे का नाम खोजें','ചെടിയുടെ പേര് തിരയുക'],
 empty:['لا يوجد صنف مطابق.','No matching plant.','کوئی پودا نہیں ملا۔','মিলে এমন গাছ নেই।','ተዛማጅ ተክል የለም።','इस नाम का पौधा नहीं मिला।','ചേരുന്ന ചെടി കണ്ടെത്തിയില്ല.'],
 suggest:['هل تقصد؟','Did you mean?','کیا آپ کی مراد یہ ہے؟','আপনি কি এটি বোঝাতে চেয়েছেন?','ይህን ማለትዎ ነው?','क्या आपका मतलब यह है?','ഇതാണോ ഉദ്ദേശിച്ചത്?'],
 approval:['يرسل هذا الصنف مع الجرد لاعتماد المشرف.','This plant will be sent with the count for supervisor approval.','یہ پودا گنتی کے ساتھ نگران کی منظوری کے لیے بھیجا جائے گا۔','এই গাছটি গণনার সঙ্গে তত্ত্বাবধায়কের অনুমোদনের জন্য পাঠানো হবে।','ይህ ተክል ከቆጠራው ጋር ለተቆጣጣሪ ማጽደቂያ ይላካል።','यह पौधा गिनती के साथ मंज़ूरी के लिए सुपरवाइज़र को भेजा जाएगा।','ഈ ചെടിയുടെ വിവരങ്ങൾ എണ്ണത്തോടൊപ്പം അംഗീകാരത്തിനായി സൂപ്പർവൈസർക്ക് അയയ്ക്കും.'],
 missing:['لا توجد صورة','No photo','تصویر نہیں ہے','ছবি নেই','ፎቶ የለም','तस्वीर नहीं है','ചിത്രമില്ല'],
 notice:['صورة للتوضيح، قد تختلف عن شتلة المزرعة.','Example photo. The plant on the farm may look different.','یہ نمونہ تصویر ہے۔ فارم کا پودا مختلف ہو سکتا ہے۔','এটি নমুনা ছবি। খামারের চারা দেখতে ভিন্ন হতে পারে।','ይህ የምሳሌ ፎቶ ነው። የእርሻው ችግኝ ሊለይ ይችላል።','यह उदाहरण की तस्वीर है। खेत का पौधा अलग दिख सकता है।','ഇത് ഒരു ഉദാഹരണ ചിത്രമാണ്. കൃഷിയിടത്തിലെ ചെടിക്ക് വ്യത്യാസം ഉണ്ടാകാം.'],
 zoom:['تكبير الصورة','Enlarge photo','تصویر بڑی کریں','ছবি বড় করুন','ፎቶውን ያሳድጉ','तस्वीर बड़ी करें','ചിത്രം വലുതാക്കുക'],
 credits:['مصدر الصورة','Photo credits','تصویر کا ماخذ','ছবির উৎস','የፎቶ ምንጭ','तस्वीर का स्रोत','ചിത്രത്തിന്റെ ഉറവിടം'],
 use:['اقتراح صنف للمشرف','Suggest a plant to the supervisor','نگران کو پودا تجویز کریں','তত্ত্বাবধায়ককে গাছের প্রস্তাব দিন','ለተቆጣጣሪው ተክል ይጠቁሙ','सुपरवाइज़र को नए पौधे का सुझाव दें','പുതിയ ചെടി സൂപ്പർവൈസർക്ക് നിർദേശിക്കുക'],
 close:['إغلاق','Close','بند کریں','বন্ধ করুন','ዝጋ','बंद करें','അടയ്ക്കുക'],
 listed:['اختر مقاسًا لهذا البند','Use a size for this row','اس قطار کے لیے سائز چنیں','এই সারির জন্য মাপ বাছুন','ለዚህ ረድፍ መጠን ይምረጡ','इस पंक्ति के लिए आकार चुनें','ഈ വരിക്ക് വലുപ്പം തിരഞ്ഞെടുക്കുക'],
 all:['كل الأصناف','All plants','تمام پودے','সব গাছ','ሁሉም ተክሎች','सभी पौधे','എല്ലാ ചെടികളും'],
 unclassified:['غير مصنف','Unclassified','غیر درجہ بند','শ্রেণিবিহীন','ያልተመደበ','बिना श्रेणी','തരം തിരിച്ചിട്ടില്ല'],
 tree:['أشجار','Trees','درخت','বড় গাছ','ዛፎች','पेड़','മരങ്ങൾ'],
 shrub:['شجيرات','Shrubs','جھاڑیاں','গুল্ম','ቁጥቋጦዎች','झाड़ियाँ','കുറ്റിച്ചെടികൾ'],
 flower:['زهور','Flowers','پھول','ফুল','አበቦች','फूल','പൂച്ചെടികൾ'],
 herb:['أعشاب','Herbs','جڑی بوٹیاں','ভেষজ গাছ','ዕፅዋት','जड़ी-बूटियाँ','ഔഷധസസ്യങ്ങൾ'],
 succulent:['صبّار وعصاريات','Cacti and succulents','کیکٹس اور رسیلے پودے','ক্যাকটাস ও রসালো গাছ','ቁልቋልና ሥጋማ ተክሎች','कैक्टस और रसीले पौधे','കള്ളിച്ചെടികളും മാംസള സസ്യങ്ങളും'],
 grass:['نجيل وحشائش','Grasses','گھاس','ঘাস','ሣሮች','घास','പുല്ലുകൾ'],
 climber:['متسلقات','Climbers','بیلیں','লতানো গাছ','ሐረጋማ ተክሎች','बेलें','വള്ളിച്ചെടികൾ']
};
const tr=(lang,k)=>labels[k][languages.indexOf(lang)]||labels[k][0];
const groups=['tree','shrub','flower','herb','succulent','grass','climber'];
const make=(tag,cls,text)=>{
 const el=document.createElement(tag);
 if(cls)el.className=cls;
 if(text!=null)el.textContent=text;
 return el;
};
const button=(cls,fn)=>{
 const b=make('button',cls);b.type='button';b.onclick=fn;return b;
};
const icon=path=>{
 const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');
 svg.setAttribute('viewBox','0 0 24 24');svg.setAttribute('aria-hidden','true');
 const p=document.createElementNS(svg.namespaceURI,'path');p.setAttribute('d',path);svg.append(p);
 return svg;
};
const picture=()=>icon('M3 5h18v14H3zM3 16l6-6 5 5 3-3 4 4M16 8h.5');
const key=v=>String(v??'').normalize('NFKC').trim().toLowerCase()
 .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[০-৯०-९൦-൯]/g,c=>String((c.charCodeAt(0)&15)-6))
 .replace(/ـ/g,'').replace(/\s+/g,' ');
const searchKey=v=>key(v).replace(/[ً-ْٰ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىی]/g,'ي').replace(/ک/g,'ك').replace(/ة/g,'ه');

// Use the same exact catalogue matches and categories as the plant selector.
// A bed, container, size or another spelling of a known name is not a new variety.
export function plantBreakdown(rows,lang,clean=String){
 // The field rows already include manual and batch quantities. Deduplicate
 // variety names only, never the amounts from different sizes or plots.
 const seen=new Set(),byGroup=new Map();
 for(const row of rows){
  const name=clean(row.name);
  const plant=U.isTurf(name)?U.turfPlant:lookupPlant(name),id=key(plant?.name||name);
  const group=groups.includes(plant?.group)?plant.group:'unclassified';
  if(!byGroup.has(group))byGroup.set(group,{count:0,items:[]});
  const category=byGroup.get(group);
  category.items.push(row);
  if(id&&!seen.has(id)){category.count++;seen.add(id)}
 }
 const categories=[...groups,'unclassified'].filter(g=>byGroup.has(g)).map(g=>{
  const {count,items}=byGroup.get(g);
  return {label:tr(lang,g),count,...U.totals(items)};
 });
 const types=categories.map(c=>c.label+' '+U.fmt(c.count)).join(' · ');
 return {total:seen.size,types,categories,...U.totals(rows)};
}

let context,opened,pressing=false;
const searchTerms=value=>searchKey(value).split(' ').map(t=>t.replace(/^ال(?=[ء-ي]{3})/,''));
function namesFor(name,plant){
 const arabic=arabicLabel(name,plant);
 const aliases=[name,arabic,...(plant?.aliases||[]),...localized(plant),...spokenForms(arabic)];
 if(plant?.name&&plant.name!==arabic)aliases.push(...spokenForms(plant.name));
 if(/(?:^|\s)(ال)?سدر(?:$|\s)/.test(searchKey(arabic))){
  for(const [lang,alts] of [['en',['Sider','Sidir']],['hi',['सिदर']],['bn',['সিদর']],['ml',['സിദ്ര്','സിദർ']]]){
   const spelling=pronunciation(arabic,lang),sidr=pronunciation('سدر',lang);
   for(const alt of alts)aliases.push(spelling.replace(sidr,alt));
  }
 }
 if(aliases.includes('سدر بلدي'))aliases.push('سدر','السدر','sidr','sidra','سدر محلي');
 return aliases.map(searchKey).filter(Boolean);
}
const matchesQuery=(terms,q)=>searchTerms(q).every(t=>terms.some(term=>term.includes(t)));
// A branch can contain thousands of items. Normalize labels once per
// invitation and refresh the index when the supervisor updates labels.
let indexedTask,indexedLabels;
const searchIndex=new Map();
export function plantMatches(name,q){
 const task=context?.getTask?.();
 if(task!==indexedTask||task?.plantLabels!==indexedLabels||searchIndex.size>5500){
  searchIndex.clear();indexedTask=task;indexedLabels=task?.plantLabels;
 }
 if(!searchIndex.has(name))searchIndex.set(name,namesFor(name,lookup(name)));
 return matchesQuery(searchIndex.get(name),q);
}
const publicNames=new Map(referenceNames.map(n=>[lookupPlant(n)?.id,n]));
const tagFor=name=>context?.getTask()?.plantLabels?.find(([n,,id])=>n===name||id==='turf'&&U.isTurf(name));
const labelFor=name=>tagFor(name)?.[1];
function lookup(name){
 if(!name)return null;
 const task=context?.getTask?.(),tag=tagFor(name),turf=tag?.[2]==='turf'||U.isTurf(name);
 const base=turf?U.turfPlant:lookupPlant(publicNames.get(tag?.[2])||name);
 const own=lookupPlant(tag?.[0]||name,task);
 return own?.src?.startsWith('data:image/')?{...base,src:own.src,id:turf?'turf':null,reference:false}:base;
}
export function initPlants(opts){
 context=opts;
 const outside=e=>{if(opened&&!opened.el.contains(e.target))opened.close(true)};
 // Collapsing a list on pointerdown moves the next control out from under the finger.
 document.addEventListener('pointerdown',()=>{pressing=true},true);
 document.addEventListener('pointercancel',()=>{pressing=false},true);
 document.addEventListener('pointerup',()=>setTimeout(()=>{pressing=false},0),true);
 document.addEventListener('click',e=>{pressing=false;outside(e)},true);
 document.addEventListener('focusin',e=>{if(!pressing)outside(e)},true);
 opts.sheet.addEventListener('submit',()=>opened?.close(true),true);
 const hideSizes=e=>{
  const sizes=e.target.closest('article')?.querySelector('.plant-sizes');
  if(sizes&&!sizes.hidden){sizes.hidden=true;sizes.replaceChildren()}
 };
 opts.sheet.addEventListener('input',hideSizes);
 opts.sheet.addEventListener('picked',hideSizes);
 new MutationObserver(()=>{if(opened&&!opened.el.isConnected)opened=null})
  .observe(opts.sheet.querySelector('#rows'),{childList:true});
}
// Photo references and other draft rows can help identify a plant, but they
// do not grant catalogue status. Refresh when a link receives a new guide.
let assignedRows,assignedPlants,assignedKeys;
function assignedName(name){
 const task=context.getTask();
 if(!assignedKeys||task?.plants!==assignedPlants||task?.rows!==assignedRows){
  assignedRows=task?.rows;assignedPlants=task?.plants;
  assignedKeys=new Set([...(assignedPlants||[]),...(assignedRows||[]).map(r=>r.name)].map(productText));
 }
 return U.isTurf(name)||assignedKeys.has(productText(name));
}
function choices(i,plantsOnly=false){
 const task=context.getTask(),list=new Map(),presetCount=task?.rows?.length||0,hidden=new Set(task?.hiddenPlants||[]);
 function add(name,preset=false,times=0){
  const tag=tagFor(name);
  if(tag?.[1]===''||(!tag&&hidden.has(U.isTurf(name)?'turf':lookupPlant(name)?.id)))return;
  // Keep the square-metre unit key intact even if its displayed label changes.
  if(U.isTurf(name)||tag?.[2]==='turf')name=U.turf;
  if(plantsOnly&&name===U.turf)return;
  const k=key(name);
  if(!k)return;
  const old=list.get(k);
  if(old){old.times+=times;old.preset||=preset;return}
  const plant=lookup(name);
  const terms=namesFor(name,plant);
  list.set(k,{name,plant,preset,times,terms});
 }
 context.getRows().forEach((r,j)=>{if(j!==i&&r.name)add(r.name.trim(),j<presetCount,1)});
 for(const name of task?.plants||[])add(name);
 add(U.turf);
 // Keep the presets first, then offer the public guide. New varieties
 // from that guide still need a supervisor's approval.
 const assigned=new Set([...list.values()].map(v=>v.plant?.id||lookupPlant(v.name)?.id).filter(Boolean));
 for(const name of referenceNames){
  const p=lookup(name);
  if(!hidden.has(lookupPlant(name)?.id)&&!assigned.has(p?.id))add(name);
 }
 return [...list.values()].sort((a,b)=>b.preset-a.preset||b.times-a.times||Number(b.terms.includes('سدر بلدي'))-Number(a.terms.includes('سدر بلدي'))||Number(!!b.plant?.src)-Number(!!a.plant?.src));
}

function photo(plant,lang,cls,failed){
 const box=make('span','plant-photo '+cls);
 function missing(){
  box.classList.add('plant-missing');
  box.replaceChildren(make('span','',tr(lang,'missing')));failed?.();
 }
 if(!plant?.src){missing();return box}
 if(plant.id==='turf')box.classList.add('turf-photo');
 const img=make('img');img.alt='';img.loading='lazy';img.decoding='async';img.onerror=missing;
 img.src=new URL(plant.src,import.meta.url).href;box.append(img);
 if(plant.color){
  const sample=make('i','plant-color color-'+plant.color);
  sample.setAttribute('aria-hidden','true');box.append(sample);
 }
 return box;
}
function preview(name,plant,lang){
 const dialog=make('dialog','plant-preview'),title=make('h2');title.append(plantCaption(name,lang));
 title.dir='auto';dialog.setAttribute('aria-label',plantText(name,lang));
 const close=button('primary',()=>dialog.close());
 close.textContent=tr(lang,'close');close.autofocus=true;
 dialog.append(title,photo(plant,lang,'plant-full'));
 if(plant.id!=='turf'&&(plant.id||plant.reference))dialog.append(make('p','',tr(lang,'notice')));
 if(plant.id&&plant.id!=='turf'){
  const link=make('a','plant-credits',tr(lang,'credits'));
  link.href=new URL('./credits.html',import.meta.url).href+'#'+encodeURIComponent(plant.id);
  link.target='_blank';link.rel='noopener noreferrer';dialog.append(link);
 }
 dialog.append(close);document.body.append(dialog);
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});
 dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
 dialog.showModal();
}
export function plantThumb(name,lang){
 const plant=lookup(name);
 if(!plant?.src)return photo(null,lang,'plant-no-thumb');
 const b=button('plant-thumb',()=>preview(name,plant,lang));
 b.setAttribute('aria-label',tr(lang,'zoom')+' · '+plantText(name,lang));
 b.append(photo(plant,lang,'plant-small',()=>b.replaceWith(photo(null,lang,'plant-no-thumb'))));
 b.append(icon('M15 15l6 6M13 10H7m3-3v6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'));
 return b;
}

function tile({name,plant},lang,fn,cls){
 const b=button(cls,fn);
 b.append(photo(plant,lang,'plant-tile'),plantCaption(name,lang));
 return b;
}
export function guideResults(query,lang,pick){
 const box=make('div','plant-options plant-found');
 if(!query)return box;
 const matches=choices(-1).filter(o=>o.plant?.src&&matchesQuery(o.terms,query));
 for(const o of matches)box.append(tile(o,lang,()=>pick(o.name),'plant-option'));
 return box;
}
export function plantPicker({r,i,lang,t,field,displayPot=v=>v,plantsOnly=false}){
 const msg=k=>tr(lang,k),id='plant-'+i;
 const el=make('div','plant-picker'),label=field(r,i,'name',42),input=label.querySelector('input');
 const row=make('div','plant-search'),panel=make('div','plant-panel');
 const list=make('div','plant-options'),empty=make('div','plant-empty',msg('empty'));
 const group=make('select','plant-group'),selected=make('div','plant-selected'),sizes=make('div','plant-sizes');
 let all=[],options=[],active=-1,choosing=false,query='',original='';
 const starters=make('div','plant-options plant-starters');
 const hint=make('div','plant-guess',msg('suggest'));
 hint.setAttribute('role','status');
 const pending=make('div','plant-approval',msg('approval'));
 pending.setAttribute('role','status');
 const use=button('plant-use',()=>{if(query)choose(resolved()||query)});
 const browse=button('plant-browse',()=>{
  if(panel.hidden||query){
   browse.focus({preventScroll:true});
   if(panel.hidden)open('');
   else if(!options.length){input.value=original;open('')}
   reveal();
  }else close();
 });
 browse.append(picture(),make('span','',msg('photos')),icon('M5 9l7 7 7-7'));
 const self={el,close};
 label.htmlFor=id;input.id=id;input.placeholder=msg('search');input.autocomplete='off';input.enterKeyHint='next';
 input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');
 list.id=id+'-list';list.setAttribute('role','listbox');list.setAttribute('aria-label',t('name'));
 empty.setAttribute('role','status');
 for(const control of [input,browse]){
  control.setAttribute('aria-controls',list.id);control.setAttribute('aria-expanded','false');
 }
 group.setAttribute('aria-label',msg('all'));
 group.onchange=render;
 row.append(input,browse);
 panel.hidden=true;panel.append(group,hint,list,empty,use);el.append(label,row,panel,starters,selected,pending,sizes);

 function refresh(){
  selected.replaceChildren();sizes.replaceChildren();sizes.hidden=true;
  const name=input.value.trim();
  el.classList.toggle('selected-plant',!!name&&panel.hidden);
  starters.hidden=!!name||!panel.hidden;
  if(!starters.hidden){
   const initial=choices(i,plantsOnly).filter(o=>o.plant?.src).slice(0,2);
   starters.replaceChildren(...initial.map(o=>tile(o,lang,()=>choose(o.name),'plant-option plant-start')));
   starters.hidden=!initial.length;
  }else starters.replaceChildren();
  selected.hidden=!name||!panel.hidden;
  pending.hidden=selected.hidden||assignedName(name);
  if(selected.hidden)return;
  offerSizes();
  const edit=button('plant-change',()=>{open('');input.focus({preventScroll:true});input.select();reveal()});
  edit.append(plantCaption(name,lang),make('span','change-word',t('change')));
  selected.append(plantThumb(name,lang),edit);
 }
 function offerSizes(){
  if(U.area(r)||U.isTurf(r.name))return;
  const rows=context.getRows(),n=context.getTask()?.rows?.length||0;
  const available=()=>rows[i]===r&&i>=n&&!r.diameter&&!r.height&&!r.pot;
  if(!available())return;
  const shown=new Set(),name=key(r.name);
  const measure=v=>key(v).replace(/٫/g,'.').replace(/\s*(?:إلى|الى|[-–])\s*/g,'–');
  const valid=v=>!v||v.length<=10&&/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(v);
  for(let j=0;j<i;j++){
   const o=rows[j];
   if(!o.pot||key(o.name)!==name||j>=n&&!/^\d{1,10}$/.test(o.qty))continue;
   const size={pot:o.pot,diameter:measure(o.diameter),height:measure(o.height)};
   const id=JSON.stringify(size);
   if(shown.has(id)||!valid(size.diameter)||!valid(size.height))continue;
   if(!shown.size){sizes.hidden=false;sizes.append(make('span','',msg('listed')))}
   if(shown.size===3)break;
   shown.add(id);
   const b=button('plant-size',()=>{
    if(!available()||context.getRows()!==rows||!el.isConnected)return;
    el.closest('article').querySelector('.pot-picker').useSize(size);
    context.go(i,'qty');
   });
   const badge=sizeIcon(o.pot);if(badge)b.append(badge);
   const text=[!badge&&displayPot(o.pot),o.diameter&&t('inches',o.diameter),o.height&&t('cm',o.height)].filter(Boolean).join(' · ');
   b.setAttribute('aria-label',displayPot(o.pot)+' '+text);
   b.append(make('bdi','',text));sizes.append(b);
  }
 }
 function resolved(){
  const q=searchKey(query);
  const exact=all.find(o=>searchKey(o.name)===q);
  if(exact)return exact.name;
  const hits=all.filter(o=>o.terms.includes(q)||o.terms.includes(q.replace(/^ال(?=[ء-ي]{3})/,'')));
  return hits.length===1?hits[0].name:'';
 }
 function close(commit=false){
  if(panel.hidden)return;
  if(commit&&!original&&query&&!choosing){
   // Leaving a search must never turn a partial name into a new product.
   const actual=resolved();
   if(actual&&assignedName(actual)&&actual!==r.name){
    choosing=true;input.value=actual;
    input.dispatchEvent(new Event('input',{bubbles:true}));choosing=false;
   }
  }
  if(opened===self)opened=null;
  input.value=r.name||'';
  panel.hidden=true;all=[];options=[];list.replaceChildren();active=-1;
  input.removeAttribute('aria-activedescendant');
  for(const control of [input,browse])control.setAttribute('aria-expanded','false');
  refresh();el.dispatchEvent(new CustomEvent('plant-step',{bubbles:true}));
 }
 function next(){
  if(U.area(r)){context.go(i,'qty');return}
  const control=el.closest('article')?.querySelector('.pot-change:not([hidden])')||el.closest('article')?.querySelector('.kind-button');
  if(control){control.focus({preventScroll:true});control.scrollIntoView({block:'nearest'})}
 }
 function choose(name){
  choosing=true;input.value=name;input.removeAttribute('aria-invalid');
  input.dispatchEvent(new Event('input',{bubbles:true}));choosing=false;
  if(panel.hidden)refresh();else close();el.dispatchEvent(new CustomEvent('plant-step',{bubbles:true}));next();
 }
 function render(){
  active=-1;input.removeAttribute('aria-activedescendant');
  group.hidden=!!query||all.length<14||group.options.length<3;
  let matches=all.filter(o=>(!group.value||o.plant?.group===group.value)&&matchesQuery(o.terms,query));
  const exact=query&&resolved();
  if(query){
   // Retain the worker's translated names and photo aliases alongside
   // close spellings. Only an explicit choice can select a fuzzy result.
   const ranked=suggestProducts(all,query);
   matches=[...new Set([...ranked,...matches])];
   matches.sort((a,b)=>Number(b.name===exact)-Number(a.name===exact));
  }
  hint.hidden=!query||!matches.length||!!exact;
  use.hidden=!query||!!exact&&assignedName(exact);
  use.replaceChildren();
  if(!use.hidden)use.append(make('span','',msg('use')),make('bdi','',exact?plantText(exact,lang):query),make('small','',msg('approval')));
  options=matches.map(({name,plant},j)=>{
   const b=tile({name,plant},lang,()=>choose(name),'plant-option');
   b.tabIndex=-1;b.id=id+'-opt-'+j;b.setAttribute('role','option');
   b.setAttribute('aria-selected',String(key(input.value)===key(name)));
   return b;
  });
  list.replaceChildren(...options);list.scrollTop=0;
  empty.hidden=!!options.length;list.hidden=!options.length;
 }
 function open(value){
  if(opened!==self)opened?.close(true);
  if(panel.hidden){
   opened=self;el.classList.remove('selected-plant');panel.hidden=false;starters.hidden=true;starters.replaceChildren();selected.hidden=pending.hidden=sizes.hidden=true;original=r.name;
   all=choices(i,plantsOnly);
   const used=groups.filter(k=>all.some(o=>o.plant?.group===k));
   group.replaceChildren();
   for(const k of ['all',...used]){
    const opt=make('option','',msg(k));opt.value=k==='all'?'':k;group.append(opt);
   }
   group.hidden=all.length<14||used.length<2;
   for(const control of [input,browse])control.setAttribute('aria-expanded','true');
  }
  query=value;group.value='';render();
 }
 function reveal(){
  const rect=el.getBoundingClientRect();
  if(rect.bottom>window.innerHeight&&rect.top>48)el.scrollIntoView({block:'start'});
 }
 input.addEventListener('focus',()=>{
  if(panel.hidden)open('');
  if(original&&!query)input.select();
  reveal();
 });
 input.addEventListener('click',()=>{if(panel.hidden)open('')});
 input.addEventListener('input',e=>{
  if(choosing)return;
  open(input.value.trim());
  // Only a confirmed selection or an explicit proposal updates the draft.
  e.stopImmediatePropagation();
 },true);
 el.addEventListener('keydown',e=>{
  if(e.isComposing)return;
  if(e.key==='Escape'&&!panel.hidden){
   e.preventDefault();if(e.target!==input)browse.focus({preventScroll:true});close();return;
  }
  if(e.target!==input&&e.target!==browse)return;
  if(e.key==='Enter'&&(e.target===input||active>=0)){
   e.preventDefault();
   if(active>=0)options[active].click();
   else if(!panel.hidden&&query){
    const exact=resolved();
    if(exact&&assignedName(exact))choose(exact);
    else if(!use.hidden)use.focus();
   }
   else if(input.value.trim()){close();next()}
   else if(panel.hidden)open('');
   return;
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();if(panel.hidden)open('');if(!options.length)return;
  const diff=e.key==='ArrowDown'?1:-1;
  if(active>=0)options[active].classList.remove('highlight');
  active=active<0?(diff>0?0:options.length-1):(active+diff+options.length)%options.length;
  options[active].classList.add('highlight');input.setAttribute('aria-activedescendant',options[active].id);
  options[active].scrollIntoView({block:'nearest'});
 });
 el.editPlant=()=>{open('');input.focus({preventScroll:true});input.select()};
 refresh();return el;
}
