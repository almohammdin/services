// Private on-device report. Keep the accepted name and original line number.
// Only IDs from the approved inventory record are eligible for display.
export function approvedAdditions(request){
 if(!request.retail||request.invalid||request.state!=='approved')return [];
 const out=[];
 request.rows.forEach((row,i)=>{
  if(!row.proposal||request.decisions?.[i]!=='accept')return;
  const group=(request.decisions.localItems||request.products||[]).filter(p=>p.localId&&
   p.name===row.name&&(p.pot||'')===(row.pot||'')&&(!row.barcode||p.barcode===row.barcode));
  const ids=[...new Set(group.map(p=>p.localId))];
  out.push({line:i+1,name:row.name,id:ids.length===1?ids[0]:'',barcode:row.barcode||''});
 });
 return out;
}
function wrap(ctx,name,width){
 const lines=[];
 let line='';
 for(const part of name.split(/(\s+)/u)){
  if(line&&ctx.measureText(line+part).width>width){lines.push(line);line=''}
  if(ctx.measureText(part).width>width){
   for(const ch of Array.from(part)){
    if(ctx.measureText(line+ch).width>width){lines.push(line);line=''}
    line+=ch;
   }
  }else line+=part;
 }
 if(line)lines.push(line);
 return lines;
}
export async function drawReport(request,items){
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
 const logo=new Image();
 logo.src=new URL('brand.svg',import.meta.url).href;
 await Promise.all([logo.decode(),document.fonts.load('700 44px Hatta'),document.fonts.load('500 32px Hatta')]);
 const w=1620,dark='#073f32',green='#087452',gold='#9d763b',ink='#153a32';
 const face=(size,weight=500)=>weight+' '+size+'px Hatta, Arial, sans-serif';
 const hasBar=items.some(r=>r.barcode);
 ctx.font=face(44,700);
 const rows=items.map(r=>{
  const lines=wrap(ctx,r.name,780);
  return {...r,lines,height:Math.max(hasBar&&r.barcode?136:113,lines.length*62+44)};
 });
 const h=rows.reduce((sum,r)=>sum+r.height,502);
 if(h>16000||w*h>15500000)throw Error('التقرير كبير، اختر دفعة أصغر.');
 canvas.width=w;canvas.height=h;
 function rect(x,y,b,a,color){ctx.fillStyle=color;ctx.fillRect(x,y,b,a)}
 function draw(str,x,y,size,color,weight=500,dir='rtl',align='right',max=1500){
  ctx.direction=dir;ctx.textAlign=align;ctx.font=face(size,weight);ctx.fillStyle=color;ctx.textBaseline='middle';
  ctx.fillText(String(str),x,y,max);
 }
 rect(0,0,w,h,'#f6f8f5');rect(0,0,w,18,green);
 rect(0,18,w,276,'#ffffff');rect(w-27,65,8,166,'#b18c52');
 ctx.drawImage(logo,74,42,250,225);
 draw('مشاتل النسيم',w-81,76,37,green,700);
 draw('تقرير الأصناف المضافة',w-81,158,68,dark,700);
 draw('مشتل '+request.site.replace(/^(?:مشتل|فرع)\s+/,''),w-81,237,36,ink,500,'rtl','right',475);
 draw('تاريخ الجرد',1010,237,30,gold);
 draw(request.date,861,237,32,ink,700,'ltr','right');
 draw('المعتمد',605,237,30,gold);
 draw(items.length,463,237,36,green,700,'ltr','right');
 rect(56,320,w-112,88,dark);
 draw('البند',1480,365,33,'white',700,'rtl','center');
 draw('اسم الصنف المعتمد',1366,365,35,'white',700);
 draw('معرف النظام',340,365,34,'white',700,'rtl','center');
 let y=408;
 rows.forEach((r,i)=>{
  const mid=y+r.height/2;
  rect(56,y,w-112,r.height,i%2?'#ecf3ef':'white');
  rect(56,y+r.height-1,w-112,1,'#dbe6df');
  rect(1412,y,1,r.height,'#d8e7de');
  draw(r.line,1480,mid,39,green,700,'ltr','center',112);
  r.lines.forEach((l,j)=>draw(l,1366,mid+(j-(r.lines.length-1)/2)*62,44,ink,700,'rtl','right',780));
  ctx.textBaseline='middle';ctx.direction='ltr';ctx.textAlign='center';ctx.fillStyle='#225244';
  ctx.font='bold 26px monospace';ctx.fillText(r.id||'—',325,mid-(r.barcode?18:0),489);
  if(r.barcode)draw('باركود ⁦'+r.barcode+'⁩',325,mid+24,27,green,500,'rtl','center',485);
  y+=r.height;
 });
 rect(56,y,w-112,4,green);
 draw('سجل الجرد المعتمد',w-65,y+45,29,dark,700);
 draw('رقم البند حسب ترتيب طلب الجرد',66,y+45,28,'#536f63',500,'rtl','left');
 return canvas;
}
export async function saveAdditions(request,active){
 const items=approvedAdditions(request);
 if(!items.length)throw Error('لا توجد أصناف مضافة معتمدة.');
 const canvas=await drawReport(request,items);
 const blob=await new Promise(done=>canvas.toBlob(done,'image/png'));
 if(!active())return;
 if(!blob)throw Error('تعذر تجهيز الصورة.');
 const a=document.createElement('a');
 a.download='Alnaseem-Additions-'+request.date+'.png';
 a.href=URL.createObjectURL(blob);
 a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);
}
