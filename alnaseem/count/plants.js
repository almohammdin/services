import {lookupPlant,referenceNames} from './plant-data.js?v=3';
import {potIcon,bagIcon} from './smart.js?v=3.3';

const labels={
 photos:['الصور','Photos','تصاویر','ছবি','ፎቶዎች'],
 search:['ابحث عن الشتلة','Search for a plant','نام تلاش کریں یا لکھیں','নাম খুঁজুন বা লিখুন','ስም ይፈልጉ ወይም ይጻፉ'],
 empty:['لا توجد نتائج. يمكنك استخدام الاسم الذي كتبته.','No match. You can use the name you typed.','نام نہیں ملا۔ آپ لکھا ہوا نام استعمال کر سکتے ہیں۔','মিল নেই। আপনার লেখা নাম ব্যবহার করতে পারেন।','ምንም አልተገኘም። የጻፉትን ስም መጠቀም ይችላሉ።'],
 missing:['لا توجد صورة','No photo','تصویر نہیں ہے','ছবি নেই','ፎቶ የለም'],
 reference:['صورة تقريبية','Example photo','نمونہ تصویر','নমুনা ছবি','የምሳሌ ፎቶ'],
 notice:['صورة للتوضيح، قد تختلف عن شتلة المزرعة.','Example photo. The plant on the farm may look different.','یہ نمونہ تصویر ہے۔ فارم کا پودا مختلف ہو سکتا ہے۔','এটি নমুনা ছবি। খামারের চারা দেখতে ভিন্ন হতে পারে।','ይህ የምሳሌ ፎቶ ነው። የእርሻው ችግኝ ሊለይ ይችላል።'],
 zoom:['تكبير الصورة','Enlarge photo','تصویر بڑی کریں','ছবি বড় করুন','ፎቶውን ያሳድጉ'],
 credits:['مصدر الصورة','Photo credits','تصویر کا ماخذ','ছবির উৎস','የፎቶ ምንጭ'],
 use:['استخدام الاسم','Use name','یہ نام رکھیں','এই নাম ব্যবহার করুন','ስሙን ይጠቀሙ'],
 close:['إغلاق','Close','بند کریں','বন্ধ করুন','ዝጋ'],
 listed:['اختر مقاسًا لهذا البند','Use a size for this row','اس قطار کے لیے سائز چنیں','এই সারির জন্য মাপ বাছুন','ለዚህ ረድፍ መጠን ይምረጡ'],
 all:['كل الأصناف','All plants','تمام پودے','সব গাছ','ሁሉም ተክሎች'],
 tree:['أشجار','Trees','درخت','বড় গাছ','ዛፎች'],
 shrub:['شجيرات','Shrubs','جھاڑیاں','গুল্ম','ቁጥቋጦዎች'],
 flower:['زهور','Flowers','پھول','ফুল','አበቦች'],
 herb:['أعشاب','Herbs','جڑی بوٹیاں','ভেষজ গাছ','ዕፅዋት'],
 succulent:['صبّار وعصاريات','Cacti and succulents','کیکٹس اور رسیلے پودے','ক্যাকটাস ও রসালো গাছ','ቁልቋልና ሥጋማ ተክሎች'],
 grass:['نجيل وحشائش','Grasses','گھاس','ঘাস','ሣሮች'],
 climber:['متسلقات','Climbers','بیلیں','লতানো গাছ','ሐረጋማ ተክሎች']
};
const tr=(lang,k)=>labels[k][['ar','en','ur','bn','am'].indexOf(lang)]||labels[k][0];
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
 .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[০-৯]/g,c=>String(c.charCodeAt(0)-2534))
 .replace(/ـ/g,'').replace(/\s+/g,' ');
const searchKey=v=>key(v).replace(/[ً-ْٰ]/g,'').replace(/[أإآٱ]/g,'ا').replace(/[ىی]/g,'ي').replace(/ک/g,'ك').replace(/ة/g,'ه');

let context,opened,pressing=false;
const searchTerms=value=>searchKey(value).split(' ').map(t=>t.replace(/^ال(?=[ء-ي]{3})/,''));
function namesFor(name,plant){
 const aliases=[name,...(plant?.aliases||[])];
 if(aliases.includes('سدر بلدي'))aliases.push('سدر','السدر','sidr','sidra','سدر محلي');
 return aliases.map(searchKey).filter(Boolean);
}
const matchesQuery=(terms,q)=>searchTerms(q).every(t=>terms.some(term=>term.includes(t)));
export function plantMatches(name,q){return matchesQuery(namesFor(name,lookup(name)),q)}
const lookup=name=>name?lookupPlant(name,context.getTask()):null;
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
function choices(i){
 const task=context.getTask(),list=new Map(),presetCount=task?.rows?.length||0;
 function add(name,preset=false,times=0){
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
 // Extra rows are free entry even on a preset sheet. Keep those presets
 // first, then offer the public guide without exposing any other task.
 const assigned=new Set([...list.values()].map(v=>v.plant?.id).filter(Boolean));
 for(const name of referenceNames){
  const p=lookup(name);
  if(!assigned.has(p?.id))add(name);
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
 const img=make('img');img.alt='';img.loading='lazy';img.decoding='async';img.onerror=missing;
 img.src=plant.src;box.append(img);
 if(plant.color){
  const sample=make('i','plant-color color-'+plant.color);
  sample.setAttribute('aria-hidden','true');box.append(sample);
 }
 return box;
}
function preview(name,plant,lang){
 const dialog=make('dialog','plant-preview'),title=make('h2','',name);
 title.dir='auto';dialog.setAttribute('aria-label',name);
 const close=button('primary',()=>dialog.close());
 close.textContent=tr(lang,'close');close.autofocus=true;
 dialog.append(title,photo(plant,lang,'plant-full'));
 if(plant.id||plant.reference)dialog.append(make('p','',tr(lang,'notice')));
 if(plant.id){
  const link=make('a','plant-credits',tr(lang,'credits'));
  link.href='./credits.html#'+encodeURIComponent(plant.id);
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
 b.setAttribute('aria-label',tr(lang,'zoom')+' · '+name+(plant.reference?' · '+tr(lang,'reference'):''));
 b.append(photo(plant,lang,'plant-small',()=>b.replaceWith(photo(null,lang,'plant-no-thumb'))));
 b.append(icon('M15 15l6 6M13 10H7m3-3v6M18 10a8 8 0 1 1-16 0 8 8 0 0 1 16 0'));
 if(plant.reference)b.append(make('span','plant-ref',tr(lang,'reference')));
 return b;
}

function tile({name,plant},lang,fn,cls){
 const b=button(cls,fn);
 const title=make('bdi','',name),ref=make('span','plant-ref',tr(lang,'reference'));
 b.append(photo(plant,lang,'plant-tile',()=>ref.hidden=true),title);
 if(plant?.reference)b.append(ref);
 return b;
}
export function guideResults(query,lang,pick){
 const box=make('div','plant-options plant-found');
 if(!query)return box;
 const matches=choices(-1).filter(o=>o.plant?.src&&matchesQuery(o.terms,query));
 for(const o of matches)box.append(tile(o,lang,()=>pick(o.name),'plant-option'));
 return box;
}
export function plantPicker({r,i,lang,t,field,displayPot=v=>v}){
 const msg=k=>tr(lang,k),id='plant-'+i;
 const el=make('div','plant-picker'),label=field(r,i,'name',42),input=label.querySelector('input');
 const row=make('div','plant-search'),panel=make('div','plant-panel');
 const list=make('div','plant-options'),empty=make('div','plant-empty',msg('empty'));
 const group=make('select','plant-group'),selected=make('div','plant-selected'),sizes=make('div','plant-sizes');
 let all=[],options=[],active=-1,choosing=false,query='',original='';
 const starters=make('div','plant-options plant-starters');
 const use=button('plant-use',()=>choose(input.value.trim()));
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
 panel.hidden=true;panel.append(group,use,list,empty);el.append(label,row,panel,starters,selected,sizes);

 function refresh(){
  selected.replaceChildren();sizes.replaceChildren();sizes.hidden=true;
  const name=input.value.trim();
  starters.hidden=!!name||!panel.hidden;
  if(!starters.hidden){
   const initial=choices(i).filter(o=>o.plant?.src).slice(0,2);
   starters.replaceChildren(...initial.map(o=>tile(o,lang,()=>choose(o.name),'plant-option plant-start')));
   starters.hidden=!initial.length;
  }else starters.replaceChildren();
  selected.hidden=!name||!panel.hidden;
  if(selected.hidden)return;
  offerSizes();
  const thumb=plantThumb(name,lang);selected.append(thumb);
  if(thumb.tagName!=='BUTTON')return;
  const title=make('b','',name);title.dir='auto';selected.append(title);
 }
 function offerSizes(){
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
   shown.add(id);
   const b=button('plant-size',()=>{
    if(!available()||context.getRows()!==rows||!el.isConnected)return;
    el.closest('article').querySelector('.pot-picker').useSize(size);
    context.go(i,'qty');
   });
   if(/^مركن /.test(o.pot))b.innerHTML=potIcon;
   if(/^كيس /.test(o.pot))b.innerHTML=bagIcon;
   const text=[displayPot(o.pot),o.diameter&&t('inches',o.diameter),o.height&&t('cm',o.height)].filter(Boolean).join(' · ');
   b.append(make('bdi','',text));sizes.append(b);
  }
 }
 function resolved(){
  const q=searchKey(query);
  const exact=all.find(o=>searchKey(o.name)===q);
  if(exact)return exact.name;
  const hits=all.filter(o=>o.terms.includes(q));
  return hits.length===1?hits[0].name:'';
 }
 function close(commit=false){
  if(panel.hidden)return;
  if(commit&&!original&&query&&!choosing){
   // Preserve an unlisted typed name. Never infer a variety from a substring.
   const actual=resolved()||query;
   if(actual!==r.name){
    choosing=true;input.value=actual;
    input.dispatchEvent(new Event('input',{bubbles:true}));choosing=false;
   }
  }
  if(opened===self)opened=null;
  input.value=r.name||'';
  panel.hidden=true;all=[];options=[];list.replaceChildren();active=-1;
  input.removeAttribute('aria-activedescendant');
  for(const control of [input,browse])control.setAttribute('aria-expanded','false');
  refresh();
 }
 function next(){
  const control=sizes.querySelector('button')||el.closest('article')?.querySelector('.kind-button');
  if(control){control.focus({preventScroll:true});control.scrollIntoView({block:'nearest'})}
 }
 function choose(name){
  choosing=true;input.value=name;input.removeAttribute('aria-invalid');
  input.dispatchEvent(new Event('input',{bubbles:true}));choosing=false;
  if(panel.hidden)refresh();else close();next();
 }
 function render(){
  active=-1;input.removeAttribute('aria-activedescendant');
  group.hidden=!!query||all.length<14||group.options.length<3;
  use.hidden=!original||!query||query===original;
  use.replaceChildren(document.createTextNode(msg('use')+' '),make('bdi','',query));

  const matches=all.filter(o=>(!group.value||o.plant?.group===group.value)&&matchesQuery(o.terms,query));
  if(query){
   const q=searchKey(query);
   matches.sort((a,b)=>Number(b.terms.includes(q))-Number(a.terms.includes(q)));
  }
  if(matches.length)use.hidden=true;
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
   opened=self;panel.hidden=false;starters.hidden=true;starters.replaceChildren();selected.hidden=true;sizes.hidden=true;original=r.name;
   all=choices(i);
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
  // A search is not a new row name. Unlisted names remain free entry.
  if(original||options.length&&query)e.stopImmediatePropagation();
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
   else if(!panel.hidden&&query)choose(resolved()||query);
   else if(input.value.trim()&&original&&input.value!==original)choose(input.value.trim());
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
 refresh();return el;
}
