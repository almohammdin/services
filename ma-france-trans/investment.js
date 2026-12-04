/* MA France Trans — local investment scenarios; no external services or credentials. */
(function (root, factory) {
  const api = factory(root);
  if (typeof module === 'object' && module.exports) module.exports = api;
  if (root) root.MAFTInvestment = api;
})(typeof window !== 'undefined' ? window : globalThis, function (root) {
  'use strict';
  const KEY = 'maft_investment_v1';
  const MODES = ['bank', 'creditLease', 'fixedRent', 'management', 'sharing', 'equity'];
  const clone = value => JSON.parse(JSON.stringify(value));
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const q = (fr, ar, en, es) => ({ fr, ar, en, es }[typeof lang !== 'undefined' ? lang : root.document?.documentElement?.lang || 'fr'] || fr);
  const L = a => q(...a);
  const uid = () => root.crypto?.randomUUID?.() || 'inv-' + Date.now() + '-' + Math.random().toString(36).slice(2, 9);
  const NUMBERS = {
    horizon: ['Horizon (mois)', 'مدة المقارنة (شهر)', 'Comparison horizon (months)', 'Horizonte (meses)'],
    units: ['Nombre d’unités documenté', 'عدد الوحدات الموثق', 'Documented unit count', 'Número documentado de unidades'],
    assetPrice: ['Prix total du lot / actif', 'الثمن الإجمالي للمجموعة / الأصل', 'Total package / asset price', 'Precio total del lote / activo'],
    cycles: ['Cycles aller-retour / mois', 'دورات الذهاب والعودة / شهر', 'Round trips / month', 'Ciclos ida y vuelta / mes'],
    outbound: ['Recette aller / cycle', 'إيراد الذهاب / دورة', 'Outbound revenue / cycle', 'Ingreso de ida / ciclo'],
    backhaul: ['Recette retour / cycle', 'إيراد العودة / دورة', 'Backhaul revenue / cycle', 'Ingreso de retorno / ciclo'],
    cycleCost: ['Coûts variables / cycle', 'المصاريف المتغيرة / دورة', 'Variable costs / cycle', 'Costes variables / ciclo'],
    operating: ['Coûts fixes d’exploitation / mois', 'مصاريف التشغيل الثابتة / شهر', 'Fixed operating costs / month', 'Costes operativos fijos / mes'],
    collectionDays: ['Délai de paiement client (jours)', 'أجل أداء الزبون (يوم)', 'Customer collection delay (days)', 'Plazo de cobro del cliente (días)'],
    companyCash: ['Trésorerie initiale de la société', 'رصيد خزينة الشركة في البداية', 'Company opening cash', 'Caja inicial de la empresa'],
    companySetup: ['Frais initiaux de la société', 'المصاريف الأولية للتأسيس والتشغيل', 'Company one-off setup costs', 'Gastos iniciales de la empresa'],
    companyAdmin: ['Frais de gestion internes / mois', 'مصاريف الشركة الإدارية الإضافية / شهر', 'Additional company overhead / month', 'Gastos administrativos adicionales / mes'],
    companyTax: ['Impôts et taxes payés par la société / mois', 'الضرائب والرسوم التي تؤديها الشركة / شهر', 'Company cash taxes / month', 'Impuestos pagados por la empresa / mes'],
    principal: ['Capital emprunté', 'مبلغ القرض', 'Loan principal', 'Principal del préstamo'],
    annualRate: ['Taux annuel nominal (%)', 'معدل الفائدة السنوي الاسمي (%)', 'Nominal annual interest rate (%)', 'Tipo anual nominal (%)'],
    loanMonths: ['Durée du prêt (mois)', 'مدة القرض (شهر)', 'Loan term (months)', 'Plazo del préstamo (meses)'],
    leaseInitial: ['Premier versement hors loyers mensuels', 'الدفعة الأولى، مستقلة عن الأقساط الشهرية', 'Initial payment excluding monthly rentals', 'Pago inicial excluido de cuotas mensuales'],
    leaseMonthly: ['Loyer mensuel du crédit-bail', 'قسط الائتمان الإيجاري الشهري', 'Monthly finance-lease payment', 'Cuota mensual del arrendamiento financiero'],
    leaseMonths: ['Durée du crédit-bail (mois)', 'مدة الائتمان الإيجاري (شهر)', 'Finance-lease term (months)', 'Plazo del arrendamiento (meses)'],
    buyout: ['Prix de l’option d’achat', 'قيمة خيار الشراء', 'Purchase-option payment', 'Importe de opción de compra'],
    rent: ['Loyer versé au propriétaire / mois', 'مبلغ الإيجار المؤدى لمالك الشاحنة / شهر', 'Rent paid to vehicle owner / month', 'Alquiler al propietario / mes'],
    ownerCash: ['Trésorerie initiale de l’investisseur', 'الرصيد النقدي للمستثمر في البداية', 'Investor opening cash', 'Caja inicial del inversor'],
    ownerSetup: ['Frais initiaux de l’investisseur', 'مصاريف المستثمر الأولية', 'Investor one-off setup costs', 'Gastos iniciales del inversor'],
    ownerCosts: ['Coûts propres au propriétaire / mois', 'المصاريف التي يتحملها المالك وحده / شهر', 'Owner-specific costs / month', 'Costes propios del propietario / mes'],
    ownerTax: ['Impôts payés par l’investisseur / mois', 'الضرائب التي يؤديها المستثمر / شهر', 'Investor cash taxes / month', 'Impuestos pagados por el inversor / mes'],
    feeFixed: ['Rémunération de gestion fixe / mois', 'أجر إدارة ثابت للشركة / شهر', 'Fixed operator management fee / month', 'Honorario fijo de gestión / mes'],
    feePercent: ['Commission sur les encaissements (%)', 'عمولة الشركة من التحصيل (%)', 'Operator fee on collections (%)', 'Comisión del operador sobre cobros (%)'],
    operatorShare: ['Part de la société de gestion (%)', 'حصة الشركة المشغلة (%)', 'Operating company share (%)', 'Participación del operador (%)'],
    reserve: ['Réserve mensuelle de trésorerie', 'المبلغ النقدي المحتجز للاحتياطي / شهر', 'Monthly cash retained as reserve', 'Reserva de caja mensual'],
    equityCash: ['Apport / prix payé par l’investisseur', 'مساهمة المستثمر / ثمن شراء حصته', 'Investor contribution / share purchase price', 'Aportación / precio de la participación'],
    equityStake: ['Part détenue par l’investisseur (%)', 'حصة المستثمر في الشركة (%)', 'Investor ownership stake (%)', 'Participación del inversor (%)'],
    distribution: ['Part du surplus distribuée à tous les associés (%)', 'نسبة الفائض الموزعة على جميع الشركاء (%)', 'Surplus distributed to all shareholders (%)', 'Excedente distribuido a todos los socios (%)'],
    resale: ['Prix de vente final documenté', 'ثمن بيع الأصل في نهاية الفترة، مع بيان مصدره', 'Supported terminal sale price', 'Precio de venta final respaldado'],
    saleCosts: ['Frais de vente / sortie', 'مصاريف البيع / الخروج', 'Sale / exit costs', 'Gastos de venta / salida']
  };
  const TEXT = ['id', 'title', 'vehicle', 'owner', 'lender', 'corridor', 'currency', 'startMonth', 'date', 'notes', 'sourceId', 'sourceUrl', 'decisionRef', 'dataKind', 'mode', 'shareBasis', 'equityEntry', 'updatedAt'];
  const percentFields = ['feePercent', 'operatorShare', 'equityStake', 'distribution'];
  const integerFields = ['horizon', 'loanMonths', 'leaseMonths', 'units'];
  const MODE_LABELS = {
    bank: ['Achat financé par prêt', 'شراء بقرض بنكي', 'Purchase with bank loan', 'Compra con préstamo'],
    creditLease: ['Crédit-bail', 'الائتمان الإيجاري', 'Finance lease', 'Arrendamiento financiero'],
    fixedRent: ['Véhicule d’investisseur · loyer fixe', 'شاحنة مستثمر · إيجار ثابت', 'Investor vehicle · fixed rent', 'Vehículo de inversor · alquiler fijo'],
    management: ['Gestion pour le propriétaire', 'إدارة لحساب المالك', 'Management for vehicle owner', 'Gestión para el propietario'],
    sharing: ['Partage des encaissements / du cash', 'تقاسم التحصيل / النقد المتاح', 'Share of collections / available cash', 'Reparto de cobros / caja disponible'],
    equity: ['Entrée au capital', 'دخول في رأس المال', 'Equity investment', 'Entrada en el capital']
  };
  const SOURCES = {
    janou: 'https://ebrdgeff.com/morocco/fr/projects/new-refrigeration-equipment-for-a-sme-specialized-in-international-transport/',
    review: 'https://github.com/almohammdin/services/blob/main/ma-france-trans/docs/REVIEW.md',
    leasing: 'https://www.creditdumaroc.ma/sites/default/files/notices/Notice_N7_Le_financement_Leasing.pdf',
    sas: 'https://adala.justice.gov.ma/api/uploads/2024/09/05/%D9%82%D8%A7%D9%86%D9%88%D9%86%20%D8%B1%D9%82%D9%85%205.96%20%20%D8%A8%D8%AA%D9%86%D9%81%D9%8A%D8%B0%20%D8%A7%D9%84%D8%B8%D9%87%D9%8A%D8%B1%20%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D9%81%20%D8%B1%D9%82%D9%85%201.97.49%20%D8%AD%D8%AF-1725528580192.pdf#page=18',
    transport: 'https://adala.justice.gov.ma/api/uploads/2025/02/10/%D8%B8%D9%87%D9%8A%D8%B1%20%D8%B4%D8%B1%D9%8A%D9%81%20%D8%B1%D9%82%D9%85%201.63.260%20%D8%A8%D8%B4%D8%A3%D9%86%20%D8%A7%D9%84%D9%86%D9%82%D9%84%20%D8%A8%D9%88%D8%A7%D8%B3%D8%B7%D8%A9%20%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA%D8%8C%20%D8%B9%D8%A8%D8%B1%20%D8%A7%D9%84%D8%B7%D8%B1%D9%82-1739199172053.pdf#page=3'
  };
  function number(value) {
    if (value === null || value === undefined || value === '' || (typeof value === 'string' && !value.trim())) return null;
    if (typeof value !== 'number' && typeof value !== 'string') return NaN;
    return Number(value);
  }
  function blank(overrides = {}) {
    const input = Object.fromEntries(Object.keys(NUMBERS).map(key => [key, null]));
    input.horizon = 12; // A comparison window, never an operating or return assumption.
    return { id: uid(), title: '', vehicle: '', owner: '', lender: '', corridor: '', currency: 'EUR', startMonth: '', date: '', notes: '', sourceId: '', sourceUrl: '', decisionRef: '', dataKind: 'planning', isExample: false, mode: 'bank', shareBasis: 'cash', equityEntry: 'increase', buyOption: false, includeSale: false, updatedAt: '', input, ...overrides };
  }
  function seeds() {
    const a = blank({ id: 'example-janou-2022', title: 'JANOU TRANSPORT · 2022', vehicle: '10 SOR-iberica + 10 Carrier Vector 1550', owner: 'JANOU TRANSPORT', lender: 'Sogelease', corridor: 'Maroc ↔ Europe', date: '2022-10-04', sourceId: 'janou', sourceUrl: SOURCES.janou, dataKind: 'example', isExample: true, mode: 'creditLease' });
    a.input.assetPrice = 533000; a.input.units = 10;
    const b = blank({ id: 'example-maft-france', title: 'MA France Trans · Maroc–France', owner: 'MA France Trans', corridor: 'Maroc ↔ France · Perpignan', date: '2026-12-01', sourceId: 'review', sourceUrl: SOURCES.review, dataKind: 'example', isExample: true, mode: 'bank' });
    return { version: 1, scenarios: [a, b], activeId: a.id, examplesRemoved: false };
  }
  function validDate(value, monthOnly = false) {
    if (!value) return true;
    if (monthOnly) return /^\d{4}-(0[1-9]|1[0-2])$/.test(value);
    return /^\d{4}-\d{2}-\d{2}$/.test(value) && new Date(value + 'T00:00:00Z').toISOString().slice(0, 10) === value;
  }
  function scenarioValid(s) {
    if (!s || typeof s !== 'object' || Array.isArray(s) || !TEXT.every(k => typeof s[k] === 'string' && s[k].length <= (k === 'notes' ? 10000 : 2500))) return false;
    if (!/^[a-zA-Z0-9-]{1,100}$/.test(s.id) || !MODES.includes(s.mode) || !['EUR', 'MAD'].includes(s.currency) || !['example', 'planning', 'actual'].includes(s.dataKind)) return false;
    if (typeof s.isExample !== 'boolean' || s.isExample !== (s.dataKind === 'example') || typeof s.buyOption !== 'boolean' || typeof s.includeSale !== 'boolean') return false;
    if (!['cash', 'collections'].includes(s.shareBasis) || !['increase', 'secondary'].includes(s.equityEntry)) return false;
    if (!validDate(s.date) || !validDate(s.startMonth, true)) return false;
    if (s.sourceUrl && !/^https?:\/\//i.test(s.sourceUrl)) return false;
    if (!s.input || typeof s.input !== 'object' || Array.isArray(s.input) || Object.keys(s.input).some(k => !Object.hasOwn(NUMBERS, k))) return false;
    return Object.keys(NUMBERS).every(k => {
      const v = s.input[k];
      if (v === null) return true;
      if (typeof v !== 'number' || !Number.isFinite(v) || Math.abs(v) > 1e15) return false;
      if (!['companyCash', 'ownerCash'].includes(k) && v < 0) return false;
      if (percentFields.includes(k) && v > 100) return false;
      if (integerFields.includes(k) && !Number.isInteger(v)) return false;
      if (k === 'horizon' && (v < 1 || v > 120)) return false;
      if (['loanMonths', 'leaseMonths'].includes(k) && (v < 1 || v > 600)) return false;
      return true;
    });
  }
  function validate(data) {
    try {
      return !!data && data.version === 1 && Array.isArray(data.scenarios) && data.scenarios.length <= 500 && data.scenarios.every(scenarioValid) && new Set(data.scenarios.map(s => s.id)).size === data.scenarios.length && typeof data.activeId === 'string' && (!data.activeId || data.scenarios.some(s => s.id === data.activeId)) && typeof data.examplesRemoved === 'boolean';
    } catch { return false; }
  }
  function amortize(principal, annualRate, months) {
    const p = number(principal), rate = number(annualRate), n = number(months);
    if (p === 0) return { payment: 0, totalInterest: 0, rows: [] };
    if (![p, rate, n].every(Number.isFinite) || p <= 0 || rate < 0 || !Number.isInteger(n) || n < 1 || n > 600) return null;
    const r = rate / 1200;
    const payment = r === 0 ? p / n : p * r / -Math.expm1(-n * Math.log1p(r));
    if (!Number.isFinite(payment)) return null;
    let balance = p, totalInterest = 0;
    const rows = [];
    for (let m = 1; m <= n; m++) {
      const interest = balance * r;
      const repaid = m === n ? balance : Math.max(0, Math.min(balance, payment - interest));
      balance = Math.max(0, balance - repaid);
      rows.push({ month: m, payment: repaid + interest, principal: repaid, interest, balance });
      totalInterest += interest;
    }
    return { payment, totalInterest, rows };
  }
  function required(s) {
    const keys = ['horizon', 'cycles', 'outbound', 'backhaul', 'cycleCost', 'operating', 'collectionDays', 'companyCash', 'companySetup', 'companyAdmin', 'companyTax'];
    const ownerMode = ['fixedRent', 'management', 'sharing'].includes(s.mode);
    if (s.mode === 'bank' || ownerMode) {
      keys.push('assetPrice', 'principal');
      if (number(s.input.principal) !== 0) keys.push('annualRate', 'loanMonths');
    }
    if (ownerMode) keys.push('ownerCash', 'ownerSetup', 'ownerCosts', 'ownerTax');
    if (s.mode === 'creditLease') { keys.push('leaseInitial', 'leaseMonthly', 'leaseMonths'); if (s.buyOption) keys.push('buyout'); }
    if (s.mode === 'fixedRent') keys.push('rent');
    if (s.mode === 'management') keys.push('feeFixed', 'feePercent');
    if (s.mode === 'sharing') keys.push('operatorShare', 'reserve');
    if (s.mode === 'equity') keys.push('assetPrice', 'equityCash', 'equityStake', 'distribution', 'reserve', 'ownerCash', 'ownerSetup', 'ownerTax');
    if (s.includeSale) keys.push('resale', 'saleCosts');
    return [...new Set(keys)];
  }
  function calculate(s) {
    const empty = { complete: false, missing: [], errors: [], months: [], company: null, owner: null, loan: null };
    if (!s || !MODES.includes(s.mode) || !s.input) return { ...empty, errors: ['invalid'] };
    const x = Object.fromEntries(Object.keys(NUMBERS).map(k => [k, number(s.input[k])]));
    const needs = required(s), missing = needs.filter(k => x[k] === null);
    const errors = [];
    for (const key of needs) {
      const v = x[key]; if (v === null) continue;
      if (!Number.isFinite(v) || Math.abs(v) > 1e15 || (!['companyCash', 'ownerCash'].includes(key) && v < 0) || (percentFields.includes(key) && v > 100) || (integerFields.includes(key) && !Number.isInteger(v))) errors.push(key);
    }
    if (x.horizon !== null && (x.horizon < 1 || x.horizon > 120)) errors.push('horizon');
    if (needs.includes('loanMonths') && x.loanMonths !== null && (x.loanMonths < 1 || x.loanMonths > 600)) errors.push('loanMonths');
    if (needs.includes('leaseMonths') && x.leaseMonths !== null && (x.leaseMonths < 1 || x.leaseMonths > 600)) errors.push('leaseMonths');
    const ownerMode = ['fixedRent', 'management', 'sharing'].includes(s.mode);
    const loanMode = ownerMode || s.mode === 'bank';
    if (loanMode && x.assetPrice !== null && x.principal !== null && x.principal > x.assetPrice) errors.push('principalExceedsAsset');
    if (s.mode === 'creditLease' && !s.buyOption && x.horizon > x.leaseMonths && x.leaseMonths !== null) errors.push('leaseHorizon');
    if (s.mode === 'creditLease' && s.includeSale && (!s.buyOption || x.leaseMonths > x.horizon)) errors.push('saleBeforeOwnership');
    if (missing.length || errors.length) return { ...empty, missing, errors: [...new Set(errors)] };
    const loan = loanMode ? amortize(x.principal, x.annualRate, x.loanMonths) : null;
    if (loanMode && !loan) return { ...empty, errors: ['loan'] };
    const invoiced = x.cycles * (x.outbound + x.backhaul), operating = x.cycles * x.cycleCost + x.operating;
    const hasOwner = ownerMode || s.mode === 'equity';
    let companyInitial = x.companySetup;
    if (s.mode === 'bank') companyInitial += x.assetPrice - x.principal;
    if (s.mode === 'creditLease') companyInitial += x.leaseInitial;
    if (s.mode === 'equity') companyInitial += x.assetPrice - (s.equityEntry === 'increase' ? x.equityCash : 0);
    const ownerInitial = ownerMode ? x.assetPrice - x.principal + x.ownerSetup : s.mode === 'equity' ? x.equityCash + x.ownerSetup : 0;
    let companyBalance = x.companyCash - companyInitial, ownerBalance = hasOwner ? x.ownerCash - ownerInitial : null;
    let companyReserve = 0, ownerReserve = 0;
    const companyStart = companyBalance, ownerStart = ownerBalance;
    const months = [];
    for (let m = 1; m <= x.horizon; m++) {
      // Uniform monthly invoicing, 30-day analytical months, no opening receivables.
      const receipts = invoiced * Math.max(0, Math.min(1, m - x.collectionDays / 30));
      const debt = loan?.rows[m - 1] || { payment: 0, principal: 0, interest: 0, balance: 0 };
      let companyNet = receipts - operating - x.companyAdmin - x.companyTax;
      let ownerNet = null, fee = 0, dividend = 0, retained = 0, terminal = 0;
      if (s.mode === 'bank') companyNet -= debt.payment;
      if (s.mode === 'creditLease') {
        if (m <= x.leaseMonths) companyNet -= x.leaseMonthly;
        if (s.buyOption && m === x.leaseMonths) companyNet -= x.buyout;
      }
      if (s.mode === 'fixedRent') {
        companyNet -= x.rent;
        ownerNet = x.rent - x.ownerCosts - x.ownerTax - debt.payment;
      }
      if (s.mode === 'management') {
        fee = x.feeFixed + receipts * x.feePercent / 100;
        companyNet = fee - x.companyAdmin - x.companyTax;
        ownerNet = receipts - operating - fee - x.ownerCosts - x.ownerTax - debt.payment;
      }
      if (s.mode === 'sharing') {
        const pool = receipts - operating - x.ownerCosts - x.ownerTax - debt.payment;
        if (s.shareBasis === 'cash') {
          retained = Math.min(x.reserve, Math.max(0, pool));
          fee = Math.max(0, pool - retained) * x.operatorShare / 100;
        } else {
          fee = receipts * x.operatorShare / 100;
          retained = Math.min(x.reserve, Math.max(0, pool - fee));
        }
        companyNet = fee - x.companyAdmin - x.companyTax;
        ownerNet = pool - fee;
        ownerReserve += retained;
      }
      if (s.mode === 'equity') {
        retained = Math.min(x.reserve, Math.max(0, companyNet));
        companyReserve += retained;
        const freeCash = Math.max(0, companyBalance + companyNet - companyReserve);
        dividend = Math.min(Math.max(0, companyNet - retained) * x.distribution / 100, freeCash);
        companyNet -= dividend;
        ownerNet = dividend * x.equityStake / 100 - x.ownerTax;
      }
      const companyOperatingNet = companyNet, ownerOperatingNet = ownerNet;
      if (s.includeSale && m === x.horizon) {
        terminal = x.resale - x.saleCosts - (loanMode ? debt.balance : 0);
        if (ownerMode) ownerNet += terminal; else companyNet += terminal;
      }
      companyBalance += companyNet;
      if (hasOwner) ownerBalance += ownerNet;
      months.push({ month: m, invoiced, receipts, operating, fee, dividend, retained, companyNet, ownerNet, companyOperatingNet, ownerOperatingNet, companyBalance, ownerBalance, companyAvailable: companyBalance - companyReserve, ownerAvailable: hasOwner ? ownerBalance - ownerReserve : null, debtPayment: debt.payment, principal: debt.principal, interest: debt.interest, debtBalance: s.includeSale && m === x.horizon ? 0 : debt.balance, terminal, companyReserve, ownerReserve });
    }
    const total = field => months.reduce((n, row) => n + (row[field] ?? 0), 0);
    const companyMinimum = Math.min(companyStart, ...months.map(m => m.companyAvailable));
    const ownerMinimum = hasOwner ? Math.min(ownerStart, ...months.map(m => m.ownerAvailable)) : null;
    const debtService = total('debtPayment');
    const coverageNumerator = s.mode === 'bank' ? total('companyOperatingNet') + debtService : ownerMode ? total('ownerOperatingNet') + debtService : null;
    const result = { complete: true, missing: [], errors: [], months, invoiced, operating, receipts: total('receipts'), outstandingReceivables: invoiced * x.horizon - total('receipts'), loan,
      company: { initial: companyInitial, start: companyStart, net: total('companyNet'), operatingNet: total('companyOperatingNet'), end: companyBalance, available: months.at(-1).companyAvailable, reserve: companyReserve, minimum: companyMinimum, fundingGap: Math.max(0, -companyMinimum) },
      owner: hasOwner ? { initial: ownerInitial, start: ownerStart, net: total('ownerNet'), operatingNet: total('ownerOperatingNet'), end: ownerBalance, available: months.at(-1).ownerAvailable, reserve: ownerReserve, minimum: ownerMinimum, fundingGap: Math.max(0, -ownerMinimum) } : null,
      debtCoverage: debtService > 0 ? coverageNumerator / debtService : null, debtBorrower: s.mode === 'bank' ? 'company' : ownerMode ? 'owner' : null,
      remainingDebt: months.at(-1).debtBalance, terminal: total('terminal') };
    if (!Object.values(result.company).every(Number.isFinite) || (result.owner && !Object.values(result.owner).every(Number.isFinite)) || months.some(row => Object.values(row).some(v => v !== null && !Number.isFinite(v)))) return { ...empty, errors: ['overflow'] };
    return result;
  }

  // Storage is isolated from maft_dashboard_v2 and only stores explicitly saved scenarios.
  let state, lastRaw = null, blocked = false, storageMessage = '', activeDraft = null, dirty = false, host = null;
  function ensure() {
    if (state) return;
    state = seeds();
    try {
      if (!root.localStorage) return;
      lastRaw = root.localStorage.getItem(KEY);
      if (lastRaw) { const parsed = JSON.parse(lastRaw); if (!validate(parsed)) throw Error('invalid'); state = parsed; }
    } catch { blocked = true; storageMessage = 'read'; }
  }
  function commit(next, repair = false) {
    ensure();
    if ((blocked && !repair) || !validate(next)) { storageMessage = blocked ? 'read' : 'invalid'; return false; }
    try {
      if (!root.localStorage) throw Error('storage');
      if (root.localStorage.getItem(KEY) !== lastRaw) { storageMessage = 'conflict'; return false; }
      if (blocked && repair && lastRaw !== null) {
        const recoveryKey = KEY + '_recovery', previous = root.localStorage.getItem(recoveryKey);
        let history = [];
        if (previous) {
          try { const parsed = JSON.parse(previous); history = Array.isArray(parsed) ? parsed : [{ at: '', raw: previous }]; }
          catch { history = [{ at: '', raw: previous }]; }
        }
        if (!history.some(entry => entry && entry.raw === lastRaw)) history.push({ at: new Date().toISOString(), raw: lastRaw });
        // Preserve the exact unreadable bytes before an explicit, validated recovery import.
        root.localStorage.setItem(recoveryKey, JSON.stringify(history));
      }
      const raw = JSON.stringify(next); root.localStorage.setItem(KEY, raw); lastRaw = raw; state = clone(next); blocked = false; storageMessage = ''; return true;
    } catch { storageMessage = 'write'; return false; }
  }
  function selected() {
    ensure();
    const item = state.scenarios.find(s => s.id === state.activeId) || state.scenarios[0];
    if (!item) { activeDraft = null; return null; }
    if (!activeDraft || activeDraft.id !== item.id) { activeDraft = clone(item); dirty = false; }
    return activeDraft;
  }
  function exportData() { ensure(); return clone(state); }
  function importData(value) {
    ensure();
    if (!validate(value)) return { ok: false, error: 'invalid' };
    if (!commit(clone(value), true)) return { ok: false, error: storageMessage };
    activeDraft = null; dirty = false; refresh(); return { ok: true };
  }
  function stats() {
    ensure(); const samples = state.scenarios.filter(s => s.isExample).length;
    return { total: state.scenarios.length, examples: samples, actual: state.scenarios.filter(s => s.dataKind === 'actual').length, planning: state.scenarios.filter(s => s.dataKind === 'planning').length, complete: state.scenarios.filter(s => !s.isExample && calculate(s).complete).length, unsaved: dirty };
  }
  function clearExamples() {
    ensure(); const next = clone(state); next.scenarios = next.scenarios.filter(s => !s.isExample); next.examplesRemoved = true;
    if (!next.scenarios.some(s => s.id === next.activeId)) next.activeId = next.scenarios[0]?.id || '';
    if (!commit(next)) return { ok: false, error: storageMessage };
    if (activeDraft?.isExample) { activeDraft = null; dirty = false; }
    refresh(); return { ok: true };
  }
  function saveDraft() {
    const s = selected(); if (!s || s.isExample) return true;
    const clean = clone(s); clean.updatedAt = new Date().toISOString();
    if (!scenarioValid(clean)) { storageMessage = 'invalid'; paintStatus(); return false; }
    const next = clone(state), i = next.scenarios.findIndex(x => x.id === clean.id);
    if (i < 0) return false;
    next.scenarios[i] = clean;
    if (!commit(next)) { paintStatus(); return false; }
    activeDraft = clean; dirty = false; paintStatus(); return true;
  }

  function modeLabel(mode) { return L(MODE_LABELS[mode]); }
  function money(value, currency) {
    if (value === null || !Number.isFinite(value)) return '—';
    return `<bdi>${new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value)} ${escape(currency)}</bdi>`;
  }
  function format(value) { return Number.isFinite(value) ? new Intl.NumberFormat('fr-FR', { maximumFractionDigits: 2 }).format(value) : '—'; }
  function sampleTitle(s) {
    return s.id === 'example-maft-france' ? q('Expansion sur le corridor Maroc–France', 'سيناريو توسع على محور المغرب–فرنسا', 'Growth scenario on Morocco–France corridor', 'Escenario de expansión Marruecos–Francia') : s.title || q('Comparaison sans titre', 'مقارنة دون اسم', 'Untitled comparison', 'Comparación sin título');
  }
  function kindLabel(s) { return s.isExample ? q('Exemple documenté', 'مثال موثق بمصدر', 'Sourced example', 'Ejemplo documentado') : s.dataKind === 'actual' ? q('Données réelles déclarées', 'بيانات فعلية مدخلة', 'User-entered actual data', 'Datos reales introducidos') : q('Hypothèse de travail', 'فرضية عمل', 'Planning scenario', 'Hipótesis de trabajo'); }
  function a(url, label) { return `<a href="${escape(url)}" target="_blank" rel="noopener noreferrer">${label}</a>`; }
  function action(key, label, cls = 'secondary', attrs = '') { return `<button type="button" class="${cls}" data-inv-action="${key}" ${attrs}>${label}</button>`; }
  function storageText() {
    const messages = {
      read: ['Le stockage existant est illisible. Exportez la copie brute avant de le réparer.', 'تعذرت قراءة بيانات الاستثمار المحفوظة. صدر نسخة من البيانات الأصلية قبل إصلاحها.', 'Existing investment storage is unreadable. Export the raw copy before repairing it.', 'El almacenamiento existente no se puede leer. Exporte la copia original antes de repararlo.'],
      write: ['Enregistrement impossible. Les modifications restent ouvertes ; exportez votre brouillon.', 'تعذر الحفظ. بقيت تعديلاتك مفتوحة؛ صدر نسخة من مسودة العمل.', 'Save failed. Your changes remain open; export the working draft.', 'No se pudo guardar. Los cambios siguen abiertos; exporte el borrador.'],
      conflict: ['Une autre fenêtre a changé les données. Exportez votre brouillon puis rechargez.', 'تغيرت البيانات في نافذة أخرى. صدر مسودتك ثم أعد تحميل الصفحة.', 'Another tab changed the data. Export your draft, then reload.', 'Otra pestaña cambió los datos. Exporte su borrador y recargue.'],
      invalid: ['Corrigez les valeurs non valides avant l’enregistrement. Les champs inconnus peuvent rester vides.', 'صحح القيم غير الصالحة قبل الحفظ. يمكن إبقاء المعلومات المجهولة فارغة.', 'Correct invalid values before saving. Unknown fields may stay blank.', 'Corrija los valores no válidos. Los datos desconocidos pueden quedar vacíos.']
    };
    return messages[storageMessage] ? L(messages[storageMessage]) : dirty ? q('Modifications non enregistrées', 'تعديلات غير محفوظة', 'Unsaved changes', 'Cambios sin guardar') : q('Version enregistrée sur cet appareil', 'النسخة محفوظة على هذا الجهاز', 'Saved version on this device', 'Versión guardada en este dispositivo');
  }
  function sourceBox(s) {
    const referenceNote = !s.isExample && s.sourceId ? `<p class="small">${q('Référence de départ uniquement ; vos hypothèses modifiées ne sont pas des conditions publiées par cette entreprise.', 'هذا المرجع نقطة بداية للمقارنة. الفرضيات التي تعدلها لا تمثل الشروط المنشورة عن الشركة المذكورة.', 'Starting reference only; your edited assumptions are not published terms of the named company.', 'Solo referencia inicial; sus hipótesis modificadas no son condiciones publicadas de esa empresa.')}</p>` : '';
    const supplementary = s.sourceUrl && s.sourceUrl !== SOURCES[s.sourceId] ? `<p class="small">${a(s.sourceUrl, q('Pièce ajoutée à votre comparaison', 'المستند المضاف إلى مقارنتك', 'Evidence added to your comparison', 'Documento añadido a su comparación'))}</p>` : '';
    if (s.sourceId === 'janou') return `<div class="inv-evidence"><span class="pill amber">${q('Référence historique · 2022', 'مرجع تاريخي · 2022', 'Historical reference · 2022', 'Referencia histórica · 2022')}</span><h3>JANOU TRANSPORT · Agadir</h3><p>${q('10 semi-remorques et 10 groupes Carrier ; investissement total publié : 533 000 € ; financement Sogelease.', '10 مقطورات و10 وحدات Carrier؛ الاستثمار الإجمالي المنشور 533,000 يورو؛ التمويل Sogelease.', '10 semi-trailers and 10 Carrier units; published total investment €533,000; financed by Sogelease.', '10 semirremolques y 10 equipos Carrier; inversión total publicada: 533.000 €; financiación Sogelease.')}</p><p class="small">${q('Montant du lot, sans prix de tracteur ni conditions financières publiées. Le mode affiché sert à comparer.', 'المبلغ يخص المجموعة كاملة. لا يذكر المصدر ثمن جرار أو شروط أداء الأقساط. نموذج التمويل المعروض اختيار للمقارنة.', 'Package total; tractor prices and finance terms are not published. The displayed mode is a comparison choice.', 'Total del lote; no se publican precios de tractor ni condiciones financieras. El modo es una opción comparativa.')}</p>${a(SOURCES.janou, q('Source GVC / BERD', 'مصدر GVC / البنك الأوروبي', 'GVC / EBRD source', 'Fuente GVC / BERD'))}${referenceNote}${supplementary}</div>`;
    if (s.sourceId === 'review') return `<div class="inv-evidence"><span class="pill amber">${q('Exemple de structure · pas de contrat', 'مثال لتوضيح الهيكلة · ليس عقدا', 'Structural example · not a contract', 'Ejemplo estructural · no es un contrato')}</span><h3>${q('Maroc ↔ France · Perpignan', 'المغرب ↔ فرنسا · بيربينيان', 'Morocco ↔ France · Perpignan', 'Marruecos ↔ Francia · Perpiñán')}</h3><p>${q('Le besoin de capacité vient de l’utilisateur. Le dossier confirme l’usage du portail Azura / DISMA à Perpignan, pas des revenus ni un financement.', 'الحاجة إلى زيادة القدرة التشغيلية مبنية على إفادة المستخدم. يوثق الملف استعمال بوابة Azura / DISMA في بيربينيان، ولا يثبت مبالغ إيرادات أو شروط تمويل.', 'Capacity demand comes from the user. The project confirms use of the Azura / DISMA portal in Perpignan, not revenue or financing terms.', 'La demanda de capacidad procede del usuario. El proyecto confirma el portal Azura / DISMA en Perpiñán, no ingresos ni financiación.')}</p>${a(SOURCES.review, q('Confirmation de l’équipe · 01/12/2026', 'تأكيد الفريق · 1 ديسمبر 2026', 'Team confirmation · 1 December 2026', 'Confirmación del equipo · 1 diciembre 2026'))}${referenceNote}${supplementary}</div>`;
    return s.sourceUrl ? `<div class="inv-evidence">${a(s.sourceUrl, q('Pièce / source de cette comparaison', 'مستند / مصدر هذه المقارنة', 'Evidence / source for this comparison', 'Documento / fuente de esta comparación'))}</div>` : '';
  }

  function numericField(key, s) {
    const v = s.input[key], requiredHere = required(s).includes(key), errors = calculate(s).errors;
    const step = integerFields.includes(key) ? '1' : 'any';
    const max = percentFields.includes(key) ? '100' : key === 'horizon' ? '120' : ['leaseMonths', 'loanMonths'].includes(key) ? '600' : '';
    const min = ['companyCash', 'ownerCash'].includes(key) ? '' : ['horizon', 'loanMonths', 'leaseMonths'].includes(key) ? '1' : '0';
    return `<div class="inv-field"><label for="inv-${key}">${L(NUMBERS[key])}${requiredHere ? '<span class="inv-required" aria-hidden="true"> ·</span>' : ''}</label><input id="inv-${key}" name="${key}" data-inv-number="${key}" type="number" step="${step}" ${min !== '' ? `min="${min}"` : ''} ${max ? `max="${max}"` : ''} value="${v ?? ''}" placeholder="${q('Inconnu', 'غير معلوم', 'Unknown', 'Desconocido')}" ${s.isExample ? 'disabled' : ''} ${errors.includes(key) ? 'aria-invalid="true"' : ''}></div>`;
  }
  function textField(key, label, s, type = 'text') {
    return `<div class="inv-field"><label for="inv-${key}">${label}</label><input id="inv-${key}" data-inv-text="${key}" type="${type}" value="${escape(s[key])}" ${s.isExample ? 'disabled' : ''} maxlength="2500"></div>`;
  }
  function selectField(key, label, values, s) {
    return `<div class="inv-field"><label for="inv-${key}">${label}</label><select id="inv-${key}" data-inv-select="${key}" ${s.isExample ? 'disabled' : ''}>${values.map(([value, text]) => `<option value="${value}" ${s[key] === value ? 'selected' : ''}>${text}</option>`).join('')}</select></div>`;
  }
  function checkField(key, label, s) {
    return `<label class="inv-check"><input type="checkbox" data-inv-check="${key}" ${s[key] ? 'checked' : ''} ${s.isExample ? 'disabled' : ''}>${label}</label>`;
  }
  function fields(keys, s) { return keys.map(key => numericField(key, s)).join(''); }
  function editor(s) {
    const ownerMode = ['fixedRent', 'management', 'sharing'].includes(s.mode);
    const base = `<div class="inv-formgrid">${textField('title', q('Nom de la comparaison', 'اسم المقارنة', 'Comparison name', 'Nombre de comparación'), s)}${selectField('mode', q('Mode de financement / exploitation', 'نموذج التمويل / التشغيل', 'Funding / operating model', 'Modelo de financiación / operación'), MODES.map(m => [m, modeLabel(m)]), s)}${selectField('dataKind', q('Nature des données', 'نوع البيانات', 'Data status', 'Tipo de datos'), s.isExample ? [['example', kindLabel(s)]] : [['planning', q('Hypothèse de travail', 'فرضية عمل', 'Planning assumptions', 'Hipótesis de trabajo')], ['actual', q('Données réelles déclarées', 'بيانات فعلية مدخلة', 'User-entered actual data', 'Datos reales introducidos')]], s)}${selectField('currency', q('Devise unique de la comparaison', 'عملة موحدة للمقارنة', 'Single scenario currency', 'Moneda única del escenario'), [['EUR', 'EUR'], ['MAD', 'MAD']], s)}${textField('vehicle', q('Véhicule / lot / immatriculation', 'المركبة / مجموعة التجهيزات / رقم التسجيل', 'Vehicle / package / registration', 'Vehículo / lote / matrícula'), s)}${textField('owner', q('Propriétaire / investisseur', 'المالك / المستثمر', 'Owner / investor', 'Propietario / inversor'), s)}${textField('lender', q('Financeur / bailleur', 'الممول / المؤجر', 'Lender / lessor', 'Financiador / arrendador'), s)}${textField('corridor', q('Corridor', 'محور النقل', 'Corridor', 'Corredor'), s)}${textField('startMonth', q('Premier mois simulé', 'أول شهر للمحاكاة', 'First simulated month', 'Primer mes simulado'), s, 'month')}${fields(['horizon', 'units', 'assetPrice'], s)}</div>`;
    let finance = '';
    if (s.mode === 'bank' || ownerMode) finance += `<p class="inv-help">${s.mode === 'bank' ? q('La société emprunte et rembourse. Un principal de 0 signifie un achat sans dette.', 'الشركة هي المقترض والمسؤول عن أداء الأقساط. إدخال 0 في مبلغ القرض يعني شراء دون اقتراض.', 'The company borrows and repays. An explicit principal of 0 means an unfinanced purchase.', 'La empresa pide y devuelve el préstamo. Un principal 0 significa compra sin deuda.') : q('Le propriétaire emprunte. Sa dette est déduite de son flux, jamais une seconde fois du cash de la société.', 'المالك هو المقترض. تخصم أقساطه من رصيده النقدي، ولا تخصم مرة ثانية من خزينة الشركة.', 'The owner borrows. Debt service is deducted from owner cash, never again from company cash.', 'El propietario se endeuda. Las cuotas se restan de su caja, no de nuevo de la empresa.')}</p><div class="inv-formgrid">${fields(['principal', 'annualRate', 'loanMonths'], s)}</div>`;
    if (s.mode === 'creditLease') finance += `<div class="inv-formgrid">${fields(['leaseInitial', 'leaseMonthly', 'leaseMonths'], s)}</div>${checkField('buyOption', q('Exercer l’option d’achat à la fin du bail', 'تنفيذ خيار الشراء بنهاية الإيجار', 'Exercise purchase option at lease end', 'Ejercer opción de compra al final'), s)}${s.buyOption ? `<div class="inv-formgrid">${fields(['buyout'], s)}</div>` : ''}<p class="inv-help">${q('Le premier versement est distinct des loyers. Sans option d’achat, la simulation s’arrête au plus tard à la fin du bail.', 'الدفعة الأولى مستقلة عن الأقساط. عند عدم اختيار التملك، تقتصر مدة المحاكاة على مدة الإيجار كحد أقصى.', 'The initial payment is separate from rentals. Without a purchase option, the horizon cannot extend beyond the lease.', 'El pago inicial está separado de las cuotas. Sin opción de compra, el horizonte no supera el arrendamiento.')}</p>`;
    if (s.mode === 'fixedRent') finance += `<div class="inv-formgrid">${fields(['rent'], s)}</div>`;
    if (s.mode === 'management') finance += `<div class="inv-formgrid">${fields(['feeFixed', 'feePercent'], s)}</div>`;
    if (s.mode === 'sharing') finance += `<div class="inv-formgrid">${selectField('shareBasis', q('Assiette du partage', 'أساس احتساب الحصص', 'Share basis', 'Base del reparto'), [['cash', q('Cash après coûts et dette du propriétaire', 'النقد المتاح بعد المصاريف وأقساط المالك', 'Cash after owner costs and debt', 'Caja tras costes y deuda del propietario')], ['collections', q('Encaissements clients', 'المبالغ المحصلة من الزبناء', 'Customer collections', 'Cobros de clientes')]], s)}${fields(['operatorShare', 'reserve'], s)}</div>`;
    if (s.mode === 'equity') finance += `<div class="inv-formgrid">${selectField('equityEntry', q('Entrée des fonds', 'وجهة الأموال المستثمرة', 'Where the investment goes', 'Destino de la inversión'), [['increase', q('Augmentation du capital : fonds à la société', 'زيادة رأس المال: الأموال للشركة', 'Capital increase: cash to the company', 'Ampliación: dinero a la empresa')], ['secondary', q('Rachat de titres : fonds au vendeur', 'شراء حصص قائمة: الأموال للبائع', 'Existing shares: cash to the seller', 'Compra de participaciones: dinero al vendedor')]], s)}${fields(['equityCash', 'equityStake', 'distribution', 'reserve'], s)}</div><p class="inv-help">${q('Le dividende est une hypothèse de cash, soumise au bénéfice distribuable et à l’approbation légale. Acheter les titres existants ne finance pas la société.', 'التوزيع فرضية للتدفق النقدي، ويشترط توفر أرباح قابلة للتوزيع واعتماد وفق المقتضيات القانونية. شراء الحصص القائمة لا يدخل أموالا إلى الشركة.', 'Dividends are cash assumptions, subject to distributable profit and legal approval. Buying existing shares does not fund the company.', 'Los dividendos son hipótesis de caja sujetas a beneficio distribuible y aprobación legal. Comprar participaciones existentes no financia la empresa.')}</p>`;
    const own = ownerMode || s.mode === 'equity' ? `<details class="inv-section" open><summary>${q('3 · Trésorerie de l’investisseur', '3 · الرصيد النقدي للمستثمر', '3 · Investor cash', '3 · Caja del inversor')}</summary><p class="inv-help">${q('Coûts propres au propriétaire seulement : ne répétez pas ceux déjà inclus dans l’exploitation.', 'أدخل المصاريف التي تخص المالك وحده. لا تكرر المصاريف المحتسبة ضمن التشغيل.', 'Owner-only costs: do not repeat expenses already included in operations.', 'Solo costes del propietario: no repita gastos ya incluidos en operaciones.')}</p><div class="inv-formgrid">${fields(s.mode === 'equity' ? ['ownerCash', 'ownerSetup', 'ownerTax'] : ['ownerCash', 'ownerSetup', 'ownerCosts', 'ownerTax'], s)}</div></details>` : '';
    return `<form id="inv-form" novalidate><details class="inv-section" open><summary>${q('1 · Actif et scénario', '1 · الأصل والسيناريو', '1 · Asset and scenario', '1 · Activo y escenario')}</summary>${base}<p class="inv-help">${q('Tous les montants portent sur le lot entier dans une seule devise. Le nombre d’unités ne multiplie pas les montants.', 'أدخل مبالغ المجموعة كاملة بعملة واحدة. لا يضرب النموذج هذه المبالغ في عدد الوحدات.', 'All amounts cover the entire package in one currency. Unit count does not multiply the amounts.', 'Todos los importes son del lote completo en una moneda. El número de unidades no multiplica importes.')}</p></details><details class="inv-section" open><summary>${q('2 · Financement et rémunération', '2 · التمويل والعائد', '2 · Funding and remuneration', '2 · Financiación y remuneración')}</summary>${finance}</details>${own}<details class="inv-section" open><summary>${q('4 · Cycle complet et encaissement', '4 · الدورة الكاملة والتحصيل', '4 · Full cycle and collections', '4 · Ciclo completo y cobro')}</summary><p class="inv-help">${q('Carburant, ferry, conducteur et détour sont dans les coûts variables. Un retour sans recette se saisit 0. Un champ vide reste inconnu.', 'تشمل المصاريف المتغيرة الوقود والعبارة والسائق وتغيير المسار. أدخل 0 لرحلة عودة دون إيراد؛ ويظل الحقل الفارغ معلومة غير متوفرة.', 'Variable costs include fuel, ferry, driver and detours. Enter 0 for a return with no revenue. Blank means unknown.', 'Costes variables: combustible, ferry, conductor y desvíos. Un retorno sin ingreso se introduce 0. Vacío significa desconocido.')}</p><div class="inv-formgrid">${fields(['cycles', 'outbound', 'backhaul', 'cycleCost', 'operating', 'collectionDays'], s)}</div></details><details class="inv-section" open><summary>${q('5 · Trésorerie de la société', '5 · خزينة الشركة', '5 · Company cash', '5 · Caja de la empresa')}</summary><div class="inv-formgrid">${fields(['companyCash', 'companySetup', 'companyAdmin', 'companyTax'], s)}</div><p class="inv-help">${q('Saisissez les montants payés, avec un traitement cohérent de TVA. Aucun amortissement comptable n’est déduit du cash.', 'أدخل المبالغ المؤداة مع اعتماد معالجة موحدة للضريبة على القيمة المضافة. لا يخصم الاستهلاك المحاسبي من الرصيد النقدي.', 'Enter cash amounts with consistent VAT treatment. Accounting depreciation is not deducted from cash.', 'Introduzca importes de caja con tratamiento coherente del IVA. La depreciación contable no se resta del efectivo.')}</p></details><details class="inv-section"><summary>${q('6 · Sortie, pièces et décision', '6 · الخروج والمستندات والقرار', '6 · Exit, evidence and decision', '6 · Salida, documentos y decisión')}</summary>${checkField('includeSale', q('Inclure une vente de l’actif au dernier mois', 'إدراج بيع الأصل في آخر شهر', 'Include an asset sale in the last month', 'Incluir venta del activo en el último mes'), s)}${s.includeSale ? `<div class="inv-formgrid">${fields(['resale', 'saleCosts'], s)}</div>` : ''}<div class="inv-formgrid">${textField('date', q('Date de la pièce / des données', 'تاريخ المستند / البيانات', 'Evidence / data date', 'Fecha del documento / datos'), s, 'date')}${textField('sourceUrl', q('Lien vers la pièce', 'رابط المستند', 'Evidence link', 'Enlace al documento'), s, 'url')}${textField('decisionRef', q('Référence de décision', 'مرجع القرار', 'Decision reference', 'Referencia de decisión'), s)}</div><label for="inv-notes">${q('Hypothèses et pièces manquantes', 'الفرضيات والمستندات الناقصة', 'Assumptions and missing evidence', 'Hipótesis y documentación pendiente')}</label><textarea id="inv-notes" data-inv-text="notes" maxlength="10000" ${s.isExample ? 'disabled' : ''}>${escape(s.notes)}</textarea></details><div class="inv-savebar"><span id="inv-save-status" role="status">${s.isExample ? q('Dupliquez cet exemple pour travailler sur vos hypothèses.', 'أنشئ نسخة عمل لتعديل الفرضيات مع الحفاظ على المصدر.', 'Create a working copy to edit assumptions while keeping the source.', 'Cree una copia de trabajo para editar las hipótesis y conservar la fuente.') : storageText()}</span>${s.isExample ? action('duplicate', q('Créer une copie de travail', 'إنشاء نسخة عمل', 'Create working copy', 'Crear copia de trabajo'), '') : `<button type="submit">${q('Enregistrer le scénario', 'حفظ السيناريو', 'Save scenario', 'Guardar escenario')}</button>`}</div></form>`;
  }

  function errorLabel(key) {
    if (NUMBERS[key]) return L(NUMBERS[key]);
    const labels = {
      invalid: ['Scénario invalide', 'سيناريو غير صالح', 'Invalid scenario', 'Escenario no válido'],
      principalExceedsAsset: ['Le prêt dépasse le prix de l’actif.', 'التمويل يتجاوز ثمن الأصل.', 'Loan principal exceeds the asset price.', 'El préstamo supera el precio del activo.'],
      leaseHorizon: ['Réduisez l’horizon ou précisez l’option d’achat.', 'قلص مدة المقارنة أو اختر التملك في نهاية الإيجار.', 'Shorten the horizon or enable the purchase option.', 'Reduzca el horizonte o indique opción de compra.'],
      saleBeforeOwnership: ['Une vente suppose l’acquisition préalable de l’actif.', 'البيع يتطلب تملك الأصل أولا.', 'A sale requires prior ownership of the asset.', 'La venta exige ser propietario previamente.'],
      loan: ['Vérifiez le prêt et sa durée.', 'راجع مبلغ القرض ومعدل الفائدة ومدته.', 'Check loan principal, rate and term.', 'Revise el préstamo, tipo y plazo.'],
      overflow: ['Valeurs trop élevées pour un calcul fiable.', 'القيم المدخلة تتجاوز نطاق الحساب الموثوق.', 'Values exceed a reliable calculation range.', 'Los valores superan el rango de cálculo fiable.']
    }; return labels[key] ? L(labels[key]) : key;
  }
  function monthLabel(s, month) {
    if (!s.startMonth) return q('M', 'شهر ', 'M', 'M') + month;
    const [y, m] = s.startMonth.split('-').map(Number), date = new Date(Date.UTC(y, m - 1 + month - 1, 1));
    return date.toISOString().slice(0, 7);
  }
  function chart(s, result) {
    const series = [{ label: q('Société', 'الشركة', 'Company', 'Empresa'), color: '#173d90', values: [result.company.start, ...result.months.map(r => r.companyAvailable)] }];
    if (result.owner) series.push({ label: q('Investisseur', 'المستثمر', 'Investor', 'Inversor'), color: '#b55b16', values: [result.owner.start, ...result.months.map(r => r.ownerAvailable)] });
    const vals = series.flatMap(v => v.values), min = Math.min(0, ...vals), max = Math.max(0, ...vals), range = max - min || 1;
    const X = i => 65 + i / Math.max(1, result.months.length) * 625, Y = v => 205 - (v - min) / range * 165;
    const lines = series.map(line => `<polyline points="${line.values.map((v, i) => `${X(i)},${Y(v)}`).join(' ')}" fill="none" stroke="${line.color}" stroke-width="3" vector-effect="non-scaling-stroke"/>${line.values.map((v, i) => `<circle cx="${X(i)}" cy="${Y(v)}" r="3" fill="${line.color}"><title>${escape(line.label)} · ${i ? monthLabel(s, i) : q('Départ', 'البداية', 'Start', 'Inicio')} : ${format(v)} ${s.currency}</title></circle>`).join('')}`).join('');
    return `<div class="inv-chart"><div class="inv-legend">${series.map(line => `<span><i style="background:${line.color}"></i>${line.label}</span>`).join('')}<span>${q('Cash disponible après réserve', 'النقد المتاح بعد الاحتياطي', 'Cash available after reserve', 'Caja disponible tras reserva')}</span></div><svg viewBox="0 0 730 250" role="img" aria-label="${q('Évolution de la trésorerie disponible', 'تطور النقد المتاح', 'Available cash over time', 'Evolución de caja disponible')}" preserveAspectRatio="xMidYMid meet"><title>${q('Trésorerie, y compris les déficits', 'الرصيد النقدي، بما في ذلك العجز', 'Cash balances including deficits', 'Saldos de caja incluidos déficits')}</title><line x1="65" y1="${Y(0)}" x2="690" y2="${Y(0)}" stroke="#95a4b7" stroke-dasharray="5 4"/><text x="58" y="${Y(max) + 4}" text-anchor="end">${format(max)}</text><text x="58" y="${Y(min) + 4}" text-anchor="end">${format(min)}</text>${lines}<text x="65" y="235">${q('Départ', 'البداية', 'Start', 'Inicio')}</text><text x="690" y="235" text-anchor="end">${escape(monthLabel(s, result.months.length))}</text></svg></div>`;
  }
  function metric(label, value, note, cls = '') { return `<div class="inv-metric ${cls}"><div class="small">${label}</div><strong>${value}</strong><p class="small">${note}</p></div>`; }
  function results(s) {
    const r = calculate(s);
    if (!r.complete) return `<section class="card inv-results"><div class="row wrap"><h2>${q('Résultat de la comparaison', 'نتيجة المقارنة', 'Comparison result', 'Resultado de comparación')}</h2><span class="pill amber">${q('Données à compléter', 'بيانات غير مكتملة', 'Incomplete inputs', 'Datos incompletos')}</span></div><p class="inv-help">${s.isExample ? q('Les données publiées ne suffisent pas à calculer un rendement. L’exemple garde les champs non documentés vides.', 'البيانات المنشورة لا تكفي لحساب العائد. تبقى الحقول التي لا يدعمها المصدر فارغة.', 'Published evidence is insufficient to calculate a return. Undocumented fields remain blank.', 'Los datos publicados no permiten calcular una rentabilidad. Los campos no documentados quedan vacíos.') : q('Aucun résultat financier n’est inventé. Saisissez 0 lorsqu’une recette ou un coût est réellement nul.', 'لا يحسب النموذج نتائج من بيانات ناقصة. أدخل 0 عندما تكون قيمة الإيراد أو المصروف صفر فعلا.', 'Financial results are not fabricated. Enter 0 when a revenue or cost is genuinely zero.', 'No se inventan resultados. Introduzca 0 cuando un ingreso o coste sea realmente cero.')}</p>${r.errors.length ? `<div class="inv-alert" role="alert"><strong>${q('À corriger', 'يحتاج إلى تصحيح', 'Correct these values', 'Corregir')}</strong><ul>${r.errors.map(k => `<li>${errorLabel(k)}</li>`).join('')}</ul></div>` : ''}${r.missing.length ? `<details ${s.isExample ? '' : 'open'}><summary>${q('Champs nécessaires', 'الحقول اللازمة للحساب', 'Required calculation inputs', 'Campos necesarios')} · ${r.missing.length}</summary><div class="inv-missing">${r.missing.map(k => `<a href="#inv-${k}" data-inv-focus="${k}">${L(NUMBERS[k])}</a>`).join('')}</div></details>` : ''}</section>`;
    const currency = s.currency;
    const head = `<div class="row wrap"><h2>${q('Trésorerie du scénario', 'التدفق النقدي للسيناريو', 'Scenario cash flow', 'Flujo de caja del escenario')}</h2><span class="pill ${s.dataKind === 'actual' ? 'green' : 'amber'}">${kindLabel(s)}</span></div><p class="inv-help">${q('Calcul avant validation du contrat et des hypothèses. Un cash positif n’est pas un bénéfice comptable ni une approbation.', 'تعتمد النتائج على العقد والفرضيات المعتمدة. الرصيد النقدي الموجب لا يمثل بالضرورة ربحا محاسبيا، ولا يعني اعتماد الاستثمار.', 'Subject to contract and assumption review. Positive cash is not accounting profit or investment approval.', 'Sujeto a revisión de contrato e hipótesis. Caja positiva no equivale a beneficio ni aprobación.')}</p>`;
    const metrics = `<div class="inv-metrics">${metric(q('Besoin complémentaire · société', 'عجز خزينة الشركة المطلوب تغطيته', 'Additional funding gap · company', 'Déficit adicional · empresa'), money(r.company.fundingGap, currency), q('Après trésorerie initiale et financement', 'بعد احتساب رصيد البداية والتمويل', 'After opening cash and funding', 'Tras caja inicial y financiación'), r.company.fundingGap > 0 ? 'inv-negative' : '')}${metric(q('Cash final disponible · société', 'النقد المتاح للشركة في نهاية الفترة', 'Ending available cash · company', 'Caja final disponible · empresa'), money(r.company.available, currency), q('Après réserves retenues', 'بعد استبعاد النقد المحتجز للاحتياطيات', 'After retained reserves', 'Después de reservas'), r.company.available < 0 ? 'inv-negative' : '')}${metric(q('Cash d’exploitation · société', 'صافي التدفقات النقدية للشركة', 'Operating net cash · company', 'Caja operativa neta · empresa'), money(r.company.operatingNet, currency), q('Cumul de la période, hors vente finale', 'إجمالي الفترة، قبل احتساب بيع الأصل في نهايتها', 'Period total, excluding terminal sale', 'Total del periodo sin venta final'), r.company.operatingNet < 0 ? 'inv-negative' : '')}${metric(q('Clients non encaissés à la fin', 'مبالغ الزبناء غير المحصلة في نهاية الفترة', 'Uncollected customer invoices at end', 'Facturas pendientes al final'), money(r.outstandingReceivables, currency), q('Hors valeur de revente', 'دون قيمة إعادة البيع', 'Excludes resale value', 'Sin valor de reventa'))}</div>`;
    const owner = r.owner ? `<div class="inv-owner"><h3>${q('Vue séparée de l’investisseur', 'كشف منفصل للمستثمر', 'Separate investor ledger', 'Libro separado del inversor')}</h3><div class="inv-metrics">${metric(q('Décaissement initial net', 'صافي المبلغ المدفوع في البداية', 'Net initial cash outlay', 'Desembolso inicial neto'), money(r.owner.initial, currency), q('Apport personnel et frais', 'مساهمة المستثمر والمصاريف', 'Own contribution and costs', 'Aportación propia y gastos'))}${metric(q('Besoin complémentaire', 'العجز المطلوب تغطيته', 'Additional funding gap', 'Déficit adicional'), money(r.owner.fundingGap, currency), q('Après sa trésorerie initiale', 'بعد احتساب رصيده النقدي في البداية', 'After investor opening cash', 'Tras caja inicial del inversor'), r.owner.fundingGap > 0 ? 'inv-negative' : '')}${metric(q('Cash final disponible', 'النقد المتاح في نهاية الفترة', 'Ending available cash', 'Caja final disponible'), money(r.owner.available, currency), q('Dette et réserves séparées', 'الدين والاحتياطي مفصولان', 'Debt and reserves tracked separately', 'Deuda y reservas separadas'), r.owner.available < 0 ? 'inv-negative' : '')}${metric(q('Réserve retenue', 'الاحتياطي المحتجز', 'Retained reserve', 'Reserva retenida'), money(r.owner.reserve, currency), q('Reste du cash ; pas une charge', 'يبقى ضمن الرصيد النقدي ولا يحتسب كمصروف', 'Still cash; not an expense', 'Sigue siendo caja; no un gasto'))}</div></div>` : '';
    const debt = r.loan ? `<div class="inv-debt"><strong>${q('Dette de', 'دين', 'Debt belongs to', 'Deuda de')} ${r.debtBorrower === 'company' ? q('la société', 'الشركة', 'the company', 'la empresa') : q('l’investisseur', 'المستثمر', 'the investor', 'el inversor')}</strong><span>${q('Échéance mensuelle', 'القسط الشهري', 'Monthly payment', 'Cuota mensual')}: ${money(r.loan.payment, currency)}</span><span>${q('Solde final du prêt', 'رصيد الدين في نهاية الفترة', 'Ending loan balance', 'Saldo final del préstamo')}: ${money(r.remainingDebt, currency)}</span><span>${q('Couverture de la dette', 'تغطية خدمة الدين', 'Debt-service coverage', 'Cobertura de deuda')}: <bdi>${r.debtCoverage === null ? '—' : format(r.debtCoverage) + '×'}</bdi></span></div>` : '';
    const table = `<details class="inv-section"><summary>${q('Table mensuelle · cash et amortissement', 'جدول شهري · النقد وأداء أقساط الدين', 'Monthly cash and loan schedule', 'Tabla mensual de caja y amortización')}</summary><div class="tablewrap"><table><thead><tr>${[q('Mois', 'الشهر', 'Month', 'Mes'), q('Facturé', 'المبالغ المفوترة', 'Invoiced', 'Facturado'), q('Encaissé', 'المبالغ المحصلة', 'Collected', 'Cobrado'), q('Cash société', 'صافي التدفق النقدي للشركة', 'Company net cash', 'Caja neta empresa'), ...(r.owner ? [q('Cash investisseur', 'صافي التدفق النقدي للمستثمر', 'Investor net cash', 'Caja neta inversor')] : []), q('Capital remboursé', 'المبلغ المؤدى من أصل الدين', 'Loan principal repaid', 'Principal devuelto'), q('Intérêts', 'الفوائد', 'Interest', 'Intereses'), q('Dette restante', 'رصيد الدين', 'Remaining debt', 'Deuda restante')].map(label => `<th>${label}</th>`).join('')}</tr></thead><tbody>${r.months.map(row => `<tr><td><bdi>${escape(monthLabel(s, row.month))}</bdi></td><td>${money(row.invoiced, currency)}</td><td>${money(row.receipts, currency)}</td><td class="${row.companyNet < 0 ? 'inv-loss' : ''}">${money(row.companyNet, currency)}</td>${r.owner ? `<td class="${row.ownerNet < 0 ? 'inv-loss' : ''}">${money(row.ownerNet, currency)}</td>` : ''}<td>${money(row.principal, currency)}</td><td>${money(row.interest, currency)}</td><td>${money(row.debtBalance, currency)}</td></tr>`).join('')}</tbody></table></div><div class="controlsline">${action('csv', q('Exporter ce calcul · CSV', 'تصدير الحساب · CSV', 'Export calculation · CSV', 'Exportar cálculo · CSV'))}</div></details>`;
    return `<section class="card inv-results">${head}${metrics}${owner}${chart(s, r)}${debt}<p class="inv-help">${q('Facturation régulière sur des mois de 30 jours ; encaissement décalé par le délai saisi. Les coûts sont payés le mois d’exploitation. Aucun solde client initial, change, saisonnalité ou impôt automatique. Les réserves restent du cash.', 'يفترض الحساب فوترة منتظمة وأشهرا حسابية من 30 يوما، والتحصيل وفق أجل الأداء المدخل. تؤدى المصاريف في شهر التشغيل. لا يضيف النموذج تلقائيا أرصدة افتتاحية للزبناء أو تحويل العملات أو أثر الموسمية أو الضرائب. تبقى الاحتياطيات ضمن النقد.', 'Uniform invoicing in 30-day analytical months; receipts follow the entered collection delay. Costs are paid during the operating month. No opening receivables, FX, seasonality or automatic taxes are assumed. Reserves remain cash.', 'Facturación uniforme en meses analíticos de 30 días; cobros según el plazo introducido. Costes pagados en el mes de operación. Sin saldos iniciales de clientes, divisas, estacionalidad ni impuestos automáticos. Las reservas siguen siendo caja.')}</p>${table}</section>`;
  }

  function comparison() {
    const list = state.scenarios.filter(s => !s.isExample);
    if (!list.length) return '';
    return `<section class="card inv-comparison"><h2>${q('Comparaison des versions enregistrées', 'مقارنة النسخ المحفوظة', 'Compare saved scenarios', 'Comparar escenarios guardados')}</h2><p class="inv-help">${q('Comparez des périmètres, durées et devises identiques. Les devises ne sont jamais additionnées.', 'قارن سيناريوهات تشمل النطاق والمدة والعملة نفسها. لا تجمع مبالغ بعملات مختلفة.', 'Compare the same scope, duration and currency. Different currencies are never added.', 'Compare el mismo alcance, plazo y moneda. Nunca se suman monedas diferentes.')}</p><div class="tablewrap"><table><thead><tr>${[q('Scénario', 'السيناريو', 'Scenario', 'Escenario'), q('Modèle', 'النموذج', 'Model', 'Modelo'), q('Période', 'الفترة', 'Period', 'Periodo'), q('Besoin société', 'عجز الشركة', 'Company gap', 'Déficit empresa'), q('Besoin investisseur', 'عجز المستثمر', 'Investor gap', 'Déficit inversor'), q('Cash exploitation société', 'صافي تدفقات الشركة', 'Company operating cash', 'Caja operativa empresa')].map(h => `<th>${h}</th>`).join('')}</tr></thead><tbody>${list.map(s => { const r = calculate(s); return `<tr><td>${escape(sampleTitle(s))}<div class="small">${kindLabel(s)}</div></td><td>${modeLabel(s.mode)}</td><td>${s.input.horizon ?? '—'} ${q('mois', 'شهر', 'months', 'meses')}<br><bdi>${s.currency}</bdi></td><td>${r.complete ? money(r.company.fundingGap, s.currency) : q('À compléter', 'غير مكتمل', 'Incomplete', 'Incompleto')}</td><td>${r.complete && r.owner ? money(r.owner.fundingGap, s.currency) : '—'}</td><td>${r.complete ? money(r.company.operatingNet, s.currency) : '—'}</td></tr>`; }).join('')}</tbody></table></div></section>`;
  }
  function guidance() {
    return `<section class="card inv-guidance"><h2>${q('Ce qui fait changer la décision', 'ما يغير القرار', 'What changes the decision', 'Qué cambia la decisión')}</h2><div class="inv-guidegrid"><div><h3>${q('Le retour et le départ suivant', 'العودة والذهاب التالي', 'Backhaul and the next export', 'Retorno y siguiente exportación')}</h3><p>${q('Attendre un retour peut bloquer un départ rentable. Comparez recette supplémentaire, détour, attente et contribution du départ perdu ; ajustez le nombre de cycles.', 'قد يؤدي انتظار حمولة عودة إلى تفويت رحلة تصدير مربحة. قارن الإيراد الإضافي بمصاريف تغيير المسار والانتظار وهامش مساهمة الرحلة التي قد تفوت، ثم عدل عدد الدورات.', 'Waiting for backhaul may displace a profitable export. Compare added revenue with detour, waiting and lost next-trip contribution; adjust cycle count.', 'Esperar un retorno puede impedir una exportación rentable. Compare ingreso adicional, desvío, espera y margen del siguiente viaje perdido; ajuste los ciclos.')}</p></div><div><h3>${q('Un propriétaire n’est pas un associé', 'ملكية الشاحنة وحقوق الشريك', 'Vehicle ownership is not equity', 'Ser dueño del vehículo no otorga capital')}</h3><p>${q('Définissez le loyer ou la gestion, les réparations, assurances, affectations, encaissements et sortie. Le titre du contrat ne remplace pas le statut réglementaire du transporteur.', 'ملكية الشاحنة لا تمنح صاحبها حصة في الشركة تلقائيا. حدد شروط الإيجار أو الإدارة، ومسؤوليات الصيانة والتأمين وتوزيع الرحلات والتحصيل والخروج من العقد. تسمية العقد لا تغني عن التحقق من الصفة القانونية للناقل.', 'Define rent or management terms, repairs, insurance, trip allocation, collections and exit. The contract label does not establish licensed carrier status.', 'Defina alquiler o gestión, mantenimiento, seguro, asignación de viajes, cobros y salida. El nombre del contrato no acredita la condición de transportista.')}</p>${a(SOURCES.transport, q('Dahir 1.63.260 · transport', 'الظهير 1.63.260 · النقل', 'Dahir 1.63.260 · transport', 'Dahir 1.63.260 · transporte'))}</div><div><h3>${q('SAS au Maroc', 'شركة الأسهم المبسطة في المغرب', 'Moroccan SAS', 'SAS marroquí')}</h3><p>${q('La SAS organise la gouvernance ; elle n’apporte pas elle-même de fonds. La loi 5.96 interdit l’appel public à l’épargne. Les pouvoirs doivent découler des actes valables.', 'تنظم SAS الملكية والحوكمة ولا توفر التمويل بذاتها. يمنع القانون 5.96 دعوتها الجمهور إلى الاكتتاب. تستند الصلاحيات إلى الوثائق النافذة.', 'A SAS structures ownership and governance; it is not funding by itself. Law 5.96 prohibits public subscription. Authority must come from valid corporate instruments.', 'La SAS organiza propiedad y gobierno; no aporta fondos por sí misma. La ley 5.96 prohíbe la suscripción pública. Los poderes derivan de documentos válidos.')}</p>${a(SOURCES.sas, q('Loi 5.96 · 43-1 à 43-11', 'القانون 5.96 · المواد 43-1 إلى 43-11', 'Law 5.96 · articles 43-1–43-11', 'Ley 5.96 · artículos 43-1–43-11'))}</div></div><div class="controlsline"><a class="inv-linkbutton" href="#governance">${q('Ouvrir décisions et habilitations', 'فتح القرارات والصلاحيات', 'Open decisions and authorities', 'Abrir decisiones y facultades')}</a>${a(SOURCES.leasing, q('Crédit du Maroc · mécanisme du crédit-bail', 'Crédit du Maroc · آلية الائتمان الإيجاري', 'Crédit du Maroc · finance-lease mechanism', 'Crédit du Maroc · arrendamiento financiero'))}</div></section>`;
  }
  function render() {
    ensure(); const s = selected();
    const cards = state.scenarios.map(row => `<button type="button" data-inv-select-id="${row.id}" class="inv-scenario ${s?.id === row.id ? 'is-active' : ''}" ${s?.id === row.id ? 'aria-current="true"' : ''}><span class="pill ${row.isExample ? 'amber' : ''}">${kindLabel(row)}</span><strong>${escape(sampleTitle(row))}</strong><span class="small">${modeLabel(row.mode)} · ${row.currency}</span>${row.input.assetPrice !== null ? `<span class="inv-scenario-amount">${money(row.input.assetPrice, row.currency)}<small>${q('Actif / lot', 'الأصل / مجموعة التجهيزات', 'Asset / package', 'Activo / lote')}</small></span>` : ''}</button>`).join('');
    return `<div id="maft-investment"><div class="heading"><div><div class="kicker">${q('FINANCEMENT & CAPACITÉ', 'التمويل والقدرة التشغيلية', 'FUNDING & CAPACITY', 'FINANCIACIÓN Y CAPACIDAD')}</div><h1>${q('Investissement et flotte', 'الاستثمار وتوسيع الأسطول', 'Investment and fleet growth', 'Inversión y ampliación de flota')}</h1><p>${q('Le cycle entier, deux trésoreries, une décision documentée.', 'دراسة دورة النقل كاملة، والتدفقات النقدية للشركة والمستثمر، وتجهيز القرار بأدلته.', 'The full cycle, company and investor cash, and a documented decision.', 'El ciclo completo, caja de empresa e inversor y una decisión documentada.')}</p></div>${action('new', q('+ Nouvelle comparaison', '+ مقارنة جديدة', '+ New comparison', '+ Nueva comparación'), '')}</div><div class="inv-toolbar">${action('export', q('Exporter les scénarios', 'تصدير السيناريوهات', 'Export scenarios', 'Exportar escenarios'))}${action('import', q('Importer', 'استيراد', 'Import', 'Importar'))}${s && !s.isExample ? action('draftExport', q('Exporter le brouillon ouvert', 'تصدير المسودة المفتوحة', 'Export open draft', 'Exportar borrador abierto')) : ''}${state.scenarios.some(row => row.isExample) ? action('clearExamples', q('Retirer tous les exemples', 'حذف الأمثلة فقط', 'Remove examples only', 'Eliminar solo ejemplos'), 'danger') : ''}${blocked ? action('rawExport', q('Exporter le stockage brut', 'تصدير البيانات الأصلية', 'Export raw storage', 'Exportar almacenamiento original')) : ''}<input id="inv-import" type="file" accept="application/json,.json" hidden></div>${storageMessage ? `<div class="inv-alert" role="alert">${storageText()}</div>` : ''}<div class="inv-layout"><section class="inv-scenarios" aria-label="${q('Comparaisons enregistrées', 'المقارنات المحفوظة', 'Saved comparisons', 'Comparaciones guardadas')}">${cards || `<div class="card empty">${q('Ajoutez votre première comparaison.', 'أضف المقارنة الأولى.', 'Add your first comparison.', 'Añada su primera comparación.')}</div>`}<p class="small">${q('Les exemples sont séparés de vos dossiers. Leur suppression ne retire aucune comparaison de travail.', 'الأمثلة منفصلة عن سجلاتك. حذفها لا يمس مقارنات العمل.', 'Examples are separate from your records. Removing them preserves working scenarios.', 'Los ejemplos están separados. Eliminarlos conserva sus escenarios de trabajo.')}</p></section><div class="inv-workspace">${s ? `<section class="card inv-editor"><div class="row wrap"><div><span class="pill ${s.isExample ? 'amber' : ''}">${kindLabel(s)}</span><h2>${escape(sampleTitle(s))}</h2></div><div class="inv-inline-actions">${action('duplicate', q('Dupliquer', 'نسخ', 'Duplicate', 'Duplicar'))}${!s.isExample ? action('delete', q('Supprimer', 'حذف', 'Delete', 'Eliminar'), 'danger') : ''}</div></div>${sourceBox(s)}${editor(s)}</section><div id="inv-result">${results(s)}</div>` : ''}</div></div><div id="inv-comparison">${comparison()}</div>${guidance()}</div>`;
  }
  function paintStatus() {
    const node = root.document?.getElementById('inv-save-status');
    if (node && !selected()?.isExample) { node.textContent = storageText(); node.classList.toggle('inv-loss', !!storageMessage); }
    if (root.dispatchEvent && root.CustomEvent) root.dispatchEvent(new root.CustomEvent('maft-investment-change', { detail: stats() }));
  }
  function refresh() {
    const current = root.document?.getElementById('maft-investment');
    if (!current) return;
    current.outerHTML = render(); mount();
  }
  function download(value, filename, type = 'application/json') {
    const blob = new Blob([typeof value === 'string' ? value : JSON.stringify(value, null, 2)], { type });
    const url = root.URL.createObjectURL(blob), link = root.document.createElement('a');
    link.href = url; link.download = filename; link.click(); root.setTimeout(() => root.URL.revokeObjectURL(url), 2000);
  }
  function notify(text) {
    if (typeof toast === 'function') toast(text);
    else { const n = root.document?.getElementById('inv-save-status'); if (n) n.textContent = text; }
  }
  function addWorking(copy = false) {
    if (dirty && !saveDraft()) return;
    const current = selected();
    const s = copy && current ? clone(current) : blank();
    s.id = uid(); s.isExample = false; s.dataKind = 'planning'; s.updatedAt = new Date().toISOString();
    s.title = copy && current ? sampleTitle(current) + ' · ' + q('copie', 'نسخة', 'copy', 'copia') : q('Nouvelle comparaison', 'مقارنة جديدة', 'New comparison', 'Nueva comparación');
    const next = clone(state); next.scenarios.push(s); next.activeId = s.id;
    if (commit(next)) { activeDraft = null; dirty = false; refresh(); } else { paintStatus(); notify(storageText()); }
  }
  async function onAction(event) {
    const button = event.target.closest('[data-inv-action]'); if (!button) return;
    const key = button.dataset.invAction, s = selected();
    if (key === 'new') return addWorking(false);
    if (key === 'duplicate') return addWorking(true);
    if (key === 'clearExamples') {
      if (!root.confirm(q('Retirer les exemples documentés ? Vos comparaisons seront conservées.', 'حذف الأمثلة الموثقة بمصادر فقط؟ ستبقى مقارناتك محفوظة.', 'Remove the sourced examples only? Your working comparisons will be preserved.', '¿Eliminar solo los ejemplos? Se conservarán sus comparaciones.'))) return;
      const result = clearExamples(); if (!result.ok) { paintStatus(); notify(storageText()); } return;
    }
    if (key === 'delete' && s && !s.isExample) {
      if (!root.confirm(q('Supprimer cette comparaison enregistrée ?', 'حذف هذه المقارنة المحفوظة؟', 'Delete this saved comparison?', '¿Eliminar esta comparación guardada?'))) return;
      const next = clone(state); next.scenarios = next.scenarios.filter(item => item.id !== s.id); next.activeId = next.scenarios[0]?.id || '';
      if (commit(next)) { activeDraft = null; dirty = false; refresh(); } else notify(storageText()); return;
    }
    if (key === 'export') {
      if (dirty && !saveDraft()) { notify(storageText()); return; }
      download(exportData(), 'MAFT-investment.json'); return;
    }
    if (key === 'draftExport' || key === 'rawExport') {
      if (key === 'rawExport') return download(lastRaw || '', 'MAFT-investment-raw.json');
      const next = clone(state); if (s) next.scenarios[next.scenarios.findIndex(row => row.id === s.id)] = clone(s);
      download(next, 'MAFT-investment-draft.json'); return;
    }
    if (key === 'import') { root.document.getElementById('inv-import').click(); return; }
    if (key === 'csv' && s) {
      const r = calculate(s); if (!r.complete) return;
      const columns = ['month', 'invoiced', 'receipts', 'operating', 'companyNet', 'ownerNet', 'companyAvailable', 'ownerAvailable', 'principal', 'interest', 'debtBalance', 'terminal'];
      const content = [columns.join(','), ...r.months.map(row => columns.map(k => row[k] === null ? '' : row[k]).join(','))].join('\r\n');
      download('\uFEFF' + content, 'MAFT-investment-' + s.currency + '.csv', 'text/csv;charset=utf-8');
    }
  }
  function mount(container) {
    host = container || root.document?.getElementById('maft-investment');
    if (!host || host.dataset.invMounted) return;
    host.dataset.invMounted = 'true';
    host.addEventListener('click', event => {
      const choose = event.target.closest('[data-inv-select-id]');
      if (choose) {
        if (dirty && !saveDraft()) return;
        const next = clone(state); next.activeId = choose.dataset.invSelectId;
        if (commit(next)) { activeDraft = null; dirty = false; refresh(); } else notify(storageText()); return;
      }
      const focus = event.target.closest('[data-inv-focus]');
      if (focus) { event.preventDefault(); const input = root.document.getElementById('inv-' + focus.dataset.invFocus); if (input) { input.closest('details').open = true; input.focus(); } return; }
      onAction(event);
    });
    host.addEventListener('input', event => {
      const el = event.target, s = selected(); if (!s || s.isExample) return;
      if (el.dataset.invNumber) s.input[el.dataset.invNumber] = el.value === '' ? null : number(el.value);
      else if (el.dataset.invText) s[el.dataset.invText] = el.value;
      else return;
      dirty = true; storageMessage = '';
      const target = root.document.getElementById('inv-result'); if (target) target.innerHTML = results(s);
      paintStatus();
    });
    host.addEventListener('change', async event => {
      const el = event.target, s = selected();
      if (el.id === 'inv-import') {
        const file = el.files?.[0]; if (!file) return;
        try {
          if (file.size > 10000000) throw Error('size');
          const incoming = JSON.parse(await file.text()); if (!validate(incoming)) throw Error('invalid');
          if (!root.confirm(q('Remplacer les scénarios par cette copie ? Exportez d’abord les données à conserver.', 'استبدال السيناريوهات بهذه النسخة؟ صدر أولا البيانات التي تريد الاحتفاظ بها.', 'Replace scenarios with this backup? Export any data you need to keep first.', '¿Sustituir escenarios con esta copia? Exporte primero los datos que desee conservar.'))) return;
          const outcome = importData(incoming); if (!outcome.ok) throw Error(outcome.error);
          notify(q('Scénarios importés.', 'تم استيراد السيناريوهات.', 'Scenarios imported.', 'Escenarios importados.'));
        } catch { notify(q('Import impossible ; données conservées.', 'تعذر الاستيراد؛ بقيت البيانات الحالية.', 'Import failed; current data preserved.', 'Importación fallida; se conservan los datos.')); }
        finally { el.value = ''; }
        return;
      }
      if (!s || s.isExample) return;
      if (el.dataset.invSelect) s[el.dataset.invSelect] = el.value;
      else if (el.dataset.invCheck) s[el.dataset.invCheck] = el.checked;
      else return;
      dirty = true; storageMessage = ''; refresh();
    });
    host.querySelector('#inv-form')?.addEventListener('submit', event => { event.preventDefault(); if (saveDraft()) { notify(q('Scénario enregistré.', 'تم حفظ السيناريو.', 'Scenario saved.', 'Escenario guardado.')); const target = root.document.getElementById('inv-comparison'); if (target) target.innerHTML = comparison(); } });
  }
  root.addEventListener?.('beforeunload', event => { if (dirty) { event.preventDefault(); event.returnValue = ''; } });
  return { render, mount, exportData, importData, validate, stats, clearExamples, saveDraft, hasUnsaved: () => dirty, calculate, amortize, blank, required, storageKey: KEY };
});

/* Source data for the bilingual IPO scenarios. Offer ratios use the offer-year forecasts as published. */
(function (root) {
  'use strict';
  root.MAFTIpoEvidence = {
    "offers": [
      {
        "name": "Disty Technologies",
        "year": 2022,
        "price": 284,
        "pe": 11.8,
        "ev": 8.4,
        "source": "https://www.ammc.ma/sites/default/files/Prospectus_Disty%20Technologies_017_2022.pdf#page=28",
        "logo": "https://www.distytechnologies.com/img/logo-1703023825.jpg",
        "ar": "توزيع تجهيزات معلوماتية. مضاعفا سنة 2022 مقدران في النشرة. على أرقام 2021 المحققة: ربحية 12.1× وقيمة منشأة إلى فائض الاستغلال 7.5×. قيمة الأسهم المستخدمة 221.5 مليون درهم.",
        "fr": "Distribution informatique. Ratios sur les prévisions 2022 du prospectus. Sur 2021 réalisé : P/E 12,1× et VE/EBE 7,5×. Fonds propres retenus : 221,5 M MAD.",
        "logoSource": "https://www.distytechnologies.com/"
      },
      {
        "name": "CMGP Group",
        "year": 2024,
        "price": 200,
        "pe": 17.4,
        "ev": 9.6,
        "source": "https://www.ammc.ma/sites/default/files/CMGP%20Group_IPO_NO_035_2024_0.pdf#page=39",
        "logo": "https://cmgp-group.com/wp-content/themes/cmgpgroup/assets/images/Logo.png",
        "ar": "تجهيز زراعي وري. مضاعفا 2024 مقدران. قيمة الأسهم 3,100 مليون درهم. في توقعات 2025: ربحية 15.5× وقيمة منشأة إلى فائض الاستغلال 8.8×.",
        "fr": "Agroéquipement et irrigation. Ratios sur 2024 estimé. Fonds propres : 3 100 M MAD. Sur les prévisions 2025 : P/E 15,5× et VE/EBE 8,8×.",
        "logoSource": "https://cmgp-group.com/"
      },
      {
        "name": "Vicenne",
        "year": 2025,
        "price": 236,
        "pe": 14.6,
        "ev": 8.7,
        "source": "https://www.ammc.ma/sites/default/files/IPO_Vicenne_NO_023_2025.pdf#page=36",
        "logo": "data:image/svg+xml,%3Csvg%20xmlns%3D%22http%3A%2F%2Fwww.w3.org%2F2000%2Fsvg%22%20viewBox%3D%220%200%20150%2038%22%20width%3D%22150%22%20height%3D%2238%22%20aria-labelledby%3D%22logo-title-v-0-0-0%20%20logo-desc-v-0-0-0%22%20class%3D%22logo%20relative%20z-1000%20w-full%22%3E%3Ctitle%20id%3D%22logo-title-v-0-0-0%22%3ELogo%20de%20la%20soci%C3%A9t%C3%A9%20Vicenne%3C%2Ftitle%3E%3Cdesc%20id%3D%22logo-desc-v-0-0-0%22%3ELeader%20marocain%20en%20%C3%A9quipements%20m%C3%A9dico-chirurgicaux%2C%20au%20service%20de%20votre%20bien%20le%20plus%20pr%C3%A9cieux%20%3A%20la%20sant%C3%A9.%3C%2Fdesc%3E%3Cpath%20d%3D%22M12.206%2035.151c-.352%201.103-1.148%201.904-2.302%202.052-1.352.102-2.398-.898-2.852-2.25L0%2012.887h4l5.706%2018.257%205.5-18.257h4.154l-7.154%2022.258v.005ZM27.958%2012.638h-3.7v23.911h3.7V12.638ZM44.516%2036.55c-6.603%200-12.206-5.302-12.206-11.905S37.163%2012.79%2044.612%2012.79h2.75v3.853h-2.647c-5.302%200-8.655%203.404-8.655%207.904s3.802%208.052%208.251%208.052h3.103v3.95h-2.898ZM63.575%2016.24c-4.103%200-7.353%202.75-8.257%206.706h16.508c-.904-3.95-4.2-6.706-8.251-6.706Zm11.558%209.507c-.5.551-1.75%201-2.95%201H55.427c.801%203.654%204.302%206.455%208.154%206.353%203.302%200%206.251-1.949%207.655-4.802h4.301c-1.602%205.052-6.103%208.854-11.956%208.854-6.955%200-12.506-5.802-12.506-12.456S56.875%2012.24%2063.58%2012.24c6.199%200%2011.302%204.353%2012.302%2010.706.153%201-.097%201.949-.75%202.801ZM94.64%2036.55V22.791c0-3.904-2.602-6.705-5.454-6.75-3.552-.052-5.956%202.55-5.956%205.75v14.757h-3.75V21.042c0-4.552%204.45-9.154%209.552-8.802%205.302.25%209.353%203.75%209.353%2010.302V36.55h-3.75.006ZM117.495%2036.55V22.791c0-3.904-2.602-6.705-5.455-6.75-3.551-.052-5.955%202.55-5.955%205.75v14.757h-3.751V21.042c0-4.552%204.45-9.154%209.553-8.802%205.301.25%209.353%203.75%209.353%2010.302V36.55h-3.751.006ZM137.656%2016.24c-4.102%200-7.353%202.75-8.25%206.706h16.507c-.904-3.95-4.199-6.706-8.251-6.706m11.547%209.507c-.5.551-1.75%201-2.949%201h-16.758c.801%203.654%204.302%206.455%208.154%206.353%203.302%200%206.251-1.949%207.655-4.802h4.301c-1.602%205.052-6.103%208.854-11.956%208.854-6.955%200-12.507-5.802-12.507-12.456s5.802-12.456%2012.507-12.456c6.206%200%2011.303%204.353%2012.303%2010.706.148%201-.102%201.949-.75%202.801Z%22%20fill%3D%22%23000%22%3E%3C%2Fpath%3E%3Cpath%20d%3D%22M24.65%209.66A9.66%209.66%200%200%200%2034.31%200h-9.66v9.66Z%22%20fill%3D%22oklch(75.04%25%20.0905%20172.49)%22%3E%3C%2Fpath%3E%3C%2Fsvg%3E",
        "ar": "تجهيزات صحية. تقديرات 2025. قيمة الأسهم بالسعر المعتمد 1,921 مليون درهم. استبعدت النشرة من البسط أثر زيادة مارس 2025 البالغة 220 مليوناً، وعدّلت فائض الاستغلال للإيجار التمويلي.",
        "fr": "Équipements de santé. Prévisions 2025. Fonds propres au prix retenu : 1 921 M MAD. Les numérateurs sont retraités de la levée de mars 2025 de 220 M MAD et l’EBE du crédit-bail.",
        "logoSource": "https://vicenne.com/",
        "logoColorSource": "https://vicenne.com/_nuxt/Logo.CKRf9-yc.css"
      },
      {
        "name": "Cash Plus",
        "year": 2025,
        "price": 200,
        "pe": 19,
        "ev": null,
        "source": "https://www.ammc.ma/sites/default/files/NO_CASHPLUS_036_2025.pdf#page=33",
        "logo": "https://cdn.prod.website-files.com/6218cd1560a71e2f136765f7/6862e5d0d7cf29f11d80c43d_LOGO%20CASHPLUS.svg",
        "ar": "مؤسسة أداء. 2025 مقدرة عند الطرح، وقيمة الأسهم 4,511 مليون درهم. تستثني النشرة خصم المستخدمين في السعر المرجعي. لم ينشر جدول التسعير مضاعف قيمة المنشأة إلى فائض الاستغلال.",
        "fr": "Établissement de paiement. Prévisions 2025. Fonds propres : 4 511 M MAD. Prix hors remise aux salariés éligibles. Le tableau de prix ne présente pas de VE/EBE.",
        "logoSource": "https://www.cashplus.ma/"
      },
      {
        "name": "SGTM",
        "year": 2025,
        "price": 420,
        "pe": 23,
        "ev": 11,
        "source": "https://www.ammc.ma/sites/default/files/NO_IPO_SGTM_037_2025_1.pdf#page=39",
        "logo": "data:image/webp;base64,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",
        "ar": "أشغال عمومية. المضاعفان على 2025 المقدرة بسعر 420 درهماً قبل الخصومات الخاصة ببعض الأوامر. قيمة الأسهم 25,200 مليون درهم. استعملت النشرة EBITDA.",
        "fr": "Travaux publics. Ratios sur 2025 estimé au prix de 420 MAD, avant décotes propres à certains types d’ordres. Fonds propres : 25 200 M MAD. Le prospectus emploie l’EBITDA.",
        "logoSource": "https://www.ammc.ma/sites/default/files/NO_IPO_SGTM_037_2025.pdf#page=1"
      },
      {
        "name": "T2S Group Holding",
        "year": 2026,
        "price": 223,
        "pe": 18.7,
        "ev": 11.1,
        "source": "https://www.ammc.ma/sites/default/files/T2S_IPO_NO_021_2026.pdf#page=38",
        "logo": "https://t2s.group/wp-content/uploads/2024/04/logo-T2S.png",
        "ar": "تجهيزات طبية. تقديرات 2026 عند سعر 223 درهماً، وقيمة أسهم 4,508 ملايين درهم. في 2025 المحققة: ربحية 22× وقيمة منشأة إلى فائض الاستغلال 12.4×.",
        "fr": "Équipements médicaux. Ratios 2026 estimés au prix de 223 MAD, soit 4 508 M MAD de fonds propres. Sur 2025 réalisé : P/E 22× et VE/EBE 12,4×.",
        "logoSource": "https://t2s.group/"
      },
      {
        "name": "Jet Energy",
        "year": 2026,
        "price": 143,
        "pe": 16.2,
        "ev": 9.4,
        "source": "https://www.ammc.ma/sites/default/files/JETENERGY_IPO_NO_030_2026.pdf#page=32",
        "logo": "https://www.jetenergy.ma/fr/wp-content/uploads/2025/10/Design-sans-titre-12.svg",
        "ar": "طاقة. السعر النهائي 143 درهماً، أعلى نطاق 125–143 درهماً. عند هذا السعر، قيمة الأسهم قبل الزيادة 1,501.5 مليون درهم والمضاعفان على توقعات 2026.",
        "fr": "Énergie. Prix définitif de 143 MAD au sommet de la fourchette 125–143 MAD. À ce prix, fonds propres pré-money de 1 501,5 M MAD et ratios calculés sur 2026 estimé.",
        "priceSource": "https://www.casablanca-bourse.com/sites/default/files/communiques-officiels/2026/11/dp-jet-energy-deff_0.pdf#page=5",
        "logoSource": "https://www.jetenergy.ma/fr/"
      },
      {
        "name": "Laprophan",
        "year": 2026,
        "price": 341,
        "pe": 27.8,
        "ev": 12.3,
        "source": "https://www.ammc.ma/sites/default/files/LAPROPHAN_IPO_NO_033_2026.pdf#page=43",
        "logo": "https://cdn.sanity.io/images/vlrqzjx8/production/71b388e1229edd4eeaf7deb0cbbd0e8fd6158294-47x35.png?auto=format&fit=max&q=80&w=80",
        "ar": "صناعة دوائية. مضاعفا 2026 مقدران. قيمة الأسهم 4,505 ملايين درهم بسعر 341 درهماً قبل خصم المستخدمين. في توقعات 2027: ربحية 16.4× وقيمة منشأة إلى فائض الاستغلال 9.4×.",
        "fr": "Industrie pharmaceutique. Ratios sur 2026 estimé. Fonds propres : 4 505 M MAD au prix de 341 MAD hors remise aux salariés. Prévisions 2027 : P/E 16,4× et VE/EBE 9,4×.",
        "logoSource": "https://laprophan.com/"
      }
    ],
    "precedents": [
      {
        "ar": "في مارس 2025 دخل 219.98 مليون درهم نقداً مقابل 11.46% بعد الزيادة. ساهمت Best Financière بـ184.994 مليوناً وعديل بناني بـ34.986 مليوناً. السعر المكافئ 236 درهماً، وهو سعر الطرح اللاحق. لم يتحقق ارتفاع سعري للمستثمر بين العمليتين.",
        "fr": "En mars 2025, Best Financière et Adil Bennani ont souscrit 219,98 M MAD pour 11,46 % post-money, dont respectivement 184,994 et 34,986 M MAD. Le prix équivalent de 236 MAD correspond au prix de l’IPO. Aucune plus-value de prix entre les deux opérations.",
        "source": "https://www.ammc.ma/sites/default/files/IPO_Vicenne_NO_023_2025.pdf#page=35",
        "titleAr": "Vicenne · زيادة نقدية",
        "titleFr": "Vicenne · augmentation en numéraire"
      },
      {
        "ar": "في 2024 استثمر MC IV MONEY مبلغ 600 مليون درهم مقابل 23.5% بعد العملية. حصل الملاك على 400 مليون، ودخل الشركة 200 مليون على دفعتين. عند الإدراج باعت مركبتا المستثمر 1.8 مليون سهم بعد التقسيم مقابل 350 مليون درهم إجمالاً مع خصم المستخدمين. وأصبحت حصة مجموعة المستثمر 14.3%.",
        "fr": "En 2024, MC IV MONEY a engagé 600 M MAD pour 23,5 % post-money : 400 M MAD aux actionnaires cédants et deux apports de 100 M MAD à la société. À l’IPO, les deux véhicules ont cédé 1,8 million d’actions après division, pour 350 M MAD au total après la remise aux salariés. La participation du groupe investisseur est passée à 14,3 %.",
        "source": "https://www.ammc.ma/sites/default/files/NO_CASHPLUS_036_2025.pdf#page=32",
        "titleAr": "Cash Plus · للملاك وللنمو",
        "titleFr": "Cash Plus · cession et financement",
        "additionalSource": "https://www.ammc.ma/sites/default/files/NO_CASHPLUS_036_2025.pdf#page=39"
      },
      {
        "ar": "باعت PME Croissance عند الطرح 354,999 سهماً بسعر 284 درهماً، أي 100.82 مليون درهم إجمالاً بالحساب. التزمت بالاحتفاظ بالرصيد البالغ 99,811 سهماً 6 أشهر وفق شروط صفقتها. تخص هذه الحالة سوق الدار البيضاء البديلة.",
        "fr": "À l’IPO sur le marché alternatif, PME Croissance a cédé 354 999 actions à 284 MAD, soit 100,82 M MAD bruts par calcul. Le fonds a accepté de conserver son solde de 99 811 titres pendant six mois selon les conditions de sa transaction.",
        "source": "https://www.ammc.ma/sites/default/files/Prospectus_Disty%20Technologies_017_2022.pdf#page=32",
        "titleAr": "Disty · بيع جزء عند الإدراج",
        "titleFr": "Disty · sortie partielle à l’IPO"
      },
      {
        "ar": "اشترت Fipar Holding التابعة لـCDG Invest حصة 14.8% من ملاك قائمين في سبتمبر 2022. يعادل سعرها بعد تعديل القيمة الاسمية 174.18 درهماً للسهم مقابل 200 درهم عند الإدراج. ذهبت حصيلة الشراء إلى البائعين.",
        "fr": "En septembre 2022, Fipar Holding, filiale de CDG Invest, a acquis 14,8 % auprès d’actionnaires existants. Le prix ajusté du nominal était de 174,18 MAD contre 200 MAD à l’IPO. Le prix d’acquisition a été versé aux cédants.",
        "source": "https://www.ammc.ma/sites/default/files/CMGP%20Group_IPO_NO_035_2024_0.pdf#page=37",
        "titleAr": "CMGP · شراء حصة قائمة",
        "titleFr": "CMGP · acquisition secondaire"
      }
    ],
    "rules": [
      {
        "ar": "رأس مال محرر بالكامل، وآخر سنة مدققة، وأسهم موزعة على الجمهور بقيمة 5 ملايين درهم على الأقل. تشمل قيمة التوزيع الأسهم الجديدة والمبيعة. يكفي للمجموعة أحد حدود الحجم: متوسط أقل من 300 أجير في 6 أشهر، أو مجموع ميزانية حتى 200 مليون درهم، أو رقم معاملات حتى 500 مليون درهم. عند السيطرة تُعد حسابات مجمعة. بعد تجاوز 9 أشهر من الإقفال عند القبول المتوقع يلزم نصف سنوي خاضع لفحص محدود.",
        "fr": "Capital entièrement libéré, dernier exercice certifié et diffusion d’au moins 5 M MAD dans le public, par émission ou cession. Un seul critère PME au niveau du groupe suffit : moyenne de moins de 300 salariés sur six mois, bilan au plus égal à 200 M MAD ou chiffre d’affaires au plus égal à 500 M MAD. Comptes consolidés en cas de contrôle. Au-delà de neuf mois entre la clôture et l’admission prévue, situation semestrielle avec examen limité.",
        "source": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=374",
        "titleAr": "السوق البديلة · القسم البديل أ",
        "titleFr": "Marché alternatif · compartiment Alternatif A"
      },
      {
        "ar": "يلتزم المساهمون الذين يحوزون معاً أغلبية رأس المال و/أو التصويت وقت القبول بحفظ تلك الأغلبية سنتين، وتقيد الأسهم المعنية في حساب مجمّد. اتفاقية مواكبة وعقد سيولة لسنتين على الأقل. يفحص المستشار الأسهم التي يبيعها حسن عند الطرح وأي التزامات خاصة بالمستثمر. نسبة 50% بالضبط لا تحقق شرط حسن الشخصي.",
        "fr": "Les actionnaires détenant ensemble la majorité du capital et/ou des droits de vote à l’admission la conservent pendant deux ans. Les titres concernés sont inscrits en compte bloqué. Convention d’assistance et contrat de liquidité d’au moins deux ans. Le conseil vérifie les titres cédés à l’IPO et les engagements propres à chaque investisseur. Exactement 50 % ne remplit pas l’objectif personnel de Hassan.",
        "source": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=374",
        "titleAr": "الأغلبية والبيع في البديل أ",
        "titleFr": "Bloc de contrôle et cessions sur Alternatif A"
      },
      {
        "ar": "لرسملة دون 5 مليارات درهم: رأس مال محرر، ثلاث سنوات مدققة وتوزيع 25% من رأس المال على الأقل. المادة 2.2.2 لا تنص على حجز أغلبية سنتين مماثل للبديل أ. تُراجع تعهدات نشرة العرض واتفاق المساهمين قبل احتساب الأسهم المتاحة للبيع.",
        "fr": "Pour une capitalisation inférieure à 5 milliards MAD : capital libéré, trois exercices certifiés et diffusion d’au moins 25 % du capital. L’article 2.2.2 ne prévoit pas le maintien de majorité de deux ans propre à Alternatif A. Vérifier les engagements du prospectus et du pacte avant de compter les titres cessibles.",
        "source": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=372",
        "titleAr": "السوق الرئيسية · القسم الرئيسي ب",
        "titleFr": "Marché principal · compartiment Principal B",
        "additionalSource": "https://www.casablanca-bourse.com/sites/default/files/bulletins/2026-06/en/Instructions_20191225.pdf#page=37"
      },
      {
        "ar": "يشترط ثلاث سنوات مدققة وتوزيع ما لا يقل عن 100 مليون درهم و10% من رأس المال. يمكن تخفيض نسبة التوزيع بموافقة AMMC حتى 5%، ويظل الحد الأدنى للقيمة قائماً. قارن ذلك بقيمة الأسهم التي سيشتريها الجمهور فعلاً.",
        "fr": "Trois exercices certifiés, diffusion d’au moins 100 M MAD et de 10 % du capital. La Bourse peut abaisser le pourcentage avec l’accord de l’AMMC, sans descendre sous 5 %. Le plancher en valeur demeure. Comparer ce montant à la diffusion effective prévue.",
        "source": "https://media.casablanca-bourse.com/sites/default/files/BourseWeb/Documents/Divers/fr/IN_006_20_fr_fr.pdf",
        "titleAr": "السوق الرئيسية · القسم الرئيسي و (F)",
        "titleFr": "Marché principal · compartiment Principal F"
      },
      {
        "ar": "تسمح المادة 2.4.13 وما يليها بالتسعير المباشر إذا تحققت شروط الانتشار لدى الجمهور. هذا الإجراء وحده لا يدفع لحسن ثمن أسهم ولا يضيف نقداً إلى الشركة. خصص مسار تمويل أو بيع مستقلاً إذا اختيرت هذه الطريقة.",
        "fr": "La cotation directe est soumise aux conditions de diffusion dans le public prévues aux articles 2.4.13 et suivants. Elle n’apporte à elle seule ni produit de cession à Hassan ni fonds nouveaux à la société. Prévoir une opération distincte si un financement ou une liquidité sont recherchés.",
        "source": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=380",
        "titleAr": "التسعير المباشر",
        "titleFr": "Cotation directe"
      },
      {
        "ar": "إن استُخدمت المادة 3 من القانون 44-12 للطرح الخاص، يلزم مستثمرون مؤهلون بالمعنى القانوني، عدد محدود، اكتتاب لحسابهم، ودون إشهار، وسجل خاص. البيع اللاحق محصور في المؤهلين وتُراعى الشروط 24 شهراً على الأقل. تُرسل المعاملة إلى الهيئة قبل إطلاقها. وصف الصديق بأنه تاجر أو ثري لا يثبت له تلك الصفة. تفحص الصفقة الخاصة الثنائية قانونياً بحسب هيكلها وأطرافها.",
        "fr": "Si le placement invoque l’article 3 de la loi 44-12, il doit réunir des investisseurs qualifiés au sens du texte, en nombre restreint, agissant pour leur propre compte, sans publicité, avec registre spécial. Cessions limitées aux investisseurs qualifiés et respect des conditions pendant au moins 24 mois. Le dossier est communiqué à l’autorité avant le lancement. Le patrimoine d’un commerçant ne suffit pas à lui conférer cette qualité. Examiner séparément la structure juridique d’un investissement bilatéral.",
        "source": "https://www.ammc.ma/sites/default/files/pieces-jointes/Recueil_AMMC_VF_%20Mars%202026.pdf#page=34",
        "titleAr": "صفة المستثمر قبل الإدراج",
        "titleFr": "Qualification de l’investisseur avant l’IPO"
      },
      {
        "ar": "اللائحة العامة لمرفقات النشرة تطلب إقرارات وتقارير تدقيق ثلاث سنوات. إذا لم تعد الحسابات التاريخية تمثل نطاق المجموعة، تُطلب حسابات افتراضية تاريخية لثلاث سنوات مع فحص محدود. تُحسم أي ملاءمة مسبقاً مع الهيئة. وثّق ملكية الناقل الفرنسي وتاريخ إدخاله في نطاق المجموعة.",
        "fr": "La liste générale des pièces du prospectus prévoit trois exercices de liasses fiscales et de rapports de certification. Si les comptes historiques ne représentent plus le périmètre, trois exercices pro forma avec examen limité sont demandés. Tout aménagement doit être examiné en amont avec l’AMMC. Documenter la propriété et la date d’intégration du transporteur français.",
        "source": "https://www.ammc.ma/sites/default/files/Circulaire%20AMMC%20n%C2%B0%2003-19%20_op%C3%A9rations_%20et%20_informations_%20financi%C3%A8res.pdf#page=31",
        "titleAr": "ملف الهيئة والتاريخ المالي للمجموعة",
        "titleFr": "Dossier AMMC et historique du groupe"
      }
    ]
  };
})(typeof window === 'undefined' ? globalThis : window);
