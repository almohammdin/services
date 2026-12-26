import './queue.js?v=1';
import {actions,day,digits,fold,esc as h,spec,normalize,prefix} from './model.js?v=1';
import {languages,dictionary,paths} from './words.js?v=1';
import * as U from '../count/units.js?v=3.7.0';
import {randomId,taskKey,seal,unseal,as64,from64} from '../count/format.js?v=3.7.0';
import {lookupPlant} from '../count/plant-data.js?v=3';
const q=s=>document.querySelector(s),Q=self.moveQueue,dialog=q('dialog');
const creds=/^#([a-f0-9]{64})\.([a-f0-9]{64})$/.exec(location.hash),link=creds?.[1];
const codes=['ar','en','ur','bn','am'];
let lang=0,task,key,guide,prepared=false,ready=false,offline=true,closed=false,history=[],syncing,last=0,reg,again=false;
try{lang=Math.max(0,codes.indexOf(localStorage.getItem('movement-language')))}catch{}
const t=k=>dictionary[k]?.split('|')[lang]||k;
const msg=(s='',bad=false)=>{q('#status').textContent=s;q('#status').classList.toggle('warn',bad)};
const icon=k=>'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="'+paths[k]+'"/></svg>';
function language(){
 document.documentElement.lang=codes[lang];document.documentElement.dir=[0,2].includes(lang)?'rtl':'ltr';
 q('h1').textContent=t('title');q('#back').textContent=t('back');q('#retry').textContent=t('retry');
 q('#language').innerHTML=languages.map((s,i)=>'<option value="'+i+'" '+(i===lang?'selected':'')+'>'+s+'</option>').join('');
 q('#menu').innerHTML=actions.map(k=>'<button data-act="'+k+'">'+icon(k)+t(k)+'</button>').join('');
}
q('#language').onchange=e=>{
 lang=+e.target.value;try{localStorage.setItem('movement-language',codes[lang])}catch{}
 language();msg();paint();
};
const stateName=r=>r.state==='sent'?t('sent'):r.state==='blocked'?t('stopped'):t('wait');
const linkKey=(k,id)=>k+'/'+link+(id?'/'+id:'');
const time=at=>new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Riyadh',day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(at));
const qty=(value,it)=>U.fmt(value)+(U.area(it)?' m²':'');
function paint(){
 const pending=history.filter(r=>r.state!=='sent'),blocked=pending.some(r=>r.state==='blocked');
 const off=offline||!navigator.onLine;
 q('#sync').classList.toggle('warn',off||blocked||!!pending.length||closed);
 q('#sync span').innerHTML=(closed?t('closed'):!task?(navigator.onLine&&!last?t('loading'):t('first')):(off?t('offline'):t('online'))+' · '+(ready&&prepared?t('ready'):t('keep')))+(pending.length?'<b>'+pending.length+' · '+(blocked?t('stopped'):t('wait'))+'</b>':'');
 if(!pending.length&&history.length&&q('#status').textContent.includes(t('local')))msg('✓ '+t(history[0].data.type)+' · '+U.fmt(history[0].data.qty)+' · '+t('sent'));
 q('#retry').hidden=false;q('#home').hidden=!task||closed;
 q('#identity').innerHTML=!task?'':'<b>'+h(task.site)+'</b><span>'+h(task.worker)+'</span>';
 const incoming=guide?.incoming||[];
 q('#incoming').innerHTML=!incoming.length?'':'<h2>'+t('incoming')+'</h2>'+incoming.map((v,i)=>{
  const waiting=history.some(r=>r.data.transfer===v.id&&r.data.version===v.version);
  return '<button class="row" data-in="'+i+'" '+(waiting?'disabled':'')+'><span>'+h(v.item.name)+' · '+qty(v.qty,v.item)+'<small>'+h(v.site)+' · '+h(spec(v.item))+' · '+h(v.date)+'</small></span><b>'+t(waiting?'already':'receive')+'</b></button>';
 }).join('');
 q('#recent').innerHTML=history.length?'<h2>'+t('history')+'</h2><small>'+t('posting')+'</small>'+history.filter((r,i)=>i<10||r.state!=='sent').map(r=>{
  const a=r.data;
  return '<div class="row"><span>'+t(a.type)+' · '+h(a.item?.name||a.label)+'<small>'+h(spec(a.item||{}))+' '+h(a.plot)+' '+h(a.toSite)+' '+h(a.toPlot)+'</small><small>'+time(a.at)+'</small></span><b>'+qty(a.qty,a.item)+'<small>'+stateName(r)+'</small></b></div>';
 }).join(''):'';
}
async function recent(){
 const rows=(await Q.list(link)).sort((a,b)=>b.time-a.time);
 const old=rows.filter(r=>r.state==='sent').slice(80);
 if(old.length)await Q.prune(old);
 history=await Promise.all(rows.filter(r=>!old.includes(r)).map(async r=>({...r,data:await unseal(key,linkKey('move',r.rid),from64(r.box))})));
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
  if(force||Date.now()-last>60000||offline)await refresh();
 })().catch(()=>msg(t('failed'),true)).finally(()=>{
  syncing=null;if(again){again=false;sync()}
 });
 return syncing;
}
function pick(type){
 const incoming=['purchase','production','return'].includes(type);
 const arr=(guide?.items||[]).filter(x=>!['growth','repot'].includes(type)||!U.area(x));
 const options=incoming?[...arr,...(guide.catalog||[])]:arr;
 const body=q('#body');
 body.innerHTML=(guide.hasCount?'':'<small>'+t('noCount')+'</small>')+'<input autocomplete="off" type="search" id="find" placeholder="'+t('find')+'" aria-label="'+t('find')+'"><div id="matches"></div><button id="custom">'+t('other')+'</button>';
 const find=q('#find'),matches=q('#matches');
 let limit=15;
 const norm=s=>fold(s).replace(/[أإآ]/g,'ا').replace(/[ً-ْـ]/g,'').replace(/ة/g,'ه');
 function show(){
  const term=norm(find.value);
  let count=0,html='';
  for(const [i,it] of options.entries()){
   const photo=lookupPlant(it.name),native=photo?.aliases?.find(a=>/[A-Za-z]/.test(a));
   if(term&&!norm([it.name,it.barcode,spec(it),...(photo?.aliases||[])].join(' ')).includes(term))continue;
   if(++count>limit)break;
   const info=it.balance==null?'':'<small>'+t('available')+' · '+qty(it.balance,it)+'</small>';
   html+='<button type="button" class="row" data-item="'+i+'">'+(photo?'<img loading="lazy" src="../count/'+h(photo.src)+'" alt="">':'')+'<span>'+h(it.name)+(lang&&native?'<small>'+h(native)+'</small>':'')+'<small>'+h(spec(it))+'</small>'+info+'</span></button>';
  }
  matches.innerHTML=html+(count>limit?'<button id="more">'+t('more')+'</button>':'');
  matches.querySelectorAll('img').forEach(img=>img.onerror=()=>img.hidden=true);
 }
 show();find.oninput=()=>{limit=15;show()};
 matches.onclick=e=>{
  if(e.target.id==='more'){limit+=20;show();return}
  const b=e.target.closest('[data-item]');if(b)form(type,options[+b.dataset.item]);
 };
 q('#custom').onclick=()=>form(type,null,null,find.value);
 dialog.scrollTop=0;
}
const options=arr=>[...new Set(arr.filter(Boolean))].map(v=>'<option value="'+h(v)+'"></option>').join('');
const input=(name,title,value='',extra='')=>'<label>'+t(title)+'<input name="'+name+'" value="'+h(value)+'" '+extra+'></label>';
const dim='maxlength="10" dir="ltr" inputmode="decimal"';
function form(type,selected,shipment,typed=''){
 const rec=!!shipment,other=!selected,trans=type==='transfer',area=U.area(selected),reason=['loss','issue'].includes(type);
 const items=guide.items||[],pots=[...(guide.pots||[]),'مركن 30','مركن 40','كيس 5 لتر','P8','P25',U.areaUnit];
 const display=selected?'<div class="row"><span>'+h(selected.name)+'<small>'+h(spec(selected))+'</small></span>'+(rec?'<b>'+t('remaining')+' · '+qty(shipment.qty,selected)+'</b>':'<button id="change" type="button">'+t('change')+'</button>')+'</div>':'';
 const sizeFields=(item={})=>'<div class="pair">'+input('diameter','inch',item.diameter,dim)+input('height','height',item.height,dim)+'</div>';
 const destinations=[task.site,...(guide.sites||[]).filter(z=>z!==task.site)];
 q('#body').innerHTML='<form autocomplete="off">'+display+
  '<datalist id="pots">'+options(pots)+'</datalist><datalist id="plots">'+options(items.map(a=>a.plot))+'</datalist>'+
  (other?input('name','name',typed,'required maxlength="96"')+input('pot','pot','','required list="pots" maxlength="64"')+(type!=='growth'?sizeFields():'<div class="pair">'+input('oldDia','inch','',dim)+input('oldHeight','height','',dim)+'</div>'):'')+
  (type==='growth'?'<b>'+t('target')+'</b>'+sizeFields(selected||{}):'')+
  (type==='repot'?input('newPot','newPot','','required list="pots" maxlength="64"'):'')+
  (trans?'<label>'+t('toSite')+'<select name="toSite" required><option value="">—</option>'+destinations.map((s,i)=>'<option value="'+h(s)+'">'+(i?h(s):t('same'))+'</option>').join('')+'</select></label>':'')+
  input('qty',area?'meter':'qty',rec?shipment.qty:'','required inputmode="'+(area||other?'decimal':'numeric')+'" maxlength="15" dir="ltr" placeholder="0"')+
  (selected?.plot&&!rec?'':input('plot','plot',shipment?.toPlot||'','maxlength="34" list="plots"'))+
  (trans?input('toPlot','toPlot','','maxlength="34"'):'')+
  input('note',reason?'reason':'note','',(reason?'required ':'')+'maxlength="160"')+
  '<div id="error" role="alert"></div><button id="save" type="submit">'+t(rec?'receive':'save')+'</button></form>';
 const f=q('#body form'),get=n=>digits(f.elements.namedItem(n)?.value),measure=n=>get(n).replace(/\s*[-–]\s*/g,'–');
 q('#change')?.addEventListener('click',()=>pick(type));
 dialog.scrollTop=0;
 if(selected&&!rec)f.elements.namedItem('qty').focus();
 f.onsubmit=async e=>{
  e.preventDefault();
  const btn=q('#save');if(btn.disabled||!task||closed)return;
  btn.disabled=true;
  let data;
  try{
   const item=selected||{name:get('name'),pot:get('pot'),diameter:measure(type==='growth'?'oldDia':'diameter'),height:measure(type==='growth'?'oldHeight':'height')};
   if(other)for(const v of [item.diameter,item.height])if(v&&!/^\d+(\.\d+)?(–\d+(\.\d+)?)?$/.test(v))throw Error();
   if(!U.validQty(get('qty'),U.area(item)))throw Error();
   const p={type,at:new Date().toISOString(),item,qty:Number(get('qty')),note:get('note'),plot:rec?get('plot'):item.plot||get('plot')};
   if(trans)Object.assign(p,{toSite:get('toSite'),toPlot:get('toPlot')});
   if(type==='growth')p.toItem={...item,diameter:measure('diameter'),height:measure('height'),barcode:''};
   if(type==='repot')p.toItem={...item,pot:get('newPot'),barcode:''};
   if(rec){if(p.qty>shipment.qty)throw Error();p.transfer=shipment.id}
   data=normalize(task,p);
   if(rec)Object.assign(data,{version:shipment.version,label:item.name});
   const prev=history[0]?.data;
   const same=x=>JSON.stringify({...x,at:null});
   if(prev&&Date.now()-Date.parse(prev.at)<60000&&same(prev)===same(data)&&!confirm(t('repeat'))){btn.disabled=false;return}
  }catch{q('#error').textContent=t('invalid');btn.disabled=false;return}
  try{
   const rid=randomId(),box=as64(await seal(key,linkKey('move',rid),data));
   await Q.put({rid,link,box,state:'pending',time:Date.now()});
  }catch{q('#error').textContent=t('failed');btn.disabled=false;return}
  dialog.close();msg('✓ '+t(type)+' · '+U.fmt(data.qty)+' · '+t('local'));
  background();sync();
 };
}
q('#home').onclick=e=>{
 const b=e.target.closest('button');if(!b||!task||b.disabled)return;
 const type=b.dataset.act||'receive';msg();q('#title').textContent=t(type);
 dialog.showModal();
 if(type==='receive'){const a=guide.incoming[+b.dataset.in];form(type,a.item,a)}
 else pick(type);
};
q('#back').onclick=()=>dialog.close();
async function start(){
 language();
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
}
q('#retry').onclick=()=>sync(true);
window.addEventListener('hashchange',()=>location.reload());
for(const event of ['online','pageshow','focus'])addEventListener(event,()=>sync());
addEventListener('offline',()=>{offline=true;paint()});
document.addEventListener('visibilitychange',()=>{if(!document.hidden)sync()});
setInterval(()=>{if(!document.hidden&&navigator.onLine)sync()},16000);
start().catch(()=>msg(t('failed'),true));
