import {B,brands,sources,platforms,langNames,quickReplies,emailDrafts,europeanExchanges,carrierBio,carrierOffers,inquiryTM,inquiryEU} from './data.js?v=20261205-review1';
import {defaults,parseAmount,calculate} from './calculator.mjs?v=20261205-1';

let lang = new URL(location.href).searchParams.get('lang') === 'fr' ? 'fr' : 'ar';
let logos = {};
let draftId = 0;
const draftStore = new Map();
const calcValues = {...defaults};
const decisionKey = 'maft-presence-review-v1';
let decisions = [];
try { const saved=JSON.parse(localStorage.getItem(decisionKey)); if(Array.isArray(saved)) decisions=saved.filter(n=>Number.isInteger(n)&&n>=0&&n<8); } catch {}
const esc = s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const T = v=>typeof v==='object' && v!==null ? (v[lang]??'') : v;
const tr = (ar,fr)=>lang==='ar'?ar:fr;
const fmt = n=>new Intl.NumberFormat('en-US',{maximumFractionDigits:2}).format(n);
const text = v=>esc(T(v));
const note = v=>`<p class="fine">${text(v)}</p>`;
const badge = (v,cls='')=>`<span class="badge ${cls}">${text(v)}</span>`;

function identity(id,cls='') {
  const name=brands[id]??id;
  const file=id==='maft'?'logo-officiel.jpeg':logos[id]?.file;
  return `<span data-brand="${esc(id)}" class="entity ${id==='maft'?'company-entity':''} ${(['datareportal','timocom'].includes(id)||logos[id]?.background==='dark')?'white-mark':''} ${cls}">${file?`<img src="assets/${esc(file)}" alt="" width="72" height="30" loading="lazy">`:''}<span>${esc(name)}</span></span>`;
}
function refs(ids) {
  return `<div class="refs">${ids.map(id=>{
    const s=sources.find(s=>s.id===id); if(!s)return '';
    return `<a href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" title="${text(s.title)}">${identity(s.brand,'small')}<span class="external" aria-hidden="true">↗</span><span class="sr-only">${text(s.title)}</span></a>`;
  }).join('')}</div>`;
}
function detail(id,title,body,open=false) {
  return `<details class="detail" id="${id}"${open?' open':''}><summary>${text(title)}</summary><div class="detail-body">${body}</div></details>`;
}
function table(head,rows,compact=false) {
  return `<div class="table-wrap ${compact?'compact':''}" tabindex="0" role="region" aria-label="${text(head[0])}"><table><thead><tr>${head.map(h=>`<th scope="col">${text(h)}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i===0?`<th scope="row">${c}</th>`:`<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
}
function section(id,n,title,subtitle,body) {
  return `<section class="plan-section" id="${id}" aria-labelledby="${id}-title"><div class="section-head"><span class="section-number" aria-hidden="true">${n}</span><div><h2 id="${id}-title">${text(title)}</h2>${subtitle?`<p class="fine">${text(subtitle)}</p>`:''}</div></div>${body}</section>`;
}

function draft(copy,preferred,showCount=false) {
  const id='draft-'+(++draftId);
  const all=Object.keys(copy).filter(k=>lang!=='fr'||k!=='ar');
  const languages=all.length?all:['fr'];
  const selected=languages.includes(preferred)?preferred:languages.includes(lang)?lang:languages[0];
  draftStore.set(id,{copy,selected});
  return `<div class="draft" id="${id}">${languages.length>1?`<div class="draft-tabs" role="tablist" aria-label="${tr('لغة النص المقترح','Langue du texte proposé')}">${languages.map(k=>`<button type="button" role="tab" id="${id}-tab-${k}" aria-controls="${id}-panel" data-draft="${id}" data-locale="${k}" aria-selected="${selected===k}" tabindex="${selected===k?0:-1}">${text(langNames[k])}</button>`).join('')}</div>`:''}<div class="draft-content" role="${languages.length>1?'tabpanel':'group'}" id="${id}-panel" ${languages.length>1?`aria-labelledby="${id}-tab-${selected}"`:''} lang="${selected}" dir="${selected==='ar'?'rtl':'ltr'}">${esc(copy[selected]??'')}</div><div class="draft-bar"><small data-count="${id}">${showCount?tr(fmt((copy[selected]??'').length)+' حرف',fmt((copy[selected]??'').length)+' caractères'):tr('مسودة للاعتماد','Proposition à valider')}</small><button class="copy-button" type="button" data-copy="${id}">${tr('نسخ النص','Copier le texte')}</button></div></div>`;
}
const fieldLabels={
 languages:B('اللغات','Langues'),coverText:B('نص الغلاف','Texte de couverture'),action:B('الإجراء الرئيسي','Action principale'),profile:B('صورة الحساب','Photo de profil'),dimensions:B('المقاس','Dimensions'),safeArea:B('مساحة مركزية محافظة','Zone centrale conservatrice'),cover:B('الغلاف','Couverture'),data:B('البيانات المطلوبة','Informations à valider'),general:B('البريد العام','Contact général'),commercial:B('القسم التجاري','Service commercial'),management:B('الإدارة','Direction'),eligibility:B('شرط القبول','Condition d’admission')
};
function photoCaption(n){return tr('الصورة '+n+' · من الصور المرفقة','Photo '+n+' · photo fournie');}
function photoAlt(n){return tr('شاحنات MA France Trans · الصورة '+n,'Camions MA France Trans · photo '+n);}
function postCards(posts,preferred,hasTags=true) {
  return `<div class="posts">${posts.map((p,i)=>`<article class="post">${p.photo?`<figure class="post-figure ${p.type==='vertical'?'vertical':''}"><img src="assets/photo-${p.photo}.jpg" alt="${photoAlt(p.photo)}" width="1600" height="1200" loading="lazy"><figcaption>${photoCaption(p.photo)}${p.type==='video'?' · '+tr('معاينة فيديو','Aperçu vidéo'):''}</figcaption></figure>`:''}${p.sequence?`<p class="sequence">${tr('تسلسل الصور المقترح: ','Séquence de photos proposée : ')}<bdi>${p.sequence.join(' · ')}</bdi> · ${tr('تقدير: ','Estimation : ')}<bdi>${p.duration}</bdi></p>`:''}<div class="post-content"><h4><span class="post-number">0${i+1}</span>${text(p.title)}</h4>${draft(p.copy,preferred)}${hasTags&&p.tags?`<p class="hashtags">${esc(p.tags[lang]??p.tags.fr??'')}</p>`:''}</div></article>`).join('')}</div>`;
}
function platformExtra(p) {
  if(p.extra==='website')return detail('site-structure',B('هيكل الموقع ونموذج طلب النقل','Structure du site et demande de transport'),
    table([B('الصفحة','Page'),B('المسار المقترح','Chemin proposé')],[
      [tr('الرئيسية','Accueil'),'/'],[tr('عن الشركة','Entreprise'),'/entreprise/'],[tr('خدمات النقل','Services de transport'),'/services/'],[tr('وجهات النقل','Destinations'),'/destinations/'],[tr('حمولات العودة','Fret retour'),'/fret-retour/'],[tr('طلب عرض نقل','Demande de devis'),'/devis/'],[tr('التواصل','Contact'),'/contact/'],[tr('الخصوصية والإشعارات القانونية','Mentions légales et confidentialité'),'/mentions-legales/']
    ].map(([a,b])=>[esc(a),`<code dir="ltr">${b}</code>`]))+
    `<p class="fine">${tr('مسارات مستقلة: /fr/ و/ar/ و/es/ و/en/، مع hreflang. يطلب النموذج اسم الشركة ووسيلة الاتصال ومكان التحميل والتسليم والتاريخ ونوع الحمولة والوزن وعدد الطبليات ودرجة الحرارة المطلوبة.','Chemins distincts : /fr/, /ar/, /es/ et /en/, avec hreflang. Le formulaire recueille le nom de l’entreprise, les coordonnées, les lieux et la date, la marchandise, le poids, le nombre de palettes et la température requise.')}</p>`+refs(['languages']));
  if(p.extra==='youtube')return `<div class="callout">${tr('تحدد المنصة المنطقة الآمنة 1235 × 338 عند الحد الأدنى 2048 × 1152. نقترح إبقاء هذه المساحة في مركز غلاف 2560 × 1440 أيضا، كخيار تصميم محافظ، ثم مراجعة العرض على الهاتف والحاسوب والتلفزيون.','La plateforme définit une zone de 1235 × 338 au minimum de 2048 × 1152. Nous proposons de conserver cette zone au centre d’une bannière de 2560 × 1440, par prudence, puis de vérifier le rendu sur mobile, ordinateur et téléviseur.')}</div>`;
  if(p.extra==='instagram')return `<p class="fine">${tr('الأقسام البارزة المقترحة: الخدمات · الوجهات · التواصل. تعرض الصور الحقيقية كتصور لترتيب الصفحة؛ لا غلاف عام.','Rubriques proposées : Services · Destinations · Contact. Les photos réelles illustrent l’ordre de la page ; aucune bannière générale.')}</p>`;
  if(p.extra==='whatsapp')return detail('whatsapp-replies',B('رسالة الترحيب والردود السريعة','Message d’accueil et réponses rapides'),
    `<h4 class="mini-heading">${tr('رسالة الترحيب','Message d’accueil')}</h4>`+draft({ar:'مرحبا بكم في MA France Trans.\nلدراسة طلب النقل، نرجو تزويدنا بمكان التحميل والوجهة والتاريخ المطلوب ونوع البضاعة.',fr:'Bonjour, bienvenue chez MA France Trans.\nPour votre demande de transport, merci de nous indiquer le lieu de chargement, la destination, la date prévue et le type de marchandise.'})+
    quickReplies.map(([code,title,copy])=>`<h4 class="mini-heading">${text(title)} <code dir="ltr">/${code}_${lang}</code></h4>${draft(copy)}`).join('')+
    `<p class="fine">${tr('يحفظ اختصار منفصل لكل لغة، مثل /devis_ar و/devis_fr.','Enregistrer un raccourci par langue, par exemple /devis_ar et /devis_fr.')}</p>`);
  if(p.extra==='email')return `<h4 class="mini-heading">${tr('التوقيع المقترح','Signature proposée')}</h4><div class="signature"><img src="assets/logo-officiel.jpeg" alt="MA France Trans" width="130" height="40"><div><b>MA FRANCE TRANS</b><br>${tr('الإدارة','La Direction')}<br>${tr('النقل البري الدولي والمبرّد','Transport routier international et frigorifique')}<br>Kénitra, Maroc<br><span class="muted">${tr('[البريد] · [الهاتف] · [الموقع]','[E-MAIL] · [TÉLÉPHONE] · [SITE WEB]')}</span></div></div>`+
    detail('email-drafts',B('أول 3 مراسلات مقترحة','Les 3 premiers messages proposés'),postCards(emailDrafts,lang,false)+note(B('تختتم المراسلات بتوقيع القسم التجاري. يرفق الملف التعريفي عند الحاجة وبعد اعتماده.','Terminer les messages avec la signature du service commercial. Joindre la présentation de l’entreprise si utile, après validation.')));
  return '';
}
function platform(p) {
  const primary=lang==='ar' && (p.id==='facebook'||p.id==='instagram'||p.id==='tiktok'||p.id==='whatsapp'||p.id==='google')?'ar':'fr';
  const label=p.label?text(p.label):identity(p.brand);
  const title=p.label?`<h3>${label}</h3><div class="fine">${identity(p.brand,'small')}</div>`:`<h3>${label}</h3>`;
  const mock=p.cover?`<figure class="cover-preview ${p.coverRatio??''}"><img src="assets/photo-${p.cover}.jpg" alt="${photoAlt(p.cover)}" width="1600" height="1200" loading="lazy">${p.coverRatio==='youtube'?`<div class="safe-area">Maroc · Espagne · France</div>`:''}<figcaption>${photoCaption(p.cover)}${p.conditionalCover?' · '+tr('إذا أتيح الغلاف','si la couverture est disponible'):''}</figcaption></figure>`:
    p.id==='instagram'||p.id==='tiktok'?`<div class="mock-triptych">${['19','10','09'].map(n=>`<img src="assets/photo-${n}.jpg" alt="${photoAlt(n)}" width="320" height="320" loading="lazy">`).join('')}</div><p class="mini-cover-label">${tr('صور المواد الأولى: 19 · 10 · 09','Photos des premiers contenus : 19 · 10 · 09')}</p>`:'';
  const postTitle=p.id==='youtube'?B('أول 3 فيديوهات · معاينات','Les 3 premières vidéos · aperçus'):p.id==='whatsapp'?B('أول 3 مواد للكتالوج','Les 3 premières fiches du catalogue'):p.section==='directory'?B('أول 3 خدمات في الملف','Les 3 premiers services du profil'):p.id==='tiktok'?B('أول 3 مقاطع · معاينات','Les 3 premières vidéos · aperçus'):B('أول 3 مواد · النص والصورة','Les 3 premiers contenus · texte et photo');
  return `<article class="platform-card" id="platform-${p.id}"><div class="platform-top"><div class="platform-heading"><div>${title}</div>${badge(B('المرحلة '+p.phase,'Phase '+p.phase),p.phase===3?'warm':'')}</div><p class="type">${text(p.type)}</p><span class="handle">${esc(p.handle)}</span>${note(B('الاسم المقترح غير محجوز؛ التوافر يُؤكد عند الإنشاء.','Nom proposé, non réservé ; disponibilité à confirmer à la création.'))}<p>${text(p.purpose)}</p></div><div class="profile-mock">${mock}<div class="mock-info"><img class="mock-profile" src="assets/profile-square.png" alt="MA France Trans" width="68" height="68" loading="lazy"><div><b>MA France Trans</b><p>${tr('صورة مربعة مشتقة من الشعار الرسمي','Photo carrée dérivée du logo officiel')}</p></div></div></div><div class="platform-body"><dl class="specs">${p.fields.map(([k,v])=>`<div><dt>${text(fieldLabels[k])}</dt><dd>${typeof T(v)==='string'&&!/[\u0600-\u06ff]/.test(T(v))&&/\d/.test(T(v))?`<bdi dir="ltr" class="latin-spec">${text(v)}</bdi>`:text(v)}</dd></div>`).join('')}</dl>${detail('bio-'+p.id,B('النبذة الجاهزة حسب اللغة','Présentation proposée par langue'),(p.tagline?`<h4 class="mini-heading">${tr('العبارة التعريفية','Slogan')}</h4>${draft(p.tagline,'fr',true)}<h4 class="mini-heading">${tr('النبذة الكاملة','Présentation complète')}</h4>`:'')+draft(p.bio,primary,true)+(p.limit?`<p class="fine">${text(p.limit)}</p>`:''))}${p.posts.length?detail('posts-'+p.id,postTitle,postCards(p.posts,primary,p.section!=='directory'&&p.id!=='website'&&p.id!=='google'&&p.id!=='whatsapp')):''}${platformExtra(p)}<p class="platform-note">${text(p.note)}</p>${refs(p.refs)}</div></article>`;
}

function summarySection() {
  const stages=[
    ['01',B('التأسيس والإطلاق المؤسسي','Fondation et lancement'),B('الموقع، البريد، التواصل، العلاقات التجارية والمكتبة المرئية.','Site, messagerie, contacts, relations commerciales et bibliothèque vidéo.')],
    ['02',B('توسيع الحضور','Élargir la présence'),B('قنوات مرئية ودليل مهني، بعد استقرار متابعة الطلبات.','Canaux visuels et annuaire professionnel, une fois le suivi des demandes organisé.')],
    ['03',B('التطوير التجاري المتخصص','Développement commercial'),B('التحقق من البورصات يبدأ بالتوازي؛ التشغيل بعد القبول والجدوى.','Vérifier les bourses en parallèle ; activer après acceptation et étude de rentabilité.')],
    ['—',B('خارج الإطلاق','Hors lancement'),B('لا قناة إضافية دون دور محدد ومسؤول يتابعها.','Pas de canal supplémentaire sans rôle précis ni responsable du suivi.')]
  ];
  return section('summary','01',B('خطة تبدأ من احتياج الشركة','Partir des besoins de l’entreprise'),B('مقترح للإدارة · القرارات لم تعتمد بعد','Proposition à la Direction · décisions non validées'),
    `<p class="section-intro">${tr('نؤسس مرجع للشركة، ووسيلة لاستقبال الطلب، وحضور يساعد في الوصول إلى أصحاب البضائع. تقاس القيمة بالفرص والحمولات الإضافية.','Construire un point de référence, un canal pour les demandes et une présence qui aide à joindre les chargeurs. La valeur se mesure aux opportunités et aux chargements supplémentaires.')}</p><div class="grid four">${stages.map(([n,title,desc],i)=>`<article class="stage-card ${i===3?'final':''}"><span class="big">${n}</span><h3>${text(title)}</h3><p>${text(desc)}</p></article>`).join('')}</div>`);
}

function identitySection() {
  const photos=[['09',B('الموقع وحمولات العودة','Site et fret retour')],['10',B('النقل المبرّد','Transport frigorifique')],['18',B('غلاف بديل','Couverture alternative')],['19',B('الغلاف الرئيسي المقترح','Couverture principale proposée')],['21',B('الشاحنة بعلامة الشركة','Camion aux couleurs de l’entreprise')]];
  return detail('identity',B('الهوية واللغات والصور المعتمدة للمقترح','Identité, langues et photos proposées'),
    `<div class="identity-panel"><div class="logo-spec"><h3>${tr('الشعار الرسمي المقدم','Logo officiel fourni')}</h3><img src="assets/logo-officiel.jpeg" alt="MA France Trans" width="1206" height="336" loading="lazy"><p class="fine">${tr('يستخدم في البطاقات والتوقيع. صورة الحساب مشتقة من رمز MA في هذا الملف.','À utiliser sur les fiches et dans la signature. La photo de profil reprend le symbole MA de ce fichier.')}</p></div><div class="logo-spec"><h3>${tr('خيار بديل قيد اعتماد الإدارة','Variante soumise à validation')}</h3><img src="assets/logo-alternatif-15.jpeg" alt="${tr('النسخة البديلة من شعار MA France Trans','Variante du logo MA France Trans')}" width="566" height="387" loading="lazy">${badge(B('لا تعتمد كشعار رسمي','Non validée comme logo officiel'),'warm')}</div></div><div class="swatches">${['#061f56','#173d90','#C02818','#000000','#FFFFFF'].map(c=>`<span class="swatch" style="--swatch:${c}">${c}</span>`).join('')}</div>`+
    note(B('الألوان الأساسية المعتمدة للموقع: #061f56 و#173d90. الأحمر موجود في الشعار الرسمي المقدم، ويستخدم كلون ثانوي محدود؛ لا يحل محل الأزرق في الواجهة. الاسم الموحد MA France Trans. أسماء المستخدمين المقترحة: mafrancetrans، ثم ma-france-trans أو mafrance_trans وفق قواعد المنصة.','Couleurs principales du site : #061f56 et #173d90. Le rouge figure dans le logo officiel fourni et reste un accent secondaire limité ; le bleu structure l’interface. Nom commun : MA France Trans. Identifiant souhaité : mafrancetrans ; variantes ma-france-trans ou mafrance_trans selon les règles de la plateforme.'))+
    `<div class="photo-grid">${photos.map(([n,use])=>`<figure><a href="assets/photo-${n}.jpg" target="_blank" rel="noopener"><img src="assets/photo-${n}.jpg" alt="${photoAlt(n)}" width="320" height="240" loading="lazy"></a><figcaption>${photoCaption(n)}<br>${text(use)}</figcaption></figure>`).join('')}</div>`+
    note(B('اللوحات مطموسة في الملفات المرفقة. العلامات في خلفيات الصور لا تعني علاقة تجارية. الصورة 02 مستبعدة لظهور وجوه، والصور 07 و16 و17 لا تستخدم. الصور 12 و13 و14 و20 تنتظر مراجعة الحقوق ولا تعرض هنا.','Les plaques sont masquées dans les fichiers fournis. Les marques visibles en arrière-plan n’indiquent aucune relation commerciale. La photo 02 est exclue car elle montre des visages ; les photos 07, 16 et 17 ne sont pas utilisées. Les photos 12, 13, 14 et 20 restent en attente d’examen des droits et ne figurent pas ici.'))+
    table([B('القناة','Canal'),'FR','AR','ES','EN'],[
      [identity('maft')+' · '+tr('الموقع','Site'),...Array(4).fill(tr('أساس','Base'))],
      [tr('البريد','Messagerie'),...Array(4).fill(tr('أساس','Base'))],
      [identity('whatsapp'),tr('أساس','Base'),tr('أساس','Base'),tr('موجه','Ciblé'),tr('موجه','Ciblé')],
      [identity('linkedin'),tr('أساس','Base'),tr('لاحقا للتوظيف','Recrutement, plus tard'),tr('موجه','Ciblé'),tr('موجه','Ciblé')],
      [identity('facebook'),tr('أساس','Base'),tr('أساس','Base'),'—','—'],
      [identity('youtube'),tr('أساس','Base'),...Array(3).fill(tr('ترجمة','Traduction'))],
      [identity('google'),tr('أساس','Base'),tr('أساس','Base'),'—','—'],
      [identity('telecontact'),tr('أساس','Base'),'—','—','—'],
      [identity('instagram'),tr('أساس','Base'),tr('أساس','Base'),'—','—'],
      [identity('tiktok'),tr('أساس','Base'),tr('أساس','Base'),'—','—'],
      [identity('kompass')+' / '+identity('europages'),tr('أساس','Base'),'—','—',tr('أساس','Base')]
    ],true)+note(B('أساس = لغة أساسية؛ موجه أو ترجمة = بحسب الجمهور؛ — = خارج الإطلاق الحالي. الجدول مصحح وفق نصوص بطاقات الخطة.','Base = langue principale ; ciblé ou traduction = selon le public ; — = hors lancement actuel. Tableau harmonisé avec les fiches de la présente proposition.')));
}

function domainSection() {
  return section('domain','02',B('نطاق واحد تتجمع حوله القنوات','Un domaine commun à tous les canaux'),B('اختيار مقترح · لم يسجل أي نطاق','Choix proposé · aucun domaine enregistré'),
    `<div class="domain-main"><div><strong dir="ltr">mafrancetrans.com</strong><p>${tr('الاسم الأساسي: مباشر، سهل الإملاء ومناسب للتعامل الدولي.','Nom principal : direct, facile à communiquer et adapté à une clientèle internationale.')}</p></div>${badge(B('الخيار الأساسي','Choix principal'))}</div><div class="grid two"><article class="domain-mini">${badge(B('احتياط','Secours'),'neutral')}<h3 dir="ltr">ma-france-trans.com</h3><p>${tr('بديل عند تعذر الاسم الأول؛ الشرطات تساعد في القراءة وتزيد احتمال الخطأ عند الإملاء.','Alternative si le premier nom n’est plus disponible ; les tirets facilitent la lecture mais compliquent la dictée.')}</p></article><article class="domain-mini">${badge(B('تحويل مشروط بالتوافر','Redirection si disponible'),'warm')}<h3 dir="ltr">mafrancetrans.ma</h3><p>${tr('لحماية الاسم محليا، وتحويل الزائر إلى الموقع الأساسي. التوافر: يُؤكد عند الإنشاء.','Pour protéger le nom au Maroc et rediriger vers le site principal. Disponibilité : à confirmer à la création.')}</p></article></div>`+
    table([B('الامتداد','Extension'),B('ما يدعمه','Atout'),B('ما يجب موازنته','Point à considérer')],[
      ['<bdi>.com</bdi>',tr('عام غير مرتبط بدولة واحدة؛ يتسق مع الجمهور الدولي.','Générique, sans pays unique ; cohérent avec une clientèle internationale.'),tr('لا يدل وحده على مقر مغربي.','Ne signale pas à lui seul une implantation marocaine.')],
      ['<bdi>.ma</bdi>',tr('يعزز الارتباط بالمغرب ويحمي الاسم محليا.','Renforce l’ancrage marocain et protège le nom localement.'),tr('يحتاج جهة اتصال إدارية مقيمة في المغرب؛ نفضل التحويل لتجنب موقعين متنافسين.','Nécessite un contact administratif au Maroc ; une redirection évite deux sites concurrents.')]
    ])+refs(['domain','ma'])+
    `<div class="callout">${tr('فحص RDAP بتاريخ 5 ديسمبر 2026 أعاد «غير موجود» للاسمين بامتداد .com. هذه نتيجة فحص لحظية وليست حجز. يعاد الفحص عند الشراء، ويفحص .ma عبر السجل المغربي.','Le contrôle RDAP du 5 décembre 2026 a renvoyé « introuvable » pour les deux noms en .com. C’est un constat ponctuel, pas une réservation. Refaire le contrôle à l’achat et vérifier le .ma auprès du registre marocain.')}${refs(['rdap-main','rdap-alt','ma-whois'])}</div>`+
    detail('excluded-domains',B('لماذا يؤجل .fr و.eu؟','Pourquoi reporter .fr et .eu ?'),
      `<p>${tr('لا تثبت أهلية الشركة المغربية الحالية لهذين الامتدادين. لدى .fr شروط ارتباط جغرافي، ولدى .eu قواعد أهلية خاصة. يعاد النظر إذا وجدت منشأة أوروبية مؤهلة أو تحقق شرط التسجيل المناسب، دون افتراض ذلك من اسم الشركة.','L’éligibilité de l’entité marocaine actuelle à ces extensions n’est pas établie. Le .fr impose un rattachement géographique et le .eu possède ses propres critères. Réexaminer le choix si un établissement européen éligible existe ou si une autre condition applicable est satisfaite ; le nom de l’entreprise ne suffit pas.')}</p>`+refs(['fr','eu']))+identitySection());
}

function audienceSection() {
  const audience=[['youtube',22.9],['facebook',21.8],['tiktok',19.6],['instagram',16.2],['linkedin',8.4],['snapchat',8.16],['x',1.14]];
  return detail('audience',B('أساس الاختيار: الجمهور الرقمي في المغرب','Fondement du choix : les audiences au Maroc'),
    `<p>${tr('أرقام أواخر 2026، بالمليون. مدى وصول إعلاني محتمل، باستثناء LinkedIn الذي يعرض أعضاء مسجلين. TikTok للبالغين 18 سنة فأكثر. لا تمثل مقارنة مباشرة للمستخدمين النشطين.','Données de fin 2026, en millions. Portée publicitaire potentielle, sauf LinkedIn qui compte des membres inscrits. TikTok porte sur les adultes de 18 ans et plus. Ces chiffres ne comparent pas directement des utilisateurs actifs.')}</p><div class="audience-bars">${audience.map(([b,n])=>`<div class="audience-row">${identity(b,'small')}<div class="audience-track" aria-hidden="true"><div class="audience-fill" style="width:${n/22.9*100}%"></div></div><a href="${sources[0].url}" target="_blank" rel="noopener" class="audience-value" aria-label="${brands[b]} ${fmt(n)} ${tr('مليون','millions')}">${fmt(n)}</a></div>`).join('')}</div>`+refs(['data'])+
    table([B('المنصة','Plateforme'),B('الاستخدام المصرح به','Usage déclaré')],[['whatsapp',96.7],['facebook',95.5],['messenger',85.2],['instagram',82.1],['tiktok',80.5]].map(([b,n])=>[identity(b),`<a href="${sources[1].url}" target="_blank" rel="noopener"><bdi>${fmt(n)}%</bdi></a>`]))+
    note(B('استطلاع GWI، الربع الثاني من 2026، بين مستخدمي الإنترنت من عمر 16 سنة فأكثر؛ نقلته Le Matin في 11 نوفمبر 2026. حجم الجمهور لا يثبت قدرة منصة بعينها على جلب عقود نقل.','Enquête GWI du T2 2026 auprès des internautes de 16 ans et plus, reprise par Le Matin le 11 novembre 2026. La taille d’une audience ne prouve pas qu’une plateforme génère davantage de contrats de transport.'))+refs(['survey'])+
    `<div class="callout">${tr('القرار الاستشاري: الأولوية للعلاقات التجارية، والمكتبة المرئية، والحضور المحلي. نختبر المحتوى القصير ضمن الموارد المتاحة، دون ربطه بالتزام يومي.','Choix proposé : privilégier les relations commerciales, une bibliothèque vidéo et la présence locale. Tester les formats courts avec les ressources disponibles, sans engagement quotidien.')}</div>`);
}

function phasesSection() {
  const rows=[
    ['01',B('التأسيس والإطلاق المؤسسي','Fondation et lancement institutionnel'),['maft','whatsapp','linkedin','facebook','youtube','telecontact','google'],B('تبدأ بعد اعتماد البيانات والهوية والمواد. الموقع والبريد مرجعان للشركة، والتواصل لاستقبال الطلبات، والقناة المرئية مكتبة تعريفية. ملف Google مشروط بالأهلية.','Démarrer après validation des données, de l’identité et des contenus. Site et e-mail structurent la présence ; la messagerie reçoit les demandes ; la chaîne vidéo sert de bibliothèque. La fiche Google dépend de l’éligibilité.')],
    ['02',B('توسيع الحضور الرقمي','Extension de la présence digitale'),['instagram','tiktok','kompass'],B('تقدير: بعد 30 يوما من الإطلاق الأول، بافتراض توفر مشرف للمحتوى والرسائل ومواد معتمدة. نعيد استخدام المحتوى نفسه، ونختبر فائدة القنوات الجديدة.','Estimation : après 30 jours, si un responsable suit les contenus et les messages et dispose de supports validés. Réutiliser les contenus existants et tester l’utilité des nouveaux canaux.')],
    ['03',B('التطوير التجاري المتخصص','Développement commercial spécialisé'),['tm-fret','teleroute','wtransnet','timocom','trans-eu','europages'],B('التحقق من الأهلية يبدأ بالتوازي مع المرحلة الأولى. الاشتراك والتشغيل بعد تأكيد القبول والجدوى، دون انتظار نجاح الحسابات الاجتماعية.','Vérifier l’éligibilité dès la première phase. Abonnement et activation après confirmation de l’admission et de la rentabilité, sans attendre les résultats des réseaux sociaux.')]
  ];
  return section('phases','03',B('ثلاث مراحل، والعمل التجاري بالتوازي','Trois phases, avec la prospection en parallèle'),null,
    rows.map(([n,title,ids,desc])=>`<article class="phase-row"><span class="phase-number">${n}</span><div><h3>${text(title)}</h3><div class="entity-list">${ids.map(id=>identity(id,'small')).join('')}</div>${n==='01'?`<p class="fine">${tr('يشمل التأسيس الموقع والبريد المؤسسي أيضا.','Le lancement comprend également le site et la messagerie professionnelle.')}</p>`:''}<p>${text(desc)}</p></div></article>`).join('')+
    detail('outside-launch',B('المنصات خارج الإطلاق وسبب التأجيل','Plateformes hors lancement et raisons du report'),table([B('المنصة','Plateforme'),B('القرار المقترح','Décision proposée')],[
      [identity('x'),tr('لا حساب الآن؛ يراجع عند الحاجة إلى حضور إعلامي أو مؤسسي أوسع.','Pas de compte au départ ; à réexaminer en cas de besoin médiatique ou institutionnel.')],
      [identity('snapchat'),tr('لا وظيفة مستقلة تبرر تشغيله ضمن الموارد الحالية.','Aucun rôle distinct ne justifie sa gestion avec les ressources actuelles.')],
      [identity('threads'),tr('يؤجل لعدم وجود حاجة تجارية محددة.','Reporté en l’absence de besoin commercial précis.')],
      [identity('messenger'),tr('ضمن صفحة Facebook، دون استراتيجية نشر مستقلة.','Intégré à la Page Facebook, sans stratégie de publication séparée.')]
    ]))+audienceSection());
}

function carrierProfile() {
  return detail('carrier-profile',B('ملف الناقل والعروض التشغيلية بعد القبول','Profil transporteur et offres après admission'),
    table([B('الحقل','Champ'),B('المقترح','Proposition')],[
      [tr('نوع الحساب','Type de compte'),'Transporteur / Carrier'],[tr('الاسم','Nom'),identity('maft')],
      [tr('المقر','Siège'),'Kénitra, Maroc'],[tr('خطوط النقل','Axes'),'Maroc–Espagne–France'],
      [tr('الصورة والغلاف','Photo et couverture'),tr('الشعار الرسمي؛ لا حاجة إلى غلاف تسويقي.','Logo officiel ; pas de couverture marketing nécessaire.')],
      [tr('الوثائق والمركبات','Documents et véhicules'),tr('حسب متطلبات المنصة، والمتوفر المؤكد من الشركة.','Selon les exigences de la plateforme et les disponibilités confirmées.')]
    ])+draft(carrierBio,'fr')+`<h4 class="mini-heading">${tr('أول 3 عروض مقترحة','Les 3 premières offres proposées')}</h4>`+postCards(carrierOffers,'fr',false)+
    `<div class="callout warm">${tr('لا ينشر عرض قبل تأكيد موقع المركبة وتاريخ توفرها ونوع الحمولة المناسبة. تراجع تراخيص كل عملية نقل؛ قبول الحساب لا يجيز تنفيذ جميع الرحلات المعروضة. الاستخدام بحسب حركة الشاحنات، دون وسوم أو جدول نشر.','Ne publier une offre qu’après confirmation du lieu, de la date de disponibilité et des marchandises adaptées au véhicule. Vérifier les autorisations de chaque transport ; l’admission à la plateforme n’autorise pas tous les trajets. Utilisation selon les mouvements des véhicules, sans hashtags ni calendrier éditorial.')}</div>`);
}

function calculatorSection() {
  const fields=[['subscription',B('تكلفة الاشتراك شهريا','Abonnement mensuel')],['operations',B('المتابعة والتشغيل شهريا','Suivi et exploitation par mois')],['revenue',B('إيراد حمولة العودة','Recette d’un fret retour')],['incremental',B('التكاليف الإضافية للحمولة','Coûts additionnels du chargement')],['loads',B('حمولات إضافية شهريا','Chargements supplémentaires par mois')]];
  return `<section class="calculator" id="calculator" aria-labelledby="calc-title"><h3 id="calc-title">${tr('هل يستحق الاشتراك تكلفته؟','L’abonnement couvre-t-il son coût ?')}</h3>${badge(B('تقدير · أرقام افتراضية','Estimation · chiffres fictifs'),'warm')}<p class="fine">${tr('جميع المبالغ بالدرهم المغربي DH. ليست أسعار فعلية للبورصات أو النقل.','Montants en dirhams marocains (DH). Ce ne sont pas des tarifs réels de plateformes ou de transport.')}</p><div class="calc-layout"><div class="calc-fields"><h4>${tr('عدّل الفرضيات','Modifier les hypothèses')}</h4>${fields.map(([key,label])=>`<label class="calc-field" for="calc-${key}"><span>${text(label)}</span><input id="calc-${key}" data-calc="${key}" type="text" inputmode="${key==='loads'?'numeric':'decimal'}" autocomplete="off" value="${fmt(calcValues[key])}" aria-describedby="calc-help-${key}"><small id="calc-help-${key}">${key==='loads'?tr('عدد صحيح · 0 أو أكثر','Nombre entier · 0 ou plus'):tr('DH · 0 أو أكثر','DH · 0 ou plus')}</small></label>`).join('')}<button type="button" class="copy-button" id="calc-reset">${tr('إعادة المثال','Rétablir l’exemple')}</button></div><div class="calc-results" id="calc-results" role="status" aria-live="polite" aria-atomic="true"></div></div><div class="callout">${tr('الفرضية: المركبة ستعود إلى المغرب في كل الأحوال، والبورصة تضيف حمولة لم تكن الشركة ستحصل عليها دونها. نحسب الأثر الإضافي وحده.','Hypothèse : le véhicule retourne au Maroc dans tous les cas, et la plateforme apporte un chargement que l’entreprise n’aurait pas obtenu autrement. Seul l’effet additionnel est mesuré.')}</div>`+
    detail('calc-method',B('طريقة الحساب وما يدخل في التكلفة','Méthode de calcul et coûts à intégrer'),`<p>${tr('تشمل التكلفة الإضافية تغيير المسار والوقود والانتظار والتحميل والتبريد والرسوم ومخاطر عدم التحصيل بحسب الحالة. لا نحمل حمولة العودة تكلفة الرحلة الكاملة مرة أخرى إذا كانت الشركة ستتحملها حتى عند العودة فارغة.','Inclure, selon le cas, détour, carburant, attente, chargement, réfrigération, frais et risque d’impayé. Ne pas imputer à nouveau le coût complet du retour si l’entreprise l’aurait supporté même à vide.')}</p><p class="formula">${tr('التكلفة الشهرية = الاشتراك + المتابعة\nهامش الحمولة = الإيراد − التكاليف الإضافية\nالتعادل = تقريب التكلفة الشهرية ÷ الهامش إلى العدد الأعلى\nصافي الأثر = الهامش × الحمولات − التكلفة الشهرية','Coût mensuel = abonnement + suivi\nMarge par chargement = recette − coûts additionnels\nSeuil = arrondi supérieur du coût mensuel ÷ marge\nEffet net = marge × chargements − coût mensuel')}</p>`)+
    detail('exchange-criteria',B('كيف نختار البورصة؟','Comment choisir la plateforme ?'),table([B('المعيار','Critère'),B('طريقة التقييم','Vérification')],[
      [tr('أهلية الكيان المغربي','Admissibilité de l’entité marocaine'),tr('تأكيد مكتوب؛ شرط إلزامي.','Réponse écrite ; condition préalable.')],
      [tr('حمولات فرنسا وإسبانيا نحو المغرب','Fret France et Espagne vers le Maroc'),tr('عروض فعلية مناسبة، مع متطلبات التبريد.','Offres réelles adaptées, y compris température dirigée.')],
      [tr('الجدوى المالية','Rentabilité'),tr('الهامش الإضافي مقارنة بتكلفة الاشتراك والتشغيل.','Marge additionnelle face au coût d’abonnement et de suivi.')],
      [tr('التحصيل','Encaissement'),tr('التحقق من الشاحنين وشروط الدفع.','Vérifier les chargeurs et les conditions de règlement.')],
      [tr('التراخيص وسهولة التشغيل','Autorisations et exploitation'),tr('صلاحية تنفيذ النقل وقدرة الفريق على المتابعة.','Droit d’exécuter le transport et capacité de suivi de l’équipe.')]
    ]))+'</section>';
}

function exchangesSection() {
  return section('commercial','06',B('الأدلة وبورصات الشحن','Annuaires et bourses de fret'),B('ابدأ التحقق مبكرا، ولا تدفع قبل تأكيد القبول','Vérifier tôt, payer après confirmation de l’admission'),
    `<div class="carrier-note"><img src="assets/truck-line.svg" alt="" width="115" height="60"><p>${tr('الفرصة التجارية هي حمولة مناسبة يمكن تنفيذها بهامش مجد. عدد العروض الإجمالي على المنصة لا يكفي للحكم على جدواها للشركة.','L’opportunité utile est un chargement adapté, réalisable avec une marge suffisante. Le volume total d’offres d’une plateforme ne mesure pas sa rentabilité pour l’entreprise.')}</p></div>`+
    `<article class="exchange" id="tm-fret"><h3>${identity('tm-fret')} <span class="fine">· ${identity('tanger-med','small')}</span></h3>${badge(B('اختبار مجاني بعد التحقق','Test gratuit après vérification'),'warm')}<p>${tr('تعرض الجهة الخدمة لربط الشاحنين بالناقلين وتقليل العودة الفارغة، وتعلن أنها دون رسوم أو عمولات. وجود صفحة التعريف لا يثبت أن السوق الداخلي والتسجيل يعملان حاليا.','Le service est présenté comme un outil de mise en relation entre chargeurs et transporteurs pour réduire les retours à vide, sans frais ni commission annoncés. La présence de la page ne prouve pas que le marché et les inscriptions fonctionnent aujourd’hui.')}</p>${refs(['tm-fret'])}${detail('tm-inquiry',B('مسودة الاستفسار عن نشاط الخدمة','Projet de demande sur l’activité du service'),draft({fr:inquiryTM},'fr')+note(B('مسودة لم ترسل. تستخدم وسائل الاتصال المنشورة في صفحة الخدمة الرسمية بعد اعتماد الإدارة. حساب ناقل، وشعار الشركة إذا أتيح رفعه، دون غلاف تسويقي.','Message non envoyé. Utiliser les coordonnées publiées sur la page officielle après validation de la Direction. Compte transporteur, logo de l’entreprise si le champ existe, sans couverture marketing.')))}</article>`+
    `<div class="grid two exchange-grid">${europeanExchanges.map(e=>`<article class="exchange"><h3>${identity(e.id)}</h3>${badge(e.status,'warm')}<p>${text(e.text)}</p>${refs([e.id])}</article>`).join('')}</div><div class="callout warm">${tr('لا اشتراك مدفوع قبل رد مكتوب بقبول الكيان المغربي، والوثائق المقبولة، والقيود والتكاليف. لا ترتيب تفضيلي الآن؛ نقارن العروض بعد وصول الإجابات.','Pas d’abonnement payant avant une réponse écrite confirmant l’admission de l’entité marocaine, les documents acceptés, les restrictions et les coûts. Aucun classement à ce stade ; comparer après réception des réponses.')}</div>`+
    carrierProfile()+detail('eu-inquiry',B('مسودة استفسار موحدة للبورصات الأوروبية','Projet de demande commun aux bourses européennes'),draft({en:inquiryEU},'en')+note(B('لم ترسل. يخصص اسم الجهة عند اعتماد المراسلة.','Non envoyé. Personnaliser le destinataire avant validation de l’envoi.')))+
    `<h3 class="mini-heading">${tr('الأدلة المهنية','Annuaires professionnels')}</h3><div class="grid three directory-grid">${platforms.filter(p=>p.section==='directory').map(platform).join('')}</div>`+calculatorSection());
}

function managementSection() {
  const choices=[
    [B('اعتماد النطاق','Valider le domaine'),B('mafrancetrans.com مع فحص .ma','mafrancetrans.com et vérification du .ma')],
    [B('اعتماد الهوية','Valider l’identité visuelle'),B('الشعار والألوان والصور','Logo, couleurs et photos')],
    [B('اعتماد بيانات التواصل','Valider les coordonnées'),B('الهاتف والبريد والعنوان','Téléphone, e-mail et adresse')],
    [B('اعتماد الخدمات القابلة للإعلان','Valider les services à annoncer'),B('النقل المبرّد والوجهات والقدرات الفعلية','Transport frigorifique, destinations et capacités réelles')],
    [B('اعتماد المرحلة الأولى','Valider la première phase'),B('الموقع والبريد وقنوات التواصل والمكتبة المرئية والأدلة المحلية','Site, e-mail, canaux de contact, bibliothèque vidéo et annuaires locaux')],
    [B('اعتماد المرحلة الثانية','Valider la deuxième phase'),B('قنوات الصور والفيديو القصير والدليل المهني','Canaux visuels, vidéos courtes et annuaire professionnel')],
    [B('الاستفسار من بورصات الشحن','Demander aux bourses de fret'),B('دون اشتراك مالي أو التزام تعاقدي','Sans abonnement ni engagement contractuel')],
    [B('اعتماد الملكية والتفويض','Valider la propriété et les accès'),B('الأصول للشركة والصلاحيات للمفوضين','Actifs détenus par l’entreprise, accès délégués')]
  ];
  const questions=[
    B('هل الأولوية حمولات العودة نحو المغرب، أم توسيع العملاء في الاتجاهين؟','La priorité est-elle le fret retour vers le Maroc ou les clients dans les deux sens ?'),
    B('ما الهاتف والبريد المعتمدان؟ وهل ينشأ بريد مؤسسي على النطاق الجديد؟','Quels téléphone et e-mail valider ? Faut-il créer une messagerie sur le nouveau domaine ?'),
    B('ما عنوان المقر المطابق للوثائق؟ وهل يستقبل العملاء فعليا؟','Quelle adresse correspond aux documents ? Le siège accueille-t-il réellement les clients ?'),
    B('ما الخدمات والتراخيص والشهادات والقدرات التي يمكن الإعلان عنها؟','Quels services, licences, certifications et moyens peuvent être annoncés ?'),
    B('هل توجد منشأة أوروبية يمكنها قانونيا التعاقد والاشتراك في البورصات؟','Existe-t-il un établissement européen pouvant légalement contracter et s’abonner aux bourses ?'),
    B('من يتابع الطلبات ويقدم الأسعار ويؤكد توفر المركبات؟','Qui suit les demandes, établit les devis et confirme la disponibilité des véhicules ?'),
    B('هل يعتمد الشعار الحالي واستخدام الصور بعد معالجة اللوحات والوجوه والعلامات؟','Le logo actuel et les photos sont-ils validés après traitement des plaques, visages et marques ?'),
    B('هل تعتمد المراحل، ومنها قناة تعريفية واختبار قنوات الصور والمقاطع لاحقا؟','La progression par phases, dont une chaîne de présentation puis les tests visuels, est-elle validée ?'),
    B('ما ميزانية النطاق والبريد والاستضافة؟ وهل تفصل عن اشتراكات الأدوات التجارية؟','Quel budget pour domaine, e-mail et hébergement ? Le séparer de celui des outils commerciaux ?')
  ];
  const contacts=table([B('البيان','Information'),B('المصدر الحالي','Source actuelle'),B('المقترح أو المطلوب','Proposition ou action')],[
    [tr('البريد','E-mail'),`<bdi>mafrancetrans@gmail.com</bdi><br>${identity('charika','small')}`,`<bdi>mafrance212@gmail.com</bdi><br>${tr('مقترح ينتظر الاعتماد','Proposition à valider')}`],
    [tr('الهاتف','Téléphone'),`<bdi>+212 6 61 52 26 69</bdi><br>${identity('telecontact','small')} · ${identity('charika','small')}`,`<bdi>+212 6 61 62 77 48</bdi><br>${tr('مقترح ينتظر الاعتماد','Proposition à valider')}`],
    [tr('العنوان','Adresse'),`${identity('telecontact','small')}: Résidence Reda<br>${identity('charika','small')}: Résidence El Hannach`,tr('مطابقة العنوان مع الوثائق قبل النشر.','Rapprocher l’adresse des documents avant publication.')],
    [tr('الوثائق','Documents'),tr('الاسم القانوني والسجل التجاري وICE والتأسيس ورأس المال.','Raison sociale, registre du commerce, ICE, création et capital.'),tr('مطابقة داخلية؛ لا حاجة لنشر البيانات المالية على الحسابات.','Vérification interne ; pas besoin de publier des données financières sur les comptes.')]
  ])+refs(['telecontact','charika'])+note(B('للمراجعة الداخلية. لا تستخدم أي وسيلة اتصال متعارضة في المواد العامة قبل اعتمادها.','Pour revue interne. Ne pas utiliser de coordonnées contradictoires dans les contenus publics avant validation.'));
  return section('decisions','07',B('ما الذي تحتاج الإدارة إلى حسمه؟','Ce que la Direction doit décider'),B('قائمة مراجعة وأسئلة وقياس للأثر','Liste de revue, questions et mesure de l’effet'),
    `<div class="decision-layout"><div class="decisions"><h3>${tr('قائمة الاعتماد المقترحة','Liste de validation proposée')}</h3><div class="decision-counter" id="decision-counter">${decisions.length} / 8</div><p class="fine">${tr('اختيارات مراجعة محفوظة على هذا الجهاز فقط. لا تمثل اعتماد رسمي، ولا تنشئ حسابا أو ترسل مراسلة.','Choix de revue enregistrés sur cet appareil uniquement. Ils ne constituent pas une validation officielle et ne créent aucun compte ni message.')}</p>${choices.map(([title,sub],i)=>`<label class="approval"><input type="checkbox" data-decision="${i}" ${decisions.includes(i)?'checked':''}><span>${text(title)}<small>${text(sub)}</small></span></label>`).join('')}<button class="reset" type="button" id="decisions-reset">${tr('مسح اختيارات المراجعة','Effacer les choix de revue')}</button></div><div class="decisions"><h3>${tr('أسئلة الإدارة','Questions à la Direction')}</h3><ol class="questions">${questions.map(q=>`<li>${text(q)}</li>`).join('')}</ol></div></div>`+
    detail('contact-review',B('بيانات التواصل المتعارضة · للمراجعة الداخلية','Coordonnées à rapprocher · revue interne'),contacts)+
    detail('ownership',B('ملكية الحسابات والتفويض وإيقاع العمل','Propriété, accès et rythme de travail'),ownershipSection())+
    `<h3 class="mini-heading">${tr('ماذا نختبر في أول 30 يوم؟','Que tester sur les 30 premiers jours ?')}</h3>${badge(B('تقدير · أهداف اختبارية','Estimation · objectifs de test'),'warm')}<div class="grid four" style="margin-top:16px">${[
      [20,B('شركة مستهدفة بالتواصل','Entreprises à contacter')],[5,B('محادثات تجارية جادة','Échanges commerciaux sérieux')],[3,B('طلبات نقل مؤهلة','Demandes de transport qualifiées')],[1,B('حمولة عودة إضافية','Chargement retour supplémentaire')]
    ].map(([n,label])=>`<article class="metric"><strong>${n}</strong><p>${text(label)}</p></article>`).join('')}</div>`+
    note(B('الفرضية: شركات مناسبة للخطوط، مسؤول يتابع الاستفسارات، ومركبات يمكن تأكيد توفرها. هذه أهداف تقديرية، وليست نسب تحويل مثبتة أو نتائج مضمونة.','Hypothèses : entreprises adaptées aux axes, responsable du suivi et disponibilités de véhicules confirmables. Objectifs estimatifs, sans taux de conversion établi ni résultat garanti.'))+
    detail('measurement',B('مؤشرات الجودة والأثر على التقييم','Indicateurs de qualité et effet sur la valorisation'),table([B('المؤشر','Indicateur'),B('ما نتابعه','Suivi proposé')],[
      [tr('اكتمال القنوات','Profils complets'),tr('الهوية والنبذة والاتصال والمواد الأولى.','Identité, présentation, coordonnées et premiers contenus.')],
      [tr('اتساق البيانات والملكية','Cohérence et propriété'),tr('لا تعارض بين القنوات؛ الاسترداد والملكية لدى الشركة.','Coordonnées cohérentes ; récupération et propriété détenues par l’entreprise.')],
      [tr('الاستجابة والفرص','Réponse et opportunités'),tr('مدة الرد، مصدر الاستفسار، وجودة الطلب التجاري.','Délai de réponse, origine de la demande et qualité commerciale.')],
      [tr('الربحية','Rentabilité'),tr('مساهمة الحمولات الإضافية بعد تكلفة الاشتراك والمتابعة.','Contribution des chargements additionnels après abonnement et suivi.')]
    ])+`<p>${tr('الموقع والصفحات وحدها لا تبرر زيادة محددة في تقييم الشركة. إذا ثبت أثر تجاري على الإيراد والربحية، يدخل ضمن دراسة تطوير الشركة وتقييمها.','Un site et des profils ne justifient pas à eux seuls une hausse chiffrée de la valorisation. Un effet commercial établi sur les recettes et la rentabilité pourra être intégré à l’étude de développement et de valorisation.')}</p>`)+
    `<div class="closing"><h3>${tr('التوصية للإدارة','Recommandation à la Direction')}</h3><p>${tr('اعتماد التأسيس المؤسسي، مع مكتبة مرئية تعريفية، والتوسع الاجتماعي تدريجيا. يبدأ التحقق من بورصات الشحن مبكرا لاختبار حمولات إضافية وتحسين استغلال المركبات والربحية.','Valider les fondations institutionnelles et une bibliothèque vidéo, puis élargir progressivement les réseaux sociaux. Vérifier tôt les bourses de fret pour tester des chargements additionnels et améliorer l’utilisation des véhicules et leur rentabilité.')}</p></div>`);
}

function ownershipSection() {
  const owner=tr('الشركة','L’entreprise');
  return table([B('الأصل','Actif'),B('المالك','Propriétaire'),B('المشرف','Gestionnaire')],[
    [tr('النطاق والاستضافة','Domaine et hébergement'),owner,tr('المستشار بتفويض','Conseil mandaté')],
    [tr('البريد المؤسسي','Messagerie professionnelle'),owner,tr('الإدارة والمفوضون','Direction et délégués')],
    [identity('whatsapp'),owner,tr('القسم التجاري','Service commercial')],
    [identity('facebook')+' / '+identity('instagram'),owner,tr('الإدارة والمستشار','Direction et conseil')],
    [identity('linkedin'),owner,tr('الإدارة والمستشار','Direction et conseil')],
    [identity('youtube'),owner,tr('الإدارة والمستشار','Direction et conseil')],
    [identity('tiktok'),owner,tr('المشرف المفوض','Responsable délégué')],
    [identity('google'),owner,tr('الإدارة والمستشار','Direction et conseil')],
    [tr('الأدلة والبورصات','Annuaires et bourses'),owner,tr('المسؤول المفوض','Responsable délégué')]
  ])+`<p>${tr('تبقى الملكية والاسترداد لدى الإدارة. للمستشار صلاحيات مستقلة بقدر العمل، دون الاعتماد على بريده الشخصي أو إنشاء ملف شخصي وهمي باسم الشركة. تنتج المادة مرة واحدة ثم تلائم لكل قناة.','La Direction conserve la propriété et les moyens de récupération. Le conseil reçoit des accès distincts selon sa mission, sans dépendance à son e-mail personnel ni faux profil personnel au nom de l’entreprise. Produire une fois, puis adapter à chaque canal.')}</p>`+
    table([B('القناة','Canal'),B('الإيقاع المقترح · تقدير','Rythme proposé · estimation')],[
      [identity('linkedin'),tr('أسبوعي','Hebdomadaire')],[identity('facebook'),tr('أسبوعي','Hebdomadaire')],[identity('youtube'),tr('3 مواد عند الإطلاق، ثم عند الحاجة','3 contenus au lancement, puis selon les besoins')],
      [identity('whatsapp'),tr('متابعة يومية؛ حالات عند الحاجة','Suivi quotidien ; statuts selon les besoins')],[identity('google'),tr('شهري','Mensuel')],
      [identity('instagram'),tr('أسبوعي بعد الإطلاق','Hebdomadaire après lancement')],[identity('tiktok'),tr('أسبوعي خلال الاختبار','Hebdomadaire pendant le test')],
      [tr('الموقع','Site'),tr('مراجعة شهرية','Révision mensuelle')],[tr('الأدلة المهنية','Annuaires professionnels'),tr('مراجعة ربع سنوية','Révision trimestrielle')],[tr('بورصات الشحن','Bourses de fret'),tr('حسب توفر المركبات','Selon les disponibilités des véhicules')]
    ])+note(B('تقديرات تفترض مشرف واحد للمحتوى، ومكتبة مشتركة من التعريف بالشركة والنقل المبرّد ومحاور النقل وحمولات العودة.','Estimations fondées sur un responsable de contenu et une bibliothèque commune : entreprise, transport frigorifique, axes et fret retour.'));
}

function sourcesSection() {
  return `<section class="sources-section" id="sources" aria-labelledby="sources-title"><h2 id="sources-title">${tr('المصادر وحدود التحقق','Sources et points restant à vérifier')}</h2><p class="section-intro">${tr('روابط المصادر الأصلية، ومراجع بيانات الشركة. تراجع مواصفات المنصات مرة أخرى عند الإنشاء.','Sources d’origine et références des données de l’entreprise. Revérifier les spécifications des plateformes au moment de la création.')}</p>`+
    detail('source-library',B('فتح فهرس المصادر','Ouvrir l’index des sources'),`<div class="source-grid">${sources.map((s,i)=>`<a class="source-item" href="${esc(s.url)}" target="_blank" rel="noopener noreferrer" id="source-${s.id}"><span class="source-index">${String(i+1).padStart(2,'0')}</span>${identity(s.brand,'source-identity')}<p>${text(s.title)} <span aria-hidden="true">↗</span></p></a>`).join('')}</div>`)+
    `<div class="callout warm">${tr('توافر .ma وأسماء المستخدمين ونشاط TM Fret وقبول الكيان المغربي وحدود الحقول: يُؤكد عند الإنشاء. يلزم الرد المكتوب عن أهلية الاشتراك قبل أي دفع. حد عبارة LinkedIn 120، ووصف Google 750، ونبذة Instagram 150، ووصف YouTube 1,000، وغلاف Facebook 851 × 315: يُؤكد عند الإنشاء. المراحل والأهداف وإيقاع النشر اختيارات استشارية تنتظر اعتماد الإدارة.','Restent à vérifier : disponibilité du .ma et des identifiants, activité de TM Fret, admission de l’entité marocaine aux bourses et limites de certains champs. Slogan LinkedIn 120, description Google 750, biographie Instagram 150, description YouTube 1,000 et couverture Facebook 851 × 315 : à confirmer à la création. Phases, objectifs et rythme de publication sont des propositions soumises à la Direction.')}</div><p class="fine">${tr('لم ينشأ حساب، ولم يسجل نطاق، ولم تنشر مادة على الحسابات المقترحة، ولم ترسل مراسلة. المنشور هنا هو الخطة المخصصة للمراجعة والاعتماد.','Aucun compte créé, aucun domaine enregistré, aucun contenu publié sur les comptes proposés et aucun message envoyé. Seul le présent plan de revue et de validation est publié.')}</p></section>`;
}

function render() {
  const opened=[...document.querySelectorAll('details[open]')].map(d=>d.id);
  draftId=0;draftStore.clear();
  document.documentElement.lang=lang;document.documentElement.dir=lang==='ar'?'rtl':'ltr';
  const title=tr('خطة الحضور الرقمي','Plan de présence digitale');
  document.title=title+' | MA France Trans';
  document.querySelector('meta[name="description"]').content=tr('خطة الحضور الرقمي لشركة MA France Trans: النطاق ومراحل الإطلاق ومعاينات الحسابات والأثر التجاري. للمراجعة والاعتماد.','Plan de présence digitale de MA France Trans : domaine, lancement progressif, aperçus des comptes et impact commercial. Soumis à validation.');
  document.getElementById('header-label').textContent=title;
  document.getElementById('skip').textContent=tr('إلى المحتوى','Aller au contenu');
  document.getElementById('back').textContent=tr('لوحة الشركة','Tableau de bord');
  const toggle=document.getElementById('language');
  toggle.textContent=lang==='ar'?'Français':'AR';toggle.lang=lang==='ar'?'fr':'en';toggle.setAttribute('aria-label',tr('Passer en français','Afficher la version arabe'));
  document.getElementById('review-banner').textContent=tr('خطة للمراجعة والاعتماد — لم يُنشأ أي حساب بعد','Plan soumis à validation — aucun compte n’a encore été créé');
  const nav=[['summary','01',B('الملخص','Synthèse')],['domain','02',B('النطاق والهوية','Domaine et identité')],['phases','03',B('المراحل','Phases')],['channels','04',B('القنوات','Canaux')],['contact','05',B('التواصل','Contact')],['commercial','06',B('الأدلة والبورصات','Annuaires et fret')],['decisions','07',B('قرار الإدارة','Décisions')]];
  const navEl=document.getElementById('navigation');navEl.setAttribute('aria-label',tr('أقسام الخطة','Sections du plan'));
  navEl.innerHTML=nav.map(([id,n,label])=>`<a href="#${id}"><b>${n}</b>${text(label)}</a>`).join('');
  document.getElementById('main').innerHTML=`<section class="hero" aria-labelledby="title"><div class="hero-copy"><p class="eyebrow">MA FRANCE TRANS</p><h1 id="title">${title}</h1><p class="lead">${tr('مرجع للشركة. تواصل مع أصحاب البضائع. وفرص نقل تقاس بنتائجها.','Une référence pour l’entreprise. Des contacts avec les chargeurs. Des opportunités de transport mesurées par leurs résultats.')}</p><div class="hero-actions"><a class="primary" href="#decisions">${tr('قرارات الإدارة','Décisions à prendre')}</a><a class="secondary" href="#channels">${tr('معاينة القنوات','Aperçu des canaux')}</a></div><p class="hero-date">${tr('5 ديسمبر 2026 · نسخة للمراجعة','5 décembre 2026 · version de revue')}</p></div><figure class="hero-photo"><img src="assets/photo-19.jpg" alt="${photoAlt('19')}" width="1600" height="1200" fetchpriority="high"><figcaption>${photoCaption('19')} · ${tr('الغلاف المقترح','Couverture proposée')}</figcaption></figure></section>`+
    summarySection()+domainSection()+phasesSection()+
    section('channels','04',B('كيف ستظهر الشركة على كل قناة؟','Comment présenter l’entreprise sur chaque canal ?'),B('صور حقيقية ونصوص مقترحة · لا حسابات منشأة','Photos réelles et textes proposés · aucun compte créé'),
      `<p class="section-intro">${tr('تتكرر ثلاثة موضوعات: الشركة، النقل المبرّد، وحمولات العودة. افتح البطاقة لعرض النبذة والمنشورات بلغاتها. هذه معاينات وليست حسابات حية.','Trois thèmes communs : l’entreprise, le transport frigorifique et le fret retour. Ouvrir les fiches pour consulter les présentations et les premiers contenus par langue. Ce sont des aperçus, pas des comptes actifs.')}</p><div class="callout">${tr('النصوص مسودات للاعتماد. تطابق صياغة النقل المبرّد والوجهات مع التراخيص والقدرات الفعلية. لا أعداد أسطول أو شهادات أو وعود بتوفر غير مؤكد.','Textes soumis à validation. Rapprocher les mentions de transport frigorifique et de destinations des autorisations et moyens réels. Aucun chiffre de flotte, certification ou disponibilité non confirmée.')}</div><div class="grid two platforms">${platforms.filter(p=>p.section==='channels').map(platform).join('')}</div>`)+
    section('contact','05',B('استقبال الطلب أهم من كثرة الحسابات','Recevoir les demandes avant de multiplier les comptes'),B('ملف البحث، واتساب، والبريد باسم الشركة','Recherche locale, messagerie et e-mail au nom de l’entreprise'),`<p class="section-intro">${tr('توحد بيانات التواصل، وتحدد ساعات المتابعة والمسؤول عن الرد وتأكيد المركبات.','Harmoniser les coordonnées, les horaires de suivi et la responsabilité des réponses et des disponibilités.')}</p><div class="grid contact-grid">${platforms.filter(p=>p.section==='contact').map(platform).join('')}</div>`)+
    exchangesSection()+managementSection()+sourcesSection()+
    `<footer class="footer"><span>MA France Trans · ${title}</span><span>${tr('للمراجعة والاعتماد · 5 ديسمبر 2026','Soumis à validation · 5 décembre 2026')}</span><a href="../">${tr('لوحة الشركة','Tableau de bord')}</a></footer>`;
  opened.forEach(id=>{const el=document.getElementById(id);if(el instanceof HTMLDetailsElement)el.open=true;});
  decorateBrandMentions();isolateMeasurements();updateCalculator();wireObserver();
}

function contentTextNodes(root, exclude) {
  const walker=document.createTreeWalker(root,4);const nodes=[];
  while(walker.nextNode())if(walker.currentNode.parentElement&&!walker.currentNode.parentElement.closest(exclude))nodes.push(walker.currentNode);
  return nodes;
}
function decorateBrandMentions() {
  const aliases=new Map(Object.entries(brands).map(([id,name])=>[name,id]));
  for(const [name,id] of [['WhatsApp','whatsapp'],['Kompass','kompass'],['Registre .ma','nic-ma'],['ANRT','nic-ma']])aliases.set(name,id);
  const escaped=[...aliases.keys()].sort((a,b)=>b.length-a.length).map(v=>v.replace(/[.*+?^${}()|[\]\\]/g,'\\$&'));
  const pattern=new RegExp('(?<![A-Za-z0-9_@./-])('+escaped.join('|')+')(?![A-Za-z0-9_@/-])','g');
  for(const node of contentTextNodes(document.getElementById('main'),'script,style,.entity,.draft,.mock-info,code,button,.sr-only')) {
    const value=node.textContent;const matches=[...value.matchAll(pattern)];if(!matches.length)continue;
    const fragment=document.createDocumentFragment();let cursor=0;
    for(const match of matches){fragment.append(document.createTextNode(value.slice(cursor,match.index)));const wrapper=document.createElement('span');wrapper.innerHTML=identity(aliases.get(match[0]),'inline-identity');fragment.append(wrapper.firstChild);cursor=match.index+match[0].length;}
    fragment.append(document.createTextNode(value.slice(cursor)));node.replaceWith(fragment);
  }
}
function isolateMeasurements() {
  const pattern=/\d[\d,.]*\s*×\s*\d[\d,.]*(?:\s*px)?/g;
  for(const node of contentTextNodes(document.getElementById('main'),'script,style,bdi,[dir="ltr"],.draft,code,.sr-only')) {
    const value=node.textContent;const matches=[...value.matchAll(pattern)];if(!matches.length)continue;
    const fragment=document.createDocumentFragment();let cursor=0;
    for(const match of matches){fragment.append(document.createTextNode(value.slice(cursor,match.index)));const isolated=document.createElement('bdi');isolated.dir='ltr';isolated.className='latin-spec';isolated.textContent=match[0];fragment.append(isolated);cursor=match.index+match[0].length;}
    fragment.append(document.createTextNode(value.slice(cursor)));node.replaceWith(fragment);
  }
}

function updateCalculator() {
  const result=calculate(calcValues),out=document.getElementById('calc-results');if(!out)return;
  if(!result.valid){out.innerHTML=`<p class="calc-error">${tr('أدخل أرقام بين 0 و1,000,000,000. عدد الحمولات يجب أن يكون عدد صحيح.','Saisir des nombres entre 0 et 1,000,000,000. Le nombre de chargements doit être entier.')}</p>`;return;}
  const {monthly,margin,breakEven,net}=result;
  out.innerHTML=`<div class="result"><span>${tr('التكلفة الشهرية','Coût mensuel')}</span><strong>${fmt(monthly)} DH</strong></div><div class="result"><span>${tr('هامش الحمولة الإضافي','Marge additionnelle par fret')}</span><strong>${fmt(margin)} DH</strong></div><div class="result"><span>${tr('حمولات التعادل','Chargements pour l’équilibre')}</span><strong>${breakEven===null?tr('غير ممكن','Non atteint'):fmt(breakEven)}</strong></div><div class="result"><span>${tr('الحمولات الإضافية','Chargements additionnels')}</span><strong>${fmt(calcValues.loads)}</strong></div><div class="result highlight ${net<0?'negative':''}"><span>${tr('صافي الأثر الإضافي الشهري','Effet net additionnel mensuel')}</span><strong>${fmt(net)} DH</strong></div>${margin<=0?`<p class="calc-error">${tr('الهامش غير موجب؛ زيادة عدد الحمولات لا تولد ربح إضافي في هذه الفرضيات.','La marge n’est pas positive ; ajouter des chargements ne crée pas de gain avec ces hypothèses.')}</p>`:''}`;
}

let observer;
function wireObserver() {
  observer?.disconnect();
  observer=new IntersectionObserver(entries=>{
    const visible=entries.filter(e=>e.isIntersecting).sort((a,b)=>b.intersectionRatio-a.intersectionRatio);
    if(!visible.length)return;
    document.querySelectorAll('#navigation a').forEach(a=>{const on=a.hash==='#'+visible[0].target.id;a.classList.toggle('active',on);if(on)a.setAttribute('aria-current','location');else a.removeAttribute('aria-current');});
  },{rootMargin:'-70px 0px -65% 0px',threshold:0});
  document.querySelectorAll('.plan-section').forEach(s=>observer.observe(s));
}

let toastTimer;
function toast(message){const el=document.getElementById('toast');el.textContent=message;clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.textContent='',2800);}
function selectDraft(id,locale,focus=false){
  const state=draftStore.get(id);if(!state||!(locale in state.copy))return;
  state.selected=locale;const el=document.getElementById(id);const panel=el.querySelector('.draft-content');
  panel.textContent=state.copy[locale];panel.lang=locale;panel.dir=locale==='ar'?'rtl':'ltr';panel.setAttribute('aria-labelledby',id+'-tab-'+locale);
  el.querySelectorAll('[role=tab]').forEach(b=>{const on=b.dataset.locale===locale;b.setAttribute('aria-selected',String(on));b.tabIndex=on?0:-1;if(on&&focus)b.focus();});
  const counter=el.querySelector('[data-count]');if(counter.textContent.includes('caractères')||counter.textContent.includes('حرف'))counter.textContent=fmt(state.copy[locale].length)+tr(' حرف',' caractères');
}
document.addEventListener('click',async event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.id==='language'){
    const sectionAtTop=[...document.querySelectorAll('.plan-section')].find(s=>s.getBoundingClientRect().bottom>100);
    const scroll=window.scrollY;lang=lang==='ar'?'fr':'ar';
    const url=new URL(location.href);if(lang==='fr')url.searchParams.set('lang','fr');else url.searchParams.delete('lang');history.replaceState(null,'',url);
    document.getElementById('toast').textContent='';render();
    if(scroll>650&&sectionAtTop)document.getElementById(sectionAtTop.id)?.scrollIntoView({behavior:'instant'});
    return;
  }
  if(button.dataset.draft){selectDraft(button.dataset.draft,button.dataset.locale);return;}
  if(button.dataset.copy){
    const state=draftStore.get(button.dataset.copy);if(!state)return;
    try{await navigator.clipboard.writeText(state.copy[state.selected]);toast(tr('تم نسخ النص','Texte copié'));}
    catch{const selection=window.getSelection();const range=document.createRange();range.selectNodeContents(document.querySelector('#'+button.dataset.copy+' .draft-content'));selection.removeAllRanges();selection.addRange(range);toast(tr('حدد النص؛ استخدم أمر النسخ','Texte sélectionné ; utiliser la commande Copier'));}
    return;
  }
  if(button.id==='calc-reset'){Object.assign(calcValues,defaults);document.querySelectorAll('[data-calc]').forEach(i=>{i.value=fmt(calcValues[i.dataset.calc]);i.removeAttribute('aria-invalid');});updateCalculator();return;}
  if(button.id==='decisions-reset'){decisions=[];try{localStorage.removeItem(decisionKey);}catch{}document.querySelectorAll('[data-decision]').forEach(i=>i.checked=false);document.getElementById('decision-counter').textContent='0 / 8';}
});
document.addEventListener('keydown',e=>{
  const button=e.target.closest('[role=tab]');if(!button)return;
  const tabs=[...button.parentElement.querySelectorAll('[role=tab]')];let i=tabs.indexOf(button);
  if(e.key==='ArrowRight')i=(i+1)%tabs.length;else if(e.key==='ArrowLeft')i=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')i=0;else if(e.key==='End')i=tabs.length-1;else return;
  e.preventDefault();selectDraft(tabs[i].dataset.draft,tabs[i].dataset.locale,true);
});
document.addEventListener('input',e=>{
  if(!e.target.matches('[data-calc]'))return;
  const val=parseAmount(e.target.value);calcValues[e.target.dataset.calc]=val;
  const valid=Number.isFinite(val)&&val>=0&&val<=1e9&&(e.target.dataset.calc!=='loads'||Number.isInteger(val));
  e.target.setAttribute('aria-invalid',String(!valid));updateCalculator();
});
document.addEventListener('focusout',e=>{if(e.target.matches('[data-calc]')&&Number.isFinite(calcValues[e.target.dataset.calc]))e.target.value=fmt(calcValues[e.target.dataset.calc]);});
document.addEventListener('change',e=>{
  if(!e.target.matches('[data-decision]'))return;
  decisions=[...document.querySelectorAll('[data-decision]:checked')].map(i=>Number(i.dataset.decision));
  try{localStorage.setItem(decisionKey,JSON.stringify(decisions));}catch{}
  document.getElementById('decision-counter').textContent=decisions.length+' / 8';
});

try { const response=await fetch('assets/brands.json?v=20261205-review1');if(response.ok)logos=await response.json(); } catch {}
render();
