'use strict';

const prospectCompanies = [
  {
    "name": "Delassus Group",
    "official": "https://delassus.com/",
    "logoUrl": "https://delassus.com/",
    "location": [
      "الدار البيضاء، المغرب",
      "Casablanca, Maroc"
    ],
    "activity": [
      "تنتج طماطم صغيرة وحمضيات وعنبا وأفوكادو وتورد لزبناء أوروبيين.",
      "Produit des tomates de petit calibre, des agrumes, du raisin et des avocats pour des clients européens."
    ],
    "reason": [
      "يمكن عرض نقل الطماطم من محطات التعبئة إلى مستورد أوروبي.",
      "Proposer le transport des tomates depuis la station de conditionnement jusqu’à un importateur européen."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://fl2024-morocco-exhibitors.e-maroc.org/FL2024_Catalogue_Exposants_MAROC.pdf#page=10",
        "label": "Fruit Logistica · Morocco, p. 10"
      },
      {
        "url": "https://www.bcorporation.net/en-us/find-a-b-corp/company/delassus-group/",
        "label": "B Lab · Delassus Group"
      }
    ],
    "direction": "export",
    "file": "delassus-group.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "Les Domaines Export",
    "official": "https://www.lesdomainesexport.com/",
    "logoUrl": "https://www.lesdomainesexport.com/wp-content/uploads/2024/12/Logo-domaines-2.png",
    "location": [
      "المغرب؛ مكتب أوروبي في بريست، فرنسا",
      "Maroc · bureau européen à Brest, France"
    ],
    "activity": [
      "تسوق الحمضيات والطماطم والشمام والتوت الأزرق والأفوكادو المغربي.",
      "Commercialise des agrumes, tomates, melons, myrtilles et avocats du Maroc."
    ],
    "reason": [
      "مكتب بريست جهة مناسبة للاستفسار عن شحنات التوت المقبلة من المغرب.",
      "Interroger le bureau de Brest sur les prochains envois de myrtilles depuis le Maroc."
    ],
    "similar": "Atlantic blue berries maroc",
    "sources": [
      {
        "url": "https://www.lesdomainesexport.com/",
        "label": "Les Domaines Export · Produits"
      },
      {
        "url": "https://www.lesdomainesexport.com/5-subsidiaries/",
        "label": "Les Domaines Export · Implantations"
      }
    ],
    "direction": "export",
    "file": "les-domaines-export.webp",
    "similarSlug": "atlantic-blue-berries-maroc"
  },
  {
    "name": "Groupe Lymouna–Matysha",
    "official": "https://www.lymouna-matysha.com/",
    "logoUrl": "https://www.lymouna-matysha.com/wp-content/uploads/2016/04/logos-1.png",
    "location": [
      "منطقة أكادير، المغرب · بيربينيان، فرنسا",
      "Région d’Agadir, Maroc · Perpignan, France"
    ],
    "activity": [
      "ينتج الحمضيات ويعبئ المحاصيل جنوب أكادير، وله مكتب تجاري في بيربينيان.",
      "Produit des agrumes, conditionne les récoltes au sud d’Agadir et dispose d’un bureau commercial à Perpignan."
    ],
    "reason": [
      "يمكن مخاطبة فريق بيربينيان بشأن نقل الحمضيات من محطة التعبئة المغربية.",
      "Proposer au bureau de Perpignan des enlèvements d’agrumes à la station marocaine."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://www.lymouna-matysha.com/production-agrumes/",
        "label": "Lymouna · Agrumes"
      },
      {
        "url": "https://www.lymouna-matysha.com/conditionnement/",
        "label": "Matysha · Conditionnement"
      },
      {
        "url": "https://public.saintcharlesinternational.com/adherent/matysha-france/",
        "label": "Saint-Charles International · Matysha France"
      }
    ],
    "direction": "export",
    "file": "groupe-lymounamatysha.webp",
    "dark": true,
    "similarSlug": "azura-groupe"
  },
  {
    "name": "Groupe Kantari",
    "official": "https://www.groupekantari.com/",
    "logoUrl": "https://www.groupekantari.com/wp-content/uploads/2023/12/Logo-gkantari.png",
    "location": [
      "بركان، المغرب",
      "Berkane, Maroc"
    ],
    "activity": [
      "ينتج ويصدر حمضيات بركان، ومنها الكلمنتين. ويذكر أسواقا في غرب أوروبا وشمالها.",
      "Produit et exporte les agrumes de Berkane, dont la clémentine. Le groupe cite des débouchés en Europe occidentale et septentrionale."
    ],
    "reason": [
      "موسم الكلمنتين فرصة لعرض شاحنة مبردة من بركان بحسب وجهة الطلب.",
      "Pendant la campagne des clémentines, proposer un camion frigorifique au départ de Berkane selon la destination commandée."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://www.groupekantari.com/",
        "label": "Groupe Kantari · Production"
      },
      {
        "url": "https://www.groupekantari.com/wp-content/uploads/2025/10/Brochure-GKB.pdf#page=5",
        "label": "Groupe Kantari · Carte des marchés"
      }
    ],
    "direction": "export",
    "file": "groupe-kantari.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "WOT Exports",
    "official": "https://www.wotexports.com/",
    "logoUrl": "https://www.wotexports.com/images/img01.webp",
    "location": [
      "أكادير، المغرب",
      "Agadir, Maroc"
    ],
    "activity": [
      "يصدر الطماطم والفلفل والقرع الأخضر (الكوسا) من سوس ماسة، ويعلن النقل البري المبرد إلى فرنسا وبلجيكا.",
      "Exporte tomates, poivrons et courgettes du Souss-Massa et annonce des livraisons frigorifiques par route en France et en Belgique."
    ],
    "reason": [
      "يمكن تسعير حمولة كاملة إلى مستودع فرنسي أو بلجيكي على خط تعلنه الشركة.",
      "Chiffrer un camion complet vers un entrepôt français ou belge sur une liaison déjà annoncée."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://www.wotexports.com/en/export-france-benelux.html",
        "label": "WOT Exports · France & Belgique"
      }
    ],
    "direction": "export",
    "file": "wot-exports.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "Atlas Green Fresh",
    "official": "https://atlasgreenfresh.com/",
    "logoUrl": "https://atlasgreenfresh.com/wp-content/uploads/2023/02/logo-atlas-green.png",
    "location": [
      "أكادير، المغرب",
      "Agadir, Maroc"
    ],
    "activity": [
      "مصدر خضر وحمضيات مغربية إلى أسواق أوروبية وأفريقية. تشمل منتجاته الطماطم والفلفل والقرع الأخضر (الكوسا).",
      "Exporte des légumes et agrumes marocains vers l’Europe et l’Afrique, notamment tomates, poivrons et courgettes."
    ],
    "reason": [
      "يمكن طلب مواعيد الشحنات الأوروبية المقبلة وعرض نقل أحد أصناف الخضر.",
      "Demander les prochaines dates d’expédition vers l’Europe pour proposer un transport sur une référence maraîchère."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://atlasgreenfresh.com/",
        "label": "Atlas Green Fresh · Marchés et produits"
      }
    ],
    "direction": "export",
    "file": "atlas-green-fresh.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "A3 Primeurs",
    "official": "https://a3primeurs.com/",
    "logoUrl": "https://a3primeurs.com/wp-content/themes/a3-primeurs/assets/images/a3primeurs.png",
    "location": [
      "أكادير، المغرب",
      "Agadir, Maroc"
    ],
    "activity": [
      "تختار وتعبئ الخضر والفواكه المغربية للسوق الفرنسية، ومن منتجاتها الطماطم والفلفل.",
      "Sélectionne et conditionne des fruits et légumes marocains, dont tomates et poivrons, pour le marché français."
    ],
    "reason": [
      "يمكن عرض نقل شحنة من أكادير بعد تحديد سوق الجملة المستلم في فرنسا.",
      "Proposer un enlèvement à Agadir après identification du marché de gros français destinataire."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://a3primeurs.com/a-propos/",
        "label": "A3 Primeurs · Entreprise"
      },
      {
        "url": "https://a3primeurs.com/",
        "label": "A3 Primeurs · Offre"
      }
    ],
    "direction": "export",
    "file": "a3-primeurs.webp",
    "dark": true,
    "similarSlug": "azura-groupe"
  },
  {
    "name": "COPAG",
    "official": "https://www.copag.ma/fr/agrumes-et-primeurs/propos",
    "logoUrl": "https://www.copag.ma/themes/custom/copag/logo.svg",
    "location": [
      "آيت إعزة، تارودانت، المغرب",
      "Aït Iazza, Taroudant, Maroc"
    ],
    "activity": [
      "تعاونية تصدر الحمضيات والخضر المبكرة تحت علامة COPAG Delight، وتذكر بريطانيا والدول الإسكندنافية بين أسواقها.",
      "Coopérative exportatrice d’agrumes et de primeurs sous la marque COPAG Delight ; elle cite notamment la Grande-Bretagne et la Scandinavie."
    ],
    "reason": [
      "يمكن تقديم عرض موسمي لنقل الحمضيات إلى مشتر أوروبي عبر وحدة التصدير Prim’Atlas.",
      "Présenter à Prim’Atlas une offre saisonnière pour acheminer les agrumes vers un acheteur européen."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://www.copag.ma/fr/agrumes-et-primeurs/propos",
        "label": "COPAG · Agrumes et primeurs"
      },
      {
        "url": "https://www.copag.ma/sites/default/files/2023-02/Magazine%20copag%20N%C2%B015%20web.pdf#page=23",
        "label": "COPAG · Prim’Atlas et marchés"
      }
    ],
    "direction": "export",
    "file": "copag.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "Fresh Fruit Maroc",
    "official": "https://freshfruitexport.com/",
    "logoUrl": "https://freshfruitexport.com/wp-content/themes/Freshfruits/img/fresh-fruit-logo.png",
    "location": [
      "أكادير، المغرب",
      "Agadir, Maroc"
    ],
    "activity": [
      "تجمع مصدرين للحمضيات والخضر، وتذكر السوق الإسكندنافية واستلام المنصات في ميناء أكادير.",
      "Regroupe des exportateurs d’agrumes et de légumes. L’organisation cite le marché scandinave et la réception des palettes au port d’Agadir."
    ],
    "reason": [
      "يمكن عرض نقل المنصات من محطات التعبئة إلى ميناء أكادير ضمن الشحنات البحرية.",
      "Proposer le préacheminement routier des palettes depuis les stations de conditionnement jusqu’au port d’Agadir."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://freshfruitexport.com/",
        "label": "Fresh Fruit Maroc · Produits et marchés"
      },
      {
        "url": "https://freshfruitexport.com/logistique/",
        "label": "Fresh Fruit Maroc · Logistique portuaire"
      },
      {
        "url": "https://freshfruitexport.com/contact/notre-equipe/",
        "label": "Fresh Fruit Maroc · Équipe"
      }
    ],
    "direction": "export",
    "file": "fresh-fruit-maroc.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "Agro Morocco",
    "official": "https://agromorocco.com/fr/",
    "logoUrl": "https://agromorocco.com/assets/img/agro-morocco-logo.svg",
    "location": [
      "أكادير، المغرب",
      "Agadir, Maroc"
    ],
    "activity": [
      "تورد الخضر والفواكه المغربية إلى أسواق أوروبا وتذكر عبور طنجة المتوسط–الجزيرة الخضراء أو الناظور–ألمرية.",
      "Approvisionne les marchés européens en fruits et légumes marocains via Tanger Med–Algésiras ou Nador–Almería."
    ],
    "reason": [
      "يمكن تسعير شاحنة كاملة أو مساحة لحمولة مشتركة على أحد المعبرين المنشورين.",
      "Chiffrer un camion complet ou des places en groupage sur l’une de ces deux traversées."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://agromorocco.com/fr/",
        "label": "Agro Morocco · Produits et marchés"
      },
      {
        "url": "https://www.agromorocco.com/fr/notre-methode",
        "label": "Agro Morocco · Transport et traversées"
      }
    ],
    "direction": "export",
    "file": "agro-morocco.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "African Blue",
    "official": "https://www.africanblue.com/",
    "logoUrl": "https://static.wixstatic.com/media/6a08ae_70c4ca471e6f4e77aa628d08b82014d2~mv2.png",
    "location": [
      "مولاي بوسلهام وأكادير، المغرب",
      "Moulay Bousselham et Agadir, Maroc"
    ],
    "activity": [
      "تزرع التوت الأزرق في المغرب وتورده لأسواق أوروبا.",
      "Cultive des myrtilles au Maroc pour les marchés européens."
    ],
    "reason": [
      "فرصة لنقل التوت من محطة التعبئة في العرائش إلى مشتريه في أوروبا.",
      "Proposer un départ frigorifique de la station de Larache vers les acheteurs européens."
    ],
    "similar": "Atlantic blue berries maroc",
    "sources": [
      {
        "url": "https://www.africanblue.com/aboutus",
        "label": "African Blue"
      },
      {
        "url": "https://www.internationalblueberry.org/2019/02/20/african-blue-opens-new-moroccan-blueberry-packhouse/",
        "label": "International Blueberry Organization"
      }
    ],
    "direction": "export",
    "file": "african-blue.webp",
    "similarSlug": "atlantic-blue-berries-maroc"
  },
  {
    "name": "AgroBerries",
    "official": "https://www.agroberries.com/",
    "logoUrl": "https://www.agroberries.com/dist/images/agroberries.avif",
    "location": [
      "مزارع في المغرب",
      "Exploitations au Maroc"
    ],
    "activity": [
      "تزرع التوت الأزرق في المغرب لاستكمال إمداداتها إلى الاتحاد الأوروبي وبريطانيا.",
      "Cultive des myrtilles au Maroc pour compléter son offre dans l’UE et au Royaume-Uni."
    ],
    "reason": [
      "اقتراح طاقة نقل مبرد في الأسابيع التي يغطي فيها المحصول المغربي نقص الإنتاج من بلدان أخرى.",
      "Proposer des camions pendant les semaines où la récolte marocaine prend le relais des autres origines."
    ],
    "similar": "Atlantic blue berries maroc",
    "sources": [
      {
        "url": "https://www.agroberries.com/news/expanding-our-roots-into-morocco",
        "label": "AgroBerries"
      }
    ],
    "direction": "export",
    "file": "agroberries.webp",
    "dark": true,
    "similarSlug": "atlantic-blue-berries-maroc"
  },
  {
    "name": "Surexport",
    "official": "https://surexport.es/en/",
    "logoUrl": "https://surexport.es/en/wp-content/themes/SurExport/images/logo-home.png",
    "location": [
      "ألمونتي، إسبانيا؛ ولها إنتاج في المغرب",
      "Almonte, Espagne ; production au Maroc"
    ],
    "activity": [
      "تنتج الفراولة والتوت في المغرب وإسبانيا والبرتغال وتورد لمتاجر أوروبية.",
      "Produit des fraises et autres fruits rouges au Maroc, en Espagne et au Portugal pour la distribution européenne."
    ],
    "reason": [
      "اقتراح جمع شحنات الإنتاج المغربي وتسليمها وفق مواعيد المتاجر.",
      "Proposer des enlèvements au Maroc calés sur les créneaux de livraison de la grande distribution."
    ],
    "similar": "Atlantic blue berries maroc",
    "sources": [
      {
        "url": "https://surexport.es/en/surexport-opens-up-its-shareholding-to-alantra-private-equity-to-accelerate-its-growth-plan-and-become-the-leading-player-in-the-european-berry-industry/",
        "label": "Surexport"
      }
    ],
    "direction": "export",
    "file": "surexport.webp",
    "similarSlug": "atlantic-blue-berries-maroc"
  },
  {
    "name": "Qualiprim",
    "official": "https://qualiprim.ma/",
    "logoUrl": "https://qualiprim.ma/wp-content/themes/landing/images/logo.png",
    "location": [
      "اشتوكة آيت باها، المغرب",
      "Chtouka-Aït Baha, Maroc"
    ],
    "activity": [
      "تزرع الطماطم والتوت وتصدرهما. تشمل أسواقها فرنسا وإسبانيا وهولندا.",
      "Cultive et exporte tomates et fruits rouges. Sa carte commerciale inclut la France, l’Espagne et les Pays-Bas."
    ],
    "reason": [
      "تذكر الشركة أنها أقامت شراكة مع Azura عام 2004. يمكن عرض نقل من محطة التعبئة.",
      "Sa brochure mentionne un partenariat noué avec Azura en 2004. Proposer un départ de sa station de conditionnement."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://qualiprim.ma/",
        "label": "Qualiprim"
      },
      {
        "url": "https://qualiprim.ma/wp-content/themes/landing/images/qualiprim-brochure-en.pdf",
        "label": "Qualiprim · brochure"
      }
    ],
    "direction": "export",
    "file": "qualiprim.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "FRUITS ROUGES & Co.",
    "official": "https://fruitsrougesandco.com/",
    "logoUrl": "https://fruitsrougesandco.com/wp-content/uploads/yootheme/cache/9e/LOGO-FRCO-COLORE-9e1151f6.png",
    "location": [
      "القنيطرة، المغرب؛ ولاون وبيربينيان، فرنسا",
      "Kénitra, Maroc ; Laon et Perpignan, France"
    ],
    "activity": [
      "لها محطة قرب القنيطرة. تستخدم فراولة وتوتا مغربيين في هريس تصنعه في فرنسا.",
      "Dispose d’une station près de Kénitra. Une purée fabriquée en France incorpore des fraises et des framboises d’origine marocaine."
    ],
    "reason": [
      "قرب المحطة من القنيطرة يجعلها جهة مناسبة لعرض جمع الفاكهة ونقلها بالتبريد.",
      "La proximité de la station permet de proposer des enlèvements frigorifiques dans le bassin de Kénitra."
    ],
    "similar": "Atlantic blue berries maroc",
    "sources": [
      {
        "url": "https://fruitsrougesandco.com/contact/",
        "label": "FRUITS ROUGES & Co."
      },
      {
        "url": "https://www.talcompinta.com/documents/294/ft_fr2227223_pur%C3%A9_de_fruits_vermells.pdf",
        "label": "Fiche produit 2227223"
      }
    ],
    "direction": "export",
    "file": "fruits-rouges-co.webp",
    "similarSlug": "atlantic-blue-berries-maroc"
  },
  {
    "name": "Crown Fields B.V.",
    "official": "https://crownfields.nl/",
    "logoUrl": "https://crownfields.nl/assets/logo-VvjwaV42.png",
    "location": [
      "روتردام، هولندا",
      "Rotterdam, Pays-Bas"
    ],
    "activity": [
      "تستورد من المغرب حمضيات وفلفلا وطماطم وتوتا، وتوزعها في أسواق أوروبية.",
      "Importe du Maroc agrumes, poivrons, tomates et fruits rouges pour la distribution européenne."
    ],
    "reason": [
      "تذكر الشركة أن خطها يمر بميناء روتردام بحاويات مبردة. يمكن عرض الشاحنة للطلبيات المستعجلة.",
      "Son circuit maritime passe par le port de Rotterdam en conteneur frigorifique. Proposer la route pour les commandes urgentes."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://crownfields.nl/",
        "label": "Crown Fields"
      }
    ],
    "direction": "export",
    "file": "crown-fields-b-v.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "Unique Produce B.V.",
    "official": "https://uniqueproduce.nl/",
    "logoUrl": "https://uniqueproduce.nl/wp-content/uploads/2025/09/up-logos-166.png",
    "location": [
      "العرائش، المغرب؛ وروتردام، هولندا",
      "Larache, Maroc ; Rotterdam, Pays-Bas"
    ],
    "activity": [
      "مورد أوروبي للأفوكادو والتوت المغربي. للمجموعة محطة تعبئة وتصدير في العرائش.",
      "Fournit des avocats et des fruits rouges marocains en Europe. Le groupe dispose d’une station d’export à Larache."
    ],
    "reason": [
      "عرض التحميل من محطة العرائش على فريق التوريد في روتردام.",
      "Proposer à l’équipe de Rotterdam une prise en charge à la station de Larache."
    ],
    "similar": "Atlantic blue berries maroc",
    "sources": [
      {
        "url": "https://uniqueproduce.nl/produce/",
        "label": "Unique Produce"
      },
      {
        "url": "https://uniquegroupholding.com/contact/",
        "label": "Unique Group Holding"
      }
    ],
    "direction": "export",
    "file": "unique-produce-b-v.webp",
    "similarSlug": "atlantic-blue-berries-maroc"
  },
  {
    "name": "Fruttica B.V.",
    "official": "https://fruttica.nl/",
    "logoUrl": "https://impro.usercontent.one/appid/oneComWsb/domain/fruttica.nl/media/fruttica.nl/onewebmedia/Fruttica%20fruit%20and%20vegetable%20company.png?etag=W%2F%222c073-5fec4f63%22&sourceContentType=image%2Fpng&ignoreAspectRatio&resize=238%2B246",
    "location": [
      "دي لير، هولندا",
      "De Lier, Pays-Bas"
    ],
    "activity": [
      "تستورد الفواكه والخضر من المغرب وتبيع في أوروبا، منها فرنسا وبلجيكا وهولندا.",
      "Importe des fruits et légumes du Maroc et vend notamment en France, en Belgique et aux Pays-Bas."
    ],
    "reason": [
      "تقبل طلبات تبدأ بنصف منصة نقالة وصولا إلى حمولة كاملة؛ يناسبها عرض شحن مشترك.",
      "Ses commandes vont d’une demi-palette au camion complet ; le groupage est une piste à proposer."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://fruttica.nl/",
        "label": "Fruttica"
      }
    ],
    "direction": "export",
    "file": "fruttica-b-v.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "MARQUILLANES",
    "official": "https://marquillanes.com/en/home/",
    "logoUrl": "https://marquillanes.com/wp-content/uploads/2018/03/Logo-Aubergine-transparent.png",
    "location": [
      "بيربينيان، فرنسا",
      "Perpignan, France"
    ],
    "activity": [
      "تستورد الخضر والفاكهة من المغرب وإسبانيا وتوزعها في أوروبا عبر منصة سان شارل.",
      "Importe des fruits et légumes du Maroc et d’Espagne et les distribue en Europe depuis Saint-Charles."
    ],
    "reason": [
      "اقتراح تسليم مبرد من محطة تعبئة مغربية مباشرة إلى منصة سان شارل.",
      "Proposer une livraison frigorifique de la station marocaine à la plateforme de Saint-Charles."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://marquillanes.com/en/home/",
        "label": "MARQUILLANES"
      }
    ],
    "direction": "export",
    "file": "marquillanes.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "Harvest Fresh",
    "official": "https://www.harvestfresh.ma/",
    "logoUrl": "https://www.harvestfresh.ma/harvest_fresh_logo.png",
    "location": [
      "جماعة زوادة، العرائش، المغرب",
      "Zouada, Larache, Maroc"
    ],
    "activity": [
      "تزرع التوت والفراولة في شمال المغرب وتوردهما طازجين إلى بريطانيا وأسواق أوروبية.",
      "Cultive des fruits rouges dans le nord du Maroc et les livre frais au Royaume-Uni et en Europe."
    ],
    "reason": [
      "اقتراح تحميل الشاحنة بعد تبريد المحصول مباشرة لتقصير المدة بين القطف والتسليم.",
      "Proposer un chargement dès la sortie du refroidissement afin de raccourcir le délai entre cueillette et livraison."
    ],
    "similar": "Atlantic blue berries maroc",
    "sources": [
      {
        "url": "https://www.harvestfresh.ma/",
        "label": "Harvest Fresh"
      }
    ],
    "direction": "export",
    "file": "harvest-fresh.webp",
    "similarSlug": "atlantic-blue-berries-maroc"
  },
  {
    "name": "Aswak Assalam",
    "official": "https://aswakassalam.com/",
    "logoUrl": "https://aswakassalam.com/wp-content/uploads/2021/11/logo-1.png",
    "location": [
      "المغرب",
      "Maroc"
    ],
    "activity": [
      "سلسلة متاجر تبيع الفواكه والخضر الطازجة.",
      "Enseigne de grande distribution proposant des fruits et légumes frais."
    ],
    "reason": [
      "خصصت لها الوزارة حصة لاستيراد التفاح الأوروبي في ربيع 2026. اسأل المشتريات عن برنامج الموسم المقبل.",
      "Un contingent de pommes de l’UE lui a été accordé au printemps 2026. Contacter ses achats pour connaître le programme de la prochaine campagne."
    ],
    "similar": "SUN NATURE SARLAU",
    "sources": [
      {
        "url": "https://www.mcinet.gov.ma/sites/default/files/documents/Resultat%20de%20r%C3%A9partition%20du%20contingent%20d%27importation%20des%20pommes.pdf#page=1",
        "label": "Ministère de l’Industrie et du Commerce · 2026"
      },
      {
        "url": "https://aswakassalam.com/qui-sommes-nous/",
        "label": "Aswak Assalam"
      },
      {
        "url": "https://aswakassalam.com/",
        "label": "Rayon fruits et légumes"
      },
      {
        "url": "https://www.sgg.gov.ma/BO/AR/3111/2025/BOAL_5889.pdf#page=326",
        "label": "SUN NATURE · activité, Bulletin officiel"
      }
    ],
    "direction": "return",
    "file": "aswak-assalam.webp",
    "similarSlug": "sun-nature-sarlau"
  },
  {
    "name": "Del Monte Morocco Limited",
    "official": "https://me.freshdelmonte.com/contact-us/",
    "logoUrl": "https://me.freshdelmonte.com/wp-content/uploads/2026/07/logo-orange-ar.svg",
    "location": [
      "بوسكورة، المغرب",
      "Bouskoura, Maroc"
    ],
    "activity": [
      "فرع مغربي لمجموعة فواكه طازجة، ورد اسمه ضمن المستفيدين من حصة استيراد التفاح الأوروبي.",
      "Entité marocaine de Fresh Del Monte, bénéficiaire d’un contingent d’importation de pommes de l’UE."
    ],
    "reason": [
      "يمكن التواصل بشأن نقل التفاح في الموسم المقبل استنادا إلى حصة ربيع 2026. الكمية المشحونة فعليا غير معلنة.",
      "L’attribution du printemps 2026 justifie un contact pour les prochains retours de pommes. Le tonnage réellement transporté n’est pas publié."
    ],
    "similar": "SUN NATURE SARLAU",
    "sources": [
      {
        "url": "https://www.mcinet.gov.ma/sites/default/files/documents/Resultat%20de%20r%C3%A9partition%20du%20contingent%20d%27importation%20des%20pommes.pdf#page=2",
        "label": "Ministère de l’Industrie et du Commerce · 2026"
      },
      {
        "url": "https://me.freshdelmonte.com/contact-us/",
        "label": "Fresh Del Monte · Morocco"
      },
      {
        "url": "https://www.sgg.gov.ma/BO/AR/3111/2025/BOAL_5889.pdf#page=326",
        "label": "SUN NATURE · activité, Bulletin officiel"
      }
    ],
    "direction": "return",
    "file": "del-monte-morocco-limited.webp",
    "similarSlug": "sun-nature-sarlau"
  },
  {
    "name": "FroMarrakech",
    "official": "https://fromarrakech.ma/",
    "logoUrl": "https://fromarrakech.ma/Logo%20-%20FroMarrakech.png",
    "location": [
      "مراكش والدار البيضاء، المغرب",
      "Marrakech et Casablanca, Maroc"
    ],
    "activity": [
      "تستورد الأجبان واللحوم الباردة من أوروبا وتوزعها على الفنادق والمطاعم المغربية.",
      "Importateur de fromages et de charcuteries d’Europe pour les hôtels et restaurants marocains."
    ],
    "reason": [
      "اطلب نقاط تحميل الأجبان الأوروبية ومواعيدها لعرض رحلة عودة مبردة.",
      "Demander les points d’enlèvement européens et les dates des commandes de fromage pour chiffrer un retour au froid."
    ],
    "similar": "ALONSO",
    "sources": [
      {
        "url": "https://fromarrakech.ma/",
        "label": "FroMarrakech · activité et implantations"
      },
      {
        "url": "https://alonsoforwarding.com/en/sede/morocco/",
        "label": "Alonso Forwarding Morocco · denrées périssables"
      }
    ],
    "direction": "return",
    "file": "fromarrakech.webp",
    "similarSlug": "alonso"
  },
  {
    "name": "Gastromixte",
    "official": "https://www.gastromixte.com/gastromixte/",
    "logoUrl": "https://www.gastromixte.com/file/2021/07/LOGO-GASTROMIXTE-RGB-2.png",
    "location": [
      "القنيطرة، المغرب",
      "Kénitra, Maroc"
    ],
    "activity": [
      "تصنع الموزاريلا في المغرب وتستورد أصناف جبن، منها أجبان هولندية في دليل منتجاتها.",
      "Fabricant marocain de mozzarella et importateur de fromages, dont une gamme néerlandaise dans son catalogue."
    ],
    "reason": [
      "اقترح استلام الأجبان المستوردة في رحلة عودة بعد تأكيد المورد ودرجة الحفظ.",
      "Proposer un enlèvement au retour pour les fromages importés, après confirmation du fournisseur et de la température."
    ],
    "similar": "JCL-LOGISTICA LDA",
    "sources": [
      {
        "url": "https://www.gastromixte.com/gastromixte/",
        "label": "Gastromixte · entreprise"
      },
      {
        "url": "https://www.gastromixte.com/file/2021/08/CATALOGUE-PRODUITS-2021.pdf#page=22",
        "label": "Catalogue Gastromixte · fromages néerlandais"
      },
      {
        "url": "https://www.jcllogistica.net/",
        "label": "JCL Logística · fret alimentaire et frigorifique"
      }
    ],
    "direction": "return",
    "file": "gastromixte.webp",
    "similarSlug": "jcl-logistica-lda"
  },
  {
    "name": "ANSA FOOD",
    "official": "https://www.ansafood.ma/",
    "logoUrl": "https://www.ompic.ma/sites/default/files/2024-21%20partie2_0.pdf#page=27",
    "location": [
      "بوسكورة، المغرب",
      "Bouskoura, Maroc"
    ],
    "activity": [
      "مستورد وموزع لمنتجات البحر، منها أصابع سوريمي مجمدة من إسبانيا.",
      "Importateur et distributeur de produits de la mer, dont des bâtonnets de surimi surgelés d’origine espagnole."
    ],
    "reason": [
      "فرصة لحمولة عودة من إسبانيا إذا كانت الشاحنة تحافظ على درجة التجميد المطلوبة.",
      "Un lot de surimi peut convenir à un retour d’Espagne si la remorque tient la température de congélation demandée."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://www.ansafood.ma/",
        "label": "ANSA FOOD · import et distribution"
      },
      {
        "url": "https://www.ansafood.ma/produit/batonnets-de-surimi-sushi",
        "label": "ANSA FOOD · origine du surimi"
      },
      {
        "url": "https://www.azura-atlantic.com/fr/azura-atlantic",
        "label": "Azura Atlantic · aquaculture"
      }
    ],
    "direction": "return",
    "file": "ansa-food.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "ACE Marée",
    "official": "https://acemaree.ma/",
    "logoUrl": "https://acemaree.ma/wp-content/uploads/2021/02/logo-ace-transparante.png",
    "location": [
      "مراكش، المغرب",
      "Marrakech, Maroc"
    ],
    "activity": [
      "تجهز وتوزع المأكولات البحرية. تدرج في قائمة مستورداتها تونة إسبانية مجمدة.",
      "Mareyeur et transformateur. Son tarif des poissons importés mentionne du thon espagnol congelé."
    ],
    "reason": [
      "اسأل عن موعد الدفعة الإسبانية المقبلة وإمكانية استلامها بشاحنة عائدة إلى المغرب.",
      "Demander la date du prochain lot espagnol et proposer son enlèvement par un camion de retour au Maroc."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://acemaree.ma/",
        "label": "ACE Marée · atelier"
      },
      {
        "url": "https://acemaree.ma/wp-content/uploads/2026/10/TARIF-PUBLIC-2.pdf#page=2",
        "label": "ACE Marée · produits importés, octobre 2026"
      },
      {
        "url": "https://www.azura-atlantic.com/fr/azura-atlantic",
        "label": "Azura Atlantic · aquaculture"
      }
    ],
    "direction": "return",
    "file": "ace-maree.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "Bridor",
    "official": "https://www.groupeleduff.com/enseignes/bridor",
    "logoUrl": "https://www.groupeleduff.com/app/uploads/2015/05/Logo-Bridor-2019-1-250x250.jpg",
    "location": [
      "فرنسا",
      "France"
    ],
    "activity": [
      "شركة فرنسية تصنع الخبز والمعجنات المجمدة. تعرض Joyfood في المغرب منتجاتها بموجب شراكة توزيع.",
      "Fabricant français de pains et viennoiseries surgelés. Joyfood référence ses produits dans le cadre d’un partenariat de distribution au Maroc."
    ],
    "reason": [
      "اسأل الموزع المغربي عن موقع التصنيع ونقطة التحميل. إذا كان التحميل في أوروبا، اعرض نقل الطلبية مجمدة في رحلة العودة.",
      "Confirmer avec le distributeur marocain le site de fabrication et le quai de départ. Si le chargement se fait en Europe, proposer un retour en surgelé."
    ],
    "similar": "JCL-LOGISTICA LDA",
    "sources": [
      {
        "url": "https://www.groupeleduff.com/enseignes/bridor",
        "label": "Groupe Le Duff · Bridor"
      },
      {
        "url": "https://www.joyfood.ma/product-category/bridor-fr/pains-fr/",
        "label": "JOYFOOD · distribution au Maroc"
      },
      {
        "url": "https://www.jcllogistica.net/",
        "label": "JCL Logística · fret frigorifique"
      }
    ],
    "direction": "return",
    "file": "bridor.webp",
    "similarSlug": "jcl-logistica-lda"
  },
  {
    "name": "Green Table (Les Frigorifiques Bouzargtoun)",
    "official": "https://greentable.ma/saumon/",
    "logoUrl": "https://greentable.ma/wp-content/uploads/2016/06/logo.png",
    "location": [
      "بوسكورة، المغرب",
      "Bouskoura, Maroc"
    ],
    "activity": [
      "علامة مغربية لتجهيز وتوزيع منتجات البحر. تعرض سلمونا طازجا مستزرعا في النرويج.",
      "Marque marocaine de transformation et distribution de produits de la mer. Sa gamme comprend du saumon frais élevé en Norvège."
    ],
    "reason": [
      "تحقق من نقطة التجميع الأوروبية والوقت المتاح للتوصيل قبل عرض النقل البري إلى بوسكورة.",
      "Vérifier le point de groupage en Europe et le délai de livraison avant de proposer un retour routier vers Bouskoura."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://greentable.ma/saumon/",
        "label": "Green Table · saumon et adresse"
      },
      {
        "url": "https://greentable.ma/lentreprise/",
        "label": "Green Table · entreprise"
      },
      {
        "url": "https://www.azura-atlantic.com/fr/azura-atlantic",
        "label": "Azura Atlantic · aquaculture"
      }
    ],
    "direction": "return",
    "file": "green-table-les-frigorifiques-bouzargtoun.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "KETTARA",
    "official": "https://www.kettara.ma/fr/a-propos.html",
    "logoUrl": "https://media.potatopro.com/kettara-sarl-1200x589.jpg",
    "location": [
      "الدار البيضاء وأكادير، المغرب",
      "Casablanca et Agadir, Maroc"
    ],
    "activity": [
      "تستورد بذور بطاطس معتمدة وتمثل تعاونية Agrico الهولندية في المغرب.",
      "Importateur de plants de pomme de terre certifiés et représentant d’Agrico, coopérative néerlandaise, au Maroc."
    ],
    "reason": [
      "اطلب موعد دفعة بذور البطاطس وتعليمات الحرارة والتهوية لتحديد ملاءمة شاحنة العودة.",
      "Demander le calendrier des lots et leurs consignes de température et de ventilation avant de proposer le véhicule de retour."
    ],
    "similar": "Azura groupe",
    "sources": [
      {
        "url": "https://www.kettara.ma/fr/a-propos.html",
        "label": "KETTARA · importation et implantations"
      },
      {
        "url": "https://www.agricopotatoes.com/media/kyahlwbw/rucip-2025-en.pdf#page=24",
        "label": "RUCIP 2025 · transport des plants"
      }
    ],
    "direction": "return",
    "file": "kettara.webp",
    "similarSlug": "azura-groupe"
  },
  {
    "name": "COPRALIM",
    "official": "https://copralim.ma/",
    "logoUrl": "https://copralim.ma/wp-content/uploads/2025/08/Design-sans-titre-5.png",
    "location": [
      "الدار البيضاء، المغرب",
      "Casablanca, Maroc"
    ],
    "activity": [
      "تستورد منتجات الألبان وتوزعها. يشمل دليل منتجاتها أجبان Quesos El Pastor الإسبانية.",
      "Importateur et distributeur de produits laitiers. Son portefeuille inclut le fromager espagnol Quesos El Pastor."
    ],
    "reason": [
      "اعرض تجميع طلبات الأجبان العائدة من إسبانيا بعد تأكيد مكان الاستلام مع المشتريات.",
      "Proposer le groupage des commandes de fromage au retour d’Espagne après confirmation du lieu d’enlèvement par les achats."
    ],
    "similar": "ALONSO",
    "sources": [
      {
        "url": "https://copralim.ma/a-propos-de-nous/",
        "label": "COPRALIM · activité et siège"
      },
      {
        "url": "https://copralim.ma/products/",
        "label": "COPRALIM · marques référencées"
      },
      {
        "url": "https://www.quesocastellano.es/queserias/el-pastor/",
        "label": "IGP Queso Castellano · fromager à Zamora"
      },
      {
        "url": "https://alonsoforwarding.com/en/sede/morocco/",
        "label": "Alonso Forwarding Morocco · denrées périssables"
      }
    ],
    "direction": "return",
    "file": "copralim.webp",
    "similarSlug": "alonso"
  }
];

