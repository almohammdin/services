import {languagePicker,languages as codes,preferredLanguage} from '../count/languages.js?v=1';
import {guardPicker,allowedEntry,entryMessage,toASCII} from '../count/entry.js?v=1';
import './queue.js?v=2';
import {actions,digits,fold,esc as h,spec,normalize,slim,prefix} from './model.js?v=7';
import {formWords,dictionary,paths} from './words.js?v=3';
import * as U from '../count/units.js?v=3.7.0';
import {randomId,taskKey,seal,unseal,as64,from64} from '../count/format.js?v=4.6.0';

import {setupSmart,containerPicker,diameterPicker,sizeIcon,canonical} from '../count/smart.js?v=4.5.0';
import {plantPicker,initPlants,plantText,plantMatches} from '../count/plants.js?v=4.5.0';
import {choosePhotos} from './photos.js?v=2';
const q=s=>document.querySelector(s),Q=self.moveQueue,dialog=q('dialog');
const creds=/^#([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(location.hash),link=creds?.[1];
let lang=codes.indexOf(preferredLanguage()),task,key,guide,prepared=false,ready=false,offline=true,closed=false,history=[],syncing,last=0,reg,again=false;

const byId=id=>document.getElementById(id),sheet=q('#sheet'),list=q('#rows');
let rows=[],kind='',special=null,editing=0,processing=0,sending=false,writes=Promise.resolve(),pending=[];
const t=(k,...args)=>(formWords[k]?.[lang]||dictionary[k]?.split('|')[lang]||k).replace(/\{(\d+)\}/g,(_,i)=>args[i]);
const msg=(s='',bad=false)=>{q('#status').textContent=s;q('#status').classList.toggle('warn',bad)};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
const showLanguage=languagePicker(byId('languages'),language);
function language(code){
  lang=Math.max(0,codes.indexOf(code));code=codes[lang];
  showLanguage(code);
  document.title=t('title')+' | '+t('brand');
  for(const e of document.querySelectorAll('[data-t]'))e.textContent=t(e.dataset.t);
  for(const e of document.querySelectorAll('[data-ph]'))e.placeholder=t(e.dataset.ph);
  for(const e of document.querySelectorAll('[data-aria]'))e.setAttribute('aria-label',t(e.dataset.aria));
 const buttons=keys=>keys.map(k=>'<button type="button" data-act="'+k+'">'+icon(k)+t(k)+'</button>').join('');
 q('#menu').innerHTML=buttons(actions.slice(0,6));
 q('#other').innerHTML=buttons(actions.slice(6));
 if(q('#memory').textContent)q('#memory').textContent=t('saved');
 msg();paint();draw();
}
const linkKey=(k,id)=>k+'/'+link+(id?'/'+id:'');
const time=at=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(at));
const qty=(value,it)=>U.fmt(value)+(U.area(it)?' m²':'');

const decision=r=>guide?.decisions?.find(v=>v[0]===r.rid);
const stateName=r=>r.state==='blocked'?t('stopped'):r.state!=='sent'?t('wait'):
 r.data.type==='photoReply'?t('sent'):t(decision(r)?.[1]||'review');
function paint(){
 const queued=history.filter(r=>r.state!=='sent'),off=offline||!navigator.onLine;
 const label=closed?t('closed'):!task?(navigator.onLine&&!last?t('loading'):t('first')):
  queued.length?queued.length+' · '+t(queued.some(r=>r.state==='blocked')?'stopped':'wait'):
  off?t('offline'):ready&&prepared?t('ready'):t('keep');
 q('#sync').classList.toggle('warn',!!queued.length||off||closed);
 q('#sync').textContent=label;
 if(!queued.length&&history.length&&q('#status').textContent.includes(t('local')))msg('✓ '+stateName(history[0]));
 q('#home').hidden=!task||closed;
 q('#identity').innerHTML=!task?'':'<b>'+h(task.site)+'</b><span>'+h(task.worker)+'</span>';
 const requests=(guide?.requests||[]).filter(v=>!v.answered&&!history.some(r=>r.data.ticket===v.ticket&&r.state!=='blocked'));
 q('#requests').innerHTML=requests.map(v=>'<button class="line request" data-ticket="'+h(v.ticket)+'"><span><b>'+t('photoReply')+' · '+t(v.type)+'</b><small>'+h(displayName(v.name))+' · '+U.fmt(v.qty)+' · '+h(v.date)+'</small>'+h(v.note)+'</span><b>＋</b></button>').join('');
 const incoming=guide?.incoming||[];
 q('#incoming').innerHTML=!incoming.length?'':'<h2>'+t('incoming')+'</h2>'+incoming.map((v,i)=>{
  const waiting=history.some(r=>r.data.transfer===v.id&&r.data.version===v.version&&decision(r)?.[1]!=='rejected');
  return '<button class="line" data-in="'+i+'" '+(waiting?'disabled':'')+'><span>'+h(itemLabel(v.item))+' · '+qty(v.qty,v.item)+'<small>'+h(v.site)+' · '+h(displaySpec(v.item))+'</small></span><b>'+t(waiting?'review':'receive')+'</b></button>';
 }).join('');
 q('#recent').hidden=!!kind||!history.length;
 q('#recent div').innerHTML=history.filter((r,i)=>i<12||r.state!=='sent').map(r=>{
  const a=r.data,n=decision(r)?.[2]??a.qty;
  return '<div class="line"><span>'+t(a.type)+' · '+h(itemLabel(a.item,a.label))+'<small>'+time(a.at)+'</small></span><b>'+(n?qty(n,a.item):'')+'<small>'+stateName(r)+'</small></b></div>';
 }).join('');
}
async function recent(){
 const list=(await Q.list(link)).sort((a,b)=>b.time-a.time);
 const old=list.filter(r=>r.state==='sent').slice(80);
 if(old.length)await Q.prune(old);
 const prior=new Map(history.map(v=>[v.rid,v.data]));
 history=await Promise.all(list.filter(r=>!old.includes(r)).map(async r=>{
  const data=prior.get(r.rid)||await unseal(key,linkKey(r.v===2?'proposal':'move',r.rid),from64(r.box));
  delete data.photos;
  return {rid:r.rid,state:r.state,data};
 }));
 paint();
}
async function refresh(){
 let raised=false;
 try{
  const doc=await Q.remote('/countLinks/'+link);
  if(!doc.fields?.active?.booleanValue)throw Object.assign(Error(),{status:403});
  const box=from64(doc.fields.box.bytesValue);
  const fresh=await unseal(key,linkKey('task'),box);
  if(fresh.kind!=='movements')throw Object.assign(Error(),{status:403});
  task=fresh;closed=false;offline=false;
  await Q.save(link,{box});prepared=true;
  try{
   const response=await Q.remote('/countGuides/'+link);
   const update=from64(response.fields.box.bytesValue);
   guide=await unseal(key,linkKey('guide'),update);await Q.save(link+'/guide',update);
  }catch(e){if(e.status!==404)offline=true}
  last=Date.now();
 }catch(e){
  if([400,401,403,404].includes(e.status)){
   closed=true;task=null;guide=null;if(dialog.open)dialog.close();await Q.save(link,{closed:true});
  }else {offline=true;raised=true;if(!task)last=-1}
 }
 if(task&&!guide)guide=task.initial;
 paint();return !raised;
}
const background=()=>reg?.sync?.register('alnaseem-movement-sync').catch(()=>{});
async function sync(force=false){
 if(!key||!link?.startsWith(prefix))return;
 if(syncing){again=true;return syncing}
 syncing=(async()=>{
  await recent();
  if(!navigator.onLine){offline=true;paint();return}
  try{if(history.some(r=>r.state==='pending'||(force&&r.state==='blocked'))){await Q.flush(link,force);await recent();last=0}}
  catch{offline=true;background();await recent()}
  if(force||Date.now()-last>30000||offline)await refresh();
 })().catch(()=>msg(t('failed'),true)).finally(()=>{
  syncing=null;if(again){again=false;sync()}
 });
 return syncing;
}
function displayPot(v){
  v=canonical(v);
  if(U.productionCode(v))return t('productionType',v);
  if(U.area({pot:v}))return codes[lang]==='ar'?'م²':'m²';
  const pot=/^مركن (\d+(?:\.\d+)?)$/.exec(v),bag=/^كيس (\d+(?:\.\d+)?) لتر$/.exec(v);
  return pot?t('potType','M'+pot[1]):bag?t('bagType','K'+bag[1]):v;
}
function setUnit(r,area){
  r.pot=area?U.areaUnit:'';r.spec=area?'area':'';
  r.diameter=r.height='';delete r.area;
  delete r.pickKind;delete r.otherType;delete r.sizeQuery;
  if(area)r.name=U.turf;
}
// Phonetic spelling is for display only. Keep the original name and SKU on the row.
const displayName=name=>name?plantText(name,codes[lang]):'';
const branchLabel=a=>[displayName(a.name),displayPot(a.pot),a.productId,a.serial,a.barcode,a.plot].filter(Boolean).join(' · ');
const itemLabel=(a,fallback)=>a?.retail?branchLabel(a):displayName(a?.name||fallback);
const displaySpec=a=>spec({...a,pot:displayPot(a.pot)});
const initial=(name='')=>({name,pot:'',height:'',diameter:'',spec:'',barcode:'',plot:'',qty:''});
function node(tag,cls,text){
  const e=document.createElement(tag);if(cls)e.className=cls;
  if(text!==undefined)e.textContent=text;return e;
}
function button(cls,text,fn){
  const btn=node('button',cls,text);btn.type='button';btn.onclick=fn;return btn;
}
const draftKey=linkKey('draft');
const fresh=()=>({...initial(),photos:[],note:'',target:{pot:'',name:''}});
// Matching names repeatedly must not rebuild the whole guide for each product.
let plantGuide,plantTask;
function getPlantTask(){
 if(!plantTask||plantGuide!==guide){
  plantGuide=guide;
  plantTask={rows:[],hiddenPlants:guide?.hiddenPlants,plantLabels:guide?.plantLabels,
   plants:[...new Set([...(guide?.items||[]),...(guide?.catalog||[])].filter(a=>!a.retail).map(a=>a.name))]};
 }
 return plantTask;
}
const context={sheet,getRows:()=>rows,getLang:()=>codes[lang],go,dirty,draw,getTask:getPlantTask};
initPlants(context);setupSmart(context);
function dirty(){
 if(!kind||sending)return;
 totals();msg();
 const current=++generation;
 writes=writes.then(async()=>{
  if(current!==generation||!kind)return;
  const box=await seal(key,draftKey,{kind,rows,special,editing});
  await Q.save(draftKey,box);
  if(current===generation)q('#memory').textContent=t('saved');
 }).catch(()=>msg(t('failed'),true));
}
let generation=0;
function busy(n){
 processing+=n;
 for(const b of document.querySelectorAll('#send,#back,#add,.remove,.languages button'))b.disabled=!!processing||sending;
 totals();
}
function totals(){
 const sum=area=>U.fmt(U.round(rows.reduce((n,r)=>n+(U.area(r)===area?Number(digits(r.qty))||0:0),0)));
 q('#total').textContent=kind==='photoReply'||!rows.some(r=>+r.qty>0)?'':[rows.some(r=>!U.area(r))&&sum(false),rows.some(U.area)&&sum(true)+' m²'].filter(Boolean).join(' · ');
 q('#send').textContent=kind==='photoReply'?t(rows[0]?.photos.length?'sendPhotos':'unavailable'):t('send');
}
function go(i,k='qty'){
 if(editing!==i){editing=i;draw()}
 const el=q('[data-row="'+i+'"] [data-key="'+k+'"]');
 if(el){el.focus({preventScroll:true});el.scrollIntoView({block:'nearest'})}
}
function field(r,i,k,max,caption=k){
 const label=node('label',k,t(caption)),input=node('input');
 input.type='text';input.maxLength=max;input.value=r[k]||'';
 input.dataset.key=k;input.setAttribute('aria-label',t(caption)+' · '+(i+1));
 const numeric=['qty','height','diameter','newDia','newHeight'].includes(k);
 input.dir=numeric?'ltr':'auto';
 if(numeric)input.inputMode=k==='qty'&&!U.area(r)?'numeric':'decimal';
 if(k==='qty')input.placeholder='0';
 if(k==='plot')input.placeholder=t('optional');
 input.oninput=()=>{
  // The plant picker owns the search text and dispatches the canonical choice.
  if(k!=='name'){
   const value=numeric?digits(toASCII(input.value)):toASCII(input.value);
   if(value!==input.value)input.value=value;
  }
  if(k==='name'&&U.isTurf(input.value)!==U.area(r)){
   if(r.qty&&!window.confirm(t('newUnit'))){input.value=r.name;return}
   r.qty='';r.barcode='';setUnit(r,U.isTurf(input.value));
   if(U.area(r))input.value=U.turf;
   input.closest('article').resetUnit();
  }
  if(k==='name'&&input.value!==r.name)r.barcode='';
  r[k]=input.value;input.removeAttribute('aria-invalid');dirty();
  if(k!=='name'&&!allowedEntry(input.value)){
   input.setAttribute('aria-invalid','true');msg(entryMessage(codes[lang]),true);
  }
 };
 label.append(input);return label;
}
function branchMatches(products,value){
 const query=fold(toASCII(value));
 if(!query)return products.slice(0,12);
 // An exact product number must still be visible when many numbers share a prefix.
 const exact=[],other=[];
 for(const a of products){
  const ids=[a.productId,a.serial,a.barcode];
  if(ids.some(id=>fold(toASCII(id))===query))exact.push(a);
  else if(other.length<12&&(fold(toASCII([a.name,a.pot,...ids,a.plot].filter(Boolean).join(' · '))).includes(query)||plantMatches(a.name,query)))other.push(a);
  if(exact.length===12)break;
 }
 return exact.concat(other).slice(0,12);
}
function card(r,i,sizes){
 const item=node('article','entry');item.dataset.row=i;
 const number=node('bdi','number',i+1);
 if(i!==editing){
  item.className='done is-compact';
  const compact=button('row-compact','',()=>{editing=i;draw()});
  const brief=node('span','brief',itemLabel(r));
  brief.append(node('small','',displaySpec(r)));
  compact.append(number,brief,node('bdi','',qty(r.qty,r)),node('span','brief-edit',t('editRow')));
  item.append(compact);return item;
 }
 const head=node('div','heading');
 head.append(number,node('span','row-state',t('working')));
 if(rows.length>1)head.append(button('remove',t('remove'),()=>{
  if((r.name||r.qty||r.photos.length)&&!confirm(t('deleteQuestion')))return;
  rows.splice(i,1);editing=Math.min(i,rows.length-1);draw();dirty();
 }));
 const opts={r,i,rows,sizes,lang:codes[lang],t,field,displayPot,dirty};
 const fields=node('div','fields'),split=node('div','split measure-count'),extra=node('div','row-extra');
 const quantity=field(r,i,'qty',15),plot=field(r,i,'plot',34);
 const line=node('div','plot-line'),details=node('details'),dims=node('div','dims');
 item.append(head,fields,split,line,extra);
 // Keep branch SKUs separate from the plant/grade chooser. A retail
 // product can have no pot, or share a name with another product.
 const products=(guide.items||[]).filter(a=>a.retail);
 if(kind!=='receive'&&!r.retail&&products.length&&!['growth','repot'].includes(kind)){
  const panel=node('details'),search=node('input'),results=node('div','plant-options');
  const caption=t('name')+' / '+t('barcode');
  panel.open=!r.name&&products.length===guide.items.length;
  search.type='search';search.placeholder=caption;search.setAttribute('aria-label',caption);
  const show=()=>{
   const matches=branchMatches(products,search.value);
   results.replaceChildren(...matches.map(a=>button('plant-size',branchLabel(a),()=>{
    Object.assign(r,initial(),slim(a),{plot:a.plot||''});
    draw();dirty();go(i);
   })));
   if(!matches.length)results.append(node('span','',t('enterName')));
  };
  panel.ontoggle=()=>{if(panel.open)show()};
  search.oninput=show;
  panel.append(node('summary','',caption),search,results);fields.append(panel);
  if(panel.open)show();
 }
 if(kind==='receive'||r.retail){
  item.dataset.stage=4;
  if(r.retail&&kind!=='receive'){
   fields.append(node('strong','',branchLabel(r)),button('plant-change',t('change'),()=>{
    delete r.retail;delete r.productId;delete r.serial;delete r.localId;
    Object.assign(r,initial());draw();dirty();
   }));
  }else
  fields.append(node('strong','',special.item.retail?branchLabel(special.item):displayName(special.item.name)+' · '+displaySpec(special.item)),node('small','',special.site+' · '+t('remaining')+' '+qty(special.qty,r)));
  split.append(quantity);
 }else{
  const newVessel=()=>guardPicker(containerPicker,{...opts,onPick(){
   go(i,item.querySelector('.diameter').hasSuggestions&&!r.diameter?'diameter':'qty');
  }});
  const picker=guardPicker(plantPicker,opts),hints=node('div','plant-sizes');
  let vessel=newVessel();
  function shortcuts(){
   hints.replaceChildren();hints.hidden=true;
   if(!r.name||r.pot||U.area(r))return;
   const available=[...(guide.items||[]),...(guide.catalog||[])].filter(a=>!a.retail&&a.pot&&fold(a.name)===fold(r.name));
   for(const a of available.slice(0,4)){
    hints.hidden=false;
    const b=button('plant-size','',()=>{
     r.barcode=a.barcode||'';r.plot=a.plot||'';
     plot.querySelector('input').value=r.plot;
     vessel.useSize(a);go(i);dirty();
    });
    const badge=sizeIcon(a.pot);if(badge)b.append(badge);
    b.append(node('bdi','',spec({...a,pot:badge?'':displayPot(a.pot)})));
    b.setAttribute('aria-label',displaySpec(a));hints.append(b);
   }
  }
  picker.append(hints);fields.append(picker,vessel);
  split.append(diameterPicker(opts),quantity);
  dims.append(field(r,i,'height',10),field(r,i,'barcode',32));
  const steps=()=>{
   item.dataset.stage=!r.name.trim()?1:U.area(r)?4:!vessel.classList.contains('sizing')&&!vessel.classList.contains('picked')?2:
    !r.pot||!vessel.classList.contains('picked')?3:4;
   if(r.pot||!r.name)hints.hidden=true;
  };
  item.resetUnit=()=>{
   const replacement=newVessel();vessel.replaceWith(replacement);vessel=replacement;
   item.querySelector('.diameter').replaceWith(diameterPicker(opts));
   for(const field of dims.querySelectorAll('input'))field.value='';
   quantity.querySelector('input').value='';units();steps();
  };
  item.addEventListener('input',steps);
  item.addEventListener('plant-step',()=>{steps();shortcuts()});
  item.addEventListener('picked',steps);
  shortcuts();steps();
 }
 function units(){
  const area=U.area(r),control=quantity.querySelector('input');
  item.classList.toggle('surface',area);
  control.inputMode=area?'decimal':'numeric';control.maxLength=area?15:10;
  const caption=t(area?'areaQty':'qty');
  control.setAttribute('aria-label',caption);quantity.replaceChildren(caption,control);
  for(const el of item.querySelectorAll('.pot-picker,.diameter,.height'))el.hidden=area;
  for(const [cls,num] of [['.plant-picker label',1],['.pot-label',2],['.vessel-size',3],['.diameter-label',3],['.qty',area?2:4]]){
   const el=item.querySelector(cls);if(!el||kind==='receive')continue;
   el.classList.add('step-title');el.querySelector('.step-no')?.remove();
   const badge=node('span','step-no',num);badge.setAttribute('aria-hidden','true');el.prepend(badge);
  }
 }
 units();line.append(plot);
 if(kind==='loss'||kind==='issue')line.append(field(r,i,'note',160,'reason'));
 else dims.append(field(r,i,'note',160));
 if(kind==='transfer'){
  const label=node('label','',t('toSite')),select=node('select');select.dataset.key='toSite';
  for(const s of ['',task.site,...(guide.sites||[])]){
   const option=node('option','',s===task.site?t('same'):s||'—');
   option.value=s;select.append(option);
  }
  select.value=r.toSite||'';select.onchange=()=>{r.toSite=select.value;dirty()};
  label.append(select);line.append(label,field(r,i,'toPlot',34));
 }
 if(kind==='growth'){
  const next=node('div','dims next');
  next.append(node('strong','',t('target')),field(r,i,'newDia',10,'diameter'),field(r,i,'newHeight',10,'height'));
  line.append(next);
 }
 if(kind==='repot'){
  const next=node('div','next');
  const vessel=guardPicker(containerPicker,{...opts,r:r.target,i:i+rows.length,onPick:dirty});
  next.append(node('strong','',t('newPot')),vessel);line.append(next);
 }
 details.append(node('summary','',t('dimensions')),dims);
 extra.append(choosePhotos(r.photos,t,dirty,busy),details);
 return item;
}
function draw(){
 const open=!!kind;
 sheet.hidden=!open;q('#choose').hidden=q('#requests').hidden=q('#incoming').hidden=open;
 q('#recent').hidden=open||!history.length;
 list.replaceChildren();if(!open)return;
 q('#title').textContent=t(kind);q('#add').hidden=!!special;
 if(kind==='photoReply'){
  const box=node('div','panel');
  box.append(node('b','',t(special.type)+' · '+displayName(special.name)+' · '+U.fmt(special.qty)),node('p','',special.note),
   choosePhotos(rows[0].photos,t,dirty,busy));list.append(box);
 }else{
  const sizes=[...(guide.items||[]),...(guide.catalog||[])].map(a=>[a.name,a.pot,a.diameter]);
  list.append(...rows.map((r,i)=>card(r,i,sizes)));
 }
 totals();
}
function begin(type,value){
 if(kind||closed||!task)return;
 kind=type;editing=0;special=value||null;rows=[fresh()];
 if(type==='receive')Object.assign(rows[0],value.item,{qty:String(value.qty),plot:value.toPlot||''});
 msg();draw();q('#memory').textContent='';
}
q('#home').addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled||kind||!task)return;
 if(b.dataset.act)begin(b.dataset.act);
 if(b.dataset.in)begin('receive',guide.incoming[+b.dataset.in]);
 if(b.dataset.ticket)begin('photoReply',guide.requests.find(v=>v.ticket===b.dataset.ticket));
});
function clear(){
 generation++;kind='';special=null;rows=[];pending=[];editing=0;draw();paint();
}
q('#back').onclick=async()=>{
 if(processing||sending)return;
 if(rows.some(r=>r.photos.length||r.note||(!special&&(r.name||r.qty)))&&!confirm(t('discard')))return;
 clear();msg();
 writes=writes.then(()=>Q.save(draftKey,null)).catch(()=>msg(t('failed'),true));
};
const measure=s=>digits(s).replace(/\s*[-–]\s*/g,'–');
// Validate new text before queuing, without rewriting a saved draft or issued labels.
function movementInput(row,options,fail){
 const read=(key,value,known=false)=>{
  if(known)return value;
  if(!allowedEntry(value))fail(key,'entry');
  return toASCII(value);
 };
 const r={...row,qty:digits(read('qty',row.qty)),note:read('note',row.note)};
 const assignedPlot=row.plot&&(kind==='receive'?special.toPlot===row.plot:(guide.items||[]).some(a=>a.plot===row.plot&&a.name===row.name));
 r.plot=read('plot',row.plot,assignedPlot);
 if(kind==='transfer')r.toPlot=read('toPlot',row.toPlot);
 if(kind==='receive'||r.retail)return r;
 for(const k of ['name','pot','barcode']){
  const known=r[k]&&options.some(a=>a[k]===r[k]&&(k!=='barcode'||a.name===r.name));
  r[k]=read(k,r[k],known);
 }
 for(const k of ['diameter','height','newDia','newHeight'])if(r[k])r[k]=read(k,r[k]);
 if(kind==='repot'){
  const pot=r.target.pot;
  r.target={...r.target,pot:read('target',pot,options.some(a=>a.pot===pot))};
 }
 return r;
}
function prepare(r,i){
 const at=new Date().toISOString();
 function fail(k,msgKey='invalid'){
  if(editing!==i){editing=i;draw()}
  msg(msgKey==='entry'?entryMessage(codes[lang]):t(msgKey),true);
  const el=q('[data-row="'+i+'"] '+(k==='target'?'.next [data-key="pot"]':'[data-key="'+k+'"]'));
  if(el){
   const details=el.closest('details');
   if(details)details.open=true;
   el.setAttribute('aria-invalid','true');
   if(k==='name')el.closest('.plant-picker')?.editPlant();else el.focus();
  }
  q('#status').scrollIntoView({block:'nearest'});throw Error('invalid');
 }
 if(kind==='photoReply')return {type:kind,at,ticket:special.ticket,parent:special.id,label:special.name,photos:r.photos,unavailable:!r.photos.length};
 const options=[...(guide.items||[]),...(guide.catalog||[])].filter(a=>!a.retail);
 r=movementInput(r,options,fail);
 if(!r.name.trim())fail('name','enterName');
 if(!r.retail&&!r.pot&&kind!=='receive')fail('pot','enterPot');
 if(!U.validQty(r.qty,U.area(r))||+r.qty<=0)fail('qty',U.area(r)?'enterArea':'enterQty');
 if(['loss','issue'].includes(kind)&&!r.note.trim())fail('note','reason');
 if(kind==='transfer'&&!r.toSite)fail('toSite','toSite');
 if(kind==='receive'&&+r.qty>special.qty)fail('qty');
 const item=r.retail?slim(r):{name:r.name,pot:r.pot,barcode:r.barcode,diameter:measure(r.diameter),height:measure(r.height)};
 const sameGrade=a=>['name','pot','diameter','height'].every(k=>fold(item[k])===fold(a[k]));
 const tracked=options.filter(sameGrade);
 if(!r.retail&&r.barcode&&options.some(a=>a.barcode===r.barcode&&!sameGrade(a)))item.barcode='';
 if(!r.retail&&!item.barcode&&tracked.length===1)item.barcode=tracked[0].barcode||'';
 const p={type:kind,at,item,qty:+r.qty,plot:r.plot,note:r.note};
 if(kind==='transfer')Object.assign(p,{toSite:r.toSite,toPlot:r.toPlot});
 if(kind==='receive')p.transfer=special.id;
 if(kind==='growth')p.toItem={...item,diameter:measure(r.newDia)||item.diameter,height:measure(r.newHeight)||item.height,barcode:''};
 if(kind==='repot')p.toItem={...item,pot:r.target.pot,barcode:''};
 let data;
 try{
  for(const v of [item.diameter,item.height])if(v&&!/^\d+(\.\d+)?(–\d+(\.\d+)?)?$/.test(v))throw Error();
  data=normalize({...task,initial:guide},p);
 }catch{fail(kind==='growth'?'newDia':kind==='transfer'?'toPlot':'qty')}
 if(kind==='receive')Object.assign(data,{version:special.version,label:item.name});
 return {...data,photos:r.photos};
}
q('#add').onclick=()=>{
 if(processing||sending)return;
 try{prepare(rows[editing],editing)}catch{return}
 editing=rows.length;rows.push(fresh());draw();dirty();
 list.lastElementChild.scrollIntoView({block:'start'});
};
sheet.onsubmit=e=>{
 e.preventDefault();
 if(processing||sending||!task||closed)return;
 try{pending=rows.map(prepare)}catch{return}
 const id=a=>JSON.stringify({...a,at:null,photos:null});
 const seen=new Set(history.filter(r=>Date.now()-Date.parse(r.data.at)<60000).map(r=>id(r.data)));
 let duplicate=false;
 for(const a of pending){if(seen.has(id(a)))duplicate=true;seen.add(id(a))}
 if(duplicate&&!confirm(t('repeat')))return;
 dialog.querySelector('h2').textContent=q('#send').textContent+(document.documentElement.dir==='rtl'?'؟':'?');
 q('#summary').innerHTML=pending.map((a,i)=>'<p>'+t(kind)+' · '+h(itemLabel(a.item,a.label))+(a.qty?' · '+qty(a.qty,rows[i]):'')+(a.toSite?(document.documentElement.dir==='rtl'?' ← ':' → ')+h(a.toSite):'')+'</p>').join('');
 dialog.showModal();
};
q('#cancel').onclick=()=>dialog.close();
dialog.oncancel=e=>{if(sending)e.preventDefault()};
q('#save').onclick=async()=>{
 if(sending||processing||!task||closed||!pending.length)return;
 sending=true;q('#cancel').disabled=q('#save').disabled=true;
 try{
  await writes;
  const entries=[];
  for(const data of pending){
   const rid=randomId(),box=as64(await seal(key,linkKey('proposal',rid),data));
   entries.push({rid,link,box,v:2,state:'pending',time:Date.now()});
  }
  await Q.submit(entries,draftKey);
  dialog.close();clear();msg('✓ '+t('local'));
  background();sync();
 }catch{dialog.close();msg(t('failed'),true)}
 finally{sending=false;q('#cancel').disabled=q('#save').disabled=false}
};

async function start(){
 language(codes[lang]);
 if(!link?.startsWith(prefix)){closed=true;paint();return}
 key=await taskKey(creds[2]);
 if(navigator.serviceWorker){
  const sw=navigator.serviceWorker;
  sw.register('./sw.js',{scope:'./',updateViaCache:'none'}).then(()=>sw.ready).then(r=>{
   reg=r;ready=true;paint();background();
  }).catch(()=>{});
  sw.addEventListener('message',e=>{if(e.data==='move-sync')recent().catch(()=>{})});
 }
 const cache=await Q.load(link);
 if(cache?.closed)closed=true;
 if(cache?.box){
  try{
   task=await unseal(key,linkKey('task'),cache.box);prepared=true;
   const hints=await Q.load(link+'/guide');
   guide=hints?await unseal(key,linkKey('guide'),hints):task.initial;
  }catch{closed=true;paint();return}
 }
 await sync(true);
 if(!task||kind)return;
 try{
  const saved=await Q.load(draftKey);
  if(saved&&!kind){
   const draft=await unseal(key,draftKey,saved);
   if(!kind&&task){
    if(draft.kind==='photoReply'&&!guide.requests?.some(a=>a.ticket===draft.special.ticket&&!a.answered))return;
    ({kind,rows,special,editing}=draft);draw();
   }
  }
 }catch{msg(t('failed'),true)}

}
q('#retry').onclick=()=>sync(true);
window.addEventListener('hashchange',()=>location.reload());
for(const event of ['online','pageshow','focus'])addEventListener(event,()=>sync());
addEventListener('offline',()=>{offline=true;paint()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden&&navigator.onLine)sync()},16000);
start().catch(()=>msg(t('failed'),true));
