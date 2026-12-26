// Resize on this device and discard the original and its location metadata.
// Only small JPEG data URLs are allowed in an encrypted movement.
export const photoLimit=3;
export function safePhotos(arr=[]){
 if(!Array.isArray(arr)||arr.length>photoLimit)throw Error('images');
 for(const s of arr){
  if(typeof s!=='string'||s.length>202000||!/^data:image\/jpeg;base64,\/9j\/[a-zA-Z0-9+/]+={0,2}$/.test(s))throw Error('images');
 }
 return arr;
}
async function convert(file){
 if(!file||!/^image\/(jpeg|jpg|png|webp|heic|heif|avif)$/i.test(file.type))throw Error('image');
 const img=new Image(),url=URL.createObjectURL(file);
 try{
  img.src=url;await img.decode();
  const c=document.createElement('canvas'),ctx=c.getContext('2d',{alpha:false});
  for(const edge of [1280,1024,800,600,480,320]){
   const ratio=Math.min(1,edge/Math.max(img.naturalWidth,img.naturalHeight));
   c.width=Math.max(1,Math.round(img.naturalWidth*ratio));c.height=Math.max(1,Math.round(img.naturalHeight*ratio));
   ctx.fillStyle='#fff';ctx.fillRect(0,0,c.width,c.height);ctx.drawImage(img,0,0,c.width,c.height);
   const data=c.toDataURL('image/jpeg',.76);
   if(data.length<=202000)return safePhotos([data])[0];
  }
  throw Error('size');
 }finally{URL.revokeObjectURL(url)}
}
export function choosePhotos(photos,t,changed=()=>{},busy=()=>{}){
 const host=document.createElement('div');host.className='m-photo';
 const input=document.createElement('input');input.type='file';input.accept='image/*';input.multiple=true;input.hidden=true;
 const add=document.createElement('button');add.type='button';add.className='m-attach';
 add.innerHTML='<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" aria-hidden="true"><path d="M4 6h4l2-3h4l2 3h4q2 0 2 2v11q0 2-2 2H4q-2 0-2-2V8q0-2 2-2Z"/><circle cx="12" cy="13" r="4"/></svg>';
 add.append(document.createTextNode(t('attach')));add.onclick=()=>input.click();
 const preview=document.createElement('div'),alert=document.createElement('small');alert.setAttribute('role','alert');
 function paint(){
  preview.replaceChildren();add.hidden=photos.length>=photoLimit;
  photos.forEach((src,index)=>{
   const btn=document.createElement('button');btn.type='button';btn.setAttribute('aria-label',t('removePhoto')+' '+(index+1));
   const img=document.createElement('img');img.src=src;img.alt='';btn.append(img,'×');
   btn.onclick=()=>{photos.splice(index,1);alert.textContent='';paint();changed()};preview.append(btn);
  });
 }
 input.onchange=async()=>{
  const files=Array.from(input.files);input.value='';if(!files.length)return;
  if(files.length+photos.length>photoLimit){alert.textContent=t('limit');return}
  busy(1);add.disabled=true;alert.textContent=t('processing');
  try{
   const added=[];for(const f of files)added.push(await convert(f));
   photos.push(...added);alert.textContent='';paint();changed();
  }catch{alert.textContent=t('imageError')}
  finally{busy(-1);add.disabled=false}
 };
 host.append(input,add,preview,alert);paint();return host;
}
export const photoAr=k=>({attach:'إضافة صور (اختياري)',removePhoto:'حذف الصورة',processing:'تجهيز الصور…',limit:'حتى 3 صور لكل حركة',imageError:'تعذر فتح الصورة. اختر صورة أخرى.'})[k];
export function gallery(host,photos,modal){
 if(!photos?.length)return;
 const wrap=document.createElement('div');wrap.className='m-gallery';
 photos.forEach((src,i)=>{
  const b=document.createElement('button'),img=document.createElement('img');b.type='button';
  b.setAttribute('aria-label','عرض الصورة '+(i+1));img.alt='';img.src=src;
  b.append(img);wrap.append(b);
  b.onclick=()=>{const box=modal('صورة الحركة','<img class="m-picture" alt="صورة الحركة">');box.querySelector('.m-picture').src=src};
 });
 host.append(wrap);
}
