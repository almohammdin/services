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

function oldCalculate(d,rate=d.rate){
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
const duties=[
 ['run','الإدارة التنفيذية','يختار الفريق ويعينه، يوزع العمل ويقرر احتياج كل موقع في حدود الميزانية.','people'],
 ['build','التطوير المؤسسي','ينظم العمل من الجرد إلى البيع والتحصيل. يحدد من ينفذ كل خطوة ومن يراجعها.','list'],
 ['grow','تطوير الأعمال','يطور الإنتاج والبيع ويبحث عن عملاء جدد لتوريد الشتلات. يتابع أثر ذلك على الربح.','rise']
];
// Every response has one source. A second wording is optional and tracks the response it was based on.
const ask=(key,group,term,label,question,options=[],example='')=>
 ({key,group,term,label,question,options,example});
const questions=[
 ask('reason',0,'role','سبب التكليف','ما أهم شيء ودك يتغير في المشاتل؟',[],'مثلا أقدر أغيب والعمل يمشي'),
 ask('future',0,'role','هدف السنوات القادمة','وين ودك توصل المشاتل بعد 3 سنوات؟'),
 ask('priority',0,'role','الأولوية الآن','وش نبدأ فيه؟',['تنظيم العمل','تحسين الربح من المواقع الحالية','التوسع في السوق']),
 ask('wish',0,'results','نتيجة ينتظرها المالك','وش النتيجة اللي تتمناها وما قدرت تحققها إلى الآن؟'),
 ask('involvement',0,'authority','دور المالك','بعد التكليف، وش تبي يبقى من دورك؟',['أتابع النتائج فقط','أشارك في قرارات محددة','أتابع العمل اليومي']),
 ask('time',1,'salary','مسؤولية الإدارة','وش أكثر شيء يأخذ وقتك وتبي {lead} يتولاه عنك طول السنة؟',[],'مثلا متابعة الفريق والطلبات والتحصيل'),
 ask('unseen',1,'base','أمور تحتاج مراجعة','وين تتوقع أننا نخسر فلوس؟',[],'اكتب ما يحتاج فحص حتى لو المبلغ غير معروف'),
 ask('stops',1,'authority','قرارات نحتاج تفويضها','إذا غبت أسبوع، وش يتعطل بغيابك؟',[],'مثلا اعتماد الخصم أو شراء مستلزمات المزرعة'),
 ask('info',1,'report','ما يريده المالك في التقرير','وش المعلومات اللي تحتاجها وما تصلك اليوم؟',[],'مثلا الكميات الجاهزة للبيع والمبالغ المتأخرة'),
 ask('past',1,'change','تجارب سابقة','وش جربت تطور من قبل؟ وليه ما استمر؟',[]),
 ask('structure',2,'authority','توزيع المسؤوليات','إلى أي حد يقدر {lead} يغير توزيع العمل بين الفريق؟',['يعيد توزيع العمل حسب الحاجة','يراجع المالك عند تغيير مسؤول موقع']),
 ask('hiring',2,'authority','اختيار الفريق','كيف تبي {lead} يختار الفريق ويعينه أو يغيره؟',['يقرر ضمن الميزانية','يرجع للمالك في وظائف محددة']),
 ask('reserved',2,'authority','حدود القرار','وش يقرر {lead} بنفسه، ومتى يرجع لك؟',[],'مثلا يعين الفريق ضمن الميزانية ويرجع لي عند التوسع'),
 ask('keep',2,'change','حدود التغيير','وش الأشياء اللي تبي نحافظ عليها كما هي؟'),
 ask('budget',3,'ownerDuty','ميزانية التطوير','كم تقدر تخصص للتطوير في السنة الأولى؟',[],'اذكر المبلغ بالريال وهل يشمل رواتب الفريق'),
 ask('available',3,'ownerDuty','ما يوفره المالك','وش تقدر توفر للفريق من أول يوم؟',[],'مثلا السجلات والمحاسب وصلاحيات الأنظمة'),
 ask('first',3,'launch','أول نتيجة مطلوبة','بنهاية {phase}، وش تبي يكون جاهز؟',[],'مثلا جرد يبين الكميات الجاهزة للبيع'),
 ask('proof',4,'bonus','نتيجة التطوير','وش التحسن اللي يستحق عليه {lead} حافز آخر السنة؟ وكيف نقيسه؟',[],'مثلا توريد لعملاء جدد أو خفض التالف حسب الجرد'),
 ask('steady',4,'results','استقلال الفريق مع ثبات الربح','لو بقي الربح مثل ما هو، لكن الفريق صار يدير العمل وتقدر تغيب شهر، كيف تقيم النتيجة؟',['نجاح','نجاح جزئي','ما يكفي']),
 ask('profit',4,'bonus','نمو الربح مع بقاء الاعتماد على المالك','لو زاد الربح 20% وبقي كل قرار يرجع لك، كيف تقيم النتيجة؟',['نجاح','نجاح جزئي','ما يكفي'])
];
function emptyBrief(){
 return {title:'المدير العام المكلف بالتطوير المؤسسي وتنمية الأعمال',
  ...Object.fromEntries(duties.map(([key,,text])=>[key,text])),
  daily:'فريق المواقع يدير العمل اليومي تحت إشرافه.',
  answers:Object.fromEntries(questions.map(x=>[x.key,{text:'',include:false,wording:'',source:''}]))};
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
const asked=(d,x)=>x.question.replaceAll('{lead}',()=>operator(d)).replaceAll('{phase}',firstText(d.phase));
const answer=(d,x)=>d.brief.answers[x.key];
const answered=(d,x)=>!!answer(d,x).text.trim();
const answeredAll=(d,list=questions)=>list.filter(x=>answered(d,x));
const linkedTo=(d,term)=>answeredAll(d).filter(x=>x.term===term);
const clauseIndex=(d,id)=>d.terms.findIndex(t=>t.id===id);
const pending=a=>!!a.wording.trim()&&a.source.trim()!==a.text.trim();
const publicText=a=>a.wording.trim()||a.text.trim();
const briefSummary=(d,id)=>linkedTo(d,id).filter(x=>answer(d,x).include);
function rolePrint(d){
 const b=d.brief;
 return line('المسمى',h(b.title))+duties.map(([key,label])=>line(label,h(b[key]))).join('')+line('متابعة المواقع',h(b.daily));
}


// Only the words approved for sharing can go into the agreement.
const mainKeys=['reason','first','time','reserved','proof'];
const primary=mainKeys.map(key=>questions.find(x=>x.key===key));
const extra=questions.filter(x=>!mainKeys.includes(x.key));
const simple={
 role:['التكليف','يتولى المدير إدارة المزارع والمشاتل وتطويرها.'],
 authority:['الصلاحيات',''],
 ownerDuty:['دور المالك','يوفر المالك السجلات والتمويل والتفويضات المتفق عليها.'],
 launch:['التأسيس','يحدد مسؤول كل موقع، وينظم الجرد والبيع والتحصيل، ويراجع الأرقام.'],
 salary:['الإدارة','يقود الفريق ويتابع الإنتاج والبيع والتحصيل ويحل مشكلات المواقع.'],
 bonus:['التطوير والتحسين المستمر','يطور قنوات البيع ويحسن الإنتاج ويتابع الأثر طوال السنة.'],
 team:['تكلفة الفريق','تتحمل المشاتل تكلفة الفريق الجديد ضمن الميزانية دون خفض تقييم المدير أو حافزه.'],
 base:['بداية القياس','يحدد الطرفان هدف كل مؤشر قبل قياسه ويستبعدان الأرقام غير الموثوقة.'],
 results:['التقييم','يراجع الطرفان النتائج كل 3 أشهر ويعتمدان نسبة الإنجاز في نهاية السنة.'],
 report:['المتابعة','يرسل المدير نتائج المواقع والقرارات المطلوبة'],
 change:['تعديل الاتفاق','يعتمد الطرفان أي تعديل كتابة.'],
 exit:['إنهاء الاتفاق','عند الانتهاء يسلم المدير العهد والسجلات ويسوي الطرفان مستحقات المدة المنجزة ويحفظان سرية العمل.']
};

const tasks=['launch','salary','bonus'];
const assess=['لم نقيم بعد','لم يتحقق','تحقق جزء منه','تحقق بالكامل'];
const term=(d,id)=>d.terms.find(t=>t.id===id);
const same=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
// Older drafts stored a summary of the original rows. It must never grant a removed decision.
const oldAuthorityBodies=new Set([
 term(template21,'authority').body,plainTerms.authority[1],
 'يختار المدير فريقه ويعينه ويحدد الأجور والأسعار والمشتريات ضمن الميزانية والتفويض. يعتمد المالك الميزانية وتجاوزها والاقتراض وبيع الأصول الرئيسية والتوسع.'
]);
const authorityNote=t=>oldAuthorityBodies.has(t.body.trim())?'':t.body;
const customAwards=d=>!same(d.awards,template21.awards)&&!same(d.awards,launchProof.map(v=>award(v,0)));
const review=(result)=>({result,grade:0,note:''});
const annualMetric=(t='',target='',source='',weight=0)=>({...metric(t,weight,target,source),score:0});
function annualDraft(d,fresh=false){
 const oldTerms=new Set();
 for(const t of d.terms){
  const old=term(template21,t.id);
  if(!old)continue;
  const original=plainTerms[t.id];
  if(t.title===original[0]||t.title===old.title)t.title=simple[t.id][0];
  if(t.body===original[1]||t.body===old.body)t.body=simple[t.id][1];
  else if(['launch','salary','bonus','team','base','results'].includes(t.id))oldTerms.add(t.id);
  if(t.stage===1)t.stage=0;
 }
 if(d.effort===template21.effort)d.effort=simpleEffort;
 if(d.brief.daily==='الفريق يدير العمل اليومي في المواقع تحت إشرافه.')d.brief.daily=emptyBrief().daily;
 for(const a of Object.values(d.brief.answers))a.include=false;
 if(!d.metrics.length||same(d.metrics,template21.metrics)){
  d.metrics=[annualMetric('تطوير الأعمال','عدد عملاء التوريد الجدد','فواتير البيع والتحصيل',50),
    annualMetric('التحسين المستمر','خفض التالف بعد أول جرد موثق','سجل الجرد والتالف',50)];
 }
 // Keep the individual old estimates and rates. A partial-period target is never silently used for a year.
 d.work={
  launch:review('جرد يمكن مراجعته، تقرير مالي فعلي وتوزيع مكتوب للمسؤوليات.'),
  salary:review('تستمر الطلبات والتحصيل دون رجوع يومي للمالك.'),
  bonus:review('مبيعات جديدة وتحسينات موثقة في المواقع.'),
  gross:addMoney([d.startGross,d.forecast]),annualTarget:0,oldTerms:[...oldTerms].join(','),
  q1:'',q2:'',q3:'',q4:''
 };
 if(fresh)d.basis=2;
 return d;
}
// A blank means "to be agreed", including for a zero or negative historical profit.
// Keep earlier proposals in their original shape for comparison and restoration.
const annexModes=['يحدد باتفاق الطرفين','نسبة من الربح فوق المستهدف','مبلغ إضافي محدد','دون حافز إضافي'];
const unchangedMetrics=annualDraft({...legacyDraft(),brief:emptyBrief()},true).metrics;
const annexTerms={
 team:'يحسب الربح بعد خصم تكاليف التشغيل والتطوير، ومنها تكلفة الفريق، وقبل خصم الحافز. تحسب كل تكلفة مرة فقط.',
 base:'يتفق الطرفان كتابة في نهاية التأسيس على ملحق يحدد خط الأساس وفترة القياس والمستهدفات وطريقة التحقق ونسب الحوافز وسقفها.',
 results:'يعتمد الطرفان النتائج المالية والتشغيلية الموثقة في نهاية المدة.'
};
function withAnnex(d,amount=null){
 if(d.annex)return d;
 d.annex={amount,period:'',budget:false,baseline:null,target:null,method:'',mode:0,rate:null,extra:null,cap:null,noCap:false,confirmed:false,profit:null};
 for(const [id,body] of Object.entries(annexTerms)){
  const t=term(d,id);
  if(t.body===simple[id][1])t.body=body;
  if(t.stage===1)t.stage=0;
 }
 if(term(d,'bonus').stage===1)term(d,'bonus').stage=0;
 if(d.work.bonus.result==='مبيعات جديدة وتحسينات موثقة في المواقع.')d.work.bonus.result='تحسن موثق في ربحية النشاط وكفاءة التشغيل.';
 if(same(d.metrics,unchangedMetrics)){
  d.metrics=d.metrics.map(m=>({...m,weight:null,target:'',score:null}));
 }
 return d;
}
export function createDraft(seed={}){
 return withAnnex(annualDraft({...legacyDraft(seed),brief:emptyBrief()},true),seed.incentive??null);
}
function annexIssue(d,weight){
 const a=d.annex;
 if(a.amount==null)return 'حدد الحافز عند تحقيق المستهدفات.';
 if(!a.period.trim())return 'حدد فترة القياس.';
 if(a.baseline==null)return a.budget?'أدخل الربح المقدر في الموازنة.':'أدخل ربح فترة المقارنة.';
 if(a.target==null)return 'حدد الربح المستهدف.';
 if(!d.metrics.length||d.metrics.some(m=>!m.title.trim()||!m.target.trim()||m.weight==null))return 'أكمل المستهدفات وأوزانها.';
 if(weight!==100)return 'يجب أن يكون مجموع الأوزان 100%.';
 if(!a.mode)return 'حدد طريقة الحافز الإضافي.';
 if(a.mode===1&&!(a.rate>0))return 'حدد نسبة الحافز الإضافي.';
 if(a.mode===2&&!(a.extra>0))return 'حدد مبلغ الحافز الإضافي.';
 if(!a.noCap&&a.cap==null)return 'حدد السقف أو اختر اتفاقا دون سقف.';
 if(!a.noCap&&a.cap<a.amount)return 'السقف أقل من الحافز المستهدف. عدل أحد المبلغين.';
 return '';
}
function annexCalculation(d,common){
 const a=d.annex;
 const weight=addMoney(d.metrics.map(m=>m.weight??0));
 const issue=annexIssue(d,weight);
 const entered=d.metrics.every(m=>!m.weight||m.score!=null);
 const points=d.metrics.reduce((s,m)=>s+cents(m.weight)*cents(m.score),0);
 const score=weight===100&&entered?points/1000000:null;
 const confirmed=a.confirmed&&!issue;
 const ok=confirmed&&score!=null&&(a.mode===3||a.profit!=null);
 const eligible=a.profit==null||a.target==null?null:Math.max(0,addMoney([a.profit,-a.target]));
 const baseBonus=ok?Math.round(cents(a.amount)*points/100000000)/100:null;
 const additional=!ok?null:points!==100000000||!(eligible>0)?0:
    a.mode===1?Math.round(cents(eligible)*a.rate/100)/100:a.mode===2?a.extra:0;
 const gross=ok?addMoney([baseBonus,additional]):null;
 const bonus=ok?Math.min(gross,a.noCap?Infinity:a.cap):null;
 const total=ok?addMoney([common.founding,common.fixed,bonus]):null;
 const remain=ok?addMoney([common.actual,-bonus]):null;
 return {...common,weight,score,issue,confirmed,ok,measured:a.profit,eligible,baseBonus,additional,gross,bonus,total,remain};
}
export function calculate(d,rate=d.rate){
 if(!d.work)return oldCalculate(d,rate);
 const duration=d.months,fixed=cents(d.pay)*duration/100;
 const setup=addMoney(d.awards.filter(a=>a.hit).map(a=>a.amount)),full=addMoney(d.awards.map(a=>a.amount));
 const founding=addMoney([d.buildFee,setup]),guaranteed=addMoney([d.buildFee,fixed]);
 const actual=addMoney([d.work.gross,-founding,-fixed,-d.team,-d.other,-d.startCost]);
 if(d.annex)return annexCalculation(d,{duration,fixed,setup,full,founding,guaranteed,actual});
 const measured=addMoney([actual,d.team,-d.exclude]);
 const ref=d.work.annualTarget,kpi=d.basis===2;
 const eligible=ref>0?Math.max(0,addMoney([measured,-ref])):0;
 const weight=addMoney(d.metrics.map(m=>m.weight));
 const score=weight===100?Math.round(d.metrics.reduce((s,m)=>s+cents(m.weight)*cents(m.score),0)/10000)/100:null;
 const ok=score!==null&&(kpi||ref>0);
 const max=kpi?d.pool:Math.round(cents(eligible)*rate/100)/100;
 const gross=ok?Math.round(cents(max)*score/100)/100:null;
 const bonus=ok?Math.min(gross,kpi?Infinity:d.cap||Infinity):null;
 const total=ok?addMoney([founding,fixed,bonus]):null;
 const remain=ok?addMoney([actual,-bonus]):null;
 return {duration,fixed,setup,full,founding,guaranteed,actual,measured,eligible,ref,kpi,max,score,weight,ok,gross,bonus,total,remain};
}
function printedAnswer(d,id){
 return briefSummary(d,id).map(x=>{
  const a=answer(d,x);
  return line(x.label,pending(a)?'تغير الرد ويحتاج إلى مراجعة.':h(publicText(a)));
 }).join('');
}
export function printBrief(d){
 const list=[...primary,...answeredAll(d,extra)];
 return `<article class="ag-document"><div class="ag-docbrand"><b>${h(d.entity)}</b><span>للنقاش فقط</span></div>
  <h1>وثيقة تكليف المطور</h1><div class="ag-docparties"><b>${h(owner(d))}</b><b>${h(operator(d))}</b></div>
  ${rolePrint(d)}${line('الحضور',h(d.effort))}
  ${list.map((x,i)=>`${i===5?'<h2>من النقاش الإضافي</h2>':''}<div class="ag-answer-paper"><p><b>${i+1}. ${h(asked(d,x))}</b></p><p>${h(answer(d,x).text.trim()||'لم نناقشه بعد')}</p></div>`).join('')}</article>`;
}


const model=createDraft();
const MAX=99999999999;
const limits={mode:[0,3],baseline:[-MAX,MAX],profit:[-MAX,MAX],target:[-MAX,MAX],gross:[-MAX*2,MAX*2],grade:[0,3],months:[2,120],phase:[1,119],reply:[1,365],report:[1,31],days:[1,3650],settle:[0,365],notice:[0,365],rate:[0,100],weight:[0,100],score:[0,100],forecast:[-MAX,MAX],startGross:[-MAX,MAX],stage:[0,2],who:[0,2],basis:[0,2]};
const integer=new Set(['mode','grade','months','phase','reply','days','report','settle','notice','who','basis','stage']);
const sizes={terms:36,powers:40,awards:20,metrics:24};
const id=()=>crypto.getRandomValues(new Uint32Array(3)).join('');
const format='nursery-discussion-v4';
export function newBook(seed){
 return {format,current:createDraft(seed),versions:[],changed:Date.now()};
}
export function checkBook(input){
 function parse(v,t,k){
  if(t===null){
   if(v===null)return null;
   t=0;
  }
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

 const v1=input?.format==='nursery-discussion-v1', prior=v1||input?.format==='nursery-discussion-v2';
 if(!input||(!prior&&input.format!=='nursery-discussion-v3'&&input.format!==format)||!Array.isArray(input.versions)||input.versions.length>10)throw Error('format');
 const {annex,work,...oldModel}=model;
 oldModel.metrics=[annualMetric()];
 const v3Model={...oldModel,work};
 function draft(v,archive=false){
  const old=!v?.work;
  if(!archive&&!prior&&old)throw Error('work');
  if(!archive&&input.format===format&&!v?.annex)throw Error('annex');
  const copy=parse(v1?{...v,brief:emptyBrief()}:v,old?oldModel:v.annex?model:v3Model);
  if(copy.terms.some((t,i)=>i<model.terms.length?t.id!==model.terms[i].id:!/^custom\d+$/.test(t.id))||new Set(copy.terms.map(t=>t.id)).size!==copy.terms.length)throw Error('terms');
  if(copy.phase>=copy.months)throw Error('period');
  if(copy.annex?.confirmed&&calculate(copy).issue)copy.annex.confirmed=false;
  return archive?copy:withAnnex(old?annualDraft(copy):copy);
 }
 const versions=input.versions.map(v=>{
  if(typeof v.title!=='string'||v.title.length>120||!Number.isFinite(+new Date(v.at)))throw Error('version');
  return {title:v.title,at:v.at,draft:draft(v.draft,true)};
 });
 return {format,current:draft(input.current),versions,changed:Number.isFinite(input.changed)?input.changed:Date.now()};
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


const periodText=d=>d.months===12?'طوال السنة':'طوال مدة الاتفاق';
const endText=d=>d.months===12?'نهاية السنة':'نهاية المدة';
const monthText=n=>n===1?'شهر':n===2?'شهرين':n<=10?n+' أشهر':n+' شهر';
const firstText=n=>n===1?'الشهر الأول':'أول '+monthText(n);
const pendingValue='يحدد بالاتفاق';
const amountOrBlank=n=>n==null?pendingValue:cash(n);
const baselineLabel=a=>a.budget?'خط الأساس من الموازنة':'خط الأساس من ربح فترة مماثلة';
function bonusRule(d){
 const a=d.annex;
 return 'الحافز السنوي المستهدف '+amountOrBlank(a.amount)+' عند تحقيق كامل المستهدفات. يتغير المبلغ بحسب الإنجاز، ويجوز زيادته عند التجاوز وفق الملحق. الحافز مشروط بالأداء ولا ينشئ حقا في فرق راتب.'+
  (d.settle?' يصرف الحافز خلال '+d.settle+' يوم من اعتماد النتائج.':' يصرف الحافز عند اعتماد النتائج.');
}
function extraRule(a){
 if(!a.mode)return 'يتفق الطرفان في نهاية التأسيس على حافز التجاوز.';
 if(a.mode===3)return 'لا يضاف مبلغ عند تجاوز المستهدف.';
 const value=a.mode===1?(a.rate==null?'نسبة تحدد بالاتفاق':percentage(a.rate))+' من الربح الزائد على المستهدف':amountOrBlank(a.extra);
 return 'عند تحقيق المؤشرات بالكامل وتجاوز الربح المستهدف يضاف '+value+'.';
}
export function printAnnex(d){
 const a=d.annex, c=calculate(d);
 const tbl=d.metrics.map(m=>[h(m.title),h(m.target.trim()||pendingValue),percentage(m.weight),h(m.source.trim()||'—')]);
 return `<article class="ag-document ag-simple-paper ag-sheet">
 <div class="ag-docbrand"><b>${h(d.entity)}</b><span>${c.confirmed?'تم تسجيل الاتفاق':'مسودة للاتفاق في نهاية التأسيس'}</span></div>
 <h1>ملحق الحوافز</h1>
 <p>ملحق اتفاق الإدارة والتطوير بين ${h(owner(d))} و${h(operator(d))}، بتاريخ بدء <bdi dir="ltr">${dateText(h(d.start))}</bdi>.</p>
 <h2>1. مرجع القياس</h2>
 ${line('فترة القياس',h(a.period.trim()||pendingValue))}
 ${line(baselineLabel(a),amountOrBlank(a.baseline))}
 ${line('الربح المستهدف',amountOrBlank(a.target))}
 <p>${h(term(d,'team').body)}</p>
 ${a.method.trim()?line('طريقة القياس',h(a.method)):''}
 <h2>2. المستهدفات</h2>
 ${tbl.length?printTable(['المؤشر','المستهدف','الوزن','مصدر التحقق'],tbl):'<p>تحدد في نهاية التأسيس.</p>'}
 <h2>3. حساب الحافز</h2>
 ${line('الحافز عند تحقيق 100%',amountOrBlank(a.amount))}
 <p>يحسب نصيب كل مؤشر بضرب وزن المؤشر في نسبة إنجازه حتى 100%. يضرب مجموع النسب في الحافز المستهدف.</p>
 ${line('الحافز الإضافي',extraRule(a))}
 ${line('سقف الحافز شاملا الإضافي',a.noCap?'دون سقف':amountOrBlank(a.cap))}
 <div class="ag-footnote">${c.confirmed?'يثبت الاتفاق بتوقيع الطرفين.':'تستكمل البيانات ويتفق الطرفان عليها كتابة في نهاية التأسيس.'}</div>
 <div class="ag-sign"><span>المالك · ${h(owner(d))}</span><span>المدير · ${h(operator(d))}</span><span>التاريخ</span></div></article>`;
}
function awardList(d){
 return customAwards(d)?d.awards.map(a=>`<p>${h(a.title)}${a.amount?' · مكافأة إضافية عند الإنجاز '+cash(a.amount):''}</p>`).join(''):'';
}
function powersList(d){
 const t=term(d,'authority'),note=authorityNote(t);
 const rows=d.powers.filter(p=>p.title.trim()).map(p=>[h(p.title),h(party(d,p.who)),h(p.limit)]);
 const extra=(note.trim()?'<p>'+h(note)+'</p>':'')+
  (t.condition.trim()?line('شرط إضافي',h(t.condition)):'')+printedAnswer(d,t.id);
 if(!rows.length&&!extra)return '';
 return '<h3>'+h(t.title.trim()||simple.authority[0])+'</h3>'+extra+
  (rows.length?printTable(['القرار','صاحب القرار','الشرط أو الحد'],rows):'');
}
function roleDetails(d){
 const b=emptyBrief();
 return duties.map(([key,label])=>d.brief[key]!==b[key]?line(label,h(d.brief[key])):'').join('');
}
export function printDraft(d){
 const t=id=>term(d,id);
 const text=(id,tail='')=>{
  const a=t(id), title=simple[id]&&a.title!==simple[id][0]&&!tasks.includes(id)?'<b>'+h(a.title)+'</b>　':'';
  return (a.body.trim()||tail?`<p>${title}${h(a.body)}${tail?' '+tail:''}</p>`:'')+
   (a.condition.trim()?line('شرط إضافي',h(a.condition)):'')+printedAnswer(d,id);
 };
 const results=id=>d.work[id].result.trim()?line('النتيجة',h(d.work[id].result)):'';
 const section=(id,n,when,body)=>`<section><h2>${n}. ${h(t(id).title)} · ${when}</h2>${text(id)}${results(id)}${body}</section>`;
 return `<article class="ag-document ag-simple-paper">
 <div class="ag-docbrand"><b>${h(d.entity)}</b><span>مسودة للنقاش</span></div>
 <h1>اتفاق الإدارة والتطوير</h1>
 <p>يكلف ${d.owner.trim()?'<b>'+h(owner(d))+'</b> (المالك)':'المالك'} <b>${h(operator(d))}</b> بمهام <b>${h(d.brief.title)}</b> لمدة ${monthText(d.months)} من <bdi dir="ltr">${dateText(h(d.start))}</bdi>.</p>
 ${text('role',h(d.effort)+' '+h(d.brief.daily))}${roleDetails(d)}
 ${text('ownerDuty','يرد على الطلبات خلال '+d.reply+' أيام عمل.')}
 ${section('launch',1,firstText(d.phase),line('المقابل',cash(d.buildFee)+' إجمالا، إضافة إلى مقابل الإدارة. '+h(d.buildDue)+'. لا يشترط نمو الربح.')+awardList(d))}
 ${section('salary',2,periodText(d),text('report','خلال أول '+d.report+' أيام من كل شهر.')+line('الراتب الشهري',cash(d.pay)+' من أول يوم في الاتفاق'+(d.due.trim()?'، يصرف '+h(d.due.trim()):'')+'.')+powersList(d))}
 ${section('bonus',3,'الحافز في '+endText(d),'<p>'+bonusRule(d)+'</p>'+text('base')+text('results'))}
 ${text('team') }${text('change') }${text('exit','مهلة الإشعار '+d.notice+' يوم مع مراعاة النظام.')}
 ${d.terms.filter(a=>a.id.startsWith('custom')).map(a=>`<h2>${h(a.title)}</h2>${text(a.id)}`).join('')}
 <div class="ag-footnote">يراجع الطرفان المسودة قبل التوقيع.</div></article>`;
}
const options=[[3,'وثيقة التكليف','brief'],[1,'العمل والمقابل','money'],[2,'الاتفاق','paper'],[5,'ملحق الحوافز','rise']];


export function mountAgreement(node,io){
 const book=io.book;
 let d=book.current,tab=3,index=0,compare=-1,toastTimer;
 const q=s=>node.querySelector(s),qa=s=>Array.from(node.querySelectorAll(s));
 node.classList.add('ag13');node.dir='rtl';
 const maxLength=k=>k.endsWith('.body')?5000:1500;
 const field=(label,k,unit='',hint='')=>{
  const val=get(d,k),numeric=val===null||typeof val==='number',date=k==='start';
  const key=k.split('.').at(-1);
  const [lo,hi]=limits[key]||[0,MAX];
  const attrs=numeric?`dir="ltr" inputmode="${integer.has(key)?'numeric':'decimal'}" data-num="${lo},${hi}"`:`maxlength="${maxLength(k)}"`;
  return `<label class="ag-field"><span>${h(label)}</span><span class="ag-box"><input type="${date?'date':'text'}" autocomplete="off" ${attrs} data-k="${k}" value="${val==null?'':numeric?fmt(val):h(val)}" placeholder="${h(hint)}">${unit?`<em>${h(unit)}</em>`:''}</span></label>`;
 };
 const area=(label,k,rows=2,placeholder='',value=get(d,k))=>`<label class="ag-field"><span>${h(label)}</span><textarea data-k="${k}" rows="${rows}" maxlength="${maxLength(k)}" placeholder="${h(placeholder)}">${h(value)}</textarea></label>`;
 const select=(label,k,opts)=>`<label class="ag-field"><span>${h(label)}</span><select data-k="${k}">${escOpt(opts,get(d,k))}</select></label>`;
 const check=(label,k)=>`<label class="ag-check"><input type="checkbox" data-k="${k}" ${get(d,k)?'checked':''}><span>${h(label)}</span></label>`;
 const two=(a,b)=>`<div class="ag-two">${a}${b}</div>`;
 const sublist=(group,label,render)=>`<div class="ag-items">${d[group].map((item,i)=>`<div class="ag-item ag-${group}"><div>${render(group+'.'+i+'.',i)}</div>${btn('remove:'+group+':'+i,'','close','ag-small',`aria-label="حذف الصف ${i+1}" title="حذف الصف"`)}</div>`).join('')}</div>${btn('add:'+group,label,'plus','ag-plain')}`;

 const findQuestion=key=>questions.find(x=>x.key===key);
 const answerPath=x=>'brief.answers.'+x.key+'.';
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


 const countLine=()=>`<span>أجبنا عن <b>${answeredAll(d,primary).length}</b> من <b>5</b></span>`;

 function questionCard(x,i){
  const a=answer(d,x),path=answerPath(x);
  return `<section class="ag-question" data-question="${x.key}">
   <div class="ag-qhead"><label for="ag-q-${x.key}">${i+1}. ${h(asked(d,x))}</label></div>
   ${x.options.length?`<div class="ag-chips">${x.options.map((v,j)=>btn('pick:'+x.key+':'+j,v,'','ag-chip')).join('')}</div>`:''}
   <textarea id="ag-q-${x.key}" rows="1" data-k="${path}text" maxlength="2000" placeholder="${h(x.example||'سجل الجواب هنا')}">${h(a.text)}</textarea>
   <div class="ag-qfoot" hidden>${check('أضف الجواب للاتفاق',path+'include')}<span data-qinfo></span>${btn('jump:'+x.term,'مراجعة الصياغة','edit','ag-plain')}</div>
  </section>`;
 }
 function interview(){
  return `<div class="ag-interview">
   <div class="ag-row ag-brief-heading"><h2>وثيقة تكليف المطور</h2>${btn('review','عرض الوثيقة','paper')}</div>
   <div data-live="role">${rolePanel()}</div>
   ${!d.owner.trim()||!d.lead.trim()?card('',two(field('المالك','owner'),field('المطور','lead'))):''}
   <section class="ag-card ag-session">
    <div class="ag-row"><h3 data-owner></h3><div class="ag-counter" data-live="count"></div></div>
    <p>الردود تحفظ تلقائيا للنقاش. يدخل في الاتفاق فقط ما تختار إضافته.</p>
    <div class="ag-questions">${primary.map(questionCard).join('')}</div>
    <details class="ag-fold ag-extra"><summary>أسئلة إضافية عند الحاجة <span>15</span></summary>
    <div class="ag-questions">${extra.map((x,i)=>questionCard(x,i+5)).join('')}</div></details>
    <div class="ag-row ag-nav-foot">${btn('tab:1','العمل والمقابل','next','ag-main ag-forward')}</div>
   </section></div>`;
 }
 function refreshAnswers(){
  if(tab!==3)return;
  q('[data-owner]').textContent='5 أسئلة نناقشها مع '+owner(d);
  for(const x of questions){
   const group=q('[data-question="'+x.key+'"]'),a=answer(d,x);if(!group)continue;
   group.querySelector('.ag-qhead label').textContent=(primary.includes(x)?primary.indexOf(x)+1:extra.indexOf(x)+6)+'. '+asked(d,x);
   group.querySelector('.ag-qfoot').hidden=!answered(d,x);
   group.querySelector('.ag-qfoot button').hidden=!a.include;
   group.querySelector('[data-qinfo]').textContent=!a.include?'للنقاش فقط':pending(a)?'راجع الصياغة':term(d,x.term).title;
   group.querySelectorAll('.ag-chip').forEach((b,j)=>b.setAttribute('aria-pressed',String(a.text.trim()===x.options[j])));
  }
 }
 function reviewBrief(){
  return `<div class="ag-preview"><div class="ag-card ag-printtools"><div class="ag-tools">
   ${btn('tab:3','متابعة النقاش','edit')+btn('copy','نسخ الوثيقة','copy')+btn('print','طباعة','printer')+btn('tab:1','العمل والمقابل','next','ag-main')}</div>
   <p>هذه نسخة النقاش. تشمل الردود الإضافية التي سجلتموها.</p></div>${printBrief(d)}</div>`;
 }
 function goToQuestion(key){
  const x=findQuestion(key);if(!x)return;
  go(3);if(!primary.includes(x))q('.ag-extra').open=true;
  const target=q('#ag-q-'+key);fit(target);target.scrollIntoView({block:'center'});target.focus({preventScroll:true});
 }


 function wordingPreview(x){
  const a=answer(d,x);
  if(!a.include)return '<small>للنقاش فقط. لن يظهر هذا الرد في نص الاتفاق.</small>';
  if(pending(a))return `<div class="ag-note bad">تغير جواب المالك. اختر الصياغة التي تمثل الاتفاق الآن.
    <div class="ag-tools">${btn('useReply:'+x.key,'استخدام الجواب الجديد','check')+btn('keepText:'+x.key,'إبقاء صياغتي','edit')}</div></div>`;
  return `<div class="ag-auto"><strong>${h(x.label)}</strong>　${h(publicText(a))}</div>`;
 }
 function linksUnderTerm(term){
  const ls=briefSummary(d,term);
  if(!ls.length)return '';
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
   ${term==='authority'?'<p>يمكنكم تعديل الصلاحيات لتطابق ما اتفقتم عليه.</p>':''}
   </section>`;
 }
 function answerUpdate(key){
  const x=findQuestion(key),a=answer(d,x),block=q('[data-linked="'+key+'"]');
  if(!block)return;
  block.querySelector('.ag-response').hidden=a.include&&!a.wording.trim();
  block.querySelector('[data-word]').innerHTML=wordingPreview(x);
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




 const fold=(title,body)=>details(title,'<div class="ag-stack">'+body+'</div>');
 const output=id=>`<div data-live="${id}"></div>`;
 const cashField=(s,k)=>field(s,k,'⃁');
 const job=(id)=>two(area('المهمة','terms.'+clauseIndex(d,id)+'.body',1),area('النتيجة المطلوبة','work.'+id+'.result',1));
 const evaluation=id=>fold('تسجيل التقييم',select('أين وصلنا؟','work.'+id+'.grade',assess)+area('ما تحقق وما بقي','work.'+id+'.note',1,'اكتب الدليل أو الخطوة القادمة')+'<p>التقييم للمتابعة. المقابل ثابت.</p>');
 const awardsEditor=()=>sublist('awards','إضافة نتيجة',k=>area('النتيجة',k+'title',1)+cashField('مكافأة إضافية',k+'amount')+check('تحققت',k+'hit'));
 function authorityPanel(){
  const note=authorityNote(term(d,'authority'));
  const rows=d.powers.map((p,i)=>{
   const k='powers.'+i+'.';
   return `<div class="ag-powers" role="group" aria-label="صلاحية ${i+1}">
    ${area('القرار',k+'title',1,'اكتب القرار')}
    ${select('صاحب القرار',k+'who',[operator(d),owner(d),'الطرفان'])}
    ${area('الشرط أو الحد',k+'limit',1,'اختياري')}
    ${btn('remove:powers:'+i,'حذف','','ag-delete','aria-label="حذف الصلاحية رقم '+(i+1)+'"')}
   </div>`;
  }).join('');
  return `<section class="ag-authority">
   <div class="ag-row"><h4>الصلاحيات</h4>${btn('add:powers','إضافة صلاحية','plus','ag-main')}</div>
   ${rows?'<div class="ag-power-list">'+rows+'</div>':'<p>لا توجد صلاحيات في القائمة.</p>'}
   ${tab===0||note.trim()?area('نص إضافي للصلاحيات','terms.'+clauseIndex(d,'authority')+'.body',1,'اختياري',note):''}
  </section>`;
 }
 function heading(id,i){
  return `<div class="ag-row ag-phase-head"><div><i>${i+1}</i><h3>${h(term(d,id).title)}</h3></div>${output(id+'Time')}</div>`;
 }
 const periodName=()=>d.months===12?'السنة':'مدة الاتفاق';
 const locked=(id,content)=>`<div class="ag-payout">${content}${output(id+'Cash')}</div>`;
 const targetAmount=()=>field('الحافز السنوي عند تحقيق 100%','annex.amount','⃁','يحدد بالاتفاق');
 const metricEditor=()=>sublist('metrics','إضافة مؤشر',k=>
   field('المؤشر',k+'title')+field('وزنه من الحافز',k+'weight','%','يحدد لاحقا')+
   field('المستهدف',k+'target','','النتيجة المطلوبة بالأرقام')+field('مصدر التحقق',k+'source','','تقرير أو سجل'));
 function scoreInputs(){
  return `<div class="ag-kpis">${d.metrics.map((m,i)=>`<div><div><b data-metric="${i}"></b><p data-target="${i}"></p></div>
    ${field('الإنجاز','metrics.'+i+'.score','%','—')}</div>`).join('')}</div>`;
 }
 function annexStatus(c){
  return `<span class="ag-flag ${c.confirmed?'done':''}">${c.confirmed?'تم تسجيل الاتفاق':'بانتظار اتفاق الطرفين'}</span>`;
 }
 function annexForm(){
  return `<div class="ag-stack ag-work ag-incentives">
   <div class="ag-row"><div><h2>ملحق الحوافز</h2><p>يتفق ${h(owner(d))} و${h(operator(d))} على التفاصيل بنهاية ${firstText(d.phase)}. يمكن تركها فارغة الآن.</p></div>
    ${btn('tab:6','معاينة الملحق','paper')}</div>
   <section class="ag-card ag-phase">
    <div class="ag-row"><h3>خط الأساس والمستهدف</h3>${output('status')}</div>
    ${field('فترة القياس','annex.period','','مثلا من أبريل إلى ديسمبر')}
    ${two(field(baselineLabel(d.annex),'annex.baseline','⃁','يحدد لاحقا'),field('الربح المستهدف للفترة','annex.target','⃁','يحدد لاحقا'))}
    ${check('استخدام الموازنة عند تعذر توثيق الربح السابق','annex.budget')}
    ${output('delta')}
    <p>${h(term(d,'team').body)}</p>
    ${area('طريقة القياس','annex.method',1,'مصدر الأرقام وكيفية التحقق منها وأي استثناءات متفق عليها')}
   </section>
   <section class="ag-card ag-phase"><div class="ag-row"><h3>المستهدفات وأوزانها</h3>${output('weights')}</div>
    <p>حدد المستهدف ووزنه لكل مؤشر. لربط الحافز الأساسي بالربح، أضف الربح ضمن المؤشرات وحدد وزنه.</p>
    ${metricEditor()}
   </section>
   <section class="ag-card ag-phase">
    <h3>قيمة الحافز</h3>
    ${two(targetAmount(),select('الحافز الإضافي عند التجاوز','annex.mode',annexModes))}
    <div class="ag-stack" data-more-bonus>
     <div data-extra="1">${field('النسبة من الربح فوق المستهدف','annex.rate','%','تحدد لاحقا')}</div>
     <div data-extra="2">${field('مبلغ الحافز الإضافي','annex.extra','⃁','يحدد لاحقا')}</div>
    </div>
    ${two(field('سقف الحافز شاملا الإضافي','annex.cap','⃁','يحدد لاحقا'),check('اتفاق دون سقف','annex.noCap'))}
    ${output('rule')}
    <div class="ag-decision">${check('تسجيل اتفاق الطرفين على الملحق','annex.confirmed')}${output('decision')}</div>
    <div class="ag-row">${btn('tab:6','عرض الملحق وطباعته','paper','ag-main')+btn('tab:2','العودة إلى الاتفاق','prev','ag-plain')}</div>
   </section>
   <section class="ag-card ag-phase">${fold('تقييم '+endText(d),'<p>أدخل الإنجاز الفعلي من 0 إلى 100 لكل مؤشر. تسجل النتائج هنا بعد مراجعتها.</p>'+
    scoreInputs()+'<div data-final-profit>'+field('ربح فترة القياس بعد التكاليف وقبل الحافز','annex.profit','⃁','من التقرير المالي')+'</div>'+
    output('score')+area('خلاصة التقييم','work.bonus.note',1)+btn('totals','الأثر المالي على الطرفين','money','ag-plain'))}
   ${fold('سجل التحسينات خلال السنة',`<div class="ag-two">${[1,2,3,4].map(i=>area('الربع '+i,'work.q'+i,1)).join('')}</div>`)}
   </section>
  </div>`;
 }
 function annexPreview(){
  return `<div class="ag-preview"><div class="ag-card ag-printtools"><div class="ag-row">
   ${btn('tab:5','تعديل الملحق','edit','ag-main')}
   <div class="ag-tools">${btn('copy','نسخ الملحق','copy')+btn('print','طباعة الملحق / PDF','printer')}</div>
   </div></div>${printAnnex(d)}</div>`;
 }
 function amountPanel(){
  return `<section id="ag-amounts" class="ag-card ag-year"><h3>الأثر المالي على الطرفين</h3>
   ${output('amounts')}
   ${fold('تجربة الأثر على ربح المالك',two(cashField('ربح '+periodName()+' قبل مبالغ الاتفاق والفريق الجديد','work.gross'),cashField('تكلفة الفريق الجديد خلال '+periodName(),'team'))+
      '<p>أدخل كل تكلفة مرة فقط. تبقى أرقام التجربة خارج العقد والملحق.</p>'+
      two(cashField('تكاليف تأسيس أخرى غير مخصومة','startCost'),cashField('تكاليف أخرى غير مخصومة','other'))+output('math'))}
   ${book.versions.length?fold('مقارنة مع نسخة محفوظة',output('compare')):''}
   <div class="ag-row ag-nav-foot">${btn('saveVersion','حفظ نسخة','save','ag-plain')+btn('tab:2','عرض الاتفاق','next','ag-main ag-forward')}</div>
   </section>`;
 }
 function work(){
  return `<div class="ag-stack ag-work">
   <div class="ag-row"><div><h2>العمل والمقابل</h2><p>تبدأ الإدارة والتطوير من أول يوم. يضاف مقابل التأسيس في البداية، ويحسب الحافز في ${endText(d)}.</p></div>
    ${btn('seeTotals','الأثر المالي','money')}</div>
   <section class="ag-card ag-phase">${heading('launch',0)}${job('launch')}
    ${locked('launch',two(field('مدة التأسيس','phase','شهر'),cashField('مقابل التأسيس كاملا','buildFee')))}
    ${customAwards(d)?fold('نتائج التأسيس المحفوظة',awardsEditor()):''}
    ${evaluation('launch')}</section>
   <section class="ag-card ag-phase">${heading('salary',1)}${job('salary')}
    <div class="ag-payout">${cashField('الراتب الشهري','pay')}${field('موعد الصرف','due')}</div>
    ${authorityPanel()}${evaluation('salary')}</section>
   <section class="ag-card ag-phase">${heading('bonus',2)}${job('bonus')}
    <div class="ag-payout">${targetAmount()}${output('plan')}</div>
    <div class="ag-row"><p>يتفق الطرفان بنهاية التأسيس على خط الأساس والمستهدفات ونسب الحوافز وسقفها.</p>
    ${btn('tab:5','فتح ملحق الحوافز','rise','ag-main')}</div>
    </section>
   ${amountPanel()}</div>`;
 }
 function calculation(c){
  if(!c.confirmed)return '<p>يبدأ الحساب بعد تسجيل اتفاق الطرفين على الملحق.</p>';
  if(!c.ok)return '<p>بانتظار '+(c.score==null?'نسب الإنجاز.':'ربح فترة القياس.')+'</p>';
  return `<div class="ag-stack">${pair('الإنجاز الكلي',c.score<100&&c.score>=99.995?'أقل من 100%':percentage(c.score))+
    sumRow('الحافز بحسب الإنجاز',c.baseBonus)+sumRow('حافز التجاوز',c.additional)}
    <div class="ag-awardline">الحافز المحسوب${c.gross>c.bonus?' بعد تطبيق السقف':''}<b>${cash(c.bonus)}</b></div></div>`;
 }
 function accounts(c){
  return `<div class="ag-bookline">
   ${sumRow('1. '+h(term(d,'launch').title),c.founding)+sumRow('2. '+h(term(d,'salary').title)+' · '+monthText(d.months),c.fixed)}
   ${pair('3. الحافز المحسوب',c.ok?cash(c.bonus):c.confirmed?'بانتظار التقييم':'بانتظار الملحق')}
   </div><div class="ag-totalrow">
   <div><span>${c.ok?'إجمالي مقابل ':'المقابل الثابت · '}${h(operator(d))}</span><b>${cash(c.ok?c.total:c.guaranteed)}</b></div>
   <div><span>المتبقي للمالك · ${h(owner(d))}${c.ok?'':' قبل الحافز'}</span><b>${cash(c.ok?c.remain:c.actual)}</b></div></div>
   <small>تقدير للنقاش. يتوقف صرف الحافز على مراجعة النتائج واعتمادها.</small>`;
 }
 function math(c){
  return sumRow('الربح المدخل',d.work.gross)+sumRow('يخصم التأسيس والإدارة',addMoney([c.founding,c.fixed]))+
    sumRow('يخصم الفريق والمصاريف الأخرى',addMoney([d.team,d.startCost,d.other]))+sumRow('الربح قبل الحافز',c.actual)+
    (c.ok?sumRow('يخصم الحافز',c.bonus)+sumRow('المتبقي للمالك',c.remain):'');
 }
 function compareBlock(){
  const i=Math.max(0,compare),v=book.versions[i];
  if(!v)return '';
  const a=calculate(v.draft),b=calculate(d);
  return `<select aria-label="نسخة المقارنة" data-compare>${escOpt(book.versions.map(x=>x.title),i)}</select>`+
   (v.draft.work?'':'<p>النسخة القديمة تحسب الإدارة بعد التأسيس فقط.</p>')+
   printTable(['المقابل','المحفوظ','الحالي'],[['التأسيس','buildFee'],['الإدارة','fixed'],['الحافز','bonus'],['الإجمالي','total'],['المتبقي للمالك','remain']].map(([s,k])=>[s,cash(k==='buildFee'?v.draft.buildFee:a[k]),cash(k==='buildFee'?d.buildFee:b[k])]));
 }




 const additional={
  role:()=>two(field('المالك','owner'),field('المطور','lead'))+field('المنشأة','entity')+two(field('البداية','start'),field('المدة','months','شهر'))+fold('تعديل دور المدير',roleFields()),
  authority:authorityPanel,
  ownerDuty:()=>field('مهلة الرد','reply','أيام عمل'),
  launch:()=>area('طريقة الدفع','buildDue',1)+(customAwards(d)?fold('نتائج التأسيس المحفوظة',awardsEditor()):''),
  salary:()=>field('موعد الدفع','due'),
  bonus:()=>two(targetAmount(),field('الصرف بعد اعتماد النتائج','settle','يوم')),
  report:()=>field('موعد التقرير من بداية الشهر التالي','report','يوم'),
  exit:()=>field('مهلة الإشعار','notice','يوم')
 };
 function edit(){
  const t=d.terms[index],k='terms.'+index+'.',core=tasks.includes(t.id);
  return `<section class="ag-card ag-editor">
   <div class="ag-row">${btn('tab:2','العودة إلى الاتفاق','prev','ag-plain')+btn('new','بند إضافي','plus','ag-plain')}</div>
   <div class="ag-row ag-selector"><select data-jump aria-label="اختر بندا">${escOpt(d.terms.map(t=>t.title||'بند جديد'),index)}</select>
   <select aria-label="حالة النقاش" class="ag-stage s${t.stage}" data-k="${k}stage">${escOpt(states,t.stage)}</select></div>
   <input class="ag-title" data-k="${k}title" maxlength="90" aria-label="عنوان البند" value="${h(t.title)}">
   ${t.id==='authority'?'':area(core?'المهمة':'نص البند',k+'body',2)}${core?area('النتيجة المطلوبة','work.'+t.id+'.result',1):''}
   ${additional[t.id]?.()||''}
   ${core||['base','team','results'].includes(t.id)?btn('tab:1','تعديل العمل والمقابل','money','ag-plain'):''}
   ${['base','results','bonus','team'].includes(t.id)?btn('tab:5','تعديل ملحق الحوافز','rise','ag-plain'):''}
   ${linksUnderTerm(t.id)}
   ${fold('شرط إضافي وملاحظات النقاش',area('شرط يضاف للاتفاق',k+'condition',1)+two(area('رأي '+owner(d),k+'right',1),area('رأي '+operator(d),k+'left',1))+'<p>تبقى الآراء في النقاش فقط.</p>')}
   <div class="ag-row">${t.id.startsWith('custom')?btn('removeTerm','حذف البند','','ag-delete'):''}${btn('tab:2','تم','check','ag-main ag-forward')}</div>
  </section>`;
 }
 function preview(){
  const pendingList=questions.filter(x=>answered(d,x)&&answer(d,x).include&&pending(answer(d,x)));
  const old=d.work.oldTerms.split(',').filter(Boolean).map(id=>term(d,id)).filter(Boolean);
  return `<div class="ag-preview"><div class="ag-card ag-printtools">
   <div class="ag-row"><div class="ag-tools">${btn('jump:role','تعديل البنود','edit','ag-main')+btn('tab:1','المقابل','money')+btn('tab:6','عرض الملحق','rise')}</div>
   <div class="ag-tools">${btn('copy','نسخ','copy')+btn('print','طباعة / PDF','printer')}</div></div>
   ${pendingList.length?'<div class="ag-note bad">تغيرت ردود أضيفت للاتفاق. '+pendingList.map(x=>btn('jump:'+x.term,x.label,'edit','ag-plain')).join('')+'</div>':''}
   ${old.length?'<div class="ag-note bad">راجعوا النصوص السابقة مع احتساب الإدارة من أول شهر. '+old.map(t=>btn('jump:'+t.id,t.title,'edit','ag-plain')).join('')+'</div>':''}
   ${fold('اختيار بند لتعديله','<div class="ag-tools">'+d.terms.map((t,i)=>btn('term:'+i,t.title||'بند إضافي','edit','s'+t.stage)).join('')+btn('new','بند جديد','plus')+'</div>')}
   </div>${printDraft(d)}</div>`;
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
   <div class="ag-panels"><div class="ag-tabs" role="group" aria-label="طريقة عرض الاتفاق">${options.map(([i,t,z])=>btn('tab:'+i,t,z,'',`aria-pressed="${i===(tab===6?5:tab===4?3:tab===0?2:tab)}"`)).join('')}</div></div>
   </div>
   <div class="ag-content">${tab===3?interview():tab===4?reviewBrief():tab===0?edit():tab===1?work():tab===5?annexForm():tab===6?annexPreview():preview()}</div>
   ${tab===1?'<button type="button" class="ag-quick" data-ag="seeTotals" data-live="quick" aria-label="الأثر المالي"></button>':''}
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
  const c=calculate(d),months=monthText(d.months);
  const grade=id=>d.work[id].grade?' · '+assess[d.work[id].grade]:'';
  const updates={
   role:rolePanel,count:countLine,names:()=>h(owner(d))+' <i>و</i> '+h(operator(d)),
   launchTime:()=>firstText(d.phase)+grade('launch'),
   salaryTime:()=>months+' من أول يوم'+grade('salary'),
   bonusTime:()=>periodText(d)+' · الحافز في '+endText(d),
   launchCash:()=>`<span>مقابل مستقل عن الربح</span><b>${cash(c.founding)}</b>`,
   status:()=>annexStatus(c),
   plan:()=>'<span>حافز يتغير بحسب الإنجاز</span>'+annexStatus(c),
   delta:()=>d.annex.baseline==null||d.annex.target==null?'':pair('الفرق المطلوب عن خط الأساس',cash(addMoney([d.annex.target,-d.annex.baseline]))),
   weights:()=>'<span class="ag-flag '+(c.weight===100?'done':'')+'">مجموع الأوزان '+percentage(c.weight)+' من 100%</span>',
   rule:()=>'<div class="ag-note">يحسب الحافز بحسب وزن كل مؤشر ونسبة إنجازه. '+extraRule(d.annex)+'</div>',
   decision:()=>'<p>'+(c.issue|| (c.confirmed?'أي تغيير في شروط الملحق يعيده للنقاش.':'يسجل الاتفاق بعد موافقة الطرفين كتابة.'))+'</p>',
   score:()=>calculation(c),math:()=>math(c),amounts:()=>accounts(c),compare:compareBlock,
   quick:()=>`<span>الراتب الشهري<b>${cash(d.pay)}</b></span><span>حافز ${endText(d)}<b>${c.ok?cash(c.bonus):c.confirmed?'بانتظار التقييم':'بانتظار الملحق'}</b></span>${ico('money')}`
  };
  qa('[data-live]').forEach(el=>el.innerHTML=updates[el.dataset.live]());
  if(tab===3)refreshAnswers();
  if(tab===5){
   const a=d.annex;
   q('[data-k="annex.baseline"]').closest('label').firstElementChild.textContent=baselineLabel(a);
   q('[data-k="annex.cap"]').disabled=a.noCap;
   const confirmField=q('[data-k="annex.confirmed"]');
   confirmField.checked=c.confirmed;
   confirmField.disabled=!!c.issue;
   q('[data-more-bonus]').hidden=![1,2].includes(a.mode);
   qa('[data-extra]').forEach(el=>el.hidden=+el.dataset.extra!==a.mode);
   q('[data-final-profit]').hidden=a.mode===3;
   qa('[data-metric]').forEach(el=>{const m=d.metrics[+el.dataset.metric];el.textContent=(m.title||'هدف')+(m.weight==null?'':' · '+fmt(m.weight)+'%')});
   qa('[data-target]').forEach(el=>el.textContent=d.metrics[+el.dataset.target].target);
  }
  if(tab===0){
   const t=d.terms[index],st=q('.ag-stage');
   if(st.value!==String(t.stage))st.value=t.stage;
   st.className='ag-stage s'+t.stage;
   q('[data-jump]').options[index].textContent=t.title||'بند جديد';
  }
 }


 function save(){
  book.changed=Date.now();io.changed();
 }
 function reopen(termId){
  const t=d.terms.find(t=>t.id===termId);
  if(t?.stage===1){t.stage=0;say('تغير بند «'+t.title+'» وعاد للنقاش.')}
 }
 function reopenAnnex(){
  if(!d.annex.confirmed)return;
  d.annex.confirmed=false;
  say('تغيرت الشروط. يراجع الطرفان الملحق مجددا.');
 }
 function change(k,v){
  if(get(d,k)===v)return;
  put(d,k,v);
  const [key,i,prop]=k.split('.');
  if(key==='annex'&&!['confirmed','profit'].includes(i)){
   reopenAnnex();reopen('bonus');reopen('base');
  }
  if((key==='metrics'&&prop!=='score')||['pay','buildFee','settle','months','phase','start','owner','lead','entity'].includes(key)||
    (key==='terms'&&['body','title','condition'].includes(prop)&&['base','results','bonus','team'].includes(d.terms[i].id)))reopenAnnex();
  if(key==='brief'){
   if(i==='answers'){
    const a=d.brief.answers[prop];
    if(k.endsWith('.wording'))a.source=a.wording.trim()?a.text:'';
    const x=findQuestion(prop);
    if(k.endsWith('.text')&&!a.text.trim()&&a.include){
     a.include=false;reopen(x.term);
     const ck=q('[data-k="brief.answers.'+prop+'.include"]');if(ck)ck.checked=false;
    }
    if(a.include||k.endsWith('.include'))reopen(x.term);
    answerUpdate(prop);
   }else reopen('role');
  }
  if(key==='work'&&prop==='result')reopen(i);
  if(key==='work'&&i==='annualTarget'){reopen('base');reopen('bonus')}
  if(key==='terms'&&['body','stage'].includes(prop))d.work.oldTerms=d.work.oldTerms.split(',').filter(id=>id!==d.terms[i].id).join(',');
  if(key==='terms'&&['body','title','condition'].includes(prop))reopen(d.terms[i].id);
  else if(!['hit','score'].includes(prop))reopen(statusFor(key));
  if(key==='metrics'&&prop!=='score')reopen('bonus');
  if(['months','start','phase'].includes(key)){reopen('base');reopen('salary');reopen('launch');reopen('role');reopen('bonus')}
  if(['basis','base','target'].includes(key))reopen('bonus');
  save();live();
 }
 function onInput(e){
  const el=e.target,k=el.dataset.k;
  if(!k)return;
  if(el.tagName==='TEXTAREA')fit(el);
  let v=el.value;
  if(el.dataset.num){
   let [lo,hi]=el.dataset.num.split(',').map(Number);
   if(k==='phase')hi=d.months-1;if(k==='months')lo=d.phase+1;
   const s=digit(v),whole=integer.has(k.split('.').at(-1));
   if(!s&&(k.startsWith('annex.')||k.startsWith('metrics.'))){
    el.removeAttribute('aria-invalid');el.setCustomValidity('');change(k,null);return;
   }
   v=Number(s);
   if(!/^-?\d+(?:\.\d{0,2})?$/.test(s)||v<lo||v>hi||whole&&!Number.isInteger(v)){
    el.setAttribute('aria-invalid','true');el.setCustomValidity('أدخل '+(whole?'عددا صحيحا':'رقما بمنزلتين كحد أقصى')+' من '+fmt(lo)+' إلى '+fmt(hi));
    return;
   }
   el.removeAttribute('aria-invalid');el.setCustomValidity('');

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
   const n=get(d,el.dataset.k);el.value=n==null?'':fmt(n);
  }
 }
 function onChange(e){
  const el=e.target;
  if(el.hasAttribute('data-jump'))return go(0,+el.value);
  if(el.hasAttribute('data-compare')){compare=+el.value;live();return}
  if(el.hasAttribute('data-import')){if(el.files?.[0])importDoc(el.files[0]);el.value='';return}
  if(el.dataset.k)onInput(e);
 }
 function go(next,i=index){
  index=i;tab=next;paint();
  const anchor=q('.ag-top');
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
   <label class="ag-field"><span>اسم النسخة</span><div class="ag-box"><input maxlength="80" data-title value="${tab===3||tab===4?'جلسة التكليف':tab>=5?'ملحق الحوافز':'اتفاق الإدارة'} · ${h(time(Date.now()))}"></div></label>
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
  if(!confirm((v.work?'':'ستطبق طريقة السنة الكاملة على المقترح القديم. ' )+'فتح هذا المقترح وحفظ نسخة من المسودة الحالية؟'))return;
  if(!snapshot('قبل الاستعادة · '+time(Date.now())))return;
  d=book.current=withAnnex(v.work?clone(v):annualDraft(clone(v)));save();go(3,0);say('تمت الاستعادة مع حفظ نسخة من المقترح السابق.');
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
  if(act==='totals'){go(1);q('#ag-amounts').scrollIntoView({block:'start'});return}
  if(act==='seeTotals'){q('#ag-amounts').scrollIntoView({block:'start'});return}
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
  if(act==='compare'){compare=+k;go(1);const box=q('[data-live="compare"]');box.closest('details').open=true;box.scrollIntoView({block:'center'});return}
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
    d[k].push(({awards:award('',0),metrics:{...annualMetric(),score:null,weight:null},powers:power('',0,'')})[k]);
   }else{
    const prompt=k==='powers'?'حذف صلاحية «'+(d.powers[+j].title.trim()||'قرار جديد')+'» من الإدارة والعقد؟':'حذف هذا الصف من المقترح الحالي؟';
    if(!confirm(prompt))return;
    d[k].splice(+j,1);
   }
   reopen(statusFor(k));if(k==='metrics'){reopenAnnex();reopen('bonus')}
   save();
   if(k==='powers'){
    q('.ag-authority').outerHTML=authorityPanel();
    qa('.ag-authority textarea').forEach(fit);
    live();
    if(act==='add'){
     const title=q('[data-k="powers.'+(d.powers.length-1)+'.title"]');
     title.focus({preventScroll:true});
     title.closest('.ag-powers').scrollIntoView({block:'center'});
    }else{
     const next=q('[data-ag="remove:powers:'+Math.min(+j,d.powers.length-1)+'"]')||q('[data-ag="add:powers"]');
     next.focus({preventScroll:true});
    }
    return;
   }
   if(k==='metrics'){
    paint();
    const focus=act==='add'?q('[data-k="metrics.'+(d.metrics.length-1)+'.title"]'):q('[data-ag="add:metrics"]');
    focus?.focus({preventScroll:true});focus?.scrollIntoView({block:'center'});return;
   }
   paint();
   const scope=q('[data-ag="add:'+k+'"]').closest('details');
   if(scope){scope.open=true;scope.scrollIntoView({block:'nearest'})}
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
 function toggle(e){
  if(e.target.tagName==='DETAILS'&&e.target.open)e.target.querySelectorAll('textarea').forEach(fit);
 }
 node.addEventListener('toggle',toggle,true);
 const handlers={click,input:onInput,change:onChange,focusout:focusOut,keydown};
 for(const [k,fn] of Object.entries(handlers))node.addEventListener(k,fn);
 io.watch=sync;
 function before(){if(!q('.ag-document'))node.insertAdjacentHTML('beforeend',tab===3?printBrief(d):tab===5?printAnnex(d):printDraft(d))}
 function after(){if(tab!==2&&tab!==4&&tab!==6)q('.ag-document')?.remove()}
 window.addEventListener('beforeprint',before);window.addEventListener('afterprint',after);
 paint();document.fonts?.ready.then(()=>{if(node.isConnected)qa('textarea').forEach(fit)});
 return ()=>{node.removeEventListener('toggle',toggle,true);clearTimeout(toastTimer);if(io.watch===sync)io.watch=null;for(const [k,fn] of Object.entries(handlers))node.removeEventListener(k,fn);window.removeEventListener('beforeprint',before);window.removeEventListener('afterprint',after);io.flush()};
}

