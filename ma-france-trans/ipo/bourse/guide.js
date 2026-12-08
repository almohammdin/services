import {marketGuide,bindMarketGuide} from '../market-guide.js';

const panels = [
  ['shares','ما هو السهم؟','Qu’est-ce qu’une action ?','تخيل الشركة مقسمة إلى 100 سهم. المربع الملون يمثل سهما واحدا. صاحبه يشارك في ملكية الشركة كلها، وتبقى الشاحنات باسم الشركة.','Imaginons 100 actions égales. La case rouge représente une action. Son détenteur possède une part de la société entière. Les camions restent au nom de la société.'],
  ['exchange','كيف يبيع المساهم سهمه؟','Comment revend-on une action ?','الإدراج يفتح سوقا لأسهم الشركة. إذا اتفق أمر الشراء مع أمر البيع على السعر، يأخذ البائع الثمن ويأخذ المشتري الأسهم. في هذا البيع بين المساهمين، يستلم البائع المال كله.','La cotation ouvre un marché pour les actions. Quand un ordre d’achat et un ordre de vente se rencontrent au bon prix, le vendeur reçoit le paiement et l’acheteur les titres.'],
  ['money','طرح 30% من الشركة. أين تذهب الفلوس؟','Ouvrir 30 % du capital : où va l’argent ?','قيمة الشركة بعد الطرح 10 ملايين درهم في المثال. إصدار 20% أسهم جديدة يدخل مليونين لحساب الشركة لشراء شاحنات. وبيع حسن أسهما يملكها تمثل 10% يدخل مليونا لحسابه.','Dans cet exemple, la société vaut 10 millions de DH après l’opération. Les actions nouvelles (20 %) lui apportent 2 millions pour acheter des camions. Hassan reçoit 1 million en vendant des actions existantes (10 %).'],
  ['votes','من يملك؟ ومن يصوّت؟','Qui détient le capital et qui vote ?','بعد الطرح بقي لحسن 70%. إذا خصص للوقف 5 نقاط من كامل الشركة، تبقى له 65%. *يفترض الرسم صوتا واحدا للسهم. لحسن أغلبية الأصوات، وبعض القرارات تتطلب أغلبية خاصة.','Après l’opération, Hassan détient 70 %. S’il affecte au waqf 5 points du capital total, il conserve 65 %. *Le schéma suppose une voix par action. Certaines décisions exigent une majorité renforcée.'],
  ['succession','كيف تستمر الشركة بين الأجيال؟','Comment préparer la relève ?','عند انتقال الملكية، يستطيع أحد الورثة الاحتفاظ بأسهمه، وقد يتأهل آخر لإدارة الشركة، ويستطيع ثالث عرض حصته للبيع. يستمر فريق التشغيل في خدمة العملاء وفق صلاحيات محددة.','Lors de la succession, un héritier peut conserver ses actions, un autre se préparer à diriger et un troisième proposer ses titres à la vente. Avec des responsabilités définies, l’équipe continue à livrer les clients.'],
  ['giving','كيف تتحول حصة في الشركة إلى منح دراسية؟','Comment une part finance-t-elle des études ?','إذا بلغت توزيعات الشركة مليون درهم، فنصيب حصة الوقف البالغة 5% يساوي 50,000 درهم. وإذا أعادت الشركة استثمار أرباحها كلها، تكون توزيعات الوقف في تلك السنة صفرا.','Sur un million de DH distribué, la part de 5 % affectée au waqf reçoit 50 000 DH. Si tout le bénéfice est réinvesti, le waqf ne reçoit aucun dividende cette année-là.']
];
const byId = id => document.getElementById(id);
function render(lang) {
  const fr = lang === 'fr';
  document.documentElement.lang=lang;
  document.documentElement.dir=fr?'ltr':'rtl';
  const title=fr?'Comment fonctionne la Bourse ?':'كيف تعمل البورصة؟';
  document.title=title+' | MA France Trans';
  byId('page-title').textContent=title;
  byId('subtitle').textContent=fr?'Suivez Hassan, propriétaire d’une société de transport, de sa première action à la transmission familiale et au financement des études.':'من أول سهم في شركة حسن للنقل، إلى تمويل شاحنة جديدة، وانتقال الملكية للأبناء، واستمرار الخير من أرباح الشركة.';
  byId('back').textContent=fr?'Étude de cotation':'دراسة الإدراج';
  byId('back').href='../?lang='+lang;
  byId('jump').textContent=fr?'Essayer le simulateur':'جرّب الحاسبة';
  const toggle=byId('switch');
  toggle.textContent=fr?'العربية':'Français';
  toggle.lang=fr?'ar':'fr';
  byId('panels').innerHTML=panels.map(([key,arTitle,frTitle,arText,frText])=>{
    const heading=fr?frTitle:arTitle;
    return '<figure class="plate" id="plate-'+key+'"><h2>'+heading+'</h2><button class="plate-open" type="button" aria-haspopup="dialog" data-key="'+key+'" aria-label="'+(fr?'Agrandir : ':'تكبير الرسم · ')+heading+'"><img width="480" height="316" src="art/'+key+'-'+lang+'.svg" alt="'+heading+'"><span aria-hidden="true">'+(fr?'Agrandir':'تكبير الرسم')+'</span></button><figcaption>'+(fr?frText:arText)+'</figcaption></figure>';
  }).join('');
  byId('tools').innerHTML=marketGuide(lang);
  document.querySelector('.mg-calc').id='calculator';
  bindMarketGuide(lang);
  const topics = byId('topics');
  byId('topic-label').textContent=fr?'Aller à':'انتقل إلى';
  const destinations=[['',fr?'Choisir un sujet':'اختر الموضوع'],...panels.map(([key,ar,frTitle])=>['plate-'+key,fr?frTitle:ar]),['calculator',fr?'Simulateur':'الحاسبة']];
  const details=document.querySelectorAll('#tools .mg > details');
  details.forEach((item,i)=>{
    item.id='topic-detail-'+i;
    destinations.push([item.id,item.querySelector('summary').textContent]);
  });
  topics.replaceChildren(...destinations.map(([value,label])=>new Option(label,value)));
  byId('close-reader').textContent=fr?'Fermer':'إغلاق';
  byId('pan-help').textContent=fr?'Faites glisser le dessin pour le parcourir.':'حرّك الرسم بإصبعك لرؤية تفاصيله.';
}
function current(){return new URL(location.href).searchParams.get('lang')==='fr'?'fr':'ar';}
render(current());
byId('switch').addEventListener('click',()=>{
  const url=new URL(location.href);
  url.searchParams.set('lang',current()==='ar'?'fr':'ar');
  history.replaceState(null,'',url);
  render(current());
});

byId('topics').addEventListener('change',event=>{
  const item=byId(event.target.value);
  if (!item) return;
  if (item.tagName==='DETAILS') item.open=true;
  item.scrollIntoView({block:'start'});
  event.target.selectedIndex=0;
});
const reader=byId('reader');
byId('panels').addEventListener('click',event=>{
  const button=event.target.closest('.plate-open');
  if(!button) return;
  const img=button.querySelector('img');
  byId('reader-title').textContent=img.alt;
  byId('large-plate').src=img.src;
  byId('large-plate').alt=img.alt;
  reader.showModal();
  document.body.classList.add('reading-plate');
  reader.querySelector('.pan-area').scrollLeft=0;
});
byId('close-reader').addEventListener('click',()=>reader.close());
reader.addEventListener('close',()=>document.body.classList.remove('reading-plate'));
