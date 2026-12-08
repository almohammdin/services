// All percentages refer to equity after the issue, at one price per ordinary share.
const scenario = { value: 10, issue: 20, sale: 10, waqf: 5, dividends: 1 };
const links = {
  market: 'https://www.ammc.ma/sites/default/files/Guide%20pratique%20des%20actions.pdf',
  ipo: 'https://www.ammc.ma/sites/default/files/Guide_IPO_2012.pdf',
  law: 'https://adala.justice.gov.ma/api/uploads/2024/02/20/مدونة%20الأوقاف-1708419195028.pdf',
  charity: 'https://www.mcrpsc.gov.ma/ملفات-موضوعاتية/النصوص-القانونية-المؤطرة-للحياة-الجمعوية-و-للديمقراطية-التشاركية/',
  rajhi: 'https://waqfsr.org.sa/ar/home/اﻟﻤﺆﺳﺲ-ﺳﻠﻴﻤﺎﻥ-اﻟﺮاﺟﺤﻲ/',
  bank: 'https://alrajhibank.com.sa/ir25/overview/five_year_summary.html',
  morocco: 'https://www.casablanca-bourse.com/fr/live-market/instruments/BOA',
  foundation: 'https://www.bankofafrica.ma/sites/default/files/2024-03/Rapport%20Annuel%20Int%C3%A9gr%C3%A9%202021%20FR.pdf#page=22',
  sebStory: 'https://www.groupeseb.com/fr/webzine/1975-2015-40-ans-de-cotation',
  tgccStory: 'https://www.ammc.ma/sites/default/files/TGCC_RFA_2021.pdf#page=4',
  tgccInterview: 'https://medias24.com/2022/06/07/ipo-ambitions-inflation-metier-entretien-avec-mohammed-bouzoubaa-tgcc/',
  seb: 'https://www.groupeseb.com/sites/default/files/2026-04/SEB_DEU_2025_FR.pdf#page=20',
  fund: 'https://www.groupeseb.com/fr/contact-fonds'
};
function source(key, label) {
  return '<a target="_blank" rel="noopener noreferrer" href="'+links[key]+'">'+label+'</a>';
}
export function marketGuide(lang) {
  const t = (ar, fr) => lang === 'ar' ? ar : fr;
  const detail = (title, body) => '<details><summary>'+title+'</summary><div>'+body+'</div></details>';
  const paragraph = text => '<p>'+text+'</p>';
  const refs = (...items) => '<p class="mg-refs">'+items.join(' · ')+'</p>';
  const input = (key, label, min, max, step) => '<label>'+label+'<input id="mg-'+key+'" name="'+key+'" type="number" dir="ltr" inputmode="decimal" min="'+min+'" max="'+max+'" step="'+step+'" required value="'+scenario[key]+'"></label>';
  const cards = [
    [t('المغرب · محمد بوزوبع يروي إدراج شركته (TGCC)','Maroc · Mohammed Bouzoubaa raconte l’introduction de TGCC'), t('بدأت شركة البناء المغربية كمقاولة عائلية صغيرة. وبعد إدراجها في الدار البيضاء في ديسمبر 2021، تحدث مؤسسها محمد بوزوبع عن انتقالها إلى السوق. في مقابلة التقرير السنوي يشرح كيف عرّفت الشركة الجمهور بتاريخها وأعمالها أثناء الطرح.','Née comme une petite entreprise familiale, TGCC est entrée à la Bourse de Casablanca en décembre 2021. Son fondateur Mohammed Bouzoubaa revient sur cette étape. Dans le rapport annuel, il explique comment l’équipe a présenté son histoire et son métier au public pendant l’opération.'), refs(source('tgccStory',t('حديث المؤسس في التقرير السنوي · بالفرنسية','Entretien avec le président dans le rapport annuel')),source('tgccInterview',t('مقابلة بعد الإدراج · بالفرنسية','Entretien après l’introduction — Médias24')))],
    [t('السعودية · مصرف الراجحي','Arabie saoudite · Al Rajhi Bank'), t('طرح المؤسسون جزءا من الأسهم للجمهور في 1988 واحتفظوا بحصص. وبعد عقود استمر المصرف في نشر نتائجه. وفي مسار شخصي مستقل، وقف سليمان الراجحي نصف ماله، وتأسست في 2011 شركة قابضة تدير استثمارات الوقف. النصف هنا من مال المؤسس، وليس من أسهم المصرف كله.','En 1988, les fondateurs ont ouvert le capital au public tout en conservant des parts. Des décennies plus tard, la banque publie toujours ses résultats. À titre personnel, Sulaiman Al Rajhi a consacré la moitié de son patrimoine au waqf. Une holding en gère les actifs depuis 2011. Cette moitié porte sur son patrimoine personnel.'), refs(source('rajhi',t('سيرة المؤسس لدى الوقف · بالعربية','Biographie du fondateur · arabe')),source('bank',t('نتائج المصرف 2025','Résultats 2025')))],
    [t('المغرب · بنك أفريقيا (Bank of Africa)','Maroc · Bank of Africa'),t('أدرج البنك في الدار البيضاء سنة 1975. وفي 1995 تأسست مؤسسة البنك للتعليم والبيئة، ثم افتتحت أولى مدارسها في الوسط القروي سنة 2000. المثال يوضح كيف تحمل مؤسسة رسالة تعليمية لسنوات، والآلية هنا مؤسسة خيرية.','La banque est cotée à Casablanca depuis 1975. Sa fondation pour l’éducation et l’environnement a vu le jour en 1995 et ses premières écoles rurales ont ouvert en 2000. Le programme éducatif est porté par une fondation.'),refs(source('morocco',t('بورصة الدار البيضاء','Bourse de Casablanca')),source('foundation',t('تاريخ المؤسسة','Histoire de la fondation')))],
    [t('فرنسا · مجموعة سيب (Groupe SEB)','France · Groupe SEB'),t('دخلت المجموعة بورصة باريس في 1975. وفي نهاية 2025 امتلك تجمع عائلي 34.8% من رأس المال و41.4% من حقوق التصويت. وللمجموعة صندوق يدعم الإدماج عبر التعليم والعمل. هنا ترى الفرق بين حصة الملكية وقوة الصوت، وبين صندوق للأعمال الخيرية ووقف أسهم.','Coté à Paris depuis 1975, le groupe comptait fin 2025 un concert familial détenant 34,8 % du capital et 41,4 % des droits de vote. Son fonds de dotation soutient notamment la formation et l’insertion par le travail. Les droits de vote, la propriété du capital et le mécénat répondent à des objectifs distincts.'),refs(source('sebStory',t('قصة الطرح كما ترويها الشركة · بالفرنسية','Récit de l’introduction par le groupe')),source('seb',t('الملكية والتصويت 2025','Capital et votes en 2025')),source('fund',t('صندوق المجموعة','Fonds Groupe SEB')))]
  ];
  return '<div class="mg">'+paragraph(t('حسن يملك اليوم شركة النقل كاملة. تخيل أن ملكيتها مقسمة إلى 100 سهم متساو. من يشتري سهما يملك 1% من الشركة كلها، وتبقى الشاحنات والعقود باسم الشركة.','Hassan détient toute son entreprise de transport. Imaginons son capital divisé en 100 actions égales. Acheter une action donne 1 % de l’entreprise entière. Les camions et les contrats restent à son nom.'))+
    '<div class="mg-concepts">'+[
      [t('أسواق المال','Marchés de capitaux'),t('تجمع من يحتاج تمويلا بمن يرغب في الاستثمار. السهم يعطي ملكية، والسند يمثل دينا تسدده الجهة التي أصدرته وفق شروطه.','Ils réunissent ceux qui cherchent un financement et ceux qui souhaitent investir. Une action représente une part de propriété. Une obligation représente une dette à rembourser selon ses conditions.')],
      [t('البورصة والإدراج','Bourse et cotation'),t('البورصة سوق منظم. والإدراج يتيح للمستثمرين عرض أسهم الشركة للبيع وطلب شرائها. يتغير السعر بحسب العرض والطلب، ويتم البيع عند توافق الطرفين على السعر.','La Bourse est un marché organisé. La cotation permet aux investisseurs de proposer les actions à la vente ou à l’achat. Le prix varie selon les ordres et la vente se réalise quand leurs conditions se rejoignent.')]
    ].map(([a,b])=>'<article><h3>'+a+'</h3>'+paragraph(b)+'</article>').join('')+'</div>'+
    refs(source('market',t('دليل الأسهم من الهيئة المغربية لسوق الرساميل','Guide des actions de l’AMMC')),source('ipo',t('دليل الطرح','Guide de l’introduction en Bourse'))) +
    '<div class="mg-calc"><h3>'+t('إذا طرح حسن 30%، أين تذهب الفلوس؟','Si Hassan ouvre 30 % du capital, qui reçoit l’argent ?')+'</h3>'+
    paragraph(t('ابدأ بمثال شركة قيمتها 10 ملايين درهم بعد الطرح. عدّل النسب لترى ما يدخل الشركة، وما يصل لحسن، وما يبقى له من ملكية. الأرقام للتوضيح.','Partez d’une valeur de 10 millions de dirhams après l’opération. Changez les parts pour suivre l’argent et la propriété. Les chiffres sont illustratifs.'))+
    '<div class="mg-inputs">'+input('issue',t('أسهم جديدة لتمويل الشركة (%)','Actions nouvelles pour financer la société (%)'),0,100,1)+input('sale',t('أسهم يبيعها حسن من حصته (%)','Actions vendues par Hassan (%)'),0,100,1)+input('waqf',t('حصة يخصصها حسن للوقف (%)','Part affectée au waqf par Hassan (%)'),0,100,1)+'</div>'+
    detail(t('تعديل قيمة الشركة والأرباح الموزعة','Modifier la valeur et les dividendes'),'<div class="mg-inputs">'+input('value',t('قيمة الشركة بعد الطرح (مليون درهم)','Valeur après opération (millions de DH)'),0.01,1000000,'any')+input('dividends',t('التوزيعات السنوية لكل الملاك (مليون درهم)','Dividendes annuels totaux (millions de DH)'),0,1000000,'any')+'</div>')+
    '<p class="mg-error" role="alert"></p><div class="mg-results" aria-live="polite"></div></div>'+
    detail(t('من يقرر؟ وكيف تستمر الشركة بين الأجيال؟','Qui décide et comment préparer la relève ?'),
      paragraph(t('السيطرة ترتبط بحقوق التصويت. إذا بقي لحسن أكثر من نصف الأصوات، يرجح صوته في قرارات الأغلبية العادية. بعض القرارات تحتاج أغلبية خاصة. الملاك يختارون أعضاء المجلس وفق القواعد المعتمدة، والإدارة تتولى الأسعار والسائقين والرحلات.','Le contrôle dépend des droits de vote. Avec plus de la moitié des voix, Hassan pèse sur les décisions à la majorité ordinaire. Certaines décisions exigent une majorité renforcée. Les actionnaires désignent les administrateurs selon les règles applicables et la direction gère les prix, les conducteurs et les rotations.'))+
      paragraph(t('لو غاب حسن ووصل طلب لنقل 5 شحنات، من يعتمد السعر ويرسل الشاحنات؟ تفويض القرار وتوثيق العقود يضمنان أن الفريق يعرف ما يفعل. ونشر الحسابات يساعد العميل والمستثمر على تقييم الشركة بأرقامها. هذه خطوات يمكن البدء بها وهي مملوكة لحسن وحده.','Si Hassan est absent et qu’un client commande cinq chargements, qui valide le tarif et envoie les camions ? Des délégations et des contrats documentés guident l’équipe. Des comptes publiés permettent de juger la société sur ses chiffres. Ce travail peut commencer avant la cotation.'))+
      paragraph(t('عند انتقال الملكية للورثة، قد يختار أحدهم العمل في الشركة، ويفضل آخر الاحتفاظ بالأسهم، ويحتاج ثالث إلى بيع جزء من نصيبه. الأسهم تجعل انتقال الملكية ممكنا مع بقاء الأسطول مجتمعا. واتفاق الأسرة على التصويت واختيار المدير يساعدها على استمرار القرار بعد المؤسس. البيع في البورصة يعتمد على وجود مشترين بالسعر المناسب.','Lors de la succession, un héritier peut travailler dans la société, un autre conserver ses actions et un troisième chercher à vendre. La flotte reste réunie. Organiser le vote familial et la sélection du dirigeant prépare la relève. Pour vendre en Bourse, il faut un acheteur au prix proposé.'))) +
    detail(t('كيف يستمر الخير بعد المؤسس في المغرب؟','Comment pérenniser une action solidaire au Maroc ?'),
      paragraph(t('مثلا، يرغب حسن أن يمول تعليم أبناء السائقين المحتاجين. يدرس تخصيص جزء من ملكيته في حياته للوقف. تبقى الحصة مخصصة للغرض المحدد وتذهب إليه توزيعاتها. إذا احتفظت الشركة بأرباح السنة لشراء شاحنات، يكون دخل الوقف من توزيعات تلك السنة صفرا.','Hassan souhaite financer les études d’enfants de conducteurs en difficulté. Il peut étudier de son vivant l’affectation d’une part au waqf. Cette part reste dédiée à la finalité convenue. Si tous les bénéfices sont réinvestis en camions, le waqf ne perçoit aucun dividende cette année-là.'))+
      paragraph(t('تجيز المادتان 16 و23 من مدونة الأوقاف وقف المنقول والحقوق الأخرى والوقف المؤبد. وتنظم المواد 24 إلى 27 الإشهاد والحوز واستثناءاته، وتسند المادة 50 تدبير الوقف العام وتمثيله إلى إدارة الأوقاف. يراجع حسن مع عدل ومحام مغربي وثائق شركته لتحديد طريقة وقف حصته وتسجيلها، ومن يمثلها في التصويت ويتلقى التوزيعات. يمكن بحث هذه الخطوة قبل الإدراج مع مراعاة الشكل القانوني للشركة.','Les articles 16 et 23 du Code des habous admettent les biens meubles et autres droits ainsi que le waqf perpétuel. Les articles 24 à 27 encadrent la constatation de l’acte, la prise de possession et ses exceptions. L’article 50 confie la gestion et la représentation du waqf public à l’administration des habous. Un adoul et un avocat marocain peuvent vérifier la forme sociale, la constitution et l’inscription du droit, le vote et la perception des dividendes, y compris avant la cotation.'))+
      paragraph(t('الوقف يحدد المال المخصص للخير ووجه صرفه. أما الجمعية فيمكن أن تنفذ برنامج المنح وفق نظامها وأهليتها. ويمكن للشركة أن تتبرع سنويا أيضا، وفي هذه الحالة يرتبط استمرار الدعم بقراراتها وميزانيتها.','Le waqf affecte un actif à une finalité. Une association peut gérer les bourses d’études selon ses statuts et sa capacité juridique. Des dons annuels de l’entreprise constituent une autre possibilité, tributaire de ses décisions et de son budget.'))+
      refs(source('law',t('مدونة الأوقاف المغربية','Code des habous')),source('charity',t('النصوص المنظمة للجمعيات','Textes sur les associations'))))+
    '<h3>'+t('تجارب من السعودية والمغرب وفرنسا','Expériences saoudienne, marocaine et française')+'</h3>'+cards.map(([title,body,sources])=>detail(title,paragraph(body)+sources)).join('')+'</div>';
}

export function bindMarketGuide(lang) {
  const root = document.querySelector('.mg-calc');
  const results = root.querySelector('.mg-results');
  const error = root.querySelector('.mg-error');
  const inputs = [...root.querySelectorAll('input')];
  const t = (ar, fr) => lang === 'ar' ? ar : fr;
  const format = new Intl.NumberFormat(lang === 'ar' ? 'en-GB' : 'fr-FR', {maximumFractionDigits: 2});
  const amount = value => format.format(value * 1000000)+' '+t('درهم','DH');
  function update() {
    const values = Object.fromEntries(inputs.map(input => [input.name,input.valueAsNumber]));
    const {value, issue, sale, waqf, dividends} = values;
    const investors = issue + sale;
    const owner = 100 - investors - waqf;
    const invalid = inputs.find(input => !input.validity.valid);
    if (invalid || owner < 0) {
      error.textContent = invalid ? t('أدخل رقما ضمن حدود الحقل. نسب الملكية من 0 إلى 100 بأعداد صحيحة، وقيمة الشركة أكبر من صفر.','Saisissez une valeur dans les limites du champ. Les parts sont des entiers de 0 à 100 et la valeur doit être positive.') : t('مجموع الأسهم الجديدة والمباعة والموقوفة يتجاوز 100%. خفّض إحدى النسب.','Le total des actions nouvelles, vendues et affectées au waqf dépasse 100 %. Réduisez une part.');
      results.replaceChildren();
      return;
    }
    Object.assign(scenario,values);
    error.textContent = '';
    const parts = [
      [t('حسن','Hassan'),owner,'owner'],
      [t('المستثمرون','Investisseurs'),investors,'investors'],
      [t('الوقف','Waqf'),waqf,'waqf']
    ];
    const metric = (title,number,explain) => '<article><span>'+title+'</span><strong>'+amount(number)+'</strong><small>'+explain+'</small></article>';
    results.innerHTML = '<h4>'+t('من يدفع ومن يستلم؟','Qui paie et qui reçoit ?')+'</h4><p>'+t('يدفع المستثمرون ','Les investisseurs versent ')+amount(value*investors/100)+'</p><div class="mg-flow">'+
      metric(t('إلى حساب الشركة','À la société'),value*issue/100,t('مقابل الأسهم الجديدة · لتمويل النشاط','Actions nouvelles · financement de l’activité'))+
      metric(t('إلى حساب حسن','À Hassan'),value*sale/100,t('مقابل أسهمه المباعة · تخارج جزئي أو كلي بحسب حصته','Vente de ses actions · produit de cession'))+'</div>'+
      '<h4>'+t('الملكية بعد الطرح وتخصيص الوقف','Capital après l’opération et le waqf')+'</h4><div class="mg-bar" aria-hidden="true">'+parts.map(([,n,key])=>'<i class="mg-'+key+'" style="width:'+n+'%"></i>').join('')+'</div><div class="mg-legend">'+parts.map(([label,n,key])=>'<span><i class="mg-'+key+'"></i>'+label+' <b>'+n+'%</b></span>').join('')+'</div>'+
      '<p>'+ (owner>50 ? t('يملك حسن أغلبية الأصوات العادية في هذا المثال.','Dans cet exemple, Hassan détient la majorité des voix ordinaires.') : owner===50 ? t('لحسن نصف الأصوات. يحتاج صوتا إضافيا لتجاوز النصف.','Hassan détient la moitié des voix. Il faut une voix supplémentaire pour dépasser la moitié.') : t('حصة حسن أقل من النصف. تمرير قرار يتطلب أغلبية جميع الأصوات يحتاج دعم مساهمين آخرين.','La part de Hassan est inférieure à la moitié. Une décision exigeant la majorité de toutes les voix nécessite des soutiens.'))+'</p>'+
      '<p class="mg-income"><b>'+t('نصيب الوقف من التوزيعات السنوية','Dividendes annuels du waqf')+' · '+amount(dividends*waqf/100)+'</b><br>'+t('النسب من كامل الشركة بعد الطرح، والوقف من حصة حسن المتبقية. يفترض المثال سهما بصوت واحد وحقوقا متساوية، والمبالغ قبل الرسوم والضرائب.','Toutes les parts sont calculées après opération. Le waqf est prélevé sur la part restante de Hassan. Hypothèse : droits égaux et une voix par action. Montants avant frais et impôts.')+'</p>';
  }
  root.addEventListener('input',update);
  update();
}
