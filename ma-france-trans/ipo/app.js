import {evaluateDeal,REFERENCE,DEALS} from './model.mjs';

let language=new URL(location.href).searchParams.get('lang')==='fr'?'fr':'ar';
let study,data;
let charts=[];
let activeYear=2029;
let scenario='organic';
let plan=12;
let calc={...REFERENCE};
let observer;
const $=id=>document.getElementById(id);
const tr=value=>typeof value==='object'&&value!==null?value[language]:value;
const locale=()=>language==='ar'?'en-US':'fr-FR';
const fmt=(v,d=2)=>Number(v).toLocaleString(locale(),{maximumFractionDigits:d,minimumFractionDigits:0});
const pair=(ar,fr)=>({ar,fr});
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text={
 study:pair('دراسة الإدراج والنمو','Étude de croissance et d’IPO'),
 back:pair('لوحة الشركة','Pilotage du groupe'),
 contents:pair('أقسام الدراسة','Parcourir l’étude'),
 sources:pair('المصادر والمرئيات','Sources et visuels'),
 group:pair('خطة المجموعة','Trajectoire du groupe'),
 hero1:pair('النمو أولًا.','Construire la croissance.'),
 hero2:pair('ثم الإدراج.','Préparer l’IPO.'),
 lead:pair('مسار من ربحية الرحلة إلى مجموعة قابلة للإدراج، مع تمويل النمو وتخارج المساهم المؤسس واحتفاظه بالسيطرة.','De la marge par rotation à un groupe prêt pour la Bourse : financer l’expansion, organiser la cession et préserver le contrôle.'),
 openCalc:pair('اختبر التقييم والسيطرة','Tester valeur et contrôle'),
 base:pair('الصفقة المرجعية · تقدير','Cas de référence · Estimation'),
 million:pair('مليون درهم','M MAD'),
 retained:pair('للمساهم المؤسس بعد الطرح','conservés après l’offre'),
 modelTitle:pair('نموذج المجموعة · تقدير','Modèle du groupe · Estimation'),
 modelText:pair('الملكية الأولية المعتمدة 100%. الأرقام التشغيلية والتقييمية افتراضات تخطيط، والمقارنات التاريخية مرتبطة بوثائقها. جميع المبالغ في النموذج بملايين الدراهم، والأسهم عادية متساوية التصويت.','Détention initiale approuvée : 100 %. Les valeurs du modèle sont des hypothèses de planification ; les comparables historiques renvoient à leurs documents. Montants du modèle en M MAD, actions ordinaires à droits de vote égaux.'),
 footer:pair('دراسة الإدراج والنمو · العربية / الفرنسية','Étude de croissance et d’IPO · Arabe / Français'),
 est:pair('تقدير المجموعة','Estimation du groupe'),
 source:pair('المصدر','Source'),
 table:pair('عرض بيانات الرسم','Afficher les données'),
 forecast:pair('أرقام تخطيطية؛ ليست نتائج محققة.','Prévisions du modèle ; pas des résultats réalisés.'),
 mMAD:pair('مليون درهم','M MAD'),
 units:pair('مكافئ شاحنة','Équivalents camions'),
 profit:pair('صافي ربح المجموعة','Résultat net part du groupe'),
 direct:pair('التشغيل المباشر','Parc direct moyen'),
 partner:pair('طاقة الشركاء','Capacité partenaires'),
 revenue:pair('رقم المعاملات','Chiffre d’affaires'),
 post:pair('القيمة بعد الزيادة','Capitalisation post-opération'),
 primary:pair('زيادة رأس المال','Émission primaire'),
 secondary:pair('تخارج المساهم المؤسس','Cession de l’actionnaire fondateur'),
 holding:pair('الملكية قبل الطرح','Détention avant l’offre'),
 debt:pair('صافي الدين قبل الطرح','Dette nette avant l’offre'),
 pe:pair('مضاعف الربح P/E','Multiple P/E'),
 evMultiple:pair('مضاعف EV/EBITDA','Multiple EV/EBITDA'),
 pre:pair('القيمة قبل الزيادة','Valeur pré-opération'),
 targetProfit:pair('صافي الربح المطلوب','Résultat net requis'),
 targetEbitda:pair('EBITDA المطلوب','EBITDA requis'),
 float:pair('حصة الجمهور','Part du public'),
 control:pair('أغلبية فردية محفوظة','Majorité individuelle préservée'),
 noControl:pair('دون أغلبية فردية','Pas de majorité individuelle'),
 half:pair('50% بالضبط؛ دون أغلبية مطلقة','50 % exactement ; pas de majorité absolue'),
 invalid:pair('راجع المدخلات. يجب أن تتجاوز القيمة الزيادة، وألا يتجاوز التخارج قيمة حصة المساهم المؤسس قبل البيع.','Vérifier les montants : la valeur doit dépasser l’émission et la cession ne peut excéder la détention disponible.'),
 reset:pair('الصفقة المرجعية','Cas de référence'),
 founder:pair('المساهم المؤسس','Actionnaire fondateur'),
 other:pair('المساهمون الآخرون','Autres actionnaires'),
 public:pair('الجمهور','Public'),
 last:pair('مباشر آخر السنة','Parc direct fin d’année'),
 year:pair('السنة','Année'),
 total:pair('مجموع المكافئات','Équivalents totaux'),
 sourceYear:pair('نتائج سنة التسعير المقدرة','Exercice de l’offre estimé'),
 scroll:pair('مرر الجدول أفقيًا لعرض جميع الأعمدة','Faire défiler pour voir toutes les colonnes'),
 findSource:pair('ابحث عن جهة أو وثيقة','Rechercher une institution ou un document')
};
const label=key=>tr(text[key]);
const paths={
 chart:'M4 20V4m0 16h17M8 16v-5m5 5V7m5 9v-8',
 building:'M3 21h18M5 21V8l7-5 7 5v13M9 12v5m6-5v5',
 scale:'M12 3v17M5 7h14M5 7l-3 7h6L5 7m14 0-3 7h6l-3-7M8 21h8',
 truck:'M3 6h11v12H3zM14 10h4l3 4v4h-7M6 18a2 2 0 1 0 0 .1M18 18a2 2 0 1 0 0 .1',
 layers:'m12 3 10 5-10 5L2 8l10-5m-10 9 10 5 10-5M2 16l10 5 10-5',
 users:'M9 11a4 4 0 1 0-.1 0M2 21v-2a7 7 0 0 1 14 0v2M17 4a4 4 0 0 1 0 8m2 3a5 5 0 0 1 3 5',
 law:'m5 4 4-2 8 8-4 4L5 4m5 9-4 4m-3 5h12M16 14l5 5',
 exchange:'M3 7h17l-4-4m5 14H4l4 4M20 7l-4 4M4 17l4-4',
 shield:'m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6l8-3m-4 9 3 3 5-6',
 calendar:'M4 6h16v15H4zM8 3v6m8-6v6M4 11h16m-12 4h2m4 0h2',
 trend:'m3 17 6-6 4 4 8-10m-6 0h6v6',
 link:'M10 7 13 4a5 5 0 0 1 7 7l-3 3m-7 3-3 3a5 5 0 0 1-7-7l3-3m5 5 6-6'
};
function icon(name) {return '<svg class="icon" aria-hidden="true" viewBox="0 0 24 24"><path d="'+paths[name]+'"/></svg>';}
function href(key,page) {
 const s=study.sources[key];
 return s ? s.url+(page&& !s.url.includes('#')?'#page='+page:'') : '#model';
}
function sourceLinks(keys=[],page) {
 return '<div class="references">'+[...new Set(keys)].map(key=>'<a href="'+esc(href(key,page))+'" '+(key==='model'?'':'target="_blank" rel="noopener noreferrer"')+'>'+esc(study.sources[key]?.title||label('est'))+'</a>').join('')+'</div>';
}
function annotated(value,source='model',page) {
 return esc(value).replace(/\d[\d.,\u00a0\u202f]*(?:[%×]|\s?M MAD)?/g,n=>'<a class="num" href="'+esc(href(source,page))+'" '+(source==='model'?'':'target="_blank" rel="noopener noreferrer"')+'>'+n+'</a>');
}
const est=()=>'<span class="estimate">'+label('est')+'</span>';
function renderTable(headers,rows,isEstimate=false) {
 const head=headers.map(h=>'<th scope="col">'+esc(tr(h))+'</th>').join('');
 const body=rows.map(r=>'<tr'+(r.reference?' class="reference-row"':'')+'>'+r[language].map((c,i)=>'<td>'+(i===0&&r.logo?'<img class="issuer-logo" src="assets/'+esc(r.logo)+'" alt="" loading="lazy">':'')+(r.cellSources&&r.cellSources[i]?annotated(c,r.cellSources[i],r.page):annotated(c,r.sources[0],r.page))+(i===r[language].length-1?sourceLinks(r.sources,r.page):'')+'</td>').join('')+'</tr>').join('');
 return (isEstimate?est():'')+'<div class="table-scroll" role="region" tabindex="0" aria-label="'+label('scroll')+'"><table><thead><tr>'+head+'</tr></thead><tbody>'+body+'</tbody></table></div>';
}
function bilingualRows(rows) {return rows.map(r=>({ar:r,fr:r,sources:['model']}));}
function chartBox(id,title,subtitle='',tall=false) {
 return '<div class="chart-card"><h3>'+esc(title)+'</h3>'+(subtitle?'<p class="chart-note">'+esc(subtitle)+'</p>':'')+'<div class="chart-frame'+(tall?' tall':'')+'"><canvas id="'+id+'" role="img" aria-label="'+esc(title)+'"></canvas></div></div>';
}
function tabs(id,options,selected) {
 return '<div class="segmented" id="'+id+'">'+options.map(([value,title])=>'<button type="button" data-value="'+value+'" aria-pressed="'+(String(value)===String(selected))+'">'+esc(title)+'</button>').join('')+'</div>';
}
function kpis() {
 const values=[
 [label('post'),'200',label('mMAD')],[label('secondary'),'45',label('mMAD')],
 [label('primary'),'15',label('mMAD')],[label('retained'),'70%',''],
 [label('targetProfit'),'16–17',label('mMAD')],[label('targetEbitda'),'≈ 31',label('mMAD')],
 [tr(pair('حجم الطرح المختلط','Taille de l’offre mixte')),'60',label('mMAD')],
 [tr(pair('نافذة النمو العضوي','Fenêtre organique')),language==='ar'?'2030':'2030',tr(pair('النصف الثاني','Second semestre'))]
 ];
 return '<div class="kpi-grid">'+values.map(([title,value,unit])=>'<article class="kpi"><span class="kpi-label">'+esc(title)+'</span><a href="#model"><strong>'+value+'</strong></a><small>'+esc(unit)+'</small>'+sourceLinks(['model'])+'</article>').join('')+'</div>';
}
function calculator() {
 return est()+'<div class="calc-grid"><div><form id="calculator" class="calc-inputs">'+Object.keys(REFERENCE).map(key=>'<label class="input-group"><span>'+esc(label(key==='value'?'post':key))+'</span><input id="calc-'+key+'" name="'+key+'" type="number" step="any" '+(key==='holding'?'min="0" max="100"':'')+' value="'+calc[key]+'" required><span class="unit">'+(key==='holding'?'%':['pe','evMultiple'].includes(key)?'×':label('mMAD'))+'</span></label>').join('')+'</form><button type="button" id="reset-calc" style="margin-top:14px">'+label('reset')+'</button></div><div><div id="calc-error" class="calc-error" role="alert" hidden>'+label('invalid')+'</div><div class="calc-results" id="calc-results" aria-live="polite"><div class="calc-main"><div class="calc-donut"><canvas id="ownership" role="img" aria-label="'+label('retained')+'"></canvas></div><div><span class="kpi-label">'+label('retained')+'</span><a class="num" href="#model"><strong id="founder-share" class="calc-share"></strong></a><span id="control-status" class="control-status"></span></div></div><dl class="result-list" id="result-list"></dl></div></div></div><div class="formula">Participation (%) = [h × (V − P) − S] ÷ V × 100<br>h = détention initiale / 100<br>RNPG = (V − P) ÷ P/E<br>EBITDA = (V − P + dette nette) ÷ EV/EBITDA</div>'+sourceLinks(['model']);
}
function valuationTable() {
 const headers=[label('post'),label('secondary'),label('primary'),label('retained'),label('targetProfit'),label('targetEbitda')].map(x=>pair(x,x));
 const rows=DEALS.map(([value,secondary,primary])=>{
  const r=evaluateDeal({...REFERENCE,value,secondary,primary});
  const cells=[value,secondary,primary,fmt(r.founder)+'%',fmt(r.profit),fmt(r.ebitda)];
  return {ar:cells,fr:cells,sources:['model'],reference:value===200&&secondary===45&&primary===15};
 });
 return renderTable(headers,rows,true);
}
function multipleBlocks() {
 const h=[pair('الشركة / السنة','Émetteur / année'),pair('سعر الطرح MAD','Prix MAD'),pair('P/E','P/E'),pair('EV/EBE','EV/EBE'),pair('ربح يبرر 185 · تقدير','RNPG pour 185 · estimation')];
 const r=data.multiples.map(([name,year,price,pe,ev,src,page])=>{
  const c=[name+' · '+year,price,pe+'×',ev?ev+'×':'—',fmt(185/pe)+' M MAD'];
  return {ar:c,fr:c,sources:[src,...(src==='jet'?['jet-price']:[]),'model'],page,cellSources:[src,src,src,src,'model'],logo:src+'-logo.'+(['vicenne'].includes(src)?'svg':'png')};
 });
 return chartBox('multiples-chart',tr(pair('كيف سُعّرت الإدراجات المغربية؟','Quels multiples à l’introduction ?')),label('sourceYear'),true)+renderTable(h,r);
}
function growthBlocks() {
 const opts=data.growth.map(x=>[x[0],String(x[0])]);
 const hdr=['year','direct','partner','total','last','revenue'].map(label).concat(['EBITDA',label('profit')]).map(s=>pair(s,s));
 return '<figure class="cold-photo"><img src="assets/cold.webp" alt="Équipement frigorifique · IAA Transportation 2026" width="500" height="667" loading="lazy"><figcaption>'+tr(pair('معدات نقل مبرد معروضة في IAA Transportation 2026، هانوفر. صورة توضيحية وليست من أسطول المجموعة.','Équipement frigorifique exposé à IAA Transportation 2026, Hanovre. Illustration ; ne représente pas le parc du groupe.'))+'<br><a href="https://commons.wikimedia.org/wiki/File:IAA_Transportation_2026,_Hanover_(20260914-P1097466).jpg" target="_blank" rel="noopener">Matti Blume · CC BY-SA 4.0</a></figcaption></figure>'+est()+tabs('growth-years',opts,activeYear)+'<div id="active-year" class="active-year" aria-live="polite"></div>'+
 chartBox('capacity',tr(pair('الطاقة التشغيلية سنة بسنة','Capacité année par année')),label('units'))+
 chartBox('finances',tr(pair('الربحية خلف النمو','Rentabilité derrière la croissance')),label('mMAD'))+
 '<p class="chart-note">'+label('forecast')+'</p>'+renderTable(hdr,bilingualRows(data.growth),true);
}
function timelineBlocks() {
 return est()+tabs('timeline-tabs',[[12,tr(pair('خطة 12 شهرًا','Parcours 12 mois'))],[18,tr(pair('خطة 18 شهرًا','Parcours 18 mois'))]],plan)+'<div class="timeline" id="timeline-items"></div>'+sourceLinks(['model','reglement']);
}
const scenarios={
 readiness:pair('الربع الأول 2028 · الجاهزية','T1 2028 · Préparation'),
 acquisition:pair('أواخر 2029 · بالاستحواذ','Fin 2029 · Acquisition'),
 organic:pair('النصف الثاني 2030 · المرجعي','S2 2030 · Référence')
};
const scenarioText={
 readiness:pair('اكتمال الملف لا يثبت تقييم 200 مليون درهم. خطة 2027 تفترض ربح 1.22 مليونًا، أي نحو 14.8 مليون درهم قبل الزيادة عند 12.1×. القرار هنا تجهيز الهيكل والتقارير وإغلاق تمويل نمو ملائم.','Un dossier prêt ne démontre pas une valeur de 200 M MAD. Le résultat 2027 estimé de 1,22 M MAD soutient environ 14,8 M MAD pré-opération à 12,1×. Priorité à la structure, au reporting et au financement de croissance.'),
 acquisition:pair('تقديم الموعد مشروط باستحواذ على نشاط مربح قائم، وتدقيق النتائج وتوحيد الحسابات وتمويل الاستحواذ. يعاد احتساب صافي الدين والمضاعفات وشريحة البيع. هذه نافذة استثنائية تقديرية.','Une anticipation suppose une acquisition rentable existante, audit et consolidation de ses résultats, et financement documenté. Recalculer dette nette, multiples et tranche secondaire. Fenêtre exceptionnelle estimée.'),
 organic:pair('يستهدف النموذج ربح 15.30 مليونًا في 2029 و17 مليونًا في 2030. تفحص الإدارة حسابات 2029 والنتائج المتاحة من 2030 وطلب المستثمرين. إذا اشترط السعر إقفال 2030 كاملًا، ينتقل الطرح إلى 2031.','Le plan vise 15,30 M MAD en 2029 puis 17 M MAD en 2030. Examiner comptes 2029, résultats disponibles 2030 et demande. Si le prix exige les comptes annuels 2030 certifiés, reporter à 2031.')
};
function scenarioBlocks() {
 return '<h3>'+tr(pair('اختبار نافذة الإدراج','Tester la fenêtre d’IPO'))+'</h3>'+
 tabs('scenario-tabs',Object.entries(scenarios).map(([k,v])=>[k,tr(v)]),scenario)+
 '<div class="scenario-panel" id="scenario-panel" aria-live="polite"></div>'+sourceLinks(['model']);
}
function institutionBlocks() {
 const list=[['bourse','bourse-logo.png','Bourse de Casablanca'],['ammc','ammc.png','AMMC'],['maroclearsite','maroclear.svg','Maroclear'],['growth','euronext.svg','Euronext']];
 return '<div class="institutions">'+list.map(([id,file,alt])=>'<a class="institution" href="'+esc(href(id))+'" target="_blank" rel="noopener noreferrer"><img src="assets/'+file+'" alt="'+esc(alt)+'" loading="lazy" width="170" height="50"></a>').join('')+'</div>';
}
function adviserBlocks() {
 return '<div class="advisers-grid">'+data.advisers.map(([ico,id,ar,fr,detailAr,detailFr])=>'<article class="adviser">'+icon(ico)+'<h3>'+esc(language==='ar'?ar:fr)+'</h3><p>'+annotated(language==='ar'?detailAr:detailFr,id)+'</p><a href="'+esc(href(id))+'" target="_blank" rel="noopener noreferrer">'+tr(pair('القائمة أو المرجع الرسمي','Annuaire ou référence officielle'))+'</a></article>').join('')+'</div>';
}
function timarEvents() {
 return '<div class="timar-events">'+data.timarEvents.map(([date,src,ar,fr])=>'<article class="timar-event"><h3>'+annotated(date,src)+'</h3><p>'+annotated(language==='ar'?ar:fr,src)+'</p>'+sourceLinks([src,...(date==='03–06/2024'?['timar-results','timar-delisting']:[])])+'</article>').join('')+'</div>';
}
function timarCharts() {
 const scopes=[['local',tr(pair('الشركة المغربية · 2007–2016','Société marocaine · 2007–2016')),data.timarLocal,['timar2009','timar2010','timar2015','timar2016']],
 ['group',tr(pair('المجموعة الموحدة · 2017–2023','Groupe consolidé · 2017–2023')),data.timarGroup,['timar2018','timar2019','timar2021','timar2023']]];
 let html=chartBox('timar-price',tr(pair('TIMAR · السعر والمعاملات','TIMAR · cours et opérations')),tr(pair('درهم للسهم · علامات منفصلة للطرح والعروض والكتل','MAD par action · points distincts pour offres et blocs')))+sourceLinks(['timar-opr','stats2022','stats2023']);
 for(const [id,title,series,refs] of scopes) {
  html+=chartBox('timar-'+id,title,label('mMAD'))+renderTable([pair(label('year'),label('year')),pair(label('revenue'),label('revenue')),pair(label('profit'),label('profit'))],series.map(c=>({ar:c,fr:c,sources:refs})));
 }
 const liq=[
 {ar:['السوق المركزي 2022',4758,'794,908.60','117 جلسة'],fr:['Marché central 2022',4758,'794 908,60','117 séances'],sources:['stats2022'],page:22},
 {ar:['السوق المركزي 2023',109255,'61,542,445.45','89 جلسة'],fr:['Marché central 2023',109255,'61 542 445,45','89 séances'],sources:['stats2023'],page:22},
 {ar:['الكتل 2023',191273,'86,072,850.00','5 صفقات'],fr:['Blocs 2023',191273,'86 072 850,00','5 transactions'],sources:['stats2023'],page:22}];
 html+=chartBox('liquidity',tr(pair('السيولة المركزية وسوق الكتل','Liquidité du marché central et des blocs')),label('mMAD'))+renderTable([pair('السوق','Marché'),pair('الأسهم','Actions'),pair('الدرهم','MAD'),pair('التداول','Échanges')],liq);
 return html;
}
function companyTable(items) {
 return renderTable([pair('الشركة والسوق','Émetteur / marché'),pair('السابقة والدلالة','Précédent et enseignement')],items.map(([name,src,year,ar,fr])=>({ar:[name+' · '+year,ar],fr:[name+' · '+year,fr],sources:[src]})));
}
function funds() {
 return '<h3>'+tr(pair('وجهة أموال الطرح','Affectation de l’offre'))+'</h3>'+est()+
 '<div class="funds-bar" role="img" aria-label="'+tr(pair('45 مليونًا للمساهم و15 مليونًا للقابضة','45 M MAD au vendeur et 15 M MAD à la holding'))+'"><div style="width:75%"><a class="num" href="#model" style="color:white">45 M</a></div><div style="width:25%"><a class="num" href="#model" style="color:white">15 M</a></div></div>'+
 '<div class="fund-legend"><span><i style="background:#12263e"></i>'+label('secondary')+'</span><span><i style="background:#d42635"></i>'+label('primary')+'</span></div>'+
 chartBox('funds',tr(pair('توزيع زيادة رأس المال','Emploi des fonds nouveaux')),label('mMAD'))+sourceLinks(['model']);
}
function worldcup() {
 return '<figure class="photo-card"><img src="assets/worldcup.webp" alt="'+tr(pair('ملعب في المغرب ضمن سياق الاستضافة المشتركة','Stade au Maroc dans le contexte de la coorganisation'))+'" width="1000" height="600" loading="lazy"><figcaption>'+tr(pair('أفق 2030 · صورة توضيحية للبنية الرياضية في المغرب. الإيراد المرتبط بالبطولة في النموذج الأساسي صفر.','Horizon 2030 · Infrastructure sportive au Maroc. Aucune recette liée au tournoi dans le scénario central.'))+'<br><span id="worldcup-credit"></span>'+sourceLinks(['fifa','model'])+'</figcaption></figure>';
}
function sources() {
 return '<div id="source-library"><h3>'+label('sources')+'</h3><input class="sources-filter" id="source-filter" type="search" aria-label="'+label('findSource')+'" placeholder="'+label('findSource')+'"><div class="source-library" id="source-items">'+Object.entries(study.sources).filter(([k])=>k!=='model').map(([key,s])=>'<div class="source-item" id="source-'+key+'" data-search="'+esc(s.title.toLowerCase())+'">'+icon('link')+'<a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.title)+'<span>'+esc(new URL(s.url).hostname)+'</span></a></div>').join('')+'</div><h3>'+tr(pair('مصادر الصور والشعارات','Crédits photos et logos'))+'</h3><div id="asset-credits"></div></div>';
}
const specials={kpis,calculator,valuationTable,multiples:multipleBlocks,growthCharts:growthBlocks,timeline:timelineBlocks,scenarios:scenarioBlocks,institutions:institutionBlocks,advisers:adviserBlocks,timarEvents,timarCharts,comparables:()=>companyTable(data.comparables),global:()=>companyTable(data.global),useOfFunds:funds,worldcup,sources};
function blockHtml(b) {
 if(b.type==='p')return '<div class="block-p"><p>'+(b.estimate?est():'')+annotated(tr(b.text),b.sources[0])+'</p>'+sourceLinks(b.sources)+'</div>';
 if(b.type==='h3')return '<h3>'+esc(tr(b.text))+'</h3>';
 if(b.type==='table')return renderTable(b.headers,b.rows,b.estimate);
 return specials[b.type]?.()||'';
}
function baseChart(id,type,labels,datasets,options={}) {
 const el=$(id);
 if(!el||!window.Chart)return null;
 const chart=new window.Chart(el,{type,data:{labels,datasets},options:{responsive:true,maintainAspectRatio:false,animation:false,locale:locale(),interaction:{mode:'index',intersect:false},plugins:{legend:{position:'bottom',labels:{font:{size:12},usePointStyle:true,pointStyle:'rectRounded',padding:17,boxWidth:9}},tooltip:{rtl:language==='ar',titleFont:{family:'Arial'},bodyFont:{family:'Arial'}}},...options}});
 charts.push(chart);
 return chart;
}
function dataset(name,values,color,options={}) {return {label:name,data:values,borderColor:color,backgroundColor:color,borderWidth:2,pointRadius:3,tension:0,...options};}
function initCharts() {
 if(!window.Chart)return;
 window.Chart.defaults.color='#536782';
 window.Chart.defaults.font.family=language==='ar'?'Thmanyah Sans, Arial':'Arial';
 window.Chart.defaults.font.size=12;
 const ys=data.growth.map(r=>String(r[0]));
 const cap=baseChart('capacity','bar',ys,[dataset(label('direct'),data.growth.map(r=>r[1]),'#173d90',{borderRadius:4}),dataset(label('partner'),data.growth.map(r=>r[2]),'#9ab5e3',{borderRadius:4})],{scales:{x:{stacked:true,grid:{display:false}},y:{stacked:true,beginAtZero:true}},onClick:(_,els)=>{if(els.length){activeYear=data.growth[els[0].index][0];updateYear();}}});
 baseChart('finances','line',ys,[dataset(label('revenue'),data.growth.map(r=>r[5]),'#173d90'),dataset('EBITDA',data.growth.map(r=>r[6]),'#d42635'),dataset(label('profit'),data.growth.map(r=>r[7]),'#0c806a')],{scales:{x:{grid:{display:false}},y:{beginAtZero:true}}});
 baseChart('multiples-chart','bar',data.multiples.map(r=>r[0]+' '+r[1]),[dataset('P/E',data.multiples.map(r=>r[3]),'#173d90',{borderRadius:4})],{indexAxis:'y',plugins:{legend:{display:false}},scales:{x:{beginAtZero:true},y:{grid:{display:false}}}});
 const chartPrice=baseChart('timar-price','scatter',[],[
 dataset(tr(pair('نقاط سعر السوق','Points de cours')),[{x:2007,y:350},{x:2020,y:129},{x:2021,y:137.9},{x:2022,y:180},{x:2023.99,y:600}],'#173d90',{showLine:false,pointRadius:5}),
 dataset(tr(pair('كتلة / عرض · منفصل','Bloc / offre · distinct')),[{x:2023.2,y:450},{x:2023.5,y:385},{x:2023.9,y:600},{x:2024.2,y:660}],'#d42635',{showLine:false,pointStyle:'triangle',pointRadius:7})
 ],{scales:{x:{type:'linear',min:2007,max:2025,ticks:{callback:v=>String(v),stepSize:3},grid:{display:false}},y:{beginAtZero:true}},plugins:{tooltip:{callbacks:{title:items=>fmt(items[0].parsed.x),label:ctx=>ctx.dataset.label+' · '+fmt(ctx.parsed.y)+' MAD'}},legend:{position:'bottom',labels:{usePointStyle:true,font:{size:11}}}}});
 for(const [id,values] of [['local',data.timarLocal],['group',data.timarGroup]])baseChart('timar-'+id,'line',values.map(r=>String(r[0])),[
 dataset(label('revenue'),values.map(r=>r[1]),'#173d90',{yAxisID:'y'}),
 dataset(label('profit'),values.map(r=>r[2]),'#d42635',{yAxisID:'y1'})
 ],{scales:{x:{grid:{display:false}},y:{type:'linear',position:'left',title:{display:true,text:label('revenue')}},y1:{type:'linear',position:'right',grid:{drawOnChartArea:false},title:{display:true,text:label('profit')}}}});
 baseChart('liquidity','bar',['2022','2023'],[
 dataset(tr(pair('السوق المركزي','Marché central')),[.7949086,61.54244545],'#173d90',{borderRadius:4}),
 dataset(tr(pair('سوق الكتل','Marché des blocs')),[null,86.07285],'#d42635',{borderRadius:4})
 ],{scales:{x:{grid:{display:false}},y:{beginAtZero:true}}});
 baseChart('funds','doughnut',[tr(pair('ست وحدات مباشرة','Six unités directes')),tr(pair('رأس المال العامل','Besoin en fonds de roulement')),tr(pair('المصاريف','Frais'))],[{data:[11.7,2.55,.75],backgroundColor:['#173d90','#81a8df','#d42635'],borderColor:'#fff',borderWidth:3}],{cutout:'65%',plugins:{legend:{position:'bottom',labels:{usePointStyle:true,font:{size:12},padding:15}},tooltip:{callbacks:{label:ctx=>ctx.label+' · '+fmt(ctx.raw)+' M MAD'}}}});
 updateCalculator();
}
let ownership;
function updateCalculator() {
 const result=evaluateDeal(calc);
 $('calc-error').hidden=!!result;
 $('calc-results').hidden=!result;
 if(!result)return;
 $('founder-share').textContent=fmt(result.founder)+'%';
 const status=$('control-status');
 status.textContent=label(result.founder>50?'control':Math.abs(result.founder-50)<1e-8?'half':'noControl');
 status.classList.toggle('lost',result.founder<=50);
 $('result-list').innerHTML=[['pre',result.pre],['targetProfit',result.profit],['targetEbitda',result.ebitda],['float',result.public]].map(([key,value])=>'<div><dt>'+label(key)+'</dt><dd><a href="#model" class="num">'+fmt(value)+(key==='float'?'%':'')+'</a></dd></div>').join('');
 if(ownership){ownership.data.datasets[0].data=[result.founder,result.other,result.public];ownership.data.labels=[label('founder'),label('other'),label('public')];ownership.update();}
 else if(window.Chart)ownership=baseChart('ownership','doughnut',[label('founder'),label('other'),label('public')],[{data:[result.founder,result.other,result.public],backgroundColor:['#173d90','#b7c8e3','#d42635'],borderColor:'#f2f6fc',borderWidth:3}],{cutout:'72%',plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>ctx.label+' · '+fmt(ctx.raw)+'%'}}}});
}
function updateYear() {
 const r=data.growth.find(r=>r[0]===activeYear);
 if(!r)return;
 $('active-year').innerHTML=annotated(activeYear+' · '+label('total')+': '+r[3]+' · '+label('revenue')+': '+fmt(r[5])+' M MAD · EBITDA: '+fmt(r[6])+' · '+label('profit')+': '+fmt(r[7]),'model');
 $('growth-years').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.value)===activeYear)));
}
function updateTimeline() {
 $('timeline-items').innerHTML=data.timeline.filter(r=>plan===18||r[2]).map(([year,month,a,b])=>{
 const date=new Intl.DateTimeFormat(language==='ar'?'ar-MA':'fr-FR',{year:'numeric',month:'long',numberingSystem:'latn',timeZone:'UTC'}).format(new Date(Date.UTC(year,month-1,1)));
 return '<article class="timeline-item"><time datetime="'+year+'-'+String(month).padStart(2,'0')+'">'+annotated(date,'model')+'</time><p>'+esc(tr(plan===12?a:b))+'</p></article>';
 }).join('');
 $('timeline-tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(Number(b.dataset.value)===plan)));
}
function updateScenario() {
 $('scenario-panel').innerHTML=est()+'<h3>'+esc(tr(scenarios[scenario]))+'</h3><p>'+annotated(tr(scenarioText[scenario]),'model')+'</p>';
 $('scenario-tabs').querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===scenario)));
}
async function renderCredits() {
 if(!study.assets)return;
 const render=a=>'<a href="'+esc(a.page)+'" target="_blank" rel="noopener noreferrer">'+esc(a.credit)+'</a>'+(a.license?' · '+'<a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">'+esc(a.license)+'</a>':'');
 $('hero-credit').innerHTML=render(study.assets.tanger);
 $('worldcup-credit').innerHTML=render(study.assets.worldcup);
 $('asset-credits').innerHTML=Object.entries(study.assets).map(([key,a])=>'<div class="source-item"><span><b>'+esc(a.name)+'</b><br>'+render(a)+'</span></div>').join('');
}
function bind() {
 $('calculator').addEventListener('submit',e=>e.preventDefault());
 $('calculator').addEventListener('input',e=>{
  if(!Object.hasOwn(calc,e.target.name))return;
  calc[e.target.name]=e.target.value===''?NaN:Number(e.target.value);updateCalculator();
 });
 $('reset-calc').addEventListener('click',()=>{calc={...REFERENCE};for(const [key,value] of Object.entries(calc))$('calc-'+key).value=value;updateCalculator();});
 for(const [id,fn] of [['growth-years',v=>{activeYear=Number(v);updateYear();}],['timeline-tabs',v=>{plan=Number(v);updateTimeline();}],['scenario-tabs',v=>{scenario=v;updateScenario();}]])$(id).addEventListener('click',e=>{const b=e.target.closest('button[data-value]');if(b)fn(b.dataset.value);});
 $('source-filter').addEventListener('input',e=>{const query=e.target.value.trim().toLowerCase();$('source-items').querySelectorAll('[data-search]').forEach(el=>el.hidden=!el.dataset.search.includes(query));});
 observer?.disconnect();
 observer=new IntersectionObserver(entries=>{const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>a.boundingClientRect.top-b.boundingClientRect.top);if(visible.length){const id=visible[0].target.id;document.querySelectorAll('#contents a').forEach(a=>{const active=a.getAttribute('href')==='#'+id;a.classList.toggle('active',active);if(active)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});}},{rootMargin:'-100px 0px -65% 0px',threshold:0});
 document.querySelectorAll('.study-section').forEach(s=>observer.observe(s));
}
function render() {
 charts.forEach(c=>c.destroy());charts=[];ownership=null;
 document.documentElement.lang=language;document.documentElement.dir=language==='ar'?'rtl':'ltr';
 document.title='MA France Trans | '+label('study');
 document.querySelectorAll('[data-ui]').forEach(el=>el.textContent=label(el.dataset.ui));
 $('language').textContent=language==='ar'?'Français':'العربية';
 $('language').lang=language==='ar'?'fr':'ar';
 $('language').setAttribute('aria-label',language==='ar'?'Passer en français':'التبديل إلى العربية');
 $('contents').setAttribute('aria-label',label('contents'));
 $('contents').innerHTML=study.sections.map(s=>'<a href="#'+s.id+'">'+esc(tr(s.title))+'</a>').join('');
 const ico=['chart','scale','chart','truck','layers','users','building','calendar','users','trend','exchange','shield'];
 $('sections').innerHTML=study.sections.map((s,i)=>'<section class="study-section" id="'+s.id+'" aria-labelledby="title-'+s.id+'"><div class="section-title"><span class="icon-wrap">'+icon(ico[i])+'</span><h2 id="title-'+s.id+'">'+esc(tr(s.title))+'</h2></div>'+s.blocks.map(blockHtml).join('')+'</section>').join('');
 $('loading').hidden=true;
 initCharts();updateYear();updateTimeline();updateScenario();renderCredits();bind();
 const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);
}
$('language').addEventListener('click',()=>{language=language==='ar'?'fr':'ar';render();});
$('to-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;$('progress').style.width=(max>0?scrollY/max*100:0)+'%';$('to-top').hidden=scrollY<800;},{passive:true});
try {
 const responses=await Promise.all([fetch('content.json'),fetch('datasets.json')]);
 if(responses.some(r=>!r.ok))throw Error('content');
 [study,data]=await Promise.all(responses.map(r=>r.json()));
 render();
} catch {
 $('loading').textContent=language==='ar'?'تعذر تحميل الدراسة. حدّث الصفحة لإعادة المحاولة.':'Chargement impossible. Actualisez la page pour réessayer.';
}
