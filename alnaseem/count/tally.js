import * as U from './units.js?v=3.7.0';
import {guardPicker,allowedEntry} from './entry.js?v=1';
import {words} from './tally-words.js?v=4.6.0';
import {amounts,replaceBatch,shiftRows} from './batches.js?v=4.6.0';
import {plantPicker,plantCaption,plantText} from './plants.js?v=4.5.0';
import {canonical,containerPicker,diameterPicker} from './smart.js?v=4.5.0';

const copy=x=>structuredClone(x);
const integer=v=>/^\d{1,10}$/.test(String(v));
const sum=parts=>parts.reduce((v,p)=>v+Number(p.qty),0);
const make=(tag,cls,text)=>{
 const e=document.createElement(tag);if(cls)e.className=cls;
 if(text!==undefined)e.textContent=text;return e;
};
function btn(cls,text,fn,label){
 const b=make('button',cls,text);b.type='button';b.onclick=fn;
 if(label)b.setAttribute('aria-label',label);
 return b;
}
function labeled(tag,cls,label){
 const e=make(tag,cls);e.setAttribute('aria-label',label);return e;
}
function overlap(a,b){
 if(!a||!b||a===b)return false;
 const [x,y]=a.split('–').map(Number),[u,v]=b.split('–').map(Number);
 if(y==null)return x>=u&&x<v;
 if(v==null)return u>=x&&u<y;
 return x<v&&u<y;
}

// The nursery can assign labels in any script. Only editable worker fields
// are checked here. Heights, diameters and quantities have numeric validators.
export function generalEntryIssue(row,task,index,canonicalPot=canonical){
 const previous=task.followUp?.data?.rows?.[index];
 const invalid=key=>row[key]!==previous?.[key]&&!allowedEntry(row[key]);
 if(invalid('plot'))return 'plot';
 if(index>=0&&index<task.rows.length)return;
 if(invalid('name')&&!task.plants?.includes(row.name)&&!task.rows.some(r=>r.name===row.name))return 'name';
 if(invalid('pot')&&!allowedEntry(canonicalPot(row.pot)))return 'pot';
 if(invalid('barcode'))return 'barcode';
}

export function createTally({state,commit,dirty,displayPot,t,clean,measure,normalizeInput,validMeasure,initial,eligible}){
 const dialog=document.getElementById('tally'),bar=document.getElementById('batchBar');
 const msg=k=>k==='entry'?t(k):k?words[k][state().locale]:'';
 const displayName=r=>plantText(r.name,state().lang);
 const label=r=>[displayPot(r.pot),r.diameter&&t('inches',r.diameter),r.height&&t('cm',r.height),r.barcode,r.plot].filter(Boolean).join(' · ');
 const identity=r=>JSON.stringify([clean(r.name).toLowerCase(),canonical(clean(r.pot)),measure(r.diameter),measure(r.height),clean(r.barcode),clean(r.plot)]);
 const head=r=>{
  const d=make('div','bt-name');d.append(plantCaption(r.name,state().lang),make('bdi','',label(r)));return d;
 };
 let batches=[],totals=new Map(),current=null,undo=[],lastIndex=0;
 const active=i=>totals.has(i);
 function numberInput(what,value,max,change){
  const e=labeled('input','bt-input',what);
  e.type='text';e.dir='ltr';e.inputMode='numeric';e.autocomplete='off';e.enterKeyHint='done';e.maxLength=max;
  e.value=value;e.onfocus=()=>e.select();
  e.oninput=ev=>{if(!ev.isComposing)normalizeInput(e);change(e.value)};
  e.onkeydown=ev=>{if(ev.key==='Enter'){ev.preventDefault();e.blur()}};
  return e;
 }
 function title(text,close){
  const row=make('div','bt-title');
  const h=make('h2','',text);h.id='tallyTitle';
  const bed=state().bed,group=make('div');
  group.append(h);if(bed)group.append(make('small','',bed));
  row.append(group,btn('bt-close','×',close,t('dismiss')));
  return row;
 }
 function show(...children){
  dialog.replaceChildren(...children);
  if(!dialog.open)dialog.showModal();
  dialog.scrollTop=0;
 }
 function close(){
  current=null;undo=[];dialog.close();dialog.replaceChildren();
 }
 function cancel(){
  if(current?.picker){delete current.picker;dirty();editor();return}
  if(current?.changed&&!confirm(msg('discard')))return;
  const had=current;close();if(had)dirty();
 }
 dialog.oncancel=e=>{e.preventDefault();cancel()};
 function reset(draft){
  batches=draft?.batches||[];totals=amounts(batches);
  current=draft?.counting||null;lastIndex=batches.at(-1)?.parts[0].index??0;undo=[];
 }
 function resume(){if(current){if(current.picker)pick();else editor()}}
 function snapshot(){return {batches:copy(batches),...(current?{counting:copy(current)}:{})}}
 function shift(i,by){shiftRows(batches,i,by);totals=amounts(batches);if(lastIndex>=i)lastIndex+=by}
 function methods(i){
  const box=make('div','bt-methods');
  for(const mode of ['grid','direct']){
   const b=btn('bt-'+mode,msg(mode),()=>start(i,mode));
   b.prepend(make('span','',mode==='grid'?'▦':'＋'));b.firstChild.setAttribute('aria-hidden','true');
   box.append(b);
  }
  return box;
 }
 function entry(r,index,qty=0){
  const {name,pot,diameter,height,barcode,plot}=r;
  return {item:{...initial(),name:clean(name),pot:clean(pot),diameter:clean(diameter),height:clean(height),barcode:clean(barcode),plot:clean(plot)},index,qty};
 }
 function start(index,mode,position=batches.length){
  if(current)return resume();
  const {rows}=state(),old=batches[position];
  if(!old&&!eligible(index))return;
  const parts=old?old.parts.map(p=>entry(rows[p.index],p.index,p.qty)):[entry(rows[index],index)];
  current={position,mode,lines:old?.lines||'',slots:old?.slots||'',gaps:old?.gaps||0,progress:old?.progress||0,parts,verified:!!old,changed:false};
  undo=[];editor();dirty();
 }
 function reviewList(index,readonly=false){
  const rows=state().rows,box=make('div','bt-list');
  for(const [i,b] of batches.entries()){
   if(index!=null&&!b.parts.some(p=>p.index===index))continue;
   const card=make('section','bt-log'),line=make('div','bt-between');
   line.append(make('b','',msg('batch')+' '+(i+1)+' · '+msg(b.mode)),make('strong','',U.fmt(sum(b.parts))));
   card.append(line);
   if(b.mode==='grid')card.append(make('small','',b.lines+' × '+b.slots+' · '+msg('gaps')+' '+b.gaps));
   if(b.progress)card.append(make('small','',msg('mark')+' '+b.progress));
   for(const p of b.parts){
    const line=make('div','bt-between');
    line.append(head(rows[p.index]),make('bdi','',U.fmt(p.qty)));card.append(line);
   }
   if(!readonly){
    const tools=make('div','bt-between');
    tools.append(btn('bt-edit',msg('edit'),()=>start(b.parts[0].index,b.mode,i)),
     btn('bt-delete',msg('remove'),()=>{if(confirm(msg('deleteBatch')))save(i,null)}));
    card.append(tools);
   }
   box.append(card);
  }
  return box;
 }
 function history(index){
  const {rows}=state();
  const body=make('div','bt-body');
  if(index!=null){
   const r=rows[index],manual=Number(r.qty)-totals.get(index);
   body.append(head(r),make('b','',msg('addBatch')),methods(index));
   if(manual>0||r.manualZero){
    const edit=make('div','bt-between'),field=numberInput(msg('manual'),manual,10,()=>{});
    edit.append(make('span','',msg('manual')),field,btn('',msg('save'),()=>{
     if(!integer(field.value)||Number(field.value)+totals.get(index)>9999999999){field.setAttribute('aria-invalid','true');field.focus();return}
     r.qty=String(Number(field.value)+totals.get(index));r.manualZero=Number(field.value)===0;close();commit(rows,index);
    }));
    body.append(edit);
   }
  }
  body.append(reviewList(index));show(title(msg('summary'),cancel),body);
 }
 function draw(){
  bar.hidden=!batches.length;
  if(!batches.length){bar.replaceChildren();return}
  if(!active(lastIndex))lastIndex=batches.at(-1).parts[0].index;
  bar.replaceChildren(btn('bt-history',msg('batches')+' ('+batches.length+')',()=>history()),
    btn('bt-new','＋ '+msg('addBatch'),()=>{
     const body=make('div','bt-body'),{rows}=state();
     const select=labeled('select','',msg('choose'));
     const options=[lastIndex,...[...totals.keys()].filter(i=>i!==lastIndex)];
     for(const i of options){const r=rows[i];const o=make('option','',displayName(r)+' · '+label(r));o.value=i;select.append(o)}
     const buttons=methods(lastIndex);
     select.onchange=()=>body.lastChild.replaceWith(methods(+select.value));
     body.append(select,buttons);show(title(msg('addBatch'),cancel),body);
    }));
 }
 function checkpoint(){
  const {picker,...batch}=current;
  if(undo.length>=40)undo.shift();
  undo.push(copy(batch));
 }
 function changed(verify=true){
  if(verify)current.verified=false;
  current.changed=true;dirty();
 }
 function save(position,next){
  const {rows,task}=state();
  let result;
  try{result=replaceBatch(rows,batches,task.rows.length,position,next,identity)}
  catch{const error=dialog.querySelector('.bt-error');if(error){error.textContent=msg('large');error.hidden=false}else alert(msg('large'));return}
  batches=result.batches;totals=amounts(batches);
  lastIndex=(batches[position]||batches.at(-1))?.parts[0].index??0;
  close();commit(result.rows,lastIndex);
 }
 function editor(){
  const b=current,grid=b.mode==='grid',editing=b.position<batches.length;
  const top=title(msg(b.mode)+' · '+msg('batch')+' '+(b.position+1),cancel);
  const body=make('div','bt-body'),foot=make('div','bt-foot');
  const tips=make('details','bt-help');
  tips.append(make('summary','',msg('tips')),make('div','',msg('hint')),make('div','',msg('measure')));
  const notice=make('div','bt-hint',msg(grid?'gridHint':'directHint'));
  const total=make('output','bt-total'),remain=make('output','bt-rest');
  const error=make('div','bt-error');error.setAttribute('role','alert');error.hidden=true;
  const verify=make('label','bt-verify'),checked=make('input');checked.type='checkbox';checked.checked=!!b.verified;
  checked.onchange=()=>{b.verified=checked.checked;changed(false);update()};
  verify.append(checked,document.createTextNode(msg('verify')));
  const back=btn('bt-undo','↶ '+msg('undo'),()=>{if(!undo.length)return;current=undo.pop();dirty();editor()});
  const marker=btn('bt-step','',()=>{checkpoint();b.progress++;changed(false);update()});
  function status(final){
   if(final&&b.parts.some(p=>!active(p.index)&&generalEntryIssue(p.item,state().task,p.index)))return 'entry';
   if(grid&&(!integer(b.lines)||!integer(b.slots)||!Number(b.lines)||!Number(b.slots)||b.progress>Number(b.lines)))return 'errorSize';
   if(!integer(b.gaps)||b.parts.some((p,j)=>(j||!grid)&&!integer(p.qty)))return 'errorQty';
   if(grid&&b.parts[0].qty<0)return 'errorOverflow';
   if(grid&&final&&b.parts[0].qty>0&&!b.verified)return 'errorVerify';
   return '';
  }
  function update(final=false){
   const capacity=Number(b.lines)*Number(b.slots);
   if(grid)b.parts[0].qty=capacity-Number(b.gaps)-sum(b.parts.slice(1));
   const issue=status(final),bad=issue&&issue!=='errorVerify';
   const idle=!final&&grid&&(!b.lines||!b.slots);
   error.hidden=!issue||idle;error.textContent=msg(issue)||'';
   remain.textContent=msg('remainder')+' '+(bad?'—':U.fmt(b.parts[0].qty));
   total.textContent=msg('plants')+'  '+(bad?'—':U.fmt(sum(b.parts)));
   verify.hidden=!grid||!!bad||b.parts[0].qty===0;
   checked.checked=!!b.verified;
   back.disabled=!undo.length;marker.disabled=b.progress>=(grid?Number(b.lines)||0:99999);
   const progress=make('bdi','',String(b.progress)+(grid&&b.lines?' / '+b.lines:''));
   progress.dir='ltr';
   marker.replaceChildren((b.progress%2?'← ':'→ ')+msg('rowDone')+' · ',progress);
   return !issue;
  }
  function editNumber(owner,key,value){
   checkpoint();owner[key]=value;changed();update();
  }
  function counter(owner,key,name,detail){
   const row=make('div','bt-counter'),what=name+' '+(detail||'');
   const field=numberInput(what,owner[key],10,v=>editNumber(owner,key,v));
   field.dataset.count=key;
   function step(delta){
    const value=Number(owner[key]||0)+delta;
    if(!Number.isSafeInteger(value)||value<0||value>9999999999)return;
    field.value=String(value);editNumber(owner,key,value);
   }
   row.append(btn('bt-plus','+',()=>step(1),msg('plus')+' '+what),field,btn('bt-minus','−',()=>step(-1),msg('minus')+' '+what));
   return row;
  }
  if(grid){
   if(editing){
    const base=btn('bt-item','',()=>choose(0),msg('edit')+' · '+displayName(b.parts[0].item));
    base.append(head(b.parts[0].item));body.append(base);
   }else body.append(head(b.parts[0].item));
   const shape=make('div','bt-shape');
   for(const key of ['lines','slots']){
    const field=numberInput(msg(key),b[key],5,v=>editNumber(b,key,v));field.dataset.count=key;
    const label=make('label','',msg(key));label.append(field);shape.append(label);
   }
   const gaps=make('div','bt-between');
   gaps.append(make('span','',msg('gaps')),counter(b,'gaps',msg('gaps')));
   body.append(shape,gaps,notice);
  }else body.append(notice);
  const counters=make('div','bt-counters');
  for(const [j,p] of b.parts.entries()){
   if(grid&&!j)continue;
   const row=make('div','bt-part');
   if(!editing&&!j){row.append(head(p.item),counter(p,'qty',displayName(p.item),label(p.item)));counters.append(row);continue}
   const info=btn('bt-item','',()=>choose(j),msg('edit')+' · '+displayName(p.item)+' · '+label(p.item));
   info.append(head(p.item));row.append(info,counter(p,'qty',displayName(p.item),label(p.item)));
   counters.append(row);
  }
  body.append(counters,btn('bt-add','＋ '+msg(grid?'different':'addCounter'),()=>choose(-1)));
  if(grid)body.append(remain,verify);
  const tools=make('div','bt-between');tools.append(marker,back);body.append(tools,tips);
  const line=make('div','bt-between');
  const apply=btn('primary bt-apply',msg(editing?'save':'apply'),()=>{
   if(!update(true)){
    if(!verify.hidden&&!checked.checked){
     checked.focus({preventScroll:true});
     verify.scrollIntoView({block:'center'});
    }else error.scrollIntoView({block:'nearest'});
    return;
   }
   const {mode,progress}=b;
   save(b.position,{mode,lines:Number(b.lines),slots:Number(b.slots),gaps:Number(b.gaps),progress,
    parts:b.parts.map(p=>({...p,qty:Number(p.qty)}))});
  });
  const issue=make('div','bt-issue bt-error');issue.setAttribute('role','alert');
  const memory=document.getElementById('memory');
  issue.hidden=!memory.classList.contains('alert');issue.textContent=issue.hidden?'':memory.textContent;
  line.append(total,apply);foot.append(error,issue,line);
  update();show(top,body,foot);
 }
 function choose(j){
  current.picker={j};pick();
 }
 function pick(){
  const b=current,{j}=b.picker,{rows,task,lang}=state(),base=b.parts[0].item;
  const body=make('div','bt-body'),error=make('div','bt-error');
  error.setAttribute('role','alert');error.hidden=true;
  const warn=k=>{error.textContent=msg(k);error.hidden=false;error.scrollIntoView({block:'nearest'})};
  const add=(r,index)=>{
   const part=entry(r,index,b.parts[j]?.qty??0);
   const item=part.item;
   if(index==null){
    item.diameter=measure(item.diameter);item.height=measure(item.height);
    item.pot=canonical(item.pot);
    const invalid=generalEntryIssue(item,task);
    if(invalid){
     const input=body.querySelector('[data-key="'+invalid+'"]');
     const details=input?.closest('details');if(details)details.open=true;
     input?.setAttribute('aria-invalid','true');input?.focus();
     return warn('entry');
    }
    if(!item.name||!item.pot||U.isTurf(item.name)||U.area(item)||U.invalidProduction(item.pot)||
     !validMeasure(item.diameter)||!validMeasure(item.height)||item.diameter&&item.diameter.split('–').some((n,i,a)=>+n<=0||i&&+n<=+a[i-1]))return warn('errorPick');
   }
   if(b.parts.some((p,k)=>k!==j&&identity(item)===identity(p.item)))return warn('errorDuplicate');
   if(b.parts.some((p,k)=>k!==j&&clean(p.item.name)===item.name&&canonical(p.item.pot)===canonical(item.pot)&&overlap(measure(item.diameter),measure(p.item.diameter))))return warn('invalidClass');
   checkpoint();delete b.picker;
   if(j<0)b.parts.push(part);else b.parts[j]=part;
   changed();editor();
   const cards=dialog.querySelectorAll('.bt-part');
   cards[j<0?cards.length-1:j-(b.mode==='grid'?1:0)]?.scrollIntoView({block:'nearest'});
  };
  const existing=make('div','bt-choices');
  const used=new Set(b.parts.map(p=>identity(p.item)));
  for(const [index,r] of rows.entries()){
   if(!clean(r.name)||U.area(r)||clean(r.plot)!==base.plot||used.has(identity(r))||(!r.pot&&index>=task.rows.length)||
    (index>=task.rows.length&&(!validMeasure(r.diameter)||!validMeasure(r.height)))||
    (r.qty!==''&&!U.validQty(r.qty)))continue;
   if(index>=task.rows.length&&U.invalidProduction(r.pot))continue;
   if(!active(index)&&generalEntryIssue(r,task,index))continue;
   const option=btn('bt-choose','',()=>add(r,index));option.append(head(r));existing.append(option);
  }
  function form(item){
   b.picker.item=item;
   const article=make('article','bt-picker');
   const field=(r,i,key,max)=>{
    const outer=make('label',key,t(key)),input=labeled('input','',t(key));
    input.type='text';input.maxLength=max;input.value=r[key]||'';input.dataset.key=key;
    input.dir=['name','barcode'].includes(key)?'auto':'ltr';
    if(['height','diameter'].includes(key))input.inputMode='decimal';
    input.oninput=e=>{
     if(!e.isComposing&&key!=='name')normalizeInput(input);
     input.removeAttribute('aria-invalid');r[key]=input.value;dirty();
    };
    outer.append(input);return outer;
   };
   const opts={r:item,i:-1,rows,lang,t,field,displayPot,dirty,sizes:task.sizes,assigned:task.rows,calipers:task.calipers};
   const plant=guardPicker(plantPicker,{...opts,plantsOnly:true}),pot=guardPicker(containerPicker,{...opts,onPick(){dia.refresh()}});
   const dia=diameterPicker(opts),extra=make('details');
   extra.append(make('summary','',t('dimensions')),field(item,-1,'height',10),field(item,-1,'barcode',32));
   article.append(plant,pot,dia,extra);
   article.addEventListener('input',e=>{
    if(e.target.dataset.key==='name'){pot.refresh();dia.refresh()}
   });
   const ok=btn('primary bt-use',msg(j<0?'addCounter':'save'),()=>add(item));
   body.replaceChildren(article,error,ok);
   dialog.scrollTop=0;
  }
  const actions=make('div','bt-methods');
  actions.append(btn('bt-same',msg('same'),()=>form({...initial(base.name),pot:base.pot,height:base.height,plot:base.plot})),
    btn('bt-other',msg('other'),()=>form({...initial(),plot:base.plot})));
  body.append(actions,error);
  // Let common grades be added with one tap, without creating uncounted
  // sheet rows. Explicitly assigned rows still use their exact identity.
  if(j<0){
   const chips=make('div','bt-grades');
   const known=new Set([...b.parts.map(p=>p.item),...rows].filter(r=>clean(r.name)===base.name&&canonical(r.pot)===canonical(base.pot)&&clean(r.plot)===base.plot).map(r=>measure(r.diameter)));
   for(const hint of task.sizes||[]){
    if(!Array.isArray(hint)||hint.length!==3||!hint.every(s=>typeof s==='string'))continue;
    const [name,pot,value]=hint,d=measure(value);
    if(clean(name)!==base.name||canonical(pot)!==canonical(base.pot)||!d||!validMeasure(d)||known.has(d)||[...known].some(v=>overlap(d,v)))continue;
    known.add(d);
    chips.append(btn('bt-grade',t('inches',d),()=>add({...initial(base.name),pot:base.pot,height:base.height,plot:base.plot,diameter:d})));
    if(chips.childElementCount===6)break;
   }
   if(chips.childElementCount)body.prepend(head(base),chips);
  }
  if(existing.childElementCount)body.append(make('small','',msg('existing')),existing);
  if(j>=0){
   const p=b.parts[j];body.prepend(head(p.item),btn('bt-change',msg('edit'),()=>form(copy(p.item))));
   if(j>0)body.append(btn('bt-delete',msg('remove'),()=>{
    if(!confirm(msg('confirmRemove')))return;
    checkpoint();b.parts.splice(j,1);delete b.picker;changed();editor();
   }));
  }
  show(title(msg('choose'),cancel),body);
  if(b.picker.item)form(b.picker.item);
 }
 return {reset,resume,snapshot,shift,active,draw,methods,history,
  review(){
   const dst=document.getElementById('batchReview');
   dst.replaceChildren();dst.hidden=!batches.length;dst.open=false;
   if(batches.length)dst.append(make('summary','',msg('summary')+' ('+batches.length+')'),reviewList(null,true));
  }
 };
}
