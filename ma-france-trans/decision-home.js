/* Read-only owner overview. Uses recorded data without changing it. */
(function (global) {
  'use strict';
  const text = (fr, ar, en, es) => q(fr, ar, en, es);
  const clean = value => esc(String(value == null ? '' : value));
  const currencies = ['EUR', 'MAD'];
  const gateKeys = ['demand', 'margin', 'cash', 'permits', 'contract', 'authority'];
  const terminalDecisions = ['approval_recorded', 'declined'];
  const words = {
    title: ['Vue d’ensemble', 'نظرة عامة', 'Overview', 'Resumen'],
    intro: ['Retours, créances et décisions selon les dossiers disponibles.', 'رحلات العودة، والمستحقات، والقرارات بحسب السجلات المتاحة.', 'Return trips, receivables and decisions from available records.', 'Retornos, cobros pendientes y decisiones según los registros disponibles.'],
    waiting: ['En attente de données', 'بانتظار البيانات', 'Awaiting data', 'A la espera de datos'],
    returns: ['Retours enregistrés', 'رحلات العودة المسجلة', 'Recorded return trips', 'Retornos registrados'],
    cumulative: ['Ensemble des dossiers enregistrés', 'إجمالي السجلات المتاحة', 'All recorded files', 'Todos los registros disponibles'],
    open: ['En cours', 'رحلات مفتوحة', 'Open trips', 'Viajes abiertos'],
    loaded: ['Avec chargement', 'عودة بحمولة', 'Returned loaded', 'Retornos con carga'],
    empty: ['À vide', 'عودة فارغة', 'Returned empty', 'Retornos vacíos'],
    cancelled: ['Annulés', 'رحلات ملغاة', 'Cancelled trips', 'Viajes cancelados'],
    ratio: ['Part des retours chargés', 'نسبة العودة بحمولة', 'Share of loaded returns', 'Proporción de retornos con carga'],
    closed: ['retours terminés, chargés ou à vide', 'رحلات عودة منجزة، بحمولة أو فارغة', 'completed returns, loaded or empty', 'retornos terminados, con carga o vacíos'],
    tripRegister: ['Détail des retours', 'تفاصيل رحلات العودة', 'Return-trip details', 'Detalle de los retornos'],
    finance: ['Créances à encaisser', 'المستحقات والتحصيل', 'Receivables', 'Cobros pendientes'],
    balance: ['Solde restant enregistré', 'الرصيد المتبقي المسجل', 'Recorded outstanding balance', 'Saldo pendiente registrado'],
    financialNote: ['Soldes actuels après les règlements enregistrés, par devise.', 'الأرصدة الحالية بعد التحصيل المسجل، لكل عملة على حدة.', 'Current balances after recorded payments, by currency.', 'Saldos actuales tras los cobros registrados, por moneda.'],
    overdue: ['Dont échu', 'المتأخر بحسب تواريخ الاستحقاق', 'Of which overdue', 'De los cuales vencidos'],
    incompleteInvoices: ['Factures non incluses : montant, devise ou règlement incomplet.', 'فواتير غير محتسبة: بيانات المبلغ أو العملة أو التحصيل غير مكتملة.', 'Invoices excluded: incomplete amount, currency or payment data.', 'Facturas excluidas: datos incompletos de importe, moneda o cobro.'],
    missingDue: ['Factures ouvertes sans date d’échéance', 'فواتير مفتوحة دون تاريخ استحقاق', 'Open invoices without a due date', 'Facturas abiertas sin fecha de vencimiento'],
    invoiceRegister: ['Détail des factures', 'تفاصيل الفواتير', 'Invoice details', 'Detalle de facturas'],
    decisions: ['Dossiers de décision', 'ملفات القرار', 'Decision files', 'Expedientes de decisión'],
    ready: ['Prêts à examiner selon les conditions saisies', 'جاهزة للمراجعة بحسب الشروط المسجلة', 'Ready for review by recorded conditions', 'Listos para revisión según las condiciones registradas'],
    needsData: ['Dossiers incomplets', 'ملفات تحتاج استكمالا', 'Incomplete files', 'Expedientes incompletos'],
    decisionRegister: ['Détail des décisions', 'تفاصيل القرارات', 'Decision details', 'Detalle de decisiones'],
    review: ['À examiner', 'للمراجعة', 'For review', 'Para revisión'],
    reviewNote: ['Dossiers prêts et échéances atteintes selon les dates enregistrées.', 'ملفات جاهزة ومواعيد حلت بحسب التواريخ المسجلة.', 'Ready files and dates reached according to recorded dates.', 'Expedientes listos y plazos alcanzados según las fechas registradas.'],
    noReview: ['Aucun élément correspondant dans les dossiers disponibles.', 'لا تظهر بنود للمراجعة وفق السجلات المتاحة.', 'No matching review items in the available records.', 'No aparecen elementos de revisión en los registros disponibles.'],
    decisionDue: ['Date de revue atteinte ; dossier encore incomplet', 'حل موعد المراجعة والملف غير مكتمل', 'Review date reached; file still incomplete', 'Fecha de revisión alcanzada; expediente incompleto'],
    invoiceDue: ['Solde au-delà de la date d’échéance', 'رصيد تجاوز تاريخ الاستحقاق', 'Balance past the due date', 'Saldo posterior al vencimiento'],
    firstThree: ['Les 3 premiers éléments sur', 'أول 3 بنود من أصل', 'First 3 items of', 'Primeros 3 elementos de'],
    results: ['Derniers résultats enregistrés', 'آخر النتائج المسجلة', 'Latest recorded results', 'Últimos resultados registrados'],
    resultsNote: ['Selon les dates d’exécution, de paiement ou d’approbation enregistrées.', 'بحسب تواريخ الإنجاز أو التحصيل أو الاعتماد المسجلة.', 'By recorded completion, payment or approval dates.', 'Según fechas registradas de ejecución, cobro o aprobación.'],
    paymentResult: ['Encaissement enregistré', 'تحصيل مسجل', 'Collection recorded', 'Cobro registrado'],
    taskResult: ['Action achevée avec justificatif', 'مهمة منجزة بدليل مسجل', 'Task completed with recorded evidence', 'Tarea terminada con evidencia registrada'],
    approvalResult: ['Approbation enregistrée', 'اعتماد مسجل', 'Approval recorded', 'Aprobación registrada'],
    source: ['Source', 'المصدر', 'Source', 'Fuente'],
    tripSource: ['Registre des retours', 'سجل رحلات العودة', 'Return-trip register', 'Registro de retornos'],
    invoiceSource: ['Registre des factures et règlements', 'سجل الفواتير والتحصيل', 'Invoice and payment register', 'Registro de facturas y cobros'],
    decisionSource: ['Registre des décisions', 'سجل القرارات', 'Decision register', 'Registro de decisiones'],
    taskSource: ['Registre des actions', 'سجل المهام', 'Task register', 'Registro de tareas'],
    status: ['Statut enregistré', 'الحالة المسجلة', 'Recorded status', 'Estado registrado'],
    owner: ['Responsable enregistré', 'المسؤول المسجل', 'Recorded owner', 'Responsable registrado'],
    company: ['Client', 'الزبون', 'Customer', 'Cliente'],
    route: ['Trajet', 'المسار', 'Route', 'Ruta'],
    vehicle: ['Véhicule', 'الشاحنة', 'Vehicle', 'Vehículo'],
    available: ['Disponibilité enregistrée', 'تاريخ التوفر المسجل', 'Recorded availability', 'Disponibilidad registrada'],
    completed: ['Date d’exécution', 'تاريخ الإنجاز', 'Completion date', 'Fecha de ejecución'],
    due: ['Date d’échéance', 'تاريخ الاستحقاق', 'Due date', 'Fecha de vencimiento'],
    target: ['Date de revue prévue', 'موعد المراجعة المسجل', 'Recorded review date', 'Fecha de revisión registrada'],
    amount: ['Montant enregistré', 'المبلغ المسجل', 'Recorded amount', 'Importe registrado'],
    paid: ['Règlements enregistrés', 'التحصيل المسجل', 'Recorded payments', 'Cobros registrados'],
    paymentDate: ['Date du règlement', 'تاريخ التحصيل', 'Payment date', 'Fecha de cobro'],
    summary: ['Résumé', 'الملخص', 'Summary', 'Resumen'],
    rationale: ['Motif enregistré', 'مبررات القرار المسجلة', 'Recorded rationale', 'Motivo registrado'],
    evidence: ['Justificatif enregistré', 'الدليل المسجل', 'Recorded evidence', 'Evidencia registrada'],
    evidenceLink: ['Lien justificatif', 'رابط الدليل', 'Evidence link', 'Enlace de evidencia'],
    sourceLink: ['Lien de la source', 'رابط المصدر', 'Source link', 'Enlace de la fuente'],
    notes: ['Notes enregistrées', 'ملاحظات مسجلة', 'Recorded notes', 'Notas registradas'],
    lastUpdate: ['Dernière modification enregistrée', 'آخر تعديل مسجل', 'Last recorded update', 'Última modificación registrada'],
    local: ['Source : dossiers enregistrés dans ce navigateur. Exemples exclus.', 'المصدر: السجلات المحفوظة في هذا المتصفح. الأمثلة غير محتسبة.', 'Source: records saved in this browser. Examples are excluded.', 'Fuente: registros guardados en este navegador. Se excluyen los ejemplos.'],
    searching: ['Recherche de chargement', 'البحث عن حمولة', 'Searching for a load', 'Búsqueda de carga'],
    negotiating: ['Négociation en cours', 'تفاوض جار', 'Negotiating', 'En negociación'],
    reserved: ['Réservé', 'حجز مسجل', 'Reserved', 'Reservado'],
    returned_loaded: ['Retour chargé enregistré', 'عودة بحمولة مسجلة', 'Loaded return recorded', 'Retorno con carga registrado'],
    returned_empty: ['Retour à vide enregistré', 'عودة فارغة مسجلة', 'Empty return recorded', 'Retorno vacío registrado'],
    draft: ['Brouillon', 'مسودة', 'Draft', 'Borrador'],
    needs_data: ['Données incomplètes', 'بيانات غير مكتملة', 'Incomplete data', 'Datos incompletos'],
    approval_recorded: ['Approbation enregistrée', 'اعتماد مسجل', 'Approval recorded', 'Aprobación registrada'],
    declined: ['Refus enregistré', 'رفض مسجل', 'Decline recorded', 'Rechazo registrado'],
    met: ['Condition renseignée avec preuve', 'شرط مستوفى بحسب الدليل المسجل', 'Condition met by recorded evidence', 'Condición cumplida según la evidencia registrada'],
    failed: ['Condition non remplie', 'شرط غير مستوفى', 'Condition not met', 'Condición no cumplida'],
    unknown: ['À vérifier', 'بانتظار التحقق', 'Awaiting verification', 'Pendiente de verificación'],
    demand: ['Demande', 'الطلب', 'Demand', 'Demanda'],
    margin: ['Marge', 'الهامش', 'Margin', 'Margen'],
    cash: ['Trésorerie', 'السيولة', 'Cash flow', 'Tesorería'],
    permits: ['Autorisations', 'التراخيص', 'Permits', 'Permisos'],
    contract: ['Contrat', 'العقد', 'Contract', 'Contrato'],
    authority: ['Autorité', 'الصلاحية', 'Authority', 'Facultad']
  };
  const label = key => words[key] ? text(...words[key]) : label('waiting');
  const hasText = value => typeof value === 'string' && value.trim() !== '';
  const isExample = row => row.demo === true || row.demo === 'true' || row.isExample === true || row.isExample === 'true' || ['demo', 'example'].includes(row.dataKind);
  const active = (source, kind) => (Array.isArray(source && source[kind]) ? source[kind] : []).filter(row => row && !row.deletedAt && !isExample(row));
  const knownAmount = value => ['string', 'number'].includes(typeof value) && String(value).trim() !== '' && Number.isFinite(Number(value)) && Number(value) >= 0;
  const dateValid = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(Date.parse(value + 'T12:00:00Z')) && new Date(value + 'T12:00:00Z').toISOString().slice(0, 10) === value;
  const stampValid = value => typeof value === 'string' && dateValid(value.slice(0, 10)) && (value.length === 10 || /^\d{4}-\d{2}-\d{2}T/.test(value)) && Number.isFinite(Date.parse(value));
  const safeUrl = value => {
    if (!hasText(value)) return '';
    try { const url = new URL(value); return ['https:', 'http:'].includes(url.protocol) && !url.username && !url.password ? url.href : ''; } catch { return ''; }
  };
  const ready = decision => decision.status === 'ready' && gateKeys.every(key => {
    const gate = decision.gates && decision.gates[key];
    return gate && gate.status === 'met' && (hasText(gate.evidence) || safeUrl(gate.url));
  });
  const completedTask = row => row.status === 'done' && hasText(row.evidence) && dateValid(row.completedDate);

  function summarise(source = {}, governance = {}, day) {
    const tripRows = active(source, 'returns');
    const finance = active(source, 'finance').filter(row => row.kind === 'invoice');
    const payments = active(source, 'payments');
    const decisions = active(governance, 'decisions').filter(row => row.demo === false);
    const byCurrency = Object.fromEntries(currencies.map(currency => [currency, { amount: 0, count: 0, invoiceCount: 0, overdueAmount: 0, overdueCount: 0 }]));
    const candidates = [], invoiceRows = [], missingDue = [], overdue = [];
    for (const row of finance) {
      const linkedPayments = payments.filter(payment => payment.financeId === row.id);
      const complete = knownAmount(row.amount) && currencies.includes(row.currency) && linkedPayments.every(payment => knownAmount(payment.amount));
      const paid = linkedPayments.filter(payment => knownAmount(payment.amount)).reduce((sum, payment) => sum + Number(payment.amount), 0);
      const remaining = complete ? Math.max(0, Number(row.amount) - paid) : null;
      const invoice = { row, remaining, paid: complete ? paid : null };
      invoiceRows.push(invoice);
      if (!complete) continue;
      const group = byCurrency[row.currency];
      group.invoiceCount++;
      group.amount += remaining;
      if (remaining <= 0.000001) continue;
      group.count++;
      if (!dateValid(row.due)) missingDue.push(row);
      if (dateValid(day) && dateValid(row.due) && row.due < day) {
        group.overdueAmount += remaining;
        group.overdueCount++;
        overdue.push(invoice);
        candidates.push({ kind: 'invoice', id: row.id, row, when: row.due, remaining, paid, rank: 20 });
      }
    }
    for (const row of decisions.filter(row => !terminalDecisions.includes(row.status))) {
      if (ready(row)) candidates.push({ kind: 'decision', id: row.id, row, when: dateValid(row.targetDate) ? row.targetDate : '', ready: true, rank: 10 });
      else if (dateValid(day) && dateValid(row.targetDate) && row.targetDate <= day) candidates.push({ kind: 'decision', id: row.id, row, when: row.targetDate, ready: false, rank: 30 });
    }
    candidates.sort((a, b) => a.rank - b.rank || (a.when || '9999').localeCompare(b.when || '9999') || String(a.id).localeCompare(String(b.id)));
    const loaded = tripRows.filter(row => row.status === 'returned_loaded').length;
    const empty = tripRows.filter(row => row.status === 'returned_empty').length;
    const closed = loaded + empty;
    const trips = { rows: tripRows, total: tripRows.length, open: tripRows.filter(row => ['searching', 'negotiating', 'reserved'].includes(row.status)).length, loaded, empty, closed, cancelled: tripRows.filter(row => row.status === 'cancelled').length, loadRatio: closed ? loaded / closed : null };
    const results = [];
    const past = value => dateValid(value) && (!dateValid(day) || value <= day);
    for (const row of tripRows.filter(row => ['returned_loaded', 'returned_empty'].includes(row.status) && past(row.completedDate))) results.push({ kind: 'trip', id: row.id, row, when: row.completedDate });
    for (const row of payments.filter(row => knownAmount(row.amount) && past(row.date))) {
      const invoice = finance.find(invoice => invoice.id === row.financeId && currencies.includes(invoice.currency));
      if (invoice) results.push({ kind: 'payment', id: row.id, row, invoice, currency: invoice.currency, when: row.date });
    }
    for (const row of active(source, 'tasks').filter(row => completedTask(row) && past(row.completedDate))) results.push({ kind: 'task', id: row.id, row, when: row.completedDate });
    for (const row of decisions.filter(row => row.status === 'approval_recorded' && past(row.signedDate) && (hasText(row.approvalEvidence) || safeUrl(row.approvalUrl)))) results.push({ kind: 'approval', id: row.id, row, when: row.signedDate });
    results.sort((a, b) => b.when.localeCompare(a.when) || String(a.id).localeCompare(String(b.id)));
    const timestampRows = ['returns', 'finance', 'payments', 'leads', 'quotes', 'activities'].flatMap(kind => active(source, kind)).concat(decisions, active(source, 'tasks').filter(completedTask));
    const timestamps = timestampRows.flatMap(row => [row.updatedAt, row.createdAt]).filter(stampValid).sort((a, b) => Date.parse(b) - Date.parse(a));
    return { trips, decisions, readyDecisions: decisions.filter(ready), pendingDecisions: decisions.filter(row => !terminalDecisions.includes(row.status) && !ready(row)), byCurrency, invoiceRows, invoiceCount: finance.length, incompleteInvoices: invoiceRows.filter(invoice => invoice.remaining === null).length, missingDue, overdue, candidates, visible: candidates.slice(0, 3), results, recent: results.slice(0, 3), latestUpdate: timestamps[0] || null };
  }

  const amount = (value, currency) => `<bdi class="maft-home-money">${new Intl.NumberFormat('fr-FR-u-nu-latn', { maximumFractionDigits: 2 }).format(value)} ${currency}</bdi>`;
  const date = value => dateValid(value) ? `<time datetime="${clean(value)}">${clean(value)}</time>` : `<span class="maft-home-muted">${label('waiting')}</span>`;
  const field = (name, value) => `<div><dt>${label(name)}</dt><dd>${value || label('waiting')}</dd></div>`;
  // Localize the displayed assignee without rewriting recorded notes or evidence.
  const ownerLabel = value => /^(?:Hassan|حسن)$/iu.test(String(value ?? '').trim())
    ? text('Direction', 'الإدارة', 'Management', 'Dirección') : value;
  const evidence = (value, url, linkLabel = 'evidenceLink') => `${hasText(value) ? `<p class="maft-home-evidence">${clean(value)}</p>` : ''}${safeUrl(url) ? `<a href="${clean(safeUrl(url))}" target="_blank" rel="noopener noreferrer">${label(linkLabel)}</a>` : ''}`;
  const title = row => clean(row.ref || row.title || row.company || row.id || label('waiting'));
  const recordedOwner = owner => typeof name === 'function' ? name(owner) : (typeof data !== 'undefined' && data.settings && data.settings[owner]) || owner;
  const sourceNote = key => `<p class="maft-home-source">${label('source')}: ${label(key)}</p>`;
  const record = (heading, content) => `<div class="maft-home-record"><h3>${heading}</h3>${content}</div>`;
  const disclosure = (heading, content, className = '') => `<details class="maft-home-details ${className}"><summary>${heading}</summary><div class="maft-home-details-body">${content}</div></details>`;
  function tripDetail(row) {
    return `<dl class="maft-home-fields">${field('status', label(row.status))}${field('route', clean([row.origin, row.destination].filter(Boolean).join(' → ')))}${field('vehicle', clean(row.vehicle))}${field('available', date(row.available))}${field('completed', date(row.completedDate))}</dl>${evidence(row.notes)}${sourceNote('tripSource')}`;
  }
  function invoiceDetail(invoice) {
    const row = invoice.row;
    return `<dl class="maft-home-fields">${field('company', clean(row.company))}${field('amount', knownAmount(row.amount) && currencies.includes(row.currency) ? amount(Number(row.amount), row.currency) : '')}${field('paid', invoice.paid !== null ? amount(invoice.paid, row.currency) : '')}${field('balance', invoice.remaining !== null ? amount(invoice.remaining, row.currency) : '')}${field('due', date(row.due))}</dl>${evidence(row.notes)}${sourceNote('invoiceSource')}`;
  }
  function decisionDetail(row) {
    const status = row.status === 'ready' && !ready(row) ? 'needs_data' : row.status;
    const gates = gateKeys.map(key => {
      const gate = (row.gates || {})[key] || {};
      const state = gate.status === 'met' && !(hasText(gate.evidence) || safeUrl(gate.url)) ? 'unknown' : gate.status;
      return `<li><strong>${label(key)}</strong><span>${label(['met', 'failed'].includes(state) ? state : 'unknown')}</span>${evidence(gate.evidence, gate.url)}</li>`;
    }).join('');
    return `<dl class="maft-home-fields">${field('status', label(status))}${field('owner', clean(ownerLabel(row.owner)))}${field('target', date(row.targetDate))}${field('summary', clean(row.summary))}${field('rationale', clean(row.rationale))}</dl><ul class="maft-home-gates">${gates}</ul>${evidence(row.approvalEvidence, row.approvalUrl)}${evidence(row.sourceLabel, row.sourceUrl, 'sourceLink')}${sourceNote('decisionSource')}`;
  }
  function attention(item) {
    const reason = item.kind === 'invoice' ? label('invoiceDue') : item.ready ? label('ready') : label('decisionDue');
    return `<li>${disclosure(`<span class="maft-home-item-title">${title(item.row)}</span><span class="maft-home-item-reason">${reason}${item.kind === 'invoice' ? ` · ${amount(item.remaining, item.row.currency)}` : ''}</span>${item.when ? `<span class="maft-home-meta">${date(item.when)}</span>` : ''}`, item.kind === 'invoice' ? invoiceDetail(item) : decisionDetail(item.row), 'maft-home-item')}</li>`;
  }
  function result(item) {
    const row = item.row;
    let heading = title(row), description, body;
    if (item.kind === 'trip') { description = label(row.status); body = tripDetail(row); }
    else if (item.kind === 'payment') {
      heading = title(item.invoice);
      description = `${label('paymentResult')} · ${amount(Number(row.amount), item.currency)}`;
      body = `<dl class="maft-home-fields">${field('company', clean(item.invoice.company))}${field('amount', amount(Number(row.amount), item.currency))}${field('paymentDate', date(row.date))}</dl>${evidence(row.notes)}${sourceNote('invoiceSource')}`;
    } else if (item.kind === 'task') {
      heading = clean(typeof taskTitle === 'function' ? taskTitle(row) : row.title || row.id);
      description = label('taskResult');
      body = `<dl class="maft-home-fields">${field('owner', clean(ownerLabel(recordedOwner(row.owner))))}${field('completed', date(row.completedDate))}${field('evidence', evidence(row.evidence))}</dl>${sourceNote('taskSource')}`;
    } else { description = label('approvalResult'); body = decisionDetail(row); }
    return `<li>${disclosure(`<span class="maft-home-item-title">${heading}</span><span class="maft-home-item-reason">${description}</span><span class="maft-home-meta">${date(item.when)}</span>`, body, 'maft-home-item')}</li>`;
  }
  function returnCard(summary) {
    const trips = summary.trips;
    const numbers = `<dl class="maft-home-trip-counts">${[['open', trips.open], ['loaded', trips.loaded], ['empty', trips.empty]].map(([key, value]) => `<div><dt>${label(key)}</dt><dd>${value}</dd></div>`).join('')}</dl>`;
    const ratio = trips.loadRatio === null ? `<p class="maft-home-pending">${label('waiting')}</p>` : `<div class="maft-home-stat"><strong>${Math.round(trips.loadRatio * 100)}<span>%</span></strong><span>${label('ratio')}</span></div><p class="maft-home-caption"><bdi>${trips.loaded} / ${trips.closed}</bdi> · ${label('closed')}</p>`;
    return `<section id="home-returns" class="maft-home-card" aria-labelledby="home-returns-title"><h2 id="home-returns-title">${label('returns')}</h2><p class="maft-home-caption">${label('cumulative')}</p>${ratio}${trips.total ? numbers : ''}${trips.cancelled ? `<p class="maft-home-caption">${label('cancelled')}: ${trips.cancelled}</p>` : ''}${trips.total ? disclosure(label('tripRegister'), trips.rows.map(row => record(title(row), tripDetail(row))).join('')) : ''}</section>`;
  }
  function financeCard(summary) {
    const balances = currencies.filter(currency => summary.byCurrency[currency].invoiceCount).map(currency => {
      const group = summary.byCurrency[currency];
      return `<div class="maft-home-currency"><h3><bdi>${currency}</bdi></h3>${group.invoiceCount ? `<div class="maft-home-balance">${amount(group.amount, currency)}</div>${group.overdueCount ? `<p class="maft-home-caption">${label('overdue')}: ${amount(group.overdueAmount, currency)}</p>` : ''}` : `<p class="maft-home-pending">${label('waiting')}</p>`}</div>`;
    }).join('');
    return `<section id="home-finance" class="maft-home-card" aria-labelledby="home-finance-title"><h2 id="home-finance-title">${label('finance')}</h2><p class="maft-home-caption">${label('financialNote')}</p>${balances}${summary.incompleteInvoices ? `<p class="maft-home-note">${summary.incompleteInvoices} · ${label('incompleteInvoices')}</p>` : ''}${summary.missingDue.length ? `<p class="maft-home-note">${label('missingDue')}: ${summary.missingDue.length}</p>` : ''}${summary.invoiceRows.length ? disclosure(label('invoiceRegister'), summary.invoiceRows.map(invoice => record(title(invoice.row), invoiceDetail(invoice))).join('')) : ''}</section>`;
  }
  function decisionCard(summary) {
    return `<section id="home-decisions" class="maft-home-card" aria-labelledby="home-decisions-title"><h2 id="home-decisions-title">${label('decisions')}</h2><p class="maft-home-caption">${label('cumulative')}</p>${summary.decisions.length ? `<div class="maft-home-stat"><strong>${summary.readyDecisions.length}</strong><span>${label('ready')}</span></div><p class="maft-home-caption">${label('needsData')}: ${summary.pendingDecisions.length}</p>${disclosure(label('decisionRegister'), summary.decisions.map(row => record(title(row), decisionDetail(row))).join(''))}` : `<p class="maft-home-pending">${label('waiting')}</p>`}</section>`;
  }
  function render() {
    const source = typeof data === 'undefined' ? {} : data;
    let governance = {};
    try { if (global.MAFTGovernance) governance = global.MAFTGovernance.exportData(); } catch {}
    const summary = summarise(source, governance, typeof today === 'function' ? today() : new Date().toISOString().slice(0,10));
    const display = global.MAFTOwnerDisplay;
    const drilldowns = [
      summary.trips.total ? returnCard(summary) : '',
      summary.invoiceCount ? financeCard(summary) : '',
      summary.decisions.length ? decisionCard(summary) : ''
    ].join('');
    const records = drilldowns ? `<div class="hd-records">${disclosure(text('Détail des registres','تفاصيل السجلات','Record details','Detalle de los registros'),`<div class="maft-home-summary">${drilldowns}</div>`)}</div>` : '';
    function recordList(titleKey, noteKey, items, formatter, tail='') {
      if(!items.length) return '';
      return `<section class="maft-home-section"><h2>${label(titleKey)}</h2><p class="maft-home-caption">${label(noteKey)}</p><ul class="maft-home-list">${items.map(formatter).join('')}</ul>${tail}</section>`;
    }
    const reviews = recordList('review','reviewNote',summary.visible,attention,summary.candidates.length>3?`<p class="maft-home-caption">${label('firstThree')} ${summary.candidates.length}.</p>`:'');
    const updates = recordList('results','resultsNote',summary.recent,result);
    const stamp = summary.latestUpdate ? `<p class="hd-fine">${label('lastUpdate')}: <time datetime="${clean(summary.latestUpdate)}">${clean(summary.latestUpdate.slice(0,10))}</time></p>` : '';
    return `<div id="maft-home" class="maft-home">${display.hero()}${display.operational(summary)}${stamp}${records}<div class="maft-home-review-grid">${reviews}${updates}</div>${display.commercial()}${display.sector()}${display.backhauls()}</div>`;
  }
  function mount() { global.MAFTOwnerDisplay.mount(); }
  // The development workspace can be open in a second tab on the same origin.
  global.addEventListener?.('storage', event => {
    if (typeof page !== 'undefined' && page === 'dashboard' && event.storageArea === global.localStorage &&
        (event.key === null || event.key === KEY || event.key === 'maft_governance_v1')) global.location.reload();
  });
  global.MAFTHome = Object.freeze({ render, mount, summarise });
})(window);
