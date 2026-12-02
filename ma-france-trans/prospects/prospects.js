'use strict';

const words = {
  ar: {
    title:'زبناء محتملون', home:'لوحة الإدارة', clients:'زبناؤنا', skip:'انتقل إلى المحتوى',
    intro:'جهات يمكن للفريق التواصل معها لنقل البضائع المبردة بين المغرب وأوروبا. تعرض كل بطاقة نشاط الجهة وسبب ترشيحها.',
    directions:'اتجاه الحمولة', all:'كل الجهات', export:'من المغرب إلى أوروبا', return:'حمولات العودة إلى المغرب',
    why:'فرصة النقل', similar:'أقرب زبون من قائمتنا', website:'الموقع الرسمي', sources:'المصادر', image:'مصدر الشعار',
    visible:'عدد الجهات المعروضة', routes:'موانئ العبور وحصتنا من النقل',
    routeInfo:'يخدم طنجة المتوسط شاحنات على خطوط منها الجزيرة الخضراء وبرشلونة وسيت. تحقق مع الجهة من ميناء العبور ومكان التسليم. ولتقدير حصتنا مع زبون حالي، قارن الشحنات التي نقلناها له بإجمالي شحناته على الخط نفسه خلال الفترة نفسها.'
  },
  fr: {
    title:'Clients potentiels', home:'Tableau de bord', clients:'Nos clients', skip:'Aller au contenu',
    intro:'Des entreprises à contacter pour le transport frigorifique entre le Maroc et l’Europe. Chaque fiche présente leur activité et une piste commerciale.',
    directions:'Sens du trajet', all:'Toutes les entreprises', export:'Du Maroc vers l’Europe', return:'Retours vers le Maroc',
    why:'Piste de transport', similar:'Client de référence', website:'Site officiel', sources:'Sources', image:'Source du logo',
    visible:'Entreprises affichées', routes:'Ports de passage et part des transports',
    routeInfo:'Tanger Med dessert notamment Algésiras, Barcelone et Sète en roulier. Demandez à l’entreprise son port de passage et son lieu de livraison. Pour estimer notre part chez un client, comparez les chargements que nous avons transportés au total de ses chargements sur la même ligne et la même période.'
  }
};
const byId = id => document.getElementById(id);
const html = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const languages = Object.keys(words);
const initialLanguage = new URLSearchParams(location.search).get('lang');
let language = languages.includes(initialLanguage) ? initialLanguage : 'fr';
let direction = 'all';

function card(row, number) {
  const w = words[language];
  const index = language === 'ar' ? 0 : 1;
  const sources = row.sources.map(source =>
    `<li><a href="${html(source.url)}">${html(source.label)}</a></li>`).join('');
  return `<li value="${number}"><article class="co prospect">
    <span class="rank" aria-hidden="true">${number}</span>
    <span class="lg${row.dark ? ' on-dark' : ''}"><img src="logos/${html(row.file)}" alt="" decoding="async"></span>
    <h2><bdi>${html(row.name)}</bdi></h2><p class="city">${html(row.location[index])}</p>
    <p>${html(row.activity[index])}</p>
    <p class="fit"><strong>${w.why}</strong>${html(row.reason[index])}</p>
    <p class="reference">${w.similar} · <a href="../commercial/?lang=${language}#client-${html(row.similarSlug)}"><bdi>${html(row.similar)}</bdi></a></p>
    <div class="links"><a href="${html(row.official)}">${w.website}</a><details>
      <summary>${w.sources}</summary><ul>${sources}<li><a href="${html(row.logoUrl)}">${w.image}</a></li></ul>
    </details></div>
  </article></li>`;
}

function renderResults() {
  const w = words[language];
  const visible = prospectCompanies.map((row, i) => ({row, number:i+1}))
    .filter(({row}) => direction === 'all' || direction === row.direction);
  byId('directions').innerHTML = ['all','export','return'].map(key =>
    `<button type="button" data-direction="${key}" aria-pressed="${key===direction}" class="${key===direction?'on':''}">${w[key]}</button>`).join('');
  byId('results').innerHTML = visible.map(({row, number}) => card(row,number)).join('');
  byId('count').textContent = w.visible + ' · ' + visible.length;
}

function render() {
  const w = words[language];
  document.documentElement.lang = language;
  document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
  document.title = w.title + ' · MA France Trans';
  for (const [id, key] of Object.entries({
    title:'title', intro:'intro', skip:'skip', clients:'clients', home:'home', here:'title', crumb:'title',
    'routes-heading':'routes', 'routes-copy':'routeInfo'
  })) byId(id).textContent = w[key];
  byId('directions').setAttribute('aria-label', w.directions);
  byId('language').value = language;
  byId('here').href = './?lang=' + language;
  renderResults();
}
byId('language').addEventListener('change', event => {
  language = event.target.value;
  const url = new URL(location.href);
  url.searchParams.set('lang', language);
  history.replaceState(null, '', url);
  render();
});
byId('directions').addEventListener('click', event => {
  const button = event.target.closest('button[data-direction]');
  if (!button) return;
  direction = button.dataset.direction;
  renderResults();
  byId('directions').querySelector(`[data-direction="${direction}"]`).focus();
});
render();

