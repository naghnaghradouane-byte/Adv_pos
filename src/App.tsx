/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { ShoppingBag, Star, Sparkles, Smartphone, Heart, Share2, CheckCircle, RefreshCw, AlertTriangle, ShieldCheck, PauseCircle, Lock } from 'lucide-react';
import { translations, TranslationKeys } from './locales';
import { localDb } from './db/localDb';
import { Product, Sale, RemoteOrder, StoreSettings, Contact, DebtTransaction, SupplierInvoice } from './types';
import { onAuthStateChanged } from 'firebase/auth';
import { auth, loginWithGoogle, logout } from './db/firebase';
import { syncService } from './db/syncService';

// Component imports
import Navigation from './components/Navigation';
import POSRegister from './components/POSRegister';
import ProductCatalog from './components/ProductCatalog';
import SalesLedger from './components/SalesLedger';
import RemoteInbox from './components/RemoteInbox';
import StoreSettingsPanel from './components/StoreSettingsPanel';
import ContactsManager from './components/ContactsManager';
import DebtInvoiceManager from './components/DebtInvoiceManager';
import GPSProximityBanner from './components/GPSProximityBanner';
import PromoAdvertisementBanner from './components/PromoAdvertisementBanner';
import LoginScreen from './components/LoginScreen';

const getThemeStyles = (color: string) => {
  const mapping = {
    purple: { primary: '#581c87', hover: '#6b21a8', light: '#f3e8ff', text: '#7e22ce', textLight: '#c084fc', border: '#e9d5ff' },
    blue: { primary: '#1e3a8a', hover: '#1d4ed8', light: '#e0f2fe', text: '#2563eb', textLight: '#60a5fa', border: '#bae6fd' },
    green: { primary: '#064e3b', hover: '#047857', light: '#d1fae5', text: '#059669', textLight: '#34d399', border: '#a7f3d0' },
    amber: { primary: '#78350f', hover: '#b45309', light: '#fef3c7', text: '#d97706', textLight: '#fbbf24', border: '#fde68a' },
    rose: { primary: '#881337', hover: '#be123c', light: '#ffe4e6', text: '#e11d48', textLight: '#fb7185', border: '#fecdd3' },
  }[color as 'purple' | 'blue' | 'green' | 'amber' | 'rose'] || { primary: '#581c87', hover: '#6b21a8', light: '#f3e8ff', text: '#7e22ce', textLight: '#c084fc', border: '#e9d5ff' };

  return `
    .bg-purple-900 { background-color: ${mapping.primary} !important; }
    .bg-purple-950 { background-color: ${mapping.primary} !important; }
    .from-purple-900 { --tw-gradient-from: ${mapping.primary} !important; }
    .to-purple-950 { --tw-gradient-to: ${mapping.primary} !important; }
    .text-purple-650 { color: ${mapping.text} !important; }
    .text-purple-700 { color: ${mapping.text} !important; }
    .text-purple-900 { color: ${mapping.primary} !important; }
    .text-purple-950 { color: ${mapping.primary} !important; }
    .text-purple-350 { color: ${mapping.hover} !important; }
    .hover\\:bg-purple-800:hover { background-color: ${mapping.hover} !important; }
    .hover\\:bg-purple-855:hover { background-color: ${mapping.hover} !important; }
    .bg-purple-50 { background-color: ${mapping.light} !important; }
    .border-purple-600 { border-color: ${mapping.text} !important; }
    .border-purple-100 { border-color: ${mapping.border} !important; }
    .text-amber-400 { color: ${mapping.textLight} !important; }
    .text-amber-500 { color: ${mapping.text} !important; }
    .border-amber-400 { border-color: ${mapping.textLight} !important; }
    .text-purple-300 { color: ${mapping.textLight} !important; }
    .text-purple-200 { color: ${mapping.light} !important; }
    .border-purple-800\\/40 { border-color: ${mapping.border} !important; }
    .border-purple-850 { border-color: ${mapping.border} !important; }
  `;
};

export default function App() {
  const [currentTab, setCurrentTab] = useState('pos');
  const [lang, setLang] = useState<'ar' | 'fr'>('ar');
  const [role, setRole] = useState<'director' | 'subordinate'>(() => {
    return (localStorage.getItem('beauty_pos_role') as any) || 'subordinate';
  });
  const [isLoggedIn, setIsLoggedIn] = useState<boolean>(() => {
    return localStorage.getItem('beauty_pos_logged_in') === 'true';
  });

  const handleUpdateRole = (newRole: 'director' | 'subordinate') => {
    setRole(newRole);
    localStorage.setItem('beauty_pos_role', newRole);
  };

  const handleRefundSale = (saleId: string) => {
    const currentSales = localDb.getSales();
    const sale = currentSales.find(s => s.id === saleId);
    if (!sale) return;

    // Restore quantities to stock
    const currentProducts = localDb.getProducts();
    sale.items.forEach(saleItem => {
      const product = currentProducts.find(p => p.id === saleItem.productId);
      if (product) {
        let pieceQtyToAdd = saleItem.qty;
        if (saleItem.unit === 'pack') {
          pieceQtyToAdd = saleItem.qty * product.packSize;
        } else if (saleItem.unit === 'box') {
          pieceQtyToAdd = saleItem.qty * product.boxSize;
        }
        product.stock += pieceQtyToAdd;
      }
    });

    // Save updated products
    localDb.saveProducts(currentProducts);

    // Mark as refunded / voided
    const updatedSales = currentSales.map(s => {
      if (s.id === saleId) {
        return { 
          ...s, 
          isRefunded: true, 
          finalTotal: 0, 
          total: 0, 
          discount: 0,
          items: s.items.map(i => ({ ...i, qty: 0, subtotal: 0 }))
        };
      }
      return s;
    });

    localDb.saveSales(updatedSales);
    loadDbState();
    alert(lang === 'ar' ? 'تمت عملية إرجاع السلع وجرد المخزن بنجاح وتصفير المعاملة!' : 'Retour de marchandise réussi, stocks rétablis !');
  };

  // Application Data States
  const [products, setProducts] = useState<Product[]>([]);
  const [sales, setSales] = useState<Sale[]>([]);
  const [orders, setOrders] = useState<RemoteOrder[]>([]);
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [debtTransactions, setDebtTransactions] = useState<DebtTransaction[]>([]);
  const [supplierInvoices, setSupplierInvoices] = useState<SupplierInvoice[]>([]);
  const [settings, setSettings] = useState<StoreSettings>({
    storeName: "The King, Shop Elegance and Beauty",
    ownerName: "RN",
    logoUrl: "",
    phone: "",
    address: ""
  });

  const [isOnline, setIsOnline] = useState(true);

  // Auth & Sync States
  const [user, setUser] = useState<any>(null);
  const [syncing, setSyncing] = useState<boolean>(false);
  const [syncMessage, setSyncMessage] = useState<string>('');

  // Stand-alone Public Invoice mode variables
  const [isInvoiceUrl, setIsInvoiceUrl] = useState(false);
  const [invoiceParams, setInvoiceParams] = useState<any>(null);

  // Load database on mount
  useEffect(() => {
    // Check if customer is scanning QR invoice link
    const searchParams = new URLSearchParams(window.location.search);
    if (searchParams.get('id') && searchParams.get('total') && searchParams.get('store')) {
      setIsInvoiceUrl(true);
      setInvoiceParams({
        id: searchParams.get('id'),
        store: searchParams.get('store'),
        total: searchParams.get('total'),
        items: searchParams.get('items') || '',
        date: searchParams.get('date') || new Date().toLocaleDateString(),
      });
      return;
    }

    // Initialize POS standard database
    localDb.initialize();
    loadDbState();
  }, []);

  // Authentication and Automatic Sync Effect
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (firebaseUser) => {
      setUser(firebaseUser);
      if (firebaseUser && isOnline) {
        // Run full sync automatically on initial login or reconnect connection
        handleTriggerCloudSync(firebaseUser);
      }
    });
    return () => unsubscribe();
  }, [isOnline]);

  const handleLogin = async () => {
    try {
      await loginWithGoogle();
      setSyncMessage('تم تسجيل الدخول بنجاح! جاري المزامنة..');
    } catch (e: any) {
      setSyncMessage(`فشل تسجيل الدخول: ${e.message || e}`);
    }
  };

  const handleLogout = async () => {
    try {
      await logout();
      setUser(null);
      setSyncMessage('تم تسجيل الخروج بنجاح.');
      setIsLoggedIn(false);
      localStorage.removeItem('beauty_pos_logged_in');
    } catch (e: any) {
      setSyncMessage(`فشل تسجيل الخروج: ${e.message}`);
      setIsLoggedIn(false);
      localStorage.removeItem('beauty_pos_logged_in');
    }
  };

  const handleTriggerCloudSync = async (activeUser = user) => {
    if (!activeUser) {
      setSyncMessage('يرجى تسجيل الدخول أولاً للمزامنة.');
      return;
    }
    setSyncing(true);
    setSyncMessage('جاري تشغيل المزامنة...');
    await syncService.syncEverything(
      (progress) => setSyncMessage(progress),
      (success) => {
        setSyncing(false);
        setSyncMessage(success);
        loadDbState(); // Reload local states after sync finishes
      },
      (error) => {
        setSyncing(false);
        setSyncMessage(`فشل المزامنة: ${error}`);
      }
    );
  };

  const loadDbState = () => {
    setProducts(localDb.getProducts());
    setSales(localDb.getSales());
    setOrders(localDb.getRemoteOrders());
    setSettings(localDb.getSettings());
    setContacts(localDb.getContacts());
    setDebtTransactions(localDb.getDebtTransactions());
    setSupplierInvoices(localDb.getSupplierInvoices());
  };

  const handleSaveContact = (contact: Contact) => {
    localDb.saveContact(contact);
    loadDbState();
  };

  const handleDeleteContact = (id: string) => {
    localDb.deleteContact(id);
    loadDbState();
  };

  const handleSaveDebtTransaction = (tx: DebtTransaction) => {
    localDb.saveDebtTransaction(tx);
    loadDbState();
  };

  const handleDeleteDebtTransaction = (id: string) => {
    localDb.deleteDebtTransaction(id);
    loadDbState();
  };

  const handleSaveSupplierInvoice = (invoice: SupplierInvoice) => {
    localDb.saveSupplierInvoice(invoice);
    loadDbState();
  };

  const handleDeleteSupplierInvoice = (id: string) => {
    localDb.deleteSupplierInvoice(id);
    loadDbState();
  };

  const handleAddSale = (newSale: Sale) => {
    localDb.saveSale(newSale);
    loadDbState(); // updates product stocks & sale journals
  };

  const handleSaveProduct = (prod: Product) => {
    localDb.saveProduct(prod);
    loadDbState();
  };

  const handleDeleteProduct = (id: string) => {
    localDb.deleteProduct(id);
    loadDbState();
  };

  const handleAddRemoteOrder = (order: RemoteOrder) => {
    localDb.saveRemoteOrder(order);
    loadDbState();
  };

  const handleUpdateOrderStatus = (id: string, status: 'approved' | 'rejected') => {
    const res = localDb.updateRemoteOrderStatus(id, status);
    loadDbState();
    return res;
  };

  const handleSaveSettings = (newSettings: StoreSettings) => {
    localDb.saveSettings(newSettings);
    loadDbState();
  };

  const handleExportBackup = (): string => {
    return localDb.exportBackup();
  };

  const handleImportBackup = (json: string): boolean => {
    const res = localDb.importBackup(json);
    if (res) loadDbState();
    return res;
  };

  const handleResetDb = () => {
    localDb.resetDatabase();
    loadDbState();
  };

  // Translations
  const t = translations[lang];

  // Global counts for badge indicators
  const lowStockCount = products.filter(p => p.stock <= p.minStock).length;
  const pendingOrdersCount = orders.filter(o => o.status === 'pending').length;

  // Render stand-alone beautiful customer receipt screen if URL holds params
  if (isInvoiceUrl && invoiceParams) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col justify-center items-center p-4 font-sans text-right" style={{ direction: 'rtl' }}>
        <div className="bg-white rounded-3xl w-full max-w-sm border-t-8 border-purple-950 p-6 shadow-2xl space-y-5 relative">
          <div className="absolute top-4 left-4">
            <ShieldCheck className="w-8 h-8 text-emerald-500" />
          </div>

          <div className="text-center pb-4 border-b border-dashed border-slate-200">
            <span className="text-[10px] bg-purple-100 text-purple-950 font-bold px-3 py-1 rounded-full border border-purple-200 uppercase tracking-widest inline-block">
              فاتورة رقمية موثقة ومعتمدة
            </span>

            <h2 className="text-xl font-black text-purple-950 mt-4">{invoiceParams.store}</h2>
            <p className="text-[10px] text-slate-400 mt-0.5">The King, Shop Elegance and Beauty</p>
          </div>

          <div className="space-y-3.5 text-xs text-slate-600 font-mono">
            <div className="flex justify-between">
              <span>رقم الفاتورة:</span>
              <span className="font-bold text-slate-800">{invoiceParams.id}</span>
            </div>
            <div className="flex justify-between">
              <span>تاريخ الطباعة:</span>
              <span className="text-slate-800">{invoiceParams.date}</span>
            </div>
            <div className="flex justify-between">
              <span>الحالة:</span>
              <span className="text-xs bg-emerald-500/20 text-emerald-800 font-bold px-2 py-0.5 rounded-full inline-block">
                مدفوع ومنتهي (Payé)
              </span>
            </div>

            <div className="pt-3 border-t border-dashed flex justify-between text-purple-950 text-base font-black font-mono">
              <span>المجموع الصافي:</span>
              <span className="text-amber-600 font-extrabold">{invoiceParams.total} ج.م</span>
            </div>
          </div>

          <div className="bg-purple-950 text-white p-3 rounded-2xl text-center text-xs space-y-1 text-purple-100">
            <p className="font-bold text-amber-300">✓ تم حفظ وإثبات المبيعات سحابياً بنجاح</p>
            <p className="text-[9px]">يمكنك حفظ لقطة شاشة (Screenshot) لهذه الفاتورة للرجوع إليها لاحقاً.</p>
          </div>

          {/* Social share actions for mobile */}
          <div className="flex gap-2">
            <button
              onClick={() => {
                if (navigator.share) {
                  navigator.share({
                    title: 'فاتورة تجميلية رقمية',
                    text: `رقم الفاتورة: ${invoiceParams.id} - المجموع: ${invoiceParams.total} ج.م`,
                    url: window.location.href,
                  }).catch(console.error);
                } else {
                  navigator.clipboard.writeText(window.location.href);
                  alert('تم نسخ رابط الفاتورة التفاعلية للهاتف بنجاح!');
                }
              }}
              className="w-full bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs py-2.5 px-3 rounded-xl font-bold transition flex items-center justify-center gap-1.5"
            >
              <Share2 className="w-4 h-4 text-purple-900" />
              مشاركة وحفظ الفاتورة
            </button>
          </div>

          <p className="text-center text-[9px] text-slate-300 italic pt-2">
            نشكركم على اختيار صالون ومحل The King, Shop Elegance and Beauty • جمالك معنا أجمل
          </p>
        </div>
      </div>
    );
  }

  if (!isLoggedIn) {
    return (
      <LoginScreen
        lang={lang}
        setLang={setLang}
        storeName={settings.storeName}
        onLoginSuccess={(newRole) => {
          handleUpdateRole(newRole);
          setIsLoggedIn(true);
          localStorage.setItem('beauty_pos_logged_in', 'true');
        }}
      />
    );
  }

  // Render POS standard administrative UI
  return (
    <div
      className="min-h-screen bg-slate-50 flex flex-col lg:flex-row text-slate-800"
      style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}
      id="root_pos_app"
    >
      <style dangerouslySetInnerHTML={{ __html: getThemeStyles(settings.themeColor || 'purple') }} />
      {/* Dynamic Navigation side margins */}
      <Navigation
        currentTab={currentTab}
        setCurrentTab={setCurrentTab}
        lang={lang}
        setLang={setLang}
        t={t}
        storeName={settings.storeName}
        ownerName={settings.ownerName}
        logoUrl={settings.logoUrl}
        lowStockCount={lowStockCount}
        pendingOrdersCount={pendingOrdersCount}
        isOnline={isOnline}
        setIsOnline={setIsOnline}
        user={user}
        onLogin={handleLogin}
        onLogout={handleLogout}
        onSync={() => handleTriggerCloudSync()}
        syncing={syncing}
        syncMessage={syncMessage}
        role={role}
        onChangeRole={handleUpdateRole}
        onSystemLogout={() => {
          setIsLoggedIn(false);
          localStorage.removeItem('beauty_pos_logged_in');
        }}
        settings={settings}
      />

      {/* Primary Panels panel viewport */}
      <main className="flex-1 p-6 space-y-6 overflow-x-hidden" id="primary_pos_viewport">
        {/* Real-time GPS Proximity Monitor Banner */}
        <GPSProximityBanner contacts={contacts} lang={lang} />

        {/* Global Store Targeted Advertisements & Announcements board */}
        <PromoAdvertisementBanner settings={settings} lang={lang} />

        {/* Sync Offline-First Alert info */}
        {!isOnline && (
          <div className="bg-amber-400/10 border border-amber-300 text-amber-800 px-4 py-3 rounded-2xl text-xs font-bold flex items-center gap-2 animate-pulse" id="sync_alert_pill">
            <AlertTriangle className="w-4 h-4 shrink-0 text-amber-600" />
            <p>
              {lang === 'ar'
                ? 'الوضع المحلي نشط دون اتصال (Offline-First). سيتم المزامنة تلقائياً بمجرد ضغط زر Cloud بالأعلى.'
                : 'Mode hors-ligne actif. Synchronisation cloud différée.'}
            </p>
          </div>
        )}

        {/* View Switch routing */}
        {role === 'subordinate' && settings?.salespersonActive === false ? (
          <div className="flex-1 bg-white p-8 rounded-3xl border border-rose-100 shadow-md flex flex-col items-center justify-center text-center space-y-6 max-w-2xl mx-auto my-12 py-16 animate-in fade-in zoom-in-95 duration-300" id="salesperson_suspended_view">
            <div className="relative">
              <div className="absolute -inset-4 bg-rose-500/10 rounded-full blur-xl animate-pulse"></div>
              <PauseCircle className="relative w-16 h-16 text-rose-600 animate-bounce" />
            </div>
            
            <div className="space-y-2">
              <h2 className="text-xl font-black text-slate-950 font-sans">
                {lang === 'ar' ? 'تم تعليق وإيقاف وضع التشغيل للبائعين مؤقتاً' : 'Activité vendeur momentanément suspendue'}
              </h2>
              <p className="text-sm text-slate-500 max-w-md mx-auto leading-relaxed">
                {lang === 'ar'
                  ? 'يرجى العلم أن المدير العام قام بتعطيل وإيقاف وضع الصلاحيات والبيع الفوري للبائعين في المنظومة مؤقتاً لحماية الحسابات والمخزون.'
                  : 'L\'administrateur a temporairement suspendu l\'accès à la caisse pour les comptes vendeurs.'}
              </p>
            </div>

            <div className="bg-rose-50 border border-rose-100 p-4 rounded-2xl w-full max-w-sm space-y-1 text-right" style={{ direction: 'rtl' }}>
              <p className="text-[11px] text-rose-800 font-extrabold flex items-center gap-1.5 justify-end">
                <span>حالة المنظومة الحالية: معطلة ومجمدة مؤقتاً</span>
                <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping"></span>
              </p>
              <p className="text-[10px] text-rose-605 leading-relaxed font-sans mt-1">
                لا يمكنك إجراء مبيعات، تعديل أسعار، أو إضافة منتجات حتى يقوم المدير العام بإعطاء رمز الأمر وتعديل وضع التشغيل من لوحة التحكم للإعدادات.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md justify-center">
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-2xl flex-1 text-center">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">{lang === 'ar' ? 'مسؤولية النظام' : 'Support'}</span>
                <span className="text-xs font-black text-slate-700">{settings.ownerName}</span>
              </div>
              <div className="bg-slate-50 border border-slate-200/80 p-3 rounded-2xl flex-1 text-center">
                <span className="text-[10px] text-slate-400 block font-bold uppercase">{lang === 'ar' ? 'هاتف التواصل الرئيسي' : 'Contact Direct'}</span>
                <span className="text-xs font-black text-slate-700 font-mono">{settings.phone}</span>
              </div>
            </div>

            <div className="text-[11px] text-slate-400 font-medium">
              {lang === 'ar' ? '🔒 إذا كنت أنت المدير العام، يرجى إدخال رمز التحقق بالأسفل في القائمة الجانبية للتحويل فورياً.' : '🔒 Si vous êtes le Directeur, veuillez déverrouiller le panneau administrateur.'}
            </div>
          </div>
        ) : (
          <>
            {currentTab === 'pos' && (
              <div className="space-y-6 animate-in fade-in duration-300">
                <POSRegister
                  t={t}
                  lang={lang}
                  products={products}
                  onAddSale={handleAddSale}
                  settings={settings}
                  onUpdateSettings={handleSaveSettings}
                  user={user}
                  role={role}
                  contacts={contacts}
                />
              </div>
            )}

            {currentTab === 'products' && (
              <div className="animate-in fade-in duration-300">
                <ProductCatalog
                  t={t}
                  lang={lang}
                  products={products}
                  onSaveProduct={handleSaveProduct}
                  onDeleteProduct={handleDeleteProduct}
                  role={role}
                  settings={settings}
                />
              </div>
            )}

            {currentTab === 'sales' && (
              <div className="animate-in fade-in duration-300">
                <SalesLedger
                  t={t}
                  lang={lang}
                  sales={sales}
                  products={products}
                  storeName={settings.storeName}
                  logoUrl={settings.logoUrl}
                  address={settings.address}
                  role={role}
                  onRefundSale={handleRefundSale}
                  settings={settings}
                />
              </div>
            )}

            {currentTab === 'orders' && (
              <div className="animate-in fade-in duration-300">
                <RemoteInbox
                  t={t}
                  lang={lang}
                  orders={orders}
                  onUpdateOrderStatus={handleUpdateOrderStatus}
                />
              </div>
            )}

            {currentTab === 'contacts' && (
              <div className="animate-in fade-in duration-300">
                <ContactsManager
                  lang={lang}
                  contacts={contacts}
                  onSaveContact={handleSaveContact}
                  onDeleteContact={handleDeleteContact}
                />
              </div>
            )}

            {currentTab === 'debts' && (
              <div className="animate-in fade-in duration-300">
                <DebtInvoiceManager
                  lang={lang}
                  contacts={contacts}
                  sales={sales}
                  debtTransactions={debtTransactions}
                  supplierInvoices={supplierInvoices}
                  onSaveDebtTransaction={handleSaveDebtTransaction}
                  onDeleteDebtTransaction={handleDeleteDebtTransaction}
                  onSaveSupplierInvoice={handleSaveSupplierInvoice}
                  onDeleteSupplierInvoice={handleDeleteSupplierInvoice}
                />
              </div>
            )}

            {currentTab === 'settings' && (
              <div className="animate-in fade-in duration-300">
                <StoreSettingsPanel
                  t={t}
                  lang={lang}
                  settings={settings}
                  role={role}
                  onSaveSettings={handleSaveSettings}
                  onExportBackup={handleExportBackup}
                  onImportBackup={handleImportBackup}
                  onResetDb={handleResetDb}
                />
              </div>
            )}
          </>
        )}
      </main>
    </div>
  );
}
