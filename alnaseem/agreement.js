/* Negotiation sheet. No personal terms are included in the public starter. */
const states=['للنقاش','متفق عليه مبدئيا','مؤجل'];
const moneyFmt=new Intl.NumberFormat('en-US',{maximumFractionDigits:2});
const fmt=n=>Number.isFinite(n)?moneyFmt.format(n):'—';
const h=t=>String(t??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const cash=n=>n==null?'—':`<bdi class="ag-num" dir="ltr">${fmt(n)} <span aria-label="ريال سعودي" class="ag-sar">⃁</span></bdi>`;
const digit=s=>String(s).replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)).replace(/[,٬،\s]/g,'').replace(/٫/g,'.').replace(/−/g,'-');
const dateText=d=>d?d.split('-').reverse().join('/'):'يحدد بالاتفاق';
const time=t=>new Intl.DateTimeFormat('ar-SA-u-ca-gregory-nu-latn',{day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit',hourCycle:'h23'}).format(new Date(t));
const clone=x=>JSON.parse(JSON.stringify(x));
const cents=n=>Math.round(n*100);
const addMoney=xs=>xs.reduce((sum,n)=>sum+cents(n),0)/100;
const statusFor=p=>({owner:'role',lead:'role',entity:'role',start:'role',months:'role',effort:'role',powers:'authority',pay:'salary',due:'salary',awards:'launch',phase:'launch',buildFee:'launch',buildDue:'launch',pool:'bonus',basis:'base',period:'base',base:'base',target:'base',rate:'bonus',cap:'bonus',settle:'bonus',linked:'bonus',metrics:'results',reply:'ownerDuty',report:'report',notice:'exit'})[p];
const operator=d=>d.lead.trim()||'المطور', owner=d=>d.owner.trim()||'المالك';
const party=(d,p)=>[operator(d),owner(d),'بموافقة الطرفين'][p];
const clause=(id,title,body)=>({id,title,body,stage:0,left:'',right:'',condition:''});
const award=(title,amount)=>({title,amount,hit:true});
const metric=(title,weight,target,source)=>({title,weight,target,source,score:100});
const power=(title,who,limit)=>({title,who,limit});

function legacyDraft(seed={}){
 const {owner='',lead='',pay=0,amount=0,rate=0,base=0,forecast=0}=seed;
 const d={owner,lead,entity:'مشاتل النسيم',start:'2027-01-01',months:12,phase:3,buildFee:amount,buildDue:'دفعات شهرية متساوية خلال التأسيس',pool:seed.pool||0,effort:'إدارة دون تفرغ كامل، مع اجتماع أسبوعي وزيارات ميدانية حسب حاجة العمل.',
  reply:5,pay,due:'نهاية كل شهر',rate,cap:0,settle:30,basis:1,base:0,target:base,startGross:seed.startGross||0,team:seed.team||0,startCost:0,
  forecast,other:0,exclude:0,linked:false,report:10,notice:30,
  powers:[
   power('اختيار الفريق وتعيينه وتغييره وتقييمه',0,'دون موافقة فردية من المالك، وفق الأنظمة والميزانية'),
   power('الأجور والحوافز وتنظيم الفريق',0,'ضمن ميزانية الرواتب'),
   power('التسعير والخصومات وشروط البيع',0,'وفق سياسة البيع والائتمان'),
   power('الشراء والتعاقد مع الموردين والمستشارين',0,'ضمن الميزانية والتفويض المكتوب'),
   power('تطوير المنتجات وقنوات البيع',0,'ضمن خطة التشغيل'),
   power('الميزانية السنوية وتجاوزها',1,'اعتماد مكتوب'),
   power('الاقتراض والضمانات وبيع الأصول الرئيسية',1,'تفويض خاص عند الحاجة'),
   power('التوسع خارج الميزانية أو تغيير الملكية',1,'وفق صلاحيات المالك والجهات المختصة')],
  awards:[award('تحديد المسؤول عن كل موقع وتعيين الفريق وتطبيق الصلاحيات على طلب شراء وعرض سعر فعليين.',0),
   award('تسليم جرد موثق وحركة البيع والنقل والتالف، وتقرير مالي شهري يبين الأرقام التي لا تزال قيد التحقق.',0),
   award('تحديد فرص تطوير الإنتاج والبيع وخطة التشغيل، والاتفاق على مستهدفات قابلة للقياس للفترة التالية.',0)],
  metrics:[
   metric('تحقيق الربح التشغيلي المعدل',35,'يعتمد بعد التأسيس ويقاس قبل التكلفة الإضافية للفريق','تقرير مستقل عن ربحية المالك'),
   metric('مبيعات العملاء الخارجيين',20,'هدف للفترة يراعي الموسم وكميات الشتلات الجاهزة','فواتير العملاء بعد المرتجعات'),
   metric('التحصيل في موعده',15,'نسبة المبالغ المحصلة من المستحق خلال الفترة','أعمار الديون وكشف البنك'),
   metric('جاهزية الإنتاج للتوريد',15,'نسبة الطلبات التي لبيت بمواصفات العميل في موعدها','سجل الطلبات والتسليم'),
   metric('استقلال التشغيل',15,'استمرار التشغيل 30 يوما دون تدخل المالك في القرارات اليومية','سجل القرارات والتقرير الشهري')],
  terms:[
   clause('role','الأطراف ونطاق الإدارة','يكلف المالك المطور بإدارة المزارع والمشاتل وتطويرها. يبني المطور في المرحلة الأولى فريق العمل وينظم المسؤوليات ويضبط البيانات. وفي المرحلة التالية يطور الإنتاج والبيع وقنوات السوق ويقود التشغيل وفق المستهدفات المتفق عليها. يثبت الطرفان عند التسلم الأرصدة والعهد والالتزامات وما بقي قيد المراجعة.'),
   clause('authority','الصلاحيات والقرارات','للمطور كامل صلاحيات الإدارة والتطوير ضمن الميزانية المعتمدة وما لم يحجز صراحة للمالك أدناه. يختار الفريق المناسب ويعينه ويحدد مسؤولياته وأجوره ويستبدله ويستعين بالمختصين دون الرجوع للمالك في كل تعيين. تمر تعليمات التشغيل إلى الفريق من خلاله أو من يفوضه. وتصدر تفويضات التوقيع والتمثيل اللازمة من صاحب الصفة.'),
   clause('ownerDuty','التزامات المالك','يسلم المالك البيانات والعقود ويفصح عن الالتزامات السابقة. يتيح للفريق الموارد والسيولة المعتمدة وينظم المسحوبات حتى لا يتعطل التشغيل. يوثق الطرفان أثر أي تأخير على التنفيذ.'),
   clause('salary','التشغيل والمقابل الشهري','يستحق المطور مقابلا شهريا عن الإدارة والتطوير يبدأ بعد انتهاء مرحلة التأسيس. لا يجمع هذا المقابل مع مقابل التأسيس عن الأشهر نفسها. تستقل مصروفات النشاط المعتمدة والمؤيدة بمستندات عن هذا المقابل.'),
   clause('launch','مرحلة التأسيس ومقابلها','يستحق المطور مقابلا مستقلا عن أعمال البناء المؤسسي ولا يشترط لاستحقاقه تحقيق نمو في الأرباح أو اكتمال الدفاتر السابقة. يعد الطرفان محضرا يثبت المنجز وما بقي وسبب التأخير. إن رصدت مكافأة إضافية لنتيجة محددة فتصرف عند ثبوتها بمحضر مشترك.'),
   clause('team','أثر تعيين الفريق','تظهر تكلفة الفريق كاملة في حسابات المنشأة وربح المالك. يستبعد من تقييم المطور وحساب حافزه الأثر المباشر للتكلفة الإضافية الموثقة لفريق التطوير المعين ضمن صلاحياته. تقاس المستهدفات على الأساس نفسه دون استبعاد الرواتب القائمة أو احتساب التكلفة مرتين. ولا تدخل تكاليف مرحلة التأسيس في قياس التشغيل.'),
   clause('base','بداية القياس','لا تعتمد الأرباح المسجلة سابقا تلقائيا. يراجع الفريق الجرد والتالف والإهلاك والتكاليف والتحويلات الداخلية. تسجل الفروقات القديمة في فتراتها دون تحميلها للمطور أو اعتبارها إنجازا له. يتفق الطرفان كتابة بنهاية التأسيس على طريقة القياس ومستهدفات المدة التالية مع مراعاة الموسم. لا يستحق حافز مالي عن معيار لم يحدد مسبقا.'),
   clause('bonus','حافز مرحلة التشغيل','يعد المحاسب كشف الحافز عن فترة التشغيل فقط بعد تحميلها مقابل الإدارة والمصروفات الخاصة بها وقبل الحافز نفسه. يطبق بند تكلفة الفريق ويستبعد أثر المكاسب الاستثنائية المتفق عليها. يعتمد الطرفان الكشف كتابة. الحافز مقابل أداء ولا يمنح حصة ملكية.'),
   clause('results','النتائج ومؤشرات الأداء','يحدد الطرفان مستهدف كل مؤشر وطريقة إثباته في بداية فترة القياس، ويراجعان الأداء كل ربع سنة. يثبتان نسبة تحقق كل مؤشر من 0% إلى 100% من واقع السجلات. نمو الأرباح هدف يقاس وفق النتائج الفعلية ولا يضمن المطور ربحا محددا.'),
   clause('report','التقارير والمتابعة','يقدم المطور تقريرا شهريا يبين المبيعات والتحصيل وربحية المواقع والمتاح من الشتلات والتالف والقرارات المطلوبة من المالك. يناقش الطرفان الفروقات والإجراءات التصحيحية وموعد تنفيذها.'),
   clause('change','تغير الظروف والخلافات','إذا تغير التمويل أو أضيف استثمار أو أثر قرار المالك في التنفيذ، يوثق الطرفان أثره ويعدلان المستهدفات كتابة. يناقشان الخلاف أولا، وعند الاختلاف على الحسابات يستعينان بمحاسب مستقل يتفقان عليه، مع حفظ حق اللجوء للجهة المختصة.'),
   clause('exit','التجديد والإنهاء والتسليم','يجدد الاتفاق كتابة. عند الإنهاء وفق العقد والنظام المنطبق، يثبت الطرفان تاريخ التوقف ويقفلان حسابات الفترة الفعلية. تسوى المستحقات عن العمل والنتائج المثبتة حتى ذلك التاريخ بمقارنة مماثلة تراعي الموسم. يسلم المطور العهد والملفات والصلاحيات، ويلتزم الطرفان بالسرية والإفصاح عن تعارض المصالح.')
  ]};
 [d.terms[3],d.terms[4]]=[d.terms[4],d.terms[3]];
 return d;
}

export function calculate(d,rate=d.rate){
 const duration=d.months-d.phase;
 const fixed=duration>0?cents(d.pay)*duration/100:0;
 const setup=addMoney(d.awards.filter(a=>a.hit).map(a=>a.amount)),full=addMoney(d.awards.map(a=>a.amount));
 const launchNet=addMoney([d.startGross,-d.startCost,-d.buildFee,-setup]);
 const actual=addMoney([d.forecast,-fixed,-d.other,-d.team]);
 const net=addMoney([launchNet,actual]);
 const weight=addMoney(d.metrics.map(m=>m.weight));
 const score=weight===100?Math.round(d.metrics.reduce((s,m)=>s+cents(m.weight)*cents(m.score),0)/10000)/100:null;
 const ref=d.basis===1?d.target:d.base;
 const measured=addMoney([actual,d.team,-d.exclude]);
 const eligible=Math.max(0,addMoney([measured,-ref]));
 const kpi=d.basis===2;
 const ok=duration>0&&(!(d.linked||kpi)||score!=null);
 const gross=ok?Math.round(cents(kpi?d.pool:eligible)*(kpi?1:rate/100)*((kpi||d.linked)?score/100:1))/100:null;
 const bonus=ok?Math.min(gross,kpi?Infinity:d.cap||Infinity):null;
 const total=ok?addMoney([d.buildFee,fixed,setup,bonus]):null;
 const remain=ok?addMoney([net,-bonus]):null;
 const diff=ok?addMoney([actual,-bonus]):null;
 return {duration,launchNet,actual,fixed,setup,full,net,weight,score,eligible,ref,measured,bonus,total,remain,diff,ok,gross,kpi};
}
function timeline(d){
 const c=calculate(d);
 if(c.duration<=0)return 'يجب أن تكون مدة الاتفاق أطول من مدة التأسيس.';
 if(!/^\d{4}-\d{2}-\d{2}$/.test(d.start))return 'حدد تاريخ البدء في بند الأطراف.';
 const [y,m,day]=d.start.split('-').map(Number);
 function date(i,minus=0){
  const last=new Date(Date.UTC(y,m+i,0)).getUTCDate();
  const stamp=new Date(Date.UTC(y,m-1+i,Math.min(day,last)-minus));
  return dateText(stamp.toISOString().slice(0,10));
 }
 return `التأسيس من <bdi>${date(0)}</bdi> إلى <bdi>${date(d.phase,1)}</bdi> · التشغيل من <bdi>${date(d.phase)}</bdi> إلى <bdi>${date(d.months,1)}</bdi>`;
}
const methods=['مقارنة بفترة سابقة موثقة','هدف جديد لفترة التشغيل','مؤشرات أداء دون مرجع مالي'];

const duties=[
 ['run','الإدارة التنفيذية','يختار الفريق ويعينه، يوزع العمل ويقرر احتياج كل موقع في حدود الميزانية.','people'],
 ['build','التطوير المؤسسي','ينظم العمل من الجرد إلى البيع والتحصيل. يحدد من ينفذ كل خطوة ومن يراجعها.','list'],
 ['grow','تطوير الأعمال','يطور الإنتاج والبيع ويبحث عن عملاء جدد لتوريد الشتلات. يتابع أثر ذلك على الربح.','rise']
];
const talkTopics=['الهدف','العمل اليوم','القرارات','التأسيس','النجاح'];
// Every response has one source. A second wording is optional and tracks the response it was based on.
const ask=(key,group,term,label,question,options=[],include=true,example='')=>
 ({key,group,term,label,question,options,include,example});
const questions=[
 ask('reason',0,'role','سبب التكليف','ما أهم شيء ودك يتغير في المشاتل؟',[],true,'مثلا أقدر أتابع العمل بدون ما أرجع لكل طلب'),
 ask('future',0,'role','هدف السنوات القادمة','وين ودك توصل المشاتل بعد 3 سنوات؟'),
 ask('priority',0,'role','الأولوية الآن','وش نبدأ فيه؟',['تنظيم العمل','تحسين الربح من المواقع الحالية','التوسع في السوق']),
 ask('wish',0,'results','نتيجة ينتظرها المالك','وش النتيجة اللي تتمناها وما قدرت تحققها إلى الآن؟'),
 ask('involvement',0,'authority','دور المالك','بعد التكليف، وش تبي يبقى من دورك؟',['أتابع النتائج فقط','أشارك في قرارات محددة','أتابع العمل اليومي']),
 ask('time',1,'launch','ما يأخذ وقت المالك','وش أكثر 3 أمور تأخذ من وقتك؟',[],false),
 ask('unseen',1,'base','أمور تحتاج مراجعة','وين تتوقع أننا نخسر فلوس؟',[],false,'اكتب ما يحتاج فحص حتى لو المبلغ غير معروف'),
 ask('stops',1,'authority','قرارات نحتاج تفويضها','إذا غبت أسبوع، وش يتعطل بغيابك؟',[],true,'مثلا اعتماد الخصم أو شراء مستلزمات المزرعة'),
 ask('info',1,'report','ما يريده المالك في التقرير','وش المعلومات اللي تحتاجها وما تصلك اليوم؟',[],true,'مثلا الكميات الجاهزة للبيع والمبالغ المتأخرة'),
 ask('past',1,'change','تجارب سابقة','وش جربت تطور من قبل؟ وليه ما استمر؟',[],false),
 ask('structure',2,'authority','توزيع المسؤوليات','إلى أي حد يقدر {lead} يغير توزيع العمل بين الفريق؟',['يعيد توزيع العمل حسب الحاجة','يراجع المالك عند تغيير مسؤول موقع']),
 ask('hiring',2,'authority','اختيار الفريق','كيف تبي {lead} يختار الفريق ويعينه أو يغيره؟',['يقرر ضمن الميزانية','يرجع للمالك في وظائف محددة']),
 ask('reserved',2,'authority','قرارات تخص المالك','وش القرارات اللي تحتاج موافقتك؟',[],true,'مثلا شراء أرض أو فتح موقع جديد'),
 ask('keep',2,'change','حدود التغيير','وش الأشياء اللي تبي نحافظ عليها كما هي؟'),
 ask('budget',3,'ownerDuty','ميزانية التطوير','كم تقدر تخصص للتطوير في السنة الأولى؟',[],true,'اذكر المبلغ بالريال وهل يشمل رواتب الفريق'),
 ask('available',3,'ownerDuty','ما يوفره المالك','وش تقدر توفر للفريق من أول يوم؟',[],true,'مثلا السجلات والمحاسب وصلاحيات الأنظمة'),
 ask('first',3,'launch','أول نتيجة مطلوبة','بنهاية أول {phase} أشهر، وش تبي تشوف مطبق فعلا؟',[],true,'مثلا أعرف من السجل وش أقدر أبيع اليوم'),
 ask('proof',4,'results','دليل النجاح','بعد سنة، كيف تعرف أن {lead} نجح؟',[],true,'مثلا أقدر أغيب شهر والبيع والتحصيل مستمرين'),
 ask('steady',4,'results','استقلال الفريق مع ثبات الربح','لو بقي الربح مثل ما هو، لكن الفريق صار يدير العمل وتقدر تغيب شهر، كيف تقيم النتيجة؟',['نجاح','نجاح جزئي','ما يكفي'],false),
 ask('profit',4,'bonus','نمو الربح مع بقاء الاعتماد على المالك','لو زاد الربح 20% وبقي كل قرار يرجع لك، كيف تقيم النتيجة؟',['نجاح','نجاح جزئي','ما يكفي'],false)
];
function emptyBrief(){
 return {title:'المدير العام المكلف بالتطوير المؤسسي وتنمية الأعمال',
  ...Object.fromEntries(duties.map(([key,,text])=>[key,text])),
  daily:'الفريق يدير العمل اليومي في المواقع تحت إشرافه.',
  answers:Object.fromEntries(questions.map(x=>[x.key,{text:'',include:x.include,wording:'',source:''}]))};
}
const template21=legacyDraft();
const plainTerms={
 role:['دور المدير وطريقة العمل','يكلف المالك المدير بإدارة المزارع والمشاتل وتطويرها. في البداية يسجل الطرفان ما تسلمه المدير من أموال وعهد والتزامات وما يحتاج مراجعة.'],
 authority:['من يقرر؟','يتخذ المدير قرارات العمل ضمن الميزانية والصلاحيات في الجدول. له اختيار فريقه وتعيينه وتحديد مهامه وأجوره ضمن هذه الحدود. يوجه الموظفين بنفسه أو عن طريق من يكلفه. ويصدر صاحب الصلاحية ما يلزم للتوقيع والتمثيل.'],
 ownerDuty:['ما يوفره المالك','يسلم المالك السجلات والعقود، ويوضح الالتزامات السابقة. يوفر المبالغ المتفق عليها وينظم سحوباته حتى يستمر العمل. يسجل الطرفان أي تأخير وأثره.'],
 launch:['التأسيس ومقابله','للتأسيس مقابل مستقل عن نمو الربح واكتمال الحسابات القديمة. في نهاية المرحلة يسجل الطرفان ما تم وما بقي وسببه. إذا خصصا مكافأة إضافية لنتيجة، تصرف بعد توثيق تحققها.'],
 salary:['المقابل الشهري','يبدأ المقابل الشهري بعد نهاية التأسيس. لا يصرف المقابلان عن الأشهر نفسها. تسدد مصاريف العمل المعتمدة بشكل مستقل بعد تقديم ما يثبتها.'],
 team:['تكلفة الفريق','تظهر تكلفة الفريق كاملة في حسابات المشاتل. عند قياس أداء المدير وحساب حافزه نستبعد التكلفة الإضافية الموثقة لفريق التطوير الذي عينه ضمن صلاحياته. تبقى الرواتب السابقة ضمن المصاريف. نحسب الهدف والنتيجة بالطريقة نفسها. نحسب كل تكلفة مرة فقط ونفصل التأسيس عن التشغيل.'],
 base:['من أين نبدأ القياس؟','يراجع الفريق الجرد والتالف والإهلاك والتكاليف والنقل بين المواقع. يتحقق من الربح السابق قبل اعتماده. تعود فروقات الماضي إلى فترتها فلا تحسب للمدير ولا عليه. بنهاية التأسيس يتفق الطرفان كتابة على أهداف التشغيل وطريقة القياس مع مراعاة موسم البيع. يقتصر الحافز على ما اتفقا عليه مسبقا.'],
 bonus:['حافز التشغيل','يحسب المحاسب الحافز على فترة التشغيل فقط. يخصم مقابل الإدارة ومصاريف الفترة ويطبق بند تكلفة الفريق ويستبعد المكاسب الاستثنائية المتفق عليها. يحسب الربح قبل خصم الحافز. يعتمد الطرفان الحساب كتابة. الحافز مقابل أداء ولا يعطي حصة في الملكية.'],
 results:['كيف نقيس النجاح؟','يحدد الطرفان في بداية الفترة هدف كل مؤشر وكيف يثبتانه. يراجعان النتائج كل 3 أشهر ويحددان نسبة الإنجاز من 0% إلى 100% من السجلات. يسعى المدير لزيادة الربح دون ضمان مبلغ محدد.'],
 report:['التقرير الشهري','يرفع المدير كل شهر تقريرا عن البيع والتحصيل وربح كل موقع والمتاح للبيع والتالف وقرارات المالك المطلوبة. يناقش الطرفان الفروقات ويتفقان على ما سيتغير ومتى.'],
 change:['تغير الخطة والخلافات','إذا تغير التمويل أو زاد الاستثمار أو أثر قرار المالك على العمل، يسجل الطرفان الأثر ويعدلان الأهداف كتابة. يناقشان أي خلاف، وإذا اختلفا على الحسابات يختاران محاسبا مستقلا. يبقى لكل طرف حق الرجوع للجهة المختصة.'],
 exit:['التجديد وإنهاء الاتفاق','يجدد الطرفان الاتفاق كتابة. عند انتهائه وفق الاتفاق والنظام يحددان آخر يوم ويقفلان الحسابات. يحسبان المستحقات عن العمل والنتائج المثبتة حتى ذلك اليوم بمقارنة تراعي الموسم. يسلم المدير العهد والملفات والصلاحيات. يحافظ الطرفان على السرية ويكشفان أي تعارض مصالح.']
};
const simpleEffort='المدير غير متفرغ. يجتمع مع الفريق كل أسبوع ويزور المواقع حسب الحاجة.';
const launchProof=[
 'تحديد أهم المشكلات وترتيبها حسب أثرها على العمل.',
 'تحديد مسؤول كل موقع ومن يقرر ومن يراجع.',
 'تعيين من يحتاجه الفريق أو تحديد موعد شغل الوظائف المتبقية.',
 'عرض تقرير لشهر فعلي يبين ربح المواقع وما يحتاج مراجعة.',
 'مطابقة عينة من الجرد وتسجيل البيع والنقل والتالف ومعرفة المتاح للبيع.',
 'تجربة طلب شراء وعرض سعر وتحصيل مبلغ وفق الصلاحيات.',
 'تقديم خطة لبقية السنة تبين الفرص والتكلفة والنتائج المقترحة. يعتمد الطرفان الأهداف قبل بدء القياس.'
];
// Update pristine prompts only. Negotiated text, additions, metrics and amounts always win.
function refreshTemplate(d){
 const untouched=k=>d.terms.find(t=>t.id===k)?.stage===0;
 for(const t of d.terms){
  const old=template21.terms.find(x=>x.id===t.id);
  if(!old||t.stage!==0||t.body!==old.body||t.title!==old.title)continue;
  [t.title,t.body]=plainTerms[t.id];
 }
 if(untouched('role')&&d.effort===template21.effort)d.effort=simpleEffort;
 if(untouched('launch')&&JSON.stringify(d.awards)===JSON.stringify(template21.awards))d.awards=launchProof.map(t=>award(t,0));
 return d;
}
export function createDraft(seed={}){
 return refreshTemplate({...legacyDraft(seed),brief:emptyBrief()});
}
const asked=(d,x)=>x.question.replaceAll('{lead}',()=>operator(d)).replaceAll('{phase}',String(d.phase));
const answer=(d,x)=>d.brief.answers[x.key];
const answered=(d,x)=>!!answer(d,x).text.trim();
const answeredAll=(d,list=questions)=>list.filter(x=>answered(d,x));
const topicList=i=>questions.filter(x=>x.group===i);
const linkedTo=(d,term)=>answeredAll(d).filter(x=>x.term===term);
const clauseIndex=(d,id)=>d.terms.findIndex(t=>t.id===id);
const pending=a=>!!a.wording.trim()&&a.source.trim()!==a.text.trim();
const publicText=a=>a.wording.trim()||a.text.trim();
const briefSummary=(d,id)=>linkedTo(d,id).filter(x=>answer(d,x).include);
function rolePrint(d){
 const b=d.brief;
 return line('المسمى',h(b.title))+duties.map(([key,label])=>line(label,h(b[key]))).join('')+line('متابعة المواقع',h(b.daily));
}
function linkedPrint(d,id,notes){
 const rows=linkedTo(d,id);
 const printed=briefSummary(d,id).map(x=>{
  const a=answer(d,x);
  return line(x.label,pending(a)?'تغير جواب المالك. تراجع الصياغة قبل الاتفاق.':h(publicText(a)));
 }).join('');
 const comments=notes?rows.filter(x=>!answer(d,x).include||answer(d,x).wording.trim()).map(x=>
  line(asked(d,x),h(answer(d,x).text))).join(''):'';
 return printed+(comments?`<aside><b>من نقاش التكليف</b>${comments}</aside>`:'');
}
export function printBrief(d){
 return `<article class="ag-document"><div class="ag-docbrand"><b>${h(d.entity)}</b><span>للنقاش مع المالك</span></div>
 <h1>وثيقة تكليف المطور</h1>
 <div class="ag-docparties"><span>المالك　<b>${h(owner(d))}</b></span><span>المطور　<b>${h(operator(d))}</b></span></div>
 <h2>دور ${h(operator(d))}</h2>${rolePrint(d)}${line('الحضور',h(d.effort))}
 ${talkTopics.map((title,i)=>`<section><h2>${i+1}. ${title}</h2>${topicList(i).map(x=>{
  const a=answer(d,x);return `<div class="ag-answer-paper"><p><b>${h(asked(d,x))}</b></p><p>${h(a.text.trim()||'لم نناقشه بعد')}</p>
  ${a.text.trim()?`<small>البند ${clauseIndex(d,x.term)+1} · ${a.include?(pending(a)?'تحتاج الصياغة مراجعة':'ضمن المسودة'):'للنقاش فقط'}</small>`:''}</div>`;
 }).join('')}</section>`).join('')}
 <div class="ag-footnote">تشمل هذه الوثيقة إجابات النقاش. تعرض مسودة الاتفاق الصياغة المختارة لكل بند.</div></article>`;
}


const model=createDraft();
const MAX=99999999999;
const limits={months:[2,120],phase:[1,119],reply:[1,365],report:[1,31],days:[1,3650],settle:[0,365],notice:[0,365],rate:[0,100],weight:[0,100],score:[0,100],forecast:[-MAX,MAX],startGross:[-MAX,MAX],stage:[0,2],who:[0,2],basis:[0,2]};
const integer=new Set(['months','phase','reply','days','report','settle','notice','who','basis','stage']);
const sizes={terms:36,powers:40,awards:20,metrics:24};
const id=()=>crypto.getRandomValues(new Uint32Array(3)).join('');
const format='nursery-discussion-v2';
export function newBook(seed){
 return {format,current:createDraft(seed),versions:[],changed:Date.now()};
}
export function checkBook(input){
 function parse(v,t,k){
  if(Array.isArray(t)){
   if(!Array.isArray(v)||v.length>sizes[k]||(k==='terms'&&v.length<model.terms.length))throw Error('rows');
   return v.map(d=>parse(d,t[0],k));
  }
  if(typeof t==='object'){
   if(!v||typeof v!=='object')throw Error('shape');
   return Object.fromEntries(Object.entries(t).map(([key,val])=>[key,parse(v[key],val,key)]));
  }
  if(typeof v!==typeof t||typeof v==='string'&&v.length>6000)throw Error('type');
  if(typeof t==='number'){
   const [lo,hi]=limits[k]||[0,MAX];
   if(!Number.isFinite(v)||v<lo||v>hi||integer.has(k)&&!Number.isInteger(v))throw Error('number');
   return cents(v)/100;
  }
  return v;
 }
 const legacy=input?.format==='nursery-discussion-v1';
 function draft(v,live=false){
  const copy=parse(legacy?{...v,brief:emptyBrief()}:v,model);
  if(copy.terms.some((t,i)=>i<model.terms.length?t.id!==model.terms[i].id:!/^custom\d+$/.test(t.id))||new Set(copy.terms.map(t=>t.id)).size!==copy.terms.length)throw Error('terms');
  if(copy.phase>=copy.months)throw Error('period');
  if(legacy&&live){
   refreshTemplate(copy);
   // Adding the three responsibilities is a substantive addition to the first term.
   if(copy.terms[0].stage===1)copy.terms[0].stage=0;
  }
  return copy;
 }
 if(!input||(!legacy&&input.format!==format)||!Array.isArray(input.versions)||input.versions.length>10)throw Error('format');
 const versions=input.versions.map(v=>{if(typeof v.title!=='string'||v.title.length>120||!Number.isFinite(+new Date(v.at)))throw Error('version');return {title:v.title,at:v.at,draft:draft(v.draft)}});
 return {format,current:draft(input.current,true),versions,changed:Number.isFinite(input.changed)?input.changed:Date.now()};
}
const icons={
 people:'M9 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8M2 21v-2a6 5 0 0 1 6-5h2a6 5 0 0 1 6 5v2M16 4a4 4 0 0 1 0 8M18 15q4 1 4 6',
 rise:'M3 17l6-6 4 4 8-9M15 6h6v6',
 brief:'M9 4h-4v17h14V4h-4M9 2h6v4H9zM8 11h8M8 15h5',
 check:'M4 12l5 5L20 6', cloud:'M6 18H5a4 4 0 0 1-.3-8A7 7 0 0 1 18 8a5 5 0 0 1 .3 10H17M8 15l3 3 5-6',
 paper:'M6 3h8l4 4v14H6zM14 3v5h4M9 12h6M9 16h4',scale:'M12 3v17m-5 0h10M3 7l9-2 9 2M6 7l-4 8h8L6 7zm12 0-4 8h8l-4-8z',
 clock:'M3 11a9 9 0 1 1 2 7M3 5v6h6m3-4v6l4 2',prev:'M9 5l7 7-7 7',next:'M15 5l-7 7 7 7',
 plus:'M12 5v14M5 12h14',close:'M6 6l12 12M18 6 6 18',printer:'M6 8V3h12v5M6 17H3V9h18v8h-3M6 14h12v7H6z',
 copy:'M8 8h12v13H8zM16 8V3H3v13h5',download:'M12 3v12M6 10l6 6 6-6M4 16v5h16v-5',save:'M4 3h13l4 4v14H3V3zM8 3v6h8V3M7 21v-8h10v8',
 money:'M4 18V9m5 9V5m6 13v-5m5 5V3',edit:'M4 16L16 4l4 4L8 20H4zM14 6l4 4',up:'M12 20V5M5 12l7-7 7 7',list:'M10 6h11m-11 6h11m-11 6h11M3 5l2 2 3-4M3 12l2 2 3-4M3 18l2 2 3-4'
};
const ico=k=>k?`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${icons[k]}"/></svg>`:'';
const btn=(act,title,icon='',cls='',attrs='')=>`<button type="button" data-ag="${act}" class="ag-btn ${cls}" ${attrs}>${ico(icon)}${h(title)}</button>`;
const escOpt=(arr,v)=>arr.map((t,i)=>`<option value="${i}" ${i===v?'selected':''}>${h(t)}</option>`).join('');
const get=(o,k)=>k.split('.').reduce((x,n)=>x[n],o);
const put=(o,k,v)=>{const a=k.split('.'),p=a.pop();a.reduce((x,n)=>x[n],o)[p]=v};
const pair=(a,b,c='')=>`<div class="ag-pair ${c}"><span>${a}</span><strong>${b}</strong></div>`;
const sumRow=(a,b)=>pair(a,cash(b));
const percentage=n=>n==null?'—':`<bdi dir="ltr">${fmt(n)}%</bdi>`;
const line=(label,output)=>`<p><strong>${h(label)}</strong>　${output}</p>`;
const details=(title,body)=>`<details class="ag-fold"><summary>${title}</summary>${body}</details>`;
const card=(title,body)=>`<section class="ag-card">${title?`<h3>${title}</h3>`:''}${body}</section>`;


function printTable(head,rows){
 return `<table><thead><tr>${head.map(t=>`<th>${h(t)}</th>`).join('')}</tr></thead><tbody>${rows.map(row=>`<tr>${row.map(t=>`<td>${t}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
}
export function printDraft(d,notes=false,example=false){
 const c=calculate(d),o=h(owner(d)),l=h(operator(d));
 const data={
  role:rolePrint(d)+line('مدة التكليف',`${d.months} شهر ابتداء من <bdi dir="ltr">${dateText(h(d.start))}</bdi>`)+line('نمط العمل',h(d.effort))+line('مواعيد التنفيذ',timeline(d)),
  authority:printTable(['القرار','صاحب الصلاحية','حدود القرار'],d.powers.map(p=>[h(p.title),h(party(d,p.who)),h(p.limit)])),
  ownerDuty:line('مهلة الرد على طلبات الاعتماد',d.reply+' أيام عمل'),
  salary:line('المقابل الشهري بعد التأسيس',cash(d.pay))+line('موعد الصرف',h(d.due))+line('المقابل الثابت عن '+c.duration+' أشهر تشغيل',cash(c.fixed)),
  launch:line('مدة التأسيس',d.phase+' أشهر من بداية التكليف')+line('مقابل التأسيس كاملا',cash(d.buildFee))+line('طريقة الدفع',h(d.buildDue))+
   printTable(c.full?['نتيجة التأسيس ومعيار قبولها','مكافأة إضافية']:['نتيجة التأسيس ومعيار قبولها'],d.awards.map(a=>c.full?[h(a.title),cash(a.amount)]:[h(a.title)]))+(c.full?line('الحد الأعلى للمكافآت الإضافية',cash(c.full)):''),
  base:line('طريقة القياس المقترحة',methods[d.basis])+(c.kpi?'':line(d.basis?'هدف ربح التشغيل المقترح بعد التأسيس':'ربح الفترة السابقة المماثلة بعد التصحيح',cash(c.ref))),
  bonus:line('معادلة الحافز',c.kpi?`مبلغ أقصاه ${cash(d.pool)} يضرب في نسبة تحقق المؤشرات الموزونة. لا يتطلب احتساب نسبة نمو عن فترة سابقة.`:`${percentage(d.rate)} من الزيادة الموجبة في صافي ربح التشغيل المعدل فوق ${d.basis?'هدف التشغيل':'الربح المرجعي'}. عند غياب الزيادة يكون الحافز صفرا.${d.linked?' يضرب الحافز في نتيجة المؤشرات الموزونة قبل تطبيق الحد الأعلى.':' لا تغير أوزان التقييم مبلغ الحافز.'}`)+
   (!c.kpi&&d.cap?line('الحد الأعلى للحافز',cash(d.cap)):'')+line('الصرف','خلال '+d.settle+' يوم من اعتماد الحسابات.'),
  results:printTable(['المؤشر','المستهدف','المصدر','الوزن'],d.metrics.map(m=>[h(m.title),h(m.target),h(m.source),percentage(m.weight)]))+line('مجموع الأوزان',percentage(c.weight)+(c.weight===100?'':' · يحتاج إلى مراجعة')),
  report:line('موعد تسليم التقرير','خلال أول '+d.report+' أيام من الشهر التالي.'),
  exit:line('مهلة الإشعار المقترحة',d.notice+' يوم، مع مراعاة المدد والأحكام النظامية الواجبة.')
 };
 return `<article class="ag-document"><div class="ag-docbrand"><b>${h(d.entity)}</b><span>مسودة للنقاش · غير موقعة</span></div>
 <h1>اتفاق الإدارة والتطوير</h1><div class="ag-docparties"><span>المالك　<b>${o}</b></span><span>المطور　<b>${l}</b></span></div>
 ${d.terms.map((t,i)=>`<section><h2>${i+1}. ${h(t.title||'بند جديد')} ${notes?`<small>· ${states[t.stage]}</small>`:''}</h2><p>${h(t.body)}</p>${data[t.id]||''}${linkedPrint(d,t.id,notes)}${t.condition?line('شروط إضافية',h(t.condition)):''}
 ${notes?`<aside>${t.right?line(owner(d),h(t.right)):''}${t.left?line(operator(d),h(t.left)):''}</aside>`:''}</section>`).join('')}
 <div class="ag-footnote">راجعوا الأسماء والصلاحيات والأرقام ونوع العقد قبل التوقيع. الاتفاق المبدئي لا يعد توقيعا.</div>
 ${example?`<section class="ag-annex"><h2>ملحق توضيحي · تجربة مالية غير ملزمة</h2>${breakdown(d,c)}${line('نتائج التأسيس المفترضة',h(d.awards.filter(a=>a.hit&&a.amount).map(a=>a.title).join(' • ')||'لا يوجد'))}
 ${(c.kpi||d.linked)?line('نسبة الأداء المفترضة',percentage(c.score)):''}</section>`:''}</article>`;
}
function breakdown(d,c){
 return `<div class="ag-lines"><h4>التأسيس · ${d.phase} أشهر</h4>
 ${sumRow('الربح قبل تكاليف التأسيس',d.startGross)}${sumRow('مقابل التأسيس',d.buildFee)}${c.full?sumRow('المكافآت الإضافية',c.setup):''}${sumRow('تكاليف تأسيس أخرى',d.startCost)}
 ${pair('صافي التأسيس للمالك',cash(c.launchNet),'em')}
 <h4>التشغيل · ${Math.max(0,c.duration)} أشهر</h4>
 ${sumRow('الربح قبل تكاليف الاتفاق',d.forecast)}${sumRow('مجموع المقابل الشهري',c.fixed)}${sumRow('تكلفة الفريق الجديد',d.team)}${sumRow('تكاليف أخرى',d.other)}
 ${pair('الربح الفعلي قبل الحافز',cash(c.actual),'em')}
 ${c.kpi?pair('نسبة الإنجاز',percentage(c.score))+sumRow('قيمة الحافز عند 100%',d.pool):
 sumRow('تضاف للقياس فقط تكلفة الفريق',d.team)+sumRow('تستبعد المكاسب الاستثنائية',d.exclude)+sumRow('الربح المعدل لقياس الأداء',c.measured)+
 sumRow(d.basis?'هدف فترة التشغيل':'الربح المرجعي',c.ref)+sumRow('الزيادة المؤهلة للحافز',c.eligible)}
 ${sumRow('حافز التشغيل',c.bonus)}${pair('صافي التشغيل للمالك',cash(c.diff),'em')}
 <h4>المحصلة للمدتين</h4>
 ${pair('مجموع مقابل '+h(operator(d)),cash(c.total),'em') }${pair('الربح المتبقي لـ'+h(owner(d)),cash(c.remain),'em') }</div>`;
}
function impact(d){
 const c=calculate(d),o=h(owner(d)),l=h(operator(d));
 const rate=c.kpi?c.score:d.rate;
 return `<div class="ag-owner"><span>الربح المتبقي لـ${o}</span><strong>${cash(c.remain)}</strong><small>بعد خصم تكلفة الفريق والحافز</small></div>
 <div class="ag-lead"><span>إجمالي مقابل ${l}</span><strong>${cash(c.total)}</strong><small>منه حافز تشغيل ${cash(c.bonus)}</small></div>
 <div class="ag-rate"><div><span>${c.kpi?'نتيجة المؤشرات':'حافز النمو'}</span><b>${percentage(rate)}</b></div>
 <div class="ag-meter" aria-hidden="true"><i style="width:${rate||0}%"></i></div>
 <small>${c.kpi?'من حد أقصى '+cash(d.pool):'من زيادة مؤهلة قدرها '+cash(c.eligible)}</small></div>`;
}
function formula(d){
 const c=calculate(d);
 return `<div class="ag-note">${c.duration<=0?timeline(d):!c.ok?'أكمل أوزان المؤشرات إلى 100% لحساب الحافز والمقابل.':c.kpi?`الحافز = ${cash(d.pool)} × ${percentage(c.score)} = ${cash(c.bonus)}`:!c.eligible?'لم يتجاوز الربح المعدل أساس المقارنة، لذلك حافز النمو صفر.':`الحافز = ${cash(c.eligible)} × ${percentage(d.rate)}${d.linked?' × '+percentage(c.score):''} = ${cash(c.gross)}${d.cap&&c.gross>d.cap?'، ويطبق السقف '+cash(d.cap):''}`}${c.bonus>0&&c.diff<0?' · ينتج عن هذه الفرضية حافز رغم خسارة التشغيل. راجعا السقف والقدرة على السداد.':''}</div>`;
}
const tally=d=>d.terms.filter(t=>t.stage===1).length;
const weightMsg=d=>{const c=calculate(d);return `<div class="ag-note ${c.weight!==100?'bad':''}">مجموع الأوزان ${percentage(c.weight)} ${c.weight!==100?'· عدل الأوزان حتى يصبح المجموع 100%':'· نتيجة التجربة '+percentage(c.score)}. ${(d.linked||c.kpi)?'تؤثر النتيجة في مبلغ الحافز.':'التقييم مستقل عن الحافز المالي.'}</div>`};
const options=[[3,'وثيقة التكليف','brief'],[0,'بنود الاتفاق','list'],[1,'الأثر المالي','money'],[2,'المسودة والطباعة','paper']];
export function mountAgreement(node,io){
 const book=io.book;
 let d=book.current,tab=3,index=0,showNotes=false,withExample=false,compare=-1,toastTimer;
 const q=s=>node.querySelector(s),qa=s=>Array.from(node.querySelectorAll(s));
 node.classList.add('ag13');node.dir='rtl';
 const maxLength=k=>k.endsWith('.body')?5000:1500;
 const field=(label,k,unit='',hint='')=>{
  const val=get(d,k),numeric=typeof val==='number',date=k==='start';
  const key=k.split('.').at(-1);
  const [lo,hi]=limits[key]||[0,MAX];
  const attrs=numeric?`dir="ltr" inputmode="${integer.has(key)?'numeric':'decimal'}" data-num="${lo},${hi}"`:`maxlength="${maxLength(k)}"`;
  return `<label class="ag-field"><span>${h(label)}</span><span class="ag-box"><input type="${date?'date':'text'}" autocomplete="off" ${attrs} data-k="${k}" value="${numeric?fmt(val):h(val)}" placeholder="${h(hint)}">${unit?`<em>${h(unit)}</em>`:''}</span></label>`;
 };
 const area=(label,k,rows=2,placeholder='')=>`<label class="ag-field"><span>${h(label)}</span><textarea data-k="${k}" rows="${rows}" maxlength="${maxLength(k)}" placeholder="${h(placeholder)}">${h(get(d,k))}</textarea></label>`;
 const select=(label,k,opts)=>`<label class="ag-field"><span>${h(label)}</span><select data-k="${k}">${escOpt(opts,get(d,k))}</select></label>`;
 const check=(label,k)=>`<label class="ag-check"><input type="checkbox" data-k="${k}" ${get(d,k)?'checked':''}><span>${h(label)}</span></label>`;
 const two=(a,b)=>`<div class="ag-two">${a}${b}</div>`;
 const inline=(text,act)=>btn(act,text,'next','ag-plain');
 const section=(title,html)=>`<div class="ag-unit"><h4>${title}</h4>${html}</div>`;
 const sublist=(group,label,render)=>`<div class="ag-items">${d[group].map((item,i)=>`<div class="ag-item ag-${group}"><div>${render(group+'.'+i+'.',i)}</div>${btn('remove:'+group+':'+i,'','close','ag-small',`aria-label="حذف الصف ${i+1}" title="حذف الصف"`)}</div>`).join('')}</div>${btn('add:'+group,label,'plus','ag-plain')}`;

 let topic=0;
 const findQuestion=key=>questions.find(x=>x.key===key);
 const answerPath=x=>'brief.answers.'+x.key+'.';
 const countLine=()=>`<span>سجلنا <b>${answeredAll(d).length}</b> من <b>${questions.length}</b> إجابة</span><div class="ag-progress"><i style="width:${100*answeredAll(d).length/questions.length}%"></i></div>`;
 function rolePanel(){
  const r=d.brief;
  return `<section class="ag-assignment"><div class="ag-row">
   <div><span class="ag-role-label">دور ${h(operator(d))}</span><h3>${h(r.title)}</h3></div>
   ${btn('roleEdit','تعديل الدور','edit','ag-light')}</div>
   <div class="ag-responsibilities">${duties.map(([key,label,,icon])=>`<div><h4>${ico(icon)}${label}</h4><p>${h(r[key])}</p></div>`).join('')}</div>
   <div class="ag-fieldwork">${ico('clock')}<div>${h(d.effort)} ${h(r.daily)}</div></div>
  </section>`;
 }
 function roleFields(){
  return `<div class="ag-role-fields">${field('المسمى','brief.title')}${duties.map(([key,t])=>area(t,'brief.'+key,2)).join('')}
   ${area('من يدير العمل اليومي؟','brief.daily',2)}${area('الحضور والمتابعة','effort',2)}</div>`;
 }
 function questionLink(x){
  const n=clauseIndex(d,x.term);
  return btn('jump:'+x.term,'بند '+(n+1)+' · '+(d.terms[n].title||'بدون عنوان'),'next','ag-target');
 }
 function topicButtons(){
  return talkTopics.map((name,i)=>{
   const ls=topicList(i),n=answeredAll(d,ls).length;
   return `<button type="button" data-ag="topic:${i}" aria-current="${topic===i?'step':'false'}" class="${n===ls.length?'complete':''}">
    <i>${n===ls.length?ico('check'):i+1}</i><span>${name}</span><bdi dir="ltr">${n}/${ls.length}</bdi></button>`;
  }).join('');
 }
 function questionCard(x){
  const a=answer(d,x),prefix=answerPath(x);
  return `<section class="ag-question" data-question="${x.key}">
   <div class="ag-qhead"><label for="ag-q-${x.key}">${h(asked(d,x))}</label>${questionLink(x)}</div>
   ${x.options.length?`<div class="ag-chips">${x.options.map((v,i)=>btn('pick:'+x.key+':'+i,v,'','ag-chip',`aria-pressed="${v===a.text.trim()}"`)).join('')}</div>`:''}
   <textarea id="ag-q-${x.key}" rows="2" data-k="${prefix}text" maxlength="2000" placeholder="${h(x.example||'سجل جواب '+owner(d)+' هنا')}">${h(a.text)}</textarea>
   <div class="ag-qfoot">${check('إدراج الرد في المسودة',prefix+'include')}<span data-qinfo="${x.key}"></span></div>
  </section>`;
 }
 function toClauseStatus(x){
  const a=answer(d,x);
  if(!a.include)return 'للنقاش فقط';
  if(!a.text.trim())return '';
  if(pending(a))return 'تحتاج الصياغة مراجعة';
  return a.wording.trim()?'بصياغة خاصة':'يظهر في البند '+(clauseIndex(d,x.term)+1);
 }
 function recap(){
  const answers=answeredAll(d);
  return `<section class="ag-recap"><div class="ag-row"><h4>أين تظهر الإجابات؟</h4>${btn('review','عرض الوثيقة','paper','ag-plain')}</div>
    ${answers.length?`<div class="ag-summaries">${d.terms.filter(t=>answers.some(x=>x.term===t.id)).map(t=>
     `<button type="button" data-ag="jump:${t.id}"><b>${h(t.title)}</b><span>${linkedTo(d,t.id).length} رد</span>${ico('next')}</button>`).join('')}</div>`:'<p>سجل أول جواب وافتح البند المرتبط به. يبقى نص البند الذي كتبته كما هو.</p>'}
   </section>`;
 }
 function interview(){
  const last=topic===talkTopics.length-1;
  return `<div class="ag-interview">
   <div class="ag-row ag-brief-heading"><h2>وثيقة تكليف المطور</h2><div class="ag-tools">${btn('review','عرض الوثيقة وطباعتها','paper')}</div></div>
   <div data-live="role">${rolePanel()}</div>
   ${!d.owner.trim()||!d.lead.trim()?`<div class="ag-card ag-initial">${two(field('اسم المالك','owner'),field('اسم المطور','lead'))}</div>`:''}
   <section class="ag-card ag-session">
    <div class="ag-row ag-interview-label"><div><h3 data-owner>أسئلة نناقشها مع ${h(owner(d))}</h3><p>اكتب الجواب أو اختر أقرب رد وعدله. نحفظه تلقائيا. أزل علامة الإدراج إذا كان الرد للنقاش فقط.</p></div>
    <div class="ag-counter" data-live="count">${countLine()}</div></div>
    <div class="ag-steps" data-live="steps" role="group" aria-label="محاور النقاش">${topicButtons()}</div>
    <div class="ag-questions">${topicList(topic).map(questionCard).join('')}</div>
    <div class="ag-row ag-nav-foot">${topic>0?btn('topic:'+(topic-1),'السابق','prev'):''}
    ${btn(last?'review':'topic:'+(topic+1),last?'مراجعة الوثيقة':'التالي · '+talkTopics[topic+1],'next','ag-main ag-forward')}</div>
   </section>
   <div data-live="recap">${recap()}</div>
  </div>`;
 }
 function refreshAnswers(){
  if(tab!==3)return;
  for(const x of topicList(topic)){
   const group=q('[data-question="'+x.key+'"]');if(!group)continue;
   const a=answer(d,x);
   group.classList.toggle('filled',answered(d,x));
   group.querySelector('[data-qinfo]').textContent=toClauseStatus(x);
   group.querySelector('.ag-qhead label').textContent=asked(d,x);
   group.querySelectorAll('.ag-chip').forEach((b,n)=>b.setAttribute('aria-pressed',String(a.text.trim()===x.options[n])));
  }
  if(q('[data-owner]'))q('[data-owner]').textContent='أسئلة نناقشها مع '+owner(d);
 }
 function wordingPreview(x){
  const a=answer(d,x);
  if(!a.include)return '<small>للنقاش فقط. لن يظهر هذا الرد في نص الاتفاق.</small>';
  if(pending(a))return `<div class="ag-note bad">تغير جواب المالك. اختر الصياغة التي تمثل الاتفاق الآن.
    <div class="ag-tools">${btn('useReply:'+x.key,'استخدام الجواب الجديد','check')+btn('keepText:'+x.key,'إبقاء صياغتي','edit')}</div></div>`;
  return `<div class="ag-auto"><strong>${h(x.label)}</strong>　${h(publicText(a))}</div>`;
 }
 function linksUnderTerm(term){
  const ls=linkedTo(d,term);
  const relevant=questions.find(x=>x.term===term);
  if(!ls.length)return relevant?`<div class="ag-noanswers">${btn('respond:'+relevant.key,'ناقش هذا البند مع '+owner(d),'people','ag-plain')}</div>`:'';
  return `<section class="ag-contributions"><h4>من وثيقة التكليف</h4>
   ${ls.map(x=>{
    const a=answer(d,x);
    return `<section data-linked="${x.key}">
      <div class="ag-row"><b>${h(x.label)}</b>${btn('respond:'+x.key,'تعديل الرد','edit','ag-plain')}</div>
      <div class="ag-response" ${a.include&&!a.wording.trim()?'hidden':''}><small>جواب ${h(owner(d))}</small><p>${h(a.text)}</p></div>
      <div data-word="${x.key}">${wordingPreview(x)}</div>
      <div class="ag-link-actions">${check('إدراج الرد في المسودة',answerPath(x)+'include')}</div>
      <details class="ag-fold" ${pending(a)?'open':''}><summary>صياغة خاصة للاتفاق</summary>
       ${area('يمكنك كتابة صياغة مختلفة مع حفظ جواب المالك',answerPath(x)+'wording',2,'اتركها فارغة لاستخدام جواب المالك')}
      </details>
    </section>`;
   }).join('')}
   ${term==='authority'?'<p>راجعوا من يقرر وحدود كل قرار في الجدول أدناه. يمكنكم تعديلها لتطابق الردود.</p>':''}
   </section>`;
 }
 function answerUpdate(key){
  const x=findQuestion(key),a=answer(d,x),block=q('[data-linked="'+key+'"]');
  if(!block)return;
  block.querySelector('.ag-response').hidden=a.include&&!a.wording.trim();
  block.querySelector('[data-word]').innerHTML=wordingPreview(x);
 }
 function reviewBrief(){
  const missing=questions.filter(x=>!answered(d,x));
  return `<div class="ag-preview"><div class="ag-card ag-printtools">
    <div class="ag-row"><b>${answeredAll(d).length} من ${questions.length} إجابة</b>
    <div class="ag-tools">${btn('tab:3','متابعة النقاش','edit')+btn('copy','نسخ الوثيقة','copy')+btn('print','طباعة / PDF','printer')+btn('tab:0','فتح بنود الاتفاق','next','ag-main')}</div></div>
    <p>هذه الوثيقة تشمل كل الردود. عند طباعة الاتفاق تظهر الردود التي اخترتم إدراجها فقط، إلا إذا أظهرتم الملاحظات.</p>
    ${missing.length?details('الأسئلة المتبقية',missing.map(x=>btn('respond:'+x.key,asked(d,x),'edit','ag-plain')).join('')):''}
   </div>${printBrief(d)}</div>`;
 }
 function goToQuestion(key){
  const x=findQuestion(key);if(!x)return;
  topic=x.group;go(3);const target=q('#ag-q-'+key);
  target?.scrollIntoView({block:'center'});target?.focus({preventScroll:true});
 }
 function pick(key,i){
  const x=findQuestion(key),a=answer(d,x),choice=x.options[+i],el=q('#ag-q-'+key);
  if(!choice||!el)return;
  if(a.text.trim()&&!x.options.includes(a.text.trim())&&!confirm('استبدال الجواب المكتوب بهذا الاختيار؟'))return;
  el.value=choice;fit(el);change(answerPath(x)+'text',choice);
 }
 function editRole(){
  const box=dialog('دور '+operator(d),roleFields()+'<p>أي تعديل هنا يظهر في البند الأول وفي المسودة.</p>'+btn('close','تم','check','ag-main'));
  box.querySelectorAll('textarea').forEach(fit);
 }


 const actions=()=>section('تحديد صاحب القرار',sublist('powers','إضافة صلاحية',k=>
  field('القرار',k+'title')+select('صاحب القرار',k+'who',[operator(d),owner(d),'الطرفان'])+field('الشرط أو الحد المالي',k+'limit')));
 const phase=()=>two(field('مدة التأسيس','phase','شهر'),field('إجمالي مقابل التأسيس','buildFee','⃁'))+'<div data-live="schedule"></div>';
 const launch=()=>phase()+area('كيف يدفع مقابل التأسيس؟','buildDue',1)+section('ما المطلوب في التأسيس؟',`<p>اترك المكافأة الإضافية صفرا إذا كانت النتيجة مشمولة في المقابل الثابت.</p>`+sublist('awards','إضافة نتيجة',k=>
  area('كيف نتأكد من الإنجاز؟',k+'title')+field('مكافأة إضافية',k+'amount','⃁'))+`<div data-live="launch"></div>`);
 const metrics=()=>`<div data-live="weight"></div>`+sublist('metrics','إضافة مؤشر',k=>field('المؤشر',k+'title')+field('الوزن',k+'weight','%')+field('المستهدف',k+'target')+field('مصدر القياس',k+'source'));
 const method=()=>select('كيف نحسب الحافز؟','basis',methods);
 const base=()=>method()+(d.basis===2?'<p>اتفقوا على الأهداف وطريقة قياسها قبل التشغيل. هنا يكفي قياس ما تحقق من الأهداف.</p>':
  (d.basis===1?field('هدف ربح التشغيل بعد التأسيس','target','⃁'):field('الربح المصحح للفترة المماثلة فقط','base','⃁'))+
  '<p>المقارنة تخص فترة التشغيل فقط، على أساس يستبعد تكلفة الفريق الإضافية من الطرفين. الهدف في المثال افتراضي حتى اعتماده.</p>');
 const rateField=()=>`<div class="ag-rateline">${field('نسبة حافز النمو','rate','%')}<label><span>جرب نسبة أخرى</span><input type="range" min="0" max="100" step="0.25" value="${d.rate}" data-range aria-label="تغيير نسبة حافز النمو"></label></div>`;
 const bonus=()=> (d.basis===2?field('الحافز عند تحقيق كل الأهداف','pool','⃁'):rateField()+field('أعلى حافز، 0 بدون حد','cap','⃁')+check('تعديل حافز النمو حسب نتيجة المؤشرات','linked'))+
 field('الصرف بعد اعتماد الحسابات','settle','يوم')+`<div data-live="formula"></div>`;
 const extras={
  role:()=>two(field('المالك','owner','','اسم المالك'),field('المطور','lead','','اسم المطور'))+field('اسم المنشأة','entity')+
   two(field('تاريخ البداية','start'),field('مدة التكليف','months','شهر'))+section('دور المدير',roleFields()),
  authority:actions,ownerDuty:()=>field('مهلة رد المالك على طلبات الاعتماد','reply','أيام عمل'),
  salary:()=>two(field('المقابل الشهري','pay','⃁'),field('موعد الصرف','due'))+`<div data-live="fixed"></div>`,
  launch,base,bonus:()=>method()+bonus(),results:metrics,report:()=>field('مهلة التقرير من بداية الشهر التالي','report','يوم'),
  exit:()=>field('مدة الإشعار المقترحة حسب النظام المنطبق','notice','يوم')
 };
 function outline(){
  return `<aside class="ag-nav ag-card"><div class="ag-row"><h3>بنود النقاش</h3><b data-progress></b></div><div class="ag-progress"><i></i></div>
   <div class="ag-list">${d.terms.map((t,i)=>`<button type="button" data-ag="term:${i}" aria-current="${index===i?'step':'false'}"><em>${i+1}</em><span>${h(t.title||'بند جديد')}</span><i class="s${t.stage}" title="${states[t.stage]}" aria-label="${states[t.stage]}"></i></button>`).join('')}</div>
   <select aria-label="الانتقال إلى بند" data-jump>${escOpt(d.terms.map((t,i)=>(i+1)+'. '+t.title+' · '+states[t.stage]),index)}</select>
   ${btn('new','إضافة بند','plus','ag-plain')}</aside>`;
 }
 function edit(){
  const t=d.terms[index],k='terms.'+index+'.';
  return `<div class="ag-columns">${outline()}<section class="ag-card ag-editor"><div class="ag-row ag-sectionhead"><b>البند ${index+1} من ${d.terms.length}</b>
   <select aria-label="حالة النقاش" class="ag-stage s${t.stage}" data-k="${k}stage">${escOpt(states,t.stage)}</select></div>
  <input class="ag-title" data-k="${k}title" maxlength="90" aria-label="عنوان البند" value="${h(t.title)}" placeholder="عنوان البند">
  ${area('صياغة البند',k+'body',3,'اكتب صياغة البند المقترحة')}
  ${linksUnderTerm(t.id)}
  ${extras[t.id]?.()||''}
  ${['salary','launch','team','base','bonus','results'].includes(t.id)?inline('تجربة الأثر المالي','tab:1'):''}
  ${area('شروط إضافية في الاتفاق',k+'condition',1,'مثلا الحد المالي أو مستند الاعتماد')}
  <div class="ag-discuss"><h4>نقاش الطرفين</h4>${two(area('رأي '+owner(d),k+'right',2,'ملاحظة المالك'),area('رأي '+operator(d),k+'left',2,'ملاحظة المطور'))}<small>تبقى الملاحظات في سجل النقاش، ويمكن إظهارها عند الطباعة.</small></div>
  <div class="ag-row ag-foot">${index?btn('term:'+(index-1),'السابق','prev'):''}${t.id.startsWith('custom')?btn('removeTerm','حذف البند','','ag-delete'):''}
  ${btn(index<d.terms.length-1?'term:'+(index+1):'tab:2',index<d.terms.length-1?'البند التالي':'مراجعة المسودة','next','ag-main ag-forward')}</div>
  </section></div>`;
 }
 function finance(){
  return `<div class="ag-fin"><div class="ag-stack">
   ${card('1. البناء المؤسسي',phase()+two(field('ربح التأسيس قبل تكاليف الاتفاق','startGross','⃁'),field('تكاليف أخرى تشمل فريق التأسيس','startCost','⃁'))+
   details('مكافآت إضافية اختيارية',`<p>حدد النتائج التي تفترض تحققها. لا يؤثر الاختيار على مقابل التأسيس الثابت.</p>`+d.awards.map((a,i)=>`<div class="ag-hit">${check(a.title,'awards.'+i+'.hit')}${field('المكافأة','awards.'+i+'.amount','⃁')}</div>`).join('')+'<div data-live="launch"></div>')+inline('مراجعة مخرجات التأسيس','jump:launch'))}
   ${card('2. التشغيل والتطوير',two(field('مدة الاتفاق شاملة التأسيس','months','شهر'),field('المقابل الشهري بعد التأسيس','pay','⃁'))+'<div data-live="fixed"></div>'+base()+bonus())}
   ${card('3. تجربة ربح التشغيل والفريق',`<p>استخدم ربح أشهر التشغيل بعد مصاريف النشاط المعتادة، وقبل تكلفة الفريق الجديد والمقابل والحافز وحقول التكاليف أدناه. لا تخصم أي بند مرتين.</p>`+
   field('ربح التشغيل قبل تكاليف الاتفاق','forecast','⃁')+field('التكلفة الإضافية لفريق التشغيل عن كامل المرحلة','team','⃁')+
   '<div data-live="team"></div>'+field('تكاليف تشغيل أخرى لم تخصم','other','⃁')+(d.basis===2?'':field('مكاسب مستبعدة من حافز النمو','exclude','⃁'))+inline('مراجعة بند الفريق','jump:team'))}
   ${card('4. تجربة تحقق المؤشرات',`<div data-live="weight"></div><div class="ag-score">${d.metrics.map((m,i)=>field(m.title,'metrics.'+i+'.score','%')).join('')}</div>`+inline('تعديل المؤشرات والأوزان','jump:results'))}
   </div><div class="ag-stack ag-pin">${card('كيف حسبنا المبالغ؟','<div data-live="lines"></div><p>الربح المتبقي بعد الاتفاق لا يعبر عن النقد المتاح للسحب.</p>')}
   ${card('مقارنة المقترحات',`<div data-live="compare"></div>${btn('saveVersion','تثبيت المقترح للمقارنة','plus','ag-plain') }`)}
  </div></div>`;
 }
 function compareBlock(){
  const v=book.versions[compare],c=calculate(d);
  if(v){
   const other=calculate(v.draft);
   return `<label class="ag-field"><span>مقارنة مع نسخة محفوظة</span><select data-compare>${escOpt(book.versions.map(b=>b.title).concat(['نسب بديلة']),compare)}</select></label>`+
    printTable(['الأثر','المحفوظ','الحالي'],[['الطريقة',methods[v.draft.basis],methods[d.basis]],['النسبة أو المبلغ',other.kpi?cash(v.draft.pool):percentage(v.draft.rate),c.kpi?cash(d.pool):percentage(d.rate)],...['total','remain','bonus'].map((k,i)=>[h([operator(d),owner(d),'الحافز'][i]),cash(other[k]),cash(c[k])])])+
    `<p>تشمل المقارنة جميع افتراضات كل نسخة.</p>`;
  }
  if(c.kpi)return '<p>أثر اختلاف نسبة الإنجاز الإجمالية</p>'+printTable(['الإنجاز',operator(d),owner(d)],[50,75,100].map(n=>{const b=cents(d.pool*n/100)/100;return [percentage(n),cash(addMoney([c.fixed,c.setup,d.buildFee,b])),cash(addMoney([c.net,-b]))]}))+(book.versions.length?btn('compare:0','مقارنة بنسخة محفوظة','clock','ag-plain'):'');
  const rates=[...new Set([Math.max(0,d.rate-5),d.rate,Math.min(100,d.rate+5),...(d.rate<5?[10]:[]),...(d.rate>95?[90]:[])])].sort((a,b)=>a-b);
  return `<p>أثر تغيير النسبة مع ثبات بقية الأرقام</p>`+printTable(['النسبة',operator(d),owner(d)],rates.map(r=>{const x=calculate(d,r);return [btn('rate:'+r,fmt(r)+'%','','ag-mini'+(r===d.rate?' active':'')),cash(x.total),cash(x.remain)]}))+(book.versions.length?btn('compare:0','مقارنة بنسخة محفوظة','clock','ag-plain'):'');
 }
 function preview(){
  const gaps=d.terms.filter(t=>t.stage!==1);
  return `<div class="ag-preview"><div class="ag-card ag-printtools"><div class="ag-row"><b>${gaps.length?'بنود للمراجعة · '+gaps.length:'اتفاق مبدئي على جميع البنود'}</b>
  <div class="ag-tools">${btn('copy','نسخ النص','copy')+btn('print','طباعة / PDF','printer','ag-main')}</div></div>
  <div class="ag-tools"><label class="ag-check"><input type="checkbox" data-notes ${showNotes?'checked':''}>إظهار نقاش الطرفين وحالة كل بند</label>
   <label class="ag-check"><input type="checkbox" data-example ${withExample?'checked':''}>إرفاق التجربة المالية</label></div>
   ${gaps.length?details('البنود المفتوحة',gaps.map(t=>btn('jump:'+t.id,t.title+' · '+states[t.stage],'edit','ag-plain')).join('')):''}
  </div>${printDraft(d,showNotes,withExample)}</div>`;
 }


 function say(s){
  const n=q('.ag-toast');if(!n)return;
  n.textContent=s;n.hidden=false;clearTimeout(toastTimer);toastTimer=setTimeout(()=>n.hidden=true,4000);
 }
 function paint(){
  node.innerHTML=`<div class="ag-top">
   <div class="ag-row"><div class="ag-id"><span>مسودة للنقاش</span><h2 data-live="names"></h2></div>
   <div class="ag-tools"><button class="ag-sync" type="button" data-ag="flush" title="الحفظ الآن" aria-live="polite"></button>
   ${btn('saveVersion','حفظ نسخة','save')+btn('versions','النسخ','clock')+btn('files','ملف','download')}</div></div>
   <div class="ag-problem" role="alert" hidden></div>
   <div class="ag-panels"><div class="ag-tabs" role="group" aria-label="طريقة عرض الاتفاق">${options.map(([i,t,z])=>btn('tab:'+i,t,z,'',`aria-pressed="${i===(tab===4?3:tab)}"`)).join('')}</div></div>
   </div>
   ${tab===1?`<div class="ag-impact"><div class="ag-row"><span class="ag-caption">مثال افتراضي للمدة كاملة</span><span class="ag-caption">بالريال السعودي</span></div><div class="ag-summary" data-live="impact"></div></div>`:''}
   <div class="ag-content">${tab===3?interview():tab===4?reviewBrief():tab===0?edit():tab===1?finance():preview()}</div>
   ${tab===1?'<button type="button" class="ag-quick" data-ag="seeTotals" data-live="quick" aria-label="عرض تفاصيل المبالغ"></button>':''}
   <small class="ag-hint">الأسماء والأرقام قابلة للتعديل. أي تغيير في شرط متفق عليه يعيد البند للنقاش. استخدم «حفظ نسخة» للاحتفاظ بمقترح قبل تغييره.</small>
   <div class="ag-toast" role="status" hidden></div><dialog class="ag-dialog" aria-label="خيارات المسودة"></dialog>
   <input type="file" data-import hidden accept=".json,application/json">`;
  qa('textarea').forEach(fit);live();sync(io.status);
 }
 function fit(x){x.style.height='auto';x.style.height=(x.scrollHeight+4)+'px'}
 function sync(status){
  if(!q('.ag-sync'))return;
  const s=status||{msg:'جاهز للنقاش'};
  const b=q('.ag-sync');
  b.classList.toggle('bad',!!s.error);b.innerHTML=ico(s.pending?'clock':s.error?'paper':io.online?'cloud':'check')+' '+h(s.msg);
  const p=q('.ag-problem');p.hidden=!s.error;
  if(s.error)p.innerHTML=`<span>${h(s.error)}</span>${btn('export','تنزيل نسخة احتياطية','download') }${s.conflict?btn('reload','فتح النسخة السحابية','cloud'):btn('flush','إعادة المحاولة','save')}`;
 }
 function live(){
  const c=calculate(d);
  const updates={count:countLine,role:rolePanel,steps:topicButtons,recap,quick:()=>`<span>${h(owner(d))} <b>${cash(c.remain)}</b></span><span>${h(operator(d))} <b>${cash(c.total)}</b></span>${ico('money')}`,impact:()=>impact(d),formula:()=>formula(d),weight:()=>weightMsg(d),
   lines:()=>breakdown(d,c),schedule:()=>`<div class="ag-note">${timeline(d)}<br>ما يعادل ${cash(d.buildFee/d.phase)} شهريا خلال التأسيس.</div>`,
   team:()=>`<div class="ag-note">تخصم تكلفة الفريق من ربح المالك. ${c.kpi?'يبقى تقييم المؤشرات مستقلا عنها.':'ربح القياس قبل تكلفة الفريق وبعد التسويات '+cash(c.measured)}</div>`,
   fixed:()=>sumRow('المقابل عن '+Math.max(0,c.duration)+' أشهر تشغيل',c.fixed),names:()=>h(owner(d))+' <i>و</i> '+h(operator(d)),
   compare:compareBlock,launch:()=>sumRow('أقصى مكافآت إضافية',c.full)};
  qa('[data-live]').forEach(x=>x.innerHTML=updates[x.dataset.live]());
  refreshAnswers();
  if(q('[data-progress]')){
   const n=tally(d);
   q('[data-progress]').textContent=n+' / '+d.terms.length;
   q('.ag-progress i').style.width=(100*n/d.terms.length)+'%';
   qa('.ag-list button').forEach((b,i)=>{
    const t=d.terms[i];b.querySelector('span').textContent=t.title||'بند جديد';
    const dot=b.querySelector('i');dot.className='s'+t.stage;dot.title=states[t.stage];dot.setAttribute('aria-label',states[t.stage]);
    q('[data-jump]').options[i].textContent=(i+1)+'. '+t.title+' · '+states[t.stage];
   });
   const st=q('.ag-stage');if(st.value!==String(d.terms[index].stage))st.value=d.terms[index].stage;st.className='ag-stage s'+st.value;
   if(d.terms[index].id==='role'){
    const tags=qa('.ag-discuss .ag-field>span');
    tags[0].textContent='رأي '+owner(d);tags[1].textContent='رأي '+operator(d);
   }
  }
 }
 function save(){
  book.changed=Date.now();io.changed();
 }
 function reopen(termId){
  const t=d.terms.find(t=>t.id===termId);
  if(t?.stage===1){t.stage=0;say('تغير بند «'+t.title+'» وعاد للنقاش.')}
 }
 function change(k,v){
  if(get(d,k)===v)return;
  put(d,k,v);
  const [key,i,prop]=k.split('.');
  if(key==='brief'){
   if(i==='answers'){
    const a=d.brief.answers[prop];
    if(k.endsWith('.wording'))a.source=a.wording.trim()?a.text:'';
    const x=findQuestion(prop);
    if(a.include||k.endsWith('.include'))reopen(x.term);
    answerUpdate(prop);
   }else reopen('role');
  }
  if(key==='terms'&&['body','title','condition'].includes(prop))reopen(d.terms[i].id);
  else if(!['hit','score'].includes(prop))reopen(statusFor(key));
  if(key==='metrics'&&prop!=='score'&&d.linked)reopen('bonus');
  if(['months','start','phase'].includes(key)){reopen('base');reopen('salary');reopen('launch');reopen('role');reopen('bonus')}
  if(['basis','base','target'].includes(key))reopen('bonus');
  save();live();
 }
 function onInput(e){
  const el=e.target,k=el.dataset.k;
  if(el.hasAttribute('data-range')){
   change('rate',Number(el.value));const x=q('[data-k="rate"]');x.value=fmt(d.rate);x.removeAttribute('aria-invalid');x.setCustomValidity('');return;
  }
  if(!k)return;
  if(el.tagName==='TEXTAREA')fit(el);
  let v=el.value;
  if(el.dataset.num){
   let [lo,hi]=el.dataset.num.split(',').map(Number);
   if(k==='phase')hi=d.months-1;if(k==='months')lo=d.phase+1;
   const s=digit(v),whole=integer.has(k.split('.').at(-1));
   v=Number(s);
   if(!/^-?\d+(?:\.\d{0,2})?$/.test(s)||v<lo||v>hi||whole&&!Number.isInteger(v)){
    el.setAttribute('aria-invalid','true');el.setCustomValidity('أدخل '+(whole?'عددا صحيحا':'رقما بمنزلتين كحد أقصى')+' من '+fmt(lo)+' إلى '+fmt(hi));
    return;
   }
   el.removeAttribute('aria-invalid');el.setCustomValidity('');
   if(k==='rate'&&q('[data-range]'))q('[data-range]').value=v;
  }
  if(el.type==='checkbox')v=el.checked;
  if(el.tagName==='SELECT')v=Number(v);
  if(el.classList.contains('ag-stage')&&v===1&&briefSummary(d,d.terms[index].id).some(x=>pending(answer(d,x)))){
   el.value=String(d.terms[index].stage);say('راجع الرد الذي تغير ثم اختر صياغة البند.');return;
  }
  change(k,v);
 }
 function focusOut(e){
  const el=e.target;
  if(el.dataset.num){
   if(el.getAttribute('aria-invalid')){say(el.validationMessage+'، بقيت القيمة السابقة.');el.removeAttribute('aria-invalid');el.setCustomValidity('')}
   el.value=fmt(get(d,el.dataset.k));
  }
 }
 function onChange(e){
  const el=e.target;
  if(el.hasAttribute('data-jump'))return go(0,+el.value);
  if(el.hasAttribute('data-notes')){showNotes=el.checked;paint();return}
  if(el.hasAttribute('data-example')){withExample=el.checked;paint();return}
  if(el.hasAttribute('data-compare')){compare=+el.value;live();return}
  if(el.hasAttribute('data-import')){if(el.files?.[0])importDoc(el.files[0]);el.value='';return}
  if(el.dataset.k){onInput(e);if(['linked','basis'].includes(el.dataset.k))paint()}
 }
 function go(next,i=index){
  index=i;tab=next;paint();
  const anchor=tab===0?q('.ag-columns'):q('.ag-top');
  if(anchor?.scrollIntoView)anchor.scrollIntoView({block:'start'});
 }
 function dialog(title,body){
  const box=q('dialog');
  box.innerHTML=`<div class="ag-row"><h3>${h(title)}</h3>${btn('close','','close','ag-small','aria-label="إغلاق"')}</div>${body}`;
  if(!box.open)box.showModal();
  return box;
 }
 function labelVersion(){
  const box=dialog('حفظ مقترح للمقارنة',`<p>تحتفظ النسخة بالوثيقة والردود والبنود والأرقام كما هي الآن.</p>
   <label class="ag-field"><span>اسم النسخة</span><div class="ag-box"><input maxlength="80" data-title value="${tab>=3?'جلسة التكليف':'مقترح '+(d.basis===2?'المؤشرات':fmt(d.rate)+'%')} · ${h(time(Date.now()))}"></div></label>
   ${btn('commit','حفظ النسخة','save','ag-main')}`);
  box.querySelector('input').select();
 }
 function snapshot(title){
  if(book.versions.length>=10){
   if(!confirm('لديك 10 نسخ. هل تستبدل أقدم نسخة محفوظة؟'))return false;
   book.versions.pop();
  }
  book.versions.unshift({title,draft:clone(d),at:Date.now()});compare=0;return true;
 }
 function historyList(){
  dialog('نسخ النقاش',`<p>يمكن مقارنة أي نسخة بالحالية أو استعادتها مع الاحتفاظ بالمقترح الحالي.</p>
   ${book.versions.map((v,i)=>{const c=calculate(v.draft);return `<div class="ag-version"><b>${h(v.title)}</b> <small>${time(v.at)}</small>
   ${sumRow(h(operator(v.draft)),c.total)}${sumRow(h(owner(v.draft)),c.remain)}
   <div class="ag-tools">${btn('compare:'+i,'مقارنة','scale')+btn('restore:'+i,'استعادة','clock')}</div></div>`}).join('')||'<p>لم تحفظوا نسخا مسماة بعد. تحفظ التعديلات الجارية تلقائيا.</p>'}
   ${btn('saveVersion','حفظ نسخة الآن','plus','ag-main')}`);
 }
 function restore(v){
  if(!confirm('فتح هذا المقترح مكان المسودة الحالية؟ سنحفظ نسخة من المسودة الحالية أولا.'))return;
  if(!snapshot('قبل الاستعادة · '+time(Date.now())))return;
  d=book.current=clone(v);topic=0;save();go(3,0);say('تمت الاستعادة مع حفظ نسخة من المقترح السابق.');
 }
 function exportDoc(){
  const blob=new Blob([JSON.stringify(book)],{type:'application/json;charset=utf-8'});
  const a=document.createElement('a');a.href=URL.createObjectURL(blob);
  a.download='اتفاق-النسيم-'+new Date().toISOString().slice(0,10)+'.json';
  node.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),15000);
 }
 async function importDoc(file){
  try{
   if(file.size>3000000)throw Error('size');
   const data=checkBook(JSON.parse(await file.text()));if(!node.isConnected)return;
   const box=dialog('اختيار المسودة المستوردة',`<p>اختر المقترح المطلوب من الملف. تبقى نسخك الحالية في المنصة.</p>
   <div class="ag-stack">${[data.current,...data.versions.map(v=>v.draft)].map((item,i)=>btn('applyImport:'+i,i===0?'المسودة الحالية في الملف':data.versions[i-1].title,'paper')).join('')}</div>`);
   box.imports=[data.current,...data.versions.map(v=>v.draft)];
  }catch{say('تعذر قراءة الملف. اختر نسخة JSON حملتها من صفحة الاتفاق.')}
 }
 function files(){
  dialog('ملف الاتفاق',`<p>تحتوي النسخة على إجابات التكليف والملاحظات والأرقام. احفظها في مكان خاص.</p>
   <div class="ag-stack">${btn('export','تنزيل نسخة البيانات (JSON)','download')+btn('import','استيراد نسخة بيانات','up')+btn('tab:2','معاينة الاتفاق وطباعته','paper')}</div>`);
 }


 async function click(e){
  const b=e.target.closest('button[data-ag]');if(!b||!node.contains(b))return;
  const [act,k,j]=b.dataset.ag.split(':'),box=q('dialog');
  if(act==='roleEdit')return editRole();
  if(act==='review')return go(4);
  if(act==='respond')return goToQuestion(k);
  if(act==='pick')return pick(k,j);
  if(act==='topic'){
   topic=+k;paint();q('.ag-session')?.scrollIntoView({block:'start'});return;
  }
  if(act==='useReply'||act==='keepText'){
   if(act==='useReply'){
    if(!confirm('استبدال الصياغة الخاصة بجواب المالك الجديد؟'))return;
    change('brief.answers.'+k+'.wording','');
    q('[data-k="brief.answers.'+k+'.wording"]').value='';
   }else{
    const a=d.brief.answers[k];a.source=a.text;reopen(findQuestion(k).term);answerUpdate(k);save();live();
   }
   return;
  }
  if(act==='tab')return go(+k);
  if(act==='term')return go(0,+k);
  if(act==='jump')return go(0,d.terms.findIndex(t=>t.id===k));
  if(act==='close'){box.close();io.flush();return}
  if(act==='seeTotals'){q('[data-live=lines]').scrollIntoView({block:'center'});return}
  if(act==='files')return files();
  if(act==='flush')return io.flush();
  if(act==='reload'){if(confirm('تنزيل نسخة من تعديلات هذا الجهاز ثم فتح آخر نسخة سحابية؟')){exportDoc();io.reload()}return}
  if(act==='saveVersion')return labelVersion();
  if(act==='commit'){
   const title=box.querySelector('input').value.trim()||'مقترح '+(book.versions.length+1);
   if(snapshot(title)){box.close();save();live();io.flush();say('أضيف المقترح إلى قائمة النسخ.')}return;
  }
  if(act==='versions')return historyList();
  if(act==='restore')return restore(book.versions[+k].draft);
  if(act==='applyImport')return restore(box.imports[+k]);
  if(act==='compare'){compare=+k;go(1);q('[data-live="compare"]').scrollIntoView({block:'center'});return}
  if(act==='rate'){change('rate',+k);q('[data-k="rate"]').value=fmt(d.rate);q('[data-range]').value=d.rate;return}
  if(act==='new'){
   if(d.terms.length>=sizes.terms)return say('وصلت إلى الحد المتاح للبنود.');
   d.terms.push(clause('custom'+id(),'بند إضافي',''));save();go(0,d.terms.length-1);q('.ag-title').select();return;
  }
  if(act==='removeTerm'&&d.terms[index].id.startsWith('custom')&&confirm('حذف هذا البند الإضافي مع ملاحظاته؟')){
   d.terms.splice(index,1);save();go(0,index-1);return;
  }
  if(act==='add'||act==='remove'){
   if(act==='add'){
    if(d[k].length>=sizes[k])return say('وصلت إلى الحد المتاح للصفوف.');
    d[k].push(({awards:award('',0),metrics:metric('',0,'',''),powers:power('',0,'')})[k]);
   }else{
    if(!confirm('حذف هذا الصف من المقترح الحالي؟'))return;
    d[k].splice(+j,1);
   }
   reopen(statusFor(k));if(k==='metrics'&&d.linked)reopen('bonus');
   save();paint();
   if(act==='add')q(`[data-k="${k}.${d[k].length-1}.title"]`)?.focus();
   return;
  }
  if(act==='print')return window.print();
  if(act==='copy'){
   const text=q('.ag-document').innerText;
   try{await navigator.clipboard.writeText(text);say('نسخ نص المسودة.')}
   catch{const x=dialog('نسخ نص المسودة','<textarea readonly rows="12"></textarea>').querySelector('textarea');x.value=text;x.select()}
  }
  if(act==='export')return exportDoc();
  if(act==='import'){box.close();q('[data-import]').click()}
 }
 function keydown(e){if(e.key==='Enter'&&e.target.hasAttribute('data-title')){e.preventDefault();q('[data-ag="commit"]').click()}}
 const handlers={click,input:onInput,change:onChange,focusout:focusOut,keydown};
 for(const [k,fn] of Object.entries(handlers))node.addEventListener(k,fn);
 io.watch=sync;
 function before(){if(!q('.ag-document'))node.insertAdjacentHTML('beforeend',tab===3?printBrief(d):printDraft(d,showNotes,withExample))}
 function after(){if(tab!==2&&tab!==4)q('.ag-document')?.remove()}
 window.addEventListener('beforeprint',before);window.addEventListener('afterprint',after);
 paint();document.fonts?.ready.then(()=>{if(node.isConnected)qa('textarea').forEach(fit)});
 return ()=>{clearTimeout(toastTimer);if(io.watch===sync)io.watch=null;for(const [k,fn] of Object.entries(handlers))node.removeEventListener(k,fn);window.removeEventListener('beforeprint',before);window.removeEventListener('afterprint',after);io.flush()};
}

