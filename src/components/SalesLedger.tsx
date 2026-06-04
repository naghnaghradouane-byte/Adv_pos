import React, { useState } from 'react';
import { Search, History, Eye, Tag, AlertCircle, ShieldAlert, Lock, RotateCcw, MapPin, Compass, ExternalLink, Filter, Download, Calendar, User, CreditCard, X } from 'lucide-react';
import { TranslationKeys } from '../locales';
import { Sale, StoreSettings } from '../types';

interface SalesLedgerProps {
  t: TranslationKeys;
  lang: 'ar' | 'fr';
  sales: Sale[];
  storeName: string;
  logoUrl: string;
  address: string;
  role?: 'director' | 'subordinate';
  onRefundSale?: (saleId: string) => void;
  settings?: StoreSettings;
}

export default function SalesLedger({
  t,
  lang,
  sales,
  storeName,
  logoUrl,
  address,
  role = 'director',
  onRefundSale,
  settings
}: SalesLedgerProps) {
  const [search, setSearch] = useState('');
  const [selectedSale, setSelectedSale] = useState<Sale | null>(null);
  
  // Advanced Filter states
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [selectedSeller, setSelectedSeller] = useState('');
  const [paymentMethodFilter, setPaymentMethodFilter] = useState('all');

  // Distinct sellers extract
  const distinctSellers = Array.from(
    new Set(sales.map(s => s.sellerName || (lang === 'ar' ? 'بائع معتمد' : 'Vendeur Agréé')))
  ).filter(Boolean);

  const filteredSales = sales.filter(s => {
    // 1. Text search filter
    const searchLower = search.toLowerCase();
    const matchesSearch = search ? (
      s.id.toLowerCase().includes(searchLower) ||
      (s.sellerName || '').toLowerCase().includes(searchLower) ||
      s.items.some(i => i.nameAr.toLowerCase().includes(searchLower) || i.nameFr.toLowerCase().includes(searchLower)) ||
      (s.location ? (lang === 'ar' ? 'بمحدد موقع GPS' : 'avec localisation gps') : (lang === 'ar' ? 'بدون موقع' : 'sans gps')).toLowerCase().includes(searchLower) ||
      (s.location ? `${s.location.lat.toFixed(4)}, ${s.location.lng.toFixed(4)}` : '').includes(searchLower)
    ) : true;

    // 2. Date ranges filter
    let matchesDate = true;
    if (startDate || endDate) {
      const saleTime = new Date(s.saleDate).getTime();
      if (startDate) {
        const start = new Date(startDate);
        start.setHours(0, 0, 0, 0);
        if (saleTime < start.getTime()) matchesDate = false;
      }
      if (endDate) {
        const end = new Date(endDate);
        end.setHours(23, 59, 59, 999);
        if (saleTime > end.getTime()) matchesDate = false;
      }
    }

    // 3. Seller name filter
    let matchesSeller = true;
    if (selectedSeller) {
      const currentSellerLabel = s.sellerName || (lang === 'ar' ? 'بائع معتمد' : 'Vendeur Agréé');
      if (currentSellerLabel !== selectedSeller) matchesSeller = false;
    }

    // 4. Payment method filter
    let matchesPayment = true;
    if (paymentMethodFilter !== 'all') {
      if (s.paymentMethod !== paymentMethodFilter) matchesPayment = false;
    }

    return matchesSearch && matchesDate && matchesSeller && matchesPayment;
  });

  // CSV Export utility
  const exportToCSV = () => {
    const headers = lang === 'ar' 
      ? ['رقم الفاتورة', 'التاريخ والوقت', 'الزبون / العميل', 'البائع', 'طريقة الدفع', 'المنتجات المباعة', 'المجموع الجزئي', 'الخصم', 'المجموع النهائي', 'موقع GPS']
      : ['ID Facture', 'Date & Heure', 'Client', 'Vendeur', 'Mode de paiement', 'Articles vendus', 'Sous-total', 'Remise', 'Total Net', 'Position GPS'];
    
    const rows = filteredSales.map(s => {
      const dateStr = new Date(s.saleDate).toLocaleString();
      const clientStr = s.customerName || (lang === 'ar' ? 'زبون عابر' : 'Passager');
      const sellerStr = s.sellerName || (lang === 'ar' ? 'بائع معتمد' : 'Vendeur Agréé');
      const payMode = s.paymentMethod === 'cash' 
        ? (lang === 'ar' ? 'نقدي (كاش)' : 'Espèces') 
        : s.paymentMethod === 'card'
        ? (lang === 'ar' ? 'بطاقة بنكية' : 'Carte')
        : (lang === 'ar' ? 'كريدي (دين)' : 'Crédit');
      
      const itemsDetail = s.items.map(i => `${lang === 'ar' ? i.nameAr : i.nameFr} (${i.qty} * ${i.price} ج.م)`).join(' | ');
      const hasGps = s.location ? `${s.location.lat.toFixed(5)},${s.location.lng.toFixed(5)}` : (lang === 'ar' ? 'لا يوجد' : 'Non');
      
      return [
        s.id,
        dateStr,
        clientStr,
        sellerStr,
        payMode,
        itemsDetail,
        s.total,
        s.discount,
        s.finalTotal,
        hasGps
      ];
    });

    const csvContent = [
      '\uFEFF' + headers.join(','), // BOM for excel arabic support
      ...rows.map(row => row.map(val => {
        const text = String(val).replace(/"/g, '""');
        return text.includes(',') || text.includes('\n') || text.includes('"') ? `"${text}"` : text;
      }).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.setAttribute("href", url);
    const dateFormatted = new Date().toISOString().slice(0, 10);
    link.setAttribute("download", `تقرير_المبيعات_${dateFormatted}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const totalRevenue = sales.reduce((acc, curr) => acc + curr.finalTotal, 0);

  // Helper for QR receipt mapping
  const getDynamicQrUrl = (sale: Sale): string => {
    const compactItems = sale.items.map(i => `${i.qty}x ${i.nameFr.slice(0, 8)}`).join(', ');
    const params = new URLSearchParams({
      id: sale.id,
      store: storeName,
      total: sale.finalTotal.toString(),
      items: compactItems,
      date: new Date(sale.saleDate).toLocaleDateString(),
    });
    return `${window.location.origin}/invoice?${params.toString()}`;
  };

  // Extract all manual price adjustments across all sales for administrator auditing oversight
  const allAdjustments = sales.flatMap(s => 
    (s.priceAdjustments || []).map(adj => ({
      ...adj,
      saleId: s.id,
      saleDate: s.saleDate
    }))
  ).sort((a, b) => new Date(b.timestamp).getTime() - new Date(a.timestamp).getTime());

  return (
    <div className="space-y-6" id="sales_ledger_view">
      {/* Overview Analytics Banner */}
      <div className="bg-gradient-to-r from-purple-950 via-purple-900 to-indigo-950 p-6 rounded-2xl border border-amber-500/30 text-white shadow-md flex flex-col md:flex-row justify-between items-center gap-4">
        <div>
          <h2 className="text-md font-bold text-amber-200 flex items-center gap-1.5">
            <History className="w-5 h-5 text-amber-400" />
            {t.salesHistory}
          </h2>
          <p className="text-xs text-purple-200 mt-1">{lang === 'ar' ? 'المحاسبة المباشرة والمبيعات المسجلة بالبرنامج بالجنيه المصري' : 'Comptabilité et ventes enregistrées en EGP'}</p>
        </div>

        {role === 'subordinate' && settings?.salespersonSeeRevenue === false ? (
          <div className="bg-purple-950/40 border border-purple-850 px-6 py-3 rounded-xl text-center md:text-right shrink-0 flex items-center gap-1.5 text-slate-400">
            <Lock className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="text-[9.5px] font-bold text-slate-300 font-sans">{lang === 'ar' ? 'الأرقام المالية مغلقة للمحاسبة' : 'Stats financières masquées'}</span>
          </div>
        ) : (
          <div className="bg-purple-950/40 border border-purple-800/40 px-6 py-3 rounded-xl text-center md:text-right shrink-0">
            <span className="text-[10px] text-purple-300 block uppercase tracking-wide font-extrabold">مجموع الدخل الإجمالي (Revenue)</span>
            <span className="text-xl font-mono font-black text-amber-400">{totalRevenue} ج.م</span>
          </div>
        )}
      </div>

      {/* Grid ledger */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Sales ledger list */}
        <div className="lg:col-span-7 bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          {/* Main search and action hub */}
          <div className="flex flex-col sm:flex-row gap-2">
            <div className="relative flex-1">
              <Search className="absolute right-3 top-2.5 w-4.5 h-4.5 text-slate-400" />
              <input
                type="text"
                placeholder={lang === 'ar' ? 'البحث بالرمز، البائع، أو باسم المنتج...' : 'Chercher par code, vendeur ou article...'}
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="w-full bg-slate-50/80 text-xs text-purple-950 placeholder-purple-400/80 pl-4 pr-10 py-2 rounded-xl border border-slate-200/90 focus:outline-none focus:ring-2 focus:ring-purple-500 font-medium"
                id="ledger_search_field"
              />
            </div>
            
            <div className="flex gap-2 shrink-0">
              {/* Expandable Advanced filters trigger */}
              <button
                onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
                className={`flex-1 sm:flex-none px-3.5 py-1.5 rounded-xl border text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer hover:bg-slate-50 active:scale-95 ${
                  showAdvancedFilters || startDate || endDate || selectedSeller || paymentMethodFilter !== 'all'
                    ? 'border-purple-300 bg-purple-50 text-purple-700 font-extrabold'
                    : 'border-slate-200 text-slate-700 bg-white'
                }`}
                title={lang === 'ar' ? 'فلاتر متقدمة إضافية' : 'Filtres Avancés'}
                id="toggle_filters_btn"
              >
                <Filter className="w-4 h-4" />
                <span>{lang === 'ar' ? 'تصفية متقدمة' : 'Filtres'}</span>
                {(startDate || endDate || selectedSeller || paymentMethodFilter !== 'all') && (
                  <span className="w-1.5 h-1.5 rounded-full bg-purple-600 animate-ping" />
                )}
              </button>

              {/* CSV Exporting hook */}
              <button
                onClick={exportToCSV}
                disabled={filteredSales.length === 0}
                className="flex-1 sm:flex-none px-3.5 py-1.5 bg-slate-900 text-amber-300 hover:bg-slate-800 disabled:opacity-40 disabled:cursor-not-allowed rounded-xl text-xs font-extrabold transition flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 shadow-sm border border-slate-800"
                title={lang === 'ar' ? 'تصدير هذه الفاتورة الفعالة كملف إكسيل CSV' : 'Exporter les ventes filtrées en CSV'}
                id="export_csv_btn"
              >
                <Download className="w-4 h-4 text-amber-400" />
                <span>{lang === 'ar' ? 'تصدير CSV' : 'Export'}</span>
              </button>
            </div>
          </div>

          {/* Advanced collapsible search details drawer */}
          {(showAdvancedFilters || startDate || endDate || selectedSeller || paymentMethodFilter !== 'all') && (
            <div className="bg-slate-50/60 p-4 rounded-xl border border-slate-200/50 grid grid-cols-1 md:grid-cols-3 gap-3.5 animate-in fade-in slide-in-from-top-1.5 duration-250">
              
              {/* Date Filter Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 block flex items-center gap-1 uppercase tracking-wide">
                  <Calendar className="w-3.5 h-3.5 text-purple-650" />
                  <span>{lang === 'ar' ? 'تحديد فترة المبيعات' : 'Données temporelles'}</span>
                </label>
                <div className="flex items-center gap-1">
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="w-full bg-white text-[10px] text-purple-950 px-2 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                    id="filter_start_date"
                  />
                  <span className="text-slate-400 text-xs text-center px-0.5">~</span>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="w-full bg-white text-[10px] text-purple-950 px-2 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                    id="filter_end_date"
                  />
                </div>
              </div>

              {/* Responsible/Seller Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 block flex items-center gap-1 uppercase tracking-wide">
                  <User className="w-3.5 h-3.5 text-purple-650" />
                  <span>{lang === 'ar' ? 'المسؤول / البائع' : 'Filtrer par vendeur'}</span>
                </label>
                <select
                  value={selectedSeller}
                  onChange={(e) => setSelectedSeller(e.target.value)}
                  className="w-full bg-white text-[10px] font-bold text-purple-950 px-2 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                  id="filter_seller_select"
                >
                  <option value="">{lang === 'ar' ? 'جميع الموظفين والبائعين' : 'Tous les vendeurs'}</option>
                  {distinctSellers.map((seller, idx) => (
                    <option key={idx} value={seller}>{seller}</option>
                  ))}
                </select>
              </div>

              {/* Payment Type Selection */}
              <div className="space-y-1">
                <label className="text-[10px] font-black text-slate-500 block flex items-center gap-1 uppercase tracking-wide">
                  <CreditCard className="w-3.5 h-3.5 text-purple-650" />
                  <span>{lang === 'ar' ? 'طريقة الدفع بالفاتورة' : 'Moyen de règlement'}</span>
                </label>
                <div className="flex gap-1.5">
                  <select
                    value={paymentMethodFilter}
                    onChange={(e) => setPaymentMethodFilter(e.target.value)}
                    className="w-full bg-white text-[10px] font-bold text-purple-950 px-2 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-purple-500"
                    id="filter_payment_method"
                  >
                    <option value="all">{lang === 'ar' ? 'جميع طرق الدفع المتاحة' : 'Tous les modes'}</option>
                    <option value="cash">{lang === 'ar' ? 'نقدي (كاش)' : 'Espèces (Cash)'}</option>
                    <option value="card">{lang === 'ar' ? 'الدفع بالفيزا والبطاقة' : 'Carte bancaire'}</option>
                    <option value="credit">{lang === 'ar' ? 'كريدي (على الحساب)' : 'Crédit (Sur Compte)'}</option>
                  </select>

                  {/* Reset all filters action */}
                  {(startDate || endDate || selectedSeller || paymentMethodFilter !== 'all') && (
                    <button
                      onClick={() => {
                        setStartDate('');
                        setEndDate('');
                        setSelectedSeller('');
                        setPaymentMethodFilter('all');
                      }}
                      className="p-1 px-3 bg-red-50 hover:bg-red-100 text-red-650 border border-red-200 rounded-lg text-[10px] font-black shrink-0 transition flex items-center gap-1.5 cursor-pointer active:scale-95"
                      title={lang === 'ar' ? 'إعادة تعيين وبدء تصفية نظيفة' : 'Vider les filtres'}
                      id="reset_filters_btn"
                    >
                      <X className="w-3.5 h-3.5 shrink-0" />
                      <span>{lang === 'ar' ? 'تصفير' : 'Reset'}</span>
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* Active notification metrics for current applied filtering */}
          {(startDate || endDate || selectedSeller || paymentMethodFilter !== 'all' || search) && filteredSales.length > 0 && (
            <div className="flex justify-between items-center text-[10px] text-purple-950 bg-purple-50/50 border border-purple-100 px-3 py-2 rounded-xl font-bold animate-in fade-in duration-200">
              <span className="flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-purple-600 block shrink-0" />
                {lang === 'ar' 
                  ? `تم العثور على ${filteredSales.length} فاتورة مطابقة من أصل ${sales.length} معاملة إجمالية.`
                  : `Résultats filtrés: ${filteredSales.length} sur ${sales.length} factures correspondantes.`}
              </span>
              <button
                onClick={() => {
                  setSearch('');
                  setStartDate('');
                  setEndDate('');
                  setSelectedSeller('');
                  setPaymentMethodFilter('all');
                }}
                className="text-red-650 hover:text-red-700 hover:underline text-[9.5px] font-black cursor-pointer flex items-center gap-0.5"
                id="clear_filter_badge_btn"
              >
                <span>{lang === 'ar' ? 'إلغاء التصفية' : 'Afficher tout'}</span>
              </button>
            </div>
          )}

          {filteredSales.length === 0 ? (
            <div className="py-24 text-center text-slate-400 space-y-2">
              <History className="w-12 h-12 mx-auto opacity-10 text-purple-900" />
              <p className="text-xs font-bold">لا يوجد فواتير مبيعات مسجلة حتى الآن.</p>
            </div>
          ) : (
            <div className="divide-y divide-slate-100 max-h-[440px] overflow-y-auto pr-1 space-y-2">
              {filteredSales.map((sale) => (
                <div
                  key={sale.id}
                  onClick={() => setSelectedSale(sale)}
                  className={`p-3.5 rounded-xl border transition-all duration-300 cursor-pointer flex justify-between items-center ${
                    selectedSale?.id === sale.id
                      ? 'bg-purple-50 border-purple-300'
                      : 'bg-slate-50/50 border-slate-100 hover:bg-slate-50'
                  }`}
                  id={`sale_row_${sale.id}`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-xs font-mono font-black text-purple-950">{sale.id}</span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-full font-extrabold ${
                        sale.paymentMethod === 'cash' 
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' 
                          : sale.paymentMethod === 'card'
                          ? 'bg-cyan-50 text-cyan-750 border border-cyan-100'
                          : 'bg-purple-100 text-purple-750 border border-purple-200'
                      }`}>
                        {sale.paymentMethod === 'cash' 
                          ? t.cash 
                          : sale.paymentMethod === 'card' 
                          ? t.card 
                          : (lang === 'ar' ? 'كريدي (على الحساب)' : 'Crédit')}
                      </span>
                      {sale.discount > 0 && (
                        <span className="text-[9px] bg-red-100 text-red-700 px-2 py-0.5 rounded-full font-bold">
                          {t.discount}: {sale.discount} ج.م
                        </span>
                      )}
                      {sale.priceAdjustments && sale.priceAdjustments.length > 0 && (
                        <span className="text-[9px] bg-amber-100 text-amber-700 px-2 py-0.5 rounded-full font-bold flex items-center gap-0.5">
                          <Eye className="w-2.5 h-2.5" />
                          تعديل يدوي
                        </span>
                      )}
                    </div>
                    <p className="text-[10px] text-slate-400 font-mono">
                      {new Date(sale.saleDate).toLocaleString()}
                    </p>
                    <p className="text-[10px] text-purple-900 font-medium font-sans">
                      المسؤول: {sale.sellerName || 'بائع معتمد'} • {sale.items.length} أصناف
                      {sale.customerName && (
                        <span className="text-blue-750 font-bold"> • الزبون: {sale.customerName}</span>
                      )}
                    </p>
                  </div>

                  <div className="text-right">
                    <span className="text-sm font-mono font-black text-slate-800">{sale.finalTotal} ج.م</span>
                    <span className="text-[9px] text-slate-400 block hover:underline text-purple-900 font-black flex items-center justify-end gap-1">
                      <Eye className="w-3 h-3" />
                      عرض
                    </span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Selected invoice live inspect drawer */}
        <div className="lg:col-span-5">
          {selectedSale ? (
            <div className="bg-white rounded-2xl border border-slate-200/80 shadow-md p-5 space-y-5 animate-in fade-in slide-in-from-bottom-3" id="ledger_invoice_detail_view">
              <div className="text-center pb-4 border-b border-dashed border-slate-200">
                <img
                  src={logoUrl || "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=150"}
                  alt="Logo"
                  className="w-12 h-14 object-cover mx-auto rounded-full border border-amber-400"
                  onError={(e) => {
                    (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=150";
                  }}
                />
                <h3 className="text-sm font-black text-purple-950 mt-1">{storeName}</h3>
                <p className="text-[9px] text-slate-400 font-mono">فاتورة البيع: {selectedSale.id}</p>
              </div>

              {/* Sale Metadata Grid */}
              <div className="grid grid-cols-2 gap-2 text-[10.5px] bg-slate-50 p-2.5 rounded-xl border border-slate-100" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                <div className="space-y-0.5">
                  <span className="text-slate-400 block font-bold">{lang === 'ar' ? 'تاريخ العملية:' : 'Date de vente :'}</span>
                  <span className="text-slate-800 font-mono font-bold block">{new Date(selectedSale.saleDate).toLocaleString()}</span>
                </div>
                <div className="space-y-0.5">
                  <span className="text-slate-400 block font-bold">{lang === 'ar' ? 'البائع المسؤول:' : 'Opérateur :'}</span>
                  <span className="text-slate-850 font-bold block">{selectedSale.sellerName || (lang === 'ar' ? 'بائع مخصص' : 'Opérateur agréé')}</span>
                </div>
                <div className="space-y-0.5 pt-1.5 border-t border-slate-200/50">
                  <span className="text-slate-400 block font-bold">{lang === 'ar' ? 'الزبون / العميل:' : 'Nom Client :'}</span>
                  <span className="text-blue-800 font-extrabold block">{selectedSale.customerName || (lang === 'ar' ? 'زبون عابر' : 'Passager')}</span>
                </div>
                <div className="space-y-0.5 pt-1.5 border-t border-slate-200/50">
                  <span className="text-slate-400 block font-bold">{lang === 'ar' ? 'طريقة الدفع:' : 'Mode de règlement :'}</span>
                  <span className="text-purple-800 font-black block">
                    {selectedSale.paymentMethod === 'cash' 
                      ? (lang === 'ar' ? 'نقدي (كاش)' : 'Espèces') 
                      : selectedSale.paymentMethod === 'card'
                      ? (lang === 'ar' ? 'بطاقة بنكية' : 'Carte')
                      : (lang === 'ar' ? 'كريدي (على الحساب)' : 'Crédit')}
                  </span>
                </div>
              </div>

              {/* Items row */}
              <div className="space-y-2 text-xs border-b pb-3">
                <span className="text-[10px] text-slate-400 font-bold block mb-1">المواد المدرجة بالطلب:</span>
                {selectedSale.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start font-mono border-b border-slate-50 pb-2">
                    <div className="flex-1 pr-2">
                      <p className="font-bold text-slate-800 truncate">
                        {lang === 'ar' ? item.nameAr : item.nameFr}
                      </p>
                      <span className="text-[9px] text-slate-400">
                        {item.qty} x {item.price} ج.م ({item.unit === 'pieces' ? 'قطعة' : item.unit === 'pack' ? 'حزمة' : 'علبة'})
                      </span>
                    </div>
                    <span className="font-bold text-slate-700 font-mono">{item.subtotal} ج.م</span>
                  </div>
                ))}
              </div>

              {/* Ledger breakdown */}
              <div className="bg-slate-50 p-3 rounded-xl text-xs space-y-1 max-w-full font-mono">
                <div className="flex justify-between text-slate-500 font-mono">
                  <span>{lang === 'ar' ? 'المجموع الجزئي:' : 'Sous-total:'}</span>
                  <span>{selectedSale.total} ج.م</span>
                </div>
                {selectedSale.discount > 0 && (
                  <div className="flex justify-between text-red-500 font-mono">
                    <span>{t.discount}:</span>
                    <span>-{selectedSale.discount} ج.م</span>
                  </div>
                )}
                <div className="flex justify-between text-purple-950 font-black pt-1 border-t border-slate-200 font-mono">
                  <span>{lang === 'ar' ? 'المجموع النهائي:' : 'Total net:'}</span>
                  <span>{selectedSale.finalTotal} ج.م</span>
                </div>
              </div>

              {/* INDIVIDUAL BILL PRICE ADJUSTMENT AUDIT TRAIL */}
              {selectedSale.priceAdjustments && selectedSale.priceAdjustments.length > 0 && (
                <div className="bg-amber-50 rounded-xl border border-amber-250 p-3 space-y-2 text-xs">
                  <div className="flex items-center gap-1.5 text-amber-800 font-bold">
                    <ShieldAlert className="w-3.5 h-3.5" />
                    <span>سجل تعديل الأسعار بالفاتورة</span>
                  </div>
                  <div className="space-y-1.5 text-[10px] text-slate-600">
                    {selectedSale.priceAdjustments.map((adj, i) => (
                      <div key={i} className="bg-white border p-2 rounded-lg space-y-1">
                        <div className="flex justify-between">
                          <span className="font-bold text-slate-800">{lang === 'ar' ? adj.productNameAr : adj.productNameFr}</span>
                          <span className="text-amber-700 font-bold">{adj.adjustedPrice} ج.م </span>
                        </div>
                        <div className="flex justify-between text-slate-400">
                          <span>السعر المرجعي: {adj.originalPrice} ج.م</span>
                          <span>الوحدة: {adj.unit === 'pieces' ? 'قطعة' : 'كرتون'}</span>
                        </div>
                        <div className="pt-1 border-t text-slate-400 flex justify-between font-mono">
                          <span>البائع: {adj.username}</span>
                          <span>{new Date(adj.timestamp).toLocaleString()}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SALE LOCALIZATION DETAILS FOR STORE MANAGEMENT AUDIT */}
              {selectedSale.location ? (
                <div className="bg-slate-50 rounded-xl border border-slate-200/65 p-3.5 space-y-2 text-xs" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                  <div className="flex items-center gap-1.5 text-blue-800 font-bold">
                    <MapPin className="w-4 h-4 text-blue-600" />
                    <span>{lang === 'ar' ? 'الموقع الجغرافي للمعاملة' : 'Géolocalisation de la vente'}</span>
                  </div>
                  
                  <div className="space-y-1 text-[10px] text-slate-600 font-mono">
                    <div className="flex justify-between">
                      <span className="text-slate-400">{lang === 'ar' ? 'خطي الطول والعرض:' : 'Coordonnées:'}</span>
                      <span className="font-bold text-slate-800 font-mono">
                        {selectedSale.location.lat.toFixed(5)}, {selectedSale.location.lng.toFixed(5)}
                      </span>
                    </div>

                    {selectedSale.location.accuracy && (
                      <div className="flex justify-between">
                        <span className="text-slate-400">{lang === 'ar' ? 'الدقة التقديرية (GPS):' : 'Précision GPS:'}</span>
                        <span className="text-slate-500">± {selectedSale.location.accuracy} متر</span>
                      </div>
                    )}

                    <div className="pt-2 border-t flex justify-end">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${selectedSale.location.lat},${selectedSale.location.lng}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="bg-white hover:bg-slate-100 text-blue-600 border border-slate-200/80 px-2.5 py-1.5 rounded-lg font-bold flex items-center gap-1 transition text-[9px] cursor-pointer"
                      >
                        <ExternalLink className="w-3 h-3 text-blue-500" />
                        <span>{lang === 'ar' ? 'عرض على خرائط Google' : 'Ouvrir Google Maps'}</span>
                      </a>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-slate-50/55 rounded-xl border border-dashed border-slate-200 p-3 text-center text-slate-400 text-[10px]" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                  ⚠️ {lang === 'ar' ? 'لا تتوفر إحداثيات GPS لهذا البيع (معاملة قياسية)' : 'Aucun point GPS associé à cette vente'}
                </div>
              )}

              {/* Offline Receipt Link and scan QR */}
              <div className="pt-2 text-center text-xs space-y-2 border-t">
                <p className="text-[9px] text-purple-900 font-bold">{t.scanToVerify}</p>
                <div className="w-24 h-24 bg-slate-50 border rounded-xl mx-auto p-2 border-slate-200 shadow-sm">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=100x100&data=${encodeURIComponent(getDynamicQrUrl(selectedSale))}`}
                    alt="QR"
                    className="w-full h-full object-contain"
                  />
                </div>
                <button
                  onClick={() => {
                    window.open(getDynamicQrUrl(selectedSale), '_blank');
                  }}
                  className="text-[9px] text-amber-600 font-bold hover:underline font-sans"
                >
                  {lang === 'ar' ? 'فتح الفاتورة التفاعلية بالمتصفح' : 'Ouvrir sur le navigateur'}
                </button>
              </div>

              {/* Refund and Voiding controls (Returns management) */}
              <div className="pt-2 border-t border-slate-100 flex flex-col gap-2">
                {selectedSale.isRefunded ? (
                  <div className="p-3 bg-red-500/10 border border-red-200 text-red-700 rounded-xl text-center font-bold text-[10px] space-y-1 animate-in fade-in" id="refund_indicator_active">
                    <p className="font-extrabold flex items-center justify-center gap-1">
                      <RotateCcw className="w-3.5 h-3.5" />
                      <span>{lang === 'ar' ? 'معاملة مرتجعة (تم إلغاء السند)' : 'Transaction Annulée / Remboursée'}</span>
                    </p>
                    <p className="text-[9px] font-normal text-slate-500">
                      {lang === 'ar' ? 'تم جرد وإرجاع السلع بالكامل للمستودع وتصفير السند.' : 'Les articles ont été réintégrés avec succès.'}
                    </p>
                  </div>
                ) : role === 'director' ? (
                  <button
                    onClick={() => {
                      if (confirm(lang === 'ar' ? 'تسهيل عملية إرجاع السلع: هل تود جرد وإلغاء هذه الفاتورة الكلي وتصفير مبيعاتها؟' : 'Voulez-vous réintégrer ces articles et annuler cette vente ?')) {
                        if (onRefundSale) onRefundSale(selectedSale.id);
                        setSelectedSale(prev => prev ? { ...prev, isRefunded: true } : null);
                      }
                    }}
                    className="w-full bg-rose-650 hover:bg-rose-600 text-white font-black text-[10px] py-2 px-3 rounded-xl transition duration-200 cursor-pointer flex items-center justify-center gap-1.5 shadow active:scale-95"
                    id="return_goods_easy_btn"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    {lang === 'ar' ? 'تسهيل عملية إرجاع السلع (إلغاء وتصفير)' : 'Rembourser et Annuler la Vente'}
                  </button>
                ) : (
                  <div className="p-2.5 bg-slate-100 border rounded-xl text-slate-500 text-center font-bold text-[9px] flex items-center justify-center gap-1.5" id="locked_refund_adjoint_notice">
                    <Lock className="w-3.5 h-3.5 text-slate-400 shrink-0 animate-pulse" />
                    <span>
                      {lang === 'ar' ? 'تعديل أو إرجاع السلع للفواتير يتطلب صلاحية المدير العام' : 'Annulation réservée au Directeur (Salt)'}
                    </span>
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div className="bg-slate-50/50 rounded-2xl border-2 border-dashed border-slate-200 p-12 text-center text-slate-400 text-xs">
              <Tag className="w-8 h-8 text-slate-350 mx-auto opacity-40 mb-2" />
              حدد فاتورة مبيعات من القائمة لمراجعتها بالكامل أو توليد كود الـ QR الخاص بها للهاتف المحمول دقة بدقة.
            </div>
          )}
        </div>
      </div>

      {/* CENTRALIZED COMPREHENSIVE ADMINISTRATIVE CONTROL LEDGER CARD */}
      <div className="bg-white p-5 rounded-2xl border border-slate-100 shadow-sm space-y-4" id="admin_audit_price_adjustments_trail">
        <h3 className="text-sm font-extrabold text-slate-850 flex items-center gap-1.5 border-b pb-2">
          <ShieldAlert className="w-4 h-4 text-purple-900" />
          <span>سجل الرقابة الإدارية لتعديل الأسعار اليدوية (المرصد المركزي)</span>
          <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full font-bold">
            {allAdjustments.length} مخالفات / تعديلات
          </span>
        </h3>

        {allAdjustments.length === 0 ? (
          <div className="py-12 text-center text-slate-405 space-y-1">
            <AlertCircle className="w-8 h-8 mx-auto text-slate-350 opacity-40" />
            <p className="text-xs font-medium">سجل تعديلات الأسعار اليدوية نظيف وسليم. جميع المعاملات جرت بالأسعار الرسمية المعتمدة.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-right text-xs border-collapse">
              <thead>
                <tr className="border-b text-slate-450 bg-slate-50">
                  <th className="py-2.5 px-3">رقم الفاتورة</th>
                  <th className="py-2.5 px-3">المنتج المعني</th>
                  <th className="py-2.5 px-3">الوحدة المستخدمة</th>
                  <th className="py-2.5 px-3 text-center">السعر السابق</th>
                  <th className="py-2.5 px-3 text-center bg-amber-50 text-amber-900 font-black">السعر المعدل</th>
                  <th className="py-2.5 px-3">اسم البائع بالمنظومة</th>
                  <th className="py-2.5 px-3">الطابع الزمني للتعديل</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {allAdjustments.map((adj, i) => (
                  <tr
                    key={i}
                    className="hover:bg-slate-50 transition cursor-pointer"
                    onClick={() => {
                      const associatedSale = sales.find(s => s.id === adj.saleId);
                      if (associatedSale) {
                        setSelectedSale(associatedSale);
                        document.getElementById('ledger_invoice_detail_view')?.scrollIntoView({ behavior: 'smooth' });
                      }
                    }}
                  >
                    <td className="py-3 px-3 font-mono font-bold text-purple-950 underline">{adj.saleId}</td>
                    <td className="py-3 px-3 font-medium">
                      {lang === 'ar' ? adj.productNameAr : adj.productNameFr}
                    </td>
                    <td className="py-3 px-3">
                      {adj.unit === 'pieces' ? 'قطعة' : adj.unit === 'pack' ? 'حزمة' : 'كرتون'}
                    </td>
                    <td className="py-3 px-3 text-center text-slate-550 font-mono">{adj.originalPrice} ج.م</td>
                    <td className="py-3 px-3 text-center font-mono font-black text-amber-700 bg-amber-50/40">{adj.adjustedPrice} ج.م</td>
                    <td className="py-3 px-3 font-bold text-slate-700">{adj.username}</td>
                    <td className="py-3 px-3 text-slate-400 font-mono">{new Date(adj.timestamp).toLocaleString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
