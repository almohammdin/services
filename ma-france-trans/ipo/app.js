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
const readable=value=>typeof value==='string'&&!/https?:/.test(value)?value.replace(/([\u0621-\u064A])(?=[0-9])/g,'$1 ').replace(/([0-9])(?=[\u0621-\u064A])/g,'$1 ').replace(/([A-Za-z]{2,})(?=[0-9])/g,'$1 '):value;
const tr=value=>readable(typeof value==='object'&&value!==null?value[language]:value);
const locale=()=>language==='ar'?'en-US':'fr-FR';
const fmt=(v,d=2)=>Number(v).toLocaleString(locale(),{maximumFractionDigits:d,minimumFractionDigits:0});
const pair=(ar,fr)=>({ar,fr});
const esc=value=>String(value).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const text={
 study:pair('دراسة الإدراج والنمو','Étude de croissance et d’IPO'),
 back:pair('لوحة الشركة','Pilotage de la société'),
 contents:pair('أقسام الدراسة','Parcourir l’étude'),
 sources:pair('المصادر والمرئيات','Sources et visuels'),
 group:pair('خطة الشركة المغربية','Trajectoire de la société'),
 hero1:pair('من ربح الرحلة','De la marge par rotation'),
 hero2:pair('إلى قرار الإدراج.','à la décision d’IPO.'),
 lead:pair('دراسة لنمو MA France Trans المغربية وتمويل رحلاتها، ثم اختبار قيمة أسهمها وقرار الإدراج.','Une étude de croissance pour MA France Trans au Maroc : financer ses rotations, estimer ses actions puis décider d’une introduction.'),
 openCalc:pair('افتح الحاسبة','Ouvrir le simulateur'),
 base:pair('الصفقة المرجعية · تقدير','Cas de référence · Estimation'),
 million:pair('مليون درهم','M MAD'),
 retained:pair('للمساهم المؤسس بعد الطرح','conservés après l’offre'),
 modelTitle:pair('نموذج الدراسة · تقدير','Modèle de l’étude · Estimation'),
 modelText:pair('الحسابات الأساسية تخص الشركة المغربية وحدها.200 مليون هدف الصفقة، و173 مليون تقدير الدراسة:14.3625×11+15. أرقام2030 أمثلة تشغيلية تحتاج إسناد العقود والطاقة والتكاليف والدين إلى الشركة المغربية.70% تفترض ملكية100% قبل الطرح وسعر200 مليون بعد الزيادة.','Calculs de base sur la société marocaine seule.200 MDH est l’objectif ;173 MDH est l’estimation de l’étude :14,3625×11+15. Les hypothèses2030 doivent être attribuées aux contrats, capacités, charges et dette marocains.70 % suppose100 % avant offre et un prix200 MDH post-money.'),
 footer:pair('دراسة الإدراج والنمو · العربية / الفرنسية','Étude de croissance et d’IPO · Arabe / Français'),
 est:pair('تقدير الدراسة','Estimation de l’étude'),
 source:pair('المصدر','Source'),
 table:pair('عرض بيانات الرسم','Afficher les données'),
 forecast:pair('أرقام تخطيطية؛ ليست نتائج محققة.','Prévisions du modèle ; pas des résultats réalisés.'),
 mMAD:pair('مليون درهم','M MAD'),
 units:pair('مكافئ شاحنة','Équivalents camions'),
 profit:pair('صافي ربح الشركة','Résultat net de la société'),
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

function annotated(value,source='model',page){const numberLinks=v=>esc(v).replace(/\d[\d.,\u00a0\u202f]*(?:[%×]|\s?M MAD)?/g,n=>'<a class="num" href="'+esc(href(source,page))+'" '+(source==='model'?'':'target="_blank" rel="noopener noreferrer"')+'>'+n+'</a>');const raw=String(value),math=/\d[\d.,]*(?:\s*[×÷+−=]\s*\d[\d.,]*%?)+/g;let result='',last=0;for(const m of raw.matchAll(math)){result+=numberLinks(raw.slice(last,m.index))+'<bdi dir="ltr">'+numberLinks(m[0])+'</bdi>';last=m.index+m[0].length;}return result+numberLinks(raw.slice(last));}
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
function adviserBlocks(){return '<div class="advisers-grid">'+data.advisers.map(([ico,id,ar,fr,detailAr,detailFr])=>{const owner=id==='timar-opr'?'ammc':sourceOwner(id),institution=['ammc','bourse','maroclearsite'].includes(id);return '<article class="adviser">'+(!institution?icon(ico):'')+'<h3>'+(institution?entityBadge(owner):esc(r9Pair(ar,fr)))+'</h3><p>'+annotated(r9Pair(detailAr,detailFr),id)+'</p>'+(!institution?'<div class="professional-register">'+entityBadge(owner)+'</div>':'')+'<a href="'+esc(href(id))+'" target="_blank" rel="noopener noreferrer">'+r9Pair('الدليل المهني أو المرجع','Annuaire professionnel ou référence')+'</a></article>';}).join('')+'</div>';}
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
function companyTable(items){return '<div class="table-scroll" role="region" tabindex="0"><table><thead><tr>'+[r9Pair('الشركة','Société'),r9Pair('السوق والسنة','Marché et année'),r9Pair('ما الذي نتعلمه؟','Enseignement'),r9Pair('الوثيقة','Document')].map(v=>'<th>'+v+'</th>').join('')+'</tr></thead><tbody>'+items.map(([name,key,year,ar,fr])=>'<tr><td>'+entityBadge(sourceOwner(key))+'</td><td>'+esc(year)+'</td><td>'+annotated(r9Pair(ar,fr),key)+'</td><td><a href="'+esc(href(key))+'" target="_blank" rel="noopener">'+esc(study.sources[key]?.title||name)+'</a></td></tr>').join('')+'</tbody></table></div>';}
function funds() {
 return '<h3>'+tr(pair('وجهة أموال الطرح','Affectation de l’offre'))+'</h3>'+est()+
 '<div class="funds-bar" role="img" aria-label="'+tr(pair('45 مليون درهم للمساهم و15 مليون درهم للشركة المصدرة','45 MDH au vendeur et15 MDH à la société émettrice'))+'"><div style="width:75%"><a class="num" href="#model" style="color:white">45 M</a></div><div style="width:25%"><a class="num" href="#model" style="color:white">15 M</a></div></div>'+
 '<div class="fund-legend"><span><i style="background:#12263e"></i>'+label('secondary')+'</span><span><i style="background:#d42635"></i>'+label('primary')+'</span></div>'+
 chartBox('funds',tr(pair('توزيع زيادة رأس المال','Emploi des fonds nouveaux')),label('mMAD'))+sourceLinks(['model']);
}
function worldcup() {
 return '<figure class="photo-card"><img src="assets/worldcup.webp" alt="'+tr(pair('ملعب في المغرب ضمن سياق الاستضافة المشتركة','Stade au Maroc dans le contexte de la coorganisation'))+'" width="1000" height="600" loading="lazy"><figcaption>'+tr(pair('أفق 2030 · صورة توضيحية للبنية الرياضية في المغرب. الإيراد المرتبط بالبطولة في النموذج الأساسي صفر.','Horizon 2030 · Infrastructure sportive au Maroc. Aucune recette liée au tournoi dans le scénario central.'))+'<br><span id="worldcup-credit"></span>'+sourceLinks(['fifa','model'])+'</figcaption></figure>';
}

const specials={decisionCards,franceSimulation,franceLevers,r9French,r9Decision,r9Levers,r9Scenarios,r9Calculator,kpis,calculator,valuationTable,multiples:multipleBlocks,growthCharts:growthBlocks,timeline:timelineBlocks,scenarios:scenarioBlocks,institutions:institutionBlocks,advisers:adviserBlocks,timarEvents,timarCharts,comparables:()=>companyTable(data.comparables),global:()=>companyTable(data.global),useOfFunds:funds,worldcup,sources};
function blockHtml(b) {
 if(b.type==='details')return '<details class="study-details" '+(b.id?'id="'+b.id+'"':'')+'><summary>'+esc(tr(b.title))+'</summary><div class="detail-body">'+b.blocks.map(blockHtml).join('')+'</div></details>';

 if(b.type==='p')return '<div class="block-p"><p>'+(b.estimate?est():'')+annotated(tr(b.text),b.sources[0])+'</p>'+sourceLinks(b.sources)+'</div>';
 if(b.type==='h3')return '<h3>'+esc(tr(b.text))+'</h3>';
 if(b.type==='table')return (b.caption?'<p class="chart-note">'+esc(tr(b.caption))+'</p>':'')+renderTable(b.headers,b.rows,b.estimate);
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
 $('sections').innerHTML=study.sections.map((s,i)=>s.collapsed?'<section class="study-section france-section" id="'+s.id+'"><details id="r10-france-drawer"><summary><span class="icon-wrap">'+icon('layers')+'</span><h2>'+esc(tr(s.title))+'</h2></summary><div class="detail-body">'+s.blocks.map(blockHtml).join('')+'</div></details></section>':'<section class="study-section" id="'+s.id+'" aria-labelledby="title-'+s.id+'"><div class="section-title"><span class="icon-wrap">'+icon(ico[i]||"trend")+'</span><h2 id="title-'+s.id+'">'+esc(tr(s.title))+'</h2></div>'+s.blocks.map(blockHtml).join('')+'</section>').join('');
 $('loading').hidden=true;
 r9State.franceEnabled=false;document.querySelector('[data-ui="modelText"]').innerHTML=annotated(label('modelText'),'model')+sourceLinks(['model']);initCharts();r9Init();updateYear();updateTimeline();updateScenario();renderCredits();bind();brandPage();installDrawerNavigation();
 const url=new URL(location.href);url.searchParams.set('lang',language);history.replaceState(null,'',url);
}
function entityBadge(key,{name=true,logo=true}={}){const e=study?.entities?.[key];if(!e)return '';const file=e.logo?(e.logo.startsWith('../')?e.logo:'assets/'+e.logo):null;return '<span class="entity-identity" data-entity="'+esc(key)+'">'+(logo&&file?'<img class="entity-logo'+(e.darkLogo?' entity-logo-dark':'')+'" src="'+esc(file)+'" alt="" loading="lazy" decoding="async">':'')+(name?'<span>'+esc(tr(e.name))+'</span>':'')+'</span>';}
function sourceOwner(key){return study.sources[key]?.entity||null;}
function sourceLinks(keys=[],page){return '<div class="references">'+[...new Set(keys)].map(key=>{const s=study.sources[key];if(!s)return '';return '<a href="'+esc(href(key,page))+'" '+(key==='model'?'':'target="_blank" rel="noopener noreferrer"')+'>'+entityBadge(s.entity,{name:false})+esc(s.title)+'</a>';}).join('')+'</div>';}
function sources(){const grouped=new Map();for(const [key,s]of Object.entries(study.sources)){if(key==='model')continue;const owner=s.entity||'other';if(!grouped.has(owner))grouped.set(owner,[]);grouped.get(owner).push([key,s]);}
 return '<div id="source-library"><h3>'+label('sources')+'</h3><input class="sources-filter" id="source-filter" type="search" aria-label="'+label('findSource')+'" placeholder="'+label('findSource')+'"><div class="source-library" id="source-items">'+[...grouped].map(([entity,items])=>'<div class="source-group" data-search="'+esc(((study.entities?.[entity]?tr(study.entities[entity].name):'')+' '+items.map(([,s])=>s.title).join(' ')).toLowerCase())+'"><h4>'+entityBadge(entity)+'</h4>'+items.map(([key,s])=>'<div class="source-item" id="source-'+key+'"><a href="'+esc(s.url)+'" target="_blank" rel="noopener noreferrer">'+esc(s.title)+(s.host?'<span>'+r9Pair('منشور لدى ','Publié auprès de ')+esc(study.entities[s.host]?.name?.fr||s.host)+'</span>':'')+'</a></div>').join('')+(study.entities?.[entity]?'<p class="identity-credit"><a href="'+esc(study.entities[entity].identitySource)+'" target="_blank" rel="noopener">'+r9Pair('مرجع الاسم والهوية','Référence du nom et de l’identité')+'</a></p>':'')+'</div>').join('')+'</div><h3>'+r9Pair('مصادر الصور وأصحابها','Crédits des images')+'</h3><div id="asset-credits"></div><details class="study-details"><summary>'+r9Pair('ما الشعارات المتاحة محليا وما مصادرها؟','Quels logos locaux et quelles sources ?')+'</summary><div class="identity-directory">'+Object.entries(study.entities||{}).map(([key,e])=>'<div>'+entityBadge(key)+'<small>'+r9Pair(e.logo?'شعار محفوظ محليا':'الاسم فقط؛ لم يعتمد ملف شعار',e.logo?'Logo conservé localement':'Nom seul ; aucun logo validé')+'</small><a href="'+esc(e.logoSource||e.identitySource)+'" target="_blank" rel="noopener">'+r9Pair('المصدر','Source')+'</a></div>').join('')+'</div></details></div>';}
function brandPage(){if(!study?.entities)return;const pairs=Object.entries(study.entities).flatMap(([key,e])=>e.aliases.map(a=>[a,key])).sort((a,b)=>b[0].length-a[0].length);const escapeReg=v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');const map=new Map(pairs.map(([a,k])=>[a.toLowerCase(),k]));const re=new RegExp('(?<![\\p{L}\\p{N}])('+pairs.map(([a])=>escapeReg(a)).join('|')+')(?![\\p{L}\\p{N}])','giu');
 document.querySelectorAll('#sections p,#sections h3,#sections td,#sections .adviser').forEach(el=>{if(el.closest('#source-library,.entity-identity,.r10-france-form')||el.matches('.r10-assumptions'))return;const seen=new Set();const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,{acceptNode:n=>n.parentElement.closest('a,button,input,select,option,code,pre,script,.entity-identity,.references,label')?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT});const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);for(const n of nodes){let changed=false,html='',last=0;for(const m of n.textContent.matchAll(re)){const key=map.get(m[0].toLowerCase());html+=esc(n.textContent.slice(last,m.index));if(seen.has(key))html+=esc(m[0]);else{html+=entityBadge(key);seen.add(key);changed=true;}last=m.index+m[0].length;}if(!changed)continue;html+=esc(n.textContent.slice(last));const t=document.createElement('template');t.innerHTML=html;n.replaceWith(t.content);}});
 // Source filters include groups as units. Missing image files gracefully keep the official name.
 document.querySelectorAll('img.entity-logo').forEach(img=>{img.onerror=()=>{img.hidden=true;};});
}
function installDrawerNavigation(){const openTo=id=>{if(id==='visuals')id='decision';const target=$(id);if(!target)return;let node=target;while(node){if(node.tagName==='DETAILS')node.open=true;node=node.parentElement;}requestAnimationFrame(()=>target.scrollIntoView({block:'start',behavior:'smooth'}));};document.querySelectorAll('details').forEach(el=>el.addEventListener('toggle',()=>{if(el.open){for(const c of [...charts,...r9Charts])c?.resize();}}));document.querySelectorAll('a[href^="#"]').forEach(a=>a.addEventListener('click',()=>openTo(a.hash.slice(1))));if(location.hash)openTo(decodeURIComponent(location.hash.slice(1)));}
function r10CompareFrance(y){const el=$('r10-france-comparison');if(!el)return;if(!r9State.franceEnabled){el.innerHTML='<p class="r10-disabled-note">'+r9Pair('المحاكاة معطلة. جميع النتائج تخص الشركة المغربية وحدها.','Simulation désactivée. Tous les résultats portent sur la société marocaine seule.')+'</p>';return;}const off=r9Calculate(y,{...r9State,franceEnabled:false}),on=r9Calculate(y,r9State);const value=on.methods?.pe??on.methods?.ebitda??on.methods?.dcf;const sh=value===null||value===undefined?null:r9Share(value+r9State.deal.fees,r10EffectiveState(r9State).deal);el.innerHTML='<h3>'+r9Pair('أثر المثال الافتراضي — تقدير','Effet de l’hypothèse — estimation')+'</h3><div class="table-scroll"><table><thead><tr><th>'+r9Pair('الطريقة','Méthode')+'</th><th>'+r9Pair('بدون اندماج','Sans rapprochement')+'</th><th>'+r9Pair('مع الافتراض','Avec hypothèse')+'</th><th>'+r9Pair('أثر القيمة','Écart de valeur')+'</th></tr></thead><tbody>'+['pe','ebitda','dcf'].map(k=>'<tr><td>'+k.toUpperCase()+'</td><td>'+(off.methods?.[k]===null?'—':fmt(off.methods?.[k]))+'</td><td>'+(on.methods?.[k]===null?'—':fmt(on.methods?.[k]))+'</td><td>'+(off.methods?.[k]===null||on.methods?.[k]===null?'—':fmt(on.methods[k]-off.methods[k]))+'</td></tr>').join('')+'</tbody></table></div><p>'+r9Pair('حصة المساهم بعد الصفقة في هذا الافتراض: ','Détention du fondateur dans cette hypothèse : ')+(sh?fmt(sh.founder)+'%':'—')+' · '+r9Pair('مثال افتراضي فقط','Exemple hypothétique uniquement')+'</p>';}

// Round 9: all financial amounts are in millions of MAD; missing inputs remain null.
const r9Key='ma-france-trans-ipo-r10-v2';
const r9Pair=(a,f)=>readable(language==='ar'?a:f);
const r9Number=v=>v===''||v===null||v===undefined?null:Number.isFinite(Number(v))?Number(v):null;
const r9EmptyYear=y=>({year:y,close:y+'-12-31',scope:'social',status:'unaudited',currency:'MAD',months:12,minority:0,minorityConfirmed:true,france:false});
const r9Initial=()=>({franceEnabled:false,tab:'actual',selected:2025,years:[r9EmptyYear(2025)],projection:{},drivers:[],contracts:[],customers:[],deal:{holding:100,franceShare:0,investorShare:0,secondary:45,primary:15,target:200,fees:0},refs:{pe:11,ev:2433.6/336.9,wacc:10.5,g:2.5,growth:6,n:5,source:'https://www.ammc.ma/sites/default/files/NI_TIMAR_004_2024.pdf#page=25'},collection:{}});
let r9State=r9Initial(),r9Charts=[];
try{const saved=JSON.parse(localStorage.getItem(r9Key));if(saved?.years?.length&&saved.deal&&saved.refs){r9State={...r9Initial(),...saved,tab:'actual',selected:2025,franceEnabled:false,advancedOpen:false};}}catch{}
function r9Save(){try{localStorage.setItem(r9Key,JSON.stringify(r9State));const s=$('r9-save');if(s)s.textContent=r9Pair('حفظت المدخلات في هذا المتصفح','Données enregistrées dans ce navigateur');}catch{const s=$('r9-save');if(s)s.textContent=r9Pair('تعذر الحفظ المحلي؛ تبقى المدخلات لهذه الجلسة','Stockage indisponible ; données conservées pour cette session');}}
function r9Model(s){const revenue=(s.direct+s.partners)*s.unit,ebitda=s.direct*s.unit*s.directMargin/100+s.partners*s.unit*s.partnerMargin/100-s.overhead,profit=(ebitda-s.depreciation-s.interest)*.75;return {...s,year:2030,status:'estimate',scope:'social',currency:'MAD',months:12,minority:0,minorityConfirmed:true,tax:25,revenue,ebitda,profit,fcff:(ebitda-s.depreciation)*.75+s.depreciation-s.capex-s.bfr,wacc:10.5,g:2.5,n:5};}
function r9DCF(f,w,g,q,n){if([f,w,g,q,n].some(v=>v===null||!Number.isFinite(v))||w<=g||w<=-100||g<=-100||q<=-100||n<1||n>50||n%1)return null;w/=100;g/=100;q/=100;let ev=0;for(let t=1;t<=n;t++)ev+=f*(1+q)**t/(1+w)**t;return ev+f*(1+q)**n*(1+g)/(w-g)/(1+w)**n;}
function r9Share(V,deal){const h=deal.holding/100-deal.franceShare/100-deal.investorShare/100,P=deal.primary,S=deal.secondary;if(!Number.isFinite(V)||V<=P||P<0||S<0||h<0||deal.holding>100||deal.franceShare<0||deal.investorShare<0||S>h*(V-P))return null;return {founder:(h*(V-P)-S)/V*100,france:deal.franceShare/100*(V-P)/V*100,investor:deal.investorShare/100*(V-P)/V*100,other:(1-deal.holding/100)*(V-P)/V*100,public:(P+S)/V*100};}
function r9French(){return language==='fr'?'<details class="r9-french"><summary>Note de synthèse en français · Estimations et paramètres de la Direction</summary>'+study.valuationFrench.map(v=>'<h3>'+esc(v.title)+'</h3><p>'+esc(v.text)+'</p>'+sourceLinks(v.sources)).join('')+'</details>':'';}
function r9Decision(){return '<div class="kpi-grid">'+[
['58–99','أدنى · تقدير','Prudent · estimation','نموذج35+125؛ مبيعات200','Modèle35+125 ; CA200'],['169–191','أساسي · تقدير','Central · estimation','303.75 مبيعات؛ ربح14.36','CA303,75 ; RN14,36'],['261–278','أعلى · تقدير','Haut · estimation','50+220؛ ربح22.38','50+220 ; RN22,38'],['200','هدف الإدارة','Objectif Direction','173 أساس تخطيطي · تقدير','173 central de travail · estimation'],['16.82','الربح المطلوب · تقدير','RN requis · estimation','(200−15)÷11','(200−15)/11'],['31.15','EBITDA المطلوب · تقدير','EBITDA requis · estimation','(200−15+40)÷7.22','(200−15+40)/7,22'],['15.17','FCFF المطلوب · تقدير','FCFF requis · estimation','خصم10.5%؛ نمو6% ثم2.5%','WACC10,5 % ; croissance6 % puis2,5 %']].map(([v,a,f,b,g])=>'<article class="kpi">'+icon('trend')+'<span>'+r9Pair(a,f)+'</span><strong>'+v+'</strong><small>'+r9Pair(b,g)+' · '+label('mMAD')+'</small>'+sourceLinks(['r9-timar','r9-dcf'])+'</article>').join('')+'</div>';}
function r9Levers(){return renderTable([pair('المحرك · الوضع الحالي يطلب من الإدارة','Levier · situation à documenter'),pair('الأثر المالي · تقدير، مليون درهم','Impact estimé · MDH'),pair('خطوة التنفيذ ومرجعها','Action et référence'),pair('تكلفة ألف درهم والمدة · تقدير','Coût milliers MAD et délai · estimation')],data.valuationLevers.filter(v=>!v.franceOnly),true)+sourceLinks(['r9-timar22','r9-truxelo','r9-imanor','r9-governance','r9-disclosure']);}
function r9Scenarios(){const models=data.valuation2030.map(r9Model);const rows=[['الطاقة المباشرة + الشركاء','Capacité directe + partenaires',m=>m.direct+' + '+m.partners],['مبيعات المكافئ','CA par équivalent',m=>m.unit],['المبيعات الخارجية','CA externe',m=>m.revenue],['هامش مباشر / شركاء','Marge directe / partenaires',m=>m.directMargin+'% / '+m.partnerMargin+'%'],['المصاريف المركزية','Frais centraux',m=>m.overhead],['EBITDA','EBITDA',m=>m.ebitda],['الإهلاك / التمويل','Amortissements / financement',m=>m.depreciation+' / '+m.interest],['الربح العائد للقابضة','RN part du groupe',m=>m.profit],['صافي الهامش','Marge nette',m=>fmt(m.profit/m.revenue*100)+'%'],['الاستثمار / تغير BFR','Capex / variation BFR',m=>m.capex+' / '+m.bfr],['FCFF','FCFF',m=>m.fcff],['صافي الدين','Dette nette',m=>m.debt],['قيمة الأسهم بطريقة الربح بعد الزيادة','Valeur des actions par P/E11× après émission',m=>m.profit*11+15],['قيمة الأسهم بطريقة EBITDA بعد الزيادة','Valeur des actions par EBITDA après émission',m=>m.ebitda*2433.6/336.9-m.debt+15],['قيمة الأسهم بالتدفقات بعد الزيادة','Valeur des actions par DCF après émission',m=>r9DCF(m.fcff,10.5,2.5,m.growth,5)-m.debt+15]].map(([a,f,get])=>{const cells=models.map(m=>{const v=get(m);return typeof v==='number'?fmt(v):v;});return {ar:[a,...cells],fr:[f,...cells],sources:['model','r9-timar','r9-dcf']};});return renderTable([pair('النموذج · مليون درهم · تقدير','Modèle · MDH · estimation'),...models.map(m=>m.title)],rows,true)+chartBox('r9-scenarios',r9Pair('نطاق الطرق الثلاث · تقدير','Fourchette des trois méthodes · estimation'),r9Pair('الخط المرجعي200 مليون؛ افتراضات الدراسة المبينة في الجدول','Repère200 MDH ; hypothèses du tableau'));}
const r9Fields=[['revenue','رقم المعاملات الخارجي','CA externe'],['profit','صافي ربح الشركة','Résultat net de la société'],['ebitda','EBITDA','EBITDA'],['debt','صافي الدين قبل الزيادة','Dette nette avant émission'],['depreciation','الإهلاك','Amortissements'],['interest','صافي التمويل','Coût financier net'],['capex','الاستثمار','Capex'],['bfr','تغير احتياج رأس المال العامل','Variation BFR'],['tax','الضريبة الفعلية %','Taux effectif %'],['minority','قيمة حقوق الأقلية','Valeur des minoritaires'],['assets','أصول غير تشغيلية خارج التقييم','Actifs hors exploitation non valorisés'],['largest','أكبر عميل %','Premier client %'],['topFive','أكبر خمسة %','Cinq premiers %'],['contracted','الإيراد المتعاقد %','CA sous contrat %'],['guaranteed','إيراد بحد أدنى مضمون %','CA à minimum garanti %'],['term','مدة العقود بالأشهر','Durée contrats (mois)'],['notice','إشعار الإنهاء بالأشهر','Préavis (mois)'],['comparableRevenue','مبيعات مقارنة على أساس ثابت','CA comparable à périmètre constant']];
function r9Input(group,key,a,f,value,type='number',extra=''){return '<label class="input-group"><span>'+esc(r9Pair(a,f))+'</span><input data-r9-group="'+group+'" data-key="'+key+'" type="'+type+'" '+(type==='number'?'step="any" ':'')+'value="'+esc(typeof value==='number'?Number(value.toPrecision(12)):(value??''))+'" '+extra+'></label>';}
function r9Select(group,key,a,f,value,opts){return '<label class="input-group"><span>'+esc(r9Pair(a,f))+'</span><select data-r9-group="'+group+'" data-key="'+key+'">'+opts.map(([k,ar,fr])=>'<option value="'+k+'" '+(String(value)===String(k)?'selected':'')+'>'+esc(r9Pair(ar,fr))+'</option>').join('')+'</select></label>';}
const r9DriverTypes=[['partner','هامش الشركاء','Marge partenaires'],['pricing','التسعير المباشر','Prix directs'],['governance','المجلس والحوكمة','Conseil et gouvernance'],['audit','التدقيق','Audit'],['keyperson','الشخص الرئيسي','Personne clé'],['tms','TMS والتتبع','TMS et traçabilité'],['platform','المنصة والعلامة','Plateforme et marque'],['certification','الشهادات','Certifications'],['france','الاندماج الافتراضي مع الشركة الفرنسية','Rapprochement avec la société française'],['custom','أثر مالي آخر','Autre effet financier']];
function r9DriverForm(v,i){if(v.sampleName)v={...v,name:r9Pair(...r9DriverTypes.find(t=>t[0]===v.type).slice(1))};const group='driver:'+i;const type=v.type;let fields='';const add=(k,a,f)=>fields+=r9Input(group,k,a,f,v[k]);
if(['partner','pricing'].includes(type)){add('eligible','المحفظة المؤهلة','Portefeuille éligible');add('marginChange','تحسين الهامش بالنقاط','Gain de marge en points');add('annualCost','تكلفة سنوية إضافية','Coût annuel additionnel');}
if(type==='governance'){add('members','عدد أعضاء المجلس','Nombre d’administrateurs');add('independents','عدد الأعضاء المستقلين','Nombre d’indépendants');fields+=r9Select(group,'committee','لجنة التدقيق','Comité d’audit',v.committee||'unknown',[['unknown','غير موثق','Non documenté'],['yes','نعم','Oui'],['no','لا','Non']]);add('saving','وفر سنوي مثبت','Économie annuelle justifiée');add('annualCost','تكلفة الرقابة السنوية','Coût annuel du contrôle');}
if(type==='audit'){add('repricedDebt','الدين المعاد تسعيره','Dette refinancée');add('rateDrop','خفض الفائدة بالنقاط','Baisse de taux en points');add('annualCost','تكلفة سنوية إضافية','Coût annuel additionnel');}
if(type==='keyperson'){add('probability','احتمال التعطل %','Probabilité interruption %');add('weeks','أسابيع التعطل','Semaines interrompues');add('exposed','الإيراد المعرض','CA exposé');add('margin','هامش المساهمة %','Marge contribution %');add('replacementCost','تكلفة البديل عند الحادثة','Coût du remplaçant si incident');add('time','سنوات حتى الحادثة','Années avant incident');}
if(type==='tms'){add('km','الكيلومترات المتجنبة','Kilomètres évités');add('costKm','درهم متغير قابل للتوفير لكل كم','MAD variable économisé/km');add('claims','مطالبات متجنبة','Sinistres évités');add('annualCost','التكلفة السنوية','Coût annuel');}
if(['platform','certification'].includes(type)){fields+=r9Input(group,'contractId','معرف العقد المشترك لمنع التكرار','Identifiant contrat unique anti-doublon',v.contractId,'text');add('probability','احتمال الفوز %','Probabilité de gain %');add('revenue','إيراد العقد','CA du contrat');add('margin','هامش المساهمة %','Marge contribution %');add('annualCost','الاكتساب والخدمة سنويا','Acquisition et service annuels');}
if(type==='france'){add('standalone','قيمة فرنسا المستقلة غير المدرجة','Valeur autonome France non incluse');add('synergy','وفر نقدي سنوي صاف','Synergie annuelle nette');add('years','سنوات الوفورات','Durée synergies');add('integration','تكلفة اندماج فورية','Coût immédiat du rapprochement');add('purchase','مقابل الشراء النقدي','Prix payé en numéraire');add('newDebt','دين جديد ضمن تمويل المقابل','Nouvelle dette finançant le prix');}
if(type==='custom'){add('deltaProfit','تغير ربح متكرر بعد الضريبة','Variation RN récurrente après impôt');add('deltaEbitda','تغير EBITDA متكرر','Variation EBITDA récurrente');add('deltaFcff','تغير FCFF متكرر','Variation FCFF récurrente');add('equityPV','أثر حقوق ملكية مرة واحدة بالقيمة الحالية','Effet fonds propres ponctuel actualisé');}
return '<details class="r9-driver" open><summary>'+esc(r9Pair(...r9DriverTypes.find(t=>t[0]===type).slice(1)))+' · '+(i+1)+'</summary><div class="r9-fields">'+r9Input(group,'name','اسم الإجراء','Nom de l’action',v.name,'text')+r9Select(group,'status','الحالة الحالية','État actuel',v.status||'unknown',[['unknown','غير موثق','Non documenté'],['planned','مخطط · تقدير','Prévu · estimation'],['yes','نعم','Oui'],['no','لا','Non']])+r9Input(group,'evidence','الدليل أو رابط المصدر','Preuve ou lien source',v.evidence,'text')+r9Select(group,'included','داخل الحسابات أصلا','Déjà inclus dans les comptes',v.included?'yes':'no',[['no','لا','Non'],['yes','نعم؛ لا يضاف ثانية','Oui ; ne pas ajouter']])+r9Select(group,'enabled','تطبيق الأثر المالي','Appliquer l’effet financier',v.enabled===false?'no':'yes',[['no','لا؛ افتراض غير مطبق','Non ; hypothèse non appliquée'],['yes','نعم','Oui']])+r9Select(group,'estimated','تصنيف المدخل','Nature de l’entrée',v.estimated===false?'no':'yes',[['yes','تقدير','Estimation'],['no','فعلي موثق','Réalisé documenté']])+fields+'</div><p class="chart-note">'+r9Pair('الأثر الصافي المحسوب ومعادلته في سجل النتائج أدناه. الحقول المالية الفارغة لا تعني صفر.','Effet net et formule dans le registre des résultats. Un champ financier vide ne signifie pas zéro.')+'</p><div class="r9-actions"><button data-r9-action="up" data-index="'+i+'">'+r9Pair('تقديم في الشلال','Monter dans le pont')+'</button><button data-r9-action="down" data-index="'+i+'">'+r9Pair('تأخير في الشلال','Descendre dans le pont')+'</button><button data-r9-action="removeDriver" data-index="'+i+'">'+r9Pair('حذف الإجراء','Retirer l’action')+'</button></div></details>';}
function r9CustomerForm(v,i){const g='customer:'+i;return '<div class="r9-item"><h4>'+r9Pair('اختبار عميل','Test client')+' '+(i+1)+'</h4><div class="r9-fields">'+r9Input(g,'name','العميل / المجموعة الاقتصادية','Client / groupe économique',v.name,'text')+[['revenue','الإيراد المعرض','CA exposé'],['margin','هامش المساهمة %','Marge contribution %'],['probability','احتمال الخروج %','Probabilité de sortie %'],['months','مدة الإحلال بالأشهر','Remplacement (mois)'],['replacement','حصة الإيراد المحال %','Part de CA remplacé %'],['replacementMargin','هامش البديل %','Marge de remplacement %'],['contributionShare','حصة العميل من المساهمة % · متابعة','Part de contribution % · suivi'],['receivables','ذمم العميل · متابعة','Encours client · suivi'],['transition','تكلفة الانتقال','Coût de transition'],['time','سنوات حتى بدء الفجوة','Années avant la rupture']].map(([k,a,f])=>r9Input(g,k,a,f,v[k])).join('')+'</div><button data-r9-action="removeCustomer" data-index="'+i+'">'+r9Pair('حذف الاختبار','Retirer le test')+'</button></div>';}
function r9ContractForm(v,i){const g='contract:'+i;return '<div class="r9-item"><h4>'+r9Pair('عقد','Contrat')+' '+(i+1)+'</h4><div class="r9-fields">'+r9Input(g,'id','معرف العقد','Identifiant du contrat',v.id,'text')+[['minimum','حد أدنى قابل للإنفاذ · إيراد','CA minimum opposable'],['volume','حجم إضافي محتمل','Volume additionnel'],['probability','احتمال الحجم الإضافي %','Probabilité du volume %'],['price','سعر الوحدة بمليون درهم','Prix unitaire en MDH'],['booked','الإيراد المدرج أصلا','CA déjà prévu'],['margin','هامش مساهمة العقد %','Marge contribution %'],['annualCost','تكلفة إضافية سنوية','Coût annuel additionnel']].map(([k,a,f])=>r9Input(g,k,a,f,v[k])).join('')+r9Select(g,'included','العقد محتسب بالكامل','Contrat entièrement intégré',v.included?'yes':'no',[['no','لا؛ يحسب الفرق فقط','Non ; calculer uniquement l’écart'],['yes','نعم؛ لا يضاف ثانية','Oui ; aucun ajout']])+'</div><button data-r9-action="removeContract" data-index="'+i+'">'+r9Pair('حذف العقد','Retirer le contrat')+'</button></div>';}
function r9Applicable(v,scope=r9State.tab){return !v.scope||v.scope===scope;}
function r9Calculator(){return '<div id="r9-app"></div>';}
function r9Render(){
 const root=$('r9-app');if(!root)return;
 const s=r9State,proj=s.tab==='projection',y=proj?s.projection:s.years.find(v=>v.year===s.selected)||s.years[0];
 root.innerHTML='<div class="r10-calc-title">'+entityBadge('ma')+'<span>'+r9Pair('حسابات الشركة المغربية · المبالغ بمليون درهم','Comptes de MA France Trans au Maroc · MDH')+'</span></div>'+tabs('r9-tabs',[['actual',r9Pair('احسب من أرقامي','Estimer à partir de mes comptes')],['projection',r9Pair('تقدير2030','Projection2030')]],s.tab)+'<div class="r9-actions"><button data-r9-action="sample">'+r9Pair('جرّب مثال2030','Essayer le scénario2030')+'</button><span id="r9-save" role="status"></span></div>'+
 (!proj?'<div class="r9-actions r10-years">'+s.years.map(v=>'<button data-r9-action="year" data-year="'+v.year+'" aria-pressed="'+(v.year===y.year)+'">'+v.year+'</button>').join('')+'<button class="text-button" data-r9-action="addYear">'+r9Pair('أضف سنة','Ajouter un exercice')+'</button></div>':'<p class="estimate">'+r9Pair('مثال2030 · تقدير الدراسة، مستقل عن حسابات2025. لا يتضمن قيمة مستقلة للشركة الفرنسية.','Exemple2030 · estimation de l’étude, distinct des comptes2025. Aucune valeur autonome française ajoutée.')+'</p>')+
 '<div class="r10-basic-inputs">'+r9Input('year','revenue',r9Pair('مبيعات','مبيعات')+' '+(y.year||2030)+' — مليون درهم','Chiffre d’affaires '+(y.year||2030)+' — MDH',y.revenue)+r9Input('year','profit','صافي ربح '+(y.year||2030)+' — مليون درهم','Résultat net '+(y.year||2030)+' — MDH',y.profit)+'</div><p id="r10-margin" class="r10-margin" aria-live="polite"></p><p class="r10-assumptions" id="r10-assumptions"></p>'+
 '<details class="r10-assumption-panel" id="r10-assumption-panel"><summary>'+r9Pair('عدّل الافتراضات','Modifier les hypothèses')+'</summary><div class="r9-fields">'+[['pe','مضاعف الربح','Multiple P/E']].map(([k,a,f])=>r9Input('refs',k,a,f,s.refs[k])).join('')+[['primary','زيادة رأس المال','Augmentation de capital'],['secondary','بيع أسهم المساهم','Cession du fondateur'],['holding','ملكية المساهم قبل الطرح %','Détention avant offre %'],['target','هدف قيمة الأسهم بعد الزيادة','Objectif post-money'],['fees','مصاريف الإصدار على الشركة','Frais d’émission']].map(([k,a,f])=>r9Input('deal',k,a,f,s.deal[k])).join('')+r9Input('refs','source','مرجع المضاعف','Source du multiple',s.refs.source,'url')+'</div>'+sourceLinks(['model','r9-timar'])+'</details>'+
 '<div id="r10-basic-results" aria-live="polite"></div>'+
 '<details id="r10-advanced" '+(s.advancedOpen?'open':'')+'><summary>'+r9Pair('متقدم: الدين والمحركات والرسوم','Avancé : dette, leviers et graphiques')+'</summary><p class="chart-note">'+r9Pair('حقول اختيارية. القيمة المفقودة تبقى غير مدخلة. أرقام2030 أمثلة تحتاج إسناد العقود والطاقة والتكلفة والدين إلى الشركة المغربية.','Champs facultatifs ; donnée absente reste non renseignée. Attribuer contrats, capacité, charges et dette du modèle2030 au périmètre marocain.')+'</p>'+
 '<details><summary>'+r9Pair('أضف الدين وEBITDA والتدفقات','Ajouter dette, EBITDA et flux')+'</summary><div class="r9-fields">'+r9Input('year','close','تاريخ الإقفال','Date de clôture',y.close,'date')+r9Select('year','scope','نطاق الحسابات الفعلية','Périmètre des comptes réels',y.scope||'social',[['social','الشركة المغربية','Société marocaine'],['consolidated','موحد فعلي عند السيطرة','Comptes réellement consolidés en cas de contrôle']])+r9Select('year','status','حالة الأرقام','Nature des données',y.status||'unaudited',[['unaudited','مقفل غير مدقق','Clôturé non audité'],['audited','فعلي مدقق','Audité'],['estimate','تقدير','Prévisionnel']])+r9Input('year','currency','العملة','Devise',y.currency||'MAD','text')+r9Input('year','months','مدة السنة بالأشهر','Durée en mois',y.months??12)+r9Fields.filter(([k])=>!['revenue','profit'].includes(k)).map(([k,a,f])=>r9Input('year',k,a,f,y[k])).join('')+r9Select('year','minorityConfirmed','تأكيد معالجة حقوق الأقلية','Traitement des minoritaires confirmé',y.minorityConfirmed?'yes':'no',[['no','لم يؤكد؛ قيمة المنشأة فقط','Non confirmé ; EV seule'],['yes','مؤكد بالقيمة المدخلة','Confirmé au montant saisi']])+'</div><p>'+r9Pair('عند إدخال حسابات موحدة فعلية، تفحص الإدارة تاريخ السيطرة والمعاملات البينية وحقوق الأقلية. لا تغير محاكاة اندماج مستقبلي أرقام سنة مقفلة.','Pour des comptes réellement consolidés, documenter contrôle, flux internes et minoritaires. Une hypothèse de rapprochement futur ne modifie aucun exercice clôturé.')+'</p></details>'+
 '<details><summary>'+r9Pair('اختبر التدفقات والمضاعفات','Tester les flux et les multiples')+'</summary><div class="r9-fields">'+[['ev','مضاعف EV/EBITDA','Multiple EV/EBITDA'],['wacc','معدل الخصم %','WACC %'],['g','النمو النهائي %','Croissance terminale %'],['growth','نمو التدفق %','Croissance des flux %'],['n','سنوات التدفق الصريح','Années explicites']].map(([k,a,f])=>r9Input('refs',k,a,f,s.refs[k])).join('')+'</div>'+sourceLinks(['r9-timar','r9-dcf'])+'</details>'+
 '<details><summary>'+r9Pair('اختبر أثر عميل كبير أو عقد جديد','Tester un grand client ou un nouveau contrat')+'</summary><div class="r9-actions"><button data-r9-action="addContract">'+r9Pair('إضافة عقد','Ajouter un contrat')+'</button><button data-r9-action="addCustomer">'+r9Pair('اختبار خروج عميل','Tester une sortie client')+'</button></div>'+s.contracts.map((v,i)=>r9Applicable(v)?r9ContractForm(v,i):'').join('')+s.customers.map((v,i)=>r9Applicable(v)?r9CustomerForm(v,i):'').join('')+'</details>'+
 '<details><summary>'+r9Pair('ما أثر تحسين الهامش والحوكمة والتقنية؟','Quel effet des marges, de la gouvernance et de la technologie ?')+'</summary><div class="r9-actions"><select id="r9-new-driver" aria-label="'+r9Pair('نوع المحرك','Type de levier')+'">'+r9DriverTypes.filter(t=>t[0]!=='france').map(([k,a,f])=>'<option value="'+k+'">'+r9Pair(a,f)+'</option>').join('')+'</select><button data-r9-action="addDriver">'+r9Pair('إضافة محرك','Ajouter un levier')+'</button></div>'+s.drivers.map((v,i)=>r9Applicable(v)&&v.type!=='france'?r9DriverForm(v,i):'').join('')+'</details>'+
 '<details><summary>'+r9Pair('كم يحرر تقليص أيام السداد؟','Quel cash libérer en réduisant les délais ?')+'</summary><div class="r9-fields">'+r9Input('collection','creditRevenue','المبيعات الائتمانية السنوية','CA annuel à crédit',s.collection.creditRevenue)+r9Input('collection','days','أيام السداد المخفضة','Jours gagnés',s.collection.days)+r9Input('collection','time','سنوات حتى تحرير النقد','Années avant libération',s.collection.time)+r9Select('collection','route','مسار واحد للأثر','Canal unique',s.collection.route||'none',[['none','غير مطبق','Non appliqué'],['cash','نقد مرة واحدة','Cash ponctuel'],['debt','خفض صافي الدين مرة واحدة','Réduction dette nette ponctuelle']])+'</div></details>'+
 '<details><summary>'+r9Pair('اختبر دخول مستثمر قبل الطرح','Tester une entrée au capital avant l’IPO')+'</summary><div class="r9-fields">'+r9Input('deal','investorShare','حصة تمنح لمستثمر قبل الطرح %','Part attribuée à un investisseur pré-IPO %',s.deal.investorShare)+'</div><p>'+r9Pair('حصة نهائية قبل الطرح تخصم من حصة المساهم. هذا الخيار مستقل عن افتراض اندماج الشركة الفرنسية.','Part finale avant offre prélevée sur le fondateur, indépendante de l’hypothèse de rapprochement français.')+'</p></details>'+
 '<div id="r9-results" aria-live="polite"></div><label class="r9-toggle"><input id="r9-show-ebitda" type="checkbox" '+(s.showEbitda?'checked':'')+'> '+r9Pair('إظهار EBITDA','Afficher EBITDA')+'</label>'+chartBox('r9-annual',r9Pair('المبيعات والربح سنة بسنة','CA et résultat par exercice'),r9Pair('MA France Trans المغربية · فعلي / تقدير · مليون درهم','MA France Trans au Maroc · réalisé / estimé · MDH'))+chartBox('r9-waterfall',r9Pair('كيف غيرت الإجراءات قيمة الأسهم؟','Comment les actions modifient-elles la valeur ?'),r9Pair('تقدير · مليون درهم؛ انقر لعرض الحساب','Estimation · MDH ; cliquer pour le calcul'))+chartBox('r9-live-scenarios',r9Pair('مقارنة السيناريوهات · تقدير','Comparaison des scénarios · estimation'))+chartBox('r9-ownership',r9Pair('الملكية بعد الصفقة · تقدير','Capital après offre · estimation'))+
 '<details><summary>'+r9Pair('ما معادلات التقييم وضوابطه؟','Quelles formules et quels contrôles ?')+'</summary><div class="formula">RN* = RN₀ + ΣΔRN<br>Epre = M × RN* + ΣA + actifs<br>Meffectif = Epre / RN₀ (RN₀ > 0)<br>Epost = Epre + P − F<br>EV = EBITDA* × M_EV/EBITDA<br>FCFF = (EBITDA − amortissements) × (1 − T) + amortissements − Capex − ΔBFR<br>EV_DCF = Σ FCFF₀(1+q)^t/(1+WACC)^t + FCFF₀(1+q)^n(1+g)/[(WACC−g)(1+WACC)^n]<br>Epost,EV/DCF = EV − D − NCI + actifs + P − F<br>Écart = max(0, objectif − Epost)<br>RN requis = (objectif − P + F − ΣA − actifs) / M<br>Participation = [h(V−P)−S]/V<br>V = prix contractuel après émission, avant frais</div><p>'+r9Pair('يحسب النظام دون تقريب وسيط. يتوقف مضاعف الربح عند ربح غير موجب. يحتاج تحويل المنشأة إلى أسهم إلى الدين والأقلية. يشترط معدل الخصم أكبر من النمو النهائي. يحسب العقد والتحصيل مرة واحدة.','Calcul sans arrondi intermédiaire. Pas de P/E si RN non positif. Dette et minoritaires requis pour passer de l’EV aux actions. WACC supérieur à g. Contrat et recouvrement comptés une fois.')+'</p>'+sourceLinks(['model','r9-timar','r9-dcf','r9-risk','r9-synergy'])+'</details><button data-r9-action="clearSample">'+r9Pair('تفريغ المثال التقديري','Vider l’exemple estimatif')+'</button></details><dialog id="r9-trace"><button id="r9-close-trace">'+r9Pair('إغلاق','Fermer')+'</button><div id="r9-trace-body"></div></dialog>';
 r10RenderFranceForm();r9Bind();r9Update();
}
function r10EffectiveState(s){const enabled=!!s.franceEnabled&&s.tab==='projection';return {...s,franceEnabled:enabled,deal:{...s.deal,franceShare:enabled?s.deal.franceShare:0,franceEnabled:enabled},drivers:s.drivers.filter(v=>v.type!=='france'||enabled)};}
function r10SimpleResults(y,r){
 const s=r10EffectiveState(r9State),rev=r9Number(y.revenue),rn=r9Number(y.profit);
 $('r10-margin').textContent=rev>0&&rn!==null?r9Pair('هامش الربح: ','Marge nette : ')+fmt(rn/rev*100)+'% · '+r9Pair('حساب من مدخلاتك','calcul à partir de vos entrées'):r9Pair('أدخل المبيعات والربح لعرض الهامش والتقدير.','Saisir chiffre d’affaires et résultat pour calculer marge et valeur.');
 $('r10-assumptions').innerHTML=r9Pair('الافتراضات: مضاعف ربح ','Hypothèses : P/E ')+fmt(s.refs.pe)+'× · '+r9Pair('زيادة ','émission ')+fmt(s.deal.primary)+' · '+r9Pair('بيع ','cession ')+fmt(s.deal.secondary)+' · '+r9Pair('ملكية قبل الطرح ','détention initiale ')+fmt(s.deal.holding)+'% · '+r9Pair('مليون درهم','MDH')+sourceLinks(['model','r9-timar']);
 const root=$('r10-basic-results');if(r.invalid){root.innerHTML='<p class="r10-explanation" role="alert">'+r.warnings.map(esc).join('<br>')+'</p>';return;}
 const pre=r.pePre,post=r.methods.pe,V=post===null?null:post+s.deal.fees,share=V===null?null:r9Share(V,s.deal);
 const num=(v,formula,suffix='')=>r9TraceButton(v,formula,'model',suffix);
 const cap=(a,f,v,formula,suffix='')=>'<article class="kpi r10-main-kpi"><span>'+r9Pair(a,f)+'</span>'+num(v,formula,suffix)+'<small>'+(suffix==='%'?r9Pair('تقدير حسابي وفق شروط الصفقة','Estimation selon les conditions de l’offre'):r9Pair('تقدير الدراسة · مليون درهم','Estimation de l’étude · MDH'))+'</small></article>';
 root.innerHTML='<div class="r10-value-first">'+cap('قيمة الأسهم قبل التمويل','Valeur des actions avant financement',pre,`RN ${rn} × M ${s.refs.pe} + effets nets = ${pre}`)+'</div><h3>'+r9Pair('إذا نفذت الصفقة بهذه الشروط','Si l’opération est réalisée à ces conditions')+'</h3><div class="r10-deal-results">'+cap(post!==null&&post>s.deal.target?'فائض عن الهدف':'المتبقي لهدف200',post!==null&&post>s.deal.target?'Au-delà de l’objectif':'Écart à l’objectif200',post===null?null:Math.abs(s.deal.target-post),`objectif ${s.deal.target} − (avant financement ${pre} + émission ${s.deal.primary} − frais ${s.deal.fees})`)+cap('حصة المساهم بعد الصفقة بهذا السعر','Participation conservée à ce prix',share?.founder??null,`[${(s.deal.holding-s.deal.franceShare-s.deal.investorShare)/100}×(${V}−${s.deal.primary})−${s.deal.secondary}]/${V}×100`,'%')+'</div>';
 if(rn!==null&&rn<=0)root.innerHTML+='<p class="r10-explanation" role="status">'+r9Pair('صافي الربح صفر أو سالب. طريقة مضاعف الربح لا تعطي تقدير قيمة صالحا بهذه المدخلات. يمكنك إدخال EBITDA والتدفقات في «متقدم».','Le résultat net est nul ou négatif. La méthode P/E ne donne pas de valeur pertinente avec ces entrées. Ajouter EBITDA ou flux dans «Avancé».')+'</p>';
 if(post!==null)root.innerHTML+='<p class="r10-price-explain">'+r9Pair('بعد الزيادة والمصاريف: ','Après émission et frais : ')+num(post,`${pre}+${s.deal.primary}−${s.deal.fees}`)+' '+r9Pair('مليون درهم — تقدير. الزيادة تدخل الشركة؛ بيع الأسهم يعود للمساهم.','MDH — estimation. L’émission finance la société ; la cession revient au vendeur.')+'</p>';
 if(V!==null&&!share)root.innerHTML+='<p class="r10-explanation" role="alert">'+r9Pair('لا يمكن بيع الأسهم بهذا المبلغ: قيمة الأسهم المتاحة للمساهم أقل من مبلغ البيع. خفض البيع أو راجع السعر والملكية قبل الطرح.','Cession impossible : le prix des titres disponibles est inférieur au montant à céder. Réduire la cession ou revoir valeur et détention initiale.')+'</p>';
 if(s.franceEnabled)root.innerHTML+='<p class="r10-explanation">'+r9Pair('مثال افتراضي فقط: محاكاة الاندماج مفعلة. أوقفها في القسم المطوي للعودة إلى الشركة المغربية وحدها.','Exemple hypothétique uniquement : simulation de rapprochement active. La désactiver dans la rubrique dédiée pour revenir au périmètre marocain seul.')+'</p>';
}
function r10RenderFranceForm(){const el=$('r10-france-form');if(!el)return;const s=r9State;el.innerHTML='<label class="r9-toggle"><input id="r10-enable-france" type="checkbox" '+(s.franceEnabled?'checked':'')+'> '+r9Pair('تفعيل محاكاة الاندماج — مثال افتراضي فقط','Activer la simulation de rapprochement — exemple hypothétique uniquement')+'</label><p>'+r9Pair('لم يعرض على المساهم المؤسس. لا يطبق أي أثر إلا عند فتح هذا القسم وتفعيل المحاكاة. إغلاق القسم يوقف الأثر.','Hypothèse non présentée au fondateur. Aucun effet sans ouverture de cette rubrique et activation explicite. Fermer la rubrique désactive les effets.')+'</p><fieldset id="r10-france-fields" '+(!s.franceEnabled?'disabled':'')+'><legend>'+r9Pair('مدخلات المثال الافتراضي','Entrées de l’exemple hypothétique')+'</legend><div class="r9-fields">'+r9Input('deal','franceShare','حصة تمنح لملاك الشركة الفرنسية قبل الطرح %','Part attribuée aux propriétaires français avant offre %',s.deal.franceShare)+r9Select('projection','consideration','نوع المقابل المفترض','Contrepartie supposée',s.projection.consideration||'unknown',[['unknown','لم يحدد','À définir'],['cash','نقدا','Numéraire'],['shares','أسهم','Titres'],['mixed','نقد وأسهم','Mixte']])+r9Input('projection','controlDate','تاريخ السيطرة الافتراضي','Date de contrôle hypothétique',s.projection.controlDate,'date')+r9Input('projection','intragroup','مبيعات بينية مستبعدة من المبيعات الخارجية','Flux internes déjà exclus du CA externe',s.projection.intragroup)+'</div><button data-r9-action="addFrance">'+r9Pair('أضف أثر القيمة والتكلفة والتمويل','Ajouter valeur, coût et financement')+'</button>'+s.drivers.map((v,i)=>v.type==='france'?r9DriverForm(v,i):'').join('')+'</fieldset><div id="r10-france-comparison" aria-live="polite"></div>';}
function franceSimulation(){return '<div id="r10-france-form"></div>';}
function franceLevers(){return renderTable([pair('المحرك الافتراضي','Levier hypothétique'),pair('الأثر · تقدير','Effet estimé'),pair('ما الذي ندرسه؟','Travaux à examiner'),pair('تكلفة ومدة · تقدير','Coût et délai estimés')],data.valuationLevers.filter(v=>v.franceOnly),true);}
function decisionCards(){return '<div class="r10-decision-cards">'+[['45','للمساهم المؤسس','Au fondateur','من بيع جزء من أسهمه، قبل الضريبة','Cession de titres, avant impôts'],['15','للشركة المصدرة','Pour la société émettrice','لتمويل النمو، قبل مصاريف الطرح','Pour la croissance, avant frais'],['70%','حصة المساهم بعد الطرح','Détention après offre','إذا امتلك100% قبل الطرح ونفذت الصفقة بسعر200 مليون بعد الزيادة','Si100 % détenus avant offre et prix200 MDH après émission']].map(([v,a,f,b,g])=>'<article class="kpi">'+icon('chart')+'<span>'+r9Pair(a,f)+'</span><a href="#model"><strong>'+v+'</strong></a><small>'+r9Pair(b,g)+'</small><span class="estimate">'+r9Pair('تقدير الصفقة · مليون درهم','Opération illustrative · MDH')+'</span>'+sourceLinks(['model'])+'</article>').join('')+'</div>';}

function r9Calculate(y,s){
s=r10EffectiveState(s);
if(s.franceEnabled&&s.tab!=='projection')s=r10EffectiveState({...s,franceEnabled:false});
const N=k=>r9Number(y[k]),r=s.refs,deal=s.deal,tax=N('tax'),T=tax===null?null:1-tax/100,rate=r.wacc/100;
const effects=[],warnings=[],used=new Set(),required=(obj,keys)=>keys.every(k=>r9Number(obj[k])!==null),validPercent=(obj,keys)=>keys.every(k=>obj[k]===undefined||obj[k]===''||obj[k]===null||(Number(obj[k])>=0&&Number(obj[k])<=100));
const add=(name,rn,eb,fc,a,formula,source,estimated=true,type='recurring')=>effects.push({name,rn,eb,fc,a,formula,source,estimated,type});
let operating=0,finance=0,customRN=0,customEB=0,customFC=0,oneOff=0,newDebt=0,collectionDebt=0;
const warn=m=>warnings.push(m);
if(y.currency&&y.currency!=='MAD')return {invalid:true,warnings:[r9Pair('التقييم بالدرهم المغربي؛ حول القيم إلى MAD ووثق التحويل قبل المقارنة','Valorisation en MAD ; convertir et documenter les montants avant comparaison')]};
if(!validPercent(y,['tax','largest','topFive','contracted','guaranteed']))warn(r9Pair('النسب يجب أن تكون بين0 و100','Pourcentages compris entre0 et100'));
if(tax!==null&&(tax<0||tax>100))return {invalid:true,warnings};
if(['pe','ev','wacc','g','growth','n'].some(k=>r9Number(r[k])===null)||Object.values(deal).some(v=>r9Number(v)===null)||r.pe<=0||r.ev<=0||r.wacc<=-100||deal.primary<0||deal.secondary<0||deal.fees<0||deal.target<=0)return {invalid:true,warnings:[r9Pair('راجع المضاعفات ومبالغ الصفقة','Vérifier multiples et montants de transaction')]};
function op(name,eb,formula,source,estimated=true){const rn=T===null?null:eb*T;add(name,rn,eb,rn,0,formula+'; ΔRN=ΔEBITDA×(1−T)',source,estimated);operating+=eb;}
for(const v of s.contracts){if(!r9Applicable(v,s.tab))continue;if(v.included){if(v.id)used.add(v.id);continue;}const name=r9Pair('عقد ','Contrat ')+(v.id||'—');if(!v.id||used.has(v.id)){warn(name+': '+r9Pair('معرف مفقود أو مكرر؛ لم يحتسب','identifiant absent ou répété ; exclu'));continue;}used.add(v.id);if(!required(v,['minimum','volume','probability','price','booked','margin','annualCost'])||!validPercent(v,['probability','margin'])){warn(name+': '+r9Pair('أكمل المدخلات','compléter les entrées'));continue;}const expected=+v.minimum+(+v.volume)*(+v.probability)/100*(+v.price),eb=(expected-(+v.booked))*(+v.margin)/100-(+v.annualCost);op(name,eb,`[${v.minimum}+${v.volume}×${v.probability}%×${v.price}−${v.booked}]×${v.margin}%−${v.annualCost}`,'r9-marten');}
for(const v of s.customers){if(!r9Applicable(v,s.tab))continue;const name=r9Pair('خروج العميل ','Sortie client ')+(v.name||'—');if(!required(v,['revenue','margin','probability','months','replacement','replacementMargin','transition','time'])||!validPercent(v,['probability','margin','replacement','replacementMargin'])||v.months<0||v.time<0||T===null){warn(name+': '+r9Pair('مدخلات أو ضريبة ناقصة / غير صالحة','entrées ou impôt incomplets / invalides'));continue;}const annual=(+v.revenue)*(+v.margin)/100-(+v.revenue)*(+v.replacement)/100*(+v.replacementMargin)/100;let pv=0,remaining=+v.months/12,t=+v.time;while(remaining>0&&t<100){const part=Math.min(1,remaining);pv+=annual*part/(1+rate)**(t+part);remaining-=part;t+=part;}const a=-(+v.probability)/100*(pv+(+v.transition)/(1+rate)**(+v.time))*T;add(name,0,0,0,a,`−${v.probability}%×PV[( ${v.revenue}×${v.margin}% − ${v.revenue}×${v.replacement}%×${v.replacementMargin}% )×${v.months}/12 + ${v.transition}]×(1−${tax}%)`,'r9-risk',true,'oneoff');oneOff+=a;}
for(const v of s.drivers){if(!r9Applicable(v,s.tab))continue;if(v.enabled===false)continue;if(v.included){if(v.contractId)used.add(v.contractId);continue;}const type=v.type,name=v.sampleName?r9Pair(...r9DriverTypes.find(a=>a[0]===v.type).slice(1)):v.name||r9Pair(...r9DriverTypes.find(a=>a[0]===type).slice(1)),num=k=>+v[k],has=keys=>required(v,keys),estimated=v.estimated!==false;
if(!validPercent(v,['probability','margin'])){warn(name+': '+r9Pair('نسبة غير صالحة','pourcentage invalide'));continue;}
let eb=null,formula='',source='r9-kpmg';
if(['partner','pricing'].includes(type)&&has(['eligible','marginChange','annualCost'])){eb=num('eligible')*num('marginChange')/100-num('annualCost');formula=`${v.eligible}×${v.marginChange}%−${v.annualCost}`;source='r9-timar23';}
if(type==='governance'&&has(['saving','annualCost'])){eb=num('saving')-num('annualCost');formula=`${v.saving}−${v.annualCost}`;}
if(type==='audit'&&has(['repricedDebt','rateDrop','annualCost'])){const fin=num('repricedDebt')*num('rateDrop')/100;eb=-num('annualCost');formula=`ΔEBITDA=−${v.annualCost}; Δintérêts=${v.repricedDebt}×${v.rateDrop}%`;finance+=fin;const rn=T===null?null:fin*T;add(name+' · '+r9Pair('فائدة','intérêts'),rn,0,0,0,formula+'; ΔRN=économie intérêts×(1−T)','r9-audit',estimated);source='r9-audit';}
if(type==='keyperson'&&has(['probability','weeks','exposed','margin','replacementCost','time'])&&T!==null){const a=-num('probability')/100*(num('weeks')/52*num('exposed')*num('margin')/100+num('replacementCost'))*T/(1+rate)**num('time');add(name,0,0,0,a,`−${v.probability}%×(${v.weeks}/52×${v.exposed}×${v.margin}%+${v.replacementCost})×(1−${tax}%)/(1+${r.wacc}%)^${v.time}`,'r9-key',estimated,'oneoff');oneOff+=a;continue;}
if(type==='tms'&&has(['km','costKm','claims','annualCost'])){eb=num('km')*num('costKm')/1e6+num('claims')-num('annualCost');formula=`${v.km}×${v.costKm}/1000000+${v.claims}−${v.annualCost}`;source='r9-tms';}
if(['platform','certification'].includes(type)&&has(['probability','revenue','margin','annualCost'])){if(!v.contractId||used.has(v.contractId)){warn(name+': '+r9Pair('معرف العقد مفقود أو مستخدم؛ الأثر مستبعد','contrat sans identifiant ou déjà utilisé ; effet exclu'));continue;}used.add(v.contractId);eb=num('probability')/100*num('revenue')*num('margin')/100-num('annualCost');formula=`${v.probability}%×${v.revenue}×${v.margin}%−${v.annualCost}`;source=type==='certification'?'r9-atp':'r9-kpmg';}
if(type==='france'&&has(['standalone','synergy','years','integration','purchase','newDebt'])){if(y.france){warn(name+': '+r9Pair('فرنسا داخل الحسابات؛ استخدم محرك أثر غير مدرج فقط','France déjà consolidée ; saisir uniquement les effets non intégrés via un levier distinct'));continue;}if(num('years')<1||num('years')>50||num('newDebt')<0||num('newDebt')>num('purchase')){warn(name+': '+r9Pair('راجع مدة المنافع وتمويل الشراء','vérifier durée et financement'));continue;}let pv=0;for(let t=1;t<=num('years');t++)pv+=num('synergy')/(1+rate)**t;const a=num('standalone')+pv-num('integration')-num('purchase')+num('newDebt');newDebt+=num('newDebt');oneOff+=a;add(name,0,0,0,a,`${v.standalone}+Σ(${v.synergy}/(1+${r.wacc}%)^t,t=1..${v.years})−${v.integration}−${v.purchase}+${v.newDebt}; dette +${v.newDebt} déduite une fois`,'r9-synergy',estimated,'oneoff');continue;}
if(type==='custom'&&has(['deltaProfit','deltaEbitda','deltaFcff','equityPV'])){customRN+=num('deltaProfit');customEB+=num('deltaEbitda');customFC+=num('deltaFcff');oneOff+=num('equityPV');add(name,num('deltaProfit'),num('deltaEbitda'),num('deltaFcff'),num('equityPV'),`ΔRN=${v.deltaProfit}; ΔEBITDA=${v.deltaEbitda}; ΔFCFF=${v.deltaFcff}; A=${v.equityPV}`,source,estimated);continue;}
if(eb!==null)op(name,eb,formula,source,estimated);else warn(name+': '+r9Pair('حالة جاهزية فقط؛ لا أثر مالي حتى اكتمال المدخلات','état de préparation seul ; pas d’effet sans entrées financières complètes'));
}
const col=s.collection;if(col.route&&col.route!=='none'){if(required(col,['creditRevenue','days','time'])&&col.creditRevenue>=0&&col.days>=0&&col.time>=0){const cash=+col.creditRevenue*(+col.days)/365,a=col.route==='cash'?cash/(1+rate)**(+col.time):cash;if(col.route==='debt')collectionDebt=a;else oneOff+=a;add(r9Pair('تحرير نقد التحصيل','Cash libéré du recouvrement'),0,0,0,a,`${col.creditRevenue}×${col.days}/365`+(col.route==='cash'?`/(1+${r.wacc}%)^${col.time}`:' ; dette nette réduite une fois'),'r9-dcf',true,'oneoff');}else warn(r9Pair('أكمل حقول التحصيل؛ لم يحتسب','Recouvrement incomplet ; exclu'));}
const rn=N('profit'),eb=N('ebitda'),dep=N('depreciation'),cap=N('capex'),bfr=N('bfr'),debt=N('debt'),minor=N('minority'),assets=N('assets')??0;
const adjustedRN=rn===null?null:rn+(T===null?(operating+finance===0?0:null):(operating+finance)*T)+customRN;
const hasTax=T!==null||operating+finance===0;
const baseFC=[eb,dep,cap,bfr,T].some(v=>v===null)?null:(eb-dep)*T+dep-cap-bfr;
const fc=baseFC===null?null:baseFC+operating*T+customFC;
const canEquity=debt!==null&&minor!==null&&y.minorityConfirmed;
const adjustedDebt=debt===null?null:debt+newDebt-collectionDebt;
const pePre=rn!==null&&rn>0&&hasTax&&adjustedRN>0?adjustedRN*r.pe+oneOff-newDebt+collectionDebt+assets:null;
const ev=eb===null?null:(eb+operating+customEB)*r.ev;
const dcf=fc===null?null:r9DCF(fc,r.wacc,r.g,r.growth,r.n);
const methods={pe:pePre===null?null:pePre+deal.primary-deal.fees,ebitda:ev===null||!canEquity?null:ev-adjustedDebt-minor+oneOff+assets+deal.primary-deal.fees,dcf:dcf===null||!canEquity?null:dcf-adjustedDebt-minor+oneOff+assets+deal.primary-deal.fees};
if(r.wacc<=r.g||r.n<1||r.n>50||r.n%1)warn(r9Pair('DCF غير صالح: يشترط معدل الخصم أكبر من النمو النهائي ومدة صحيحة1–50 سنة','DCF invalide : WACC supérieur à g et durée entière1–50 ans'));
if((operating||finance)&&T===null)warn(r9Pair('أدخل الضريبة لتقييم آثار الربح','Saisir le taux fiscal pour valoriser les effets de résultat'));
const values=Object.values(methods).filter(v=>v!==null&&Number.isFinite(v));
const base=rn!==null&&rn>0?rn*r.pe+assets:null,bridge=base===null?[]:[{name:r9Pair('قبل الإجراءات','Avant actions'),start:0,end:base,formula:`${rn}×${r.pe}+${assets}`,source:'r9-timar',type:'base'}];let current=base;
if(base!==null){for(const e of effects){const delta=(e.rn??0)*r.pe+e.a-(e.source==='r9-synergy'?(s.drivers.find(v=>(v.name||r9Pair(...r9DriverTypes.find(a=>a[0]===v.type).slice(1)))===e.name)?.newDebt||0):0);bridge.push({...e,start:current,end:current+delta,delta});current+=delta;}bridge.push({name:r9Pair('الزيادة − المصاريف','Émission − frais'),start:current,end:current+deal.primary-deal.fees,delta:deal.primary-deal.fees,formula:`${deal.primary}−${deal.fees}`,source:'model',type:'issuance'});current+=deal.primary-deal.fees;bridge.push({name:r9Pair('بعد الزيادة','Post-money'),start:0,end:current,formula:'Σ colonnes',source:'model',type:'total'});}
return {invalid:false,y,effects,warnings,methods,values,rn,adjustedRN:hasTax?adjustedRN:null,eb:eb===null?null:eb+operating+customEB,fc,baseFC,ev,dcf,debt:adjustedDebt,bridge,pePre,required:r.pe>0?(deal.target-deal.primary+deal.fees-oneOff+newDebt-collectionDebt-assets)/r.pe:null,effective:rn>0&&pePre!==null?pePre/rn:null};
}
let r9Traces=[];
function r9TraceButton(v,formula,source='r9-timar',suffix=''){const i=r9Traces.push({formula,source})-1;return '<button class="r9-number" data-r9-trace="'+i+'">'+(v===null||!Number.isFinite(v)?r9Pair('غير مدخلة / غير متاحة','Non renseigné / indisponible'):fmt(v)+suffix)+'</button>';}
function r9Update(){if(!$('r9-results'))return;const s=r10EffectiveState(r9State),y=s.tab==='projection'?s.projection:s.years.find(y=>y.year===s.selected)||s.years[0],r=r9Calculate(y,s);r9Traces=[];
if(r.invalid){r10SimpleResults(y,r);$('r9-results').innerHTML='<p role="alert">'+r.warnings.map(esc).join('<br>')+'</p>';r9Draw(y,null);return;}
const estLabel=y.status==='estimate'||s.tab==='projection'||r.effects.some(e=>e.estimated)?r9Pair('تقدير · افتراضات ومدخلات الحاسبة','Estimation · hypothèses et entrées du simulateur'):r9Pair('تقدير حسابي على المدخلات الفعلية','Estimation calculée sur les réalisations');
const pct=(v,b)=>v===null||b===null||b<=0?null:v/b*100;const rev=r9Number(y.revenue),prev=s.years.find(v=>v.year===y.year-1),hom=prev&&prev.months===12&&y.months===12&&prev.currency===y.currency&&prev.scope===y.scope&&prev.status!=='estimate'&&y.status!=='estimate';
let growth=r9Pair('أضف سنة مقارنة متجانسة مكتملة','Ajouter un exercice comparable complet'),profitGrowth=growth;
if(hom&&r9Number(prev.revenue)>0&&rev!==null)growth=fmt((rev/prev.revenue-1)*100)+'%';
if(hom&&r9Number(prev.profit)!==null&&r.rn!==null){if(prev.profit>0)profitGrowth=fmt((r.rn/prev.profit-1)*100)+'%';else if(r.rn>0)profitGrowth=r9Pair('عودة إلى الربحية','Retour au bénéfice')+' · Δ'+fmt(r.rn-prev.profit);else profitGrowth='Δ'+fmt(r.rn-prev.profit)+' MDH';}
const methodNames={pe:r9Pair('طريقة الربح','Méthode P/E'),ebitda:r9Pair('طريقة EBITDA','Méthode EBITDA'),dcf:r9Pair('التدفقات المخصومة','Flux actualisés')};
const selected=r.methods.pe??r.methods.ebitda??r.methods.dcf,V=selected===null?null:selected+s.deal.fees,shares=V===null?null:r9Share(V,s.deal),targetShares=r9Share(s.deal.target,s.deal);
const card=(a,f,v,formula,source='r9-timar',suffix='')=>'<article class="kpi"><span>'+r9Pair(a,f)+'</span>'+r9TraceButton(v,formula,source,suffix)+'<small>'+estLabel+'</small></article>';
let html='<h3>'+r9Pair('نتائج السنة المحددة','Résultats de l’exercice sélectionné')+' '+(y.year||2030)+'</h3><p class="estimate">'+estLabel+' · '+esc(y.currency||'MAD')+' · '+r9Pair(y.scope==='consolidated'?'حسابات موحدة فعلية':'MA France Trans المغربية',y.scope==='consolidated'?'Comptes réellement consolidés':'MA France Trans au Maroc')+'</p><div class="kpi-grid">'+card('هامش الربح','Marge nette',pct(r.rn,rev),`RN ${r.rn} / CA ${rev} ×100`,'model','%')+card('هامش EBITDA','Marge EBITDA',pct(r9Number(y.ebitda),rev),`EBITDA ${y.ebitda} / CA ${rev} ×100`,'model','%')+'<article class="kpi"><span>'+r9Pair('نمو المبيعات المنشور','Croissance publiée du CA')+'</span><strong>'+growth+'</strong><small>'+r9Pair('سنتان كاملتان متتاليتان بنفس النطاق والعملة','Deux exercices consécutifs complets, même périmètre et devise')+'</small></article><article class="kpi"><span>'+r9Pair('نمو الربح','Croissance du RN')+'</span><strong>'+profitGrowth+'</strong></article>'+card('مضاعف السوق','Multiple de marché',s.refs.pe,'M sélectionné ; '+s.refs.source)+card('المضاعف الفعلي بعد المحركات','Multiple effectif après leviers',r.effective,`Epre ${r.pePre} / RN₀ ${r.rn}`)+card('الربح المعدل','RN ajusté',r.adjustedRN,`RN₀ ${r.rn} + ΣΔRN après impôt`)+card('FCFF المعدل','FCFF ajusté',r.fc,'(EBITDA−amortissements)×(1−T)+amortissements−Capex−ΔBFR+ΣΔFCFF','r9-dcf')+'</div>';
if(y.france&&r9Number(y.comparableRevenue)>0&&rev!==null)html+='<p>'+r9Pair('نمو المبيعات على أساس ثابت','Croissance à périmètre constant')+': '+fmt((rev/y.comparableRevenue-1)*100)+'% · '+r9Pair('تقدير وفق المبيعات المقارنة المدخلة','estimation selon CA comparable saisi')+'</p>';
if(r9Number(y.largest)>=10)html+='<p class="r9-notice">'+r9Pair('عتبة الإفصاح المغربي: أكبر عميل يبلغ10% أو أكثر. يلزم بيان الاسم والحصة وآجال السداد.','Seuil de déclaration marocain : client ≥10 %. Documenter identité, part et délais de paiement.')+sourceLinks(['r9-disclosure'])+'</p>';
html+='<div class="kpi-grid">'+Object.entries(r.methods).map(([k,v])=>card(methodNames[k],methodNames[k],v,k==='pe'?`(${r.adjustedRN} × ${s.refs.pe}) + ΣA + actifs + ${s.deal.primary} − ${s.deal.fees}`:`EV ${k==='dcf'?r.dcf:r.ev} − dette ${r.debt} − NCI ${y.minority} + ΣA + actifs + ${s.deal.primary} − ${s.deal.fees}`,k==='dcf'?'r9-dcf':'r9-timar')).join('')+'</div>';
if(!y.minorityConfirmed||r9Number(y.debt)===null)html+='<p>'+r9Pair('قيمة المنشأة فقط؛ أدخل صافي الدين وأكد الأقلية لتحويلها إلى أسهم.','Valeur d’entreprise seule ; saisir la dette nette et confirmer les minoritaires pour obtenir les capitaux propres.')+' EBITDA: '+r9TraceButton(r.ev,`${r.eb}×${s.refs.ev}`)+' · DCF: '+r9TraceButton(r.dcf,'DCF(FCFF,WACC,g,croissance,n)','r9-dcf')+'</p>';
if(r.values.length>1)html+='<div class="kpi-grid">'+card('نطاق الطرق المتاحة: أدنى','Méthodes disponibles : minimum',r.values.length?Math.min(...r.values):null,'min(P/E, EBITDA, DCF disponibles)')+card('نطاق الطرق المتاحة: أعلى','Méthodes disponibles : maximum',r.values.length?Math.max(...r.values):null,'max(P/E, EBITDA, DCF disponibles)')+card(selected!==null&&selected>s.deal.target?'فائض عن الهدف':'فجوة القيمة السوقية',selected!==null&&selected>s.deal.target?'Excédent sur objectif':'Écart de valeur',selected===null?null:Math.abs(s.deal.target-selected),`objectif ${s.deal.target} − Epost ${selected} ; financement distinct`)+card('الربح المعدل المطلوب','RN ajusté requis',r.required,`(objectif−P+F−ΣA−actifs)/M`)+card('فجوة الربح','Écart de résultat',r.adjustedRN===null?null:r.required-r.adjustedRN,`RN requis ${r.required} − RN* ${r.adjustedRN}`)+'</div><p>'+r9Pair('مرجع الفجوة والملكية: أول طريقة متاحة، بأولوية الربح ثم EBITDA ثم DCF. نطاق الطرق ليس تجميعا للنتائج.','Écart et capital : première méthode disponible, priorité P/E puis EBITDA puis DCF. La fourchette ne cumule pas les méthodes.')+'</p>';
html+='<h3>'+r9Pair('توزيع الحصيلة والملكية','Produit de l’offre et répartition du capital')+'</h3><div class="kpi-grid">'+card('صافي النقد الداخل للشركة','Produit net pour la société',s.deal.primary-s.deal.fees,`P ${s.deal.primary} − F ${s.deal.fees}`,'model')+card('نقد بيع المساهم قبل الضرائب','Cession au fondateur avant impôts',s.deal.secondary,'S ; hors flux société','model')+card('حصة المؤسس عند التقييم الناتج','Fondateur à la valeur calculée',shares?.founder??null,`[h×(${V}−${s.deal.primary})−${s.deal.secondary}]/${V}×100`,'model','%')+card('حصة المؤسس عند الهدف','Fondateur à l’objectif',targetShares?.founder??null,`[h×(${s.deal.target}−${s.deal.primary})−${s.deal.secondary}]/${s.deal.target}×100`,'model','%')+'</div>';
if((selected!==null&&!shares)||!targetShares)html+='<p class="calc-error" role="alert">'+r9Pair('الصفقة غير قابلة للتنفيذ بهذه المدخلات','Cession incompatible avec les titres détenus')+'</p>';
const rows=[['founder',r9Pair('المساهم المؤسس','Actionnaire fondateur'),s.deal.holding-s.deal.franceShare-s.deal.investorShare],['france',r9Pair('مالكو فرنسا','Apporteurs France'),s.deal.franceShare],['investor',r9Pair('مستثمر قبل الطرح','Investisseur pré-IPO'),s.deal.investorShare],['other',r9Pair('مساهمون آخرون','Autres actionnaires'),100-s.deal.holding],['public',r9Pair('الجمهور','Public'),0]].filter(([k,,b])=>k!=='france'||(s.franceEnabled&&b>0));
html+='<div class="table-scroll"><table><thead><tr><th>'+r9Pair('المساهم','Actionnaire')+'</th><th>'+r9Pair('قبل %','Avant %')+'</th><th>'+r9Pair('بعد %','Après %')+'</th><th>'+r9Pair('عند الهدف %','À l’objectif %')+'</th></tr></thead><tbody>'+rows.map(([k,n,b])=>'<tr><td>'+n+'</td><td>'+fmt(b)+'</td><td>'+(shares?fmt(shares[k]):'—')+'</td><td>'+(targetShares?fmt(targetShares[k]):'—')+'</td></tr>').join('')+'</tbody></table></div>';
html+='<h3>'+r9Pair('سجل الأثر والجاهزية','Registre des effets et préparation')+'</h3><p>'+s.drivers.filter(v=>r9Applicable(v)&&v.type!=='france').map(v=>esc((v.sampleName?null:v.name)||r9Pair(...r9DriverTypes.find(t=>t[0]===v.type).slice(1)))+': '+r9Pair('الحالة','état')+' '+esc(r9Pair(({unknown:'غير موثق',planned:'مخطط · تقدير',yes:'نعم',no:'لا'})[v.status||'unknown'],({unknown:'Non documenté',planned:'Prévu · estimation',yes:'Oui',no:'Non'})[v.status||'unknown']))+(v.evidence?' · '+(/^https?:\/\//.test(v.evidence)?'<a href="'+esc(v.evidence)+'" target="_blank" rel="noopener">'+r9Pair('الدليل','Preuve')+'</a>':esc(v.evidence)):'')+(v.included?' · '+r9Pair('ضمن الحسابات؛ لا يضاف','déjà inclus ; exclu des ajouts'):'')).join('<br>')+'</p><div class="table-scroll"><table><thead><tr><th>'+r9Pair('الإجراء','Action')+'</th><th>ΔRN</th><th>ΔEBITDA</th><th>A (PV)</th><th>'+r9Pair('المعادلة والمصدر','Formule et source')+'</th></tr></thead><tbody>'+r.effects.map(e=>'<tr><td>'+esc(e.name)+'<br>'+r9Pair(e.estimated?'تقدير':'مدخل موثق',e.estimated?'Estimation':'Entrée documentée')+'</td><td>'+r9TraceButton(e.rn,e.formula,e.source)+'</td><td>'+r9TraceButton(e.eb,e.formula,e.source)+'</td><td>'+r9TraceButton(e.a,e.formula,e.source)+'</td><td><code>'+esc(e.formula)+'</code>'+sourceLinks([e.source])+'</td></tr>').join('')+'</tbody></table></div>';
if(r.warnings.length)html+='<div class="r9-notice" role="status">'+r.warnings.map(w=>'<p>'+esc(w)+'</p>').join('')+'</div>';
$('r9-results').innerHTML=html;r10SimpleResults(y,r);r9Draw(y,r,shares);brandPage();r10CompareFrance(y);}
function r9Draw(y,r,shares){r9Charts.forEach(c=>c.destroy());r9Charts=[];if(!window.Chart)return;const make=(id,type,labels,datasets,options={})=>{const c=new Chart($(id),{type,data:{labels,datasets},options:{responsive:true,maintainAspectRatio:false,animation:false,plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:ctx=>ctx.dataset.label+': '+(Array.isArray(ctx.raw)?fmt(ctx.raw[1]-ctx.raw[0]):fmt(ctx.raw))+' MDH'}}},...options}});r9Charts.push(c);return c;};
const annual=[...r9State.years,...(r9Number(r9State.projection.revenue)!==null?[{...r9State.projection,year:2030,status:'estimate'}]:[])].sort((a,b)=>a.year-b.year);const labels=annual.map(v=>v.year+' · '+r9Pair(v.status==='estimate'?'تقدير':'فعلي',v.status==='estimate'?'estimé':'réalisé'));
const sets=[{label:label('revenue'),data:annual.map(v=>v.currency==='MAD'?r9Number(v.revenue):null),backgroundColor:annual.map(v=>v.status==='estimate'?'#91addc':'#173d90'),yAxisID:'y'},{type:'line',label:label('profit'),data:annual.map(v=>v.currency==='MAD'?r9Number(v.profit):null),borderColor:'#0c806a',backgroundColor:'#0c806a',yAxisID:'y1',pointRadius:5}];if(r9State.showEbitda)sets.push({type:'line',label:'EBITDA',data:annual.map(v=>v.currency==='MAD'?r9Number(v.ebitda):null),borderColor:'#d42635',yAxisID:'y1'});
make('r9-annual','bar',labels,sets,{scales:{y:{beginAtZero:true,title:{display:true,text:'CA · MDH'}},y1:{position:'right',grid:{drawOnChartArea:false},title:{display:true,text:'RN / EBITDA · MDH'}}},plugins:{legend:{position:'bottom'},tooltip:{callbacks:{title:items=>{const v=annual[items[0].dataIndex];return `${v.year} · ${v.scope} · ${v.currency} · ${v.status}`;},label:ctx=>ctx.dataset.label+': '+fmt(ctx.raw)+' MDH'}}}});
const live=data.valuation2030.map(m=>r9Calculate({...r9Model(m),assets:0},r9State));make('r9-live-scenarios','bar',data.valuation2030.map(m=>tr(m.title)),['pe','ebitda','dcf'].map((k,i)=>({label:['P/E','EBITDA','DCF'][i],data:live.map(v=>v.methods?.[k]??null),backgroundColor:['#173d90','#91addc','#0c806a'][i]})).concat([{type:'line',label:r9Pair('هدف الإدارة','Objectif Direction'),data:live.map(()=>r9State.deal.target),borderColor:'#d42635',borderDash:[6,4],pointRadius:0}]),{scales:{y:{beginAtZero:true,title:{display:true,text:'MDH'}}}});
const b=r?.bridge||[];make('r9-waterfall','bar',b.map(v=>v.name),[{label:r9Pair('أثر القيمة','Effet valeur'),data:b.map(v=>[v.start,v.end]),backgroundColor:b.map(v=>['base','total'].includes(v.type)?'#173d90':v.end>=v.start?'#0c806a':'#d42635'),borderSkipped:false}],{onClick:(_,els)=>{if(els.length){const v=b[els[0].index];r9ShowTrace({formula:v.formula+'; Δ = '+fmt(v.end-v.start)+' MDH; '+r9Pair('نوع الأثر','Type')+': '+(v.type||'recurring'),source:v.source});}},scales:{x:{ticks:{maxRotation:60}},y:{beginAtZero:true}},plugins:{legend:{display:false},tooltip:{callbacks:{label:ctx=>{const v=b[ctx.dataIndex];return v.name+': Δ'+fmt(v.end-v.start)+' · '+fmt(v.end)+' MDH';}}}}});
const ownKeys=['founder',...(r9State.franceEnabled&&r9State.deal.franceShare>0?['france']:[]),'investor','other','public'];const ownLabels={founder:r9Pair('المساهم المؤسس','Fondateur'),france:r9Pair('مالكو الشركة الفرنسية','Propriétaires français'),investor:r9Pair('مستثمر سابق','Pré-IPO'),other:r9Pair('آخرون','Autres'),public:r9Pair('الجمهور','Public')};make('r9-ownership','doughnut',ownKeys.map(k=>ownLabels[k]),[{data:shares?ownKeys.map(k=>shares[k]):[],backgroundColor:['#173d90','#8ea6d1','#d5b268','#96a2b2','#d42635']}],{plugins:{legend:{position:'bottom'},tooltip:{callbacks:{label:ctx=>ctx.label+': '+fmt(ctx.raw)+'%'}}}});}
function r9ShowTrace(t){const y=r9State.tab==='projection'?r9State.projection:r9State.years.find(v=>v.year===r9State.selected);$('r9-trace-body').innerHTML='<h3>'+r9Pair('تتبع الرقم','Traçabilité')+'</h3><p class="estimate">'+r9Pair('تقدير حسابي','Estimation calculée')+' · '+(y.year||2030)+'</p><pre>'+esc(t.formula)+'</pre><details open><summary>'+r9Pair('المدخلات والسنة','Entrées et exercice')+'</summary><pre>'+esc(JSON.stringify({year:y,refs:r9State.refs,deal:r10EffectiveState(r9State).deal,drivers:r10EffectiveState(r9State).drivers,contracts:r9State.contracts.filter(v=>r9Applicable(v)),customers:r9State.customers.filter(v=>r9Applicable(v)),collection:r9State.collection},null,2))+'</pre></details>'+sourceLinks([t.source]);$('r9-trace').showModal();}
function r9Sample(){r9State.projection={...r9Model(data.valuation2030[1]),scope:'social',close:'2030-12-31',assets:0,largest:40,topFive:60,contracted:65,guaranteed:40,term:36,notice:3,france:false,intragroup:0};r9State.tab='projection';r9State.refs={...r9Initial().refs};r9State.drivers=[...r9State.drivers.filter(v=>v.scope==='actual'),{scope:'projection',type:'partner',sampleName:'partner',name:r9Pair('تحسين هامش الشركاء','Gain de marge partenaires'),status:'planned',estimated:true,eligible:243,marginChange:1,annualCost:0,enabled:false,included:false,evidence:study.sources['r9-timar23'].url},{scope:'projection',type:'pricing',sampleName:'pricing',name:r9Pair('تسعير المحفظة المباشرة المستقلة','Prix portefeuille direct distinct'),status:'planned',estimated:true,eligible:30,marginChange:3,annualCost:0,enabled:false,included:false,evidence:study.sources['r9-timar23'].url}];r9State.contracts=r9State.contracts.filter(v=>v.scope==='actual');r9State.customers=r9State.customers.filter(v=>v.scope==='actual');r9State.collection={};r9State.deal={...r9Initial().deal};r9Save();r9Render();}
function r9Bind(){
 $('r10-advanced').ontoggle=e=>{r9State.advancedOpen=e.target.open;};
 $('r10-france-drawer').querySelector('summary').onclick=()=>{if($('r10-france-drawer').open&&r9State.franceEnabled){r9State.franceEnabled=false;r10RenderFranceForm();r9Update();}};
 $('r10-france-drawer').ontoggle=e=>{if(!e.target.open&&r9State.franceEnabled){r9State.franceEnabled=false;r10RenderFranceForm();r9Update();}};
const root=$('sections');root.oninput=e=>{const el=e.target,g=el.dataset.r9Group,k=el.dataset.key;if(!g)return;let obj;if(g==='year')obj=r9State.tab==='projection'?r9State.projection:r9State.years.find(v=>v.year===r9State.selected);else if(g.startsWith('driver:'))obj=r9State.drivers[+g.split(':')[1]];else if(g.startsWith('contract:'))obj=r9State.contracts[+g.split(':')[1]];else if(g.startsWith('customer:'))obj=r9State.customers[+g.split(':')[1]];else obj=r9State[g];if(!obj)return;obj[k]=['included','minorityConfirmed','france','estimated','enabled'].includes(k)?el.value==='yes':el.type==='number'?r9Number(el.value):el.value;r9Save();r9Update();};root.onchange=e=>{if(e.target.id==='r10-enable-france'){r9State.franceEnabled=e.target.checked&&$('r10-france-drawer').open;if(r9State.franceEnabled){r9State.tab='projection';if(!r9State.projection.year)r9State.projection={...r9Model(data.valuation2030[1]),scope:'social',assets:0};}r10RenderFranceForm();r9Render();return;}if(e.target.id==='r9-show-ebitda'){r9State.showEbitda=e.target.checked;r9Save();r9Update();}};root.onclick=e=>{const trace=e.target.closest('[data-r9-trace]');if(trace){r9ShowTrace(r9Traces[+trace.dataset.r9Trace]);return;}if(e.target.id==='r9-close-trace'){$('r9-trace').close();return;}const tab=e.target.closest('#r9-tabs button');if(tab){r9State.tab=tab.dataset.value;if(r9State.tab==='actual')r9State.franceEnabled=false;r9Save();r9Render();return;}const b=e.target.closest('[data-r9-action]');if(!b)return;const a=b.dataset.r9Action,i=+b.dataset.index;
if(a==='sample'){r9State.franceEnabled=false;r9Sample();return;}if(a==='addFrance'){r9State.drivers.push({scope:'projection',type:'france',status:'planned',estimated:true,included:false});r9Save();r9Render();return;}if(a==='clearSample'){r9State.projection={};r9State.drivers=r9State.drivers.filter(v=>v.scope==='actual');r9State.contracts=r9State.contracts.filter(v=>v.scope==='actual');r9State.customers=r9State.customers.filter(v=>v.scope==='actual');r9State.collection={};}
if(a==='year')r9State.selected=+b.dataset.year;
if(a==='addYear'){const next=Math.max(...r9State.years.map(v=>v.year))+1;r9State.years.push(r9EmptyYear(next));r9State.selected=next;}
if(a==='addDriver')r9State.drivers.push({scope:r9State.tab,type:$('r9-new-driver').value,status:'unknown',estimated:true,included:false});
if(a==='removeDriver')r9State.drivers.splice(i,1);
if(a==='up'&&i>0)[r9State.drivers[i-1],r9State.drivers[i]]=[r9State.drivers[i],r9State.drivers[i-1]];
if(a==='down'&&i<r9State.drivers.length-1)[r9State.drivers[i],r9State.drivers[i+1]]=[r9State.drivers[i+1],r9State.drivers[i]];
if(a==='addContract')r9State.contracts.push({scope:r9State.tab});if(a==='addCustomer')r9State.customers.push({scope:r9State.tab});if(a==='removeContract')r9State.contracts.splice(i,1);if(a==='removeCustomer')r9State.customers.splice(i,1);r9Save();r9Render();};}
function r9Init(){const models=data.valuation2030.map(r9Model);baseChart('r9-scenarios','bar',models.map(m=>tr(m.title)),[{label:'P/E · '+r9Pair('تقدير','Estimation'),data:models.map(m=>m.profit*11+15),backgroundColor:'#173d90'},{label:'EBITDA · '+r9Pair('تقدير','Estimation'),data:models.map(m=>m.ebitda*2433.6/336.9-m.debt+15),backgroundColor:'#819bc9'},{label:'DCF · '+r9Pair('تقدير','Estimation'),data:models.map(m=>r9DCF(m.fcff,10.5,2.5,m.growth,5)-m.debt+15),backgroundColor:'#0c806a'},{type:'line',label:r9Pair('هدف الإدارة','Objectif Direction'),data:[200,200,200],borderColor:'#d42635',borderDash:[6,4],pointRadius:0}],{scales:{y:{beginAtZero:true,title:{display:true,text:'MDH'}}}});r9Render();}

$('language').addEventListener('click',()=>{language=language==='ar'?'fr':'ar';render();});
$('to-top').addEventListener('click',()=>window.scrollTo({top:0,behavior:'smooth'}));
window.addEventListener('scroll',()=>{const max=document.documentElement.scrollHeight-innerHeight;$('progress').style.width=(max>0?scrollY/max*100:0)+'%';$('to-top').hidden=scrollY<800;},{passive:true});
try {
 const responses=await Promise.all([fetch('content.json?v=20261204-r10'),fetch('datasets.json?v=20261204-r10')]);
 if(responses.some(r=>!r.ok))throw Error('content');
 [study,data]=await Promise.all(responses.map(r=>r.json()));
 render();
} catch {
 $('loading').textContent=language==='ar'?'تعذر تحميل الدراسة. حدّث الصفحة لإعادة المحاولة.':'Chargement impossible. Actualisez la page pour réessayer.';
}
