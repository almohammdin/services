import * as U from './units.js?v=3.7.0';
export const potIcon=`<svg aria-hidden="true" focusable="false" width="52" height="47" viewBox="0 0 60 54" xmlns="http://www.w3.org/2000/svg">
<path fill="#d7703d" stroke="#74331f" stroke-width="2" d="M11 23h38l-6 25q-13 5-26 0z"/>
<path fill="#a74826" d="M13 26h34l-5 21-7 2 4-18q-12 1-25-1z"/>
<path fill="#ffac6e" d="m17 32 4 1 2 12-3-1z"/>
<path fill="#ed8951" stroke="#74331f" stroke-width="2" d="M7 18h46v8q-23 6-46 0z"/>
<ellipse cx="30" cy="18" rx="23" ry="4.5" fill="#633e2a" stroke="#74331f" stroke-width="2"/>
<ellipse cx="30" cy="18" rx="21" ry="3.2" fill="none" stroke="#ffc58c" stroke-width="1.6"/>
<path d="M30 19v-6l5-5m-5 7-6-5" stroke="#155935" stroke-width="2.6" fill="none"/>
<path fill="#389548" stroke="#155935" stroke-width="1.4" d="M29 13Q19 15 16 5q11-1 13 8Zm2-3Q33 1 44 2q-3 10-13 8Z"/>
</svg>`;
export const bagIcon=`<svg aria-hidden="true" focusable="false" width="52" height="47" viewBox="0 0 60 54" xmlns="http://www.w3.org/2000/svg">
<path d="M9 21V12C9 3 20 3 20 12v10m20 0V12c0-9 11-9 11 0v9" fill="none" stroke="#182527" stroke-width="4.5"/>
<path fill="#374446" stroke="#152224" stroke-width="2" stroke-linejoin="round" d="M5 18q24-7 50 0l-2 13 2 15q-6 5-25 5T5 46l2-15z"/>
<path fill="#1c272b" d="m43 22 11-3-2 12 2 14-10 4 4-15Zm-37-3 8 3-3 9 3 17-8-3 2-14Z"/>
<path fill="#76503a" stroke="#182527" stroke-width="1.7" d="M6 18q24-8 48 0-25 8-48 0Z"/>
<path stroke="#889499" fill="none" stroke-width="1.6" d="M7 21q23 8 46 0M15 26l-2 9 3 12m28-21 2 9-2 12M9 44q20 7 42 0"/>
<path fill="#556266" d="m17 27 11 4-10 2Zm25 4-1 11-10 2Zm-25 5 8 7-7-1Z"/>
<path d="M30 19V9" stroke="#225e36" stroke-width="2.5"/>
<path fill="#389548" stroke="#155935" stroke-width="1.3" d="M30 13Q23 13 22 6q8 0 8 7Zm0-3q0-8 9-8-1 8-9 8Z"/>
</svg>`;

// The link contains only a scoped list. Collect suggestions solely from that
// list and this device's current rows, without reading sales or stock levels.
const dict={
 production:['كيس إنتاج','Grow bag','نرسری بیگ','নার্সারি ব্যাগ','የችግኝ ከረጢት','ग्रो बैग','ഗ്രോ ബാഗ്'],
 pot:['مركن','Pot','گملا','টব','ማሰሮ','गमला','ചട്ടി'],
 bag:['كيس','Bag','تھیلا','ব্যাগ','ከረጢት','बैग','ബാഗ്'],
 pick:['ابحث أو اختر المقاس','Search or choose a size','تلاش یا سائز منتخب کریں','খুঁজুন বা মাপ বাছুন','ይፈልጉ ወይም መጠን ይምረጡ','साइज़ खोजें या चुनें','വലുപ്പം തിരയുക അല്ലെങ്കിൽ തിരഞ്ഞെടുക്കുക'],
 list:['المقاسات','Sizes','سائز','মাপ','መጠኖች','साइज़','വലുപ്പങ്ങൾ'],
 same:['لهذا الصنف','For this plant','اس پودے کے لیے','এই গাছের জন্য','ለዚህ ችግኝ','इस पौधे के लिए','ഈ ചെടിക്ക്'],
 common:['الأكثر شيوعا','Most used','زیادہ استعمال','বেশি ব্যবহৃত','ብዙ ጊዜ የተጠቀሙት','अधिक इस्तेमाल','പതിവായി ഉപയോഗിക്കുന്നത്'],
 base:['مقاسات شائعة','Common sizes','عام سائز','প্রচলিত মাপ','የተለመዱ መጠኖች','आम साइज़','സാധാരണ വലുപ്പങ്ങൾ'],
 other:['مقاس آخر','Other size','دوسرا سائز','অন্য মাপ','ሌላ መጠን','अन्य साइज़','മറ്റൊരു വലുപ്പം'],
 add:['استخدام','Use','استعمال کریں','নিন','ይጠቀሙ','चुनें','ഉപയോഗിക്കുക'],
 empty:['لا يوجد مقاس مطابق','No matching size','کوئی سائز نہیں ملا','মাপ মেলেনি','ተዛማጅ መጠን የለም','कोई साइज़ नहीं मिला','ചേരുന്ന വലുപ്പം കണ്ടെത്തിയില്ല'],
 enter:['اكتب المقاس','Enter size','سائز لکھیں','মাপ লিখুন','መጠን ያስገቡ','साइज़ लिखें','വലുപ്പം നൽകുക'],
 typeHere:['اكتب هنا','Type here','یہاں لکھیں','লিখুন','ይጻፉ','यहाँ लिखें','ഇവിടെ എഴുതുക'],
 otherDiameter:['قطر آخر','Other diameter','دوسرا قطر','অন্য ব্যাস','ሌላ ዲያሜትር','अन्य व्यास','മറ്റൊരു വ്യാസം'],
 previous:['آخر عدّ في البند','Last count in row','پچھلی گنتی، قطار','আগের গণনা, সারি','ያለፈው ቆጠራ በረድፍ','पिछली गिनती, पंक्ति','മുമ്പ് എണ്ണിയ വരി'],
 quantity:['العدد','Quantity','تعداد','সংখ্যা','ብዛት','संख्या','എണ്ണം'],
 another:['أضف العدد الجديد هنا.','Enter the new count here.','یہاں نئی گنتی لکھیں۔','নতুন সংখ্যা এখানে লিখুন।','አዲሱን ብዛት እዚህ ያስገቡ።','नई संख्या यहाँ लिखें।','പുതിയ എണ്ണം ഇവിടെ നൽകുക.']
};
const digits=s=>String(s??'').replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[০-৯०-९൦-൯]/g,c=>String((c.charCodeAt(0)&15)-6)).replace(/٫/g,'.');
const text=s=>digits(s).normalize('NFC').toLowerCase().trim().replace(/\s+/g,' ');
const norm=s=>text(s).replace(/[أإآ]/g,'ا').replace(/[ً-ْـ]/g,'');
const pot=s=>/^\d+$/.test(text(s))?'مركن '+text(s):text(s);
const dim=s=>text(s).replace(/\s*(?:إلى|الى|[-–])\s*/g,'–').split('–').map(n=>/^\d+(?:\.\d+)?$/.test(n)?String(Number(n)):n).join('–');
const key=r=>JSON.stringify([text(r.name),pot(r.pot),dim(r.diameter),dim(r.height)]);
const node=(tag,cls,label)=>{
 const el=document.createElement(tag);if(cls)el.className=cls;if(label!=null)el.textContent=label;return el;
};
const btn=(title,handler,cls)=>{
 const b=node('button',cls,title);b.type='button';b.addEventListener('click',handler);return b;
};
const tr=(lang,k)=>dict[k][['ar','en','ur','bn','am','hi','ml'].indexOf(lang)]||dict[k][0];
const pots=[9,12,14,16,20,28,35,40,50].map(n=>'مركن '+n);
const bags=[100,150,200,300,400,500,800,1000].map(n=>'كيس '+n+' لتر');
const codeFor=kind=>kind==='production'?'P':kind==='pot'?'M':'K';
const kindOf=v=>U.productionCode(v)?'production':/^مركن\s/.test(v)?'pot':/^كيس\s/.test(v)?'bag':'';
const plainSize=v=>text(v).match(/\d+(?:\.\d+)?/)?.[0]||'';
// Draw the container and keep the number as real text at the center.
export function sizeIcon(value){
 const v=canonical(value),kind=kindOf(v),n=plainSize(v);
 if(kind==='production'){
  const img=node('img','size-icon count-art '+v);
  img.alt='';img.src=U.bagsURL;return img;
 }
 if(!kind||!n||!/^مركن \d+(?:\.\d+)?$|^كيس \d+(?:\.\d+)?(?: لتر)?$/.test(v))return null;
 const box=node('span','size-icon '+kind+'-art');
 box.setAttribute('aria-hidden','true');
 const art=kind==='pot'?
  '<path d="M5 12h50l-5 30q-1 5-7 5H17q-6 0-7-5Z" fill="#f5ad78" stroke="#873c1d" stroke-width="2"/><path d="M9 16h42l-.6 4H10Z" fill="#d27e4e"/><rect x="2" y="5" width="56" height="11" rx="4" fill="#cf6135" stroke="#873c1d" stroke-width="2"/><path d="M7 9h46" stroke="#f9b282" stroke-width="2.5"/><path d="M14 39l-3-18" stroke="#ffcb9c" stroke-width="3" stroke-linecap="round"/>':
  '<path d="M13 15V8c0-9 9-8 9 0v6m16 0V8c0-8 9-9 9 0v7" fill="none" stroke="#233842" stroke-linecap="round" stroke-width="3.5"/><path d="M5 12Q29 16 55 12l-2 20 2 11q-3 6-25 5Q7 49 5 43l2-11Z" fill="#273f4d" stroke="#142c35" stroke-width="2"/><path d="M9 17q22 3 42 0M11 22l1 13-1 6m38-19-1 13 1 6" stroke="#718894" stroke-width="2" fill="none"/>';
 box.innerHTML='<svg viewBox="0 0 60 50" width="54" height="45" focusable="false">'+art+'</svg>';
 const number=node('bdi','size-value'+(n.length>=4?' long':''),codeFor(kind)+n);number.dir='ltr';box.append(number);return box;
}
const ordered=a=>[...new Set(a)].sort((x,y)=>Number(plainSize(x))-Number(plainSize(y)));
const ranks=list=>{
 const score=new Map();
 for(const v of list)if(v)score.set(v,(score.get(v)||0)+1);
 return [...score.keys()].sort((a,b)=>score.get(b)-score.get(a));
};
const bagOrPot=(kind,n)=>kind==='production'?'P'+n:kind==='bag'?'كيس '+n+' لتر':'مركن '+n;
function typedKind(q){
 const f=norm(q);
 if(/^p(?=\s*\d|$)/.test(f)||/^كيس انتاج/.test(f))return 'production';
 if(/^m(?=\s*\d|$)/.test(f))return 'pot';
 if(/^k(?=\s*\d|$)/.test(f))return 'bag';
 for(const kind of ['production','pot','bag']){
  if(dict[kind].some(label=>f===norm(label)||f.startsWith(norm(label)+' ')||f.startsWith(norm(label))&&/^\d/.test(f.slice(norm(label).length))))return kind;
 }
 return '';
}
export function canonical(s){
 const str=digits(s).trim(),v=typedKind(str);
 const m=text(str).match(/^[^0-9]*?(\d+(?:\.\d+)?)\s*(?:لتر|l|لیٹر|লিটার|ሊትር|लीटर|ലിറ്റർ)?$/i);
 if(v==='production'){
  const code=U.productionCode(str);
  if(code)return code;
  const label=dict.production.map(norm).find(word=>norm(str).startsWith(word));
  const size=label&&norm(str).slice(label.length).trim();
  return size&&/^p?\s*(8|25)$/.test(size)?'P'+plainSize(size):str;
 }
 if(m&&v)return bagOrPot(v,m[1]);
 return /^\d+$/.test(str)?'مركن '+str:str;
}
// Link-specific hints are separate from counted rows. Never mix one task's
// size list into another task or include hints in popularity/quantity totals.
const sizeIndexes=new WeakMap();
function plantSizes(sizes,name){
 const key=norm(name);
 if(!key||!Array.isArray(sizes)||!sizes.length)return [];
 let index=sizeIndexes.get(sizes);
 if(!index){
  index=new Map();
  for(const row of sizes){
   if(!Array.isArray(row)||row.length!==3||typeof row[0]!=='string')continue;
   const plant=norm(row[0]);
   if(!plant)continue;
   const rawPot=typeof row[1]==='string'||typeof row[1]==='number'?canonical(row[1]):'';
   if(rawPot.length>64||/[\x00-\x1f<>]|متر مربع|م²|m²/i.test(rawPot))continue;
   const rawDiameter=typeof row[2]==='string'||typeof row[2]==='number'?dim(row[2]):'';
   const diameter=rawDiameter.length<=10&&/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(rawDiameter)?rawDiameter:'';
   if(!rawPot&&!diameter)continue;
   if(!index.has(plant))index.set(plant,[]);
   index.get(plant).push({pot:rawPot,diameter});
  }
  sizeIndexes.set(sizes,index);
 }
 return index.get(key)||[];
}
let opened=null,pressing=false;
function closeOutside(e){
 if(opened&&(!opened.el.isConnected||!opened.el.contains(e.target)))opened.close(true);
}
export function containerPicker({r,i,rows,lang,t,displayPot,dirty,onPick,sizes}){
 const msg=k=>tr(lang,k),id='pot-'+i;
 const el=node('div','pot-picker'),label=node('label','pot-label',t('pot'));
 label.htmlFor=id;
 const kinds=node('div','pot-kinds');
 const sizeLabel=node('label','vessel-size');sizeLabel.htmlFor=id;
 const selected=btn('',()=>{open();kinds.querySelector('[aria-pressed=true]')?.focus({preventScroll:true})},'pot-change');
 selected.hidden=true;
 const search=node('div','pot-search'),input=node('input','pot-input');
 input.type='text';input.maxLength=34;input.autocomplete='off';input.spellcheck=false;input.enterKeyHint='search';
 input.id=id;input.dataset.key='pot';input.placeholder=msg('pick');input.setAttribute('role','combobox');
 input.setAttribute('aria-label',t('pot')+' · '+(i+1));input.setAttribute('aria-autocomplete','list');
 input.setAttribute('aria-controls',id+'-list');input.setAttribute('aria-expanded','false');
 const toggle=btn('',()=>panel.hidden?open():close(true),'pot-arrow');
 toggle.setAttribute('aria-label',msg('list'));toggle.setAttribute('aria-controls',id+'-list');toggle.setAttribute('aria-expanded','false');
 toggle.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';
 const quick=node('div','pot-quick'),panel=node('div','pot-panel'),options=node('div','pot-options');
 options.setAttribute('role','listbox');options.setAttribute('aria-label',msg('list'));options.id=id+'-list';
 const note=node('div','pot-empty',msg('empty'));note.setAttribute('role','status');
 panel.hidden=true;panel.append(options,note);search.append(input,toggle);
 el.append(label,selected,kinds,sizeLabel,search,quick,panel);
 let kind=kindOf(canonical(r.pot))||(['pot','bag','production'].includes(r.pickKind)?r.pickKind:''),query=r.sizeQuery||'',choices=[],active=-1,editing=!!query,prior=r.pot;
 let showAny=!!r.otherType;
 const display=v=>displayPot(v);
 input.value=query||display(r.pot);
 const controls={};
 const self={el,close};
 function mark(){
  for(const k of ['pot','bag','production'])controls[k].setAttribute('aria-pressed',String(k===kind));
  const picked=!!r.pot&&panel.hidden&&!editing;
  el.classList.toggle('picked',picked);
  selected.hidden=!picked;
  if(picked){
   const badge=sizeIcon(r.pot);selected.replaceChildren();
   if(badge)selected.append(badge);
   selected.append(node('bdi','choice-value',display(r.pot)),node('span','change-word',t('change')));
  }
  const sized=!!kind||showAny||!!query;
  el.classList.toggle('sizing',sized);
  el.classList.toggle('production',kind==='production');
  const sizeText=t(kind==='production'?'productionSize':kind==='bag'?'bagVolume':kind==='pot'?'potSize':'otherSize');
  if(sizeLabel.lastChild?.nodeType===3)sizeLabel.lastChild.textContent=sizeText;else sizeLabel.append(sizeText);
  input.inputMode=kind?'decimal':'text';
  input.placeholder=t('sizeEntry');
  el.closest('article')?.refreshSteps?.();
 }
 function select(value,move=true){
  const changed=r.pot!==value;prior=value;
  r.pot=value;editing=false;query='';kind=kindOf(canonical(value));input.value=display(value);
  delete r.sizeQuery;delete r.pickKind;delete r.otherType;showAny=!kind;
  input.removeAttribute('aria-invalid');close(false);if(changed)dirty();
  el.dispatchEvent(new CustomEvent('picked',{bubbles:true}));
  if(move)onPick();
 }
 function option(value,tag,custom=false){
  const b=btn((custom?msg('add')+' ':'')+display(value),()=>select(value),tag);
  b.dataset.pot=value;if(custom)b.dataset.manual='true';
  const badge=sizeIcon(value);
  if(tag==='pot-chip'&&badge){
   b.setAttribute('aria-label',display(value));b.dir='ltr';
   b.textContent=codeFor(kindOf(value))+plainSize(value);
  }else if(badge&&plainSize(value).length<=4){
   b.setAttribute('aria-label',b.textContent);b.title=display(value);
   b.classList.add('icon-option');b.replaceChildren(badge);
   if(custom)b.append(node('span','use-custom',msg('add')));
  }
  if(tag==='pot-option'){
   b.setAttribute('role','option');b.setAttribute('aria-selected',String(r.pot===value));b.tabIndex=-1;
   b.id=id+'-opt-'+choices.length;choices.push(b);
  }
  // Keep the list mounted through pointer selection and keyboard navigation.
  b.addEventListener('mousedown',e=>e.preventDefault());
  return b;
 }
 function data(){
  const sheet=rows.filter((o,j)=>j!==i&&o.pot&&!U.area(o));
  const related=sheet.filter(o=>r.name&&norm(o.name)===norm(r.name));
  const scoped=o=>!kind||kindOf(o)===kind;
  const all=sheet.map(o=>canonical(o.pot));
  const hints=plantSizes(sizes,r.name).map(o=>o.pot).filter(v=>v&&scoped(v));
  const name=[...new Set([...ranks(related.map(o=>canonical(o.pot)).filter(scoped)),...hints])];
  const pool=ranks(all.filter(scoped));
  const standard=kind==='production'?U.production:kind==='bag'?bags:kind==='pot'?pots:[...pots,...bags,...U.production];
  // The ordered size grid stays intact. Older and manual sizes are still searchable.
  const choices=query?[...new Set([...standard,...all,...hints,canonical(r.pot)].filter(v=>v&&scoped(v)))]:standard;
  return {all:choices,name,pool};
 }
 function chips(d=data()){
  quick.replaceChildren();
  if(kind==='production'||(r.pot&&panel.hidden)||query||!kind){quick.hidden=true;return}
  const exact=d.name.slice(0,3);
  const popular=d.pool.filter(v=>!exact.includes(v)).slice(0,exact.length?1:3);
  const row=(heading,values)=>{
   if(!values.length)return;
   const group=node('div','quick-line');
   group.append(node('span','quick-label',msg(heading)),...values.map(v=>option(v,'pot-chip')));
   quick.append(group);
  };
  if(exact.length)row('same',exact);
  if(popular.length)row('common',popular);
  else if(!exact.length)row('base',(kind==='bag'?[150,400,100]:[16,35,50]).map(n=>bagOrPot(kind,n)));
  quick.hidden=!quick.childElementCount;
 }
 function render(){
  mark();
  const d=data();chips(d);
  if(panel.hidden)return;
  active=-1;choices=[];input.removeAttribute('aria-activedescendant');
  const q=norm(query),n=plainSize(q);
  const matchType=typedKind(q);
  const filtered=d.all.filter(v=>{
   if(!q)return true;
   if(matchType)return kindOf(v)===matchType&&(!n||plainSize(v).includes(n));
   return norm(display(v)).includes(q)||norm(v).includes(q);
  });
  const values=q?ordered(filtered).sort((a,b)=>Number(plainSize(b)===q)-Number(plainSize(a)===q)):filtered;
  const extras=[];
  const numeric=/^\d{1,5}(?:\.\d{1,2})?$/;
  const validNumber=numeric.test(q)||(matchType&&numeric.test(n)&&q.replace(/[^0-9.]/g,'')===n)||
   (kind==='bag'&&numeric.test(n)&&/^\d+(?:\.\d+)?\s*(لتر|l|لیٹر|লিটার|ሊትር|लीटर|ലിറ്റർ)$/i.test(q));
  if(kind!=='production'&&q&&n&&validNumber&&Number(n)>0){
   if(kind||!values.length){
    for(const type of kind?[kind]:['pot','bag']){
     const v=bagOrPot(type,n);if(!values.includes(v))extras.push(v);
    }
   }
  }else if(!kind&&q&&!values.length&&!matchType&&query.trim().length>1&&/[^0-9.\s]/.test(q)&&!/[\x00-\x1f<>]|متر مربع|م²|m²/i.test(q)){
   extras.push(digits(query).trim());
  }
  options.replaceChildren(...values.map(v=>option(v,'pot-option')),...extras.map(v=>option(v,'pot-option',true)));
  options.scrollTop=0;note.hidden=choices.length>0;
 }
 function exact(){
  const queryText=norm(input.value);
  const q=choices.map(x=>x.dataset.pot).filter(v=>norm(display(v))===queryText||norm(v)===queryText||plainSize(v)===queryText||
   (typedKind(queryText)&&canonical(queryText)===v)||(kind==='bag'&&/^\d+(?:\.\d+)?\s*(لتر|l|لیٹر|লিটার|ሊትር|लीटर|ലിറ്റർ)$/i.test(queryText)&&plainSize(v)===plainSize(queryText)));
  return q.length===1?q[0]:null;
 }
 function close(commit,cancel=false){
  if(cancel&&r.pot!==prior){
   r.pot=prior;dirty();el.dispatchEvent(new CustomEvent('picked',{bubbles:true}));
  }
  if(commit&&editing&&query){
   const value=exact();if(value){select(value,false);return}
  }
  if(opened===self)opened=null;
  editing=false;query='';kind=kindOf(canonical(r.pot))||r.pickKind||'';
  if(cancel||r.pot){delete r.sizeQuery;delete r.pickKind;delete r.otherType;kind=kindOf(canonical(r.pot));showAny=!kind&&!!r.pot}
  input.value=r.sizeQuery||display(r.pot);input.setAttribute('aria-expanded','false');toggle.setAttribute('aria-expanded','false');
  input.removeAttribute('aria-activedescendant');panel.hidden=true;options.replaceChildren();choices=[];
  prior=r.pot;mark();chips();
 }
 function open(){
  if(opened&&opened!==self)opened.close(true);
  if(panel.hidden&&!editing&&r.pot)prior=r.pot;
  if(!kind)showAny=true;
  opened=self;panel.hidden=false;
  if(!query&&r.sizeQuery){query=r.sizeQuery;editing=true}
  input.setAttribute('aria-expanded','true');toggle.setAttribute('aria-expanded','true');
  render();
 }
 for(const k of ['pot','bag','production']){
  const b=btn('',()=>{
   if(panel.hidden)prior=r.pot;
   kind=k;query='';editing=false;showAny=false;r.pickKind=k;
   delete r.sizeQuery;delete r.otherType;dirty();
   // A change of type invalidates the previous size, never the quantity.
   if(r.pot&&kindOf(canonical(r.pot))!==kind){r.pot='';dirty();el.dispatchEvent(new CustomEvent('picked',{bubbles:true}))}
   input.value=display(r.pot);open();
   const rect=el.getBoundingClientRect();
   if(rect.bottom>window.innerHeight&&rect.top>60)el.scrollIntoView({block:'start'});
  },'kind-button');
  b.dataset.kind=k;b.innerHTML=k==='production'?'<img class="grow-pair" alt="" src="'+U.bagsURL+'">':k==='pot'?potIcon:bagIcon;
  b.append(node('span','',msg(k)),node('bdi','kind-code',codeFor(k)));controls[k]=b;kinds.append(b);
 }
 const other=btn(t('otherType'),()=>{
  if(panel.hidden)prior=r.pot;
  kind='';editing=false;query='';showAny=true;r.otherType=true;delete r.pickKind;delete r.sizeQuery;
  input.value='';open();input.focus({preventScroll:true});dirty();
 },'other-type');
 kinds.append(other);
 input.addEventListener('focus',()=>{if(panel.hidden)open();input.select()});
 input.addEventListener('click',()=>{if(panel.hidden)open();if(!editing)input.select()});
 input.addEventListener('input',()=>{
  editing=true;query=digits(input.value).trim();r.sizeQuery=query;dirty();
  const explicit=typedKind(query);
  if(explicit){kind=explicit;r.pickKind=kind}
  if(r.pot){r.pot='';dirty();el.dispatchEvent(new CustomEvent('picked',{bubbles:true}))}
  open();
 });
 input.addEventListener('blur',e=>{
  if(e.relatedTarget&&el.contains(e.relatedTarget))return;
  // Wait for a touch click on an option, which may not receive focus on iOS.
  setTimeout(()=>{if(!pressing&&el.isConnected&&opened===self&&!el.contains(document.activeElement))close(true)},120);
 });
 input.addEventListener('keydown',e=>{
  if(e.key==='Escape'){e.preventDefault();close(false,true);return}
  if(e.key==='Enter'){
   e.preventDefault();if(panel.hidden){open();return}
   const value=choices[active]?.dataset.pot||exact();
   if(value)select(value);return;
  }
  if(e.key!=='ArrowDown'&&e.key!=='ArrowUp')return;
  e.preventDefault();if(panel.hidden)open();if(!choices.length)return;
  active=(active<0?(e.key==='ArrowDown'?0:choices.length-1):(active+(e.key==='ArrowDown'?1:-1)+choices.length)%choices.length);
  choices.forEach((b,j)=>b.classList.toggle('highlight',active===j));
  input.setAttribute('aria-activedescendant',choices[active].id);choices[active].scrollIntoView({block:'nearest'});
 });
 el.addEventListener('keydown',e=>{if(e.key==='Escape'&&!panel.hidden){e.preventDefault();input.focus();close(false,true)}});
 // A size shortcut fills just this row. Keep its quantity, plot and barcode.
 el.useSize=size=>{
  const item=el.closest('article');
  for(const name of ['diameter','height']){
   const field=item.querySelector('[data-key="'+name+'"]');
   field.value=r[name]=size[name]||'';
   field.removeAttribute('aria-invalid');
  }
  select(size.pot,false);
 };
 el.refresh=()=>{if(el.isConnected)render()};
 el.showSize=()=>{if(panel.hidden)open()};
 mark();chips();
 if(!r.pot&&(kind||showAny||query)){panel.hidden=false;render();input.setAttribute('aria-expanded','true');toggle.setAttribute('aria-expanded','true')}
 return el;
}
// Only the recorded sizes can appear in the list. An unlisted manual
// measurement is still kept in the row, but cannot become a suggestion.
const plainCalipers=['1','1.5','2','2.5','3','4','5','6','7','8'];
const allCalipers=new Set([...plainCalipers,'1.5–2','6–7']);
const caliperValue=s=>dim(digits(s).replace(/[,،]/g,'.'));
export function diameterPicker({r,i,rows,lang,t,field,sizes,calipers,assigned=[]}){
 const outer=node('div','diameter'),id='caliper-'+i;
 const label=field(r,i,'diameter',10),input=label.querySelector('input');
 label.className='diameter-label';label.htmlFor=id;
 input.id=id;input.autocomplete='off';input.enterKeyHint='next';input.inputMode='decimal';
 input.className='diameter-input';input.placeholder=t('writeDia');
 input.setAttribute('role','combobox');input.setAttribute('aria-autocomplete','list');
 input.setAttribute('aria-controls',id+'-list');
 const search=node('div','pot-search diameter-search'),panel=node('div','pot-panel diameter-panel');
 const list=node('div','pot-options diameter-options');list.id=id+'-list';
 list.setAttribute('role','listbox');list.setAttribute('aria-label',t('diameter'));
 const toggle=btn('',()=>panel.hidden?open():close(),'pot-arrow diameter-arrow');
 toggle.setAttribute('aria-label',tr(lang,'list')+' · '+t('diameter'));
 toggle.setAttribute('aria-controls',list.id);
 toggle.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.25" stroke-linejoin="round" aria-hidden="true"><path d="m5 9 7 7 7-7"/></svg>';
 const manual=btn(tr(lang,'otherDiameter'),startManual,'diameter-manual');
 manual.setAttribute('aria-controls',id);
 manual.addEventListener('mousedown',e=>e.preventDefault());
 const common=node('span','diameter-common',tr(lang,'base'));
 manual.textContent=t('writeAction');
 const mark=node('span','pencil');mark.setAttribute('aria-hidden','true');
 mark.innerHTML='<svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="m15 5 4 4M4 20l5-1L21 7a2.8 2.8 0 0 0-4-4L5 15Z"/></svg>';
 manual.prepend(mark);manual.setAttribute('aria-label',tr(lang,'otherDiameter')+' · '+t('writeAction'));
 const entry=node('div','diameter-entry');
 panel.append(common,list);search.append(input,toggle);entry.append(search,manual);outer.append(label,entry,panel);
 const ranking=Array.isArray(calipers)?calipers.filter(v=>typeof v==='string').map(caliperValue).filter(v=>allCalipers.has(v)):[];
 const ranked=ranking.length?[...new Set(ranking)]:[...allCalipers];
 const self={el:outer,close};
 let previous=input.value,active=-1,editing=false,internal=false,manualMode=false;
 function values(){
  const name=norm(r.name),vessel=pot(r.pot);
  const hints=plantSizes(sizes,r.name);
  const matched=o=>o.diameter&&(!vessel||pot(o.pot)===vessel);
  // A manager can specify grades beyond the common sizes, scoped to a
  // variety and container. A worker's free-text measurements stay private.
  const validGrade=v=>/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(v)&&v.length<=10&&
    v.split('–').every((x,n,a)=>+x>0&&(!n||+x>+a[0]));
  const fixed=assigned.filter(o=>name&&norm(o.name)===name&&matched(o));
  const fromLink=hints.filter(matched);
  const defined=[...new Set((fixed.length?fixed:fromLink).map(o=>caliperValue(o.diameter)).filter(validGrade))];
  if(defined.length)return {specific:true,known:true,list:defined};
  // A diameter from a different pot is not a match for the selected one.
  const source=fromLink.length?fromLink:
    rows.filter((o,j)=>j!==i&&name&&norm(o.name)===name&&matched(o));
  const allowed=new Set(source.map(o=>caliperValue(o.diameter)).filter(v=>allCalipers.has(v)));
  const exact=ranked.filter(v=>allowed.has(v));
  return {specific:exact.length>0,known:hints.some(o=>o.diameter),
    list:exact.length?exact:ranked.filter(v=>plainCalipers.includes(v))};
 }
 function expanded(show){
  panel.hidden=!show;
  for(const b of [input,toggle])b.setAttribute('aria-expanded',String(show));
  input.removeAttribute('aria-activedescendant');active=-1;
 }
 function write(value){
  if(input.value===value)return;
  internal=true;
  try{input.value=value;input.dispatchEvent(new Event('input',{bubbles:true}))}
  finally{internal=false}
 }
 function close(commit=true,cancel=false){
  if(opened===self)opened=null;
  if(cancel)write(previous);
  editing=false;manualMode=false;outer.classList.remove('is-typing');expanded(false);list.replaceChildren();
 }
 function startManual(){
  // Keep the old value until the worker types. Focus synchronously on touch.
  input.focus({preventScroll:true});input.select();
  manualMode=true;outer.classList.add('is-typing');expanded(false);list.replaceChildren();
  input.setSelectionRange(0,input.value.length);
  input.scrollIntoView({block:'nearest'});
 }
 function choose(value){
  write(value);close();
  const qty=outer.closest('article')?.querySelector('input[data-key=qty]');
  if(qty){qty.focus({preventScroll:true});qty.scrollIntoView({block:'nearest'})}
 }
 function render(){
  const query=editing?caliperValue(input.value):'';
  if(manualMode)return;
  const choices=values();
  const options=choices.list.filter(v=>!query||v.includes(query));
  common.hidden=choices.specific||!options.length;
  list.hidden=!options.length;
  list.replaceChildren(...options.map((v,j)=>{
   const b=btn(v,()=>choose(v),'pot-option diameter-option');
   if(v.length>3)b.classList.add('range');
   b.setAttribute('aria-label',t('inches',v));
   b.dir='ltr';b.id=id+'-opt-'+j;b.dataset.diameter=v;b.tabIndex=-1;
   b.setAttribute('role','option');b.setAttribute('aria-selected',String(caliperValue(r.diameter)===v));
   b.addEventListener('mousedown',e=>e.preventDefault());return b;
  }));
  expanded(!editing||options.length>0);list.scrollTop=0;
 }
 function open(){
  if(opened&&opened!==self)opened.close(true);
  if(opened!==self)previous=input.value;
  opened=self;editing=false;manualMode=false;outer.classList.remove('is-typing');render();
 }
 input.addEventListener('focus',()=>{open();input.select()});
 input.addEventListener('click',()=>{if(opened!==self)open()});
 input.addEventListener('input',()=>{
  const normalized=digits(input.value).replace(/[,،]/g,'.');
  if(normalized!==input.value)input.value=normalized;
  if(internal)return;
  if(opened!==self){
   if(opened)opened.close(true);
   previous=r.diameter||'';opened=self;
  }
  editing=true;manualMode=true;outer.classList.add('is-typing');expanded(false);list.replaceChildren();
 },true);
 input.addEventListener('blur',e=>{
  if(e.relatedTarget&&outer.contains(e.relatedTarget))return;
  setTimeout(()=>{if(!pressing&&outer.isConnected&&opened===self&&!outer.contains(document.activeElement))close()},120);
 });
 outer.addEventListener('keydown',e=>{
  if(e.isComposing||e.target===manual)return;
  if(e.key==='Escape'&&opened===self){e.preventDefault();close(false,true);return}
  if(e.key==='Enter'&&(e.target===input||active>=0)){
   e.preventDefault();choose(list.children[active]?.dataset.diameter??input.value);return;
  }
  if(!['ArrowDown','ArrowUp'].includes(e.key))return;
  e.preventDefault();if(panel.hidden)open();
  const buttons=[...list.children];if(!buttons.length)return;
  const step=e.key==='ArrowDown'?1:-1;
  active=active<0?(step>0?0:buttons.length-1):(active+step+buttons.length)%buttons.length;
  buttons.forEach((b,j)=>b.classList.toggle('highlight',j===active));
  input.setAttribute('aria-activedescendant',buttons[active].id);
  buttons[active].scrollIntoView({block:'nearest'});
 });
 outer.refresh=()=>{if(opened===self)render()};
 Object.defineProperty(outer,'hasSuggestions',{get:()=>{
  const choices=values();return choices.specific||choices.known;
 }});
 expanded(false);return outer;
}
export function setupSmart({sheet,getRows,getLang,onDuplicate}){
 const host=sheet.querySelector('#rows');
 const t=k=>tr(getLang(),k);
 const notices=new WeakMap();
 function notice(item,rows,i,prior){
  const stamp=JSON.stringify(prior.map(j=>[j,rows[j].qty,rows[j].plot]));
  if(notices.get(item)===stamp)return;
  notices.set(item,stamp);
  let note=item.querySelector('.already');
  if(!prior.length)note?.remove();
  else{
   if(!note){
    note=node('div','already');note.setAttribute('role','status');
    item.querySelector('.qty').before(note);
   }
   const j=prior[prior.length-1],previous=rows[j];
   const info=node('span','',t('previous')+' '+(j+1)+' · ');
   info.append(node('b','',(U.area(previous)?'m²':t('quantity'))+' '+previous.qty));
   if(previous.plot)info.append(' · ',node('bdi','',previous.plot));
   note.replaceChildren(info,node('span','',t('another')));
  }
  onDuplicate?.(i,prior.slice());
 }
 function duplicates(){
  // Walk once in row order, including previous pages. Only actual counts
  // qualify, and zero is a count. Different plots can have the same size.
  const rows=getRows(),seen=new Map();
  const visible=new Map(Array.from(host.querySelectorAll('article[data-row]'),item=>[+item.dataset.row,item]));
  for(let i=0;i<rows.length&&visible.size;i++){
   const r=rows[i],id=r.name&&r.pot?key(r):'',prior=seen.get(id)||[];
   if(visible.has(i)){
    notice(visible.get(i),rows,i,prior);
    visible.delete(i);
   }
   if(id&&U.validQty(r.qty,U.area(r))){prior.push(i);seen.set(id,prior)}
  }
 }
 function update(el){
  const item=el.closest('article[data-row]');if(!item)return;
  duplicates();
  if(el.dataset.key!=='name')return;
  item.querySelector('.pot-picker').refresh();
  item.querySelector('.diameter').refresh();
 }
 host.addEventListener('input',e=>{if(e.target.matches('input:not(.pot-input)'))update(e.target)});
 host.addEventListener('picked',e=>{
  update(e.target);
  if(e.target.matches('.pot-picker'))e.target.closest('article').querySelector('.diameter').refresh();
 });
 // Let a tap reach its original target before collapsing an inline list.
 document.addEventListener('pointerdown',()=>{pressing=true},true);
 document.addEventListener('pointercancel',()=>{pressing=false},true);
 document.addEventListener('pointerup',()=>setTimeout(()=>{pressing=false},0),true);
 document.addEventListener('click',e=>{pressing=false;closeOutside(e)},true);
 document.addEventListener('focusin',e=>{if(!pressing)closeOutside(e)},true);
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&opened)opened.close(false,true)});
 sheet.addEventListener('submit',()=>{if(opened)opened.close(true)},true);
 new MutationObserver(()=>{
  if(opened&&!opened.el.isConnected)opened=null;
  duplicates();
 }).observe(host,{childList:true});
}
