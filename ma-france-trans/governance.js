(function (global) {
  'use strict';

  const KEY = 'maft_governance_v1';
  const LANGS = ['fr', 'ar', 'en', 'es'];
  const GATES = ['demand', 'margin', 'cash', 'permits', 'contract', 'authority'];
  const RULE_STATUS = ['proposed', 'recorded', 'suspended'];
  const DECISION_STATUS = ['draft', 'needs_data', 'ready', 'approval_recorded', 'declined'];
  const CATEGORY = ['purchase', 'lease', 'management', 'shareholder', 'backhaul', 'other'];
  const dict = {
    title: ['Décisions & délégations', 'القرارات والصلاحيات', 'Decisions & authority', 'Decisiones y facultades'],
    eyebrow: ['GOUVERNANCE', 'تنظيم القرار', 'GOVERNANCE', 'GOBERNANZA'],
    intro: ['Préparer chaque engagement, réunir ses preuves et nommer les responsables.', 'جهز الأدلة اللازمة لكل التزام، وحدد من يراجع ومن يعتمد ومن ينفذ.', 'Prepare each commitment, collect its evidence and assign responsibility.', 'Prepare cada compromiso, reúna sus evidencias y asigne responsables.'],
    local: ['Registre modifiable sur cet appareil. Les statuts sont déclarés manuellement ; ils ne constituent ni une signature ni un contrôle d’accès.', 'سجل قابل للتعديل على هذا الجهاز. الحالات مدخلة يدويا، ولا تقوم مقام التوقيع أو ضبط صلاحيات الدخول.', 'Editable records on this device. Statuses are self-declared; they are not signatures or access controls.', 'Registro editable en este dispositivo. Los estados son declarados manualmente; no constituyen firmas ni controles de acceso.'],
    matrix: ['Matrice des responsabilités', 'مصفوفة الصلاحيات', 'Authority matrix', 'Matriz de responsabilidades'],
    register: ['Dossiers de décision', 'سجل القرارات', 'Decision register', 'Registro de decisiones'],
    addRule: ['Ajouter une règle', 'إضافة صلاحية', 'Add authority rule', 'Añadir regla'],
    addDecision: ['Préparer une décision', 'إعداد قرار', 'Prepare a decision', 'Preparar decisión'],
    rules: ['Règles enregistrées', 'الصلاحيات المسجلة', 'Authority records', 'Reglas registradas'],
    decisions: ['Décisions préparées', 'ملفات القرارات', 'Decision files', 'Expedientes'],
    readyCount: ['Conditions renseignées', 'قرارات مكتملة الشروط', 'Conditions completed', 'Condiciones completas'],
    needCount: ['Dossiers à compléter', 'ملفات تحتاج إلى استكمال', 'Files needing data', 'Expedientes por completar'],
    demo: ['Exemple modifiable', 'مثال قابل للتعديل', 'Editable example', 'Ejemplo editable'],
    actual: ['Saisie de l’équipe', 'إدخال الفريق', 'Team entry', 'Entrada del equipo'],
    demoHelp: ['Les cas publiés servent de contexte. Les rôles proposés et les dossiers d’exemple ne sont pas des délégations ni des engagements réels de MA France Trans.', 'توضح الحالات المنشورة مصادر الأمثلة. الأدوار وملفات القرارات المقترحة لا تمثل تفويضات أو التزامات فعلية على MA France Trans.', 'Published cases provide context. Suggested roles and example files are not actual MA France Trans delegations or commitments.', 'Los casos publicados aportan contexto. Los roles sugeridos y ejemplos no son delegaciones ni compromisos reales de MA France Trans.'],
    dataTools: ['Données & exemples', 'البيانات والأمثلة', 'Data & examples', 'Datos y ejemplos'],
    seed: ['Ajouter les exemples sourcés', 'إضافة الأمثلة الموثقة', 'Add sourced examples', 'Añadir ejemplos documentados'],
    clearDemo: ['Supprimer les exemples uniquement', 'حذف الأمثلة فقط', 'Delete examples only', 'Eliminar solo ejemplos'],
    clearConfirm: ['Supprimer uniquement les lignes étiquetées « exemple » ? Les saisies de l’équipe seront conservées.', 'حذف السجلات الموسومة «مثال» فقط؟ ستبقى إدخالات الفريق محفوظة.', 'Delete only records labelled “example”? Team entries will be preserved.', '¿Eliminar solo los registros marcados como ejemplo? Se conservarán las entradas del equipo.'],
    seedDone: ['Exemples ajoutés sans remplacer vos données.', 'أضيفت الأمثلة دون استبدال بياناتك.', 'Examples added without replacing your records.', 'Ejemplos añadidos sin sustituir sus datos.'],
    cleared: ['Exemples supprimés. Les saisies de l’équipe sont conservées.', 'حذفت الأمثلة. بقيت إدخالات الفريق محفوظة.', 'Examples deleted. Team entries were preserved.', 'Ejemplos eliminados. Se conservaron las entradas del equipo.'],
    export: ['Exporter ce registre', 'تصدير هذا السجل', 'Export this register', 'Exportar este registro'],
    import: ['Importer ce registre', 'استيراد هذا السجل', 'Import this register', 'Importar este registro'],
    importConfirm: ['Remplacer ce registre local par le fichier validé ? Les autres sections ne seront pas modifiées.', 'استبدال هذا السجل المحلي بالملف الذي اجتاز التحقق؟ لن تتغير بيانات الأقسام الأخرى.', 'Replace this local register with the validated file? Other sections will not change.', '¿Sustituir este registro local por el archivo validado? Las otras secciones no cambiarán.'],
    invalid: ['Données invalides. Vérifiez les champs, les dates, les liens et les preuves des conditions.', 'البيانات غير صالحة. راجع الحقول والتواريخ والروابط وأدلة شروط القرار.', 'Invalid data. Check fields, dates, links and condition evidence.', 'Datos no válidos. Revise campos, fechas, enlaces y evidencias.'],
    storageError: ['Enregistrement impossible. Votre saisie reste ouverte ; exportez une sauvegarde.', 'تعذر الحفظ. بقي الإدخال مفتوحا؛ صدر نسخة احتياطية.', 'Could not save. Your entry remains open; export a backup.', 'No se pudo guardar. La entrada sigue abierta; exporte una copia.'],
    loadError: ['Le registre local est illisible. Il n’a pas été remplacé. Exportez-le puis importez une sauvegarde valide.', 'تعذرت قراءة السجل المحفوظ على هذا الجهاز، ولم يستبدل. صدره ثم استورد نسخة سليمة.', 'The local register is unreadable and was not overwritten. Export it, then import a valid backup.', 'El registro local no se puede leer y no se ha sustituido. Expórtelo e importe una copia válida.'],
    saved: ['Enregistré sur cet appareil.', 'تم الحفظ على هذا الجهاز.', 'Saved on this device.', 'Guardado en este dispositivo.'],
    imported: ['Registre importé.', 'تم استيراد السجل.', 'Register imported.', 'Registro importado.'],
    search: ['Rechercher un rôle ou une décision…', 'ابحث عن دور أو قرار…', 'Search a role or decision…', 'Buscar un rol o decisión…'],
    all: ['Tous les statuts', 'كل الحالات', 'All statuses', 'Todos los estados'],
    empty: ['Aucun enregistrement dans cette vue.', 'لا توجد سجلات في هذا العرض.', 'No records in this view.', 'No hay registros en esta vista.'],
    edit: ['Modifier', 'تعديل', 'Edit', 'Editar'],
    remove: ['Supprimer', 'حذف', 'Delete', 'Eliminar'],
    deleteConfirm: ['Supprimer cet enregistrement ? Les dossiers qui le citent garderont une référence à une règle supprimée.', 'حذف هذا السجل؟ ستبقى في الملفات المرتبطة إشارة إلى الصلاحية المحذوفة.', 'Delete this record? Linked files will retain a reference to the deleted rule.', '¿Eliminar este registro? Los expedientes vinculados conservarán una referencia a la regla eliminada.'],
    save: ['Enregistrer', 'حفظ', 'Save', 'Guardar'],
    cancel: ['Annuler', 'إلغاء', 'Cancel', 'Cancelar'],
    finishDraft: ['Enregistrez ou annulez le formulaire ouvert avant de consulter un autre dossier.', 'احفظ الإدخال المفتوح أو ألغ التعديل لفتح ملف قرار آخر.', 'Save or cancel the open form before opening another decision file.', 'Guarde o cancele el formulario abierto antes de abrir otro expediente.'],
    decision: ['Décision / engagement', 'القرار أو الالتزام', 'Decision / commitment', 'Decisión / compromiso'],
    proposer: ['Prépare / propose', 'يجهز ويقترح', 'Prepares / proposes', 'Prepara / propone'],
    reviewer: ['Revue technique et financière', 'المراجعة التقنية والمالية', 'Technical and financial review', 'Revisión técnica y financiera'],
    approver: ['Autorité proposée / documentée', 'جهة الاعتماد المقترحة أو الموثقة', 'Suggested / documented authority', 'Autoridad propuesta / documentada'],
    executor: ['Exécute et justifie', 'ينفذ ويوثق', 'Executes and records', 'Ejecuta y documenta'],
    people: ['Les noms Hassan, Faiza et Saadia sont des suggestions de rôles, à confirmer par un mandat. Saisissez les personnes ou fonctions réelles.', 'إسناد الأدوار إلى حسن وفايزة وسعدية مقترح يحتاج إلى تفويض. أدخل أسماء الأشخاص أو الوظائف المعتمدة فعليا.', 'Hassan, Faiza and Saadia are role suggestions that need a mandate. Enter the actual people or positions.', 'Hassan, Faiza y Saadia son sugerencias que requieren un mandato. Introduzca personas o cargos reales.'],
    delegation: ['Délégation et preuve', 'التفويض ودليله', 'Delegation and evidence', 'Delegación y evidencia'],
    limit: ['Limite d’engagement', 'حد الالتزام', 'Commitment limit', 'Límite del compromiso'],
    limitKind: ['Type de limite', 'نوع الحد', 'Limit type', 'Tipo de límite'],
    unset: ['À adopter', 'بانتظار الاعتماد', 'To be adopted', 'Por adoptar'],
    amount: ['Montant total', 'المبلغ الكلي', 'Total amount', 'Importe total'],
    qualitative: ['Condition écrite', 'شرط مكتوب', 'Written condition', 'Condición escrita'],
    currency: ['Devise', 'العملة', 'Currency', 'Moneda'],
    choose: ['À préciser', 'يحدد لاحقا', 'To be specified', 'Por especificar'],
    limitNote: ['Périmètre, exceptions et escalade', 'نطاق التفويض والاستثناءات والإحالة إلى الجهة المختصة', 'Scope, exceptions and escalation', 'Alcance, excepciones y escalado'],
    limitHelp: ['Renseignez l’engagement total du contrat, pas seulement une mensualité. Aucun plafond n’est prérempli.', 'أدخل القيمة الإجمالية للالتزام بموجب العقد، ولا تكتف بالقسط الشهري. تترك الحدود المالية فارغة إلى حين اعتمادها.', 'Use the total contractual commitment, not just a monthly instalment. No financial limits are prefilled.', 'Use el compromiso contractual total, no solo una cuota mensual. No hay límites financieros predefinidos.'],
    start: ['Début de validité', 'بداية سريان التفويض', 'Valid from', 'Válido desde'],
    end: ['Fin de validité', 'نهاية سريان التفويض', 'Valid until', 'Válido hasta'],
    noDate: ['Date non renseignée', 'التاريخ غير مدخل', 'Date not entered', 'Fecha no indicada'],
    evidence: ['Preuve / document / explication', 'الدليل أو المستند أو التوضيح', 'Evidence / document / explanation', 'Evidencia / documento / explicación'],
    evidenceUrl: ['Lien vers la preuve', 'رابط الدليل', 'Evidence link', 'Enlace de evidencia'],
    openEvidence: ['Ouvrir la preuve', 'فتح الدليل', 'Open evidence', 'Abrir evidencia'],
    status: ['Statut déclaré', 'الحالة المسجلة', 'Recorded status', 'Estado registrado'],
    proposed: ['Proposition', 'مقترح', 'Proposed', 'Propuesta'],
    recorded: ['Mandat renseigné', 'تفويض مسجل يدويا', 'Mandate entered', 'Mandato registrado'],
    suspended: ['Suspendu', 'معلق', 'Suspended', 'Suspendido'],
    expired: ['Période terminée', 'انتهت فترة التفويض', 'Validity period ended', 'Periodo finalizado'],
    future: ['Prend effet ultérieurement', 'يبدأ سريانه لاحقا', 'Starts later', 'Entra en vigor después'],
    draft: ['Brouillon', 'مسودة', 'Draft', 'Borrador'],
    needs_data: ['À compléter', 'يحتاج إلى استكمال', 'Needs data', 'Por completar'],
    ready: ['Prêt selon la saisie', 'جاهز بحسب الإدخال', 'Ready according to entry', 'Listo según la entrada'],
    approval_recorded: ['Approbation déclarée localement', 'اعتماد مسجل محليا', 'Approval recorded locally', 'Aprobación registrada localmente'],
    declined: ['Non retenu — déclaration', 'عدم المضي في القرار — مسجل يدويا', 'Declined — recorded', 'Descartado — registrado'],
    titleField: ['Titre du dossier', 'عنوان ملف القرار', 'Decision file title', 'Título del expediente'],
    category: ['Nature du dossier', 'نوع القرار', 'Decision category', 'Tipo de decisión'],
    purchase: ['Achat / financement', 'شراء أو تمويل', 'Purchase / financing', 'Compra / financiación'],
    lease: ['Location / crédit-bail', 'إيجار أو ائتمان إيجاري', 'Lease / finance lease', 'Alquiler / leasing'],
    management: ['Gestion pour un propriétaire', 'إدارة شاحنة مستثمر', 'Investor truck management', 'Gestión para un propietario'],
    shareholder: ['Capital / actionnariat', 'رأس المال والمساهمون', 'Capital / shareholders', 'Capital / accionistas'],
    backhaul: ['Chargement du retour', 'حمولة العودة', 'Return load', 'Carga de retorno'],
    other: ['Autre', 'أخرى', 'Other', 'Otra'],
    owner: ['Responsable du dossier', 'مسؤول ملف القرار', 'File owner', 'Responsable del expediente'],
    targetDate: ['Date de revue souhaitée', 'تاريخ المراجعة المطلوب', 'Target review date', 'Fecha de revisión prevista'],
    summary: ['Objet et options à comparer', 'موضوع القرار والبدائل', 'Purpose and options', 'Objeto y alternativas'],
    rationale: ['Motif de la décision / prochaine action', 'سبب القرار أو الخطوة التالية', 'Decision rationale / next step', 'Motivo / siguiente acción'],
    linkedRule: ['Règle de délégation liée', 'الصلاحية المرتبطة', 'Linked authority rule', 'Regla de facultades vinculada'],
    noRule: ['Aucune règle liée', 'لا توجد صلاحية مرتبطة', 'No linked rule', 'Sin regla vinculada'],
    deletedRule: ['La règle liée n’est plus disponible', 'الصلاحية المرتبطة لم تعد متاحة', 'Linked rule is no longer available', 'La regla vinculada ya no está disponible'],
    gatesTitle: ['Six conditions à documenter', '6 شروط لتجهيز القرار', 'Six conditions to document', 'Seis condiciones por documentar'],
    gatesHelp: ['Un cas public ne prouve pas la situation de votre entreprise. Chaque condition satisfaite ou non satisfaite doit avoir sa propre preuve.', 'الحالة المنشورة لا تثبت وضع شركتك. لكل شرط متحقق أو غير متحقق دليل يخص القرار نفسه.', 'A published case does not prove your company’s position. Each met or failed condition needs its own evidence.', 'Un caso publicado no demuestra la situación de su empresa. Cada condición cumplida o fallida necesita evidencia propia.'],
    demand: ['Demande', 'الطلب', 'Demand', 'Demanda'],
    margin: ['Marge du cycle', 'هامش دورة النقل', 'Cycle margin', 'Margen del ciclo'],
    cash: ['Trésorerie', 'السيولة', 'Cash flow', 'Tesorería'],
    permits: ['Autorisations', 'التصاريح', 'Permits', 'Autorizaciones'],
    contract: ['Contrat', 'العقد', 'Contract', 'Contrato'],
    authority: ['Pouvoir de décision', 'صلاحية الاعتماد', 'Approval authority', 'Facultad de aprobación'],
    demandHelp: ['Commandes, dates, capacité requise et confirmation client.', 'طلبات النقل وتواريخها والقدرة اللازمة لتنفيذها وتأكيد الزبون.', 'Orders, dates, required capacity and customer confirmation.', 'Pedidos, fechas, capacidad y confirmación del cliente.'],
    marginHelp: ['Coût du cycle complet, retour vide et variantes.', 'مصاريف دورة النقل كاملة، مع مقارنة العودة دون حمولة بالبدائل.', 'Full-cycle costs, empty return and alternatives.', 'Costes del ciclo completo, retorno vacío y alternativas.'],
    cashHelp: ['Encaissements, paiements, financement et scénario défavorable.', 'التحصيل والأداء والتمويل، واختبار أثر تراجع النتائج.', 'Collections, payments, financing and a downside case.', 'Cobros, pagos, financiación y escenario adverso.'],
    permitsHelp: ['Transporteur, véhicule, pays, assurance et droit d’usage.', 'الناقل والمركبة والبلدان والتأمين وحق الاستعمال.', 'Carrier, vehicle, countries, insurance and right of use.', 'Transportista, vehículo, países, seguro y derecho de uso.'],
    contractHelp: ['Coûts, pertes, entretien, paiement, sortie et parties liées.', 'المصاريف والخسائر والصيانة والأداء وإنهاء العقد والأطراف ذات العلاقة.', 'Costs, losses, maintenance, payment, exit and related parties.', 'Costes, pérdidas, mantenimiento, pago, salida y partes vinculadas.'],
    authorityHelp: ['Statuts, mandat, signataire et autorisation compétente.', 'النظام الأساسي والتفويض وصاحب التوقيع والجهة المختصة.', 'Articles, mandate, signatory and competent approval.', 'Estatutos, mandato, firmante y aprobación competente.'],
    unknown: ['À vérifier', 'بحاجة إلى التحقق', 'Unknown', 'Por verificar'],
    met: ['Satisfaite — saisie', 'متحقق — بحسب الإدخال', 'Met — recorded', 'Cumplida — registrada'],
    failed: ['Non satisfaite', 'غير متحقق', 'Not met', 'No cumplida'],
    conditionCount: ['conditions documentées', 'شروط مرفقة بأدلة مسجلة', 'conditions documented', 'condiciones documentadas'],
    readyHelp: ['« Prêt » nécessite six conditions satisfaites avec preuves. Cela reste un dossier local, pas une autorisation de signer.', 'تتطلب حالة «جاهز» استيفاء الشروط الستة وإرفاق أدلتها. يبقى الملف محفوظا على هذا الجهاز، ولا يمنح صلاحية التوقيع.', '“Ready” requires all six conditions met with evidence. It remains a local file, not permission to sign.', '«Listo» requiere las seis condiciones cumplidas con evidencia. Sigue siendo un expediente local, no una facultad para firmar.'],
    readyError: ['Complétez les six conditions avec leurs preuves avant de choisir ce statut.', 'استكمل الشروط الستة وأدلتها قبل اختيار هذه الحالة.', 'Complete all six conditions and their evidence before using this status.', 'Complete las seis condiciones y sus evidencias antes de usar este estado.'],
    mandateError: ['Pour enregistrer un mandat, indiquez les quatre rôles, la date de début et une preuve.', 'لتسجيل التفويض، أدخل الأدوار الأربعة وتاريخ السريان والمستند المؤيد.', 'To record a mandate, enter all four roles, the start date and evidence.', 'Para registrar un mandato, indique los cuatro roles, la fecha de inicio y una evidencia.'],
    approvalHelp: ['Pour enregistrer une approbation déclarée, précisez le signataire, la date et la pièce justificative.', 'لتسجيل اعتماد يدوي، حدد اسم صاحب الاعتماد والتاريخ والمستند المؤيد.', 'To record a declared approval, enter the signatory, date and supporting evidence.', 'Para registrar una aprobación declarada, indique firmante, fecha y documento justificativo.'],
    signatory: ['Approbateur déclaré', 'اسم صاحب الاعتماد المسجل', 'Recorded approver', 'Aprobador declarado'],
    signedDate: ['Date de l’approbation déclarée', 'تاريخ الاعتماد المسجل', 'Recorded approval date', 'Fecha de aprobación declarada'],
    approvalEvidence: ['Référence / preuve de l’approbation', 'مرجع أو دليل الاعتماد', 'Approval reference / evidence', 'Referencia / evidencia de aprobación'],
    keepDemo: ['Conserver l’étiquette exemple', 'الاحتفاظ بوسم «مثال»', 'Keep the example label', 'Mantener etiqueta de ejemplo'],
    keepDemoHelp: ['Décochez seulement lorsque vous remplacez cet exemple par votre dossier réel. « Supprimer les exemples » conservera alors cette saisie.', 'أزل العلامة فقط عند تحويل المثال إلى ملفك الفعلي. سيحافظ أمر «حذف الأمثلة» على هذا الإدخال.', 'Untick only when replacing this example with your actual file. “Delete examples” will then preserve it.', 'Desmarque solo al convertir el ejemplo en un expediente real. «Eliminar ejemplos» conservará esa entrada.'],
    context: ['Contexte et source', 'السياق والمصدر', 'Context and source', 'Contexto y fuente'],
    sourceLabel: ['Nom de la source', 'اسم المصدر', 'Source name', 'Nombre de la fuente'],
    sourceUrl: ['Lien de la source', 'رابط المصدر', 'Source link', 'Enlace de la fuente'],
    provenance: ['Ce que la source établit / ce qui est proposé', 'ما يثبته المصدر وما يبقى مقترحا', 'What the source proves / what is proposed', 'Qué acredita la fuente / qué se propone'],
    sourceOpen: ['Consulter la source', 'فتح المصدر', 'Open source', 'Consultar fuente'],
    noEvidence: ['Preuve à ajouter', 'الدليل مطلوب', 'Evidence needed', 'Falta evidencia'],
    details: ['Voir les preuves et le contexte', 'عرض الأدلة والسياق', 'View evidence and context', 'Ver evidencias y contexto'],
    legalTitle: ['Références pour la délégation et les contrats', 'مراجع التفويض والعقود', 'Authority and contract references', 'Referencias de facultades y contratos'],
    legalSas: ['SAS marocaine : la forme juridique et les statuts déterminent les organes et les pouvoirs. Une limite saisie ici ne modifie pas les pouvoirs opposables aux tiers.', 'شركة الأسهم المبسطة المغربية: الشكل القانوني والنظام الأساسي يحددان أجهزة الشركة والصلاحيات. تسجيل حد هنا لا يغير سلطة التمثيل تجاه الغير.', 'Moroccan SAS: the legal form and articles determine corporate bodies and powers. A limit entered here does not change representation powers toward third parties.', 'SAS marroquí: la forma y los estatutos determinan órganos y facultades. Un límite aquí no cambia los poderes de representación frente a terceros.'],
    legalTransport: ['Pour un véhicule appartenant à un investisseur, vérifier le transporteur, le titre d’usage, les autorisations, l’assurance et les accords du financeur applicables.', 'عند تشغيل شاحنة يملكها مستثمر، تراجع صفة الناقل وسند استعمال المركبة والتصاريح والتأمين وموافقات الممول المطلوبة.', 'For an investor-owned vehicle, verify the carrier, right of use, permits, insurance and applicable financier approvals.', 'Para un vehículo de un inversor, verifique transportista, título de uso, autorizaciones, seguro y consentimientos del financiador.'],
    conflict: ['Parties liées : déclarer la relation, faire revoir les conditions de façon indépendante et identifier l’autorité compétente avant l’engagement.', 'عند التعامل مع طرف ذي علاقة، يفصح عن العلاقة وتراجع الشروط بصورة مستقلة وتحدد جهة الاعتماد المختصة قبل الالتزام.', 'Related parties: disclose the relationship, obtain independent review of terms and identify the competent approver before committing.', 'Partes vinculadas: declare la relación, revise las condiciones de forma independiente e identifique la autoridad competente antes del compromiso.'],
    from: ['Du', 'من', 'From', 'Desde'],
    to: ['au', 'إلى', 'to', 'hasta'],
    actions: ['Actions', 'الإجراءات', 'Actions', 'Acciones'],
    updated: ['Mis à jour', 'آخر تعديل', 'Updated', 'Actualizado'],
    actualNote: ['dont saisies de l’équipe', 'منها إدخالات الفريق', 'team entries', 'entradas del equipo']
  };

  const tr = (fr, ar, en, es) => ({ fr, ar, en, es });
  function language() { return typeof lang !== 'undefined' && LANGS.includes(lang) ? lang : (LANGS.includes(document.documentElement.lang) ? document.documentElement.lang : 'fr'); }
  function words(key) { const a = dict[key] || [key, key, key, key]; return typeof q === 'function' ? q(...a) : a[LANGS.indexOf(language())]; }
  function text(value) { return typeof value === 'string' ? value : value && typeof value === 'object' ? value[language()] || value.fr || '' : ''; }
  const html = value => String(value == null ? '' : value).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const copy = value => JSON.parse(JSON.stringify(value));
  const now = () => new Date().toISOString();
  const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`; };
  const uid = prefix => `${prefix}-${global.crypto && global.crypto.randomUUID ? global.crypto.randomUUID() : `${Date.now()}-${Math.random().toString(36).slice(2, 11)}`}`;
  const plain = v => !!v && typeof v === 'object' && !Array.isArray(v) && Object.keys(v).every(k => !['__proto__', 'constructor', 'prototype'].includes(k));
  const isText = v => typeof v === 'string' ? v.length <= 6000 : plain(v) && Object.keys(v).length === 4 && LANGS.every(k => typeof v[k] === 'string' && v[k].length <= 6000);
  const hasText = v => isText(v) && (typeof v === 'string' ? v.trim().length > 0 : LANGS.some(k => v[k].trim().length > 0));
  const validUrl = v => { if (typeof v !== 'string' || v.length > 3000) return false; if (!v) return true; try { const u = new URL(v); return ['https:', 'http:'].includes(u.protocol) && !u.username && !u.password; } catch { return false; } };
  const validDate = v => typeof v === 'string' && (!v || /^\d{4}-\d{2}-\d{2}$/.test(v) && Number.isFinite(Date.parse(`${v}T12:00:00Z`)) && new Date(`${v}T12:00:00Z`).toISOString().slice(0, 10) === v);
  const validStamp = v => typeof v === 'string' && /^\d{4}-\d{2}-\d{2}T/.test(v) && Number.isFinite(Date.parse(v));
  const keysOnly = (v, keys) => plain(v) && Object.keys(v).length === keys.length && keys.every(k => Object.prototype.hasOwnProperty.call(v, k));
  const commonKeys = ['id', 'demo', 'sourceLabel', 'sourceUrl', 'provenance', 'createdAt', 'updatedAt'];
  const ruleKeys = [...commonKeys, 'decision', 'proposer', 'reviewer', 'approver', 'executor', 'limitKind', 'limit', 'currency', 'limitNote', 'startDate', 'endDate', 'evidence', 'evidenceUrl', 'status'];
  const decisionKeys = [...commonKeys, 'title', 'category', 'owner', 'targetDate', 'summary', 'rationale', 'matrixId', 'status', 'signatory', 'signedDate', 'approvalEvidence', 'approvalUrl', 'gates'];
  function commonValid(v) {
    return typeof v.id === 'string' && /^[a-zA-Z0-9-]{1,100}$/.test(v.id) && typeof v.demo === 'boolean' && isText(v.sourceLabel) && isText(v.provenance) && validUrl(v.sourceUrl) && validStamp(v.createdAt) && validStamp(v.updatedAt);
  }
  function ruleValid(v) {
    if (!keysOnly(v, ruleKeys) || !commonValid(v) || !['decision', 'proposer', 'reviewer', 'approver', 'executor', 'limitNote', 'evidence'].every(k => isText(v[k])) || !hasText(v.decision)) return false;
    if (!RULE_STATUS.includes(v.status) || !['unset', 'amount', 'qualitative'].includes(v.limitKind) || !['', 'MAD', 'EUR'].includes(v.currency) || typeof v.limit !== 'string' || v.limit.length > 30 || !validUrl(v.evidenceUrl)) return false;
    if (!validDate(v.startDate) || !validDate(v.endDate) || v.startDate && v.endDate && v.endDate < v.startDate) return false;
    if (v.limitKind === 'amount' && (!/^(?:\d+\.?\d*|\.\d+)$/.test(v.limit) || !Number.isFinite(Number(v.limit)) || Number(v.limit) < 0 || !v.currency)) return false;
    if (v.limitKind !== 'amount' && (v.limit !== '' || v.currency !== '')) return false;
    if (v.limitKind === 'qualitative' && !hasText(v.limitNote)) return false;
    if (v.status === 'recorded' && (!['proposer', 'reviewer', 'approver', 'executor'].every(k => hasText(v[k])) || !v.startDate || !(hasText(v.evidence) || v.evidenceUrl))) return false;
    return true;
  }
  function gatesValid(gates) {
    return keysOnly(gates, GATES) && GATES.every(k => keysOnly(gates[k], ['status', 'evidence', 'url']) && ['unknown', 'met', 'failed'].includes(gates[k].status) && isText(gates[k].evidence) && validUrl(gates[k].url) && (gates[k].status === 'unknown' || hasText(gates[k].evidence) || gates[k].url));
  }
  const complete = d => GATES.every(k => d.gates[k].status === 'met' && (hasText(d.gates[k].evidence) || d.gates[k].url));
  function decisionValid(v) {
    if (!keysOnly(v, decisionKeys) || !commonValid(v) || !['title', 'owner', 'summary', 'rationale', 'signatory', 'approvalEvidence'].every(k => isText(v[k])) || !hasText(v.title)) return false;
    if (!CATEGORY.includes(v.category) || !DECISION_STATUS.includes(v.status) || !validDate(v.targetDate) || !validDate(v.signedDate) || !validUrl(v.approvalUrl) || typeof v.matrixId !== 'string' || v.matrixId && !/^[a-zA-Z0-9-]{1,100}$/.test(v.matrixId) || !gatesValid(v.gates)) return false;
    if (['ready', 'approval_recorded'].includes(v.status) && !complete(v)) return false;
    if (v.status === 'approval_recorded' && (!hasText(v.signatory) || !v.signedDate || !(hasText(v.approvalEvidence) || v.approvalUrl))) return false;
    return true;
  }
  function validate(v) {
    if (!keysOnly(v, ['version', 'matrix', 'decisions']) || v.version !== 1 || !Array.isArray(v.matrix) || !Array.isArray(v.decisions) || v.matrix.length > 2000 || v.decisions.length > 2000) return false;
    if (!v.matrix.every(ruleValid) || !v.decisions.every(decisionValid)) return false;
    const ids = [...v.matrix, ...v.decisions].map(r => r.id);
    return new Set(ids).size === ids.length;
  }
  const common = (id, demo = false) => ({ id, demo, sourceLabel: '', sourceUrl: '', provenance: '', createdAt: now(), updatedAt: now() });
  const newRule = (id = uid('rule'), demo = false) => ({ ...common(id, demo), decision: '', proposer: '', reviewer: '', approver: '', executor: '', limitKind: 'unset', limit: '', currency: '', limitNote: '', startDate: '', endDate: '', evidence: '', evidenceUrl: '', status: 'proposed' });
  const newDecision = (id = uid('decision'), demo = false) => ({ ...common(id, demo), title: '', category: 'other', owner: '', targetDate: '', summary: '', rationale: '', matrixId: '', status: 'draft', signatory: '', signedDate: '', approvalEvidence: '', approvalUrl: '', gates: Object.fromEntries(GATES.map(k => [k, { status: 'unknown', evidence: '', url: '' }])) });

  const JANOU = 'https://ebrdgeff.com/morocco/fr/projects/new-refrigeration-equipment-for-a-sme-specialized-in-international-transport/';
  const TRANSUNIVERSE = 'https://www.transuniverse.be/fr/pays-sous-les-projecteurs-le-maroc/';
  const SOURCES = {
    sas: 'https://adala.justice.gov.ma/api/uploads/2024/09/05/%D9%82%D8%A7%D9%86%D9%88%D9%86%20%D8%B1%D9%82%D9%85%205.96%20%20%D8%A8%D8%AA%D9%86%D9%81%D9%8A%D8%B0%20%D8%A7%D9%84%D8%B8%D9%87%D9%8A%D8%B1%20%D8%A7%D9%84%D8%B4%D8%B1%D9%8A%D9%81%20%D8%B1%D9%82%D9%85%201.97.49%20%D8%AD%D8%AF-1725528580192.pdf#page=18',
    transport: 'https://adala.justice.gov.ma/api/uploads/2025/02/10/%D8%B8%D9%87%D9%8A%D8%B1%20%D8%B4%D8%B1%D9%8A%D9%81%20%D8%B1%D9%82%D9%85%201.63.260%20%D8%A8%D8%B4%D8%A3%D9%86%20%D8%A7%D9%84%D9%86%D9%82%D9%84%20%D8%A8%D9%88%D8%A7%D8%B3%D8%B7%D8%A9%20%D8%A7%D9%84%D8%B3%D9%8A%D8%A7%D8%B1%D8%A7%D8%AA%D8%8C%20%D8%B9%D8%A8%D8%B1%20%D8%A7%D9%84%D8%B7%D8%B1%D9%82-1739199172053.pdf#page=3',
    decree: 'https://adala.justice.gov.ma/api/uploads/2025/06/17/%D9%85%D8%B1%D8%B3%D9%88%D9%85%20%D8%B1%D9%82%D9%85%202.03.169%20%D9%8A%D8%AA%D8%B9%D9%84%D9%82%20%D8%A8%D9%86%D9%82%D9%84%20%D8%A7%D9%84%D8%A8%D8%B6%D8%A7%D8%A6%D8%B9%20%D8%B9%D8%A8%D8%B1%20%D8%A7%D9%84%D8%B7%D8%B1%D9%82%20%D9%84%D8%AD%D8%B3%D8%A7%D8%A8%20%D8%A7%D9%84%D8%BA%D9%8A%D8%B1%20%D8%A3%D9%88%20%D9%84%D9%84%D8%AD%D8%B3%D8%A7%D8%A8%20%D8%A7%D9%84%D8%AE%D8%A7%D8%B5-1750170183507.pdf#page=3'
  };
  function samples() {
    const acquisition = Object.assign(newRule('gov-demo-rule-purchase', true), {
      decision: tr('Financer un équipement frigorifique', 'تمويل تجهيز نقل مبرد', 'Finance refrigerated equipment', 'Financiar equipo frigorífico'),
      proposer: tr('Exploitation — rôle proposé', 'التشغيل — دور مقترح', 'Operations — suggested role', 'Operaciones — rol propuesto'),
      reviewer: tr('Technique + Saadia / finance — à confirmer', 'المسؤول التقني + سعدية / المالية — للتأكيد', 'Technical + Saadia / finance — to confirm', 'Técnico + Saadia / finanzas — por confirmar'),
      approver: tr('Hassan ou organe compétent, selon mandat', 'حسن أو الجهة المختصة بحسب التفويض', 'Hassan or competent body, subject to mandate', 'Hassan u órgano competente, según mandato'),
      executor: tr('Signataire habilité + réception technique', 'المفوض بالتوقيع + الاستلام التقني', 'Authorised signatory + technical acceptance', 'Firmante facultado + recepción técnica'),
      limitNote: tr('Engagement total, garanties et trésorerie à examiner.', 'يراجع الالتزام الكلي والضمانات والسيولة.', 'Review total commitment, guarantees and cash flow.', 'Revisar compromiso total, garantías y tesorería.'),
      sourceLabel: 'GEFF / BERD — JANOU TRANSPORT', sourceUrl: JANOU,
      provenance: tr('Cas publié le 4 octobre 2022 : 10 remorques et 10 groupes frigorifiques, financés via Sogelease. La procédure et les rôles ci-dessus sont proposés, pas ceux publiés de JANOU.', 'حالة منشورة في 4 أكتوبر 2022: 10 مقطورات و10 وحدات تبريد بتمويل عبر Sogelease. الأدوار والإجراءات هنا مقترحة، وليست صلاحيات منشورة لشركة JANOU.', 'Case published 4 October 2022: 10 trailers and 10 refrigeration units financed through Sogelease. Roles and procedure here are suggestions, not JANOU’s published authority matrix.', 'Caso publicado el 4 de octubre de 2022: 10 remolques y 10 unidades frigoríficas financiados mediante Sogelease. Los roles y el proceso son propuestas, no facultades publicadas de JANOU.')
    });
    const investor = Object.assign(newRule('gov-demo-rule-investor', true), {
      decision: tr('Contrat de gestion d’un camion d’investisseur', 'عقد إدارة شاحنة مستثمر', 'Investor-owned truck management contract', 'Contrato de gestión de un camión de inversor'),
      proposer: tr('Direction + exploitation', 'الإدارة والتشغيل', 'Management + operations', 'Dirección + operaciones'),
      reviewer: tr('Finance + conseil juridique + technique', 'المالية والمراجع القانوني والتقني', 'Finance + legal + technical review', 'Revisión financiera + jurídica + técnica'),
      approver: tr('Autorité compétente à documenter', 'الجهة المختصة — يوثق تفويضها', 'Competent authority to be documented', 'Autoridad competente por documentar'),
      executor: tr('Signataire habilité + responsable du contrat', 'المفوض بالتوقيع ومسؤول العقد', 'Authorised signatory + contract owner', 'Firmante facultado + responsable del contrato'),
      limitNote: tr('Propriété, frais, pertes, avances, sortie et parties liées à définir.', 'تحدد الملكية والمصاريف والخسائر والسلف وشروط إنهاء العقد والأطراف ذات العلاقة.', 'Define ownership, costs, losses, advances, exit and related parties.', 'Definir propiedad, costes, pérdidas, anticipos, salida y partes vinculadas.'),
      sourceLabel: tr('Proposition de l’utilisateur — 2 décembre 2026', 'مقترح المستخدم — 2 ديسمبر 2026', 'User proposal — 2 December 2026', 'Propuesta del usuario — 2 de diciembre de 2026'),
      provenance: tr('Modèle proposé pour étude. Aucun investisseur, contrat signé ou rendement n’est confirmé.', 'نموذج مقترح للدراسة. لا يوجد في المثال مستثمر أو عقد موقع أو عائد مؤكد.', 'Proposed model for study. No investor, signed contract or return is confirmed in this example.', 'Modelo propuesto para estudio. El ejemplo no confirma inversor, contrato firmado ni rentabilidad.')
    });
    const backhaul = Object.assign(newRule('gov-demo-rule-backhaul', true), {
      decision: tr('Attente ou groupage pour un retour au Maroc', 'انتظار أو تجميع حمولة عودة إلى المغرب', 'Wait or consolidate a return load to Morocco', 'Esperar o agrupar una carga de retorno a Marruecos'),
      proposer: tr('Coordination transport / Faiza — à confirmer', 'تنسيق النقل / فايزة — للتأكيد', 'Dispatch / Faiza — to confirm', 'Coordinación / Faiza — por confirmar'),
      reviewer: tr('Exploitation + finance', 'التشغيل والمالية', 'Operations + finance', 'Operaciones + finanzas'),
      approver: tr('Hassan ou délégataire selon le mandat', 'حسن أو صاحب التفويض المعتمد', 'Hassan or documented delegate', 'Hassan o delegado documentado'),
      executor: tr('Coordinateur transport', 'منسق النقل', 'Transport coordinator', 'Coordinador de transporte'),
      limitNote: tr('Marge du cycle, attente, échéance suivante et droit de transport.', 'هامش دورة النقل ومدة الانتظار وموعد الرحلة التالية وحق ممارسة النقل.', 'Cycle margin, waiting time, next trip and transport entitlement.', 'Margen del ciclo, espera, siguiente viaje y habilitación de transporte.'),
      sourceLabel: 'Transuniverse — Maroc', sourceUrl: TRANSUNIVERSE,
      provenance: tr('Pratique publiée : chargement partiel à Wondelgem puis complément à Paris ou Valence, en France. Ce n’est pas une offre de fret disponible ni une autorisation pour MA France Trans.', 'ممارسة منشورة: تحميل جزئي في Wondelgem ثم استكمال الحمولة في باريس أو Valence بفرنسا. لا يثبت المثال توفر حمولة أو تصريح نقل لشركة MA France Trans.', 'Published practice: partial loading in Wondelgem, topped up in Paris or Valence, France. This is not available freight or an authorisation for MA France Trans.', 'Práctica publicada: carga parcial en Wondelgem y complemento en París o Valence, Francia. No es una oferta disponible ni una autorización para MA France Trans.')
    });
    const d1 = Object.assign(newDecision('gov-demo-decision-purchase', true), {
      title: tr('Étudier un financement frigorifique — cas JANOU', 'دراسة تمويل تجهيز مبرد — حالة JANOU', 'Study reefer equipment finance — JANOU case', 'Estudiar financiación frigorífica — caso JANOU'),
      category: 'purchase', matrixId: acquisition.id,
      summary: tr('Comparer les structures possibles à partir d’un cas publié. Les besoins, prix et conditions de MA France Trans restent à saisir.', 'مقارنة طرق التوسع بالاستناد إلى حالة منشورة. يلزم إدخال احتياجات MA France Trans والأسعار وشروط التمويل الخاصة بها.', 'Compare possible structures using a published case. MA France Trans needs, prices and financing terms still need entry.', 'Comparar estructuras usando un caso publicado. Faltan necesidades, precios y condiciones de MA France Trans.'),
      sourceLabel: acquisition.sourceLabel, sourceUrl: JANOU,
      provenance: tr('JANOU : lot historique de 10 remorques et 10 groupes, 533 000 EUR au total. Ce montant n’est ni le prix d’un tracteur, ni un seuil d’approbation, ni un devis pour MA France Trans. Aucun taux ou échéancier n’a été transposé.', 'JANOU: مجموعة تجهيزات وردت في حالة تاريخية، تضم 10 مقطورات و10 وحدات تبريد بإجمالي 533,000 EUR. هذا المبلغ ليس ثمن جرار أو حد صلاحية أو عرض ثمن لشركة MA France Trans. لم تدرج نسب تمويل أو مبالغ أقساط.', 'JANOU: historical package of 10 trailers and 10 refrigeration units, EUR 533,000 total. This is not a tractor price, approval limit or MA France Trans quote. No interest rate or repayment schedule has been inferred.', 'JANOU: lote histórico de 10 remolques y 10 equipos frigoríficos, 533.000 EUR en total. No es precio de tractor, límite de facultades ni presupuesto para MA France Trans. No se han inferido tipos ni cuotas.')
    });
    const d2 = Object.assign(newDecision('gov-demo-decision-investor', true), {
      title: tr('Définir le contrat d’un camion appartenant à un tiers', 'تحديد عقد شاحنة مملوكة للغير', 'Define an investor-owned truck contract', 'Definir un contrato de camión de tercero'),
      category: 'management', matrixId: investor.id,
      summary: tr('Comparer location fixe, gestion rémunérée et partage variable. Distinguer le propriétaire du camion d’un associé de la société.', 'مقارنة الإيجار الثابت والإدارة بأجر والعائد المتغير، مع التمييز بين ملكية الشاحنة وامتلاك حصة في الشركة.', 'Compare fixed rent, management fees and variable sharing. Truck ownership is distinct from company equity.', 'Comparar alquiler fijo, honorarios de gestión y reparto variable. La propiedad del camión es distinta del capital social.'),
      sourceLabel: investor.sourceLabel, provenance: investor.provenance
    });
    const d3 = Object.assign(newDecision('gov-demo-decision-backhaul', true), {
      title: tr('Arbitrer attente et groupage de retour', 'المفاضلة بين الانتظار وتجميع العودة', 'Compare waiting and return consolidation', 'Comparar espera y agrupación de retorno'),
      category: 'backhaul', matrixId: backhaul.id,
      summary: tr('Vérifier charge réelle, marge du cycle et dates avant de retenir une attente. Le cas Transuniverse illustre la méthode ; les paramètres de notre trajet sont inconnus.', 'التحقق من توفر الحمولة وهامش دورة النقل والتواريخ قبل اختيار الانتظار. توضح حالة Transuniverse طريقة العمل؛ أما بيانات رحلتنا فلم تدخل بعد.', 'Check an actual load, full-cycle margin and dates before choosing to wait. Transuniverse illustrates the method; our trip inputs are unknown.', 'Verificar carga real, margen del ciclo y fechas antes de esperar. Transuniverse ilustra el método; faltan los datos de nuestro viaje.'),
      sourceLabel: backhaul.sourceLabel, sourceUrl: TRANSUNIVERSE, provenance: backhaul.provenance
    });
    return { version: 1, matrix: [acquisition, investor, backhaul], decisions: [d1, d2, d3] };
  }

  let state = { version: 1, matrix: [], decisions: [] };
  let loadIssue = false, storageIssue = false, rawUnreadable = '', view = 'matrix', search = '', statusFilter = '', editing = null, message = '';
  try {
    const raw = global.localStorage.getItem(KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw);
      if (!validate(parsed)) throw new Error('invalid');
      state = parsed;
    } else {
      state = samples();
      try { global.localStorage.setItem(KEY, JSON.stringify(state)); } catch { storageIssue = true; }
    }
  } catch {
    loadIssue = true;
    try { rawUnreadable = global.localStorage.getItem(KEY) || ''; } catch { loadIssue = false; storageIssue = true; state = samples(); }
  }

  function stats() {
    return { matrix: state.matrix.length, decisions: state.decisions.length, demoRecords: [...state.matrix, ...state.decisions].filter(r => r.demo).length, ready: state.decisions.filter(complete).length, needsData: state.decisions.filter(d => !complete(d)).length, realMatrix: state.matrix.filter(r => !r.demo).length, realDecisions: state.decisions.filter(r => !r.demo).length };
  }
  function persist(next, recovering = false) {
    if (!validate(next) || loadIssue && !recovering) return false;
    try { global.localStorage.setItem(KEY, JSON.stringify(next)); } catch { storageIssue = true; return false; }
    state = next; loadIssue = false; storageIssue = false; rawUnreadable = ''; return true;
  }
  function importData(obj) {
    if (!validate(obj) || !persist(copy(obj), true)) return false;
    editing = null; message = 'imported'; refresh(); return true;
  }
  const exportData = () => copy(state);
  const button = (label, action, id = '', cls = 'secondary') => `<button type="button" class="${cls}" data-gov-action="${action}"${id ? ` data-id="${html(id)}"` : ''}>${html(label)}</button>`;
  const link = (url, label) => validUrl(url) && url ? `<a href="${html(url)}" target="_blank" rel="noopener noreferrer">${html(label)} <span aria-hidden="true">↗</span></a>` : '';
  const badge = r => `<span class="gov__badge ${r.demo ? 'gov__badge--demo' : 'gov__badge--actual'}">${html(words(r.demo ? 'demo' : 'actual'))}</span>`;
  const statusBadge = s => `<span class="gov__status gov__status--${s}">${html(words(s))}</span>`;
  const evidenceSummary = (value, url) => hasText(value) ? text(value) : url ? '' : words('noEvidence');
  function dateLabel(d) { return d ? `<bdi>${html(d)}</bdi>` : `<span class="gov__muted">${html(words('noDate'))}</span>`; }
  function ruleLimit(r) {
    if (r.limitKind === 'amount') return `<bdi class="gov__amount">${new Intl.NumberFormat('en', { maximumFractionDigits: 8 }).format(Number(r.limit))} ${html(r.currency)}</bdi>`;
    return `<span class="gov__muted">${html(words(r.limitKind))}</span>`;
  }
  function context(r) {
    return `<div class="gov__context"><strong>${html(words('context'))}</strong>${hasText(r.provenance) ? `<p>${html(text(r.provenance))}</p>` : ''}${hasText(r.sourceLabel) ? `<p>${html(text(r.sourceLabel))}</p>` : ''}${link(r.sourceUrl, words('sourceOpen'))}</div>`;
  }
  function ruleRow(r) {
    const extra = r.status === 'recorded' && r.endDate && r.endDate < today() ? 'expired' : r.status === 'recorded' && r.startDate > today() ? 'future' : '';
    return `<tr><td data-label="${html(words('decision'))}"><strong>${html(text(r.decision))}</strong><div class="gov__badges">${badge(r)}${statusBadge(r.status)}${extra ? statusBadge(extra) : ''}</div></td><td data-label="${html(words('proposer'))}">${html(text(r.proposer)) || '—'}</td><td data-label="${html(words('reviewer'))}">${html(text(r.reviewer)) || '—'}</td><td data-label="${html(words('approver'))}">${html(text(r.approver)) || '—'}</td><td data-label="${html(words('executor'))}">${html(text(r.executor)) || '—'}</td><td data-label="${html(words('limit'))}">${ruleLimit(r)}${hasText(r.limitNote) ? `<p class="gov__small">${html(text(r.limitNote))}</p>` : ''}<details><summary>${html(words('delegation'))}</summary><p>${html(words('from'))} ${dateLabel(r.startDate)} ${html(words('to'))} ${dateLabel(r.endDate)}</p><p>${html(evidenceSummary(r.evidence, r.evidenceUrl))}</p>${link(r.evidenceUrl, words('openEvidence'))}${context(r)}</details></td><td data-label="${html(words('actions'))}"><div class="gov__row-actions">${button(words('edit'), 'edit-rule', r.id)}${button(words('remove'), 'delete-rule', r.id, 'danger')}</div></td></tr>`;
  }
  function gateFlow(d) {
    return `<ol class="gov__flow" aria-label="${html(words('gatesTitle'))}">${GATES.map((k, i) => `<li class="gov__step gov__step--${d.gates[k].status}"><span class="gov__step-number">${i + 1}</span><strong>${html(words(k))}</strong><small>${html(words(d.gates[k].status))}</small></li>`).join('')}</ol>`;
  }
  function decisionCard(d) {
    const count = GATES.filter(k => d.gates[k].status === 'met').length, rule = state.matrix.find(r => r.id === d.matrixId);
    return `<article class="gov__decision"><div class="gov__decision-head"><div><div class="gov__badges">${badge(d)}${statusBadge(d.status)}<span class="gov__muted">${html(words(d.category))}</span></div><h3>${html(text(d.title))}</h3></div><span class="gov__completion"><b>${count}/6</b><small>${html(words('conditionCount'))}</small></span></div>${hasText(d.summary) ? `<p>${html(text(d.summary))}</p>` : ''}<div class="gov__metadata"><span>${html(words('owner'))}: <strong>${html(text(d.owner)) || html(words('choose'))}</strong></span><span>${html(words('targetDate'))}: ${dateLabel(d.targetDate)}</span></div>${gateFlow(d)}<details><summary>${html(words('details'))}</summary><div class="gov__evidence-grid">${GATES.map(k => `<div><h4>${html(words(k))} ${statusBadge(d.gates[k].status)}</h4><p>${html(evidenceSummary(d.gates[k].evidence, d.gates[k].url))}</p>${link(d.gates[k].url, words('openEvidence'))}</div>`).join('')}</div><p><strong>${html(words('linkedRule'))}:</strong> ${d.matrixId ? html(rule ? text(rule.decision) : words('deletedRule')) : html(words('noRule'))}</p>${hasText(d.rationale) ? `<p><strong>${html(words('rationale'))}:</strong> ${html(text(d.rationale))}</p>` : ''}${d.status === 'approval_recorded' ? `<div class="gov__local-approval"><strong>${html(words('approval_recorded'))}</strong><p>${html(text(d.signatory))} · ${dateLabel(d.signedDate)}</p><p>${html(text(d.approvalEvidence))}</p>${link(d.approvalUrl, words('openEvidence'))}</div>` : ''}${context(d)}</details><div class="gov__decision-foot"><span class="gov__small">${html(words('updated'))}: <bdi>${html(d.updatedAt.slice(0, 10))}</bdi></span><div class="gov__row-actions">${button(words('edit'), 'edit-decision', d.id)}${button(words('remove'), 'delete-decision', d.id, 'danger')}</div></div></article>`;
  }
  function matches(r) {
    if (statusFilter && r.status !== statusFilter) return false;
    const searchable = JSON.stringify(r).toLocaleLowerCase();
    return !search || searchable.includes(search.toLocaleLowerCase());
  }
  function list() {
    const rows = state[view].filter(matches);
    if (!rows.length) return `<div class="gov__empty">${html(words('empty'))}</div>`;
    if (view === 'decisions') return `<div class="gov__decision-list">${rows.map(decisionCard).join('')}</div>`;
    return `<div class="gov__table-wrap" tabindex="0" role="region" aria-label="${html(words('matrix'))}"><table class="gov__table"><thead><tr>${['decision', 'proposer', 'reviewer', 'approver', 'executor', 'limit', 'actions'].map(k => `<th scope="col">${html(words(k))}</th>`).join('')}</tr></thead><tbody>${rows.map(ruleRow).join('')}</tbody></table></div>`;
  }
  function field(name, label, value, opts = {}) {
    const id = `gov-field-${name}`, attrs = `${opts.required ? ' required' : ''}${opts.type === 'number' ? ' min="0" step="any" inputmode="decimal"' : ''}`;
    let control;
    if (opts.options) control = `<select id="${id}" name="${name}"${attrs}>${opts.options.map(([v, labelText]) => `<option value="${html(v)}"${value === v ? ' selected' : ''}>${html(labelText)}</option>`).join('')}</select>`;
    else if (opts.area) control = `<textarea id="${id}" name="${name}" rows="${opts.rows || 3}" maxlength="6000"${attrs}>${html(value)}</textarea>`;
    else control = `<input id="${id}" name="${name}" type="${opts.type || 'text'}" value="${html(value)}"${opts.type === 'date' ? '' : ` maxlength="${opts.type === 'url' ? 3000 : 6000}"`}${attrs}${opts.people ? ' list="gov-role-suggestions"' : ''}>`;
    return `<div class="gov__field${opts.wide ? ' gov__field--wide' : ''}"${opts.wrap ? ` data-gov-limit="${opts.wrap}"` : ''}><label for="${id}">${html(label)}${opts.required ? '<span aria-hidden="true"> *</span>' : ''}</label>${control}${opts.help ? `<p class="gov__help">${html(opts.help)}</p>` : ''}</div>`;
  }
  const enumOptions = values => values.map(k => [k, words(k)]);
  function sharedFields(d) {
    return `<fieldset class="gov__fieldset"><legend>${html(words('context'))}</legend><div class="gov__form-grid">${field('sourceLabel', words('sourceLabel'), d.sourceLabel)}${field('sourceUrl', words('sourceUrl'), d.sourceUrl, { type: 'url' })}${field('provenance', words('provenance'), d.provenance, { area: true, wide: true })}</div></fieldset>${editing && editing.originalDemo ? `<label class="gov__check"><input name="demo" type="checkbox"${d.demo ? ' checked' : ''}><span>${html(words('keepDemo'))}</span></label><p class="gov__help">${html(words('keepDemoHelp'))}</p>` : ''}`;
  }
  function editor() {
    if (!editing) return '';
    const d = editing.draft, rule = editing.kind === 'matrix';
    const ruleFields = rule ? `<div class="gov__form-grid">${field('decision', words('decision'), d.decision, { required: true, wide: true })}${['proposer', 'reviewer', 'approver', 'executor'].map(k => field(k, words(k), d[k], { people: true })).join('')}<p class="gov__help gov__field--wide">${html(words('people'))}</p>${field('limitKind', words('limitKind'), d.limitKind, { options: enumOptions(['unset', 'amount', 'qualitative']) })}${field('status', words('status'), d.status, { options: enumOptions(RULE_STATUS) })}${field('limit', words('amount'), d.limit, { type: 'number', wrap: 'amount' })}${field('currency', words('currency'), d.currency, { options: [['', words('choose')], ['MAD', 'MAD'], ['EUR', 'EUR']], wrap: 'amount' })}${field('limitNote', words('limitNote'), d.limitNote, { area: true, wide: true, help: words('limitHelp') })}${field('startDate', words('start'), d.startDate, { type: 'date' })}${field('endDate', words('end'), d.endDate, { type: 'date' })}${field('evidence', words('evidence'), d.evidence, { area: true })}${field('evidenceUrl', words('evidenceUrl'), d.evidenceUrl, { type: 'url' })}</div>` : '';
    const decisionFields = !rule ? `<div class="gov__form-grid">${field('title', words('titleField'), d.title, { required: true, wide: true })}${field('category', words('category'), d.category, { options: enumOptions(CATEGORY) })}${field('status', words('status'), d.status, { options: enumOptions(DECISION_STATUS) })}${field('owner', words('owner'), d.owner, { people: true })}${field('targetDate', words('targetDate'), d.targetDate, { type: 'date' })}${field('matrixId', words('linkedRule'), d.matrixId, { options: [['', words('noRule')], ...state.matrix.map(r => [r.id, text(r.decision)]), ...(d.matrixId && !state.matrix.some(r => r.id === d.matrixId) ? [[d.matrixId, words('deletedRule')]] : [])], wide: true })}${field('summary', words('summary'), d.summary, { area: true, wide: true })}</div><fieldset class="gov__fieldset"><legend>${html(words('gatesTitle'))}</legend><p class="gov__help">${html(words('gatesHelp'))}</p><div class="gov__gate-editors">${GATES.map((k, i) => `<section class="gov__gate-editor"><h4><span>${i + 1}</span> ${html(words(k))}</h4><p class="gov__help">${html(words(`${k}Help`))}</p>${field(`gate-${k}-status`, words('status'), d.gates[k].status, { options: enumOptions(['unknown', 'met', 'failed']) })}${field(`gate-${k}-evidence`, words('evidence'), d.gates[k].evidence, { area: true, rows: 2 })}${field(`gate-${k}-url`, words('evidenceUrl'), d.gates[k].url, { type: 'url' })}</section>`).join('')}</div><p class="gov__help">${html(words('readyHelp'))}</p></fieldset><div class="gov__form-grid">${field('rationale', words('rationale'), d.rationale, { area: true, wide: true })}${field('signatory', words('signatory'), d.signatory, { people: true })}${field('signedDate', words('signedDate'), d.signedDate, { type: 'date' })}${field('approvalEvidence', words('approvalEvidence'), d.approvalEvidence, { area: true })}${field('approvalUrl', words('evidenceUrl'), d.approvalUrl, { type: 'url' })}</div><p class="gov__help">${html(words('approvalHelp'))}</p>` : '';
    return `<section class="gov__editor" aria-labelledby="gov-editor-title"><div class="gov__section-head"><h2 id="gov-editor-title" tabindex="-1">${html(words(rule ? 'matrix' : 'register'))} · ${html(words(editing.existing ? 'edit' : rule ? 'addRule' : 'addDecision'))}</h2>${button(words('cancel'), 'cancel')}</div><form id="gov-editor-form" data-kind="${editing.kind}"><datalist id="gov-role-suggestions"><option value="Hassan"></option><option value="Faiza"></option><option value="Saadia"></option></datalist>${ruleFields}${decisionFields}${sharedFields(d)}<div class="gov__form-actions"><button type="submit">${html(words('save'))}</button>${button(words('cancel'), 'cancel')}</div></form></section>`;
  }
  function render() {
    const s = stats();
    return `<div id="maft-governance" class="gov"><section class="gov__hero"><div><p class="gov__eyebrow">${html(words('eyebrow'))}</p><h1>${html(words('title'))}</h1><p>${html(words('intro'))}</p></div><div class="gov__hero-actions">${button(words('addRule'), 'new-rule', '', '')}${button(words('addDecision'), 'new-decision')}</div></section><p class="gov__local-note">${html(words('local'))}</p><div class="gov__metrics">${[['rules', s.matrix, `${s.realMatrix} ${words('actualNote')}`], ['decisions', s.decisions, `${s.realDecisions} ${words('actualNote')}`], ['readyCount', s.ready, words('ready')], ['needCount', s.needsData, words('needs_data')]].map(([key, n, note]) => `<div><span>${html(words(key))}</span><strong>${n}</strong><small>${html(note)}</small></div>`).join('')}</div><div id="gov-message" class="gov__message${loadIssue || storageIssue ? ' gov__message--error' : ''}" role="status"${message || loadIssue || storageIssue ? '' : ' hidden'}>${html(words(loadIssue ? 'loadError' : storageIssue ? 'storageError' : message || 'saved'))}</div>${editor()}<div class="gov__toolbar"><div class="gov__tabs" role="tablist" aria-label="${html(words('title'))}"><button type="button" role="tab" id="gov-tab-matrix" aria-controls="gov-list" aria-selected="${view === 'matrix'}" data-gov-action="tab-matrix">${html(words('matrix'))}</button><button type="button" role="tab" id="gov-tab-decisions" aria-controls="gov-list" aria-selected="${view === 'decisions'}" data-gov-action="tab-decisions">${html(words('register'))}</button></div><div class="gov__filters"><input type="search" data-gov-search aria-label="${html(words('search'))}" placeholder="${html(words('search'))}" value="${html(search)}"><select data-gov-filter aria-label="${html(words('status'))}"><option value="">${html(words('all'))}</option>${(view === 'matrix' ? RULE_STATUS : DECISION_STATUS).map(k => `<option value="${k}"${statusFilter === k ? ' selected' : ''}>${html(words(k))}</option>`).join('')}</select></div></div><section id="gov-list" role="tabpanel" aria-labelledby="gov-tab-${view}">${list()}</section><div class="gov__support"><details class="gov__data-tools"><summary>${html(words('dataTools'))} <span class="gov__badge gov__badge--demo">${s.demoRecords} ${html(words('demo'))}</span></summary><p>${html(words('demoHelp'))}</p><div class="gov__buttons">${button(words('seed'), 'seed')}${button(words('clearDemo'), 'clear-demo', '', 'danger')}${button(words('export'), 'export')}${button(words('import'), 'import')}</div><input type="file" id="gov-import-file" accept="application/json,.json" hidden></details><details class="gov__legal"><summary>${html(words('legalTitle'))}</summary><div class="gov__legal-grid"><div><h3>${html(language() === 'ar' ? 'قانون الشركات 5.96' : 'Loi 5.96 · SAS')}</h3><p>${html(words('legalSas'))}</p>${link(SOURCES.sas, words('sourceOpen'))}</div><div><h3>${html(language() === 'ar' ? 'النقل واستعمال المركبة' : language() === 'es' ? 'Transporte y uso del vehículo' : language() === 'en' ? 'Transport and vehicle use' : 'Transport et usage du véhicule')}</h3><p>${html(words('legalTransport'))}</p>${link(SOURCES.transport, '1.63.260')} · ${link(SOURCES.decree, '2.03.169')}</div></div><p class="gov__conflict">${html(words('conflict'))}</p></details></div></div>`;
  }
  function draftOf(record) {
    const d = copy(record);
    Object.keys(d).forEach(k => { if (k !== 'gates' && isText(d[k]) && typeof d[k] !== 'string') d[k] = text(d[k]); });
    if (d.gates) GATES.forEach(k => { d.gates[k].evidence = text(d.gates[k].evidence); });
    return d;
  }
  function openEditor(kind, id) {
    const record = state[kind].find(r => r.id === id);
    editing = { kind, existing: !!record, originalDemo: !!record && record.demo, draft: draftOf(record || (kind === 'matrix' ? newRule() : newDecision())) };
    message = ''; refresh();
    focusEditor();
  }
  function focusEditor() {
    const titleNode = document.getElementById('gov-editor-title');
    if (titleNode) { titleNode.focus(); titleNode.scrollIntoView({ block: 'start', behavior: 'auto' }); }
  }
  // Dashboard navigation changes the view only. In particular, it must never
  // fall through to openEditor's new-record path or replace an open draft.
  function openDecisions() {
    view = 'decisions'; search = ''; statusFilter = '';
    refresh();
    return { ok: true, draftPreserved: !!editing };
  }
  function openDecision(id) {
    if (typeof id !== 'string' || !/^[a-zA-Z0-9-]{1,100}$/.test(id) || !state.decisions.some(record => record.id === id)) {
      return { ok: false, reason: 'not-found' };
    }
    if (editing && (editing.kind !== 'decisions' || editing.draft.id !== id)) {
      notify('finishDraft', true);
      focusEditor();
      return { ok: false, reason: 'draft-open' };
    }
    view = 'decisions'; search = ''; statusFilter = '';
    if (editing) { refresh(); focusEditor(); }
    else openEditor('decisions', id);
    return { ok: true, id };
  }
  function capture(form) {
    if (!editing || !form) return;
    const d = editing.draft, fd = new FormData(form);
    const fields = editing.kind === 'matrix' ? ['decision', 'proposer', 'reviewer', 'approver', 'executor', 'limitKind', 'limit', 'currency', 'limitNote', 'startDate', 'endDate', 'evidence', 'evidenceUrl', 'status'] : ['title', 'category', 'owner', 'targetDate', 'summary', 'rationale', 'matrixId', 'status', 'signatory', 'signedDate', 'approvalEvidence', 'approvalUrl'];
    [...fields, 'sourceLabel', 'sourceUrl', 'provenance'].forEach(k => { if (fd.has(k)) d[k] = String(fd.get(k)); });
    d.demo = !!editing.originalDemo && !!form.elements.demo && form.elements.demo.checked;
    if (d.gates) GATES.forEach(k => { ['status', 'evidence', 'url'].forEach(p => { d.gates[k][p] = String(fd.get(`gate-${k}-${p}`) || ''); }); });
  }
  function syncLimitFields(root) {
    const select = root.querySelector('[name="limitKind"]');
    if (!select) return;
    root.querySelectorAll('[data-gov-limit="amount"]').forEach(node => { node.hidden = select.value !== 'amount'; node.querySelectorAll('input,select').forEach(el => { el.required = select.value === 'amount'; }); });
  }
  function notify(key, isError = false) {
    message = key;
    const node = document.getElementById('gov-message');
    if (node) { node.hidden = false; node.classList.toggle('gov__message--error', isError); node.textContent = words(key); if (isError) node.scrollIntoView({ block: 'center', behavior: 'auto' }); }
  }
  function saveForm(form) {
    if (!editing) return;
    capture(form);
    const d = copy(editing.draft);
    Object.keys(d).forEach(k => { if (typeof d[k] === 'string') d[k] = d[k].trim(); });
    if (d.gates) GATES.forEach(k => { d.gates[k].evidence = d.gates[k].evidence.trim(); d.gates[k].url = d.gates[k].url.trim(); });
    d.updatedAt = now();
    if (editing.kind === 'matrix' && d.limitKind !== 'amount') { d.limit = ''; d.currency = ''; }
    if (editing.kind === 'decisions' && ['ready', 'approval_recorded'].includes(d.status) && !complete(d)) { notify('readyError', true); return; }
    if (editing.kind === 'matrix' && d.status === 'recorded' && (!['proposer', 'reviewer', 'approver', 'executor'].every(k => hasText(d[k])) || !d.startDate || !(hasText(d.evidence) || d.evidenceUrl))) { notify('mandateError', true); return; }
    const next = copy(state), index = next[editing.kind].findIndex(r => r.id === d.id);
    if (index < 0) next[editing.kind].push(d); else next[editing.kind][index] = d;
    if (!validate(next)) { notify('invalid', true); return; }
    if (!persist(next)) { notify(loadIssue ? 'loadError' : 'storageError', true); return; }
    view = editing.kind; editing = null; search = ''; statusFilter = ''; message = 'saved'; refresh();
  }
  function download() {
    const blob = new Blob([loadIssue ? rawUnreadable : JSON.stringify(state, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob), anchor = document.createElement('a');
    anchor.href = url; anchor.download = `maft-governance-${today()}${loadIssue ? '-recovery' : ''}.json`;
    document.body.appendChild(anchor); anchor.click(); anchor.remove(); global.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
  async function fileImport(input) {
    const file = input.files && input.files[0];
    input.value = ''; if (!file) return;
    try {
      if (file.size > 5 * 1024 * 1024) throw new Error('size');
      const obj = JSON.parse(await file.text());
      if (!validate(obj)) throw new Error('invalid');
      if (!global.confirm(words('importConfirm'))) return;
      if (!importData(obj)) notify('storageError', true);
    } catch { notify('invalid', true); }
  }
  function click(action, id) {
    if (action === 'new-rule' || action === 'edit-rule') { openEditor('matrix', id); return; }
    if (action === 'new-decision' || action === 'edit-decision') { openEditor('decisions', id); return; }
    if (action === 'cancel') { editing = null; message = ''; refresh(); return; }
    if (action.startsWith('tab-')) { view = action === 'tab-matrix' ? 'matrix' : 'decisions'; statusFilter = ''; refresh(); return; }
    if (action === 'export') { download(); return; }
    if (action === 'import') { document.getElementById('gov-import-file').click(); return; }
    const next = copy(state);
    let closeDraft = false;
    if (action === 'delete-rule' || action === 'delete-decision') {
      if (!global.confirm(words('deleteConfirm'))) return;
      const kind = action === 'delete-rule' ? 'matrix' : 'decisions'; next[kind] = next[kind].filter(r => r.id !== id);
      if (editing && editing.draft.id === id) closeDraft = true;
      message = 'saved';
    } else if (action === 'clear-demo') {
      if (!global.confirm(words('clearConfirm'))) return;
      next.matrix = next.matrix.filter(r => !r.demo); next.decisions = next.decisions.filter(r => !r.demo);
      if (editing && editing.draft.demo) closeDraft = true;
      message = 'cleared';
    } else if (action === 'seed') {
      const demo = samples(), ids = new Set([...state.matrix, ...state.decisions].map(r => r.id));
      ['matrix', 'decisions'].forEach(k => demo[k].forEach(r => { if (!ids.has(r.id)) next[k].push(r); }));
      message = 'seedDone';
    } else return;
    if (!persist(next)) { notify(loadIssue ? 'loadError' : 'storageError', true); return; }
    if (closeDraft) editing = null;
    refresh();
  }
  function refresh() {
    const root = document.getElementById('maft-governance');
    if (!root) return;
    root.outerHTML = render(); mount();
  }
  function mount() {
    const root = document.getElementById('maft-governance');
    if (!root || root.dataset.govMounted) return;
    root.dataset.govMounted = 'true';
    root.addEventListener('click', event => { const target = event.target.closest('[data-gov-action]'); if (target && root.contains(target)) click(target.dataset.govAction, target.dataset.id); });
    root.addEventListener('submit', event => { if (event.target.id === 'gov-editor-form') { event.preventDefault(); saveForm(event.target); } });
    root.addEventListener('input', event => {
      if (event.target.matches('[data-gov-search]')) { search = event.target.value; document.getElementById('gov-list').innerHTML = list(); }
      else if (event.target.form && event.target.form.id === 'gov-editor-form') capture(event.target.form);
    });
    root.addEventListener('change', event => {
      if (event.target.id === 'gov-import-file') { fileImport(event.target); return; }
      if (event.target.matches('[data-gov-filter]')) { statusFilter = event.target.value; document.getElementById('gov-list').innerHTML = list(); return; }
      if (event.target.form && event.target.form.id === 'gov-editor-form') { capture(event.target.form); syncLimitFields(root); }
    });
    syncLimitFields(root);
  }
  global.MAFTGovernance = Object.freeze({ render, mount, exportData, importData, validate, stats, openDecisions, openDecision });
})(window);
