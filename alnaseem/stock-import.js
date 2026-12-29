// Encrypted files remain separate from counts. Only a user-selected batch can
// leave this dialog, either for the count form or as references for later review.
import {bedMatch,clean,sameFarm} from './farm-plan.js?v=6';
import {digits,esc,placeOf,isTrial} from './move/model.js?v=3';
import * as U from './count/units.js?v=3.7.0';

const names={name:'الصنف',qty:'الكمية',pot:'الوعاء',height:'الطول (سم)',diameter:'القطر (بوصة)',barcode:'الباركود',site:'الموقع',bed:'الحوض'};
const aliases={
 name:'الصنف|النوع|النبات|البند|الاسم|اسم|اسم النبات|اسم الصنف|اسم البند|اسم الشتلة|اسم الشجرة|الاسم العربي|الاسم الشائع|name|plant|plant name|item|item name|product|product name|species|variety|common name',
 qty:'الكمية|الكمية الفعلية|الكمية المتوفرة|العدد|العدد الفعلي|عدد|الكمية بالمتر المربع|عدد النباتات|عدد الشتلات|كمية|المساحة|الرصيد|الكمية الموجودة|qty|quantity|count|area|stock|stock quantity|actual count|actual qty|actual quantity',
 pot:'الوعاء|نوع الوعاء|الوعاء والمقاس|الوعاء او الوحدة|مقاس الوعاء|حجم الوعاء|الحاوية|المركن|نوع المركن|حجم المركن|مقاس المركن|الكيس|الاصيص|نوع الاصيص|pot|pot size|container|container size|container type|bag|bag size',
 height:'الطول|الارتفاع|الارتفاع الكلي|ارتفاع النبات|طول النبات|طول|ارتفاع|height|plant height|length|total height',
 diameter:'قطر الساق|القطر|قطر|قطر الجذع|سماكة الساق|stem ø|stem diameter|trunk diameter|diameter|caliper|stem caliper',
 barcode:'الباركود|باركود|الرمز الشريطي|رقم الباركود|barcode|bar code|ean|gtin',
 site:'الموقع|المزرعة|اسم المزرعة|اسم الموقع|الفرع|موقع|مزرعة|site|location|farm|farm name|site name|branch',
 bed:'الحوض|حوض|الحوض او القسم|رقم الحوض|اسم الحوض|القسم|القطاع|bed|bed no|bed number|bed name|bed or section|plot|section'
};
const titles=new Map();
for(const [key,options] of Object.entries(aliases))for(const name of options.split('|'))titles.set(clean(name),key);
const text=s=>String(s??'').trim();
const norm=s=>text(s).replace(/\s+/g,' ');
const short=s=>norm(s).length>50?norm(s).slice(0,49)+'…':norm(s);
const invalid=s=>/^[=@]|[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f\u202a-\u202e\u2066-\u2069]/.test(s);
const error=message=>{throw Error(message)};
const letter=n=>{let s='';for(n++;n>0;n=Math.floor((n-1)/26))s=String.fromCharCode(65+(n-1)%26)+s;return s};
const defaultKey=r=>JSON.stringify([r.name,r.pot,r.diameter,r.height].map(clean));
const headerOf=s=>{
 const matches=new Set();
 for(const v of String(s).split(/[\r\n|/]+/)){
  const key=clean(v).replace(/\s*[(（][^()（）]*[)）]\s*/g,' ').replace(/[-_:،.؛#]/g,' ')
   .replace(/\s+(?:سم|متر|بوصة|بوصه|م²|m²|m2|m|cm|inch|inches|in)$/i,'').replace(/\s+/g,' ').trim();
  if(titles.has(key))matches.add(titles.get(key));
 }
 return matches.size===1?[...matches][0]:'';
};
// The preview worker decodes whole sheets. Its pagination belongs to the
// preview UI, so no 24-row limit, HTML scraping, or duplicate parser is needed.
export function readSheets(bytes,ext,signal){
 if(!(bytes instanceof Uint8Array)||!bytes.length||!['xlsx','xlsm','xls','csv','tsv'].includes(ext))error('اختر ملف Excel أو CSV أو TSV صالحًا.');
 if(signal?.aborted)error('أُغلقت المراجعة.');
 return new Promise((resolve,reject)=>{
  const worker=new Worker(new URL('./reader.js?v=7',import.meta.url),{type:'module',name:'stock-review'});
  const cancel=()=>finish(null,'أُغلقت المراجعة.');
  const timer=setTimeout(()=>finish(null,'استغرقت القراءة وقتًا طويلًا. قسّم الملف إلى أجزاء أصغر.'),25000);
  function finish(sheets,message){
   clearTimeout(timer);worker.terminate();signal?.removeEventListener('abort',cancel);
   if(message)reject(Error(message));else resolve(sheets);
  }
  signal?.addEventListener('abort',cancel,{once:true});
  worker.onmessage=({data})=>{
   if(data?.error==='limit')finish(null,'تجاوز الملف حدود القراءة. قسّم الملف إلى أجزاء أصغر.');
   else if(!data?.sheets?.some(s=>!s.hidden&&s.rows?.length))finish(null,'لم أجد ورقة ظاهرة قابلة للقراءة. تحقق من الملف وترميزه وحمايته.');
   else finish(data.sheets);
  };
  worker.onerror=worker.onmessageerror=()=>finish(null,'تعذرت قراءة الجدول. تحقّق من الاتصال وصحة الملف.');
  try{const copy=new Uint8Array(bytes);worker.postMessage({ext,bytes:copy},[copy.buffer])}
  catch{finish(null,'تعذر تجهيز الملف للمراجعة.')}
 });
}

export async function versionOf(bytes){
 return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');
}
// The content digest acts as the immutable file version. Re-uploading the
// same file under another name must not bypass the approved-row check.
export const importRef=(version,sheet,n)=>JSON.stringify(['doc',version,sheet,n]);

export function headerPlan(sheet,number){
 let best=-1,header=number??0,map={};
 for(const row of (number==null?sheet.rows.slice(0,50):sheet.rows.filter(r=>r.n===number))){
  const found={};
  for(const [col,title] of row.items){
   const k=headerOf(title);if(k)found[k]=Object.hasOwn(found,k)?-1:col;
  }
  const score=Number('name' in found)*5+Number('qty' in found)*4+Object.keys(found).length;
  if(score>best&&(number!=null||'name' in found&&'qty' in found)){
   best=score;header=row.n;map=found;
  }
 }
 return {header,map};
}
function metadata(sheet,header){
 const meta={};
 for(const r of sheet.rows){
  if(r.n>=header)break;
  const cells=[...r.items].sort(([a],[b])=>a-b);
  for(let i=0;i<cells.length-1;i++){
   const key=headerOf(cells[i][1]),v=norm(cells[i+1][1]);
   if((key==='site'||key==='bed')&&v&&!headerOf(v))meta[key]=v;
  }
 }
 return meta;
}
function quantity(raw,area){
 const q=digits(raw);
 if(q==='∞')return {kind:'infinite',qty:raw};
 if(/^(?:\+|\d+(?:\.\d+)?\s*\+|\+\s*\d+(?:\.\d+)?)$/.test(q))return {kind:'plus',qty:raw};
 const value=/^\d{1,3}([,٬]\d{3})+(?:\.\d+)?$/.test(q)?q.replace(/[,٬]/g,''):q;
 if(U.validQty(value,area))return {kind:'exact',qty:value};
 return {kind:'unknown',qty:raw};
}
function dimension(value,key,title){
 if(!value)return '';
 const height=key==='height',v=digits(value).replace(/\s*(?:إلى|الى|[-–])\s*/g,'–');
 const unit=height?/(?:متر|m)$/i:/(?:بوصة|بوصه|inches|inch|in|″|")$/i;
 let unitless=v.replace(height?/(?:سم|cm|متر|m)$/i:unit,'').trim();
 if(!/^\d+(?:\.\d+)?(?:–\d+(?:\.\d+)?)?$/.test(unitless))return null;
 const metres=height&&!/(?:سم|cm)$/i.test(v)&&(unit.test(v)||/(?:^|[\s(])(?:م|متر|m)(?=\)|\s|$)/i.test(title));
 if(!height&&/(?:^|[\s(])(?:مم|سم|mm|cm)(?=\)|\s|$)/i.test(title)&&!unit.test(v))return null;
 const parts=unitless.split('–').map(n=>metres?U.round(+n*100):+n);
 if(!parts.every(v=>Number.isFinite(v)&&v>0)||parts[0]>parts.at(-1))return null;
 return parts.join('–');
}
const areaHead=s=>/^(?:المساحة|المساحه|area)(?:\s|\(|$)/i.test(norm(s));
const waiting=s=>['ساحه الانتظار','دون حوض','بدون حوض','waiting','unassigned','-','—'].includes(clean(s));

export function mapSheet(sheet,{header,map},version){
 if(sheet.hidden)error('اختر ورقة ظاهرة.');
 if(!(map.name>=0&&map.qty>=0))error('حدّد عمودي الصنف والكمية، ثم راجع بقية الأعمدة.');
 const selected=Object.values(map).filter(v=>v>=0);
 if(new Set(selected).size!==selected.length)error('عيّن عمودًا مختلفًا لكل حقل.');
 const meta=metadata(sheet,header),heads=new Map(sheet.rows.find(r=>r.n===header)?.items||[]);
 const result=[];
 for(const {n,items} of sheet.rows){
  if(n<=header)continue;
  const cells=new Map(items),val=k=>norm(cells.get(map[k])),title=k=>norm(heads.get(map[k]));
  const name=val('name'),rawQty=val('qty'),barcode=text(cells.get(map.barcode)),rawPot=val('pot');
  if(!name&&!rawQty&&!barcode&&!rawPot&&!val('diameter')&&!val('height'))continue;
  let site=map.site>=0?val('site'):meta.site||'',bed=map.bed>=0?val('bed'):meta.bed||'';
  if(!bed&&site.includes(' / ')){const parts=site.split(' / ');if(parts.length===2)[site,bed]=parts}
  if(waiting(bed))bed='';
  const area=U.area({pot:rawPot})||areaHead(title('qty'))||U.isTurf(name);
  const pot=area?U.areaUnit:U.productionCode(rawPot)||(/^\d+$/.test(digits(rawPot))?'مركن '+digits(rawPot):rawPot);
  const height=dimension(val('height'),'height',title('height')),diameter=dimension(val('diameter'),'diameter',title('diameter'));
  const spec=area?'area':height&&diameter?'both':height?'height':diameter?'diameter':pot?'pot':'';
  const reasons=[];
  if(!name)reasons.push('اسم مفقود');
  else if(/^(?:الاجمالي|المجموع|مجموع|اجمالي|total|subtotal|grand total|sum)(?:$|\s|:)/i.test(clean(name))||
     headerOf(name)==='name'&&headerOf(rawQty)==='qty')reasons.push('عنوان أو مجموع');
  if([name,rawQty,barcode,rawPot,site,bed].some(invalid)||/^[+-]/.test(name)||/[\r\n\t]/.test(barcode))reasons.push('قيمة غير صالحة');
  if(name.length>42||barcode.length>32||pot.length>34||height?.length>10||diameter?.length>10||rawQty.length>64)reasons.push('قيمة أطول من حقل النموذج');
  if(U.invalidProduction(rawPot)||area&&(rawPot&&!U.area({pot:rawPot})||height||diameter))reasons.push('راجع الوحدة والوعاء');
  if(height===null||diameter===null)reasons.push('راجع أبعاد الصنف ووحداتها');
  if(/^\d+(?:\.\d+)?e[+-]?\d+$/i.test(barcode))reasons.push('احفظ الباركود كنص');
  const amount=quantity(rawQty,area);
  result.push({name,pot,barcode,height:height??val('height'),diameter:diameter??val('diameter'),spec,...amount,
   rawQty,number:n,cell:letter(map.qty)+n,importRef:importRef(version,sheet.name,n),site,bed,reasons});
 }
 return result;
}

const maxBatch=100;
const placeName=(site,bed)=>[site,bed].filter(Boolean).join(' / ');
function canonicalSite(sites,site){
 return (sites||[]).find(s=>sameFarm(s,site))||'';
}
function groupsFor(rows,io){
 const groups=new Map();
 for(const row of rows){
  const site=canonicalSite(io.sites,row.site)||row.site;
  const beds=site?io.getBeds(site):[];
  const bed=bedMatch(beds,row.bed)?.number||row.bed;
  const k=JSON.stringify([site,bed]);
  if(!groups.has(k))groups.set(k,{site,bed,rows:[]});
  groups.get(k).rows.push(row);
 }
 return [...groups.values()];
}
export function reviewRows(rows,io,{site,bed,stage,mode}){
 const {balances=[],key=defaultKey,place=placeOf}=io;
 const used=new Set(io.used),stock=new Map(),seen=new Map();
 const target=site&&place(placeName(site,bed),'');
 if(target&&!target.ambiguous)for(const b of balances){
  if(!b.item||b.ambiguous||place(b.site,b.plot||'').key!==target.key)continue;
  const k=key(b.item);
  if(stock.has(k))stock.set(k,{unconfirmed:true});else stock.set(k,b);
 }
 const reviewed=rows.map(r=>{
  const k=key(r),prior=stock.get(k),blocked=[...r.reasons];
  const unconfirmed=!!prior&&(prior.unconfirmed||prior.qty==null||!Number.isFinite(+prior.qty));
  const balance=!prior||unconfirmed?null:+prior.qty;
  const exact=r.kind==='exact';
  const delta=balance!=null&&exact?U.round(+r.qty-balance):null;
  const next=exact?(mode==='add'&&!stage?(unconfirmed?null:U.round((balance??0)+Number(r.qty))):+r.qty):null;
  if(used.has(r.importRef))blocked.push('سبق نقل هذا الصف');
  if(!stage){
   if(!exact)blocked.push('للمرجع فقط');
   if(!r.spec)blocked.push('المقاس أو الوحدة مفقود');
   if(mode==='add'&&unconfirmed)blocked.push('الرصيد غير مؤكد');
   if(next!=null&&!U.validQty(String(next),r.spec==='area'))blocked.push('الكمية تتجاوز الحد');
  }
  if(r.name&&!r.reasons.length)seen.set(k,(seen.get(k)||0)+1);
  return {...r,key:k,blocked,unconfirmed,balance,delta,next,prior:used.has(r.importRef)};
 });
 return reviewed.map(r=>({...r,duplicate:seen.get(r.key)>1,missing:!r.name||!r.spec||r.kind==='unknown'}));
}
export function makeBatch({file,version,sheet,io,selected,rows,site,bed,stage,mode,confirmed}){
 if(!confirmed)error('راجع البنود وأكّد اختيارك أولًا.');
 if(!['replace','add'].includes(mode))error('اختر طريقة التعامل مع الرصيد.');
 if(!site&&!stage)error('اختر الموقع أو احفظ البنود بانتظار تحديد المزرعة.');
 if(site&&!io.sites.includes(site))error('حدّد الموقع من قائمة المزارع.');
 if(site.length>42||bed.length>34||invalid(bed)||bed.includes('/')||isTrial({site,bed}))error('راجع اسم الموقع والحوض.');
 if(!site&&bed)error('حدّد الموقع قبل الحوض.');
 const beds=site?io.getBeds(site):[];
 if(beds.length&&bed&&!beds.some(b=>b.number===bed))error('اختر حوضًا على الخريطة أو ساحة الانتظار.');
 if(!selected.size||selected.size>maxBatch)error('اختر بين بند واحد و100 بند للدفعة.');
 const subset=rows.filter(r=>selected.has(r.importRef));
 if(new Set(subset.map(r=>JSON.stringify([r.site,r.bed]))).size>1){
  const groups=groupsFor(subset,io);
  if(groups.length>1)error('اختر موقعًا وحوضًا واحدًا للدفعة.');
 }
 const checked=reviewRows(subset,io,{site,bed,stage,mode});
 if(checked.length!==selected.size||checked.some(r=>r.blocked.length||importRef(version,sheet,r.number)!==r.importRef))error('تغيّرت البنود أو سبق نقلها. راجع الاختيار.');
 if(new Set(checked.map(r=>r.key)).size!==checked.length)error('اختر صفًا واحدًا لكل صنف ومقاس.');
 return {id:file.id||file.name,fileName:file.name,version,sheet,site,bed,waiting:!!beds.length&&!bed,
  stage,mode:stage?'replace':mode,rows:checked.map(r=>({
   name:r.name,pot:r.pot,height:r.height,diameter:r.diameter,barcode:r.barcode,spec:r.spec,kind:r.kind,
   qty:r.qty,rawQty:r.rawQty,cell:r.cell,number:r.number,importRef:r.importRef,sourceSite:r.site,sourceBed:r.bed
  }))};
}

const opt=(value,label,current,disabled=false)=>'<option value="'+esc(value)+'"'+(value===current?' selected':'')+(disabled?' disabled':'')+'>'+esc(label)+'</option>';
const field=(title,inner)=>'<label>'+esc(title)+inner+'</label>';
const select=(attr,content)=>'<select '+attr+'>'+content+'</select>';
const showQty=(r,qty)=>qty==null?'—':U.fmt(qty)+(r.spec==='area'?' م²':'');
const pageSize=25;
function sheetUI(dialog,file,io,version,sheets,finish){
 const q=s=>dialog.querySelector(s);
 const set=(s,value)=>{q(s).innerHTML=value};
 const report=msg=>{q('.ni-error').textContent=msg};
 const options=sheets.map((s,i)=>opt(i,s.name+' · '+(s.hidden?'مخفية':s.rows.length+' صف'),-1,s.hidden||!s.rows.length)).join('');
 set('.ni-body',`<div class="ni-settings">
  ${field('ورقة العمل',select('id="ni-sheet"',options))}
  ${field('صف العناوين','<input id="ni-header" type="number" min="0" step="1" required dir="ltr">')}
  <details id="ni-details"><summary>تعيين الأعمدة</summary><div class="ni-maps"></div>
   <p>الصف 0 للملفات بلا عناوين. يلزم تحديد عمودي الصنف والكمية. الأرقام بجانب الحروف أمثلة من أول صف بيانات.</p>
  </details>
 </div>
 <p class="ni-info">تُقرأ القيم المعروضة كما حُفظت في الملف. قد تشمل صفوفًا مخفية ونتائج صيغ قديمة. راجعها قبل النقل.</p>
 <div class="ni-problem" role="alert"></div>
 <div class="ni-review" hidden>
  <div class="ni-settings ni-place"></div>
  <div class="ni-settings ni-method"></div>
  <p class="ni-hint"></p>
  <div class="ni-summary" role="status"></div>
  <div class="ni-tools">
   <label><input type="checkbox" id="ni-page"> تحديد المتاح في الصفحة</label>
   <button type="button" id="ni-all">تحديد المتاح للدفعة</button>
   <button type="button" id="ni-none">مسح الاختيار</button>
   ${field('عرض',select('id="ni-filter"',[['all','كل البنود'],['available','القابلة للنقل'],['errors','غير القابلة للنقل'],['missing','الناقصة'],['duplicates','المكررة'],['references','المرجعية'],['changes','فروق الرصيد'],['chosen','المحددة']].map(([k,v])=>opt(k,v,'all')).join('')))}
  </div>
  <div class="ni-head ni-line"><span>الصف</span><span>الصنف والمواصفة</span><span>في الملف</span><span>الرصيد</span><span class="ni-diff"></span><span>المراجعة</span></div>
  <div class="ni-rows"></div>
  <div class="ni-pages"><button type="button" id="ni-prev">السابق</button><span></span><button type="button" id="ni-next">التالي</button></div>
 </div>`);
 set('.ni-submit',`<label><input type="checkbox" id="ni-ack"><span></span></label>
  <button type="button" id="ni-submit" disabled></button>`);
 const sheetInput=q('#ni-sheet'),headerInput=q('#ni-header'),details=q('#ni-details'),filter=q('#ni-filter');
 const ack=q('#ni-ack'),submit=q('#ni-submit'),pageSelect=q('#ni-page'),all=q('#ni-all'),none=q('#ni-none');
 const selected=new Set();
 let sheet,columns,plan,groups,groupIndex,source,site,bed,stage,mode,reviewed,page,shown,visible,locked=false;
 function reset(){
  ack.checked=false;selected.clear();page=0;filter.value='all';report('');
 }
 function sheetChanged(){
  sheet=sheets[Number(sheetInput.value)];headerInput.max=sheet.rows.at(-1).n;
  columns=[...new Set(sheet.rows.flatMap(row=>row.items.map(([c])=>c)))].sort((a,b)=>a-b);
  plan=headerPlan(sheet);headerInput.value=plan.header;
  mapping();
 }
 function mapping(){
  details.open=!(plan.map.name>=0&&plan.map.qty>=0);
  const heads=new Map(sheet.rows.find(r=>r.n===plan.header)?.items||[]);
  const samples=new Map(sheet.rows.find(r=>r.n>plan.header)?.items||[]);
  const opts=columns.map(c=>[c,[letter(c),short(heads.get(c)),short(samples.get(c))].filter(Boolean).join(' · ')]);
  set('.ni-maps',columns.length>512?'':Object.entries(names).map(([k,title])=>
   field(title+(k==='name'||k==='qty'?' *':''),select('data-map="'+k+'"',opt(-1,'غير محدد',plan.map[k]??-1)+opts.map(([c,t])=>opt(c,t,plan.map[k])).join('')))).join(''));
  refresh();
 }
 function refresh(){
  reset();
  q('.ni-review').hidden=q('.ni-submit').hidden=true;
  try{
   if(columns.length>512)error('تحتوي الورقة على أكثر من 512 عمودًا. استخدم نسخة بأعمدة الجرد المطلوبة فقط.');
   if(!headerInput.validity.valid||plan.header&&!sheet.rows.some(r=>r.n===plan.header))error('اختر رقم صف عناوين موجودًا أو اكتب 0 إذا لم توجد عناوين.');
   groups=groupsFor(mapSheet(sheet,plan,version),io);
   if(!groups.length)error('لم تظهر بنود بعد صف العناوين. راجع الورقة والأعمدة.');
   q('.ni-problem').textContent='';
   q('.ni-review').hidden=q('.ni-submit').hidden=false;
   chooseGroup(0);
  }catch(e){q('.ni-problem').textContent=e.message}
 }
 function chooseGroup(index){
  groupIndex=index;source=groups[index];
  site=canonicalSite(io.sites,source.site);
  bed=site?source.bed:'';
  mode='replace';stage=!site;
  locationUI();
 }
 function locationUI(){
  const beds=site?io.getBeds(site):[];
  if(beds.length&&bed)bed=bedMatch(beds,bed)?.number||bed;
  const invalidBed=beds.length&&bed&&!beds.some(b=>b.number===bed);
  const bedField=beds.length?select('id="ni-bed"',
   (invalidBed?opt(bed,'غير معروف · '+bed,bed,true):'')+opt('','ساحة الانتظار',bed)+beds.map(b=>opt(b.number,'حوض '+b.number+(b.name?' · '+b.name:''),bed)).join('')):
   '<input id="ni-bed" maxlength="34" value="'+esc(bed)+'" placeholder="دون حوض">';
  set('.ni-place',
   field('حسب الملف · '+groups.length+' مجموعة',select('id="ni-group"',groups.map((g,i)=>
    opt(i,placeName(g.site||'دون موقع',g.bed)+' · '+g.rows.length+' بند',groupIndex)).join('')))+
   field('موقع الوجهة',select('id="ni-site"',opt('','بانتظار تحديد المزرعة',site)+io.sites.map(s=>opt(s,s,site)).join('')))+
   (site?field('الحوض أو القسم',bedField):''));
  q('#ni-group').onchange=e=>chooseGroup(Number(e.target.value));
  q('#ni-site').onchange=e=>{
   site=e.target.value;bed=site?source.bed:'';stage=!site;mode='replace';locationUI();
  };
  if(site)q('#ni-bed').onchange=e=>{bed=norm(e.target.value);if(beds.length)locationUI();else update()};
  methodUI();
 }
 function methodUI(){
  if(!site)stage=true;
  set('.ni-method',field('وجهة البنود',select('id="ni-target"',
   (site?opt('draft','نقل إلى مسودة الجرد',stage?'stage':'draft'):'')+
   opt('stage',site?'حفظ كمرجع بانتظار العد':'حفظ بانتظار تحديد المزرعة',stage?'stage':'draft')))+
   (stage?'':field('الكمية في المسودة',select('id="ni-mode"',opt('replace','إعادة عدّ الصنف',mode)+opt('add','إضافة دفعة مستقلة',mode)))));
  q('#ni-target').onchange=e=>{stage=e.target.value==='stage';mode='replace';methodUI()};
  if(!stage)q('#ni-mode').onchange=e=>{mode=e.target.value;update()};
  update();
 }
 function update(){
  reset();
  const beds=site?io.getBeds(site):[];
  const badBed=bed&&beds.length&&!beds.some(b=>b.number===bed);
  const msg=stage?'تُحفظ البنود كمراجع للمتابعة دون تغيير الرصيد.':
   mode==='add'?'اختر الإضافة للدفعات المستقلة فقط. تضاف الدفعة لجرد اليوم إن وجد، وإلا يُسجّل المجموع مع الرصيد السابق. انتبه عند تطابق الكمية.':
   'تمثل الكمية في الملف إجمالي الصنف بعد العد. يُفتح نموذج للمراجعة قبل اعتماد الجرد.';
  q('.ni-hint').textContent=msg+' كل دفعة لموقع وحوض واحد. الكميات المجهولة و + و ∞ مراجع فقط.';
  reviewed=reviewRows(source.rows,io,{site,bed,stage,mode});
  if(badBed)for(const r of reviewed)r.blocked.push('راجع الحوض');
  const count=fn=>reviewed.filter(fn).length;
  const stats=[['بنود المجموعة',reviewed.length],['متاح للنقل',count(r=>!r.blocked.length)],['ناقص',count(r=>r.missing)],['مكرر',count(r=>r.duplicate)],['مرجعي',count(r=>r.kind!=='exact')],['سبق نقله',count(r=>r.prior)]];
  set('.ni-summary',stats.map(([title,n])=>'<span>'+title+' <bdi>'+U.fmt(n)+'</bdi></span>').join(''));
  q('.ni-diff').textContent=stage?'الفرق':mode==='add'?'بعد الإضافة':'الفرق';
  showPage();
  if(badBed)report('الحوض غير معروف. اختر الحوض الصحيح أو ساحة الانتظار.');
 }
 function line(r,i){
  const flags=[...r.blocked];
  if(r.duplicate)flags.push('مكرر · اختر واحدًا');
  if(stage&&!r.spec)flags.push('مواصفة ناقصة');
  if(!r.rawQty)flags.push('كمية مفقودة');
  if(stage&&r.kind!=='exact')flags.push('مرجع فقط');
  if(r.unconfirmed)flags.push('رصيد غير مؤكد');
  if(r.delta===0)flags.push('مطابق للرصيد');
  const desc=[r.pot,r.height&&r.height+' سم',r.diameter&&r.diameter+'″'].filter(Boolean).join(' · ');
  const diff=mode==='add'&&!stage?showQty(r,r.next):r.delta==null?'—':(r.delta>0?'+':'')+showQty(r,r.delta);
  return `<label class="ni-line" data-state="${r.blocked.length?'off':flags.length?'warn':'ok'}">
   <span><input type="checkbox" data-ni-index="${i}" aria-label="تحديد الصف ${r.number}" ${r.blocked.length?'disabled':''} ${selected.has(r.importRef)?'checked':''}><bdi>${r.cell}</bdi></span>
   <span><strong dir="auto">${esc(r.name||'بلا اسم')}</strong><small>${esc(desc)}</small>${r.barcode?'<small dir="ltr">'+esc(r.barcode)+'</small>':''}</span>
   <span><small>الملف</small><bdi>${esc(r.rawQty||'—')}</bdi></span>
   <span><small>الرصيد</small><bdi>${showQty(r,r.balance)}</bdi></span>
   <span><small>${q('.ni-diff').textContent}</small><bdi dir="ltr">${esc(diff)}</bdi></span>
   <span>${esc(flags.join(' · ')||'جاهز')}</span></label>`;
 }
 function showPage(){
  const methods={all:()=>true,available:r=>!r.blocked.length,errors:r=>!!r.blocked.length,missing:r=>r.missing,
   duplicates:r=>r.duplicate,references:r=>r.kind!=='exact',changes:r=>r.delta!=null&&r.delta!==0,chosen:r=>selected.has(r.importRef)};
  shown=reviewed.filter(methods[filter.value]);
  page=Math.max(0,Math.min(page,Math.ceil(shown.length/pageSize)-1));
  const start=page*pageSize;
  visible=shown.slice(start,start+pageSize);
  set('.ni-rows',visible.map(line).join('')||'<p class="ni-empty">لا توجد بنود ضمن هذا العرض.</p>');
  q('.ni-pages span').textContent=(visible.length?U.fmt(start+1)+' – '+U.fmt(start+visible.length):'0')+' من '+U.fmt(shown.length);
  q('#ni-prev').disabled=page===0;q('#ni-next').disabled=start+pageSize>=shown.length;
  all.disabled=!shown.some(available);
  sync();
 }
 function available(r){return !r.blocked.length&&!r.duplicate}
 function sync(){
  const eligible=visible.filter(available),n=eligible.filter(r=>selected.has(r.importRef)).length;
  pageSelect.disabled=!eligible.length;pageSelect.checked=!!n&&n===eligible.length;pageSelect.indeterminate=!!n&&n<eligible.length;
  none.disabled=!selected.size;submit.disabled=!selected.size||!ack.checked||locked;
  const verb=stage?'حفظ للمراجعة':'فتح المسودة';
  submit.textContent=verb+' · '+U.fmt(selected.size);
  q('.ni-submit span').textContent='راجعت '+selected.size+' بندًا'+(site?' في '+placeName(site,bed||(!io.getBeds(site).length?'':'ساحة الانتظار')):' دون تحديد المزرعة')+
   (stage?' وأوافق على حفظها كمراجع.':mode==='add'?' وأؤكد أنها دفعة إضافية مستقلة.':' وأؤكد أن الكميات تمثل العدّ الكلي.');
 }
 function change(rows,on){
  ack.checked=false;report('');
  for(const r of rows){
   if(!on){selected.delete(r.importRef);continue}
   if(r.blocked.length)continue;
   if(r.duplicate&&reviewed.some(x=>x.key===r.key&&x!==r&&selected.has(x.importRef))){
    report('الصنف والمواصفة مكرران. ألغِ تحديد الصف السابق أولًا.');continue;
   }
   if(selected.size>=maxBatch&&!selected.has(r.importRef)){report('حد الدفعة 100 بند. راجع المحدد وانقل البقية في دفعة أخرى.');break}
   selected.add(r.importRef);
  }
  if(filter.value==='chosen')showPage();else{
   for(const c of dialog.querySelectorAll('[data-ni-index]'))c.checked=selected.has(visible[+c.dataset.niIndex].importRef);
   sync();
  }
 }
 sheetInput.onchange=sheetChanged;
 headerInput.onchange=()=>{plan=headerPlan(sheet,Number(headerInput.value));mapping()};
 q('.ni-maps').onchange=e=>{plan.map[e.target.dataset.map]=Number(e.target.value);refresh()};
 q('.ni-rows').onchange=e=>change([visible[Number(e.target.dataset.niIndex)]],e.target.checked);
 filter.onchange=()=>{page=0;showPage()};
 pageSelect.onchange=()=>change(visible.filter(available),pageSelect.checked);
 all.onclick=()=>change(shown.filter(available),true);
 none.onclick=()=>{selected.clear();ack.checked=false;report('');showPage()};
 const navigate=d=>{page+=d;showPage();q('.ni-tools').scrollIntoView({block:'nearest'})};
 q('#ni-prev').onclick=()=>navigate(-1);q('#ni-next').onclick=()=>navigate(1);
 ack.onchange=sync;
 submit.onclick=async()=>{
  if(locked)return;
  try{
   const batch=makeBatch({file,version,sheet:sheet.name,io,selected,rows:source.rows,site,bed,stage,mode,confirmed:ack.checked});
   locked=true;dialog.dataset.busy='true';q('.ni-body').inert=true;submit.disabled=ack.disabled=q('.ni-close').disabled=true;
   submit.textContent='جارٍ النقل…';report('');
   const result=await io.submit(batch);
   if(result===false)error('لم تُنقل البنود. راجع النموذج الحالي.');
   finish(batch);
  }catch(e){
   locked=false;dialog.dataset.busy='false';q('.ni-body').inert=false;ack.disabled=q('.ni-close').disabled=false;
   ack.checked=false;sync();report(/[ء-ي]/.test(e?.message)?e.message:'تعذر نقل البنود. حدّث المستندات وتحقق من الاتصال.');
  }
 };
 sheetInput.value=String(sheets.findIndex(s=>!s.hidden&&s.rows.length));
 sheetChanged();
}
export function openStockImport(file,load,signal){
 return new Promise(resolve=>{
  const dialog=document.createElement('dialog'),controller=new AbortController();
  dialog.className='ni';dialog.dir='rtl';dialog.setAttribute('aria-label','مراجعة استيراد الجرد');
  dialog.innerHTML=`<header><div><strong>مراجعة استيراد الجرد</strong><small dir="auto">${esc(file.name)}</small></div>
   <button type="button" class="ni-close" aria-label="إغلاق المراجعة">إغلاق</button></header>
   <div class="ni-body"><p role="status">جارٍ قراءة الجدول…</p></div>
   <footer><div class="ni-error" role="alert"></div><div class="ni-submit" hidden></div></footer>`;
  const stop=()=>finish(null);
  function finish(batch){
   if(controller.signal.aborted)return;
   controller.abort();signal?.removeEventListener('abort',stop);
   if(dialog.open)dialog.close();dialog.remove();resolve(batch);
  }
  if(signal?.aborted)return stop();
  signal?.addEventListener('abort',stop,{once:true});
  dialog.oncancel=e=>{if(dialog.dataset.busy==='true')e.preventDefault()};
  dialog.onclose=stop;dialog.querySelector('.ni-close').onclick=stop;
  document.body.append(dialog);dialog.showModal();
  (async()=>{
   try{
    const io=await load(file);if(!dialog.open)return;
    const [version,sheets]=await Promise.all([versionOf(io.bytes),readSheets(io.bytes,file.name.split('.').pop().toLowerCase(),controller.signal)]);
    if(dialog.open)sheetUI(dialog,file,io,version,sheets,finish);
   }catch(e){
    if(dialog.open)dialog.querySelector('.ni-body').textContent=/[ء-ي]/.test(e?.message)?e.message:'تعذّر فتح الجدول. حدّث المستندات وتحقّق من الاتصال.';
   }
  })();
 });
}

