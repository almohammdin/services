'use strict';
/* Decision-focused overview. Reads existing records; never creates or changes them. */
(function (global) {
  const text = (fr, ar, en, es) => q(fr, ar, en, es);
  const clean = value => esc(String(value == null ? '' : value));
  const active = (source, kind) => (Array.isArray(source[kind]) ? source[kind] : []).filter(x => !x.deletedAt);
  const knownAmount = value => value != null && String(value).trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0;
  const dateValid = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + 'T12:00:00Z')) && new Date(value + 'T12:00:00Z').toISOString().slice(0, 10) === value;
  const due = (value, day) => dateValid(value) && value <= day;
  const currencies = ['EUR', 'MAD'];
  const terminalDecisions = ['approval_recorded', 'declined'];
  const taskTemplate = x => /^(seed-|plan-|marketing-week-|ops-)/.test(x.id || '');
  function summarise(source, governance, day) {
    const candidates = [], finance = active(source, 'finance'), payments = active(source, 'payments');
    const openInvoices = [], overdue = [], missingDue = [];
    const byCurrency = Object.fromEntries(currencies.map(c => [c, { amount: 0, count: 0 }]));
    const balance = x => Math.max(0, Number(x.amount) - payments.filter(p => p.financeId === x.id && knownAmount(p.amount)).reduce((sum, p) => sum + Number(p.amount), 0));
    for (const invoice of finance.filter(x => x.kind === 'invoice' && currencies.includes(x.currency) && knownAmount(x.amount))) {
      const remaining = balance(invoice);
      if (remaining <= 0.000001) continue;
      openInvoices.push(invoice);
      if (!dateValid(invoice.due)) missingDue.push(invoice);
      if (dateValid(invoice.due) && invoice.due < day) {
        overdue.push(invoice);
        byCurrency[invoice.currency].amount += remaining;
        byCurrency[invoice.currency].count++;
        candidates.push({ kind: 'invoice', id: invoice.id, row: invoice, when: invoice.due, rank: 20, remaining });
      }
    }
    const decisions = ((governance && governance.decisions) || []).filter(x => x.demo === false);
    for (const decision of decisions.filter(x => !terminalDecisions.includes(x.status))) {
      if (decision.status === 'ready' || due(decision.targetDate, day)) candidates.push({ kind: 'decision', id: decision.id, row: decision, when: decision.targetDate || '', rank: decision.status === 'ready' ? 10 : 30 });
    }
    for (const lead of active(source, 'leads').filter(x => !['lost', 'optout'].includes(x.status) && due(x.follow, day))) {
      candidates.push({ kind: 'lead', id: lead.id, row: lead, when: lead.follow, rank: 40 });
    }
    for (const task of active(source, 'tasks').filter(x => x.status !== 'done')) {
      const untouched = taskTemplate(task) && task.status === 'todo' && !task.updatedAt && !task.createdAt && !task.due;
      if (!untouched && (task.status === 'blocked' || due(task.due, day))) candidates.push({ kind: 'task', id: task.id, row: task, when: task.due || '', rank: task.status === 'blocked' ? 35 : 50 });
    }
    for (const trip of active(source, 'returns').filter(x => ['searching', 'negotiating'].includes(x.status) && due(x.available, day))) {
      candidates.push({ kind: 'trip', id: trip.id, row: trip, when: trip.available, rank: 60 });
    }
    candidates.sort((a, b) => a.rank - b.rank || (a.when || '9999').localeCompare(b.when || '9999') || String(a.id).localeCompare(String(b.id)));
    return { candidates, visible: candidates.slice(0, 5), decisions, overdue, byCurrency, missingDue,
      openInvoices, invoiceCount: finance.filter(x => x.kind === 'invoice').length,
      incompleteInvoices: finance.filter(x => x.kind === 'invoice' && (!knownAmount(x.amount) || !currencies.includes(x.currency))).length,
      tripCount: active(source, 'returns').length,
      operationalCount: ['returns', 'leads', 'finance', 'quotes', 'activities', 'payments'].reduce((n, k) => n + active(source, k).length, 0),
      pendingDecisions: decisions.filter(x => !terminalDecisions.includes(x.status)).length };
  }
  const link = (route, label, className = 'maft-home-link') => `<a class="${className}" href="#${route}" data-home-route="${route}">${label}</a>`;
  const amount = (n, currency) => `<bdi class="maft-home-money">${new Intl.NumberFormat('fr-FR-u-nu-latn', { maximumFractionDigits: 2 }).format(n)} ${currency}</bdi>`;
  const owner = row => row.owner ? clean((data.settings || {})[row.owner] || row.owner) : text('Responsable à préciser', 'المسؤول يحدد عند المراجعة', 'Owner to be assigned', 'Responsable por asignar');
  function rowTitle(item) {
    if (item.kind === 'task') return clean(typeof taskTitle === 'function' ? taskTitle(item.row) : item.row.title);
    if (item.kind === 'decision') return clean(item.row.title);
    if (item.kind === 'lead') return clean(item.row.company);
    return clean(item.row.ref || item.row.company || text('Dossier enregistré', 'سجل مدخل', 'Saved record', 'Registro guardado'));
  }
  function rowReason(item) {
    if (item.kind === 'invoice') return text('Solde à relancer', 'رصيد متأخر يحتاج متابعة', 'Overdue balance to follow up', 'Saldo vencido por reclamar') + ' · ' + amount(item.remaining, item.row.currency);
    if (item.kind === 'decision') return item.row.status === 'ready'
      ? text('Dossier prêt selon les données saisies', 'ملف جاهز للمراجعة بحسب الإدخال', 'Ready for review according to entered data', 'Listo para revisión según los datos')
      : text('Échéance atteinte : compléter ou revoir le dossier', 'حل موعد المراجعة؛ استكمل الملف أو راجع وضعه', 'Review date reached: complete or review the file', 'Fecha alcanzada: completar o revisar expediente');
    if (item.kind === 'lead') return text('Suivi commercial prévu', 'موعد متابعة مسجل مع العميل', 'Scheduled customer follow-up', 'Seguimiento comercial previsto');
    if (item.kind === 'trip') return text('Disponibilité enregistrée : chercher ou revoir la charge', 'جاهزية مسجلة؛ متابعة البحث أو عرض الحمولة', 'Recorded availability: follow up the load search or offer', 'Disponibilidad registrada: revisar carga u oferta');
    return item.row.status === 'blocked'
      ? text('Action bloquée : préciser ce qui la débloque', 'مهمة متوقفة؛ حدد ما يلزم لاستكمالها', 'Blocked task: identify the next step', 'Tarea bloqueada: definir el siguiente paso')
      : text('Action arrivée à échéance', 'مهمة حل موعدها', 'Task due for action', 'Tarea pendiente a su fecha');
  }
  function rowAction(kind) {
    return kind === 'invoice' ? text('Voir la facture', 'مراجعة الفاتورة', 'Review invoice', 'Revisar factura')
      : kind === 'decision' ? text('Revoir le dossier', 'مراجعة القرار', 'Review decision', 'Revisar decisión')
      : kind === 'trip' ? text('Voir la tournée', 'مراجعة الرجعة', 'Review return trip', 'Revisar retorno')
      : kind === 'lead' ? text('Préparer le suivi', 'تجهيز المتابعة', 'Prepare follow-up', 'Preparar seguimiento')
      : text('Ouvrir l’action', 'فتح المهمة', 'Open task', 'Abrir tarea');
  }
  function priorityRow(item) {
    const meta = item.kind === 'invoice'
      ? clean(item.row.company || '')
      : owner(item.row);
    return `<li class="maft-home-priority"><div class="maft-home-priority-body"><h3>${rowTitle(item)}</h3><p>${rowReason(item)}</p><div class="maft-home-meta">${meta}${item.when ? ` <span aria-hidden="true">·</span> <time datetime="${clean(item.when)}">${clean(item.when)}</time>` : ''}</div></div><button type="button" class="secondary" data-home-open="${item.kind}" data-home-id="${clean(item.id)}">${rowAction(item.kind)}</button></li>`;
  }
  function focusCard() {
    const stages = [
      [text('Contact qualifié', 'تواصل مؤهل', 'Qualified contact', 'Contacto cualificado'), text('Un besoin et une disponibilité précisés.', 'احتياج واضح وتوفر يمكن التحقق منه.', 'A clear need and verifiable availability.', 'Necesidad clara y disponibilidad verificable.')],
      [text('Offre comparable', 'عرض قابل للمقارنة', 'Comparable quote', 'Oferta comparable'), text('Prix, frais, délai et effet sur la tournée suivante.', 'السعر والتكلفة والوقت وأثرها على الرحلة التالية.', 'Price, costs, time and the impact on the next trip.', 'Precio, costes, tiempo y efecto en el siguiente viaje.')],
      [text('Résultat documenté', 'نتيجة موثقة', 'Documented result', 'Resultado documentado'), text('Décision, exécution et montants réellement enregistrés.', 'القرار والتنفيذ والمبالغ المسجلة فعليا.', 'Decision, execution and actual recorded amounts.', 'Decisión, ejecución e importes reales registrados.')]
    ];
    return `<section class="maft-home-focus" aria-labelledby="maft-home-focus-title"><div class="maft-home-focus-main"><span class="maft-home-tag">${text('PREMIÈRE AMÉLIORATION', 'التركيز الحالي', 'CURRENT FOCUS', 'ENFOQUE ACTUAL')}</span><h2 id="maft-home-focus-title">${text('Une opportunité de retour, un résultat à vérifier.', 'فرصة عودة واحدة يمكن قياس نتيجتها.', 'One return opportunity, a result to verify.', 'Una oportunidad de retorno, un resultado verificable.')}</h2><p>${text('Partez d’une tournée existante. Préparez l’option, comparez-la avec un retour direct, puis consignez la décision et son résultat.', 'ابدأ برجعة قائمة. جهز فرصة مناسبة، وقارنها بالعودة المباشرة، ثم وثق القرار ونتيجته.', 'Start with an existing trip. Prepare a suitable option, compare it with returning directly, then record the decision and result.', 'Parta de un viaje existente. Prepare una opción, compárela con el retorno directo y registre la decisión y su resultado.')}</p><div class="maft-home-focus-actions"><button type="button" data-home-action="prepare-task">${text('Préparer la prochaine action', 'تجهيز الخطوة التالية', 'Prepare the next action', 'Preparar el siguiente paso')}</button>${link('returns', text('Tournées enregistrées', 'الرجعات المسجلة', 'Recorded return trips', 'Retornos registrados'), 'maft-home-quiet-link')}</div><p class="maft-home-draft-note">${text('L’action s’ouvre pour révision et reste un brouillon jusqu’à son enregistrement.', 'تفتح المهمة للمراجعة، وتسجل بعد الضغط على الحفظ.', 'The task opens for review and is recorded only when saved.', 'La tarea se abre para revisión y solo se registra al guardar.')}</p></div><div class="maft-home-guide"><h3>${text('Les éléments à réunir', 'الأدلة التي تجمعها التجربة', 'Evidence to gather', 'Evidencias que reunir')}</h3><p class="maft-home-guide-note">${text('Guide proposé ; les étapes ne sont pas des résultats acquis.', 'مسار عمل مقترح؛ المراحل إرشادية حتى توثق النتائج.', 'Suggested workflow; stages are guidance until results are recorded.', 'Proceso propuesto; las etapas orientan hasta registrar resultados.')}</p><ol>${stages.map(([heading, detail]) => `<li><strong>${heading}</strong><span>${detail}</span></li>`).join('')}</ol></div></section>`;
  }
  function render() {
    let gov = { decisions: [] };
    try { if (global.MAFTGovernance) gov = global.MAFTGovernance.exportData(); } catch {}
    const summary = summarise(data, gov, today());
    const hasWork = summary.operationalCount > 0 || summary.decisions.length > 0 || summary.candidates.length > 0;
    const empty = `<div class="maft-home-empty"><h3>${hasWork
      ? text('Suivi des dossiers saisis', 'متابعة السجلات المدخلة', 'Follow-up of entered records', 'Seguimiento de registros introducidos')
      : text('Votre premier dossier peut commencer ici', 'ابدأ بملف عمل واحد', 'Start with one work file', 'Empiece con un expediente')}</h3><p>${hasWork
      ? text('Aucune alerte selon les dates et statuts saisis. Les dossiers sans échéance restent accessibles dans leurs rubriques.', 'لم يظهر إجراء مستحق بحسب التواريخ والحالات المدخلة. تبقى السجلات غير المؤرخة متاحة في أقسامها.', 'No due action was found from the entered dates and statuses. Undated files remain available in their sections.', 'No hay acciones vencidas según fechas y estados registrados. Los expedientes sin fecha siguen disponibles en sus secciones.')
      : text('Les données s’ajoutent au fil du travail. Préparez une action ou explorez un exemple sourcé pour vous familiariser avec les outils.', 'تدخل البيانات مع تقدم العمل. جهز الخطوة التالية، أو استكشف مثالًا موثقًا للتعرف على الأدوات.', 'Add data as work progresses. Prepare the next action or explore a sourced example to learn the tools.', 'Añada datos a medida que avanza el trabajo. Prepare el siguiente paso o explore un ejemplo documentado.')}</p>${link(hasWork ? 'tasks' : 'return-planner', hasWork ? text('Voir les actions', 'عرض المهام', 'View tasks', 'Ver tareas') : text('Explorer un exemple', 'استكشاف مثال موثق', 'Explore a sourced example', 'Explorar un ejemplo documentado'))}</div>`;
    const overdueLines = currencies.filter(c => summary.byCurrency[c].count).map(c => `<div class="maft-home-balance">${amount(summary.byCurrency[c].amount, c)}<span>${summary.byCurrency[c].count} ${text('facture(s)', 'فاتورة', 'invoice(s)', 'factura(s)')}</span></div>`).join('');
    const cashBody = summary.invoiceCount === 0
      ? `<p>${text('Les montants apparaîtront après l’ajout des factures et des règlements.', 'تظهر المبالغ بعد إدخال الفواتير والتحصيل.', 'Amounts will appear after invoices and payments are entered.', 'Los importes aparecerán al introducir facturas y cobros.')}</p>`
      : overdueLines || `<p>${text('Aucun solde en retard selon les factures datées.', 'لا يظهر رصيد متأخر في الفواتير المؤرخة.', 'No overdue balance appears in dated invoices.', 'No hay saldo vencido en facturas con fecha.')}</p>`;
    const tools = [
      ['return-planner', text('Préparer le retour', 'رتب رحلة العودة', 'Plan the return trip', 'Planificar el retorno'), text('Carte, dates et options sourcées.', 'خريطة وتواريخ وخيارات بمصادرها.', 'Map, dates and sourced options.', 'Mapa, fechas y opciones documentadas.')],
      ['investment', text('Comparer une expansion', 'قارن خيارات التوسع', 'Compare expansion options', 'Comparar expansión'), text('Engagements et trésorerie de chaque modèle.', 'الالتزامات والسيولة لكل نموذج.', 'Commitments and cash flow for each model.', 'Compromisos y caja de cada modelo.')],
      ['governance', text('Préparer une décision', 'جهز قرارا للمراجعة', 'Prepare a decision', 'Preparar una decisión'), text('Recommandation, preuves et responsables.', 'التوصية والأدلة والمسؤولون.', 'Recommendation, evidence and owners.', 'Recomendación, evidencias y responsables.')]
    ];
    return `<div id="maft-home" class="maft-home"><div class="maft-home-heading"><div><h1>${text('Le suivi du jour', 'متابعة اليوم', 'Today’s follow-up', 'Seguimiento de hoy')}</h1><p>${text('La prochaine action, les dossiers à revoir et les éléments pour décider.', 'الخطوة التالية، وما يحتاج مراجعة، والأدلة اللازمة للقرار.', 'The next action, files to review and evidence for a decision.', 'El siguiente paso, expedientes a revisar y evidencias para decidir.')}</p></div><time datetime="${today()}">${today()}</time></div>${focusCard()}<div class="maft-home-main-grid"><section class="card maft-home-action-card" aria-labelledby="maft-home-priority-title"><div class="maft-home-section-head"><h2 id="maft-home-priority-title">${text('À examiner maintenant', 'ما يحتاج متابعة الآن', 'Needs attention now', 'Requiere seguimiento ahora')}</h2>${summary.candidates.length ? `<span class="maft-home-count">${summary.candidates.length}</span>` : ''}</div><p class="maft-home-section-note">${text('Selon vos dossiers enregistrés. Les exemples sont exclus.', 'بحسب سجلات العمل المدخلة. الأمثلة مستبعدة من هذه القائمة.', 'Based on recorded work files. Examples are excluded.', 'Según los expedientes registrados. Se excluyen los ejemplos.')}</p>${summary.visible.length ? `<ul class="maft-home-priorities">${summary.visible.map(priorityRow).join('')}</ul>` : empty}${summary.candidates.length > 5 ? `<p class="maft-home-section-note">${text('5 éléments prioritaires affichés sur', 'تعرض أول 5 متابعات من أصل', 'Showing the first 5 priorities of', 'Se muestran las primeras 5 prioridades de')} ${summary.candidates.length}. ${text('Ouvrez la rubrique pour poursuivre.', 'افتح القسم لاستكمال بقية المتابعات.', 'Open the relevant section to continue.', 'Abra la sección para continuar.')}</p>` : ''}<div class="maft-home-record-links">${link('tasks', text('Actions', 'المهام', 'Tasks', 'Tareas'))}${link('leads', text('Suivis clients', 'متابعة العملاء', 'Customer follow-ups', 'Seguimiento de clientes'))}${link('governance', text('Décisions', 'القرارات', 'Decisions', 'Decisiones'))}</div></section><aside class="maft-home-finance" aria-labelledby="maft-home-cash-title"><h2 id="maft-home-cash-title">${text('Recouvrements à suivre', 'متابعة التحصيل', 'Collections to follow up', 'Seguimiento de cobros')}</h2><span class="maft-home-caption">${text('Soldes échus, après paiements saisis', 'الأرصدة المتأخرة بعد التحصيل المسجل', 'Overdue balances after recorded payments', 'Saldos vencidos tras cobros registrados')}</span>${cashBody}${summary.incompleteInvoices ? `<p class="maft-home-missing">${summary.incompleteInvoices} ${text('facture(s) avec montant ou devise à compléter.', 'فاتورة تحتاج استكمال المبلغ أو العملة.', 'invoice(s) need an amount or currency.', 'factura(s) necesitan importe o moneda.')}</p>` : ''}${summary.missingDue.length ? `<p class="maft-home-missing">${summary.missingDue.length} ${text('facture(s) ouverte(s) sans échéance : compléter les dates.', 'فاتورة مفتوحة تحتاج تاريخ استحقاق.', 'open invoice(s) need a due date.', 'factura(s) abierta(s) necesitan fecha de vencimiento.')}</p>` : ''}${link('finance', text('Ouvrir les factures', 'فتح الفواتير والتحصيل', 'Open invoices and payments', 'Abrir facturas y cobros'))}<p class="maft-home-caption">${text('EUR et MAD restent séparés. Ces soldes ne représentent pas le solde bancaire.', 'اليورو والدرهم منفصلان. هذه الأرصدة لا تمثل رصيد البنك.', 'EUR and MAD remain separate. These balances are not the bank balance.', 'EUR y MAD se muestran separados. No representan el saldo bancario.')}</p></aside></div><section class="maft-home-tools" aria-labelledby="maft-home-tools-title"><div class="maft-home-section-head"><h2 id="maft-home-tools-title">${text('Les outils au bon moment', 'أدوات تساعدك عند الحاجة', 'Tools when you need them', 'Herramientas cuando las necesite')}</h2>${link('activity', text('Détail de l’activité', 'تفاصيل النشاط والنتائج', 'Activity and results', 'Detalle de actividad'))}</div><div class="maft-home-tool-grid">${tools.map(([route, heading, note]) => `<a href="#${route}" data-home-route="${route}" class="maft-home-tool"><span class="maft-home-tool-icon">${typeof svg === 'function' ? svg(route) : ''}</span><span><strong>${heading}</strong><span>${note}</span></span></a>`).join('')}</div><p class="maft-home-caption">${text('Les exemples sourcés des outils peuvent être adaptés ou supprimés. Ils ne comptent pas comme activité réelle.', 'أمثلة الأدوات موثقة وقابلة للتخصيص والحذف، وتبقى منفصلة عن نشاط الشركة الفعلي.', 'Sourced tool examples can be adapted or removed and remain separate from actual company activity.', 'Los ejemplos documentados se pueden adaptar o eliminar y se mantienen separados de la actividad real.')}</p></section><div class="maft-home-bottom"><span>${text('Données enregistrées dans ce navigateur.', 'البيانات محفوظة في هذا المتصفح.', 'Data is saved in this browser.', 'Datos guardados en este navegador.')}</span>${link('settings', text('Données et sauvegardes', 'البيانات والنسخ الاحتياطية', 'Data and backups', 'Datos y copias'))}</div></div>`;
  }
  function prepareTask() {
    edit('tasks', null, {
      title: text('Préparer une opportunité de retour pour une tournée existante', 'تجهيز فرصة حمولة عودة لرحلة قائمة', 'Prepare a return-load opportunity for an existing trip', 'Preparar una oportunidad de retorno para un viaje existente'),
      owner: 'faiza', phase: 'ongoing', priority: 'high', status: 'todo', due: '',
      notes: text('Choisir une tournée existante et documenter : contact qualifié ; offre (prix, frais, temps et effet sur la tournée suivante) ; recommandation et décision ; résultat réel. Renseigner la date et le responsable avant enregistrement.', 'حدد رحلة قائمة، ووثق: جهة التواصل والاحتياج؛ عرض الحمولة وسعره وتكلفته ووقته وأثره على الرحلة التالية؛ التوصية والقرار؛ ثم النتيجة الفعلية. حدد المسؤول والموعد عند حفظ المهمة.', 'Choose an existing trip and document: qualified contact and need; the offer, price, costs, timing and impact on the next trip; recommendation and decision; then the actual result. Set the owner and date when saving.', 'Elija un viaje existente y documente: contacto cualificado y necesidad; oferta, precio, costes, tiempo y efecto en el siguiente viaje; recomendación y decisión; resultado real. Defina responsable y fecha al guardar.'), evidence: ''
    });
  }
  function openRecord(kind, id) {
    if (kind === 'decision') { go('governance'); if (global.MAFTGovernance && typeof global.MAFTGovernance.openDecision === 'function') global.MAFTGovernance.openDecision(id); return; }
    const types = { invoice: 'finance', task: 'tasks', lead: 'leads', trip: 'returns' };
    const type = types[kind];
    if (type && active(data, type).some(x => x.id === id)) edit(type, id);
  }
  function mount() {
    const root = document.getElementById('maft-home');
    if (!root) return;
    root.addEventListener('click', event => {
      const control = event.target.closest('[data-home-route],[data-home-action],[data-home-open]');
      if (!control || !root.contains(control)) return;
      if (control.tagName === 'A' && (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey || event.button !== 0)) return;
      event.preventDefault();
      if (control.dataset.homeRoute) {
        go(control.dataset.homeRoute);
        if (control.dataset.homeRoute === 'governance' && global.MAFTGovernance && typeof global.MAFTGovernance.openDecisions === 'function') global.MAFTGovernance.openDecisions();
      } else if (control.dataset.homeAction === 'prepare-task') prepareTask();
      else if (control.dataset.homeOpen) openRecord(control.dataset.homeOpen, control.dataset.homeId);
    });
  }
  global.MAFTHome = Object.freeze({ render, mount, summarise });
})(window);
