// Read-only examples. Nothing in this module is submitted to the count or movement ledger.
import {initial} from './farm-plan.js?v=3';
const layout=[
 ['السدر','grow',400,80,[['سدر بلدي',200,'مركن 40 · 2 بوصة']],'','تجهيز 80 م² لدفعة السدر التالية'],
 ['بضاعة متنوعة','show',360,75,[['جهنمية',65],['فل بلدي',40],['ياسمين بلدي',35]],'تشكيلة جاهزة للبيع','فصل المتسلقات عن الشجيرات'],
 ['التوسعة','open',320,0,[],'مساحة غير مستغلة','تجهيز شبكة الري لاستقبال الأشجار'],
 ['البيت المحمي','shade',350,85,[['جاردونيا',160],['فل جيزاني',75]]],
 ['الأشجار المحلية','grow',540,90,[['أراك',90],['سمر',70],['غاف',105]]],
 ['الأكاسيا','grow',480,100,[['أكاسيا جلوكا',140]]],
 ['أشجار الظل','grow',620,65,[['نيم',130],['لبخ',55]],'','نقل الأشجار الكبيرة إلى العرض'],
 ['المظلة','shade',360,100,[['كف مريم',70],['فرشة زجاج',120]]],
 ['الري','water',180,100,[],'خزان ومضخات وفلاتر الري'],
 ['المتسلقات','grow',440,100,[['ياسمين هندي',70],['جهنمية أحمر',120]]],
 ['أرض احتياطية','open',240,0,[],'مساحة فارغة بجوار الممر'],
 ['الغطاء الأرضي','grow',830,70,[['وديليا',480],['سيزيفيوم',360]],'','زيادة إنتاج الغطاء الأرضي'],
 ['شتلات صغيرة','prop',280,100,[['نيم',285],['كريسيا',160]]],
 ['محجوزات العملاء','show',420,75,[['سدر بلدي',50],['جهنمية',65]],'طلبات جاهزة للتسليم','إعادة المساحة للعرض بعد التسليم'],
];
export function example(){
 const plan=initial(),groups=new Map();plan.demo=true;
 plan.zones=plan.zones.map((zone,i)=>{
  const [name,use,area,percent,plants,content='',next='']=layout[i];
  const link=plants.length?'demo:'+zone.id:'';
  if(link)groups.set(link,{kind:'example',id:link,rows:plants.map(([name,qty,spec=''])=>({name,qty,spec,area:name==='إنجيلة'}))});
  return {...zone,demo:true,number:zone.code,name,use,content,next,area,percent,link,space:!percent?'free':percent===100?'full':'part'};
 });
 return {plan,groups};
}
