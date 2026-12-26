// Shared identifiers. P sizes are nursery codes, never a litre conversion.
export const production=['P8','P25'];
export const turf='إنجيلة', areaUnit='م² / m²';
export const turfPlant={id:'turf',name:turf,group:'grass',aliases:[turf,'الانجيله','انجليله','نجيلة','نجيل','ثيل','turf','lawn','grass','sod'],src:new URL('./turf.webp',import.meta.url).href};
export const bagsURL=new URL('./grow-bags.webp',import.meta.url).href;
export function isTurf(name){
 const value=String(name??'').trim().replace(/[أإآٱ]/g,'ا').replace(/[ً-ْـ]/g,'').replace(/ة/g,'ه');
 return /^(?:ال)?(?:انجيله|انجليله|نجيله)$|^(?:turf|lawn turf)$/i.test(value);
}
export const area=r=>!!r&&(r.spec==='area'||r.area===true||/^(متر مربع|م²|m²|م²\s*\/\s*m²)$/i.test(String(r.pot??'').trim()));
export const validQty=(v,surface=false)=>typeof v==='string'&&(surface?/^\d{1,10}(?:\.\d{1,4})?$/:/^\d{1,10}$/).test(v);
export function productionCode(v){
 const m=/^(?:كيس\s*[اإ]نتاج\s*P?|P)\s*(8|25)$/i.exec(String(v??'').trim());
 return m?'P'+m[1]:'';
}
export const invalidProduction=v=>/^(?:كيس\s*[اإ]نتاج|P(?:\s*\d|\s*$))/i.test(String(v??'').trim())&&!productionCode(v);
export const fmt=v=>v==null?'—':Number(v).toLocaleString('en-US',{maximumFractionDigits:4});
export const round=n=>Math.round(n*10000)/10000;
export function totals(rows){
 let plants=0,metres=0,hasPlants=false,hasArea=false;
 const bags={P8:0,P25:0};
 for(const r of rows){
  if(r.qty==null||String(r.qty).trim()==='')continue;
  if(area(r)){hasArea=true;metres+=Number(r.qty);continue}
  plants+=Number(r.qty);hasPlants=true;
  const code=productionCode(r.pot);
  if(code)bags[code]+=Number(r.qty);
 }
 return {plants,metres:round(metres),hasPlants,hasArea,bags};
}
export function totalLabel(rows){
 const {plants,metres,hasPlants,hasArea}=totals(rows);
 return [hasPlants&&fmt(plants)+' شتلة',hasArea&&fmt(metres)+' م²'].filter(Boolean).join(' · ')||'—';
}
export function icon(value){
 const code=productionCode(value),surface=area({pot:value});
 if(!code&&!surface)return '';
 return '<img class="count-art '+(code||'turf')+'" src="'+(code?bagsURL:turfPlant.src)+'" alt="" aria-hidden="true">';
}
