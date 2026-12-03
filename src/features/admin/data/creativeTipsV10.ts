export type DigitalTip = readonly [string, string, string, string, string]
export const tipCategories = [
  [
    "school",
    "التلاميذ",
    "Écoliers"
  ],
  [
    "student",
    "الطلاب والبحث",
    "Étudiants et recherche"
  ],
  [
    "teacher",
    "المعلمون",
    "Enseignants"
  ],
  [
    "employee",
    "الموظفون",
    "Salariés"
  ],
  [
    "trade",
    "التجار",
    "Commerçants"
  ],
  [
    "ai",
    "الذكاء الاصطناعي",
    "Intelligence artificielle"
  ],
  [
    "design",
    "التصميم والمحتوى",
    "Design et contenu"
  ],
  [
    "freelance",
    "العمل الحر",
    "Freelance"
  ],
  [
    "security",
    "الأمن الرقمي",
    "Sécurité numérique"
  ],
  [
    "life",
    "الحياة الرقمية",
    "Vie numérique"
  ],
  [
    "store",
    "الخدمات الرقمية والاشتراكات",
    "Services numériques et abonnements"
  ]
] as const
export const expertTips: readonly DigitalTip[] = [
  [
    "الاسترجاع النشط",
    "أغلق الكتاب واكتب ما تتذكره ثم صحح أخطاءك.",
    "Rappel actif",
    "Fermez le livre, écrivez de mémoire puis corrigez vos erreurs.",
    "school"
  ],
  [
    "المراجعة المتباعدة",
    "راجع الدرس بعد يوم ثم ثلاثة أيام ثم أسبوع.",
    "Révision espacée",
    "Révisez après un jour, trois jours puis une semaine.",
    "school"
  ],
  [
    "دفتر الأخطاء",
    "سجل سبب كل خطأ في التمارين وطريقة تجنبه.",
    "Carnet d’erreurs",
    "Notez la cause de chaque erreur et comment l’éviter.",
    "school"
  ],
  [
    "فهم المسألة",
    "حدد المطلوب والمعطيات قبل استخدام الآلة الحاسبة.",
    "Comprendre le problème",
    "Identifiez la question et les données avant de calculer.",
    "school"
  ],
  [
    "اختبار ذاتي",
    "حول عناوين الدرس إلى أسئلة وأجب دون النظر.",
    "Autoévaluation",
    "Transformez les titres du cours en questions et répondez sans regarder.",
    "school"
  ],
  [
    "وقت التركيز",
    "خصص 25 دقيقة لمهمة واحدة وأوقف التنبيهات.",
    "Temps de concentration",
    "Consacrez 25 minutes à une tâche et coupez les notifications.",
    "school"
  ],
  [
    "خرائط المفاهيم",
    "اربط الأفكار الرئيسية بأسهم توضح العلاقات بينها.",
    "Carte conceptuelle",
    "Reliez les idées principales par des flèches explicatives.",
    "school"
  ],
  [
    "شرح الدرس",
    "اشرح المفهوم لصديق بكلمات بسيطة لتكتشف ما لم تفهمه.",
    "Expliquer le cours",
    "Expliquez une notion simplement à un ami pour repérer vos lacunes.",
    "school"
  ],
  [
    "بطاقات الذاكرة",
    "اكتب سؤالًا واحدًا في كل بطاقة وإجابته على الوجه الآخر.",
    "Cartes mémoire",
    "Mettez une question par carte et la réponse au verso.",
    "school"
  ],
  [
    "قاموس شخصي",
    "احفظ الكلمات الجديدة مع مثال من إنشائك.",
    "Vocabulaire personnel",
    "Enregistrez les mots nouveaux avec votre propre exemple.",
    "school"
  ],
  [
    "تحسين القراءة",
    "حدد الفكرة الأساسية لكل فقرة قبل الانتقال للتالية.",
    "Lecture efficace",
    "Repérez l’idée principale de chaque paragraphe.",
    "school"
  ],
  [
    "تمارين الامتحانات",
    "حل اختبارًا قديمًا بوقت محدد ثم راجع التصحيح.",
    "Annales",
    "Faites un ancien sujet en temps limité puis étudiez le corrigé.",
    "school"
  ],
  [
    "تنظيم الواجبات",
    "ضع موعد التسليم والتذكير لكل واجب في تقويمك.",
    "Agenda des devoirs",
    "Ajoutez échéance et rappel pour chaque devoir.",
    "school"
  ],
  [
    "مسودات التعبير",
    "اكتب مسودة ثم راجع الأفكار والإملاء على مرحلتين.",
    "Rédaction",
    "Rédigez un brouillon puis révisez idées et orthographe séparément.",
    "school"
  ],
  [
    "تعلم النطق",
    "استمع إلى جملة قصيرة وسجل نطقك وقارن التسجيلين.",
    "Prononciation",
    "Écoutez une phrase, enregistrez-vous et comparez.",
    "school"
  ],
  [
    "المصادر المدرسية",
    "قارن الشرح الرقمي مع مقرر المعلم قبل اعتماده.",
    "Sources scolaires",
    "Comparez les explications en ligne au cours de votre enseignant.",
    "school"
  ],
  [
    "التعلم دون إنترنت",
    "نزّل المواد المسموح بها مسبقًا لتدرس دون اتصال.",
    "Étude hors ligne",
    "Téléchargez à l’avance les ressources autorisées.",
    "school"
  ],
  [
    "صور السبورة",
    "سمّ صور الدروس بالمادة والتاريخ لتجدها بسهولة.",
    "Photos du tableau",
    "Nommez les photos de cours par matière et date.",
    "school"
  ],
  [
    "مراجعة الذكاء الاصطناعي",
    "اطلب تلميحًا لمسألة صعبة بدل طلب الحل الكامل.",
    "Indice IA",
    "Demandez un indice plutôt qu’une solution complète.",
    "school"
  ],
  [
    "الراحة الرقمية",
    "ابتعد عن الشاشة أثناء الاستراحة القصيرة بين حصص المراجعة.",
    "Pause numérique",
    "Éloignez-vous de l’écran entre deux séances de révision.",
    "school"
  ],
  [
    "سؤال البحث",
    "صغ سؤالًا محددًا يمكن الإجابة عنه بالأدلة المتاحة.",
    "Question de recherche",
    "Formulez une question précise à laquelle les données peuvent répondre.",
    "student"
  ],
  [
    "كلمات مفتاحية",
    "استخدم مرادفات ومصطلحات بلغتين عند البحث العلمي.",
    "Mots-clés",
    "Utilisez des synonymes et des termes dans deux langues.",
    "student"
  ],
  [
    "المصدر الأصلي",
    "ارجع للدراسة الأصلية بدل الاكتفاء بمنشور يلخصها.",
    "Source primaire",
    "Consultez l’étude originale plutôt qu’un résumé en ligne.",
    "student"
  ],
  [
    "المراجع",
    "سجل المؤلف والعنوان والسنة والرابط عند قراءة كل مصدر.",
    "Bibliographie",
    "Notez auteur, titre, année et lien dès la lecture.",
    "student"
  ],
  [
    "الاقتباس",
    "ميز النص المنقول بعلامات الاقتباس وأضف مرجعه.",
    "Citation",
    "Signalez les passages cités et indiquez leur référence.",
    "student"
  ],
  [
    "تقييم الدراسات",
    "افحص حجم العينة والمنهج وحدود الدراسة قبل الاستنتاج.",
    "Évaluer une étude",
    "Examinez l’échantillon, la méthode et les limites.",
    "student"
  ],
  [
    "إدارة المراجع",
    "استخدم مدير مراجع ونظف التكرارات قبل إعداد القائمة.",
    "Gestion bibliographique",
    "Utilisez un gestionnaire et retirez les doublons.",
    "student"
  ],
  [
    "ملخص المقال",
    "لخص الهدف والمنهج والنتيجة والقيود في أربع جمل.",
    "Résumé d’article",
    "Résumez objectif, méthode, résultat et limites en quatre phrases.",
    "student"
  ],
  [
    "نسخ البيانات",
    "احتفظ بنسخة خام من البيانات قبل أي تنظيف.",
    "Données brutes",
    "Gardez une copie brute avant tout nettoyage.",
    "student"
  ],
  [
    "قابلية التكرار",
    "وثق خطوات التحليل حتى يمكن لشخص آخر تكرارها.",
    "Reproductibilité",
    "Documentez les étapes pour permettre une reproduction.",
    "student"
  ],
  [
    "عرض النتائج",
    "اختر الرسم المناسب للبيانات وأظهر الوحدات والمحاور.",
    "Visualisation",
    "Choisissez le graphique adapté et indiquez axes et unités.",
    "student"
  ],
  [
    "الفرضيات",
    "سجل فرضيتك قبل التحليل لتقلل تحيز النتائج.",
    "Hypothèses",
    "Notez votre hypothèse avant l’analyse pour limiter les biais.",
    "student"
  ],
  [
    "تقرير جماعي",
    "قسّم المهام وحدد مسؤول كل جزء وموعد مراجعته.",
    "Travail collectif",
    "Attribuez chaque partie et une date de révision.",
    "student"
  ],
  [
    "نسخ البحث",
    "احتفظ بإصدارات مؤرخة من البحث ولا تستبدل النسخة الوحيدة.",
    "Versions du mémoire",
    "Conservez des versions datées sans écraser l’unique copie.",
    "student"
  ],
  [
    "العرض الجامعي",
    "خصص لكل شريحة فكرة رئيسية واحدة ودليلًا واضحًا.",
    "Présentation universitaire",
    "Limitez chaque diapositive à une idée et une preuve.",
    "student"
  ],
  [
    "تدريب المناقشة",
    "تدرب على شرح اختيار المنهج وأهم نقاط الضعف.",
    "Soutenance",
    "Entraînez-vous à justifier la méthode et ses limites.",
    "student"
  ],
  [
    "البيانات الحساسة",
    "أزل معرفات المشاركين قبل مشاركة ملفات البحث.",
    "Données sensibles",
    "Retirez les identifiants des participants avant partage.",
    "student"
  ],
  [
    "مراجعة الأقران",
    "اطلب من زميل تحديد الفقرات التي تحتاج إلى دليل.",
    "Relecture par un pair",
    "Demandez à un pair de signaler les affirmations sans preuve.",
    "student"
  ],
  [
    "الملفات الطويلة",
    "استخدم أنماط العناوين لإنشاء فهرس تلقائي.",
    "Documents longs",
    "Utilisez les styles de titres pour une table des matières automatique.",
    "student"
  ],
  [
    "نزاهة البحث",
    "تحقق من كل مرجع يقترحه الذكاء الاصطناعي قبل إدراجه.",
    "Intégrité scientifique",
    "Vérifiez chaque référence proposée par une IA avant de la citer.",
    "student"
  ],
  [
    "أهداف الحصة",
    "ابدأ بهدف قابل للقياس بدل عنوان عام للدرس.",
    "Objectif pédagogique",
    "Commencez par un objectif mesurable plutôt qu’un thème général.",
    "teacher"
  ],
  [
    "تقييم سريع",
    "اختم الحصة بسؤال قصير يكشف مستوى الفهم.",
    "Évaluation rapide",
    "Terminez le cours par une question qui révèle la compréhension.",
    "teacher"
  ],
  [
    "بنك الأسئلة",
    "صنف الأسئلة حسب المهارة والصعوبة وليس الفصل فقط.",
    "Banque de questions",
    "Classez les questions par compétence et difficulté.",
    "teacher"
  ],
  [
    "معايير التصحيح",
    "شارك سلم تقييم واضحًا قبل تسليم المشروع.",
    "Barème",
    "Communiquez un barème clair avant le rendu.",
    "teacher"
  ],
  [
    "تنويع الأنشطة",
    "قدّم مثالًا بصريًا وشرحًا ونشاطًا تطبيقيًا للمفهوم نفسه.",
    "Activités variées",
    "Proposez un visuel, une explication et une application de la notion.",
    "teacher"
  ],
  [
    "التعليم المتمايز",
    "جهز تمرينًا أساسيًا وآخر اختياريًا للمتقدمين.",
    "Différenciation",
    "Préparez un exercice de base et un défi facultatif.",
    "teacher"
  ],
  [
    "المحتوى المتاح",
    "أضف نصًا بديلًا للصور المهمة في مواد الدروس.",
    "Accessibilité",
    "Ajoutez un texte alternatif aux images importantes des cours.",
    "teacher"
  ],
  [
    "حجم الملفات",
    "اضغط ملفات الدروس دون إفساد النص لتسهيل تنزيلها.",
    "Fichiers légers",
    "Compressez les cours sans rendre le texte illisible.",
    "teacher"
  ],
  [
    "التغذية الراجعة",
    "اكتب ملاحظة محددة وخطوة قابلة للتنفيذ لكل خطأ مهم.",
    "Retour pédagogique",
    "Pour chaque erreur importante, donnez un conseil concret.",
    "teacher"
  ],
  [
    "توزيع المشاركة",
    "استخدم سجلًا بسيطًا لتتأكد من مشاركة مختلف التلاميذ.",
    "Participation",
    "Tenez un registre simple pour répartir la participation.",
    "teacher"
  ],
  [
    "القوالب التعليمية",
    "احتفظ بقالب موحد لخطة الدرس والواجبات.",
    "Modèles de cours",
    "Gardez un modèle commun pour cours et devoirs.",
    "teacher"
  ],
  [
    "الاختبار الإلكتروني",
    "جرّب نموذج الاختبار كمتعلم قبل إرساله.",
    "Test en ligne",
    "Testez le questionnaire comme un élève avant diffusion.",
    "teacher"
  ],
  [
    "خصوصية التلاميذ",
    "لا ترفع الأسماء أو الدرجات إلى أدوات عامة دون إذن.",
    "Vie privée des élèves",
    "Ne transmettez pas noms ou notes à des outils publics sans autorisation.",
    "teacher"
  ],
  [
    "الصور التعليمية",
    "استخدم صورًا مرخصة واذكر مصدرها عند الحاجة.",
    "Images pédagogiques",
    "Utilisez des images autorisées et citez leur source si nécessaire.",
    "teacher"
  ],
  [
    "شرح الفيديو",
    "أضف علامات زمنية أو عناوين لأجزاء الفيديو الطويل.",
    "Vidéo de cours",
    "Ajoutez des chapitres aux vidéos longues.",
    "teacher"
  ],
  [
    "الأخطاء الشائعة",
    "حوّل أخطاء الاختبار المتكررة إلى درس مراجعة قصير.",
    "Erreurs fréquentes",
    "Transformez les erreurs récurrentes en mini-leçon.",
    "teacher"
  ],
  [
    "تقويم الحصص",
    "انشر مواعيد التقييم والمواد المطلوبة في مكان واحد.",
    "Calendrier de classe",
    "Centralisez dates d’évaluation et ressources nécessaires.",
    "teacher"
  ],
  [
    "العمل دون شبكة",
    "وفر نسخة PDF قابلة للطباعة للطلاب ضعيفي الاتصال.",
    "Alternative hors ligne",
    "Proposez un PDF imprimable aux élèves mal connectés.",
    "teacher"
  ],
  [
    "مساعدة الذكاء الاصطناعي",
    "راجع الأمثلة والأجوبة المولدة قبل استخدامها في الفصل.",
    "IA pédagogique",
    "Vérifiez exemples et réponses générés avant le cours.",
    "teacher"
  ],
  [
    "مراجعة التدريس",
    "بعد الحصة سجل نشاطًا ناجحًا وآخر يحتاج إلى تحسين.",
    "Bilan de cours",
    "Notez une activité réussie et une à améliorer.",
    "teacher"
  ],
  [
    "أولوية اليوم",
    "اختر ثلاث نتائج مهمة قبل فتح البريد الإلكتروني.",
    "Priorités du jour",
    "Choisissez trois résultats importants avant d’ouvrir vos mails.",
    "employee"
  ],
  [
    "صندوق البريد",
    "خصص فترات للرسائل بدل مقاطعة كل مهمة بإشعار.",
    "Messagerie",
    "Traitez les mails par créneaux plutôt qu’à chaque alerte.",
    "employee"
  ],
  [
    "عنوان واضح",
    "ضع الإجراء المطلوب والموضوع في عنوان الرسالة.",
    "Objet explicite",
    "Indiquez l’action attendue et le sujet dans l’objet du mail.",
    "employee"
  ],
  [
    "محضر الاجتماع",
    "دوّن القرار والمسؤول والموعد لكل إجراء.",
    "Compte rendu",
    "Notez décision, responsable et échéance pour chaque action.",
    "employee"
  ],
  [
    "اجتماع مفيد",
    "أرسل جدول أعمال مختصرًا قبل الاجتماع.",
    "Réunion utile",
    "Envoyez un ordre du jour bref avant la réunion.",
    "employee"
  ],
  [
    "تسليم المهام",
    "أرفق السياق والملفات ومعيار الإنجاز عند التفويض.",
    "Délégation",
    "Joignez contexte, fichiers et critère de réussite.",
    "employee"
  ],
  [
    "قالب المراسلات",
    "احفظ الردود المتكررة كمسودات قابلة للتخصيص.",
    "Réponses types",
    "Gardez des brouillons personnalisables pour les réponses fréquentes.",
    "employee"
  ],
  [
    "جدول البيانات",
    "استخدم التحقق من صحة البيانات لتجنب القيم غير المقبولة.",
    "Validation de données",
    "Utilisez la validation pour éviter les valeurs incorrectes.",
    "employee"
  ],
  [
    "الصيغ المالية",
    "اختبر الصيغة على مثال معروف قبل نسخها لكل الصفوف.",
    "Formules",
    "Testez une formule sur un exemple connu avant de la recopier.",
    "employee"
  ],
  [
    "الملفات المشتركة",
    "حدد صلاحية القراءة أو التعديل حسب حاجة كل زميل.",
    "Fichiers partagés",
    "Attribuez lecture ou modification selon le besoin réel.",
    "employee"
  ],
  [
    "تسمية المستندات",
    "استخدم اسم المشروع والتاريخ ورقم الإصدار.",
    "Nommage",
    "Utilisez projet, date et numéro de version.",
    "employee"
  ],
  [
    "التقويم",
    "أضف وقت التحضير والتنقل إلى مواعيد العمل.",
    "Calendrier",
    "Prévoyez préparation et déplacement dans votre agenda.",
    "employee"
  ],
  [
    "أتمتة متكررة",
    "ابدأ بأتمتة مهمة منخفضة المخاطر واختبر نتيجتها.",
    "Automatisation",
    "Commencez par une tâche peu risquée et vérifiez le résultat.",
    "employee"
  ],
  [
    "تقليل النسخ",
    "استخدم مرجعًا مركزيًا للبيانات بدل جداول متفرقة.",
    "Source unique",
    "Centralisez les données plutôt que de multiplier les tableaux.",
    "employee"
  ],
  [
    "الملاحظات",
    "حوّل الملاحظات إلى إجراءات وحدد من سينفذها.",
    "Notes utiles",
    "Transformez vos notes en actions avec un responsable.",
    "employee"
  ],
  [
    "تقارير الأداء",
    "قارن النتائج بهدف محدد وفترة مماثلة.",
    "Rapport de performance",
    "Comparez les résultats à un objectif et à une période comparable.",
    "employee"
  ],
  [
    "التواصل الكتابي",
    "ضع الخلاصة في البداية والتفاصيل بعدها.",
    "Communication écrite",
    "Placez la conclusion en premier, les détails ensuite.",
    "employee"
  ],
  [
    "المهام الكبيرة",
    "قسّم المشروع إلى نتائج صغيرة قابلة للتحقق.",
    "Grand projet",
    "Divisez le projet en livrables vérifiables.",
    "employee"
  ],
  [
    "العمل عن بعد",
    "اختبر الصوت والملف المشترك قبل بدء العرض.",
    "Télétravail",
    "Testez le son et le fichier partagé avant la présentation.",
    "employee"
  ],
  [
    "سرية العمل",
    "لا تلصق معلومات الشركة السرية في دردشة عامة.",
    "Confidentialité au travail",
    "Ne collez pas de données confidentielles dans un chatbot public.",
    "employee"
  ],
  [
    "تكلفة المنتج",
    "اجمع تكلفة الشراء والرسوم والتوصيل قبل تحديد السعر.",
    "Coût complet",
    "Additionnez achat, frais et livraison avant de fixer le prix.",
    "trade"
  ],
  [
    "هامش الربح",
    "اقسم الربح على سعر البيع لحساب نسبة الهامش.",
    "Marge",
    "Divisez le bénéfice par le prix de vente pour obtenir le taux de marge.",
    "trade"
  ],
  [
    "نقطة التعادل",
    "اقسم المصاريف الثابتة على هامش المساهمة لكل وحدة.",
    "Seuil de rentabilité",
    "Divisez les charges fixes par la marge sur coût variable unitaire.",
    "trade"
  ],
  [
    "فصل الحسابات",
    "افصل مصاريف المتجر عن المصاريف الشخصية في السجل.",
    "Comptes séparés",
    "Séparez dépenses du commerce et dépenses personnelles.",
    "trade"
  ],
  [
    "المخزون",
    "حدد حدًا لإعادة الطلب بناءً على الاستهلاك ومدة التوريد.",
    "Réapprovisionnement",
    "Fixez un seuil selon la consommation et le délai fournisseur.",
    "trade"
  ],
  [
    "جرد دوري",
    "قارن الكمية المسجلة بالكمية الفعلية بانتظام.",
    "Inventaire",
    "Comparez régulièrement quantités enregistrées et réelles.",
    "trade"
  ],
  [
    "دفتر المبيعات",
    "سجل كل بيع بتاريخ وطريقة دفع ورقم طلب فريد.",
    "Journal des ventes",
    "Enregistrez date, paiement et référence unique de chaque vente.",
    "trade"
  ],
  [
    "مراجعة التحويل",
    "طابق مرجع الدفع مع العملية الفعلية ولا تعتمد على الصورة وحدها.",
    "Vérification du paiement",
    "Rapprochez la référence de la transaction réelle, pas de la capture seule.",
    "trade"
  ],
  [
    "توقع السيولة",
    "سجل المبالغ المتوقع دخولها وخروجها خلال الأسابيع القادمة.",
    "Trésorerie",
    "Prévoyez encaissements et décaissements des prochaines semaines.",
    "trade"
  ],
  [
    "الخصومات",
    "احسب أثر الخصم على الربح قبل إطلاق الحملة.",
    "Promotions",
    "Calculez l’effet de la remise sur le bénéfice avant lancement.",
    "trade"
  ],
  [
    "الأسعار الواضحة",
    "اعرض السعر والمدة والشروط قبل الدفع.",
    "Prix transparents",
    "Affichez prix, durée et conditions avant paiement.",
    "trade"
  ],
  [
    "خدمة الزبون",
    "سجل أسباب الشكاوى المتكررة وعالج أصل المشكلة.",
    "Service client",
    "Recensez les plaintes récurrentes et traitez leur cause.",
    "trade"
  ],
  [
    "متابعة الطلب",
    "أرسل تحديثًا واضحًا عند تغير حالة الطلب.",
    "Suivi de commande",
    "Informez le client à chaque changement important de statut.",
    "trade"
  ],
  [
    "قياس الإعلان",
    "قارن تكلفة الحملة بالربح الناتج عنها لا بالمشاهدات فقط.",
    "Mesure publicitaire",
    "Comparez coût et bénéfice généré, pas seulement les vues.",
    "trade"
  ],
  [
    "صور المنتج",
    "استخدم صورًا واضحة وتجنب الادعاءات غير المثبتة.",
    "Photos produits",
    "Utilisez des visuels clairs sans allégations non prouvées.",
    "trade"
  ],
  [
    "تجربة الشراء",
    "اختبر الطلب من الهاتف كزبون جديد.",
    "Parcours d’achat",
    "Testez la commande sur mobile comme un nouveau client.",
    "trade"
  ],
  [
    "المنتج البطيء",
    "راجع الطلب والمخزون قبل إعادة شراء منتج ضعيف المبيعات.",
    "Rotation lente",
    "Analysez demande et stock avant de racheter un produit peu vendu.",
    "trade"
  ],
  [
    "سياسة الاسترجاع",
    "اجعل شروط الإلغاء والاسترجاع متاحة قبل الشراء.",
    "Retours",
    "Rendez les conditions d’annulation et de retour accessibles avant achat.",
    "trade"
  ],
  [
    "مقارنة الموردين",
    "قارن السعر والجودة والموثوقية ومدة التسليم.",
    "Fournisseurs",
    "Comparez prix, qualité, fiabilité et délai.",
    "trade"
  ],
  [
    "معلومات الزبائن",
    "اجمع فقط البيانات اللازمة لإتمام الطلب وخدمته.",
    "Données clients",
    "Collectez uniquement les données nécessaires à la commande et au service.",
    "trade"
  ],
  [
    "طلب واضح",
    "حدد الهدف والجمهور والقيود وشكل الإجابة قبل إرسال الطلب.",
    "Prompt clair",
    "Précisez objectif, public, contraintes et format attendu.",
    "ai"
  ],
  [
    "السياق",
    "قدم مثالًا صغيرًا على النتيجة التي تريدها.",
    "Contexte",
    "Donnez un petit exemple du résultat attendu.",
    "ai"
  ],
  [
    "التحقق من الحقائق",
    "قارن الادعاءات المهمة بمصادر أصلية مستقلة.",
    "Vérification des faits",
    "Comparez les affirmations importantes à des sources originales indépendantes.",
    "ai"
  ],
  [
    "الأسئلة الغامضة",
    "اطلب من الأداة توضيح افتراضاتها قبل الإجابة.",
    "Questions ambiguës",
    "Demandez à l’outil de préciser ses hypothèses.",
    "ai"
  ],
  [
    "تلخيص النصوص",
    "اطلب فصل الحقائق المذكورة عن الاستنتاجات.",
    "Résumé",
    "Demandez de distinguer faits cités et interprétations.",
    "ai"
  ],
  [
    "تحسين الكتابة",
    "حدد النبرة والجمهور واطلب الحفاظ على المعنى الأصلي.",
    "Réécriture",
    "Précisez ton et public et demandez de préserver le sens.",
    "ai"
  ],
  [
    "الترجمة",
    "حدد المصطلحات التي يجب أن تبقى دون ترجمة.",
    "Traduction",
    "Indiquez les termes à conserver dans la langue originale.",
    "ai"
  ],
  [
    "مراجعة الكود",
    "اطلب حالات اختبار للأخطاء والحدود قبل اعتماد الكود.",
    "Revue de code",
    "Demandez des tests d’erreur et de limites avant adoption.",
    "ai"
  ],
  [
    "الاستدلال",
    "اطلب أسباب التوصية والأدلة بدل الاكتفاء بالنتيجة.",
    "Justification",
    "Demandez les raisons et les preuves de la recommandation.",
    "ai"
  ],
  [
    "المقارنة",
    "اكتب معايير المقارنة مسبقًا قبل طلب ترشيح أداة.",
    "Comparaison",
    "Définissez les critères avant de demander un outil recommandé.",
    "ai"
  ],
  [
    "تحليل الملفات",
    "اطلب الإشارة إلى الصف أو الصفحة التي تدعم كل استنتاج.",
    "Analyse de fichiers",
    "Demandez la ligne ou page qui justifie chaque conclusion.",
    "ai"
  ],
  [
    "الأرقام",
    "أعد حساب القيم المالية المهمة بآلة حاسبة مستقلة.",
    "Calculs",
    "Recalculez les montants importants avec une calculatrice indépendante.",
    "ai"
  ],
  [
    "الصور المولدة",
    "راجع النصوص والتفاصيل البصرية قبل نشر الصورة.",
    "Images générées",
    "Relisez textes et détails visuels avant publication.",
    "ai"
  ],
  [
    "الحقوق",
    "لا تستخدم مخرجات تشبه علامة أو عملًا محميًا دون تحقق.",
    "Droits",
    "Vérifiez les droits avant d’utiliser un visuel proche d’une œuvre protégée.",
    "ai"
  ],
  [
    "المعلومات الحديثة",
    "اطلب تواريخ المصادر وتحقق من أنها ما زالت سارية.",
    "Actualité",
    "Demandez les dates des sources et vérifiez leur validité.",
    "ai"
  ],
  [
    "تحديد القيود",
    "اطلب التصريح بالمعلومات الناقصة بدل اختلاق الإجابة.",
    "Limites",
    "Demandez de signaler les informations manquantes plutôt que d’inventer.",
    "ai"
  ],
  [
    "مقارنة النماذج",
    "اختبر المهمة نفسها على الأدوات بمعايير موحدة.",
    "Comparer les modèles",
    "Testez la même tâche avec des critères identiques.",
    "ai"
  ],
  [
    "المراجعة البشرية",
    "راجع أي رسالة أو قرار مهم قبل إرساله أو تنفيذه.",
    "Validation humaine",
    "Relisez toute décision ou communication importante avant exécution.",
    "ai"
  ],
  [
    "البيانات الخاصة",
    "استبدل أسماء وأرقام العملاء ببيانات وهمية أثناء التجربة.",
    "Données privées",
    "Remplacez noms et numéros clients par des données fictives.",
    "ai"
  ],
  [
    "التعلم بالذكاء الاصطناعي",
    "اطلب اختبارًا قصيرًا مع تصحيح بعد إجابتك لا قبلها.",
    "Apprentissage IA",
    "Demandez un quiz corrigé après vos réponses, pas avant.",
    "ai"
  ],
  [
    "هدف التصميم",
    "حدد رسالة واحدة رئيسية قبل ترتيب العناصر.",
    "Objectif visuel",
    "Définissez un message principal avant de composer.",
    "design"
  ],
  [
    "التسلسل البصري",
    "اجعل العنوان الأهم أكبر ثم رتب التفاصيل حسب الأولوية.",
    "Hiérarchie",
    "Agrandissez le titre principal puis classez les détails.",
    "design"
  ],
  [
    "التباين",
    "اختبر وضوح النص على الخلفية خاصة على الهاتف.",
    "Contraste",
    "Vérifiez la lisibilité du texte sur mobile.",
    "design"
  ],
  [
    "المساحات البيضاء",
    "اترك مساحة تنفس بين العناصر بدل ملء كل الفراغات.",
    "Respiration",
    "Laissez de l’espace entre les éléments.",
    "design"
  ],
  [
    "لوحة الألوان",
    "استخدم لونًا رئيسيًا وثانويًا ولون إبراز محدودًا.",
    "Palette",
    "Choisissez une couleur principale, secondaire et un accent limité.",
    "design"
  ],
  [
    "الخطوط",
    "اكتف بخطين متوافقين وتأكد من جودة العربية.",
    "Typographie",
    "Limitez-vous à deux polices compatibles, avec un arabe lisible.",
    "design"
  ],
  [
    "الهوامش",
    "أبعد النصوص المهمة عن أطراف المنشور حتى لا تُقص.",
    "Marges",
    "Éloignez les textes essentiels des bords pour éviter les coupes.",
    "design"
  ],
  [
    "المقاسات",
    "صمم لكل منصة بنسبة أبعاد مناسبة بدل قص النص آليًا.",
    "Formats",
    "Adaptez le ratio à chaque plateforme sans couper les textes.",
    "design"
  ],
  [
    "الشعارات",
    "استخدم شعارًا واضحًا ونسخة عالية الدقة أو متجهية.",
    "Logos",
    "Utilisez un logo net, haute définition ou vectoriel.",
    "design"
  ],
  [
    "النص المختصر",
    "اكتب عنوانًا قصيرًا ودع التفاصيل في وصف المنشور.",
    "Texte court",
    "Gardez un titre bref et les détails dans la légende.",
    "design"
  ],
  [
    "دعوة للإجراء",
    "اجعل الإجراء المطلوب واضحًا ومحددًا في الإعلان.",
    "Appel à l’action",
    "Indiquez clairement l’action attendue.",
    "design"
  ],
  [
    "اختبار التصاميم",
    "قارن نسختين تغير فيهما عنصرًا واحدًا فقط.",
    "Test créatif",
    "Comparez deux versions en modifiant un seul élément.",
    "design"
  ],
  [
    "تنظيم المشاريع",
    "احفظ الملف القابل للتعديل بجانب النسخة المنشورة.",
    "Fichiers sources",
    "Gardez le fichier éditable avec la version publiée.",
    "design"
  ],
  [
    "ضغط الصور",
    "صدّر نسخة مناسبة للويب واحتفظ بالأصل عالي الجودة.",
    "Compression",
    "Exportez une version web et gardez l’original haute qualité.",
    "design"
  ],
  [
    "الفيديو القصير",
    "قدم الفكرة الأساسية في الثواني الأولى دون مقدمات طويلة.",
    "Vidéo courte",
    "Présentez l’idée centrale dès les premières secondes.",
    "design"
  ],
  [
    "الترجمة النصية",
    "أضف ترجمة للفيديو كي يُفهم دون تشغيل الصوت.",
    "Sous-titres",
    "Ajoutez des sous-titres pour comprendre sans son.",
    "design"
  ],
  [
    "الصوت",
    "وازن مستوى الكلام والموسيقى كي يبقى الحوار مفهومًا.",
    "Audio",
    "Équilibrez voix et musique pour garder le dialogue intelligible.",
    "design"
  ],
  [
    "حقوق الوسائط",
    "تحقق من ترخيص الموسيقى والصور قبل الاستخدام التجاري.",
    "Licences",
    "Vérifiez les licences des musiques et images pour usage commercial.",
    "design"
  ],
  [
    "تقويم المحتوى",
    "خطط لمزيج من الشرح والنصائح والإعلانات بدل الإعلان وحده.",
    "Calendrier éditorial",
    "Alternez explications, conseils et publicités.",
    "design"
  ],
  [
    "مراجعة النشر",
    "افتح التصميم على شاشة صغيرة وافحص الإملاء والسعر والرابط.",
    "Contrôle avant publication",
    "Vérifiez sur petit écran orthographe, prix et lien.",
    "design"
  ],
  [
    "تحديد الخدمة",
    "صف النتيجة التي يحصل عليها العميل لا اسم الأداة فقط.",
    "Offre de service",
    "Décrivez le résultat livré, pas seulement l’outil utilisé.",
    "freelance"
  ],
  [
    "نطاق العمل",
    "حدد المطلوب وما لا يشمله الاتفاق قبل البدء.",
    "Périmètre",
    "Définissez les inclusions et exclusions avant de commencer.",
    "freelance"
  ],
  [
    "عرض السعر",
    "اذكر المخرجات والمدة وعدد المراجعات في عرضك.",
    "Devis",
    "Indiquez livrables, délai et nombre de révisions.",
    "freelance"
  ],
  [
    "تقسيم الدفعات",
    "اتفق على مراحل دفع واضحة مرتبطة بالتسليم.",
    "Échelonnement",
    "Convenez d’étapes de paiement liées aux livrables.",
    "freelance"
  ],
  [
    "إدارة التعديلات",
    "وثق طلبات التعديل الجديدة وتأثيرها على السعر والمدة.",
    "Modifications",
    "Documentez les demandes et leur impact sur coût et délai.",
    "freelance"
  ],
  [
    "عينات الأعمال",
    "اعرض نماذج بإذن أصحابها وأخف البيانات الخاصة.",
    "Portfolio",
    "Montrez des travaux autorisés sans données privées.",
    "freelance"
  ],
  [
    "إثبات الجودة",
    "أضف مثالًا يوضح المشكلة والحل والنتيجة في ملف أعمالك.",
    "Étude de cas",
    "Présentez problème, solution et résultat dans votre portfolio.",
    "freelance"
  ],
  [
    "تسعير الوقت",
    "احسب وقت التنفيذ والتواصل والمراجعة ضمن التكلفة.",
    "Tarification",
    "Incluez production, communication et révisions dans le coût.",
    "freelance"
  ],
  [
    "سجل الساعات",
    "سجل وقت كل مهمة لمعرفة المشاريع المربحة.",
    "Suivi du temps",
    "Mesurez le temps par tâche pour identifier les projets rentables.",
    "freelance"
  ],
  [
    "قبول المشروع",
    "تحقق من توفر الوقت والمهارات قبل الالتزام بالموعد.",
    "Acceptation",
    "Vérifiez disponibilité et compétences avant de vous engager.",
    "freelance"
  ],
  [
    "التواصل مع العميل",
    "أرسل تحديثًا مختصرًا عند إتمام كل مرحلة مهمة.",
    "Suivi client",
    "Envoyez un point bref à chaque étape importante.",
    "freelance"
  ],
  [
    "معيار التسليم",
    "اتفق على مقاسات الملفات والصيغ والنسخ قبل التنفيذ.",
    "Critères de livraison",
    "Convenez des dimensions, formats et versions avant production.",
    "freelance"
  ],
  [
    "اختبار الملفات",
    "افتح ملفات التسليم على جهاز آخر قبل إرسالها.",
    "Test des livrables",
    "Ouvrez les fichiers sur un autre appareil avant envoi.",
    "freelance"
  ],
  [
    "التعلم بالمشاريع",
    "طبق المهارة الجديدة في مشروع صغير قابل للنشر.",
    "Apprendre par projet",
    "Appliquez une compétence à un petit projet publiable.",
    "freelance"
  ],
  [
    "التخصص",
    "اختر مجالًا يخدم فئة محددة من العملاء ثم وسع خبرتك.",
    "Spécialisation",
    "Choisissez un domaine pour un public précis puis élargissez.",
    "freelance"
  ],
  [
    "ملف التعريف",
    "اكتب تعريفًا مهنيًا قصيرًا يوضح خبرتك وكيفية التواصل.",
    "Profil professionnel",
    "Présentez brièvement expertise et moyen de contact.",
    "freelance"
  ],
  [
    "مراجعة الاتفاق",
    "احتفظ بنسخة مكتوبة من التعديلات والموافقات.",
    "Accords écrits",
    "Conservez une trace écrite des changements et validations.",
    "freelance"
  ],
  [
    "العمل المتكرر",
    "أنشئ قوالب للمهام المتشابهة مع تخصيصها لكل عميل.",
    "Processus réutilisable",
    "Créez des modèles adaptables aux besoins de chaque client.",
    "freelance"
  ],
  [
    "تقييم المشروع",
    "قارن الوقت والتكلفة الفعلية بالتقدير بعد التسليم.",
    "Bilan de projet",
    "Comparez temps et coût réels aux estimations après livraison.",
    "freelance"
  ],
  [
    "حدود الخدمة",
    "لا تعد بميزات أو نتائج لا تستطيع إثبات قدرتك على تقديمها.",
    "Engagements réalistes",
    "Ne promettez pas de résultats que vous ne pouvez pas assurer.",
    "freelance"
  ],
  [
    "مدير كلمات المرور",
    "استخدم مديرًا موثوقًا لإنشاء كلمة مختلفة لكل حساب.",
    "Gestionnaire de mots de passe",
    "Utilisez un gestionnaire fiable pour chaque mot de passe unique.",
    "security"
  ],
  [
    "المصادقة الثنائية",
    "فعّل مفتاح مرور أو تطبيق مصادقة حيثما أمكن.",
    "Double authentification",
    "Activez une passkey ou une application d’authentification si possible.",
    "security"
  ],
  [
    "رموز الاسترداد",
    "احفظ رموز الاسترداد في مكان منفصل وآمن.",
    "Codes de secours",
    "Conservez les codes de secours dans un lieu séparé et sûr.",
    "security"
  ],
  [
    "التصيد",
    "افتح الموقع من عنوانه المعروف بدل رابط رسالة مشبوهة.",
    "Hameçonnage",
    "Ouvrez le site depuis son adresse connue plutôt qu’un lien suspect.",
    "security"
  ],
  [
    "هوية المرسل",
    "تحقق من نطاق البريد وليس الاسم الظاهر فقط.",
    "Identité de l’expéditeur",
    "Vérifiez le domaine de l’adresse, pas seulement le nom affiché.",
    "security"
  ],
  [
    "المرفقات",
    "لا تفتح ملفًا غير متوقع قبل التأكد من مصدره.",
    "Pièces jointes",
    "Vérifiez l’origine d’un fichier inattendu avant ouverture.",
    "security"
  ],
  [
    "تحديث الأجهزة",
    "فعّل التحديثات الأمنية التلقائية عندما تكون متاحة.",
    "Mises à jour",
    "Activez les mises à jour de sécurité automatiques si disponibles.",
    "security"
  ],
  [
    "صلاحيات التطبيقات",
    "راجع وصول التطبيقات للكاميرا والميكروفون والموقع.",
    "Permissions",
    "Vérifiez l’accès des applications à caméra, micro et localisation.",
    "security"
  ],
  [
    "قفل الجهاز",
    "استخدم رمز قفل قويًا ووقت قفل تلقائي مناسبًا.",
    "Verrouillage",
    "Utilisez un code robuste et un délai de verrouillage adapté.",
    "security"
  ],
  [
    "نسخ احتياطي",
    "احتفظ بنسخة منفصلة واختبر استعادة ملف منها.",
    "Sauvegarde",
    "Gardez une copie séparée et testez la restauration d’un fichier.",
    "security"
  ],
  [
    "الأجهزة المشتركة",
    "تجنب حفظ كلمة المرور على جهاز لا تملكه.",
    "Appareils partagés",
    "N’enregistrez pas votre mot de passe sur un appareil tiers.",
    "security"
  ],
  [
    "مشاركة الشاشة",
    "أغلق الإشعارات والملفات الخاصة قبل مشاركة الشاشة.",
    "Partage d’écran",
    "Fermez notifications et fichiers privés avant partage.",
    "security"
  ],
  [
    "روابط المشاركة",
    "ألغ روابط الملفات العامة عندما تنتهي الحاجة إليها.",
    "Liens publics",
    "Révoquez les liens publics devenus inutiles.",
    "security"
  ],
  [
    "تطبيقات الهاتف",
    "نزّل التطبيقات من مصادر رسمية وتحقق من الناشر.",
    "Applications mobiles",
    "Téléchargez depuis des sources officielles et vérifiez l’éditeur.",
    "security"
  ],
  [
    "التنبيهات البنكية",
    "فعّل إشعارات المعاملات لتلاحظ العمليات غير المعتادة.",
    "Alertes bancaires",
    "Activez les alertes pour repérer les transactions inhabituelles.",
    "security"
  ],
  [
    "طلب عاجل",
    "تحقق عبر قناة معروفة من أي طلب مفاجئ لتحويل الأموال.",
    "Demande urgente",
    "Confirmez toute demande soudaine de virement par un canal connu.",
    "security"
  ],
  [
    "فقدان الهاتف",
    "جهز مسبقًا ميزة العثور على الجهاز وقفل الحساب.",
    "Téléphone perdu",
    "Configurez à l’avance localisation et verrouillage de l’appareil.",
    "security"
  ],
  [
    "صلاحيات المدير",
    "استخدم حسابًا محدود الصلاحيات للمهام اليومية.",
    "Moindre privilège",
    "Utilisez un compte à droits limités pour les tâches courantes.",
    "security"
  ],
  [
    "البيانات المحذوفة",
    "امسح الجهاز بشكل آمن قبل بيعه أو التنازل عنه.",
    "Effacement",
    "Effacez l’appareil de façon sécurisée avant revente ou cession.",
    "security"
  ],
  [
    "اختراق الحساب",
    "غيّر كلمة المرور من جهاز موثوق وألغ الجلسات غير المعروفة.",
    "Compte compromis",
    "Changez le mot de passe depuis un appareil fiable et révoquez les sessions inconnues.",
    "security"
  ],
  [
    "تنظيم الصور",
    "صنف الصور حسب السنة والحدث واحذف النسخ غير اللازمة.",
    "Organisation des photos",
    "Classez par année et événement, retirez les copies inutiles.",
    "life"
  ],
  [
    "مساحة التخزين",
    "افحص الملفات الكبيرة قبل حذف التطبيقات أو الصور المهمة.",
    "Stockage",
    "Repérez les gros fichiers avant de supprimer des données utiles.",
    "life"
  ],
  [
    "البريد المزعج",
    "ألغ الاشتراكات الموثوقة التي لا تقرؤها وبلّغ عن الرسائل المشبوهة.",
    "Courriels indésirables",
    "Désabonnez-vous des listes fiables inutiles et signalez les messages suspects.",
    "life"
  ],
  [
    "الاستهلاك الشهري",
    "راجع الاشتراكات المدفوعة شهريًا وألغ ما لم تعد تحتاجه.",
    "Abonnements",
    "Vérifiez chaque mois les abonnements payants devenus inutiles.",
    "life"
  ],
  [
    "الميزانية الشخصية",
    "سجل المصروفات حسب الفئة وقارنها بميزانيتك الشهرية.",
    "Budget personnel",
    "Classez les dépenses et comparez-les au budget mensuel.",
    "life"
  ],
  [
    "المواعيد",
    "استخدم تقويمًا موحدًا للمواعيد والفواتير المهمة.",
    "Rappels",
    "Centralisez rendez-vous et factures importantes dans un calendrier.",
    "life"
  ],
  [
    "قراءة الوثائق",
    "احفظ نسخة محلية من المستندات المهمة عند توفر اتصال جيد.",
    "Documents essentiels",
    "Gardez une copie locale des documents importants avec une bonne connexion.",
    "life"
  ],
  [
    "الخرائط",
    "نزّل خرائط المنطقة قبل رحلة قد لا يتوفر فيها الإنترنت.",
    "Cartes hors ligne",
    "Téléchargez les cartes avant un voyage à connexion incertaine.",
    "life"
  ],
  [
    "مراقبة البيانات",
    "حدد تنبيهًا لاستهلاك الإنترنت قبل بلوغ حد الباقة.",
    "Consommation de données",
    "Fixez une alerte avant d’atteindre la limite du forfait.",
    "life"
  ],
  [
    "جودة المعلومات",
    "قارن خبرًا متداولًا بمصدر رسمي وتاريخ نشره.",
    "Information fiable",
    "Comparez une nouvelle virale à une source officielle datée.",
    "life"
  ],
  [
    "صور الأطفال",
    "راجع جمهور النشر واستأذن عند مشاركة صور الآخرين.",
    "Photos des enfants",
    "Vérifiez le public et demandez l’accord avant de partager les photos d’autrui.",
    "life"
  ],
  [
    "إدارة الوقت",
    "عطل التنبيهات غير المهمة وخصص وقتًا محددًا للتطبيقات.",
    "Temps d’écran",
    "Coupez les alertes inutiles et fixez un créneau pour les applications.",
    "life"
  ],
  [
    "قراءة العقود",
    "ابحث عن الرسوم والتجديد والإلغاء قبل قبول الاشتراك.",
    "Conditions contractuelles",
    "Repérez frais, renouvellement et annulation avant acceptation.",
    "life"
  ],
  [
    "مقارنة الأجهزة",
    "حدد استخدامك الفعلي وميزانيتك قبل مقارنة المواصفات.",
    "Choix d’appareil",
    "Définissez usage réel et budget avant de comparer les caractéristiques.",
    "life"
  ],
  [
    "إطالة عمر الجهاز",
    "حافظ على التهوية وتجنب تعريض الهاتف للحرارة الزائدة.",
    "Durée de vie",
    "Préservez la ventilation et évitez la chaleur excessive.",
    "life"
  ],
  [
    "المسح الضوئي",
    "تحقق من وضوح الحواف والنص عند تحويل الوثائق إلى PDF.",
    "Numérisation",
    "Vérifiez bords et lisibilité lors de la conversion en PDF.",
    "life"
  ],
  [
    "سهولة القراءة",
    "كبر حجم النص واضبط التباين عند الحاجة.",
    "Lisibilité",
    "Agrandissez le texte et ajustez le contraste si nécessaire.",
    "life"
  ],
  [
    "اتصال الطوارئ",
    "احفظ أرقام الاتصال المهمة أيضًا خارج الخدمات السحابية.",
    "Contacts essentiels",
    "Gardez les numéros importants aussi hors du cloud.",
    "life"
  ],
  [
    "تعلم مهارة",
    "خصص وقتًا أسبوعيًا لمهارة رقمية وطبقها في مهمة حقيقية.",
    "Nouvelle compétence",
    "Réservez un temps hebdomadaire et appliquez une compétence à une tâche réelle.",
    "life"
  ],
  [
    "إعادة التدوير",
    "سلّم الأجهزة التالفة لجهة تدوير مناسبة بعد حذف البيانات.",
    "Recyclage",
    "Confiez les appareils usagés à une filière adaptée après effacement des données.",
    "life"
  ]
]
