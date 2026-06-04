export interface TranslationKeys {
  appName: string;
  appSubtitle: string;
  pos: string;
  products: string;
  salesHistory: string;
  remoteOrders: string;
  settings: string;
  searchPlaceholder: string;
  scanBarcode: string;
  total: string;
  discount: string;
  finalTotal: string;
  pay: string;
  paymentMethod: string;
  cash: string;
  card: string;
  emptyCart: string;
  clearCart: string;
  productName: string;
  category: string;
  price: string;
  unit: string;
  qty: string;
  subtotal: string;
  stock: string;
  minStock: string;
  barcode: string;
  pieces: string;
  pack: string;
  box: string;
  lowStockWarning: string;
  pricePieces: string;
  pricePack: string;
  priceBox: string;
  addtocart: string;
  editPrice: string;
  manualPrice: string;
  save: string;
  cancel: string;
  storeName: string;
  ownerName: string;
  logoUrl: string;
  phone: string;
  address: string;
  backupRestore: string;
  backupSuccess: string;
  restoreSuccess: string;
  restoreError: string;
  exportBackup: string;
  importBackup: string;
  syncStatus: string;
  offlineMode: string;
  onlineMode: string;
  simulateSync: string;
  receiptNumber: string;
  date: string;
  seller: string;
  customerSignature: string;
  scanToVerify: string;
  itemsCount: string;
  addSuccess: string;
  checkoutSuccess: string;
  insufficientStock: string;
  unitPieces: string;
  unitPack: string;
  unitBox: string;
  addProduct: string;
  editProduct: string;
  delete: string;
  actions: string;
  customerDetails: string;
  customerName: string;
  customerPhone: string;
  orderStatus: string;
  pending: string;
  approved: string;
  rejected: string;
  approve: string;
  reject: string;
  remoteOrderSim: string;
  submitOrder: string;
  orderReceived: string;
  cameraAccessError: string;
  simulateScan: string;
  aiAdvisor: string;
  aiAdvisorDesc: string;
  askAi: string;
  aiResponsePlaceholder: string;
  aiSuggestPack: string;
  aiSuggestUpsell: string;
  aiDescribeProduct: string;
  originalLabel: string;
}

export const translations: Record<"ar" | "fr", TranslationKeys> = {
  ar: {
    appName: "Advance Sale",
    appSubtitle: "نظام محاسبي متطور وسريع لإدارة نقاط بيع المبيعات والمخازن والتحكم الجغرافي",
    originalLabel: "الاسم الأصلي محفوظ (قفل المالك)",
    pos: "نقطة البيع (POS)",
    products: "المنتجات والمخزن",
    salesHistory: "تاريخ المبيعات",
    remoteOrders: "الطلبات عن بعد",
    settings: "الإعدادات والتحكم",
    searchPlaceholder: "ابحث باسم المنتج أو الباركود...",
    scanBarcode: "مسح باركود (كاميرا)",
    total: "المجموع الإجمالي",
    discount: "خصم / تخفيض",
    finalTotal: "المجموع النهائي",
    pay: "تأكيد البيع وطباعة الفاتورة",
    paymentMethod: "طريقة الدفع",
    cash: "نقداً (Cash)",
    card: "بطاقة بنكية (Card)",
    emptyCart: "السلة فارغة. أضف بعض المنتجات للبدء.",
    clearCart: "تفريغ السلة",
    productName: "اسم المنتج",
    category: "الفئة",
    price: "السعر",
    unit: "الوحدة",
    qty: "الكمية",
    subtotal: "الفرعي",
    stock: "المخزون الحالي",
    minStock: "حد التنبيه",
    barcode: "الباركود",
    pieces: "قطعة",
    pack: "حزمة",
    box: "علبة",
    lowStockWarning: "تنبیه انخفاض المخزون!",
    pricePieces: "سعر القطعة",
    pricePack: "سعر الحزمة",
    priceBox: "سعر العلبة",
    addtocart: "إضافة للسلة",
    editPrice: "تعديل السعر يدوياً",
    manualPrice: "السعر المخصص للبائع",
    save: "حفظ",
    cancel: "إلغاء",
    storeName: "اسم المحل الخاص بك",
    ownerName: "اسم مالك البرنامج",
    logoUrl: "رابط شعار المحل (URL)",
    phone: "رقم الهاتف",
    address: "العنوان",
    backupRestore: "النسخ الاحتياطي والاسترجاع",
    backupSuccess: "تم إنشاء النسخة الاحتياطية بنجاح!",
    restoreSuccess: "تم استرجاع البيانات بنجاح وتحديث النظام!",
    restoreError: "فشل استرجاع البيانات. يرجى التحقق من الملف.",
    exportBackup: "تصدير نسخة احتياطية (JSON)",
    importBackup: "استيراد واسترجاع (JSON)",
    syncStatus: "حالة المزامنة السحابية",
    offlineMode: "يعمل دون اتصال (Offline-First)",
    onlineMode: "متصل بالسحابة (Firebase Sinc)",
    simulateSync: "مزامنة الآن سحابياً",
    receiptNumber: "رقم الفاتورة",
    date: "التاريخ والوقت",
    seller: "البائع المسؤول",
    customerSignature: "توقيع الزبون",
    scanToVerify: "امسح الكود لعرض الفاتورة الرقمية وحفظها بالهاتف",
    itemsCount: "عدد المواد",
    addSuccess: "تمت الإضافة للسلة",
    checkoutSuccess: "تمت عملية البيع وحفظ الفاتورة بنجاح!",
    insufficientStock: "الكمية المطلوبة غير متوفرة في المخزن!",
    unitPieces: "قطعة مفردة",
    unitPack: "حزمة متعددة",
    unitBox: "علبة / كرتونة",
    addProduct: "إضافة منتج جديد",
    editProduct: "تعديل المنتج",
    delete: "حذف",
    actions: "العمليات",
    customerDetails: "تفاصيل الزبون طلب عن بعد",
    customerName: "اسم الزبون",
    customerPhone: "هاتف الزبون",
    orderStatus: "حالة الطلب",
    pending: "قيد الانتظار",
    approved: "مقبول ومخصوم",
    rejected: "مرفوض",
    approve: "قبول الطلب وتعديل المخزن",
    reject: "رفض الطلب",
    remoteOrderSim: "محاكاة إرسال طلب عن بعد للزبائن",
    submitOrder: "إرسال الطلب للنظام",
    orderReceived: "تم إرسال طلبك للصالون/المحل بنجاح ويبحثه البائع حالياً!",
    cameraAccessError: "تعذر تشغيل الكاميرا. يرجى التأكد من الصلاحيات أو استعمال المحاكي السريع.",
    simulateScan: "محاكاة قراءة باركود سريع",
    aiAdvisor: "المستشار الذكي للتجميل (Gemini AI)",
    aiAdvisorDesc: "مستشار مبيعات ذكي يساعدك على ابتكار حزم تجميلية، وأساليب لإقناع الزبائن، وكتابة أوصاف فاخرة للمنتجات.",
    askAi: "استشر الذكاء الاصطناعي",
    aiResponsePlaceholder: "اضغط على أحد الاقتراحات السريعة بالأسفل أو تحدث مع المستشار...",
    aiSuggestPack: "اقترح حزمة مبيعات متكاملة (مثال: العناية بالبشرة)",
    aiSuggestUpsell: "كيف أقنع زبونة بشراء منتج مكمل إضافي؟",
    aiDescribeProduct: "اكتب وصفاً تسويقياً فاخراً لمنتج تجميل بالفرنسية والعربية"
  },
  fr: {
    appName: "Advance Sale",
    appSubtitle: "Logiciel de caisse développé et rapide pour la gestion de ventes",
    originalLabel: "Nom original protégé (Verrou Propriétaire)",
    pos: "Caisse (POS)",
    products: "Produits & Stock",
    salesHistory: "Historique Ventes",
    remoteOrders: "Commandes à Distance",
    settings: "Paramètres & Propriétaire",
    searchPlaceholder: "Chercher par nom ou code-barres...",
    scanBarcode: "Scanner Code-barres (Caméra)",
    total: "Total Brut",
    discount: "Remise / Réduction",
    finalTotal: "Total Net",
    pay: "Confirmer la vente & imprimer",
    paymentMethod: "Mode de paiement",
    cash: "Espèces (Cash)",
    card: "Carte Bancaire",
    emptyCart: "Le panier est vide. Ajoutez des produits.",
    clearCart: "Vider le Panier",
    productName: "Nom de l'article",
    category: "Catégorie",
    price: "Prix",
    unit: "Unité",
    qty: "Qté",
    subtotal: "Sous-total",
    stock: "Stock Actuel",
    minStock: "Alerte Minimum",
    barcode: "Code-barres",
    pieces: "Pièce",
    pack: "Pack",
    box: "Boîte",
    lowStockWarning: "Alerte de rupture de Stock !",
    pricePieces: "Prix Pièce",
    pricePack: "Prix Pack",
    priceBox: "Prix Boîte",
    addtocart: "Ajouter au Panier",
    editPrice: "Modifier le Prix Manuellement",
    manualPrice: "Prix Vendeur Spécifique",
    save: "Enregistrer",
    cancel: "Annuler",
    storeName: "Nom de Votre Boutique",
    ownerName: "Nom du Propriétaire",
    logoUrl: "URL Logo de la Boutique",
    phone: "Numéro Téléphone",
    address: "Adresse de la Boutique",
    backupRestore: "Sauvegarde & Restauration",
    backupSuccess: "Sauvegarde générée avec succès !",
    restoreSuccess: "Données importées avec succès ! Système mis à jour.",
    restoreError: "Échec de restauration. Veuillez vérifier le fichier.",
    exportBackup: "Exporter la Sauvegarde (JSON)",
    importBackup: "Importer une Sauvegarde (JSON)",
    syncStatus: "Statut de Synchronisation Cloud",
    offlineMode: "Mode Hors-ligne Actif (Offline-First)",
    onlineMode: "Connecté au Cloud (Firebase Sinc)",
    simulateSync: "Synchroniser Maintenant",
    receiptNumber: "Fiche de Caisse N°",
    date: "Date & Heure",
    seller: "Caissier Responsable",
    customerSignature: "Signature Client",
    scanToVerify: "Scanner pour sauvegarder ou afficher la facture sur votre mobile",
    itemsCount: "Nombre d'articles",
    addSuccess: "Article ajouté au panier",
    checkoutSuccess: "Vente enregistrée avec succès !",
    insufficientStock: "Quantité en stock insuffisante !",
    unitPieces: "À l'unité",
    unitPack: "Un pack d'articles",
    unitBox: "Une boîte complète",
    addProduct: "Ajouter un Produit",
    editProduct: "Modifier le Produit",
    delete: "Supprimer",
    actions: "Actions",
    customerDetails: "Détails du Client à distance",
    customerName: "Nom du Client",
    customerPhone: "Tél du Client",
    orderStatus: "Statut de la commande",
    pending: "En attente",
    approved: "Acceptée & Déduite",
    rejected: "Rejetée",
    approve: "Valider & Déduire du Stock",
    reject: "Rejeter la Commande",
    remoteOrderSim: "Simulateur Commande à Distance",
    submitOrder: "Soumettre la commande",
    orderReceived: "Votre commande à distance a été envoyée ! Le vendeur est en train de la traiter.",
    cameraAccessError: "Impossible d'accéder à la caméra. Vérifiez les permissions ou utilisez le simulateur rapide.",
    simulateScan: "Simuler un Scan Rapide",
    aiAdvisor: "Conseiller Intelligent Gemini AI",
    aiAdvisorDesc: "Assistant de vente intelligent IA pour créer des offres cosmétiques, d'argumentaires beauté et d'argumentaires d'up-selling parfaits.",
    askAi: "Demander à l'IA",
    aiResponsePlaceholder: "Cliquez sur une suggestion rapide ci-dessous ou tapez votre consigne...",
    aiSuggestPack: "Suggérer un pack beauté complet (ex: Routine Visage)",
    aiSuggestUpsell: "Comment convaincre d'acheter un sérum complémentaire ?",
    aiDescribeProduct: "Rédiger une description commerciale luxueuse en FR/AR"
  }
};
