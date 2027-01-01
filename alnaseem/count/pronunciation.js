// Pronounce the nursery's Arabic label, not the botanical meaning. Keep this
// offline so names from a private assignment never leave the worker's device.
// Short vowels are usually absent in Arabic. Supply them for known words,
// including the spellings used on nursery tags and the public photo guide.
const words=new Map();
const key=s=>s.replace(/[\u064b-\u065f\u0670ـ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/ى/g,'ي').replace(/ة/g,'ه');
const entries=`
سدر sidr
بلدي baladi
بلدية baladiya
هندي hindi
هندية hindiya
باكستاني baakistaani
تفاحي tuffaahi
تفاح tuffaah
صيني siini
محلي mahalli
نبق nabaq
إنجيلة injiila
انجليلة injliila
نجيلة najiila
ثيل thiil
آس aas
أثل athl
أراك araak
أغاف aghaaf
اجاف ajaaf
امريكي amriiki
أمريكية amriikiya
اكاسيا akaasiya
جلوكا gluuka
سالجنا saalijna
سلقنا salqana
اكاليفا akaaliifa
اكاليفيا akaaliifya
ألترنانثيرا altarnanthiira
النتيرا alantiira
ألستونيا alstooniya
استونيا astooniya
الوفيرا alooviira
اوليفيرا ooliiviira
إكسورا iksoora
اكزورا ikzoora
تايلندي taaylandi
تايلندية taaylandiya
نعناع naanaa
إكليل ikliil
الجبل aljabal
اترابلكس atraabliks
القطف alqataf
الملحي almilhi
اللوز allawz
المدغشقري almadaghashqari
باركن baarkin
سونيا soonya
باركنسونيا baarkinsonya
باوباب baawbaab
تبلدي tabaldi
بلومباغو bluumbaghu
بلمبابو balambaabu
بلوميريا bluumiirya
بوستاشيا buustaashya
بورتاشيا buurtaashya
بونسيانا buunsiyaana
بلتفورم biltifoorm
تابوبيا taabuubya
تبوبيا tabuubya
حمراء hamraa
أحمر ahmar
خضراء khadraa
أخضر akhdar
صفراء safraa
أصفر asfar
أبيض abyad
بيضاء baydaa
وردية wardiya
وردي wardi
روز rooz
برتقالية burtuqaaliya
برتقالي burtuqaali
قزمي qazami
قزمية qazamiya
مبرقش mubarqash
مبرقشة mubarqasha
أرجواني urjuwaani
بنفسجي banafsaji
أزرق azraq
زرقاء zarqaa
ترمناليا tarmanaalya
تمر tamr
حناء حنا hinna
تيكوما tiikooma
تيكوماريا tiikoomaarya
تين tiin
جاتروفا jaatroofa
جاتروفيا jaatroofya
جلد jild
النمر annamir
جميز jummayz
جميزة jummayza
جهنمية جهينمية جهنميا jahannamiya
جلابرا jalaabra
جلبرا jalabra
حبق habaq
حشيشة hashiisha
الليمون allaymuun
حلفا halfaa
فرنسي faransi
فرنسية faransiya
خبازى khubbaaza
خبيز khubbayz
ساحلي saahili
ساحلية saahiliya
خزامى khuzaama
لافندر laafandar
دفلى دفلة difla
دودونيا ددونيا doodoonya
دورانتا دورنتا dooraanta
رجلة rijla
الزهور azzuhuur
رمان rummaan
رويليا ruwayliya
مكسيكية maksiikiya
روزماريا roozmaarya
ريحان rayhaan
زعتر zaatar
زنزلخت zanzalakht
زيتون zaytuun
ست sitt
الحسن alhasan
متسلق mutasalliq
متسلقة mutasalliqa
سلك silk
تلفون tilifoon
سلم salam
سمر samur
سيزالبينيا siizaalbiinya
سسلبينا sisilbiina
سيسوفيوم siisoofiyum
سيزيفيوم siiziifiyum
شاي shaay
زينة ziina
شوكة shawka
المسيح almasiih
شيح shiih
صبار sabbaar
طربوش tarbuush
الملك almalik
طلح talh
ملحي milhi
نجدي najdi
عطرة itra
عشبة ushba
تركي turki
غاردينيا ghaardiinya
جاردونيا jaardoonya
غاف ghaaf
فتنة fitna
فرشاة فرشة fursha
زجاج zujaaj
فل full
فلفل filfil
جاكرندا جاكراندا jakaaraanda
بونجاميا buunjaamya
بامبو baambuu
بنجامينا binjaamiina
واشنطونيا واشنطنيا waashintoonya
كافور kaafuur
كونوكاربس koonookaarbus
مشط misht
العسلي alasali
عسلي asali
جبلي jabali
اسود aswad
بنغالي banghaali
بستاني bustaani
باكستان pakistan
مصري misri
افريقي afriiqi
افريقيه afriiqiya
سعودي sauudi
سعودية sauudiya
شامي shaami
شام shaam
جيزاني jiizaani
مغربي maghribi
فيتكس fiitiks
وايتكس waaytiks
فيكس fiikus
ألتيسيما altiisiima
قرض qarad
كاريسا kaariisa
كريسيا kriisya
كازورينا kaazuuriina
كزبرة kuzbara
كف kaff
مريم maryam
كنا kanna
كورديا koordya
لانتانا laantaana
لبخ labakh
لسان lisaan
العصفور alusfuur
لوز lawz
بجلي bajali
ليمون laymuun
ليوكوفيلوم lyuukoofiilum
ليكوفيليوم liikoofiilyum
مانجو maanju
مسك misk
المدينة almadiina
الليل allayl
النهار annahaar
ملكة malika
ملينغتونيا miliingtooniya
ملجنتونيا maljantoonya
مورينجا muuriinja
عربي arabi
عربية arabiya
ميرمية miiramiya
مرامية maraamiya
نجيل najiil
بحري bahri
نخيل nakhiil
نخلة nakhla
نخل nakhl
نيم niim
هجليج hijliij
هيبسكس هبسكس hiibiskus
ونكا winka
بفتة bifta
ويدليا وديليا wiidilya
ياسمين yaasmiin
أسترالي ustraali
عراقي iraaqi
مرايا maraaya
يوفربيا yuufirbya
موز mawz
برتقال burtuqaal
يوسفي yuusufi
جوافة jawaafa
عنب inab
خوخ khawkh
مشمش mishmish
توت tuut
ورد ward
جوري juuri
طائفي taaifi
فاكهة faakiha
بطيخ battiikh
شتلة shatla
شجرة shajara
شجر shajar
صغير saghiir
وسط wasat
كبير kabiir
عملاق imlaaq
مطعم mutaam
مستورد mustawrad
مركن mirkan
كيس kiis
لتر litr
سم sim
متر mitr
مزدوج muzdawaj
`;
for(const line of entries.trim().split('\n')){
 const parts=line.trim().split(/\s+/),sound=parts.pop();
 for(const word of parts)words.set(key(word),sound);
}
const arabic={ا:'aa',ب:'b',ت:'t',ث:'th',ج:'j',ح:'h',خ:'kh',د:'d',ذ:'dh',ر:'r',ز:'z',س:'s',ش:'sh',ص:'s',ض:'d',ط:'t',ظ:'z',ع:'a',غ:'gh',ف:'f',ق:'q',ك:'k',ل:'l',م:'m',ن:'n',ه:'h',و:'w',ي:'y',ء:'',ؤ:'u',ئ:'i',پ:'p',ڤ:'v',گ:'g',چ:'ch'};
const vowel=/[aiueo]/;
function soundOf(src){
 const word=key(src);
 if(words.has(word))return words.get(word);
 if(word.startsWith('ال')&&word.length>3)return 'al'+soundOf(word.slice(2));
 // For new local names, preserve vowel marks when supplied, otherwise
 // approximate missing vowels. Never turn an estimate into a product ID.
 const marks={'َ':'a','ِ':'i','ُ':'u','ْ':'','ّ':''};
 const chars=Array.from(src.replace(/ـ/g,''));
 let text='';
 for(let i=0;i<chars.length;i++){
  const c=chars[i],n=chars[i+1],ch=key(c);
  if(Object.hasOwn(marks,c)){
   if(c==='ّ')text+=arabic[key(chars[i-1])]||'';
   else if(!(c==='َ'&&n==='ا'||c==='ُ'&&n==='و'||c==='ِ'&&n==='ي'))text+=marks[c];
   continue;
  }
  if(c==='ة'||c==='ى'){text+='a';continue}
  if(ch==='ا'&&!i){if(!Object.hasOwn(marks,n))text+=c==='إ'?'i':'a';continue}
  if(i&&(ch==='و'||ch==='ي')&&!vowel.test(text.slice(-1))&&n!=='ا'&&!Object.hasOwn(marks,n)){
   text+=ch==='ي'?'ii':'uu';continue;
  }
  const unit=arabic[ch]??'';
  if(i&&n&&unit&&!vowel.test(unit)&&!vowel.test(text.slice(-1))&&chars[i-1]!=='ْ'&&!/[اويىةَُِْ]/.test(n))text+='a';
  text+=unit;
 }
 return text;
}
// One sound sequence, rendered in the script selected by the worker.
const letters='b t th j h kh d dh r z s sh gh f q k l m n w y p v g ch'.split(' ');
const vowels='a aa i ii u uu e ee o oo'.split(' ');
function script(consonants,initial,marks,stop){
 return {cons:new Map(letters.map((c,i)=>[c,consonants.split(' ')[i]])),
  start:new Map(vowels.map((c,i)=>[c,Array.from(initial)[i]])),
  signs:new Map(vowels.map((c,i)=>[c,i?Array.from(marks)[i-1]:''])),stop};
}
const scripts={
 hi:script('ब त थ ज ह ख़ द ध र ज़ स श ग़ फ़ क़ क ल म न व य प व ग च','अआइईउऊएएओओ','ािीुूेेोो','्'),
 bn:script('ব ত থ জ হ খ দ ধ র জ স শ গ ফ ক ক ল ম ন ওয় ইয় প ভ গ চ','অআইঈউঊএএওও','ািীুূেেোো','্'),
 ml:script('ബ ത ഥ ജ ഹ ഖ ദ ധ ര സ സ ശ ഗ ഫ ക ക ല മ ന വ യ പ വ ഗ ച','അആഇഈഉഊഎഏഒഓ','ാിീുൂെേൊോ','്')
};
const chillu={r:'ർ',l:'ൽ',n:'ൻ'};
// Frequent field labels with conventional spellings and vowel clusters.
const exceptions={
 sidr:['सिद्र','সিদ্র','സിദ്ർ'],baladi:['बलदी','বালাদি','ബലദി'],
 hindi:['हिन्दी','হিন্দি','ഹിന്ദി'],niim:['नीम','নিম','നീം'],
 yaasmiin:['यास्मीन','ইয়াসমিন','യാസ്മീൻ'],injiila:['इंजीला','ইনজিলা','ഇൻജീല'],
 jahannamiya:['जहन्नमिया','জাহান্নামিয়া','ജഹന്നമിയ'],naanaa:['नाना','নানা','നാനാ'],
 rayhaan:['रैहान','রাইহান','റൈഹാൻ'],laymuun:['लैमून','লাইমুন','ലൈമൂൻ'],
 ward:['वर्द','ওয়ার্দ','വർദ്'],full:['फ़ुल्ल','ফুল্ল','ഫുൽ'],
 zaytuun:['ज़ैतून','জাইতুন','സൈത്തൂൻ'],allayl:['अललैल','আললাইল','അല്ലൈൽ'],
 fiikus:['फ़ीकुस','ফিকুস','ഫീകുസ്'],ahmar:['अहमर','আহমার','അഹ്മർ'],
 abyad:['अब्यद','আবইয়াদ','അബ്യദ്'],akhdar:['अख़दर','আখদার','അഖ്ദർ'],
 asfar:['असफ़र','আসফার','അസ്ഫർ'],samur:['समुर','সামুর','സമുർ'],
 salam:['सलम','সালাম','സലമ്'],baakistaani:['बाकिस्तानी','বাকিস্তানি','ബാകിസ്താനി']
};
function indic(tokens,lang){
 const {cons,start,signs,stop}=scripts[lang];
 let result='';
 for(let i=0;i<tokens.length;i++){
  const t=tokens[i],next=tokens[i+1];
  if(start.has(t)){result+=start.get(t);continue}
  if(lang==='ml'&&!next&&chillu[t]){result+=chillu[t];continue}
  result+=cons.get(t)||t;
  if(signs.has(next)){
   const final=i+2===tokens.length;
   const sign=final&&next==='a'&&lang!=='ml'?'aa':final&&next==='i'&&lang==='hi'?'ii':next;
   result+=signs.get(sign);i++;
  }
  else if(next||lang==='ml')result+=stop;
 }
 return result;
}
const bases='በ ተ ተ ጀ ሀ ኸ ደ ደ ረ ዘ ሰ ሸ ገ ፈ ቀ ከ ለ መ ነ ወ የ ፐ ቨ ገ ቸ'.split(' ');
const orders={a:0,aa:3,i:2,ii:2,u:1,uu:1,e:4,ee:4,o:6,oo:6};
function ethiopic(tokens){
 let result='';
 for(let i=0;i<tokens.length;i++){
  const c=tokens[i],initial=c in orders;
  const base=initial?'አ':bases[letters.indexOf(c)];
  if(!base){result+=c;continue}
  const v=initial?c:tokens[i+1];
  if(!initial && v in orders)i++;
  const order=v==='a'&&base==='ሀ'?3:orders[v]??5;
  result+=String.fromCodePoint(base.codePointAt(0)+order);
 }
 return result;
}
// Urdu already shares most letters. Use the Urdu forms and mark short vowels
// where an unmarked label would be particularly ambiguous.
const urdu=new Map(Object.entries({
 سدر:'سِدْر',بلدي:'بَلَدی',سلم:'سَلَم',سمر:'سَمُر',نيم:'نِیم',فل:'فُل',ورد:'وَرد',
 جهنميه:'جَہَنَّمِیَہ',طلح:'طَلْح',لبخ:'لَبَخ',انجيله:'اِنجِیلَہ',ريحان:'رَیحان',
 ياسمين:'یاسْمِین',نعناع:'نَعْنَاع',حبق:'حَبَق',رمان:'رُمّان',تين:'تِین',مسك:'مِسک',
 غاف:'غاف',كف:'کَف',زيتون:'زَیْتُون',ليمون:'لَیمُون',نخيل:'نَخِیل',نخل:'نَخْل',
 هندي:'ہِندی',باكستاني:'پاکستانی',صيني:'صِینی',تفاحي:'تُفَّاحِی',قرض:'قَرَض',
 نجدي:'نَجدی',اثل:'اَثل',جميز:'جُمَّیز',دفلي:'دِفلا',دفله:'دِفلَہ',حناء:'حِنّا'
}));
function renderWord(word,lang){
 if(lang==='ur')return urdu.get(key(word))||word.replace(/[أإٱ]/g,'ا').replace(/ك/g,'ک').replace(/[يهةى]/g,c=>({ي:'ی',ه:'ہ',ة:'ہ',ى:'ی'})[c]);
 const sound=soundOf(word);
 if(!sound)return word;
 if(lang==='en'){
  const latin=sound.replaceAll('ii','ee').replaceAll('uu','oo').replaceAll('aa','a');
  return latin[0].toUpperCase()+latin.slice(1);
 }
 if(lang!=='am'&&Object.hasOwn(exceptions,sound))return exceptions[sound][['hi','bn','ml'].indexOf(lang)];
 const tokens=sound.match(/aa|ii|uu|oo|ee|kh|sh|gh|th|dh|ch|./g);
 return lang==='am'?ethiopic(tokens):indic(tokens,lang);
}
const codes=['en','ur','bn','am','hi','ml'];
const cache=new Map();
export function pronunciation(name,lang){
 if(!name||!codes.includes(lang))return '';
 const value=String(name);
 if(!/[ء-غف-ي]/.test(value))return '';
 if(!cache.has(value)){
  if(cache.size>=4096)cache.clear();
  cache.set(value,new Map());
 }
 const row=cache.get(value);
 if(!row.has(lang))row.set(lang,value.replace(/[ء-غـ-ي\u064b-\u065f\u0670ٱ]+/g,word=>renderWord(word,lang)));
 return row.get(lang);
}
export function spokenForms(name){
 return codes.map(code=>pronunciation(name,code)).filter(Boolean);
}
