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
  if (['finance','investment','governance'].includes(p)) ids = ['finance','investment','governance'];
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
    {id:'money',label:q('Finances','المالية','Finance','Finanzas'),icon:'finance',route:'finance',pages:['finance','investment']},
    {id:'management',label:q('Gestion','الإدارة','Management','Gestión'),icon:'governance',route:'governance',pages:['governance','team','plan','diagnosis','settings']}
  ];
}
function workspaceRouteLink(id, css='maft-subnav-link') {
  return `<a class="${css}${page===id?' is-current':''}" href="#${id}" onclick="event.preventDefault();go('${id}')"${page===id?' aria-current="page"':''}>${t(id)}</a>`;
}
function workspaceNavigation() {
  if(page==='dashboard')return `<div class="maft-owner-nav">${workspaceRouteLink('dashboard')}${workspaceRouteLink('workbench','maft-workbench-entry')}</div>`;
  const groups=workspaceGroups(), selected=groups.find(g=>g.pages.includes(page));
  const primary=`<div class="maft-primary-nav">${groups.map(g=>`<button type="button" class="navitem maft-group-button${selected?.id===g.id?' active':''}" data-workspace-group="${g.id}" onclick="go('${g.route}')"${selected?.id===g.id?' aria-current="true"':''}>${svg(g.icon)}<span>${g.label}</span></button>`).join('')}</div>`;
  const sub=selected?`<div class="maft-subnav" aria-label="${esc(selected.label)}"><div class="maft-subnav-label">${selected.label}</div>${selected.pages.map(id=>workspaceRouteLink(id)).join('')}${selected.id==='customers'?prospectLink('prospects/',lang,'maft-subnav-link'):''}</div>`:'';
  return primary+sub+`<div class="maft-nav-footer">${workspaceRouteLink('dashboard','maft-owner-preview')}${workspaceRouteLink('tools','maft-all-tools')}${page!=='settings'?workspaceRouteLink('settings','maft-settings-link'):''}</div>`;
}
function workspaceToolCards() {
  const descriptions={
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
  const modules = {'investment':window.MAFTInvestment,'return-planner':window.MAFTBackhaul,'governance':window.MAFTGovernance};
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
