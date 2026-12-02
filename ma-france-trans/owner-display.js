// Locale keys: title, description, morocco, kenitra, spain, france, perpignan, netherlands, caption.
function hassanRouteMap(labels, geography = window.MAFTGeography) {
  if (!geography?.features?.length || !geography.places?.kenitra || !geography.places?.perpignan) return '';
  const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[char]);
  // Local equirectangular projection, standard parallel 42°N. The SVG viewport crops the map.
  const project = ([longitude, latitude]) => [
    +(166 + longitude * 9.4).toFixed(2),
    +(274 - (latitude - 33) * 12.6).toFixed(2)
  ];
  const markets = {MAR:'morocco', ESP:'spain', FRA:'france', NLD:'netherlands'};
  const land = geography.features.map(({properties, geometry}) => {
    const polygons = geometry.type === 'MultiPolygon' ? geometry.coordinates : [geometry.coordinates];
    const path = polygons.flatMap(rings => {
      // Omit distant components such as French Guiana.
      if (!rings[0].some(([lon, lat]) => lon > -20 && lon < 22 && lat > 28 && lat < 57)) return [];
      return rings.map(ring => 'M' + ring.map(point => project(point).join(' ')).join('L') + 'Z');
    }).join('');
    if (!path) return '';
    const place=markets[properties.id];
    return '<path class="has-map-land' + (place ? ' has-map-market" data-place="'+place : '') + '" d="' + path + '"/>';
  }).join('');
  const [kx, ky] = project(geography.places.kenitra.xy);
  const [px, py] = project(geography.places.perpignan.xy);
  // End the dashed extension inside the Dutch market; this point does not mark a depot or a booking.
  const [nx, ny] = project([5.25, 52.2]);
  const main = 'M' + kx + ' ' + ky + ' C106 242 116 237 120 222 S144 197 156 182 S177 155 ' + px + ' ' + py;
  const extension = 'M' + px + ' ' + py + ' C200 132 195 114 202 94 S213 55 ' + nx + ' ' + ny;
  const tr=(ar,fr,en,es)=>q(fr,ar,en,es);
  const facts=routePlaceFacts();
  const placeLabel=(key,x,y,width,city=false)=>
    `<g class="has-map-marker" transform="translate(${x} ${y})" role="button" tabindex="0" data-place="${key}" aria-label="${escape(labels[key])}" aria-expanded="false" aria-controls="has-route-fact">
      <rect class="has-map-hit" x="${-width/2}" y="-25" width="${width}" height="50" rx="8"/>
      <rect class="has-map-tag" x="${-width/2}" y="-12" width="${width}" height="24" rx="9"/>
      <text class="${city?'has-map-city':'has-map-country'}" text-anchor="middle" y="4.5">${escape(labels[key])}</text></g>`;
  const factsHtml=Object.entries(facts).map(([key,[fact,href,source]])=>
    `<div data-fact="${key}" hidden><strong>${escape(labels[key])}</strong><p>${escape(fact)}</p><a href="${escape(href)}">${escape(source)}</a></div>`).join('');
  const hint=tr('اضغط على اسم مدينة أو دولة.','Touchez le nom d’une ville ou d’un pays.','Select a city or country.','Pulsa una ciudad o un país.');
  const play=tr('تشغيل المسار','Lire le trajet','Play route','Reproducir ruta');
  const pause=tr('إيقاف مؤقت','Mettre en pause','Pause','Pausar');
  const resume=tr('متابعة المسار','Reprendre le trajet','Resume route','Reanudar la ruta');
  const out=tr('الذهاب إلى بيربينيان','Aller vers Perpignan','Outbound to Perpignan','Ida a Perpiñán');
  const back=tr('العودة إلى القنيطرة','Retour vers Kénitra','Return to Kénitra','Vuelta a Kenitra');
  const done=tr('اكتمل الذهاب والعودة','Aller-retour terminé','Round trip complete','Ida y vuelta completadas');
  return `<figure class="has-route-art">
    <svg xmlns="http://www.w3.org/2000/svg" class="has-map-svg" viewBox="0 0 348 294" role="group" aria-label="${escape(labels.title)}">
      <title>${escape(labels.title)}</title><desc>${escape(labels.description)}</desc>
      <metadata>Land geometry: D3 Maps Atlas 1.0.0, https://www.npmjs.com/package/@d3-maps/atlas. City coordinates: GeoNames (https://www.geonames.org/), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/).</metadata>
      <g fill-rule="evenodd" aria-hidden="true">${land}</g>
      <g class="has-map-lines" aria-hidden="true"><path class="has-map-extension" d="${extension}"/>
      <path class="has-map-track-shadow" d="${main}"/><path class="has-map-track" pathLength="1" d="${main}"/>
      <path class="has-map-leader" d="M${kx+4} ${ky}l16 4 M${px+5} ${py}h14 M${nx+3} ${ny-1}l9 -6h12"/></g>
      <circle class="has-map-stop" data-place="kenitra" cx="${kx}" cy="${ky}" r="5"/><circle class="has-map-stop" data-place="perpignan" cx="${px}" cy="${py}" r="4"/>
      <g class="has-map-truck" aria-hidden="true" transform="translate(${kx} ${ky}) rotate(-55)">
        <path d="M-11 -6h13v10h-13z M2 -3h5l4 4v3H2z" fill="#fff" stroke="#0c2453" stroke-width="1.4"/>
        <path d="M4 -2h2l3 3H4z" fill="#267486"/><path d="M-9 -2h8" stroke="#d62442" stroke-width="2.5"/>
        <circle cx="-7" cy="4" r="2.5" fill="#0c2453" stroke="#fff"/><circle cx="7" cy="4" r="2.5" fill="#0c2453" stroke="#fff"/></g>
      ${placeLabel('morocco',43,233,78)}${placeLabel('kenitra',150,269,90,true)}
      ${placeLabel('spain',91,178,84)}${placeLabel('france',145,107,77)}
      ${placeLabel('perpignan',256,py,85,true)}${placeLabel('netherlands',270,ny-8,100)}
    </svg>
    <div class="has-map-controls"><button type="button" class="has-map-play" data-play="${play}" data-pause="${pause}" data-resume="${resume}" data-playing="false">${play}</button><span class="has-map-phase" role="status" data-out="${out}" data-back="${back}" data-done="${done}">${tr('محاكاة الذهاب والعودة','Simulation aller-retour','Round-trip simulation','Simulación de ida y vuelta')}</span></div>
    <figcaption>${escape(hint)} ${escape(labels.caption)}</figcaption>
    <div class="has-map-fact" id="has-route-fact" hidden><div aria-live="polite" aria-atomic="true">${factsHtml}</div><button type="button" class="has-map-close" aria-label="${tr('إغلاق المعلومة','Fermer la fiche','Close information','Cerrar la ficha')}">×</button></div>
  </figure>`;
}

function routePlaceFacts() {
  const tr=(ar,fr,en,es)=>q(fr,ar,en,es);
  const locale=lang==='ar'?'ar':'fr';
  const contact=`commercial/?lang=${locale}#contact`;
  const azura=`commercial/?lang=${locale}#client-azura-groupe`;
  const ports=`prospects/?lang=${locale}#routes-heading`;
  const directory=`prospects/?lang=${locale}`;
  const clientSource=tr('ملف أزورا','Fiche Azura','Azura profile','Ficha de Azura');
  const prospectSource=tr('دليل الزبناء المحتملين','Répertoire des prospects','Prospect directory','Directorio de clientes potenciales');
  return {
    kenitra:[tr('عنوان الشركة في القنيطرة، 14 شارع رشيد رضا، إقامة الحناش.','L’adresse de la société à Kénitra est le 14, rue Rachid Reda, résidence El Hannach.','The company’s Kénitra address is 14 Rue Rachid Reda, Résidence El Hannach.','La dirección de la empresa en Kenitra es 14, rue Rachid Reda, Résidence El Hannach.'),contact,tr('بيانات التواصل','Coordonnées de la société','Company contact details','Datos de contacto')],
    morocco:[tr('تجمع African Green Morocco الفواكه الطازجة من الفلاحين وتصدر الأفوكادو المغربي.','African Green Morocco s’approvisionne auprès de producteurs et exporte des avocats marocains.','African Green Morocco sources fruit from growers and exports Moroccan avocados.','African Green Morocco se abastece de productores y exporta aguacates marroquíes.'),`commercial/?lang=${locale}#client-african-green-morocco`,tr('ملف الزبون','Fiche client','Customer profile','Ficha del cliente')],
    spain:[tr('الجزيرة الخضراء وبرشلونة من الموانئ الإسبانية التي تربطها خطوط للشاحنات بطنجة المتوسط.','Algésiras et Barcelone font partie des ports espagnols reliés à Tanger Med pour le passage des camions.','Algeciras and Barcelona are among the Spanish ports linked to Tanger Med for truck crossings.','Algeciras y Barcelona están entre los puertos españoles conectados con Tánger Med para el paso de camiones.'),ports,tr('موانئ العبور','Ports de passage','Crossing ports','Puertos de paso')],
    france:[tr('تستورد Marquillanes الخضر والفواكه من المغرب وإسبانيا وتوزعها في أوروبا عبر منصة سان شارل.','Marquillanes importe des fruits et légumes du Maroc et d’Espagne et les distribue en Europe depuis Saint-Charles.','Marquillanes imports fruit and vegetables from Morocco and Spain and distributes them in Europe from Saint-Charles.','Marquillanes importa frutas y hortalizas de Marruecos y España y las distribuye en Europa desde Saint-Charles.'),directory+'#:~:text=MARQUILLANES',prospectSource+' · Marquillanes'],
    perpignan:[tr('تستقبل منصة أزورا في بيربينيان منتجات محطة التعبئة التابعة لها في أكادير.','La plateforme d’Azura à Perpignan reçoit les produits de sa station de conditionnement d’Agadir.','Azura’s Perpignan hub receives produce from its packing station in Agadir.','La plataforma de Azura en Perpiñán recibe los productos de su central de envasado en Agadir.'),azura,clientSource],
    netherlands:[tr('تستورد Fruttica في دي لير الخضر والفواكه من المغرب. ترد الشركة ضمن الزبناء المحتملين.','À De Lier, Fruttica importe des fruits et légumes du Maroc. Elle figure parmi les clients potentiels.','Fruttica in De Lier imports fruit and vegetables from Morocco and is listed as a prospect.','Fruttica, en De Lier, importa frutas y hortalizas de Marruecos y figura entre los clientes potenciales.'),directory+'#:~:text=Fruttica',prospectSource+' · Fruttica']
  };
}

function mountRouteMap(figure, motion) {
  if (!figure) return;
  const svg=figure.querySelector('.has-map-svg');
  const route=svg.querySelector('.has-map-track');
  const truck=svg.querySelector('.has-map-truck');
  const button=figure.querySelector('.has-map-play');
  const status=figure.querySelector('.has-map-phase');
  const close=figure.querySelector('.has-map-close');
  const panel=figure.querySelector('.has-map-fact');
  const markers=[...svg.querySelectorAll('[role="button"][data-place]')];
  let selected=null;
  function select(key, returnFocus=false) {
    const previous=selected;
    selected=key;
    for (const marker of markers) marker.setAttribute('aria-expanded',String(marker.dataset.place===key));
    for (const area of svg.querySelectorAll('.has-map-market')) area.classList.toggle('is-selected',area.dataset.place===key);
    for (const fact of panel.querySelectorAll('[data-fact]')) fact.hidden=fact.dataset.fact!==key;
    panel.hidden=!key;
    if(returnFocus) markers.find(m=>m.dataset.place===previous)?.focus();
  }
  svg.addEventListener('click',event=>{
    const target=event.target.closest('[data-place]');
    if(target) select(target.dataset.place);
  });
  svg.addEventListener('keydown',event=>{
    const key=event.target.dataset.place;
    if(key && (event.key==='Enter'||event.key===' ')) {
      event.preventDefault();
      select(key);
    }
  });
  close.addEventListener('click',()=>select(null,true));
  figure.addEventListener('keydown',event=>{
    if(event.key==='Escape'&&selected){event.preventDefault(); select(null,true);}
  });

  const legMs=5500, totalMs=2*legMs, length=route.getTotalLength();
  let elapsed=0, frame=null, previousTime=null, reduced=motion.matches;
  function draw() {
    const returning=elapsed>=legMs;
    const fraction=returning?2-elapsed/legMs:elapsed/legMs;
    // With reduced motion, show discrete stops on request instead of travelling between them.
    const position=(reduced?Math.round(fraction*2)/2:fraction)*length;
    const point=route.getPointAtLength(position);
    const before=route.getPointAtLength(Math.max(0,position-0.5));
    const after=route.getPointAtLength(Math.min(length,position+0.5));
    const dx=(after.x-before.x)*(returning?-1:1), dy=(after.y-before.y)*(returning?-1:1);
    const angle=Math.atan2(dy,dx)*180/Math.PI;
    truck.setAttribute('transform',`translate(${point.x} ${point.y}) rotate(${angle}) scale(1 ${dx<0?-1:1})`);
    const message=elapsed===totalMs?status.dataset.done:returning?status.dataset.back:status.dataset.out;
    if(status.textContent!==message) status.textContent=message;
  }
  function pause() {
    if(frame!==null) window.cancelAnimationFrame(frame);
    frame=null;
    previousTime=null;
    document.removeEventListener('visibilitychange',visibility);
    motion.removeEventListener?.('change',preference);
    button.textContent=elapsed>0&&elapsed<totalMs?button.dataset.resume:button.dataset.play;
    button.dataset.playing='false';
  }
  function visibility() { if(document.hidden) pause(); }
  function preference() { reduced=motion.matches; pause(); draw(); }
  function tick(now) {
    if(!figure.isConnected||document.hidden){pause();return;}
    if(previousTime!==null) elapsed=Math.min(totalMs,elapsed+now-previousTime);
    previousTime=now;
    draw();
    if(elapsed>=totalMs){pause();return;}
    frame=window.requestAnimationFrame(tick);
  }
  button.addEventListener('click',()=>{
    if(frame!==null){pause();return;}
    if(elapsed>=totalMs) elapsed=0;
    reduced=motion.matches;
    button.dataset.playing='true';
    button.textContent=button.dataset.pause;
    draw();
    document.addEventListener('visibilitychange',visibility);
    motion.addEventListener?.('change',preference);
    frame=window.requestAnimationFrame(tick);
  });
}

(function ownerDisplay(global) {
  'use strict';
  const t = (ar, fr, en, es) => q(fr, ar, en, es);
  const fmt = value => new Intl.NumberFormat(lang + '-u-nu-latn', {maximumFractionDigits: 2}).format(value);
  const count = value => `<bdi class="hd-count" data-count="${value}">${fmt(value)}</bdi>`;
  const paths = {
    truck:'M2 5h12v12H2z M14 9h4l4 5v3h-8 M8 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0 M20 18a2 2 0 1 1-4 0 2 2 0 0 1 4 0',
    back:'M20 7H8a5 5 0 0 0 0 10h11 M15 12l5 5-5 5',
    invoice:'M5 3h14v18l-3-2-4 2-4-2-3 2z M8 8h8 M8 12h6',
    people:'M15 8a4 4 0 1 1-8 0 4 4 0 0 1 8 0 M3 21v-2c0-7 16-7 16 0v2 M17 5c5 1 5 7 1 8',
    boxes:'M3 7l9-4 9 4-9 4z M3 7v10l9 4 9-4V7 M12 11v10',
    network:'M3 6h6v5H3z M15 4h6v5h-6z M15 15h6v5h-6z M9 8h3v9h3 M12 7h3',
    search:'M16 10a6 6 0 1 1-12 0 6 6 0 0 1 12 0 M15 15l6 6',
    visa:'M4 4h16v16H4z M8 9h2 M8 14h8 M14 9h2',
    permits:'M4 5h16v14H4z M8 9h7 M8 13h5',
    calendar:'M3 6h18v15H3z M7 3v6 M17 3v6 M3 11h18'
  };
  const icon = key => `<svg class="hd-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[key]}"/></svg>`;
  const link = (url, label) => `<a href="${esc(url)}" target="_blank" rel="noopener noreferrer">${esc(label)}</a>`;
  const sumGroup = (items, field, key) => items.filter(item => item[field] === key).length;
  function hero() {
    const mapTitle=t('طريق النقل بين المغرب وأوروبا','Le corridor Maroc–Europe','Morocco–Europe corridor','Corredor Marruecos–Europa');
    const caption=t('يمتد الخط المتقطع إلى هولندا، وهي سوق محتملة.','Le tracé pointillé indique le marché néerlandais à prospecter.','The dashed extension marks the Netherlands as a prospective market.','El tramo discontinuo indica el mercado neerlandés en prospección.');
    const labels={title:mapTitle, description:mapTitle+'. '+caption, caption, morocco:t('المغرب','Maroc','Morocco','Marruecos'), kenitra:t('القنيطرة','Kénitra','Kenitra','Kenitra'), spain:t('إسبانيا','Espagne','Spain','España'), france:t('فرنسا','France','France','Francia'), perpignan:t('بيربينيان','Perpignan','Perpignan','Perpiñán'), netherlands:t('هولندا','Pays-Bas','Netherlands','Países Bajos')};
    return `<section class="hd-hero"><div class="hd-intro"><span class="hd-brand" dir="ltr">MA FRANCE TRANS</span><h1>${t('الإدارة','Direction','Management','Dirección')}</h1><p>${t('النقل المبرد بين المغرب وأوروبا','Transport frigorifique entre le Maroc et l’Europe','Refrigerated transport between Morocco and Europe','Transporte frigorífico entre Marruecos y Europa')}</p><div class="hd-hero-totals"><div>${count(formerClients.length)}<span>${t('زبناء تعاملوا معنا','Clients servis','Customers served','Clientes atendidos')}</span></div><div>${count(prospectCompanies.length)}<span>${t('زبناء محتملون','Clients potentiels','Prospects','Clientes potenciales')}</span></div></div></div>${hassanRouteMap(labels)}</section>`;
  }
  const sample = () => t('مثال — بانتظار أرقام الإدارة','Exemple — en attente des chiffres de la direction','Example — awaiting management figures','Ejemplo — a la espera de las cifras de la dirección');
  function metric(key, symbol, label, value, note, actual) {
    return `<article class="hd-metric" data-metric="${key}" data-origin="${actual?'records':'example'}"><div class="hd-metric-top"><span>${icon(symbol)}</span><h3>${label}</h3></div><strong class="hd-value">${value}</strong><p>${note}</p><small class="hd-origin">${actual ? t('من سجلات الشركة','Registres de l’entreprise','Company records','Registros de la empresa') : sample()}</small></article>`;
  }
  function operational(summary) {
    const tr=summary.trips, books=Object.entries(summary.byCurrency).filter(([,g])=>g.invoiceCount>0);
    const recorded=t('كل ملفات العودة المسجلة','Tous les dossiers de retour','All recorded return files','Todos los expedientes de retorno');
    const denominator=(empty,closed)=>`<bdi>${fmt(empty)} / ${fmt(closed)}</bdi> · ${t('من رحلات العودة المنجزة','des retours terminés','of completed returns','de los retornos completados')}`;
    const money=(amount,currency)=>`<span class="hd-money" dir="ltr">${count(amount)} <small>${currency}</small></span>`;
    const outstanding=books.length ? books.map(([currency,g])=>money(g.amount,currency)).join('') : money(18000,'MAD');
    const balance=t('رصيد الفواتير بعد التحصيل','Solde après encaissements','Balance after collections','Saldo tras cobros');
    const incomplete=t('فواتير مستبعدة لنقص البيانات','factures incomplètes exclues','incomplete invoices excluded','facturas incompletas excluidas');
    return `<section class="hd-section"><h2>${t('التشغيل والتحصيل','Transport et encaissements','Transport and collections','Transporte y cobros')}</h2><div class="hd-three">${metric('trips','truck',t('رحلات العودة المسجلة','Retours enregistrés','Recorded returns','Retornos registrados'),count(tr.total || 12),recorded,!!tr.total)}${metric('empty','back',t('نسبة العودة فارغة','Part des retours à vide','Empty return share','Retornos en vacío'),`<bdi>${count(tr.closed?Math.round(1000*tr.empty/tr.closed)/10:25)}%</bdi>`,tr.closed?denominator(tr.empty,tr.closed):denominator(3,12),!!tr.closed)}${metric('balance','invoice',t('المستحقات','Créances à encaisser','Outstanding receivables','Cobros pendientes'),outstanding,balance+(summary.incompleteInvoices?` · ${summary.incompleteInvoices} ${incomplete}`:''),!!books.length)}</div><p class="hd-fine">${t('تظهر الأرقام الفعلية تلقائيا عند حفظ سجلاتها في مساحة التطوير على هذا المتصفح.','Chaque indicateur est actualisé depuis les registres de l’espace de travail de ce navigateur.','Each indicator reads workspace records saved in this browser.','Cada indicador usa los registros del espacio de trabajo guardados en este navegador.')}</p></section>`;
  }
  function bars(field, groups) {
    const totals=groups.map(([key,label])=>[label,sumGroup(formerClients,field,key)]),max=Math.max(1,...totals.map(x=>x[1]));
    return `<ul class="hd-bars">${totals.map(([label,n])=>`<li><span>${label}</span><b>${fmt(n)}</b><i aria-hidden="true"><i style="width:${100*n/max}%"></i></i></li>`).join('')}</ul>`;
  }
  function commercial() {
    const n=prospectCompanies.length, exports=sumGroup(prospectCompanies,'direction','export'), returns=sumGroup(prospectCompanies,'direction','return');
    const locale= lang==='ar'?'ar':'fr';
    const group=t('شعار المجموعة','Logo du groupe','Group logo','Logo del grupo'), unavailable=t('الشعار غير متوفر','Logo indisponible','Logo unavailable','Logo no disponible'), supplied=t('صورة من الفريق','Visuel fourni par l’équipe','Team-supplied image','Imagen facilitada por el equipo');
    const logos=formerClients.map(c=>`<li>${c.logoStatus==='template'?`<span class="hd-no-logo" aria-hidden="true">—</span>`:`<img src="client-logos/${esc(c.file)}" alt="" loading="lazy" decoding="async">`}<span dir="auto">${esc(c.name)}</span>${['group','template','supplied'].includes(c.logoStatus)?`<small>${{group,template:unavailable,supplied}[c.logoStatus]}</small>`:''}</li>`).join('');
    const sectors=bars('sector',[
      ['food',t('الفلاحة والمنتجات الطازجة','Agriculture et produits frais','Agriculture and fresh produce','Agricultura y productos frescos')],['road',t('النقل الطرقي','Transport routier','Road transport','Transporte por carretera')],['forwarding',t('وساطة الشحن واللوجستيك','Transit et logistique','Forwarding and logistics','Transitarios y logística')],['hygiene',t('النظافة المهنية','Hygiène professionnelle','Industrial hygiene','Higiene industrial')] ]);
    const markets=bars('market',[['MA',t('المغرب','Maroc','Morocco','Marruecos')],['MA-FR',t('المغرب وفرنسا · أزورا','Maroc et France · Azura','Morocco and France · Azura','Marruecos y Francia · Azura')],['PT',t('البرتغال','Portugal','Portugal','Portugal')],['ES',t('إسبانيا','Espagne','Spain','España')]]);
    return `<section class="hd-section"><h2>${t('الزبناء والأسواق','Clients et marchés','Customers and markets','Clientes y mercados')}</h2><div class="hd-market-grid"><article class="hd-panel hd-opps"><h3>${t('فرص النقل','Prospection transport','Transport prospects','Oportunidades de transporte')}</h3><div class="hd-ring" style="--export:${n?100*exports/n:0}%"><span>${count(n)}<small>${t('جهة محتملة','prospects','prospects','prospectos')}</small></span></div><ul class="hd-legend"><li><i></i>${t('تصدير من المغرب','Export du Maroc','Exports from Morocco','Exportación desde Marruecos')}<b>${exports}</b></li><li><i></i>${t('حمولة عودة إلى المغرب','Retour vers le Maroc','Return to Morocco','Retorno a Marruecos')}<b>${returns}</b></li></ul><a class="hd-more" href="prospects/?lang=${locale}">${t('دليل الزبناء المحتملين','Répertoire des prospects','Prospect directory','Directorio de prospectos')}</a></article><article class="hd-panel"><h3>${t('الزبناء حسب النشاط','Clients par activité','Customers by activity','Clientes por actividad')}</h3>${sectors}</article><article class="hd-panel"><h3>${t('الزبناء حسب البلد','Clients par pays','Customers by country','Clientes por país')}</h3>${markets}</article></div><details class="hd-clients" open><summary>${t('أسماء الزبناء وشعاراتهم','Noms et logos des clients','Customer names and logos','Nombres y logotipos de los clientes')} <bdi>(${formerClients.length})</bdi></summary><ul>${logos}</ul><a class="hd-more" href="commercial/?lang=${locale}#clients">${t('ملفات الزبناء ومصادرها','Fiches clients et sources','Customer profiles and sources','Fichas y fuentes')}</a></details></section>`;
  }
  const sources = {
    bank:'https://www.bkam.ma/content/download/829959/9043838/Bulletin%20Trimestriel%20T2%202025.pdf#page=41',
    eu:'https://home-affairs.ec.europa.eu/policies/schengen/schengen-visas/short-stay-calculator_en',
    permits:'https://www.hespress.com/قيوح-وتابارو-يحفزان-التعاون-المغربي-ا-1778052.html',
    cnr:'https://www.cnr.fr/download/file/publications/CNR%20-%20Enqu%C3%AAte%20longue%20distance%20-%202025.pdf#page=22',
    law:'https://www.economie.gouv.fr/dgccrf/les-fiches-pratiques/delais-de-paiement-les-regles-connaitre'
  };
  function season() {
    // Office des Changes, table IX-3: year-to-date tonnes to March, June, September and December 2024.
    const cumulative=[265896,393244,488569,767349];
    const quarters=cumulative.map((v,i)=>v-(cumulative[i-1]||0));
    const months=[t('يناير–مارس','Jan.–mars','Jan–Mar','Ene.–mar.'),t('أبريل–يونيو','Avr.–juin','Apr–Jun','Abr.–jun.'),t('يوليو–سبتمبر','Juil.–sept.','Jul–Sep','Jul.–sept.'),t('أكتوبر–ديسمبر','Oct.–déc.','Oct–Dec','Oct.–dic.')];
    const points=quarters.map((v,i)=>[41.5+83*i,98-84*v/300000]);
    const poly=points.map(p=>p.join(',')).join(' ');
    return `<article class="hd-panel hd-season"><h3>${t('موسم الطماطم المغربية','Saison de la tomate marocaine','Moroccan tomato season','Temporada del tomate marroquí')}</h3><p>${t('صادرات الطماطم الطازجة لكل الوجهات في 2024، بالطن.','Exportations de tomates fraîches en 2024, toutes destinations, en tonnes.','Fresh tomato exports in 2024, all destinations, tonnes.','Exportaciones de tomate fresco en 2024, todos los destinos, en toneladas.')}</p><div class="hd-drop"><bdi>−${Math.round(100*(1-quarters[2]/quarters[0]))}%</bdi><span>${t('في الربع الثالث مقارنة بالأول','au 3e trimestre par rapport au 1er','in Q3 compared with Q1','en el tercer trimestre frente al primero')}</span></div><svg class="hd-line" viewBox="0 0 332 106" preserveAspectRatio="none" aria-hidden="true"><path d="M16 14h300 M16 56h300 M16 98h300" stroke="#dce5ef" stroke-dasharray="3 4" fill="none"/><polygon points="41.5,98 ${poly} 290.5,98" fill="#e6edf8"/><polyline points="${poly}" fill="none" stroke="#173f88" stroke-width="3" stroke-linejoin="round"/>${points.map(([x,y])=>`<circle cx="${x}" cy="${y}" r="4" fill="#fff" stroke="#173f88" stroke-width="2"/>`).join('')}</svg><ol class="hd-quarters" dir="ltr">${quarters.map((v,i)=>`<li><span dir="auto">${months[i]}</span><bdi>${fmt(v)}</bdi></li>`).join('')}</ol><div class="hd-source">${link(sources.bank,t('بنك المغرب · جدول مكتب الصرف IX-3','Bank Al-Maghrib · Office des Changes, tableau IX-3','Bank Al-Maghrib · Office des Changes, table IX-3','Bank Al-Maghrib · Office des Changes, cuadro IX-3'))}</div></article>`;
  }
  function sector() {
    const row=(symbol,number,title,body,refs)=>`<div class="hd-sector-row"><div class="hd-sector-number">${icon(symbol)}<bdi>${number}</bdi></div><div><h4>${title}</h4><p>${body}</p><div class="hd-source">${refs}</div></div></div>`;
    const visa=row('visa','90 / 180',t('إقامة السائق في شنغن','Séjour du conducteur dans Schengen','Driver stays in Schengen','Estancia del conductor en Schengen'),t('للإقامة القصيرة، حتى 90 يوما في أي فترة متحركة من 180 يوما في فضاء شنغن كله، ضمن مدة التأشيرة.','Court séjour : jusqu’à 90 jours sur toute période mobile de 180 jours dans l’espace Schengen, dans la limite du visa.','Short stays: up to 90 days in any rolling 180 across Schengen, within the visa allowance.','Estancias cortas: hasta 90 días en cualquier período móvil de 180 en todo Schengen, dentro del visado.'),link(sources.eu,t('المفوضية الأوروبية','Commission européenne','European Commission','Comisión Europea')));
    const quota=row('permits',fmt(70000),t('رخص المغرب وفرنسا','Autorisations Maroc–France','Morocco–France permits','Autorizaciones Marruecos–Francia'),t('الحصة المتفق عليها للقطاع تشمل النقل الثنائي والعبور. كانت 50 ألف رخصة.','Le contingent sectoriel convenu passe de 50 000 à 70 000 autorisations pour les échanges bilatéraux et le transit.','The agreed sector quota covers bilateral transport and transit, up from 50,000 permits.','El contingente sectorial acordado para transporte bilateral y tránsito sube desde 50.000 permisos.'),link(sources.permits,t('تصريح وزير النقل · يوليو 2026','Ministre du Transport · juillet 2026','Transport minister · July 2026','Ministro de Transporte · julio 2026')));
    const pay=row('calendar',fmt(40.3),t('آجال الأداء في فرنسا · أيام','Délais de paiement en France · jours','French payment times · days','Plazos de pago en Francia · días'),t('متوسط الأداء من الزبناء المباشرين في مسح النقل البعيد لسنة 2025. السقف القانوني عند انطباق قاعدة النقل الطرقي الفرنسي 30 يوما من إصدار الفاتورة.','Moyenne observée auprès des clients directs en longue distance en 2025. Le plafond applicable au transport routier français est de 30 jours après émission de la facture.','Direct-client average in the 2025 long-haul survey. Where French road freight rules apply, the legal cap is 30 days from invoice issue.','Media de clientes directos en la encuesta de larga distancia de 2025. Cuando se aplica la norma francesa de transporte por carretera, el límite legal es de 30 días desde la emisión.'),link(sources.cnr,'CNR 2025')+' · '+link(sources.law,'DGCCRF'));
    return `<section class="hd-section"><h2>${t('عوامل تؤثر في التوسع','Facteurs de développement','Expansion factors','Factores de expansión')}</h2><div class="hd-sector-grid">${season()}<article class="hd-panel hd-conditions"><h3>${t('السائقون والرخص والتحصيل','Conducteurs, autorisations et trésorerie','Drivers, permits and collections','Conductores, permisos y cobros')}</h3>${visa}${quota}${pay}</article></div></section>`;
  }
  function backhauls() {
    const item=(symbol,title,body,refs)=>`<article class="hd-panel hd-option">${icon(symbol)}<h3>${title}</h3><p>${body}</p><div class="hd-source">${refs}</div></article>`;
    const agent=item('network',t('شراكة مع وكيل شحن','Partenariat avec un commissionnaire','Partner with a forwarder','Colaborar con un transitario'),t('يعرض الوكيل بضائع لزبناء متعددين. نقطة البداية مدينة التفريغ في أوروبا وتاريخ توفر الشاحنة.','Un commissionnaire regroupe la demande de ses clients. Le point de départ est la ville de déchargement en Europe et la date de disponibilité.','A forwarder pools shipper demand. Start with the European unloading city and the truck’s available date.','Un transitario reúne la demanda de sus clientes. El punto de partida es la ciudad europea de descarga y la fecha disponible.'),link('https://www.transuniverse.be/fr/pays-sous-les-projecteurs-le-maroc/','Transuniverse'));
    const groupage=item('boxes',t('تجميع شحنات صغيرة','Groupage de lots','Group smaller loads','Agrupar partidas'),t('الألبان واللحوم تستلزم توافق الحرارة وشروط الاستيراد. قطع السيارات خيار منفصل عند ملاءمة المقطورة ونظافتها.','Laitages et viandes exigent des températures compatibles et le respect des conditions d’importation. Les pièces automobiles sont une piste distincte si la remorque et sa propreté conviennent.','Dairy and meat require compatible temperatures and import conditions. Automotive parts are a separate option if the trailer and cleanliness are suitable.','Lácteos y carne requieren temperaturas compatibles y condiciones de importación. Las piezas de automoción son una opción aparte si el remolque y su limpieza son adecuados.'),link('https://www.attransnorthafrica.nl/site/groente-en-fruit','Attrans')+' · '+link('https://www.franceagrimer.fr/sites/default/files/2026-06/BIL-MUL-PERF_AGRI_AGRO_EXPORT_2025.pdf','FranceAgriMer')+' · '+link('https://www.onssa.gov.ma/importation-des-viandes-rouges/','ONSSA')+' · '+link('https://rtlmaroc.com/','RTL'));
    const platforms=item('search',t('البحث في بورصات الشحن','Bourses de fret','Freight exchanges','Bolsas de carga'),t('تبحث الشركة عن عرض يوافق مكان الشاحنة وموعد عودتها، ثم تتحقق من الأجرة والبضاعة مع صاحب العرض.','Chercher un lot compatible avec la position du véhicule et sa date de retour, puis confirmer le prix et la marchandise avec l’annonceur.','Find a listing that fits the truck’s location and return date, then confirm cargo and rate with the advertiser.','Buscar una carga compatible con la ubicación y fecha de retorno y confirmar precio y mercancía con el anunciante.'),link('https://www.timocom.fr/services/bourse-de-fret','TIMOCOM')+' · '+link('https://www.trans.eu/en/freight-exchange/','Trans.eu')+' · '+link('https://www.tangermedpcs.com/fr/service/bourse-de-fret','TM Fret'));
    return `<section class="hd-section"><h2>${t('فرص حمولة العودة من أوروبا','Pistes de fret retour depuis l’Europe','Return-load options from Europe','Opciones de retorno desde Europa')}</h2><p class="hd-sub">${t('خيارات للبحث عند توفر شاحنة في أوروبا. تأكيد الحمولة يتم مع صاحب البضاعة.','Pistes à explorer lorsqu’un véhicule se libère en Europe. Le chargement reste à confirmer avec le donneur d’ordre.','Options to explore when a truck is free in Europe. Each load requires confirmation with the shipper.','Opciones cuando hay un vehículo libre en Europa. Cada carga debe confirmarse con el cargador.')}</p><div class="hd-three">${agent}${groupage}${platforms}</div></section>`;
  }
  function mount() {
    if (!global.requestAnimationFrame || !global.matchMedia) return;
    const reduce=global.matchMedia('(prefers-reduced-motion: reduce)');
    const root=document.getElementById('maft-home');
    if (!root) return;
    mountRouteMap(root.querySelector('.has-route-art'),reduce);
    if (reduce.matches) return;
    const counters=[...root.querySelectorAll('.hd-count[data-count]')].map(el=>({el, value:Number(el.dataset.count), final:el.textContent}));
    let start;
    function tick(time) {
      if (!root.isConnected) return;
      start ??= time;
      const p=reduce.matches ? 1 : Math.min(1,(time-start)/540);
      for(const c of counters) c.el.textContent=p===1 ? c.final : fmt(Math.round(c.value*(1-(1-p)**3)));
      if(p<1) global.requestAnimationFrame(tick);
    }
    global.requestAnimationFrame(tick);
  }
  global.MAFTOwnerDisplay={hero,operational,commercial,sector,backhauls,mount};
})(window);
