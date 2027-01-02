// Private manager module. Only the active branch list is ever sent to a worker.
// This register is stored in the encrypted, revision-checked decisions collection.
import {branchKey,acceptsSource,acceptsCatalog} from './count/branch-policy.js?v=1';
import {retailProducts} from './count/format.js?v=4.4.0';
export const keys=['khayf','sharai'];
export const titles={khayf:'الخيف',sharai:'الشرائع'};
export const recordId='z_n11_b_87c128fcd1b04e9b9214a6b5699a20be';
export const branchByName=branchKey;
const guard=(ok,message)=>{if(!ok)throw Error(message)};
const sku=p=>[p.productId,p.serial,p.name,p.barcode||''];
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
export function sourceFor(site,files,revisions){
 const key=branchKey(site),byKey=new Map(revisions.map(r=>[r.fileKey,r]));
 const available=files.filter(f=>{
  const meta=byKey.get('upload:'+f.id),list=f.products;
  if(!f.id||list?.version!==1||!Number.isSafeInteger(list.count)||list.count<=0||
    meta?.archived||(meta?.cat||f.cat)!=='تشغيل'||!(/\.csv$/i.test(f.name)))return false;
  // Old shared documents remain readable as documents. Only their own
  // branch may use them as a fallback until its first separate import.
  const selected=list.site===site||key&&key===branchKey(list.site);
  return (selected||Array.isArray(list.sites)&&list.sites.includes(site))&&acceptsSource(site,list.source);
 });
 return available.sort((a,b)=>Number(!!b.products.site)-Number(!!a.products.site)||
  String(b.created).localeCompare(String(a.created))||String(b.id).localeCompare(String(a.id)))[0];
}
export function validateList(site,list){
 guard(list&&acceptsSource(site,list.source)&&list.products?.length&&acceptsCatalog(site,list.products),
  'تحقق من أن ملف المنتجات يخص مشتل '+site+'.');
 const products=retailProducts(list.products);
 guard(products.every(p=>p.productId)&&(!list.count||list.count===products.length),'راجع أرقام دفترة وتسلسل المنتجات.');
 return {products,source:list.source,count:products.length,version:1};
}
export function csvFile(key,list){
 const field=v=>'"'+String(v).replaceAll('"','""')+'"';
 const columns=['رقم المنتج','الاسم','الرقم التسلسلي','الرقم التعريفي للفرع'];
 const barcode=list.products.some(p=>p.barcode);
 if(barcode)columns.push('الباركود');
 const rows=list.products.map(p=>[p.productId,p.name,p.serial,list.source,...(barcode?[p.barcode]:[])]);
 return new File(['\uFEFF'+[columns,...rows].map(r=>r.map(field).join(',')).join('\r\n')+'\r\n'],
   'منتجات-دفترة-'+titles[key]+'.csv',{type:'text/csv'});
}
const index=(data,key)=>new Map(data[key].map(p=>[p.productId,p]));
export function directoryData(lists,record){
 const data={khayf:lists.khayf?.products||[],sharai:lists.sharai?.products||[],rev:record?.rev||0};
 const k=index(data,'khayf'),s=index(data,'sharai');
 if(record)guard(record.kind==='productLinks'&&Array.isArray(record.decisions),'تعذر قراءة قرارات المشرف.');
 data.decisions=(record?.decisions||[]).map(r=>{
  const left=k.get(r.khayfId),right=s.get(r.sharaiId);
  const stale=!left||!right||!same(r.left,sku(left))||!same(r.right,sku(right));
  return {...r,stale};
 });
 return data;
}
export function replacementsFor(data,key){
 const [own,other]=key==='khayf'?['khayf','sharai']:['sharai','khayf'];
 const a=index(data,own),b=index(data,other),map=new Map(),taken=new Set();
 for(const d of data.decisions){
  if(d.status!=='approved'||d.stale)continue;
  const from=b.get(d[other+'Id']),to=a.get(d[own+'Id']);
  guard(from&&to&&!map.has(from.productId)&&!taken.has(to.productId),'راجع الربط المكرر في دليل المنتجات الموحد.');
  taken.add(to.productId);
  map.set(from.productId,{from,to,unifiedId:d.unifiedId});
 }
 return map;
}
// All decisions share a revision so simultaneous approvals cannot allocate one
// Daftra number to multiple products. Stale definitions require fresh approval.
export function decidePair(data,previous,change,by,updated,token){
 const {khayfId,sharaiId,status}=change;
 guard(by&&['approved','rejected','pending'].includes(status),'لا يمكن حفظ القرار.');
 const k=index(data,'khayf').get(khayfId),s=index(data,'sharai').get(sharaiId);
 guard(k&&s,'تغير الصنف. حدث الدليل وراجع الأرقام.');
 const decisions=previous?.decisions||[];
 const matches=d=>d.khayfId===khayfId&&d.sharaiId===sharaiId;
 const prior=decisions.find(matches);
 guard(status!=='pending'||prior,'حدث قرارات الربط أولا.');
 if(status==='approved')guard(!data.decisions.some(d=>d.status==='approved'&&!d.stale&&!matches(d)&&
   (d.khayfId===khayfId||d.sharaiId===sharaiId)),'الرقم مرتبط بصنف آخر. ألغ الربط السابق أولا.');
 const serial=(previous?.serial||0)+Number(status==='approved'&&!prior?.unifiedId);
 const unifiedId=prior?.unifiedId||(status==='approved'?'NS'+String(serial).padStart(4,'0'):'');
 const next={khayfId,sharaiId,status,by,updated,unifiedId,left:sku(k),right:sku(s)};
 return {kind:'productLinks',id:recordId,updated,token,serial,decisions:[...decisions.filter(d=>!matches(d)),next],
  history:prior?[...(previous.history||[]),prior]:previous?.history||[]};
}
export function parsePair(obj){
 guard(obj&&Object.keys(obj).length===2&&keys.every(key=>obj[key]),'اختر ملف دليلي المشاتل الخاص بالنسيم.');
 return Object.fromEntries(keys.map(key=>[key,validateList(titles[key],obj[key])]));
}
export function importDialog({show,active,readSheet,commit}){
 return new Promise(resolve=>{
  const dialog=show('تحديث قوائم دفترة',`<form class="d7-form" autocomplete="off">
   <p>اختر ملف الدليلين، أو ملف دفترة لكل مشتل. تبقى المستندات السابقة محفوظة. لا تتغير الكميات أو قرارات الجرد.</p>
   <label>ملف الدليلين أو ملفات دفترة<input type="file" name="files" accept=".json,.xlsx,.csv" multiple required></label>
   <div role="status"></div><button type="submit" class="d7-primary" disabled>حفظ وتحديث الروابط القديمة</button></form>`);
  const form=dialog.querySelector('form'),input=form.elements.namedItem('files'),status=form.querySelector('[role=status]'),button=form.querySelector('[type=submit]'),quit=dialog.querySelector('.d7-close');
  let selected,done=false,generation=0;
  dialog.addEventListener('close',()=>{if(!done)resolve(false)},{once:true});
  input.onchange=async()=>{
   const n=++generation;selected=null;button.disabled=true;
   const files=Array.from(input.files);
   status.textContent='جار التحقق من ملفات دفترة…';
   try{
    guard(files.length&&files.length<=2&&files.every(f=>f.size&&f.size<3*1024*1024),'اختر ملف الدليلين أو ملفا لكل فرع.');
    let result={};
    if(files.length===1&&/\.json$/i.test(files[0].name))result=parsePair(JSON.parse(await files[0].text()));
    else for(const file of files){
     const list=await readSheet(file);
     const key=branchKey(list?.source)||(list?.source==='الراشدية'?'sharai':'');
     guard(key&&!result[key],'راجع معرف الفرع. اختر تصدير المنتجات لكل مشتل من دفترة.');
     result[key]=validateList(titles[key],list);
    }
    if(n!==generation||!dialog.open)return;
    selected=result;
    status.textContent=Object.entries(result).map(([key,list])=>titles[key]+' ('+list.source+') '+list.count.toLocaleString('en-US')+' منتج').join('، ');
    button.disabled=false;
   }catch(e){if(n===generation)status.textContent=/[ء-ي]/.test(e.message)?e.message:'تعذر قراءة الملف. تأكد من اختيار دليل المنتجات.'}
  };
  form.onsubmit=async e=>{
   e.preventDefault();if(!active()||button.disabled||!selected)return;
   input.disabled=quit.disabled=button.disabled=true;dialog.oncancel=e=>e.preventDefault();
   status.textContent='جار حفظ القوائم وتحديث الروابط…';
   try{
    const outcome=await commit(selected);
    done=true;dialog.close();resolve(outcome);
   }catch(e){
    status.textContent=/[ء-ي]/.test(e.message)?e.message:'تعذر تحديث الدليل. تحقق من الاتصال ثم حدث القائمة.';
    input.disabled=quit.disabled=button.disabled=false;dialog.oncancel=null;
   }
  };
 });
}
