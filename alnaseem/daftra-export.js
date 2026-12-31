import {exportLines,checkExport} from './daftra-model.js?v=1';
import {writeCsv} from './daftra-csv.js?v=1';

const size=25;
const num=n=>Number(n).toLocaleString('en-US',{maximumFractionDigits:4});
const canonical=s=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ').toLowerCase()
 .replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15));

// Use the same product comparison as checkExport so different grades with
// one name can be corrected directly. checkExport still gates the download.
function conflicts(lines){
 const invalid=new Set(),seen=new Map();
 for(const line of lines){
  const value=canonical(line.product);
  if(!value)invalid.add(line);
  else if(seen.has(value)){invalid.add(seen.get(value));invalid.add(line)}
  else seen.set(value,line);
 }
 return invalid;
}

export function showExport(io){
 const records=io.records();
 const selected=io.selected();
 const box=io.modal('تصدير إلى دفترة',`
  <div class="df-content" dir="rtl">
   <label>الجرد المعتمد<select name="record"></select></label>
   <p class="df-note" data-df-empty hidden></p>
   <section data-df-preview hidden>
    <div class="df-actions"><strong data-df-total></strong>
     <button type="button" data-df-edit aria-pressed="false">تعديل الأسماء والوحدات</button>
    </div>
    <p class="df-note" data-df-check hidden></p>
    <p class="df-note" data-df-tip hidden>أدخل اسم المنتج أو كوده كما في دفترة. اكتب وحدة العد عند تعدد الوحدات. التعديلات تخص الملف فقط.</p>
    <div class="df-error" data-df-conflict role="status" hidden>
     <span></span> <button type="button">عرض التعارض</button>
    </div>
    <div class="df-scroll"><table class="df-table" aria-label="معاينة ملف الجرد">
     <thead><tr><th scope="col">المنتجات</th><th scope="col">الوحدة</th><th scope="col">العدد بالمخزون</th></tr></thead>
     <tbody></tbody>
    </table></div>
    <div class="df-pager" hidden>
     <button type="button" data-df-prev>السابق</button>
     <bdi dir="ltr" aria-live="polite"></bdi>
     <button type="button" data-df-next>التالي</button>
    </div>
   </section>
   <p class="df-error" data-df-error role="alert" hidden></p>
   <div class="df-actions" data-df-download hidden><button type="button" class="df-primary">تنزيل CSV</button></div>
  </div>`,'df-dialog df-export');
 const q=s=>box.querySelector(s),active=()=>box.open&&io.live();
 const select=q('[name=record]'),preview=q('[data-df-preview]'),body=q('tbody'),empty=q('[data-df-empty]');
 const edit=q('[data-df-edit]'),tip=q('[data-df-tip]'),error=q('[data-df-error]'),check=q('[data-df-check]');
 const conflict=q('[data-df-conflict]'),jump=conflict.querySelector('button');
 const pager=q('.df-pager'),prev=q('[data-df-prev]'),next=q('[data-df-next]');
 const actions=q('[data-df-download]'),download=actions.querySelector('button');
 // Temporary overrides never mutate an approved record or the branch catalogue.
 const drafts=new Map();
 let record,lines=[],page=0,editing=false,invalid=new Set(),busy=false;
 const notice=(node,value)=>{node.hidden=!value;node.textContent=value};
 const flag=()=>{
  invalid=conflicts(lines);
  conflict.hidden=!invalid.size;
  download.disabled=busy||!!invalid.size;
  if(invalid.size){
   conflict.querySelector('span').textContent=lines.some(r=>!r.product.trim())
    ?'أكمل اسم المنتج أو كوده.':'تكرر اسم المنتج. اكتب كود دفترة المميز لكل مقاس.';
   jump.hidden=editing&&lines.slice(page*size,page*size+size).some(row=>invalid.has(row));
  }
  [...body.rows].forEach((tr,i)=>{
   const bad=invalid.has(lines[page*size+i]);
   tr.classList.toggle('df-invalid',bad);
   tr.querySelector('[name=product]')?.setAttribute('aria-invalid',String(bad));
  });
 };
 function rowText(td,value){
  const bdi=document.createElement('bdi');bdi.textContent=value;td.append(bdi);
 }
 function render(){
  edit.textContent=editing?'عودة للمعاينة':'تعديل الأسماء والوحدات';
  edit.setAttribute('aria-pressed',String(editing));
  tip.hidden=!editing;
  body.replaceChildren();
  const start=page*size,end=Math.min(start+size,lines.length);
  for(let i=start;i<end;i++){
   const line=lines[i],tr=body.insertRow();
   for(const key of ['product','unit']){
    const td=tr.insertCell();
    if(editing){
     const input=document.createElement('input');input.name=key;input.dir='auto';
     input.value=line[key];input.maxLength=key==='product'?160:64;
     input.setAttribute('aria-label',(key==='product'?'اسم المنتج أو كوده':'وحدة العد')+' '+(i+1));
     input.oninput=()=>{
      line[key]=input.value.trim();notice(error,'');
      if(key==='product')flag();
     };
     td.append(input);
    }else rowText(td,line[key]||'—');
    if(key==='product'){
     const details=[line.item.name!==line.product?line.item.name:'',io.describe(line.item)].filter(Boolean).join(' · ');
     if(details){
      const note=document.createElement('small');note.textContent=details;td.append(note);
     }
    }
   }
   rowText(tr.insertCell(),num(line.qty));
  }
  pager.hidden=lines.length<=size;prev.disabled=!page;next.disabled=end===lines.length;
  pager.querySelector('bdi').textContent=num(start+1)+'–'+num(end)+' / '+num(lines.length);
  flag();
 }
 function focus(index){
  editing=true;page=Math.floor(index/size);render();
  body.rows[index%size]?.querySelector('input')?.focus();
 }
 function choose(){
  if(busy||!active())return;
  preview.hidden=actions.hidden=true;
  notice(error,'');notice(empty,'');
  record=records[select.selectedIndex-(select.options.length-records.length)];
  if(!record){
   notice(empty,records.length?'لا يوجد جرد معتمد لهذا الموقع. يمكنك اختيار جرد آخر.':'لا يوجد جرد معتمد للتصدير بعد.');
   return;
  }
  try{
   if(!drafts.has(record))drafts.set(record,exportLines(record,io.key));
   lines=drafts.get(record);
   if(!lines.length){notice(empty,'لا توجد كميات مجرودة في هذه الورقة.');return}
   q('[data-df-total]').textContent=num(lines.length)+' منتج';
   const unverified=lines.some(r=>!r.item.daftraProduct&&(!r.item.retail||!r.item.productId));
   notice(check,unverified?'راجع أسماء الأصناف المحلية ومقاساتها مع دفترة. يمكنك إدخال كود المنتج مكان الاسم.':'');
   const bad=conflicts(lines);
   editing=!!bad.size;page=editing?Math.floor(lines.findIndex(r=>bad.has(r))/size):0;
   render();preview.hidden=actions.hidden=false;
  }catch(e){notice(error,e.message)}
 }
 function turn(step){
  if(busy)return;
  page+=step;render();
  q('.df-scroll').scrollTop=0;
  q('.df-scroll').scrollIntoView({block:'nearest'});
 }
 prev.onclick=()=>turn(-1);next.onclick=()=>turn(1);
 jump.onclick=()=>{const i=lines.findIndex(row=>invalid.has(row));if(i>=0)focus(i)};
 edit.onclick=()=>{editing=!editing;render()};
 download.onclick=async()=>{
  if(busy||!active()||!record||invalid.size)return;
  notice(error,'');
  let csv;
  try{csv=writeCsv(checkExport(lines))}
  catch(e){
   const n=Number(e.message.match(/السطر (\d+)/)?.[1])-2;
   if(lines[n])focus(n);
   notice(error,e.message);return;
  }
  busy=true;
  const enabled=[...q('.df-content').querySelectorAll('input:enabled,select:enabled,button:enabled')];
  for(const el of enabled)el.disabled=true;
  download.textContent='جار التحقق…';
  try{
   await io.verify(record);
   if(!active())return;
   const title=String(io.title(record)).replace(/[\\/:*?"<>|\x00-\x1f]/g,'-').trim().slice(0,120);
   io.download(csv,'جرد دفترة - '+title+'.csv');
  }catch(e){if(active())notice(error,e.message)}
  finally{
   busy=false;
   for(const el of enabled)el.disabled=false;
   download.textContent='تنزيل CSV';
  }
 };
 const index=selected?records.findIndex(r=>(r.location||r.site)===selected):0;
 if(index<0||!records.length)select.add(new Option(records.length?'اختر جردا آخر':'لا توجد أوراق معتمدة',''));
 records.forEach((r,i)=>select.add(new Option(io.title(r),r.id||String(i))));
 select.disabled=!records.length;select.selectedIndex=Math.max(index,0);
 select.onchange=choose;choose();
 return box;
}
