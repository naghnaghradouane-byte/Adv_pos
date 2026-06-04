import { Product, Sale, RemoteOrder, StoreSettings, Contact, DebtTransaction, SupplierInvoice } from '../types';

const STORAGE_KEYS = {
  PRODUCTS: 'beauty_pos_products',
  SALES: 'beauty_pos_sales',
  ORDERS: 'beauty_pos_orders',
  SETTINGS: 'beauty_pos_settings',
  CONTACTS: 'beauty_pos_contacts',
  DEBT_TRANSACTIONS: 'beauty_pos_debt_transactions',
  SUPPLIER_INVOICES: 'beauty_pos_supplier_invoices',
};

const DEFAULT_CONTACTS: Contact[] = [
  {
    id: 'contact-001',
    name: 'منال الإبراهيمي',
    phone: '+213 550 88 12 34',
    type: 'customer',
    photoUrl: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=150',
    address: 'حي سعيد حمدين، بئر مراد رايس، الجزائر العاصمة',
    googleMapsUrl: 'https://maps.google.com/?q=36.7322,3.0360',
    notes: 'زبونة ذهبية مخلصة تفضل مستحضرات العناية بالبشرة وسيروم حمض الهيالورونيك.',
    createdAt: new Date().toISOString()
  },
  {
    id: 'contact-002',
    name: 'سفيان لمستحضرات التجميل بالجملة',
    phone: '+213 661 44 99 88',
    type: 'supplier',
    photoUrl: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=150',
    address: 'شارع طنجة، الخروبة، الجزائر العاصمة',
    googleMapsUrl: 'https://maps.google.com/?q=36.7456,3.0891',
    notes: 'المورد الرئيسي لأحمر شفاه شانيل وبارفان ديور. دفع مؤجل 30 يوم.',
    createdAt: new Date().toISOString()
  }
];


const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'prod-001',
    nameAr: "سيروم الهيالورونيك أسيد المرطب",
    nameFr: "Sérum Hydratant Acide Hyaluronique",
    category: "Skincare / العناية بالبشرة",
    pricePieces: 2500, // Price in DZD or arbitrary beauty points
    pricePack: 13500, // 6 pieces (packs of 6) - discount included!
    priceBox: 50000,  // 24 pieces (box of 24) - big discount!
    packSize: 6,
    boxSize: 24,
    stock: 120, // equivalent pieces
    minStock: 20,
    barcode: "3600523889076",
    image: "https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=200",
    costPrice: 1500
  },
  {
    id: 'prod-002',
    nameAr: "أحمر شفاه مطفي فاخر - روج أحمر",
    nameFr: "Rouge à Lèvres Mat Premium - Red",
    category: "Makeup / المكياج",
    pricePieces: 1500,
    pricePack: 8000,  // pack of 6
    priceBox: 30000,  // box of 24
    packSize: 6,
    boxSize: 24,
    stock: 15, // low stock alert trigger!
    minStock: 25,
    barcode: "3600523805625",
    image: "https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=200",
    costPrice: 900
  },
  {
    id: 'prod-003',
    nameAr: "عطر ديور سوفاج أو دو بارفيوم",
    nameFr: "Parfum Dior Sauvage Eau de Parfum",
    category: "Perfumes / العطور",
    pricePieces: 21000,
    pricePack: 115000, // pack of 6
    priceBox: 440000,  // box of 24
    packSize: 6,
    boxSize: 24,
    stock: 45,
    minStock: 8,
    barcode: "3348901368247",
    image: "https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=200",
    costPrice: 14000
  },
  {
    id: 'prod-004',
    nameAr: "ماسكارا تكثيف الرموش السوداء",
    nameFr: "Mascara Volume Intense Noir",
    category: "Makeup / المكياج",
    pricePieces: 1800,
    pricePack: 9800,
    priceBox: 36000,
    packSize: 6,
    boxSize: 24,
    stock: 75,
    minStock: 15,
    barcode: "3600531149971",
    image: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=200",
    costPrice: 1100
  },
  {
    id: 'prod-005',
    nameAr: "كريم أساس لوريال إنفاليبل 24ساعة",
    nameFr: "Fond de Teint L'Oréal Infaillible 24H",
    category: "Skincare / العناية بالبشرة",
    pricePieces: 3200,
    pricePack: 18000,
    priceBox: 68000,
    packSize: 6,
    boxSize: 24,
    stock: 6, // critical stock!
    minStock: 12,
    barcode: "3600523614456",
    image: "https://images.unsplash.com/photo-1522335789203-aabd1fc54bc9?auto=format&fit=crop&q=80&w=200",
    costPrice: 2000
  },
  {
    id: 'prod-006',
    nameAr: "زيت الأركان العضوي النقي للبشرة والشعر",
    nameFr: "Huile d'Argan Organique Pure",
    category: "Organic / مستحضرات طبيعية",
    pricePieces: 2200,
    pricePack: 12000,
    priceBox: 44000,
    packSize: 6,
    boxSize: 24,
    stock: 50,
    minStock: 10,
    barcode: "6111246130023",
    image: "https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?auto=format&fit=crop&q=80&w=200",
    costPrice: 1300
  }
];

const DEFAULT_SETTINGS: StoreSettings = {
  storeName: "The King, Shop Elegance and Beauty",
  ownerName: "RN",
  logoUrl: "/src/assets/images/advanced_sales_logo_1780570377573.png",
  phone: "+213 555 12 34 56",
  address: "نهج ديدوش مراد، الجزائر العاصمة",
  storeLat: 36.7538,
  storeLng: 3.0588,
  geofenceRadius: 150,
  forceStoreLocation: false,
  salespersonCanDiscount: true,
  salespersonCanEditPrices: true,
  salespersonSeeRevenue: false,
  salespersonCanDeleteProducts: false,
  themeColor: 'purple',
  customPosTitle: '',
  customProductsTitle: '',
  customSalesTitle: '',
  customOrdersTitle: '',
  customContactsTitle: '',
  customSettingsTitle: '',
  customAppLogoIcon: 'sparkles',
  customPosIcon: 'ShoppingBag',
  customProductsIcon: 'Database',
  customSalesIcon: 'History',
  customOrdersIcon: 'Smartphone',
  customContactsIcon: 'Users',
  customSettingsIcon: 'Settings',
  salespersonActive: true,
  adsEnabled: true,
  adsText: "🚨 عرض خاص بمناسبة موسم كوزمتكس الصيف: خصومات تصل إلى 30% على جميع منتجات العناية بالبشرة والمكياج الراقي! 🌸✨",
  adsType: "promo"
};

const DEFAULT_ORDERS: RemoteOrder[] = [
  {
    id: 'order-101',
    customerName: "ليندة علوي",
    customerPhone: "+213 661 45 45 12",
    createdAt: new Date(Date.now() - 3600000 * 3).toISOString(), // 3 hours ago
    status: 'pending',
    total: 5800,
    items: [
      {
        productId: 'prod-001',
        nameAr: "سيروم الهيالورونيك أسيد المرطب",
        nameFr: "Sérum Hydratant Acide Hyaluronique",
        qty: 1,
        unit: 'pieces',
        priceSelected: 2500,
        subtotal: 2500
      },
      {
        productId: 'prod-005',
        nameAr: "كريم أساس لوريال إنفاليبل 24ساعة",
        nameFr: "Fond de Teint L'Oréal Infaillible 24H",
        qty: 1,
        unit: 'pieces',
        priceSelected: 3200,
        subtotal: 3200
      }
    ]
  },
  {
    id: 'order-102',
    customerName: "صبيحة بومدين",
    customerPhone: "+213 770 12 88 94",
    createdAt: new Date(Date.now() - 3600000 * 20).toISOString(), // 20 hours ago
    status: 'approved',
    total: 8000,
    items: [
      {
        productId: 'prod-002',
        nameAr: "أحمر شفاه مطفي فاخر - روج أحمر",
        nameFr: "Rouge à Lèvres Mat Premium - Red",
        qty: 1,
        unit: 'pack',
        priceSelected: 8000,
        subtotal: 8000
      }
    ]
  }
];

export const localDb = {
  initialize() {
    if (!localStorage.getItem(STORAGE_KEYS.PRODUCTS)) {
      localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(DEFAULT_PRODUCTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SETTINGS)) {
      localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(DEFAULT_SETTINGS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.ORDERS)) {
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(DEFAULT_ORDERS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SALES)) {
      localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.CONTACTS)) {
      localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(DEFAULT_CONTACTS));
    }
    if (!localStorage.getItem(STORAGE_KEYS.DEBT_TRANSACTIONS)) {
      localStorage.setItem(STORAGE_KEYS.DEBT_TRANSACTIONS, JSON.stringify([]));
    }
    if (!localStorage.getItem(STORAGE_KEYS.SUPPLIER_INVOICES)) {
      localStorage.setItem(STORAGE_KEYS.SUPPLIER_INVOICES, JSON.stringify([]));
    }
  },

  getDebtTransactions(): DebtTransaction[] {
    this.initialize();
    const data = localStorage.getItem(STORAGE_KEYS.DEBT_TRANSACTIONS);
    return data ? JSON.parse(data) : [];
  },

  saveDebtTransactions(txs: DebtTransaction[]) {
    localStorage.setItem(STORAGE_KEYS.DEBT_TRANSACTIONS, JSON.stringify(txs));
  },

  saveDebtTransaction(tx: DebtTransaction) {
    const txs = this.getDebtTransactions();
    const index = txs.findIndex(t => t.id === tx.id);
    if (index > -1) {
      txs[index] = tx;
    } else {
      txs.unshift(tx); // newest first
    }
    this.saveDebtTransactions(txs);
    return tx;
  },

  deleteDebtTransaction(id: string) {
    const txs = this.getDebtTransactions();
    const filtered = txs.filter(t => t.id !== id);
    this.saveDebtTransactions(filtered);
  },

  getSupplierInvoices(): SupplierInvoice[] {
    this.initialize();
    const data = localStorage.getItem(STORAGE_KEYS.SUPPLIER_INVOICES);
    return data ? JSON.parse(data) : [];
  },

  saveSupplierInvoices(invoices: SupplierInvoice[]) {
    localStorage.setItem(STORAGE_KEYS.SUPPLIER_INVOICES, JSON.stringify(invoices));
  },

  saveSupplierInvoice(invoice: SupplierInvoice) {
    const invoices = this.getSupplierInvoices();
    const index = invoices.findIndex(i => i.id === invoice.id);
    if (index > -1) {
      invoices[index] = invoice;
    } else {
      invoices.unshift(invoice); // newest first
    }
    this.saveSupplierInvoices(invoices);
    return invoice;
  },

  deleteSupplierInvoice(id: string) {
    const invoices = this.getSupplierInvoices();
    const filtered = invoices.filter(i => i.id !== id);
    this.saveSupplierInvoices(filtered);
  },

  getContacts(): Contact[] {
    this.initialize();
    const data = localStorage.getItem(STORAGE_KEYS.CONTACTS);
    return data ? JSON.parse(data) : [];
  },

  saveContacts(contacts: Contact[]) {
    localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(contacts));
  },

  saveContact(contact: Contact) {
    const contacts = this.getContacts();
    const index = contacts.findIndex(c => c.id === contact.id);
    if (index > -1) {
      contacts[index] = contact;
    } else {
      contacts.push(contact);
    }
    this.saveContacts(contacts);
    return contact;
  },

  deleteContact(id: string) {
    const contacts = this.getContacts();
    const filtered = contacts.filter(c => c.id !== id);
    this.saveContacts(filtered);
  },

  getProducts(): Product[] {
    this.initialize();
    const data = localStorage.getItem(STORAGE_KEYS.PRODUCTS);
    return data ? JSON.parse(data) : [];
  },

  saveProducts(products: Product[]) {
    localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(products));
  },

  saveProduct(product: Product) {
    const products = this.getProducts();
    const index = products.findIndex(p => p.id === product.id);
    if (index > -1) {
      products[index] = product;
    } else {
      products.push(product);
    }
    this.saveProducts(products);
    return product;
  },

  deleteProduct(id: string) {
    const products = this.getProducts();
    const filtered = products.filter(p => p.id !== id);
    this.saveProducts(filtered);
  },

  getSales(): Sale[] {
    this.initialize();
    const data = localStorage.getItem(STORAGE_KEYS.SALES);
    return data ? JSON.parse(data) : [];
  },

  saveSales(sales: Sale[]) {
    localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(sales));
  },

  saveSale(sale: Sale) {
    const sales = this.getSales();
    sales.unshift(sale); // Newest first
    this.saveSales(sales);

    // Update Product stocks sequentially based on SaleItem units!
    const products = this.getProducts();
    sale.items.forEach(saleItem => {
      const product = products.find(p => p.id === saleItem.productId);
      if (product) {
        let pieceQtyToDeduct = saleItem.qty;
        if (saleItem.unit === 'pack') {
          pieceQtyToDeduct = saleItem.qty * product.packSize;
        } else if (saleItem.unit === 'box') {
          pieceQtyToDeduct = saleItem.qty * product.boxSize;
        }
        product.stock = Math.max(0, product.stock - pieceQtyToDeduct);
      }
    });
    this.saveProducts(products);
    return sale;
  },

  getRemoteOrders(): RemoteOrder[] {
    this.initialize();
    const data = localStorage.getItem(STORAGE_KEYS.ORDERS);
    return data ? JSON.parse(data) : [];
  },

  saveRemoteOrders(orders: RemoteOrder[]) {
    localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));
  },

  saveRemoteOrder(order: RemoteOrder) {
    const orders = this.getRemoteOrders();
    orders.unshift(order);
    this.saveRemoteOrders(orders);
    return order;
  },

  updateRemoteOrderStatus(orderId: string, status: 'approved' | 'rejected') {
    const orders = this.getRemoteOrders();
    const orderIndex = orders.findIndex(o => o.id === orderId);
    if (orderIndex > -1) {
      orders[orderIndex].status = status;
      localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(orders));

      // If approved, deduct stock from products catalog
      if (status === 'approved') {
        const approvedOrder = orders[orderIndex];
        const products = this.getProducts();
        let allStockAvailable = true;

        // Check stock availability
        approvedOrder.items.forEach(item => {
          const product = products.find(p => p.id === item.productId);
          if (product) {
            let deduction = item.qty;
            if (item.unit === 'pack') deduction = item.qty * product.packSize;
            if (item.unit === 'box') deduction = item.qty * product.boxSize;
            if (product.stock < deduction) {
              allStockAvailable = false;
            }
          }
        });

        if (allStockAvailable) {
          approvedOrder.items.forEach(item => {
            const product = products.find(p => p.id === item.productId);
            if (product) {
              let deduction = item.qty;
              if (item.unit === 'pack') deduction = item.qty * product.packSize;
              if (item.unit === 'box') deduction = item.qty * product.boxSize;
              product.stock = Math.max(0, product.stock - deduction);
            }
          });
          this.saveProducts(products);
        } else {
          return { success: false, error: "insufficientStock" };
        }
      }
    }
    return { success: true };
  },

  getSettings(): StoreSettings {
    this.initialize();
    const data = localStorage.getItem(STORAGE_KEYS.SETTINGS);
    return data ? JSON.parse(data) : DEFAULT_SETTINGS;
  },

  saveSettings(settings: StoreSettings) {
    localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(settings));
    return settings;
  },

  exportBackup(): string {
    const data = {
      products: this.getProducts(),
      sales: this.getSales(),
      orders: this.getRemoteOrders(),
      settings: this.getSettings(),
      contacts: this.getContacts(),
      debtTransactions: this.getDebtTransactions(),
      supplierInvoices: this.getSupplierInvoices(),
      exportedAt: new Date().toISOString()
    };
    return JSON.stringify(data, null, 2);
  },

  importBackup(jsonString: string): boolean {
    try {
      const parsed = JSON.parse(jsonString);
      if (parsed.products && Array.isArray(parsed.products)) {
        localStorage.setItem(STORAGE_KEYS.PRODUCTS, JSON.stringify(parsed.products));
      }
      if (parsed.sales && Array.isArray(parsed.sales)) {
        localStorage.setItem(STORAGE_KEYS.SALES, JSON.stringify(parsed.sales));
      }
      if (parsed.orders && Array.isArray(parsed.orders)) {
        localStorage.setItem(STORAGE_KEYS.ORDERS, JSON.stringify(parsed.orders));
      }
      if (parsed.settings) {
        localStorage.setItem(STORAGE_KEYS.SETTINGS, JSON.stringify(parsed.settings));
      }
      if (parsed.contacts && Array.isArray(parsed.contacts)) {
        localStorage.setItem(STORAGE_KEYS.CONTACTS, JSON.stringify(parsed.contacts));
      }
      if (parsed.debtTransactions && Array.isArray(parsed.debtTransactions)) {
        localStorage.setItem(STORAGE_KEYS.DEBT_TRANSACTIONS, JSON.stringify(parsed.debtTransactions));
      }
      if (parsed.supplierInvoices && Array.isArray(parsed.supplierInvoices)) {
        localStorage.setItem(STORAGE_KEYS.SUPPLIER_INVOICES, JSON.stringify(parsed.supplierInvoices));
      }
      return true;
    } catch (e) {
      console.error("Backup import failed", e);
      return false;
    }
  },

  resetDatabase() {
    localStorage.removeItem(STORAGE_KEYS.PRODUCTS);
    localStorage.removeItem(STORAGE_KEYS.SALES);
    localStorage.removeItem(STORAGE_KEYS.ORDERS);
    localStorage.removeItem(STORAGE_KEYS.SETTINGS);
    localStorage.removeItem(STORAGE_KEYS.CONTACTS);
    localStorage.removeItem(STORAGE_KEYS.DEBT_TRANSACTIONS);
    localStorage.removeItem(STORAGE_KEYS.SUPPLIER_INVOICES);
    this.initialize();
  }
};
