// Applies to new, manually typed records. Search queries, reading aids,
// issued catalog labels and already encrypted history are never rewritten.
const decimal=/\p{Decimal_Number}/u;
export function toASCII(value){
 return String(value??'').replace(/\p{Decimal_Number}/gu,ch=>{
  if(ch>='0'&&ch<='9')return ch;
  // Decimal digits come in consecutive sets of 10 in Unicode, sometimes adjacent.
  const n=ch.codePointAt(0);
  let start=n;
  while(decimal.test(String.fromCodePoint(start-1)))--start;
  return String((n-start)%10);
 });
}
const allowed=/^[\u0020-\u007e\t\n\r\u00a0\u060c\u061b\u061f\u0621-\u063a\u0640-\u0655\u066a-\u066c\u0670\u0671\u200e\u200f\u061c\u2066-\u2069«»°²³×÷–—’‘“”′″…•·﷼]*$/u;
export const allowedEntry=value=>allowed.test(toASCII(value).normalize('NFC'));
const feedback={
 ar:'اكتب بالعربية أو الإنجليزية. يمكنك البحث بلغتك واختيار الصنف من النتائج.',
 en:'Use Arabic or English for entries. You can search in your language and select a result.',
 ur:'عربی یا انگریزی میں لکھیں۔ اپنی زبان میں تلاش کر کے فہرست سے منتخب کر سکتے ہیں۔',
 bn:'আরবি বা ইংরেজিতে লিখুন। নিজের ভাষায় খুঁজে তালিকা থেকে পণ্য বেছে নিতে পারেন।',
 am:'በአረብኛ ወይም በእንግሊዝኛ ይጻፉ። በቋንቋዎ ፈልገው ከዝርዝሩ መምረጥ ይችላሉ።',
 hi:'अरबी या अंग्रेज़ी में लिखें। अपनी भाषा में खोजकर सूची से चुन सकते हैं।',
 ml:'അറബിയിലോ ഇംഗ്ലീഷിലോ എഴുതുക. സ്വന്തം ഭാഷയിൽ തിരഞ്ഞ് പട്ടികയിൽ നിന്ന് തിരഞ്ഞെടുക്കാം.'
};
export const entryMessage=lang=>feedback[typeof lang==='number'?['ar','en','ur','bn','am','hi','ml'][lang]:lang]||feedback.ar;

// Keep the shared multilingual catalog read-only. Filter only the "use this
// new label" action in a worker form, never a search term or a catalog result.
// Both pickers replace their options whenever the worker changes a query.
export function guardPicker(picker,options){
 const root=picker(options),newName=root.querySelector('.plant-use');
 const input=root.querySelector('input[role=combobox]')||root.querySelector('input');
 const list=root.querySelector(newName?'.plant-panel .plant-options':'.pot-options');
 const empty=root.querySelector(newName?'.plant-empty':'.pot-empty');
 const none=empty.textContent;
 function refresh(){
  const blocked=!allowedEntry(input.value);
  if(newName){
   if(blocked)newName.hidden=true;
  }else{
   for(const choice of list.querySelectorAll('[data-manual]')){
    if(!allowedEntry(choice.dataset.pot))choice.hidden=choice.disabled=true;
   }
  }
  const valid=list.querySelector('button:not([hidden])');
  if(!valid&&blocked){
   empty.textContent=entryMessage(options.lang);empty.hidden=false;
  }else empty.textContent=none;
 }
 const changes=new MutationObserver(refresh);
 changes.observe(list,{childList:true});
 if(newName)changes.observe(newName,{childList:true});
 refresh();
 return root;
}
