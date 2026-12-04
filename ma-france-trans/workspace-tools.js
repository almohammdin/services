'use strict';
/* 2026-12-02: additive planning tools. Existing v2 operating records stay intact. */
Object.assign(words, {
  dashboard: ['Direction','الإدارة','Management','Dirección'],
  workbench: ['Espace de développement','مساحة التطوير','Development workspace','Espacio de desarrollo'],
  activity: ['Résultats détaillés','تفاصيل الأداء','Detailed performance','Resultados detallados'],
  tools: ['Tous les outils','كل الأدوات','All tools','Todas las herramientas'],
  investment: ['Expansion & investissement','التوسع والاستثمار','Expansion & investment','Expansión e inversión'],
  'return-planner': ['Carte & options de retour','الخريطة وخيارات العودة','Map & return options','Mapa y opciones de retorno'],
  governance: ['Décisions & délégations','القرارات والصلاحيات','Decisions & authority','Decisiones y facultades']
});
icons.investment = 'M3 20h18M5 16V9h4v7M11 16V5h4v11M17 16v-5h4v5M4 5l5-3 5 1 7-2';
icons['return-planner'] = 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2V5zm6-2v16m6-14v16M6 9h.01M18 15h.01M6 9c5 0 6 6 12 6';
icons.governance = 'M8 3h8v5H8zM3 16h6v5H3zM15 16h6v5h-6zM12 8v4M6 16v-4h12v4';
icons['groupe-2030'] = icons.investment;
words['groupe-2030'] = ['Groupe 2030','المجموعة 2030','Group 2030','Grupo 2030'];
icons.activity = icons.marketing;
icons.tools = 'M3 3h6v6H3zM15 3h6v6h-6zM3 15h6v6H3zM15 15h6v6h-6z';
icons.workbench = icons.tools;
const MAFTWorkspace = (() => {
  const RESTORE_KEY = 'maft_workspace_restore_v1';
  let recoveryNeeded = false;
  const entries = () => [
    ['investment', window.MAFTInvestment],
    ['backhaul', window.MAFTBackhaul],
    ['governance', window.MAFTGovernance]
  ];
  const clone = x => JSON.parse(JSON.stringify(x));
  function pack() {
    const modules = Object.fromEntries(entries().map(([key, api]) => [key, api.exportData()]));
    return {format:'maft-workspace',version:3,exportedAt:new Date().toISOString(),operations:clone(data),...modules};
  }
  function validate(bundle) {
    return !!bundle && bundle.format === 'maft-workspace' && bundle.version === 3 &&
      MAFTDomain.validate(bundle.operations) && entries().every(([key, api]) => api && api.validate(bundle[key]));
  }
  function apply(bundle, keepRecovery = true) {
    recoveryNeeded = false;
    if (!validate(bundle)) return false;
    const previous = pack();
    // Create the recovery copy before writing any component. A full storage quota aborts here.
    try { if (keepRecovery) localStorage.setItem(RESTORE_KEY, JSON.stringify(previous)); }
    catch { return false; }
    try {
      for (const [key, api] of entries()) {
        const result = api.importData(clone(bundle[key]));
        if (result === false || (result && result.ok === false)) throw Error('Module import failed');
      }
      data = clone(bundle.operations);
      for (const key of MAFTDomain.kinds) data[key] ??= [];
      data.audit ??= []; data.settings.editor ??= '';
      audit('import','workspace','');
      if (!persist()) throw Error('Operating import failed');
      return true;
    } catch {
      const pending = [];
      const restore = (key, api) => {
        try {
          const result = api.importData(previous[key]);
          return result !== false && !(result && result.ok === false);
        } catch { return false; }
      };
      // Release newly enlarged datasets first. Retry any failed restore after other
      // modules have freed storage; otherwise the browser quota can prevent rollback.
      for (const [key, api] of entries().reverse()) if (!restore(key,api)) pending.push([key,api]);
      for (const [key, api] of pending) if (!restore(key,api)) recoveryNeeded = true;
      data = clone(previous.operations);
      // persist() can reject concurrent changes; do not overwrite another tab's operating data.
      return false;
    }
  }
  function download(bundle, filename) {
    const a = document.createElement('a');
    const url = URL.createObjectURL(new Blob([JSON.stringify(bundle,null,2)],{type:'application/json'}));
    a.href = url; a.download = filename; a.click();
    setTimeout(() => URL.revokeObjectURL(url),1000);
  }
  return {pack,validate,apply,download,RESTORE_KEY,recoveryNeeded:()=>recoveryNeeded};
})();

exportData = function() {
  cacheContentDraft();
  if (window.MAFTInvestment.hasUnsaved() && !window.MAFTInvestment.saveDraft()) {
    toast(q('Enregistrez ou corrigez le scénario ouvert avant l’export.','احفظ السيناريو المفتوح أو صحح حقوله لإتمام التصدير.','Save or correct the open scenario to complete the export.','Guarde o corrija el escenario abierto para completar la exportación.'));
    return;
  }
  MAFTWorkspace.download(MAFTWorkspace.pack(),'ma-france-trans-workspace-'+today()+'.json');
  toast(q('Copie complète exportée.','تم تصدير نسخة شاملة.','Complete backup exported.','Copia completa exportada.'));
};
const importOperatingBackup = importBackup;
importBackup = async function(e) {
  const file = e.target.files && e.target.files[0];
  if (!file) return;
  try {
    if (file.size > 20000000) throw Error('File too large');
    const next = JSON.parse(await file.text());
    if (next.version === 2 && !next.format) { await importOperatingBackup(e); return; }
    if (!MAFTWorkspace.validate(next)) throw Error('Invalid bundle');
    if (!confirm(q('Restaurer toutes les données de ce fichier ? La version actuelle sera conservée sur cet appareil.','استعادة جميع بيانات الملف؟ ستحتفظ الأداة بالنسخة الحالية على هذا الجهاز.','Restore all data from this file? The current version will be kept on this device.','¿Restaurar todos los datos? Se conservará la versión actual en este dispositivo.'))) return;
    if (!MAFTWorkspace.apply(next)) throw Error('Storage failed');
    render(); toast(t('saved'));
  } catch {
    toast(MAFTWorkspace.recoveryNeeded()
      ? q('Restauration automatique incomplète. La copie précédente est conservée : utilisez la récupération dans les paramètres.','تعذر إكمال الاسترجاع التلقائي. النسخة السابقة محفوظة؛ استخدم زر الاستعادة في الإعدادات.','Automatic restoration was incomplete. The previous backup is retained; use the restore button in Settings.','Restauración automática incompleta. La copia anterior está guardada; utilice Restaurar en Ajustes.')
      : q('Import impossible. Vérifiez le fichier et l’espace de stockage.','تعذر الاستيراد. تحقق من الملف ومساحة الحفظ.','Import failed. Check the file and available storage.','Importación fallida. Revise el archivo y el almacenamiento.'));
  } finally { e.target.value = ''; }
};
function restoreWorkspaceBackup() {
  try {
    const backup = JSON.parse(localStorage.getItem(MAFTWorkspace.RESTORE_KEY) || 'null');
    if (!MAFTWorkspace.validate(backup)) throw Error('No backup');
    if (!confirm(q('Restaurer la copie antérieure au dernier import ?','استعادة النسخة السابقة لآخر استيراد؟','Restore the copy from before the last import?','¿Restaurar la copia anterior a la última importación?'))) return;
    if (!MAFTWorkspace.apply(backup)) throw Error('Storage failed');
    render(); toast(t('saved'));
  } catch { toast(q('Copie indisponible ou restauration impossible.','النسخة غير متوفرة أو تعذرت استعادتها.','Backup unavailable or restoration failed.','Copia no disponible o restauración fallida.')); }
}
function workspaceDataCard() {
  return `<section class="card sectiongap maft-data-card"><h2>${q('Vos données, au fil du travail','البيانات والنسخ الاحتياطي','Your data grows with your work','Sus datos crecen con el trabajo')}</h2><p>${q('Ajoutez les données quand elles sont disponibles. Les exemples identifiés se modifient ou se suppriment dans chaque outil. Le fichier complet réunit opérations, itinéraires, investissements et délégations.','حدث البيانات حسب تقدم العمل. الأمثلة التوضيحية قابلة للتعديل والحذف. النسخة الشاملة تضم سجلات التشغيل والمسارات والاستثمار والصلاحيات.','Enter data as it becomes available. Labelled examples can be edited or removed in each tool. The complete backup combines operations, routes, investment and authority records.','Introduzca datos a medida que estén disponibles. Los ejemplos identificados pueden editarse o eliminarse. La copia completa reúne operaciones, rutas, inversión y facultades.')}</p><p class="note">${q('Enregistrement dans ce navigateur. Exportez le fichier pour le transférer ou nous confier une mise à jour.','البيانات محفوظة في هذا المتصفح. صدر نسخة لنقلها إلى جهاز آخر أو الاحتفاظ بها.','Saved in this browser. Export the file to transfer it to another device or provide it for a later update.','Guardado en este navegador. Exporte el archivo para transferirlo a otro dispositivo o facilitar una actualización.')}</p><div class="controlsline">${btn(q('Exporter tout','تصدير جميع البيانات','Export all data','Exportar todos los datos'),'exportData()')}${btn(q('Importer un fichier','استيراد ملف بيانات','Import a data file','Importar datos'),"document.getElementById('importFile').click()",'secondary')}${btn(q('Récupérer avant import','استعادة النسخة السابقة','Restore pre-import copy','Restaurar copia anterior'),'restoreWorkspaceBackup()','secondary')}</div></section>`;
}
function workspaceShortcuts() {
  const cards = [
    ['return-planner',q('Itinéraires et retours','المسارات والعودة','Routes and returns','Rutas y retornos'),q('Explorez les corridors, les options et leurs sources.','استعرض المسارات وخيارات العودة ومصادرها.','Explore corridors, return options and sources.','Explore corredores, opciones y fuentes.')],
    ['investment',t('investment'),q('Comparez les modèles, les engagements et la trésorerie.','قارن طرق التوسع والالتزامات والتدفق النقدي.','Compare expansion models, commitments and cash flow.','Compare modelos, compromisos y flujo de caja.')],
    ['governance',t('governance'),q('Préparez les décisions et organisez les délégations.','أعد القرارات وحدد التفويضات والمسؤوليات.','Prepare decisions and organise delegated authority.','Prepare decisiones y organice las facultades.')]
  ];
  return `<section class="maft-shortcuts" aria-label="${esc(q('Outils de développement','أدوات تطوير الشركة','Business development tools','Herramientas de desarrollo'))}">${cards.map(([id,label,sub])=>`<a class="maft-shortcut" href="#${id}" onclick="event.preventDefault();go('${id}')"><span class="maft-shortcut-icon">${svg(id)}</span><span><strong>${label}</strong><span>${sub}</span></span></a>`).join('')}</section>`;
}
function contextualLinks(p) {
  let ids = [];
  if (['returns','return-planner'].includes(p)) ids = ['returns','return-planner'];
  if (['finance','investment','governance','groupe-2030'].includes(p)) ids = ['finance','investment','groupe-2030','governance'];
  if (p === 'team') ids = ['team','governance'];
  if (!ids.length) return '';
  return `<nav class="maft-context-nav" aria-label="${esc(q('Outils liés','الأدوات المرتبطة','Related tools','Herramientas relacionadas'))}">${ids.map(id=>`<a href="#${id}" onclick="event.preventDefault();go('${id}')" ${id===p?'aria-current="page"':''}>${t(id)}</a>`).join('')}</nav>`;
}
// Group existing destinations by the job to be done. Routes and records stay intact.
function workspaceGroups() {
  return [
    {id:'overview',label:q('Suivi','المتابعة','Overview','Seguimiento'),icon:'dashboard',route:'workbench',pages:['workbench','activity']},
    {id:'operations',label:q('Opérations','التشغيل','Operations','Operaciones'),icon:'returns',route:'returns',pages:['returns','return-planner','tasks']},
    {id:'customers',label:q('Clients','الزبناء','Clients','Clientes'),icon:'clients',route:'leads',pages:['leads','clients','marketing']},
    {id:'money',label:q('Finances','المالية','Finance','Finanzas'),icon:'finance',route:'finance',pages:['finance','investment','groupe-2030']},
    {id:'management',label:q('Gestion','الإدارة','Management','Gestión'),icon:'governance',route:'governance',pages:['governance','team','plan','diagnosis','settings']}
  ];
}
function workspaceRouteLink(id, css='maft-subnav-link') {
  return `<a class="${css}${page===id?' is-current':''}" href="#${id}" onclick="event.preventDefault();go('${id}')"${page===id?' aria-current="page"':''}>${t(id)}</a>`;
}
function workspaceNavigation() {
  if(page==='dashboard')return `<div class="maft-owner-nav">${workspaceRouteLink('dashboard')}${workspaceRouteLink('groupe-2030')}${workspaceRouteLink('workbench','maft-workbench-entry')}</div>`;
  const groups=workspaceGroups(), selected=groups.find(g=>g.pages.includes(page));
  const primary=`<div class="maft-primary-nav">${groups.map(g=>`<button type="button" class="navitem maft-group-button${selected?.id===g.id?' active':''}" data-workspace-group="${g.id}" onclick="go('${g.route}')"${selected?.id===g.id?' aria-current="true"':''}>${svg(g.icon)}<span>${g.label}</span></button>`).join('')}</div>`;
  const sub=selected?`<div class="maft-subnav" aria-label="${esc(selected.label)}"><div class="maft-subnav-label">${selected.label}</div>${selected.pages.map(id=>workspaceRouteLink(id)).join('')}${selected.id==='customers'?prospectLink('prospects/',lang,'maft-subnav-link'):''}</div>`:'';
  return primary+sub+`<div class="maft-nav-footer">${workspaceRouteLink('dashboard','maft-owner-preview')}${workspaceRouteLink('tools','maft-all-tools')}${page!=='settings'?workspaceRouteLink('settings','maft-settings-link'):''}</div>`;
}
function workspaceToolCards() {
  const descriptions={
    'groupe-2030':q('Flotte, valorisation et contrôle familial.','الأسطول وقيمة المجموعة وسيطرة العائلة.','Fleet, valuation and family control.','Flota, valoración y control familiar.'),
    workbench:q('Saisie des données et suivi du travail.','إدخال البيانات ومتابعة العمل.','Data entry and work follow-up.','Introducción de datos y seguimiento.'),
    dashboard:q('Situation enregistrée, résultats et décisions à examiner.','وضع الشركة والنتائج والقرارات المعروضة للمراجعة.','Recorded position, results and decisions for review.','Situación registrada, resultados y decisiones.'),
    activity:q('Activité, factures et résultats enregistrés.','النشاط والفواتير والنتائج المسجلة.','Recorded activity, invoices and results.','Actividad, facturas y resultados registrados.'),
    returns:q('Disponibilité, chargement et suivi des retours.','توفر الشاحنات والحمولات ومتابعة رحلات العودة.','Availability, loads and return tracking.','Disponibilidad, cargas y seguimiento de retornos.'),
    'return-planner':q('Comparer les itinéraires avec des exemples sourcés.','مقارنة المسارات بأمثلة مرتبطة بمصادرها.','Compare routes using sourced examples.','Comparar rutas con ejemplos documentados.'),
    tasks:q('Une action, un responsable et une preuve.','المهام والمسؤولون والمواعيد ونتائج العمل.','An action, an owner, a date and evidence.','Una acción, un responsable, una fecha y evidencia.'),
    leads:q('Contacts, besoins et devis de chaque prospect.','التواصل والاحتياجات وعروض الأثمان لكل زبون محتمل.','Contacts, needs and quotes for each prospect.','Contactos, necesidades y presupuestos.'),
    clients:q('Références clients et sources vérifiées.','معلومات الزبناء وروابط مصادرها.','Client references and verified sources.','Referencias de clientes y fuentes verificadas.'),
    marketing:q('Messages et actions commerciales à adapter.','نصوص التواصل وأعمال تطوير العلاقات.','Messages and commercial actions to adapt.','Mensajes y acciones comerciales adaptables.'),
    finance:q('Factures, paiements et coûts par devise.','الفواتير والتحصيل والمصاريف حسب العملة.','Invoices, payments and costs by currency.','Facturas, cobros y costes por moneda.'),
    investment:q('Comparer les engagements et la trésorerie.','مقارنة طرق التوسع والالتزامات والسيولة.','Compare expansion, commitments and cash flow.','Comparar expansión, compromisos y caja.'),
    governance:q('Préparer une décision et préciser les responsabilités.','إعداد القرارات وتحديد مسؤوليات المراجعة والموافقة والتنفيذ.','Prepare a decision and clarify responsibilities.','Preparar decisiones y aclarar responsabilidades.'),
    team:q('Répartition des rôles et organisation du travail.','توزيع الأدوار وتنظيم عمل الفريق.','Roles and team organisation.','Funciones y organización del equipo.'),
    plan:q('Actions proposées pour les 90 jours.','الأعمال المقترحة لخطة 90 يوما.','Proposed actions for the 90-day plan.','Acciones propuestas para el plan de 90 días.'),
    diagnosis:q('Examiner les moyens et les points à vérifier.','مراجعة الإمكانيات والنقاط التي تحتاج إلى تحقق.','Review capabilities and items to verify.','Revisar capacidades y puntos por verificar.'),
    settings:q('Coordonnées, sauvegardes et restauration.','بيانات الشركة والنسخ الاحتياطي والاستعادة.','Company details, backups and recovery.','Datos de empresa, copias y restauración.')
  };
  return `<div class="maft-tool-groups">${workspaceGroups().map(g=>`<section class="card maft-tool-group"><h2>${svg(g.icon)}${g.label}</h2><div>${(g.id==='overview'?['dashboard','activity']:g.pages).map(id=>`<a href="#${id}" onclick="event.preventDefault();go('${id}')"><strong>${t(id)}</strong><span>${descriptions[id]}</span></a>`).join('')}${g.id==='customers'?`<div class="maft-directory-link">${prospectLink('prospects/',lang,'')}<p>${q('Annuaire sourcé pour préparer la prospection.','دليل الزبناء المحتملين مع مصادر المعلومات.','A sourced directory to prepare outreach.','Directorio documentado para preparar contactos.')}</p></div>`:''}</div></section>`).join('')}</div>`;
}
function workspaceToolsView() {
  return heading(q('Choisissez selon votre travail du moment.','اختر الأداة المناسبة لعملك.','Choose the tool for the task at hand.','Elija la herramienta para la tarea actual.'))+workspaceToolCards();
}
function workspaceWorkbenchView() {
  return heading(q('Saisie des données et suivi des actions. Les résultats enregistrés apparaissent dans « Direction ».','إدخال البيانات ومتابعة العمل. تظهر النتائج المسجلة في صفحة الإدارة.','Enter data and follow up work. Recorded results appear under Management.','Introduzca datos y siga el trabajo. Los resultados registrados aparecen en Dirección.'))+`<section class="maft-workbench-actions" aria-label="${esc(q('Actions courantes','العمليات المتكررة','Common actions','Acciones habituales'))}">${btn(q('Ajouter un retour','إضافة رحلة عودة','Add a return trip','Añadir un retorno'),"edit('returns')")}${btn(q('Ajouter une facture','إضافة فاتورة','Add an invoice','Añadir una factura'),"edit('finance',null,{kind:'invoice'})",'secondary')}${btn(q('Suivre les actions','متابعة المهام','Track tasks','Seguir tareas'),"go('tasks')",'secondary')}</section>`+workspaceToolCards();
}
render = function() {
  document.documentElement.lang = lang;
  document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
  $('#lang').value = lang;
  const views = {dashboard:()=>window.MAFTHome.render(),workbench:workspaceWorkbenchView,activity:dashboard,tools:workspaceToolsView,diagnosis,returns:returnsView,tasks,leads,clients:clientsView,finance,marketing,plan,team,settings};
  const modules = {'groupe-2030':window.MAFTGroup2030,'investment':window.MAFTInvestment,'return-planner':window.MAFTBackhaul,'governance':window.MAFTGovernance};
  for (const [id, api] of Object.entries(modules)) views[id] = () => api.render();
  if (!views[page]) page = 'dashboard';
  if(document.documentElement.dataset)document.documentElement.dataset.workspaceView=page==='dashboard'?'owner':'development';
  $('#nav').innerHTML = workspaceNavigation();
  $('#spaceLabel').textContent=page==='dashboard'?t('dashboard'):t('workbench'); $('#localLabel').textContent=t('local');
  $('#ownerWorkspaceLink').textContent=t('workbench');
  document.title = page === 'dashboard' ? 'MA France Trans · '+t('dashboard') : 'MA France Trans · Pilotage';
  $('#crumb').textContent=t(page); $('#footerText').textContent=t('footer');
  $('#credit').textContent=t('credit'); $('#cancel').textContent=t('cancel'); $('#save').textContent=t('save');
  let html = contextualLinks(page) + views[page]();
  if (page === 'dashboard') html += `<nav class="maft-context-nav" aria-label="${esc(t('groupe-2030'))}">${workspaceRouteLink('groupe-2030')}</nav>`;
  if (['settings','investment','governance'].includes(page)) html += workspaceDataCard();
  $('#main').innerHTML = html;
  if (modules[page]) modules[page].mount();
  if (page === 'dashboard') window.MAFTHome.mount();
};
const workspaceGoBase=go;
go=function(p) {
  if (!workspaceGroups().some(g=>g.pages.includes(p)) && !['dashboard','tools'].includes(p)) return;
  if (page==='return-planner' && p!==page) window.MAFTBackhaul.cleanup();
  if (page!==p && location.hash!=='#'+p && typeof history.pushState==='function') history.pushState(null,'','#'+p);
  workspaceGoBase(p);
  $('#main').focus({preventScroll:true});
};
// Hash links work from shared URLs, browser back/forward, and contextual links.
window.addEventListener('hashchange', () => {
  const next = location.hash.slice(1);
  if (Object.prototype.hasOwnProperty.call(icons,next) && next !== page) go(next);
});
try {
  const requested = new URLSearchParams(location.search).get('lang');
  if (['ar','fr','en','es'].includes(requested)) {
    lang = requested; localStorage.setItem('maft_language',lang);
  }
} catch {}

/** Sources, display texts and illustrative group scenarios; amounts in MAD millions. */
const group2030Sources = {
  "rule": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=374",
  "main": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=372",
  "circular": "https://www.ammc.ma/sites/default/files/Circulaire%20AMMC%20n%C2%B0%2003-19%20_op%C3%A9rations_%20et%20_informations_%20financi%C3%A8res.pdf#page=31",
  "forex": "https://www.oc.gov.ma/fr/personnes-morales/investissements-a-l-etranger",
  "incoming": "https://www.oc.gov.ma/fr/etrangers-residents-au-maroc/realisation-de-l-investissement-etranger-au-maroc",
  "tax": "https://www.impots.gouv.fr/sites/default/files/media/10_conventions/maroc/maroc_convention-avec-le-maroc_fd_2177.pdf",
  "company": "https://adala.justice.gov.ma/api/uploads/2024/12/12/Soci%C3%A9t%C3%A9s%20Anonymes-1734015032558.pdf",
  "timar": "https://www.ammc.ma/sites/default/files/Timar_2023.pdf",
  "t2022": "https://www.ammc.ma/sites/default/files/Timar_2022_0.pdf",
  "sector": "https://www.ammc.ma/sites/default/files/NI_TIMAR_004_2024.pdf#page=25",
  "stef": "https://www.stef.com/corporate/en/newsroom/press-release/annual-results-2025",
  "disty": "https://www.ammc.ma/sites/default/files/Prospectus_Disty%20Technologies_017_2022.pdf#page=28",
  "cnr": "https://www.cnr.fr/download/file/publications/CNR%20-%20Enqu%C3%AAte%20longue%20distance%20-%202025.pdf#page=16",
  "geff": "https://ebrdgeff.com/morocco/fr/projects/3353/",
  "ifrs": "https://www.ifrs.org/content/dam/ifrs/project/pir-ifrs-15/rfi-iasb-2023-4-pir-ifrs-15.pdf#page=20",
  "opcc": "https://www.ammc.ma/fr/espace-epargnants/opcr-organismes-de-placement-en-capital-risque",
  "direct": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=380",
  "wits": "https://wits.worldbank.org/trade/comtrade/en/country/MAR/year/2025/tradeflow/Exports/partner/ALL/product/070200",
  "wits24": "https://wits.worldbank.org/trade/comtrade/en/country/MAR/year/2024/tradeflow/Exports/partner/ALL/product/070200",
  "fifa": "https://inside.fifa.com/organisation/congress/media-releases/extraordinary-congress-appoints-hosts-of-2030-and-2034-editions-of-fifa-world-cup",
  "oncf": "https://www.oncf.ma/fr/content/download/131264/3066662/file/RFA%202025-VF.pdf#page=5",
  "tanger": "https://www.tangermedport.com/wp-content/uploads/press-releases/2026/CP-TMPA-PORT-ACTIVITY-REPORT-IN-2025.pdf",
  "sonarges": "https://www.sonarges.ma/en/horizon-2030/",
  "eu": "https://www.euronext.com/en/listing/raise-capital/how-go-public/choosing-market",
  "euLogo": "https://athens.euronext.com/sites/default/files/2026-04/Euronext_Brand_Guidelines_2026.pdf#page=3",
  "logoCasa": "data:image/webp;base64,UklGRsIFAABXRUJQVlA4ILYFAABwGgCdASoyAEsAPlUijkSjoiEVm250OAVEswBl685hZ9S+UDrd+r4YDvkbblufVD+zPqA/Sv1XfRn/pt8q9ADpT/8vX/H5bwx8Evp1JB95sSiBR/mcmJ+kf77wwdTK9F4ubwb2APzd/y/TizmvTn7IfAH/Lv6x/1DnWHK09nPTMjKjFftwDlKC6Cl8pOL18DnaglzTn/2D9ItlWJaPUp02YOKiMu5iu96b5rPzxdTi9mCgns6nzURmCNP2WgOBQ7gtOZdmEA5R4XQWgpjGjEAVIVLG9KZy/C1/rkeAAP7+F/9yGjnED7Y0kabTW+VGZh9ZehJEzxImx/jKZL47nDbjawQSxbw/oQeUnCL/+kI5ANtuttWtY6f/5PXfNc8cvV98zD8NZEOsRvdYYrfesrGo6BnqTfC7D4BVDHEPf6korQmxsUpHhmc2Vo13+WhxpjeT4GkLZc5j0QJKyTg4ZVjsVpMvdW7+pgkkDTiPHYCZ23lIlHxr8lfafOi0x0XR5OCEGLF1oTBjbyfrsCVHQPiY5KRa9weNiM9ckY9GXMJQws/x0/aFri9moTHcdaY7IV0p868d5Rr7+AaU04bv3IlhvgXvGOw6TBkkY2vWFYI0HqqkY1dN0gsOMmrRdHieagNLyp880tUmZinz2TYLqNip2lCyvGL8wodKHXoIf6TsXxkNq/QI6zZctLIVSBXMko5LhEfFCaZCd4sKEea4n2JHNTwQpG1HzVQoIR130gkyO3M3n+hBRMZknos7vFOqocz9FYPyVRpaOJgzMab86kLuEVpr5OGeGx3TbJfmlzzZfotD8JDd7ZJkdt4nj7c3hzBuNdBaN06nOaCXmxEPIhhUAAHf/2e+YowpLoVE5BuWmWjjx9W0MwQTMFinHc2WholJpKtND/u6q/nZHZ7K3R1NuRHU8BfnrBshHVM6iF01YPx0vKTxvh1sIY982DnLVWlVYeuWY5GN824I6b8CB0UBQgOIAD1vBFn0ldK9C3DEdOkpHuP15jq/oNWnfmswKLgj6RFv+xdYtmd0vmLYcR7GNPTLpKPxb+ExkgiWHRntf43HlRvF4YbHfr3YYUdqNGI3FWO92Z26+bnKsiIJxnMyLhoVvd7H6xxbZV7WBvEkVcylHbN2f/CMILh/i0qm6HOE00dLi1h9Ad/v6pATA4lSee1TcUVKeHju2KmceArRitcl0GL4p1fCpiAcv2MHJwaduTMlVGMrmJd0CsoEPv6bfKlyXt+ploJ23biWX3Nz0Hu1tn0ps5CZR0bqCsEQdNaFH3yw3Kb+/TfjH0euGMSlG1H7vpptH5TIZsTgDuFD5Vfqgifz3j3KSdvHdFT988OLjxJ8L2eni+s6meEX4+xWlP2pmnGY9a83O+VauHYlkDPx0pEfqNCllQU9p0eXadk5R6sf9FsuOSoCdr3lM5qkmA4hfvp/iq0jZ8wxLjyeoMyW00Vvf7+ZVCI1L+vDRFp5XbS5y7tYTaoYte3Sr7USpD9bzaLzCidjOxHFwuAeXYBv0UNkNBHlIdfNS35gLHnLfdqZC/gjcwsc1NV9d8Yprk6m9Ropf1dfax0IHEyWrjzzP75GXoauqUTnJaLcxnw2A1obhv+4o5Rh3oNY+X5+nkFmJ4cJDfP7jZSs68XMc+++XfN++aubHFDSb9MTE6sIVyLlgaSqK+TRKB8jAzBMrLTfSoH4M+rizWTWpom98h3ZHbcQu5V8Pyyq94ZDcuorvNHYlpSr1SCZ8mDcgOCtP5AL+e8mN03MoTgd70Q2nrr+y/OgOcpudihwlV+GLXM0Or+AzW//4EGJo+Q8tqpP6AlWFHVCVu6efr8zGwtASUMuw27O3GODkEDWZWB5goecbJJzG6XLR6Jtij/I+ttu7cmsRng0HDJc7GF5XZ4zGdhPFRDJ6NKt1hJggfxG9qAR7A3uo/TNgfdyTxtd7FIdkaZXAAAA",
  "logoAMMC": "https://www.ammc.ma/sites/default/files/AMMC.png",
  "placement": "https://www.ammc.ma/sites/default/files/Loi%20n%C2%B0%2044-12.pdf#page=2",
  "lic": "https://www.boe.es/buscar/act.php?id=BOE-A-2015-3989",
  "licfr": "https://www.legifrance.gouv.fr/jorf/id/JORFTEXT000000507080",
  "law596": "https://adala.justice.gov.ma/api/uploads/2024/03/26/LA%20SOCIETE%20EN%20NOM%20COLLECTIF-1711463631100.pdf#page=40",
  "casaDossier": "https://media.casablanca-bourse.com/sites/default/files/RG_VF.pdf#page=6",
  "euForms": "https://www.euronext.com/en/listing/raise-capital/how-go-public/rules-fees-and-forms",
  "altB": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=374",
  "gov": "https://adala.justice.gov.ma/api/uploads/2024/12/12/Soci%C3%A9t%C3%A9s%20Anonymes-1734015032558.pdf#page=51",
  "marsa": "https://www.ammc.ma/sites/default/files/R%C3%A9sum%C3%A9_MARSA_IPO_014_2016_ANG_0.pdf#page=16",
  "logoEU": "https://www.euronext.com/themes/custom/euronext_com/logo.svg",
  "legal36": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20F%C3%A9vrier%202024_2.pdf#page=46",
  "casaIdentity": "https://www.ammc.ma/sites/default/files/CP%20OFFRE%20PME%20VF%5B1%5D_0_0.pdf"
};
const group2030Photos = [
  {
    "ar": "ميناء طنجة المتوسط",
    "fr": "Le port de Tanger Med",
    "src": "https://upload.wikimedia.org/wikipedia/commons/a/a0/PortofTangerMed1.jpg",
    "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/a/a0/PortofTangerMed1.jpg/1280px-PortofTangerMed1.jpg",
    "credit": "Adam Cli",
    "lic": "CC BY-SA 4.0",
    "licurl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "file": "https://commons.wikimedia.org/wiki/File:PortofTangerMed1.jpg",
    "official": "https://www.tangermedport.com/wp-content/uploads/press-releases/2026/CP-TMPA-PORT-ACTIVITY-REPORT-IN-2025.pdf",
    "captionAr": "535,203 حركة شاحنات دولية في 2025. نمو 3.6% يشمل جميع البضائع.",
    "captionFr": "535 203 passages de camions TIR en 2025, en hausse de 3,6 %, toutes marchandises confondues."
  },
  {
    "ar": "ملعب طنجة الكبير",
    "fr": "Le Grand Stade de Tanger",
    "src": "https://upload.wikimedia.org/wikipedia/commons/2/20/Tangier_Stadium.jpg",
    "credit": "Ymax2016",
    "lic": "CC0 1.0",
    "licurl": "https://creativecommons.org/publicdomain/zero/1.0/",
    "file": "https://commons.wikimedia.org/wiki/File:Tangier_Stadium.jpg",
    "official": "https://inside.fifa.com/organisation/congress/media-releases/extraordinary-congress-appoints-hosts-of-2030-and-2034-editions-of-fifa-world-cup",
    "captionAr": "صورة من 2025. أُسند تنظيم 2030 إلى المغرب وإسبانيا والبرتغال. فرصة النقل المبرد تبدأ بعقد تموين أو توزيع.",
    "captionFr": "Photo de 2025. Le Maroc, l’Espagne et le Portugal accueilleront le Mondial 2030. Un contrat de restauration ou de distribution doit précéder toute réservation de capacité."
  },
  {
    "ar": "البراق في محطة القنيطرة",
    "fr": "Al Boraq en gare de Kénitra",
    "src": "https://upload.wikimedia.org/wikipedia/commons/4/4e/Al-Boraq-_Gare_de_Kenitra_20220712.jpg",
    "thumb": "https://thumb.wikimedia.org/wikipedia/commons/thumb/4/4e/Al-Boraq-_Gare_de_Kenitra_20220712.jpg/1280px-Al-Boraq-_Gare_de_Kenitra_20220712.jpg",
    "credit": "M.Amgas",
    "lic": "CC BY-SA 4.0",
    "licurl": "https://creativecommons.org/licenses/by-sa/4.0/",
    "file": "https://commons.wikimedia.org/wiki/File:Al-Boraq-_Gare_de_Kenitra_20220712.jpg",
    "official": "https://www.oncf.ma/fr/content/download/131264/3066662/file/RFA%202025-VF.pdf#page=5",
    "captionAr": "صورة القطار العامل في 2022. أُطلقت أشغال خط القنيطرة–مراكش في 2025 ضمن برنامج ONCF الكلي البالغ 96 مليار درهم إلى 2030.",
    "captionFr": "Train en service en 2022. Les travaux Kénitra–Marrakech ont été lancés en 2025 dans le programme global de l’ONCF de 96 milliards de dirhams à horizon 2030."
  }
];
const group2030Plan = {
  "growth": [
    [
      2027,
      10,
      35,
      45,
      60.75,
      4.86,
      1.22,
      12
    ],
    [
      2028,
      20,
      80,
      100,
      135,
      13.5,
      5.4,
      28
    ],
    [
      2029,
      35,
      165,
      200,
      270,
      30,
      15.3,
      42
    ],
    [
      2030,
      45,
      180,
      225,
      303.75,
      34,
      17,
      48
    ]
  ],
  "fund": [
    [
      "التأسيس",
      "Ouverture",
      15.6,
      3,
      6.6,
      12,
      0,
      0
    ],
    [
      "2027",
      "2027",
      7.8,
      4.2,
      5,
      6,
      1,
      0
    ],
    [
      "2028",
      "2028",
      31.2,
      6.8,
      12,
      18,
      8,
      0
    ],
    [
      "2029",
      "2029",
      27.3,
      8.7,
      12,
      4,
      20,
      0
    ],
    [
      "2030",
      "2030",
      11.7,
      9.3,
      0,
      -10,
      16.75,
      14.25
    ]
  ],
  "time": [
    [
      "early",
      "أقرب نافذة · النصف الثاني 2027",
      "Première fenêtre · S2 2027",
      "كان هذا موعد اختبار للشركة الأصغر. في تصميم المجموعة المستهدفة، سنة 2027 تقدر 1.22 مليون ربحاً. يُبكّر الموعد فقط إذا ضُم نشاط مربح قائم بقوائم تاريخية قابلة للمراجعة وموافقات مكتملة.",
      "Cette fenêtre concernait un périmètre plus petit. Le modèle prévoit 1,22 M MAD de résultat en 2027. L’accélération supposerait l’acquisition d’une activité déjà rentable, avec comptes vérifiables et autorisations."
    ],
    [
      "q1",
      "الربع الأول 2028 · 12 شهراً",
      "T1 2028 · 12 mois",
      "أبريل 2027 إلى مارس 2028. تُستعمل الأشهر للتجميع والتدقيق وعقود المغرب وفرنسا. ربح 2027 التقديري يبرر نحو 14.8 مليوناً قبل الزيادة عند 12.1×.",
      "D’avril 2027 à mars 2028 : consolidation, audit et contrats franco-marocains. Le résultat indicatif 2027 justifie environ 14,8 M MAD avant émission à 12,1×."
    ],
    [
      "mid",
      "منتصف 2028 · 18 شهراً",
      "Mi-2028 · 18 mois",
      "يناير 2027 إلى يونيو 2028. مرحلة جولة نمو أو تجريب هولندا. حتى كامل ربح 2028 المتوقع، 5.4 ملايين، يعطي 65.34 مليوناً قبل الزيادة عند 12.1×.",
      "De janvier 2027 à juin 2028 : financement de croissance et pilote néerlandais. Même le résultat prévu pour tout 2028, 5,4 M MAD, représente 65,34 M MAD avant émission à 12,1×."
    ],
    [
      "2029",
      "إدراج مشروط أواخر 2029",
      "Fin 2029 sous conditions",
      "نافذة استثنائية إذا تحققت الربحية مبكراً، وتوافرت حسابات مرحلية مفحوصة وطلبات استثمار كافية. الاعتماد أكبر على التوقعات.",
      "Une fenêtre exceptionnelle si les objectifs sont atteints tôt, les comptes intermédiaires sont revus et la demande des investisseurs est suffisante. Une partie de la valorisation reste prévisionnelle."
    ],
    [
      "2030",
      "الهدف · النصف الثاني 2030",
      "Cible · S2 2030",
      "من يناير إلى مارس تُقفل حسابات 2029. من أبريل إلى يونيو تُعتمد النتائج والملكية والتقييم. من يوليو إلى سبتمبر يُودع الملف وتُحدّث الحسابات عند اللزوم. من سبتمبر إلى ديسمبر يُطرح العرض بعد التأشيرة والقبول. 2031 بديل إذا تأخر الربح أو التجميع سنة.",
      "Clôturer 2029 entre janvier et mars, valider les comptes, le périmètre et le prix entre avril et juin, puis déposer le dossier et actualiser les comptes entre juillet et septembre. Offre entre septembre et décembre sous réserve de visa et d’admission. Repli sur 2031 en cas de retard d’un exercice."
    ]
  ],
  "operations": [
    [
      "2027 · المغرب وفرنسا",
      "2027 · Maroc et France",
      "قابضة مغربية SA تمتلك الناقلين بموافقة الأبناء وتقييم مستقل. يظل كل ناقل طرفاً في رخصه وعقوده وتأمينه. يدير حسن المجموعة، ويتولى مسؤول عمليات في كل بلد التنفيذ، ويقفل مدير مالي الحسابات شهرياً.",
      "Une SA holding marocaine détient les deux transporteurs après accord des enfants et évaluation indépendante. Chaque exploitant conserve ses licences, ses contrats et son assurance. Hassan dirige le groupe, avec un responsable d’exploitation par pays et une clôture financière mensuelle."
    ],
    [
      "2028 · تجريب هولندا",
      "2028 · Pilote néerlandais",
      "عقد تصدير من المغرب وعميل عودة في فرنسا أو هولندا، مع تدقيق شروط العبور والترخيص والتأمين. يُقاس الهامش لكل رحلة وأيام الانتظار والعودة المحملة والتحصيل قبل إضافة سعة.",
      "Contractualiser le flux export et le retour en France ou aux Pays-Bas. Vérifier autorisations, assurance et transit, puis suivre marge par rotation, attente, retours chargés et encaissements avant toute extension."
    ],
    [
      "2029 · تشغيل قابل للتوسع",
      "2029 · Passage à l’échelle",
      "تثبيت سعة الناقلين الشركاء بعقود جودة ودرجات حرارة وتعويضات. إزالة فواتير الطرفين من الحسابات المجمعة. اختبار أكبر عميل، هامش التعهيد، سلامة البضاعة والسيولة.",
      "Sécuriser les capacités partenaires : qualité, températures, indemnisation. Éliminer les opérations intragroupe, tester la concentration clients, la marge de sous-traitance, les sinistres et le besoin de trésorerie."
    ],
    [
      "2030 · الطرح",
      "2030 · Introduction",
      "يحدد المجلس مقدار التخارج بعد قياس احتياج السيولة. تُفحص عقود التوزيع والتموين المرتبطة بالأحداث حسب كل عميل. إيراد المونديال المفترض في الحالة الأساسية يساوي صفراً.",
      "Le conseil fixe la cession après validation du besoin en fonds de roulement. Les contrats événementiels se vérifient client par client. Le scénario central n’intègre aucune recette liée au Mondial."
    ]
  ],
  "routes": [
    [
      "تمويل العائلة والإيجار",
      "Famille et crédit-bail",
      "المسار الأساسي المقترح. 35.6 مليون درهم رأسمال عائلي تراكمي حتى نهاية 2029 وصافي دين 40 مليوناً. يحتفظ حسن بنسبة 80% قبل الطرح إذا حافظت العائلة على النسب. قدرة العائلة على التمويل بلا مصدر.",
      "Scénario central : 35,6 M MAD de fonds propres familiaux cumulés et 40 M MAD de dette nette fin 2029. Hassan garde 80 % avant IPO si les apports sont proportionnels. Capacité de financement familiale non documentée.",
      "geff"
    ],
    [
      "شريك استراتيجي",
      "Partenaire industriel",
      "نبدأ بعقد حمولة عودة أو حجز سعة قبل منحه أسهماً. إذا طلب حصة، تُدخل في الحاسبة لتحديد أثرها على سيطرة حسن. الحصرية والحد الأدنى للحجم يجري التفاوض عليهما.",
      "Commencer par un contrat de fret retour ou de capacité. Si une participation est demandée, en mesurer la dilution. Négocier exclusivité, prix et volume minimum.",
      "timar"
    ],
    [
      "صندوق استثمار أو OPCC",
      "Fonds de capital-investissement ou OPCC",
      "تمويل للنمو وخبرة حوكمة، مقابل حقوق معلومات ومجلس وطريق تخارج. حدّد من يتحمل بيع أسهم الصندوق عند الإدراج حتى لا يستهلك طلب المستثمرين المخصص لزيادة رأس المال.",
      "Financement de croissance et gouvernance contre droits d’information, représentation et voie de sortie. Quantifier la vente du fonds pour protéger la tranche primaire.",
      "opcc"
    ],
    [
      "الصديق على مراحل",
      "Investisseur proche, par tranches",
      "خيار نمو بشروط تجارية. يُفصل رأس المال الدائم عن التسهيل المشروط أو التأجير. كل دين مسحوب يدخل التقييم وخدمة الدين. لا تفترض الخطة التزاماً بعشرة ملايين يورو.",
      "Financement sur conditions commerciales. Distinguer fonds propres, ligne conditionnelle et crédit-bail. Tout tirage change dette nette et service de dette. Aucun engagement de dix millions d’euros n’est documenté.",
      "incoming"
    ],
    [
      "اكتتاب مختلط أو تسعير مباشر",
      "IPO mixte ou cotation directe",
      "الاكتتاب المختلط يجمع طلباً بقيمة 60 مليوناً في الحالة الأساسية. أما التسعير المباشر فيتطلب انتشار الأسهم لدى الجمهور. يجوز بإذن البورصة عرض أسهم للبيع في أول جلسة. التمويل الأولي يحتاج إصداراً وتمويلاً واضحين.",
      "L’IPO mixte demande 60 M MAD de souscriptions dans le cas central. La cotation directe requiert une diffusion préalable ; une mise en vente le premier jour peut être autorisée. Les fonds nouveaux nécessitent une émission souscrite.",
      "direct"
    ]
  ]
};

function buildGroupIpo(U,photos,D) {
  'use strict';
  const ar=()=>lang==='ar', tr=(a,f)=>ar()?a:f, fmt=(n,d=2)=>new Intl.NumberFormat(ar()?'en-US':'fr-FR',{maximumFractionDigits:d}).format(n);
  const estimate=()=>tr('تقدير النموذج · بلا مصدر للشركة','Estimation du modèle · entreprise non documentée');
  const our=()=>`<small class="ipo-source"><img src="logo.webp" alt="" width="22" height="16"> ${estimate()}</small>`;
  const src=(href,title)=>`<a class="ipo-source" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${esc(title)} ↗</a>`;
  const sourced=(href,title,img)=>`<a class="ipo-source" href="${esc(href)}" target="_blank" rel="noopener noreferrer">${img?`<img src="${esc(img)}" alt="" width="30" height="18" loading="lazy">`:''}${esc(title)} ↗</a>`;
  const official=(k,label)=>src(U[k],label);
  const tab=(heads,rows)=>`<div class="ipo-table-wrap"><table><thead><tr>${heads.map(h=>`<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(r=>`<tr>${r.map((c,i)=>i?`<td>${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('')}</tbody></table></div>`;
  const section=(id,title,html)=>`<section id="ipo-${id}" class="ipo-section"><h2>${title}</h2>${html}</section>`;
  const card=(title,body,refs='')=>`<article class="ipo-card"><h3>${title}</h3><p>${body}</p>${refs}</article>`;
  const fields=[
    ['post','قيمة الأسهم بعد الاكتتاب','Capitalisation après IPO',200,1,2000,.1],
    ['primary','زيادة رأس المال للشركة','Émission primaire',15,0,2000,.1],['sale','تخارج حسن','Cession de Hassan',45,0,2000,.1],
    ['owner','حصة حسن قبل الطرح (%)','Part de Hassan avant IPO (%)',80,0,100,.01],
    ['debt','صافي الدين قبل الطرح','Dette nette avant IPO',40,-1000,2000,.1],
    ['pe','مضاعف صافي الربح','Multiple P/E',12.1,.1,100,.1],['ev','مضاعف EBITDA','Multiple VE/EBITDA',7.5,.1,100,.1],
    ['margin','هامش الربح الصافي (%)','Marge nette (%)',5.67,.01,100,.01],['unit','مبيعات الوحدة في السنة','CA annuel par unité',1.35,.01,20,.01]
  ];
  const base=Object.fromEntries(fields.map(x=>[x[0],x[3]]));
  let state={...base}, chosen='central', timeline='2030';
  const presets=[
    ['low','قيمة 100','Valeur 100',100,10,40,80],['mid','قيمة 150','Valeur 150',150,15,40,80],
    ['central','تخارج 45','Cession 45',200,15,45,80],['fifty','تخارج 50','Cession 50',200,10,50,80],
    ['friend','الصديق يملك 25%','Investisseur à 25 %',200,15,45,60],['hybrid','مساهمة مرحلية 5%','Entrée à 5 %',200,10,40,76]
  ];
  function calc(s) {
    const pre=s.post-s.primary,held=pre*s.owner/100;
    if(!Object.values(s).every(Number.isFinite)||pre<=0||s.sale>held||pre+s.debt<=0||fields.some(([key,,,,min,max])=>s[key]<min||s[key]>max))return null;
    const profit=pre/s.pe,ebitda=(pre+s.debt)/s.ev,revenue=profit*100/s.margin;
    return {pre,profit,ebitda,revenue,units:Math.ceil(revenue/s.unit),stake:100*(held-s.sale)/s.post,publicPct:100*(s.primary+s.sale)/s.post,minOwner:100*(.5*s.post+s.sale)/pre,ev:pre+s.debt};
  }
  const total=(n)=>`<bdi>${fmt(n)}</bdi>`;
  const pictograms={"post":"M3 20h18M5 17V9h3v8m3 0V4h3v13m3 0v-6h3v6","sale":"M3 6h16v3H5a2 2 0 0 1 0-4h13M3 7v12h18V9H5m11 4h5","primary":"M12 3v11m-4-4 4 4 4-4M4 15v5h16v-5","stake":"M12 2 4 6v6c0 5 4 8 8 10 4-2 8-5 8-10V6l-8-4Zm-4 10 3 3 5-6"};
  function overview(){
  const v=calc(state), units=tr('م د.م.','M MAD');
  const defs=[['post','قيمة الأسهم بعد الزيادة','Capitalisation après émission'],['sale','بيع حسن قبل الضريبة','Cession brute de Hassan'],['primary','مال جديد للشركة','Fonds nouveaux bruts'],['stake','حصة حسن بعد الطرح','Part finale de Hassan']];
  const figures=defs.map(([key,a,f])=>{const value=key==='stake'?v?.stake:state[key];return `<div class="ipo-kpi"><span class="ipo-kpi-icon" aria-hidden="true"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="${pictograms[key]}"/></svg></span><strong dir="ltr">${Number.isFinite(value)?fmt(value)+(key==='stake'?'%':' '+units):'—'}</strong><span>${tr(a,f)}</span>${our()}</div>`}).join('');
  if(!v)return `<div class="ipo-kpis">${figures}</div>`;
  const bought=state.primary+state.sale,retained=state.post-bought;
  const parts=[[retained,tr('أسهم محتفظ بها','Titres conservés')],[state.sale,tr('بيع حسن','Cession Hassan')],[state.primary,tr('للشركة','Primaire')]];
  const labels=parts.map(([x,n])=>`${n} ${fmt(x)} ${units}`).join(' · ');
  return `<div class="ipo-kpis">${figures}</div><div class="ipo-allot"><div class="ipo-allot-bar" role="img" aria-label="${esc(labels)}">${parts.map(([x])=>`<i style="flex:${x} 1 0%"></i>`).join('')}</div><small>${labels}</small></div><p class="ipo-note">${tr('حجم العرض المحسوب','Montant de l’offre simulée')} <bdi>${fmt(bought)} ${units}</bdi>. ${tr('تمثل الأسهم المحتفظ بها ما يبقى للمساهمين في المجموعة. يضاف أي بيع لمستثمر آخر إلى حجم العرض. القيم افتراضات للمجموعة المستقبلية.','Les titres conservés restent investis. Une cession par un autre investisseur s’ajoute à l’offre. Ces valeurs sont des hypothèses pour le groupe futur.')}</p>`;
}
  function calculated(){
    const d=calc(state);
    if(!d)return `<p class="ipo-bad" role="status">${tr('أدخل قيماً صالحة. يجب أن تبقى قيمة موجبة قبل الزيادة وألّا يتجاوز البيع قيمة أسهم حسن.','Vérifiez les valeurs : les fonds propres avant émission doivent être positifs et la cession ne peut dépasser les titres de Hassan.')}</p>`;
    const rows=[[tr('حصة حسن بعد الطرح','Part finale de Hassan'),fmt(d.stake)+'%'],[tr('الملكية قبل الزيادة','Fonds propres pré-IPO'),fmt(d.pre)],[tr('الربح الصافي المطلوب','Résultat net requis'),fmt(d.profit)],[tr('EBITDA المطلوب','EBITDA requis'),fmt(d.ebitda)],[tr('رقم المعاملات المطلوب','Chiffre d’affaires requis'),fmt(d.revenue)],[tr('وحدات مكافئة لسنة كاملة','Équivalents-camions annuels'),fmt(d.units,0)]];
    return `<div class="ipo-results">${rows.map(([label,value])=>`<div class="ipo-result"><span>${label}</span><strong dir="ltr">${value}</strong>${our()}</div>`).join('')}</div>
    <p class="${d.stake>50?'ipo-good':'ipo-bad'}">${d.stake>50?tr('تحتفظ حصة حسن بأغلبية رأس المال.','Hassan conserve la majorité du capital.'):tr('حصة حسن 50% أو أقل. غيّر حجم البيع أو الزيادة أو التقييم.','Hassan détient 50 % ou moins. Ajustez la cession, l’émission ou la valorisation.')}</p>
    <p>${tr('حصة الجمهور المحسوبة','Diffusion calculée')} ${total(d.publicPct)}%. ${tr('يلزم أن تتجاوز حصة حسن قبل الطرح','Pour garder la majorité, la part initiale doit dépasser')} ${total(d.minOwner)}%. ${tr('عتبة البديل A من حيث المبلغ','Seuil de diffusion Alternatif A')}: ${state.primary+state.sale>=5?'✓':'✗'} 5 M MAD. ${tr('الرئيسي B من حيث نسبة الجمهور','Seuil de diffusion Principal B')}: ${d.publicPct>=25?'✓':'✗'} 25%. ${sourced(U.main,tr('شروط البورصة','Règles de la Bourse'),U.logoCasa)}</p>`;
  }
  function calculator(){
    const fieldsHTML=fields.map(([key,a,f,def,min,max,step])=>`<label class="ipo-field"><span>${tr(a,f)}</span><input type="number" dir="ltr" min="${min}" max="${max}" step="${step}" value="${Number.isFinite(state[key])?state[key]:''}" data-ipo-field="${key}" inputmode="decimal"></label>`).join('');
    return `<p>${tr('المبالغ بملايين الدراهم. يفترض النموذج أسهماً عادية متساوية التصويت وشراء الجمهور كامل المعروض. البيع من حصة مستثمر آخر يضاف عند تصميم دفتر الأوامر. المدخلات تقديرات، بلا مصدر للشركة.','Montants en millions de MAD. Actions ordinaires à un droit de vote et souscription intégrale par le public. Toute cession d’un autre investisseur s’ajoute au carnet d’ordres. Hypothèses propres à l’entreprise non documentées.')}</p>
    <div class="ipo-presets">${presets.map(([id,a,f])=>`<button type="button" data-ipo-preset="${id}" aria-pressed="${id===chosen}">${tr(a,f)}</button>`).join('')}</div>
    <div class="ipo-controls">${fieldsHTML}</div><div id="ipo-live" aria-live="polite">${calculated()}</div>
    <details><summary>${tr('طريقة الحساب وأساس السعر','Formules et exemple de prix')}</summary><p>${tr('القيمة قبل الزيادة = بعد الزيادة − النقد الجديد. صافي الربح = القيمة قبل الزيادة ÷ P/E. EBITDA = (القيمة قبل الزيادة + صافي الدين) ÷ مضاعف EBITDA. حصة حسن = (ملكيته السابقة × القيمة قبل الزيادة − بيعه) ÷ القيمة بعد الزيادة. تطابق معالجة الإيجار والدين وحقوق الأقلية بين البسط والمقام. صافي الربح حصة المجموعة.','Pré-money = post-money − primaire. Résultat net part du groupe = pré-money / P/E. EBITDA = (pré-money + dette nette) / multiple VE/EBITDA. Part de Hassan = (part initiale × pré-money − cession) / post-money. Aligner les retraitements des baux, de la dette et des minoritaires.')}</p>
    <p>${tr('مثال تقديري: 1.85 مليون سهم قبل العملية بسعر 100 درهم، وإصدار 150,000 وبيع حسن 450,000. يتبقى له 1.03 مليون من مليوني سهم. سعر السهم وعدد الأسهم الفعليان بلا مصدر.','Exemple indicatif : 1,85 million de titres à 100 MAD, émission de 150 000 titres et vente de 450 000 par Hassan. Il conserve 1,03 million de titres sur 2 millions. Prix et nombre réels non documentés.')}</p></details>`;
  }
  function evidence(){
    const rows=window.MAFTIpoEvidence?.offers||[];
    const h=[tr('المُصدر والنشرة','Émetteur et prospectus'),tr('السنة','Année'),tr('السعر بالدرهم','Prix MAD'),'P/E','VE/EBE',tr('ربح مطلوب عند 185','RNPG requis à 185'),tr('EBITDA مطلوب عند VE 225','EBITDA requis à VE 225')];
    return `<p>${tr('يعرض الجدول المضاعفات الضمنية في سعر الطرح على أرباح سنة الإدراج المقدرة وقت النشرة. آخر عمودين تقديرات للمجموعة، بلا مصدر لشركتنا. اضغط اسم المُصدر لفتح الصفحة المرجعية.','Multiples induits au prix d’offre sur les résultats estimés de l’année de cotation. Les deux dernières colonnes sont des simulations du groupe, sans données de société. Ouvrir le prospectus via le nom de l’émetteur.')}</p>`+tab(h,rows.map(o=>[sourced(o.source,o.name,o.logo)+(o.logoSource?`<small>${src(o.logoSource,tr('مصدر الشعار','Identité visuelle'))}</small>`:'')+`<small>${esc(ar()?o.ar:o.fr)}</small>`,o.year,o.price,fmt(o.pe,1)+'×',o.ev?fmt(o.ev,1)+'×':'—',total(185/o.pe),o.ev?total(225/o.ev):'—']))+
    `<p>${tr('في Disty على أرباح 2021 المحققة كان P/E يساوي 12.1× وVE/EBE يساوي 7.5×. اختيرا كفرضية أساسية. وللمقارنة القطاعية، بيانات STEF في مذكرة سحب TIMAR تعطي P/E يعادل 11× وVE/EBITDA يقارب 7.22×. عندها تتطلب الحالة الأساسية 16.82 مليون ربح و31.15 مليون EBITDA.','Sur les résultats réalisés de 2021, Disty affichait 12,1× et 7,5×, retenus dans le cas central. Dans la note de retrait TIMAR, STEF ressort à 11× et environ 7,22×. Ces multiples exigeraient 16,82 M MAD de résultat net et 31,15 M MAD d’EBITDA.')}</p>${official('disty','Disty · p. 28')} ${official('sector','TIMAR / STEF · p. 25')}`;
  }
  function gallery(){
    return `<div class="ipo-gallery">${photos.map(p=>`<figure><img src="${esc(p.thumb||p.src)}" data-ipo-fallback="${esc(p.src)}" alt="${esc(ar()?p.ar:p.fr)}" loading="lazy"><figcaption><strong>${ar()?p.ar:p.fr}</strong><p>${ar()?p.captionAr:p.captionFr}</p>${src(p.official,tr('المصدر الرسمي','Source officielle'))}<br>${src(p.file,p.credit)} · ${src(p.licurl,p.lic)} · ${tr('قص بصري للعرض','Recadrage d’affichage')}</figcaption></figure>`).join('')}</div>`;
  }
  const milestones=[["جرد ملكية الشركتين والديون والرخص والعقود","Inventorier titres, dettes, licences et contrats","company"],["تقييم مساهمات حسن والأبناء وتوثيق الموافقة","Évaluer les apports et recueillir les accords familiaux","company"],["تحديد موافقات الصرف والضريبة قبل نقل الحصص","Sécuriser change et traitement fiscal avant tout transfert","forex"],["استكمال القابضة وتعيين مسؤولي البلدين والمدير المالي","Constituer la holding et nommer les responsables pays et finance","company"],["توحيد الحسابات ومعالجة فواتير النقل بين الشركتين","Harmoniser les comptes et éliminer les prestations intragroupe","circular"],["توثيق أجور الذهاب والعودة والمطالبات ومدة التحصيل","Documenter tarifs, retours chargés, litiges et encaissements","stef"],["توقيع أحجام أساسية واتفاقات سعة مع الناقلين","Signer les volumes minimums et les capacités sous-traitées","ifrs"],["تجريب خط هولندا وقياس ربح الرحلة المحصّل","Tester la ligne néerlandaise et sa marge encaissée","wits"],["اختبار عقود التعهيد وتسجيل الإيراد إجمالاً أو كعمولة","Tester les contrats et la présentation du revenu brut ou net","ifrs"],["توثيق التمويل ومراجعة التغطية النقدية لكل دفعة توسع","Documenter les financements et la liquidité par tranche","geff"],["تكليف المستشار ومراقبي الحسابات وتأكيد نطاق التاريخ المالي","Mandater conseil et auditeurs, cadrer l’historique financier","circular"],["تشكيل لجنة التدقيق واختبار تقارير الإدارة","Constituer le comité d’audit et tester le reporting","gov"],["إقفال الحسابات المجمعة ومطابقة صافي الدين والإيجارات","Clôturer les comptes consolidés et rapprocher dette et baux","circular"],["تدقيق الحسابات أو فحص الحسابات المرحلية عند انطباقه","Auditer les comptes ou revoir la situation intermédiaire requise","rule"],["مراجعة الربح المحقق والهامش والتركيز وتقرير الاستمرار","Vérifier résultat réalisé, marge et concentration, puis décider","disty"],["اعتماد توزيع البيع والزيادة وتحديد الأسهم المحجوزة","Arrêter primaire, secondaire et titres bloqués","rule"],["تحضير النشرة والملف لدى البورصة والهيئة وفق تقويم متفق","Préparer les dépôts Bourse et AMMC et convenir du calendrier","casaDossier"],["تأكيد التأشيرة والقبول والطلب قبل فتح الطرح، أو تأجيله","Conditionner l’offre au visa, à l’admission et à la demande, sinon reporter","casaDossier"]];
  const calendars={"2029":[2029,1,[6,7,8,9,10,11,12,13,14,15,16,17]],"2030":[2030,1,[12,10,13,11,14,15,16,16,13,16,17,17]],"early":[2027,1,[0,1,2,4,10,13,14,16,17]],"q1":[2027,4,[0,1,2,3,4,6,10,11,12,13,16,17]],"mid":[2027,1,[0,1,2,3,4,5,6,7,8,9,10,11,12,13,14,15,16,17]]};
  function calendarRows(id){
  const [year,start,steps]=calendars[id];const body=steps.map((idx,i)=>{
    const [a,f,ref]=milestones[idx],date=new Date(Date.UTC(year,start-1+i,15));
    const month=date.toLocaleDateString(ar()?'ar-MA':'fr-FR',{month:'long',year:'numeric',timeZone:'UTC'});
    return [month,tr(a,f),official(ref,tr('مرجع الشرط أو أسلوب القياس','Exigence ou méthode de mesure'))];
  });
  return `<details><summary>${tr('برنامج العمل شهراً بشهر','Plan de travail mois par mois')}</summary>${tab([tr('الشهر','Mois'),tr('المحطة المقترحة','Jalon proposé'),tr('المرجع','Référence')],body)}</details>`;
}
  function timelineSection(){
    const selected=D.time.find(r=>r[0]===timeline)||D.time[D.time.length-1];
    return `<div class="ipo-presets">${D.time.map(([key,a,f])=>`<button type="button" data-ipo-time="${key}" aria-pressed="${key===selected[0]}">${tr(a,f)}</button>`).join('')}</div><div class="ipo-note" id="ipo-time-copy" aria-live="polite">${tr(selected[3],selected[4])}</div><div id="ipo-months">${calendarRows(selected[0])}</div><p>${our()} ${official('circular','AMMC · III.1.A')}</p>`;
  }
  function groupAndGrowth(){
    const hs=[tr('السنة','Année'),tr('تشغيل مباشر، متوسط','Parc direct moyen'),tr('شركاء، متوسط','Capacité partenaires'),tr('الإجمالي المكافئ','Capacité totale'),tr('رقم المعاملات','CA'), 'EBITDA',tr('صافي ربح المجموعة','RNPG'),tr('وحدات مباشرة آخر السنة','Parc direct fin d’année')];
    return `<p>${tr('حسن مدير المجموعة. مدير مالي موحد، ومسؤول تشغيل مستقل في المغرب وفرنسا. تُقيّم مساهمة حسن والأبناء في القابضة على أساس مستقل، وتبقى الرخص والعقود باسم الناقل المستحق لها. نسبة 80/20 افتراض لحقوق القابضة. يجب إثبات الصرف والملكية والإقامة ومعالجة ضريبة الإسهام قبل نقل الحصص.','Hassan dirige le groupe avec une direction financière commune et un responsable d’exploitation par pays. Évaluer les apports à la holding sur une base indépendante ; licences et contrats restent auprès de chaque exploitant habilité. La répartition 80/20 est hypothétique. Confirmer change, propriété, résidence et fiscalité des apports avant transfert.')}</p>
    <div class="ipo-links">${official('company','Loi 17-95')} ${official('forex','Office des Changes')} ${official('tax',tr('الاتفاقية الضريبية','Convention fiscale'))} ${official('lic','Maroc–Espagne')} ${official('licfr','Maroc–France')}</div>
    <p>${tr('كل خانة أدناه تقدير، بلا مصدر للشركة. الوحدة المكافئة هي طاقة شاحنة كاملة لسنة. عند 28 رحلة دائرية وأجرة 34,000 درهم للذهاب و22,000 للعودة المحمّلة بنسبة 65%، تقارب المبيعات 1.35 مليون درهم للوحدة.','Chaque valeur ci-dessous est une estimation sans données de société. Une unité équivaut à un camion utilisé toute l’année. À 28 rotations, 34 000 MAD à l’aller et 22 000 au retour chargé dans 65 % des cas, le CA annuel arrondi est de 1,35 M MAD par unité.')}</p>`
    +tab(hs,D.growth.map(r=>r.map((v,i)=>i?total(v):v)))+
    `<figure class="ipo-figure"><figcaption>${tr('السعة المباشرة والسعة المتعاقد عليها','Capacité directe et capacité sous-traitée')} · ${our()}</figcaption>${D.growth.map(([y,a,b,t])=>`<div>${y} · <bdi>${a} + ${b} = ${t}</bdi><div class="ipo-bar" role="img" aria-label="${y}: ${a} + ${b}"><span style="width:${a/225*100}%"></span><span style="width:${b/225*100}%"></span></div></div>`).join('')}</figure>
    <p>${tr('الانتقال من 60.75 إلى 270 مليوناً في سنتين يعني نمواً سنوياً مركباً 110.8%. لمعالجة إيرادات الشركاء وفق IFRS 15 تُفحص السيطرة على خدمة النقل: الأصيل يسجل أجرة الخدمة والوسيط يسجل عمولته. يمنع احتساب الفواتير الداخلية مرتين.','Passer de 60,75 à 270 M MAD en deux intervalles représente 110,8 % de croissance annuelle composée. Sous IFRS 15, si le groupe contrôle la prestation avant transfert au client, il reconnaît le transport en brut ; l’agent reconnaît sa commission. Éliminer les flux internes.')}</p>${official('ifrs','IFRS Foundation · IFRS 15')}
    <p>${tr('اختبار 2029: 35 وحدة مباشرة تولّد 47.25 مليوناً، و165 وحدة شريكة 222.75 مليوناً. بفرض مساهمة مباشرة 25% ومصاريف مركزية 4 ملايين، يلزم هامش يقارب 10% على فواتير الشركاء لتحقيق EBITDA قدره 30 مليوناً. يُختبر بالعقود قبل التوسع.','Test 2029 : 47,25 M MAD en direct et 222,75 M MAD chez les partenaires. Avec 25 % de contribution sur le direct et 4 M MAD de frais centraux, il faut près de 10 % de contribution sur les prestations sous-traitées pour atteindre 30 M MAD d’EBITDA.')}</p>
    <div class="ipo-cards">${D.operations.map(r=>card(tr(r[0],r[1]),tr(r[2],r[3]),our())).join('')}</div>`;
  }
  function financing(){
    return `<p>${tr('ميزانية تقديرية بملايين الدراهم، بلا مصدر لعروض فعلية. تفترض 8 وحدات أول الموسم ومتوسط تكلفة 1.95 مليون للوحدة. مرجع الجرار 112,014 يورو في مسح CNR، ومثال مقطورة مغربية 69,112.32 يورو لدى GEFF. سعر الصرف الافتراضي 10.75. افترضت تمويل العائلة بنسبة حصصها وتغيراً مماثلاً لصافي الدين مع استقرار النقد الحر.','Budget indicatif en M MAD, sans offres fermes. Ouverture à 8 unités, 1,95 M MAD/unité. Tracteur repère CNR : 112 014 € ; semi-remorque GEFF au Maroc : 69 112,32 €. Change hypothétique : 10,75. Les apports familiaux restent proportionnels ; variation de dette nette assimilée aux financements nets, à trésorerie libre stable.')}</p>${official('cnr','CNR · p. 16')} ${official('geff','GEFF / EBRD')}
    ${tab([tr('المرحلة','Phase'),tr('معدات','Matériel'),tr('زيادة احتياج التشغيل','Hausse du BFR'),tr('رأسمال العائلة','Apports famille'),tr('تمويل دين صافٍ','Dette nette levée'),tr('نقد التشغيل قبل تغير الاحتياج','Flux interne avant BFR'),tr('حصيلة طرح صافية','Primaire net')],D.fund.map(r=>[tr(r[0],r[1]),...r.slice(2).map(v=>total(v))]))}
    <p>${tr('عند إقفال 2029: صافي دين تقديري 40 مليوناً وإجمالي مساهمات عائلية 35.6 مليوناً. إن دفع حسن 80% منها فقد ضخ 28.48 مليوناً. مبلغ البيع 45 مليوناً إجمالي قبل ضرائبه. في 2030، 15 مليوناً أولية ناقص مصاريف مفترضة 0.75 = 14.25 مليوناً، منها 11.7 لست وحدات و2.55 للسيولة. يعاد حساب الدين عند الإقفال الفعلي.','À fin 2029 : dette nette indicative de 40 M MAD, apports familiaux cumulés de 35,6 M MAD, dont 28,48 pour Hassan s’il finance 80 %. La cession de 45 M MAD est brute avant sa fiscalité. En 2030 : 15 M MAD émis moins 0,75 M de frais = 14,25 M nets, dont 11,7 pour six unités et 2,55 pour le BFR. Actualiser la dette à la clôture.')}</p>`;
  }
  function sensitivity(){
    return `<p>${tr('طلب 200 مليون يتطلب هامشاً صافياً يقارب 5.67% عند 270 مليوناً مبيعات. سجلت TIMAR المغربية في 2023 مبيعات 628 مليوناً وEBITDA نحو 69 مليوناً وربحاً عائداً للمجموعة 23.2 مليوناً (3.69%). وسجلت STEF هامشاً صافياً 1.65% في 2025. الاختلاف في البلد والنشاط والحسابات يؤثر في المقارنة.','À 270 M MAD de CA, la cible exige une marge nette proche de 5,67 %. En 2023 TIMAR a publié 628 M MAD de CA, environ 69 M MAD d’EBITDA et 23,2 M MAD de RNPG (3,69 %). La marge nette de STEF en 2025 était de 1,65 %. Les métiers et périmètres comptables diffèrent.')}</p>${official('timar','TIMAR · 2023')} ${official('stef','STEF · 2025')}
    ${tab([tr('هامش صافٍ مفترض','Marge nette testée'),tr('مبيعات لربح 15.29 مليون','CA pour 15,29 M MAD nets'),tr('وحدات مكافئة عند 1.35 مليون','Unités à 1,35 M MAD')],[5.67,3.69,2].map(m=>[fmt(m)+'%',total(185/12.1*100/m),Math.ceil(185/12.1*100/(m*1.35))]))}
    <p>${tr('حد القبول التجاري المقترح: عقد ذهاب ثم حمولة عودة، تحصيل موثق، اتفاقات سعة ومطالبات تلف قابلة للقياس. مثال طلب تجاري افتراضي بسعة 30 شاحنة. في النموذج تعادل نحو 40.5 مليوناً من المبيعات، أي 15% من هدف 270 مليوناً، إذا شُغلت عاماً كاملاً. الطلب الملزم بلا مصدر.','Seuil commercial proposé : volumes aller et retour, encaissement documenté, capacités disponibles et sinistres mesurables. À titre d’exemple, une demande de 30 camions représente 40,5 M MAD, soit 15 % de la cible, uniquement s’ils roulent toute l’année. Aucun volume ferme n’est documenté.')}</p>${our()}`;
  }
  function investor(){
    return `<p>${tr('10 ملايين يورو تعادل 107.5 ملايين درهم بسعر صرف مفترض 10.75. إذا اشترى المبلغ كله أقل من نصف الأسهم العادية، فالتقييم بعد دخوله يتجاوز 215 مليون درهم، أي فوق سقف الإدراج المستهدف. عرض ملزم من الصديق بلا مصدر. الجدول يفترض أسهماً عادية ودخول المبلغ كله للشركة، بلا توزيعات أو تفضيل سداد أو اكتتاب إضافي.','10 M€ représentent 107,5 M MAD au change hypothétique de 10,75. Pour une participation ordinaire strictement minoritaire, ce ticket impose plus de 215 M MAD après son entrée, au-dessus du plafond de cotation envisagé. Aucune offre ferme documentée. Simulation d’actions ordinaires, sans dividendes, préférence de remboursement ni investissement ultérieur.')}</p>
    ${tab([tr('حصة الصديق','Part investisseur'),tr('قيمة قبل الجولة','Pré-money du tour'),tr('قيمة بعدها','Post-money du tour'),tr('قيمة أسهمه عند IPO مركزي','Valeur des titres à l’IPO centrale')],[.2,.25,.4].map(x=>[fmt(x*100)+'%',total(107.5*(1-x)/x),total(107.5/x),total(185*x)]))}
    <p>${tr('عند حصة 25%: 322.5 مليون قبل الاستثمار، 430 مليوناً بعده. إذا أدرجت المجموعة عند 200 مليون بعد زيادة 15، فقيمة جميع أسهم الصديق 46.25 مليوناً. بيعها كلها يدفع له 46.25؛ يحصل حسن على 45؛ يدخل الشركة 15؛ والطلب الكلي المطلوب 106.25. يبقى لحسن 33%. لاسترداد الأصل يلزم 430 مليوناً قبل الطرح، ولحسن أن يحتفظ بأكثر من 50% مع بيع 45 وزيادة 15 يلزم أكثر من 525 مليوناً قبل الطرح، أي أكثر من 540 بعده.','À 25 % : 322,5 M MAD pré-money, 430 M MAD post-money. À l’IPO centrale, tous les titres de l’ami valent 46,25 M MAD. Leur vente intégrale porterait la demande totale à 106,25 M MAD : 46,25 à l’investisseur, 45 à Hassan et 15 à la société. Hassan conserverait 33 %. Pré-money de sortie nécessaire : 430 M MAD pour récupérer la mise, plus de 525 M MAD pour maintenir Hassan au-dessus de 50 %, soit plus de 540 M MAD post-IPO.')}</p>
    <p>${tr('خيار مرحلي: 5 ملايين درهم مقابل 5% عند 95 مليوناً قبل الجولة و100 بعدها. تتوزع الملكية 76% حسن و19% الأبناء و5% الصديق. عند IPO بقيمة 200، زيادة 10 وبيع حسن 40، يحتفظ حسن بـ52.2%. قيمة أسهم الصديق 9.5 ملايين. يمكنه طلب بيع نصفها بـ4.75 والاحتفاظ بـ2.375% بعد العملية، رهن الحجز والطلب. ما تبقى من ظرف التمويل، حتى 102.5 مليون، تسهيل أو إيجار مشروط غير مسحوب؛ لكل دفعة ضمان وتكلفة واستحقاق وقدرة سداد. أي دين مسحوب يدخل صافي الدين أو يحل محل تمويل مدرج في الجدول.','Exemple par tranches : 5 M MAD contre 5 %, à 95 M MAD pré-money et 100 après. Hassan 76 %, enfants 19 %, investisseur 5 %. À 200 M MAD post-IPO, 10 de primaire et 40 de cession Hassan, il conserve 52,2 %. Les titres de l’ami valent 9,5 M MAD ; il peut viser 4,75 M MAD de vente et garder 2,375 %, selon la demande et les engagements. Le solde potentiel de 102,5 M MAD est une ligne ou un leasing conditionnel non tiré. Fixer échéance, garantie et coût par tirage. Toute dette utilisée entre dans la dette nette ou remplace un financement déjà compté.')}</p>
    <p>${tr('اتفاق المساهمين: رأس المال المسحوب مقابل الأصول، التصويت وحدود القرارات المحجوزة، مقعد أو مراقب للمستثمر، منع تعارض المصالح، تقارير ربع سنوية، سقف التخفيف، أولوية تمويل الشركة، حصص البيع في IPO والحجز، والبديل عند تأجيل الطرح. تُوثق أموال الصديق بالعملة وإقامته ومسار التحويل. الحصص والعائد وأهلية الصرف تقديرات، بلا مصدر لصفقة حالية.','Pacte : décaissements et actifs financés, votes et décisions réservées, siège ou observateur, conflits d’intérêts, reporting trimestriel, dilution, priorité au primaire, quotas de cession et verrouillages, solution si l’IPO est reportée. Tracer la devise, la résidence et le transfert initial. Rendement, participations et convertibilité de ce cas ne sont pas établis.')}</p>${official('incoming','Office des Changes')} ${official('placement','AMMC · art. 3')} ${our()}`;
  }
  function extraRules(){
  return '<div class="ipo-cards">'+[
    [tr('البديل ب · سندات الدين','Marché alternatif · Alternatif B'),tr('قسم لتمويل المقاولات الصغيرة والمتوسطة بالدين. رأس مال محرر وسنتان مدققتان، وإصدار 20 مليون درهم على الأقل، منه 10 ملايين لكل شريحة مقبولة، واستحقاق سنتين على الأقل. لا ينفذ بيع أسهم حسن.','Compartiment de dette pour PME. Capital libéré, deux exercices certifiés, émission d’au moins 20 M MAD dont 10 M par tranche admise et maturité minimale de deux ans. Ce compartiment finance la société par la dette.'),'altB','Bourse de Casablanca',U.logoCasa],
    [tr('قابضة مساهمة مغربية','Holding marocaine sous forme de SA'),tr('خمسة مساهمين على الأقل. الحد الأدنى لرأس المال الاسمي 300 ألف درهم لشركة خاصة و3 ملايين عند دعوة الجمهور للاكتتاب. 80% لحسن و20% للباقين افتراض اقتصادي، ويوثَّق توزيع الأسماء والحقوق الفعلية. يمكن أن تبقى الشركات التابعة على شكلها القانوني عند إدراج القابضة.','Au moins cinq actionnaires. Capital social minimal de 300 000 MAD pour une SA privée et 3 M MAD en cas d’appel public à l’épargne. Les blocs de 80 % et 20 % sont hypothétiques. Identifier chaque porteur et ses droits. Une introduction de la holding permet de maintenir les formes des filiales.'),'company','Loi 17-95 · art. 1, 6',null],
    [tr('تحويل الشركة القائمة إن اختيرت كمُصدر','Transformation de la SARL si elle porte le projet'),tr('يُعرض تقرير وضع الشركة، ويقيّم مراقب التحويل الأصول والالتزامات والامتيازات الخاصة ويشهد بكفاية صافي الأصول. يقر الشركاء التحويل بأغلبية تعديل النظام الأساسي، أي ثلاثة أرباع رأس المال. تُعتمد الأنظمة والأجهزة ويستكمل القيد والإشهار. مدة إقفال خاصة بالشركة بلا مصدر.','Présenter le rapport de situation et faire évaluer actifs, passifs et avantages particuliers par le commissaire à la transformation. Son rapport atteste que l’actif net couvre le capital. Les associés statuent à la majorité de modification des statuts, soit trois quarts du capital. Adopter les statuts et organes, puis accomplir immatriculation modificative et publicité. Délai propre à la société non documenté.'),'law596','Loi 5-96 · art. 75, 87',null],
    [tr('لجنة التدقيق','Comité d’audit'),tr('لجنة من ثلاثة أعضاء على الأقل، جميعهم غير تنفيذيين، يرأسها مستقل ذو خبرة مالية أو محاسبية. في السوق الرئيسية يلزم مستقل ثانٍ على الأقل.','Au moins trois membres non exécutifs. Présidence indépendante justifiant d’une expérience financière ou comptable. Sur le marché principal, au moins un deuxième membre indépendant.'),'gov','Loi 17-95 · art. 106 bis',null],
    [tr('الاستثمار الخارجي للقابضة','Investissement à l’étranger par la holding'),tr('يُخضع مكتب الصرف عمليات الاستثمار بالخارج للقابضة المقيمة للترخيص المسبق. يراجع البنك والمستشار ملف إسهام الأسهم الفرنسية وطريقة التسوية، بما فيها المبادلة دون دفع نقدي، قبل التوقيع النهائي.','L’Office des Changes soumet les investissements à l’étranger des holdings résidentes à autorisation préalable. Faire valider le dossier et le règlement de l’apport de titres français, y compris en cas d’échange sans numéraire, avant signature définitive.'),'forex','Office des Changes · art. 180',null],
    [tr('باريس · يورونكست وأكسس','Paris · Euronext et Euronext Access'),tr('لـAccess العادي سنتان من الحسابات دون اشتراط تدقيقهما في معيار السوق. للسوق المنظمة Euronext Paris ثلاث سنوات مدققة، وتعرض Euronext نسبة توزيع 25% أو 5% على الأقل بقيمة 5 ملايين يورو على الأقل، مع وكيل إدراج. يُراجع المسار المختار مع باريس بحسب موطن المُصدر وهيكل العرض.','Access ordinaire : deux exercices sans obligation d’audit au titre du critère d’admission. Pour le marché réglementé Euronext Paris, Euronext affiche trois exercices audités, 25 % de diffusion ou au moins 5 % représentant au moins 5 M€, avec Listing Agent. Confirmer la procédure parisienne applicable au siège de l’émetteur et à la structure de l’offre.'),'eu','Euronext Paris',U.logoEU]
  ].map(([a,b,k,label,img])=>card(a,b,sourced(U[k],label,img))).join('')+'</div>'+official('legal36','Loi 17-95 · art. 36')+' '+official('casaDossier',tr('ملف طلب القبول في المغرب','Dossier d’admission marocain'))+' '+sourced(U.euForms,tr('نماذج طلب القبول في باريس','Formulaires d’admission à Paris'),U.logoEU);
}
  function sourceRegister(){
 const e=window.MAFTIpoEvidence||{};
 const refs=[['rule','AMMC · Règlement général, Alternatif A/B'],['main','AMMC · Principal A/B'],['circular','AMMC · Circulaire 03/19'],['casaDossier','Bourse de Casablanca · dossier'],['casaIdentity','Bourse de Casablanca · identité'],['direct','Cotation directe'],['placement','Loi 44-12 · art. 3'],['company','Loi 17-95'],['law596','Loi 5-96'],['legal36','Loi 17-95 · art. 36'],['gov','Loi 17-95 · art. 106 bis'],['eu','Euronext · marchés'],['euForms','Euronext · formulaires'],['forex','Office des Changes · investissements à l’étranger'],['incoming','Office des Changes · investissements étrangers'],['tax','France–Maroc · convention fiscale'],['lic','Transport · Maroc–Espagne'],['licfr','Transport · Maroc–France'],['opcc','AMMC · OPCC'],['marsa','Marsa Maroc · mandat Roland Berger'],['timar','TIMAR 2023'],['sector','TIMAR · STEF'],['stef','STEF 2025'],['ifrs','IFRS 15'],['cnr','CNR · tracteur'],['geff','GEFF · semi-remorque'],['wits24','WITS 2024'],['wits','WITS 2025'],['tanger','Tanger Med 2025'],['oncf','ONCF 2025'],['fifa','FIFA · 2030'],['sonarges','SONARGES · stades']];
 return `<details><summary>${tr('المصادر الرسمية والنشرات','Sources officielles et prospectus')}</summary><ul>${refs.map(([k,n])=>`<li>${official(k,n)}</li>`).join('')}${(e.offers||[]).map(o=>`<li>${sourced(o.source,o.name,o.logo)}</li>`).join('')}</ul></details>`;
}
  function render(){
    const e=window.MAFTIpoEvidence||{};
    const evidenceCards=(list)=>`<div class="ipo-cards">${(list||[]).map(v=>card(ar()?v.titleAr:v.titleFr,ar()?v.ar:v.fr,sourced(v.source,tr('الوثيقة الأصلية','Document source'),e.offers?.find(o=>v.titleFr.includes(o.name.split(' ')[0]))?.logo||(list===e.rules&&v.source.includes('Recueil')?U.logoCasa:U.logoAMMC)))).join('')}</div>`;
    const heroPhoto=photos[0];
    const top=`<div class="ipo-hero"><div class="ipo-hero-text"><p class="ipo-kicker">MA France Trans · 2030</p><h1>${tr('من القنيطرة إلى مجموعة نقل مبرّد','De Kénitra à un groupe de transport frigorifique')}</h1><p>${tr('صفقة مستهدفة تجمع نقد حسن، تمويل الأسطول وبقاء السيطرة. ميزانها ربح الممر وقدرة الفريق على تشغيله.','Une opération pour financer la flotte, dégager des liquidités pour Hassan et conserver la majorité. Son prix dépend de la marge des lignes et de l’équipe qui les exploite.')}</p></div><div class="ipo-photos"><img src="${heroPhoto.thumb}" data-ipo-fallback="${heroPhoto.src}" alt="${tr(heroPhoto.ar,heroPhoto.fr)}"><small>${src(heroPhoto.file,heroPhoto.credit)} · ${src(heroPhoto.licurl,heroPhoto.lic)} · ${tr('قص للعرض','recadrage')}</small></div></div>`;
    const nav=[['calc','الحاسبة','Simulateur'],['growth','المجموعة والأسطول','Groupe et flotte'],['fund','خطة التمويل','Trésorerie'],['multiples','نشرات الطرح','Prospectus'],['investor','المستثمر الصديق','Investisseur'],['time','الموعد','Calendrier'],['rules','الأسواق والحجز','Marchés'],['gallery','الممر و2030','Corridor 2030']];
    return `<div class="ipo2030" lang="${ar()?'ar':'fr'}" dir="${ar()?'rtl':'ltr'}">${top}<div id="ipo-top">${overview()}</div>
    <nav class="ipo-nav">${nav.map(([id,a,f])=>`<button type="button" data-ipo-scroll="${id}">${tr(a,f)}</button>`).join('')}</nav>
    ${section('calc',tr('حاسبة القيمة والسيطرة','Simulateur de valorisation et de contrôle'),calculator())}
    ${section('growth',tr('المجموعة المستهدفة ونمو الأسطول','Groupe cible et montée en capacité'),groupAndGrowth())}
    ${section('fund',tr('من يمول النمو سنة بسنة؟','Qui finance la croissance chaque année ?'),financing())}
    ${section('sensitivity',tr('ماذا لو انخفض هامش الربح؟','Et si la marge nette baisse ?'),sensitivity())}
    ${section('multiples',tr('ماذا دفع سوق الدار البيضاء؟','À quels multiples Casablanca a-t-elle souscrit ?'),evidence())}
    ${section('investor',tr('جولة الصديق قبل الإدراج','Tour pré-IPO avec un investisseur proche'),investor())}
    ${section('routes',tr('خمسة طرق للتمويل والتخارج','Cinq options de financement et de liquidité'),`<div class="ipo-cards">${D.routes.map(r=>card(tr(r[0],r[1]),tr(r[2],r[3]),official(r[4],tr('مرجع','Référence')))).join('')}</div>`)}
    ${section('past',tr('مستثمرون دخلوا قبل الإدراج','Investisseurs entrés avant l’IPO'),evidenceCards(e.precedents))}
    ${section('time',tr('اختيار موعد الإدراج','Choisir la fenêtre de cotation'),timelineSection())}
    ${section('rules',tr('السوق، البيع وتعهدات الاحتفاظ','Marchés, cession et engagements de conservation'),evidenceCards(e.rules)+`<p>${tr('تتقدم القابضة للبديل A، وتختبر الرئيسي B موازياً إذا اكتملت ثلاث سنوات وتوزيع 25%. في باريس: Euronext Growth Paris وEuronext Access Paris، مع اسميهما التجاريين الرسميين. Growth يتطلب 2.5 مليون يورو موزعة وسنتين مدققتين وراعياً مستمراً. Access العادي لا يحدد حد توزيع وراعيه عند القبول. تتغير جدوى أوروبا عند وجود طلب حقيقي باليورو.','Tester l’Alternatif A, et le Principal B si trois exercices sont disponibles et la diffusion de 25 % atteignable. À Paris : Euronext Growth Paris (2,5 M€ de diffusion, deux exercices audités, sponsor permanent) ou Euronext Access Paris (pas de seuil de diffusion, sponsor à l’admission). Examiner cette voie si la demande des investisseurs en euros est établie.')}</p>${sourced(U.rule,'Bourse de Casablanca',U.logoCasa)} ${sourced(U.circular,'AMMC',U.logoAMMC)} ${sourced(U.eu,'Euronext',U.logoEU)} ${official('euLogo',tr('هوية Euronext الرسمية','Identité officielle Euronext'))}${extraRules()}`)}
    ${section('gallery',tr('المغرب وأوروبا في أفق 2030','Le corridor Maroc–Europe à l’horizon 2030'),`<p>${tr('صرّح المغرب بتصدير 65,905.2 طن من الطماطم الطازجة أو المبردة إلى هولندا في 2025 مقابل 79,021.1 في 2024، بانخفاض يقارب 16.6%. وبلغت وجهة فرنسا 376,599 طناً في 2025. يحدد ذلك سوقاً للاختبار. نصيب المجموعة بلا مصدر.','Le Maroc a déclaré 65 905,2 tonnes de tomates fraîches ou réfrigérées exportées vers les Pays-Bas en 2025, contre 79 021,1 en 2024, soit près de −16,6 %. Vers la France : 376 599 tonnes en 2025. Le corridor mérite un test commercial ; aucun volume n’est acquis au groupe.')}</p>${official('wits','WITS · 2025')} ${official('wits24','WITS · 2024')}${gallery()}`)}
    ${section('decision',tr('القرار الذي يُعرض على حسن','Décision à soumettre à Hassan'),`<p>${tr('اعتماد مرحلة تحقق وتمويل أولى. يكلّف حسن المدير المالي بإثبات الحصص والقروض والضمانات الشخصية والإيجارات واحتياج السيولة وحسابات الشركتين. ويربط مدير التشغيل كل فاتورة عميل بكلفة الشاحنة والعبور والتلف والتحصيل، ثم يختبر الممر الهولندي بعقد ذهاب وعودة. بعدها تقرر العائلة مبلغ التمويل الذي تستطيع دفعه وموعد فتح رأس المال.','Autoriser une première phase de validation. Le directeur financier documente les titres, emprunts, garanties personnelles, baux, besoins de trésorerie et comptes des deux entités. L’exploitation rapproche chaque facture de ses coûts, du passage portuaire, des avaries et de l’encaissement, puis teste la ligne néerlandaise avec un aller et un retour contractualisés. La famille peut alors fixer sa mise et le calendrier du tour.')} ${our()}</p><p>${tr('تقدم نشرة Marsa Maroc مثالاً لقطاع قريب. أعدّ Roland Berger خطة أعمال المشغّل وشركاته التابعة وفق مدد الامتياز. تُستفاد منه طريقة ربط الحجم بالعقود وبالأصول. اعتماد دراسة مستقلة تغطي سوق الشاحنات المبرّدة لهذا المشروع بالذات بلا مصدر.','Dans l’IPO de Marsa Maroc, Roland Berger a préparé le plan opérationnel de l’opérateur et de ses filiales sur leurs concessions. Sa méthode relie volumes, contrats et équipements. Aucune étude indépendante agréée couvrant précisément le marché frigorifique de ce projet n’a été identifiée.')} ${official('marsa','Marsa Maroc · p. 16')}</p>${sourceRegister()}`)}
    </div>`;
  }
  function mount(){
    const root=document.querySelector('.ipo2030');
    if(!root)return;
    function refreshNumbers(){
      root.querySelector('#ipo-live').innerHTML=calculated();
      root.querySelector('#ipo-top').innerHTML=overview();
    }
    root.addEventListener('input',event=>{
      const el=event.target,key=el.dataset.ipoField;if(!key)return;
      state[key]=el.valueAsNumber;chosen='custom';
      root.querySelectorAll('[data-ipo-preset]').forEach(b=>b.setAttribute('aria-pressed','false'));
      refreshNumbers();
    });
    root.addEventListener('click',event=>{
      const button=event.target.closest('button');if(!button)return;
      if(button.dataset.ipoScroll){root.querySelector('#ipo-'+button.dataset.ipoScroll)?.scrollIntoView({block:'start'});return}
      if(button.dataset.ipoTime){timeline=button.dataset.ipoTime;const row=D.time.find(x=>x[0]===timeline);
        root.querySelectorAll('[data-ipo-time]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));root.querySelector('#ipo-time-copy').textContent=tr(row[3],row[4]);root.querySelector('#ipo-months').innerHTML=calendarRows(timeline);return}
      const selected=presets.find(p=>p[0]===button.dataset.ipoPreset);if(!selected)return;
      chosen=selected[0];const [,,,post,primary,sale,owner]=selected;state={...base,post,primary,sale,owner};
      root.querySelectorAll('[data-ipo-field]').forEach(el=>{el.value=state[el.dataset.ipoField]});
      root.querySelectorAll('[data-ipo-preset]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
      refreshNumbers();
    });
    root.querySelectorAll('img').forEach(el=>{const fallback=()=>{const url=el.dataset.ipoFallback;if(url&&el.src!==url){delete el.dataset.ipoFallback;el.src=url}else{el.hidden=true}};el.addEventListener('error',fallback);if(el.complete&&!el.naturalWidth)fallback()});
  }
  return {render,mount,calculate:calc};
}
window.MAFTGroup2030 = buildGroupIpo(group2030Sources,group2030Photos,group2030Plan);
