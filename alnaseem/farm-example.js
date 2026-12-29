// Illustrative data only. Never read or write a workspace, count, or movement here.
import {initial,isBed} from './farm-plan.js?v=5';

function cases(){
 return [
  {
   name:'السدر',use:'grow',area:400,percent:80,
   rows:[{name:'سدر بلدي',qty:200,spec:'مركن 40 · 2 بوصة'}],
   next:'تجهيز 80 م² لدفعة السدر التالية',
   scenario:{tag:'sample',title:'وصول دفعة جديدة',detail:'وصلت 50 شتلة سدر بلدي وأضيفت إلى 150 شتلة في الحوض.',
    facts:[['قبل الاستلام','150'],['الوارد','50'],['الرصيد','200']]}
  },
  {
   name:'بضاعة متنوعة',use:'show',area:360,percent:75,
   rows:[{name:'جهنمية',qty:65},{name:'فل بلدي',qty:40},{name:'ياسمين بلدي',qty:35}],
   content:'3 أصناف جاهزة للبيع',next:'فصل المتسلقات عن الشجيرات',
   scenario:{tag:'sample',title:'بيع من حوض مختلط',detail:'بيع 35 من أصل 100 شتلة جهنمية، وبقي رصيد الفل والياسمين كما هو.',
    facts:[['قبل البيع','175'],['المباع','35'],['المتبقي','140']]}
  },
  {
   name:'التوسعة',use:'open',area:320,percent:0,rows:[],
   content:'مساحة غير مستغلة',next:'تجهيز شبكة الري لاستقبال الأشجار',
   scenario:{tag:'empty',title:'مساحة متاحة للزراعة',detail:'الحوض فارغ بالكامل، ويمكن تجهيزه لاستقبال دفعتين متساويتين.',
    facts:[['المتاح','320 م²'],['لكل دفعة','160 م²']]}
  },
  {
   name:'تدرج المقاسات',use:'shade',area:350,percent:80,
   rows:[{name:'أكاسيا جلوكا',qty:90,spec:'1 بوصة'},{name:'أكاسيا جلوكا',qty:60,spec:'2 بوصة'},{name:'أكاسيا جلوكا',qty:30,spec:'3 بوصات'}],
   next:'نقل المقاس الأكبر إلى منطقة العرض',
   scenario:{tag:'sample',title:'نمو الشتلات',detail:'انتقلت 20 شتلة من مقاس 1 بوصة إلى 2 بوصة وبقي إجمالي الحوض 180 شتلة.',
    facts:[['1 بوصة','90'],['2 بوصة','60'],['3 بوصات','30']]}
  },
  {
   name:'طلبات العملاء',use:'show',area:300,percent:90,
   rows:[{name:'غاف',qty:120,held:45,spec:'مركن 50'}],
   next:'تجهيز الكمية المحجوزة للتحميل',
   scenario:{tag:'reserved',title:'حجز جزئي',detail:'حجز عميل 45 شتلة غاف لم يستلمها بعد، فبقيت في الحوض واستبعدت من المتاح للبيع.',
    facts:[['في الحوض','120'],['المحجوز','45'],['المتاح للبيع','75']]}
  },
  {
   name:'أشجار الظل',use:'grow',area:480,percent:65,
   rows:[{name:'نيم',qty:130,spec:'مركن 40'}],
   scenario:{tag:'sample',title:'نقل إلى الحوض 7',detail:'نقلت 40 شتلة نيم إلى الحوض 7 لتخفيف التزاحم.',
    facts:[['قبل النقل','170'],['الصادر','40'],['المتبقي','130']]}
  },
  {
   name:'تجميع الأشجار',use:'grow',area:620,percent:95,
   rows:[{name:'نيم',qty:285,spec:'مركن 40'}],
   scenario:{tag:'sample',title:'استلام من الحوض 6',detail:'أضيفت الشتلات المنقولة إلى 245 شتلة نيم هنا، وبلغ مجموع الحوضين وقت النقل 415 شتلة.',
    facts:[['قبل النقل','245'],['المستلم','40'],['الرصيد','285']]}
  },
  {
   name:'البيت المحمي',use:'shade',area:360,percent:80,
   rows:[{name:'جاردونيا',qty:148}],
   next:'فحص انتظام الري قبل إدخال دفعة أخرى',
   scenario:{tag:'sample',title:'تسجيل التالف',detail:'استبعد الفريق 12 شتلة جاردونيا تالفة بعد المعاينة.',
    facts:[['قبل المعاينة','160'],['التالف','12'],['السليم','148']]}
  },
  {
   name:'محطة الري',use:'water',area:180,percent:100,rows:[],
   content:'خزان ومضخات وفلاتر الري',
   scenario:{tag:'facility',title:'مرفق مشغول بالكامل',detail:'تخدم محطة الري الأحواض المجاورة وتشغل المساحة كلها حتى مع غياب الشتلات.',
    facts:[['المرفق','180 م²'],['المتاح للزراعة','0 م²']]}
  },
  {
   name:'المتسلقات',use:'grow',area:440,percent:75,
   rows:[{name:'ياسمين هندي',qty:null,unconfirmed:true}],
   scenario:{tag:'review',title:'فرق في الجرد',detail:'سجل الفريق 84 شتلة ياسمين هندي مقابل 90 في السجل. يلزم إعادة العد قبل تعديل الرصيد.',
    facts:[['في السجل','90'],['في الحوض','84'],['العجز','6']]}
  },
  {
   name:'الإكثار',use:'prop',area:240,percent:null,
   rows:[{name:'دورنتا',qty:null}],
   scenario:{tag:'waiting',title:'جرد بانتظار الاعتماد',detail:'أرسل العامل جرد الدورنتا للمراجعة. تبقى الكمية خارج الرصيد حتى اعتمادها.',
    facts:[['العدد المرسل','118'],['الاعتماد','قيد المراجعة']]}
  },
  {
   name:'الغطاء الأرضي',use:'grow',area:540,percent:70,
   rows:[{name:'إنجيلة',qty:378,spec:'متر مربع',area:true}],
   next:'زراعة الجزء المتبقي على مرحلتين',
   scenario:{tag:'sample',title:'جرد بالمتر المربع',detail:'تغطي الإنجيلة 70% من الحوض وتقاس مساحتها بالمتر المربع مستقلة عن عدد الشتلات.',
    facts:[['الحوض','540 م²'],['المزروع','378 م²'],['المتاح','162 م²']]}
  },
  {
   name:'منطقة التسليم',use:'service',area:280,percent:100,
   rows:[{name:'كريسيا',qty:0}],
   content:'منصات تحميل وممر لمركبات التسليم',
   scenario:{tag:'zero',title:'نفاد الرصيد',detail:'استلم العميل آخر 60 شتلة كريسيا. تبقى المساحة مخصصة للتحميل بعد نفاد الشتلات.',
    facts:[['قبل التسليم','60'],['المسلم','60'],['المتبقي','0']]}
  },
  {
   name:'العرض الموسمي',use:'show',area:400,percent:57.5,
   rows:[{name:'سدر بلدي',qty:50,spec:'مركن 40'},{name:'جهنمية',qty:65,spec:'مركن 40'}],
   next:'تخصيص 170 م² لدفعة من 85 شتلة بالمقاس نفسه',
   scenario:{tag:'sample',title:'تخطيط الطاقة الاستيعابية',detail:'عند تخصيص 2 م² لكل شتلة مع الممرات، يتسع الحوض لـ 200 شتلة من هذا المقاس.',
    facts:[['السعة','200'],['الموجود','115'],['يمكن إضافة','85']]}
  }
 ];
}

export function example(){
 const plan=initial(),groups=new Map(),layout=cases();
 plan.demo=true;
 plan.zones=plan.zones.map(zone=>{
  const {rows,content='',next='',...details}=layout[Number(zone.number)-1];
  const link=rows.length?'demo:'+zone.id:'';
  if(link)groups.set(link,{kind:'example',id:link,rows});
  const p=details.percent,space=p==null?'?':p===0?'free':p===100?'full':'part';
  return {...zone,...details,demo:true,content,next,link,space};
 });
 const waiting=[
  {key:'sidr-pot40',name:'سدر بلدي',spec:'مركن 40',qty:20},
  {key:'jacaranda-bag',name:'جاكرندا',spec:'كيس زراعة',qty:10}
 ];
 return {plan,groups,waiting};
}

export function exampleBlock(zone){
 if(zone?.use==='water')return 'محطة الري مخصصة للمعدات.';
 if(zone?.use==='service'&&zone.space==='full')return 'منطقة التحميل مشغولة بالكامل.';
 return '';
}

function receiveExample(groups,zone,plant,qty){
 if(!zone.link){
  zone.link='demo:'+zone.id;
  groups.set(zone.link,{kind:'example',id:zone.link,rows:[]});
 }
 const {rows}=groups.get(zone.link);
 const {name,spec}=plant;
 const match=rows.find(r=>!r.area&&!r.unconfirmed&&Number.isSafeInteger(r.qty)&&r.name===name&&r.spec===spec);
 if(match)match.qty+=qty;
 else rows.push({name,spec,qty});

 // A plant count alone cannot establish the occupied square metres.
 if(zone.use==='open'){
  zone.use='plants';zone.space='?';zone.percent=null;
 }
 zone.content=zone.next='';
 const prior=zone.scenario;
 const distributed=(prior.distributed||0)+qty;
 const total=rows.reduce((sum,r)=>r.area||r.unconfirmed||r.qty==null?sum:sum+r.qty,0);
 const held=rows.reduce((sum,r)=>sum+(r.held||0),0);
 const pending=prior.tag==='review'||prior.tag==='waiting';
 const facts=[['من الساحة',String(distributed)],['رصيد الشتلات',String(total)]];
 if(held)facts.push(['المحجوز',String(held)]);
 zone.scenario={
  tag:pending?prior.tag:held?'reserved':'sample',distributed,
  title:pending?prior.title:'توزيع من ساحة الانتظار',
  detail:pending?prior.detail:'استلم الحوض '+qty+' من '+name+' · '+spec+' في آخر دفعة.',
  facts
 };
}

// A complete split is a single reversible operation on the in-memory example.
export function distributeExample(samples,key,parts){
 if(samples?.plan?.demo!==true||!(samples.groups instanceof Map)||!Array.isArray(samples.waiting))
  throw Error('التوزيع متاح في المثال فقط.');
 const source=samples.waiting.find(r=>r.key===key);
 if(!source||source.area||!Number.isSafeInteger(source.qty)||source.qty<1)
  throw Error('اختر صنفا له رصيد في ساحة الانتظار.');
 if(!Array.isArray(parts)||!parts.length)throw Error('اختر الحوض للتوزيع.');
 const split=new Map();
 let remaining=source.qty;
 for(const part of parts){
  const {number,qty}=part||{};
  const zone=samples.plan.zones.find(z=>z.demo&&isBed(z)&&z.number===number);
  if(!zone)throw Error('اختر رقم حوض من الخريطة.');
  const reason=exampleBlock(zone);
  if(reason)throw Error(reason);
  if(split.has(number))throw Error('تكرر الحوض '+number+' في التوزيع.');
  if(!Number.isSafeInteger(qty)||qty<1)throw Error('أدخل عددا صحيحا أكبر من صفر لكل حوض.');
  if(qty>remaining)throw Error('مجموع الكميات يتجاوز الرصيد المتاح في الساحة.');
  remaining-=qty;
  split.set(number,qty);
 }
 const next=structuredClone(samples);
 const plant=next.waiting.find(r=>r.key===key);
 plant.qty=remaining;
 for(const zone of next.plan.zones){
  if(split.has(zone.number))receiveExample(next.groups,zone,plant,split.get(zone.number));
 }
 return next;
}
