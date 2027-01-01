// Only the language code is shared between the two guest forms on this device.
export const languages=['ar','en','ur','bn','am','hi','ml'];
const storageKey='alnaseem-field-language';
export function preferredLanguage(){
 try{
  const code=localStorage.getItem(storageKey) || localStorage.getItem('movement-language');
  if(languages.includes(code))return code;
 }catch{}
 return 'ar';
}
export function languagePicker(select,change){
 // Six visible alternatives. The active language's slot offers Arabic.
 const buttons=Array.from(select.options).slice(1).map(option=>{
  const button=document.createElement('button');
  button.type='button';
  const flag=document.createElement('span'),label=document.createElement('span');
  flag.className='language-flag';flag.setAttribute('aria-hidden','true');
  button.append(flag,label);
  button.addEventListener('click',()=>selectCode(button.dataset.lang));
  select.parentElement.append(button);
  return {button,flag,label,option};
 });
 function selectCode(value){
  const code=languages.includes(value)?value:'ar';
  try{localStorage.setItem(storageKey,code)}catch{}
  change(code);
 }
 select.onchange=()=>selectCode(select.value);
 const dir=code=>code==='ar'||code==='ur'?'rtl':'ltr';
 return function render(code){
  document.documentElement.lang=code;
  document.documentElement.dir=dir(code);
  select.value=code;
  for(const {button,flag,label,option} of buttons){
   const choice=option.value===code?select.options[0]:option;
   button.lang=button.dataset.lang=choice.value;
   button.dir=dir(choice.value);
   flag.textContent=choice.dataset.flag;
   label.textContent=choice.textContent;
  }
 };
}
