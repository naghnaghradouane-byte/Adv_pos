import React, { useState } from 'react';
import { Plus, Edit2, Trash2, ShieldAlert, BadgeInfo, CheckCircle, Smartphone, AlertTriangle, Sparkles, Filter, BellRing, ArrowDownRight, Lock, Printer } from 'lucide-react';
import { TranslationKeys } from '../locales';
import { Product, StoreSettings } from '../types';
import BarcodeLabelStudio from './BarcodeLabelStudio';

interface ProductCatalogProps {
  t: TranslationKeys;
  lang: 'ar' | 'fr';
  products: Product[];
  onSaveProduct: (product: Product) => void;
  onDeleteProduct: (id: string) => void;
  role?: 'director' | 'subordinate';
  settings?: StoreSettings;
}

export default function ProductCatalog({
  t,
  lang,
  products,
  onSaveProduct,
  onDeleteProduct,
  role = 'director',
  settings
}: ProductCatalogProps) {
  const [showForm, setShowForm] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [filterLowStock, setFilterLowStock] = useState(false);
  const [highlightedProductId, setHighlightedProductId] = useState<string | null>(null);
  const [showBarcodeStudio, setShowBarcodeStudio] = useState(false);
  const [barcodePresetProducts, setBarcodePresetProducts] = useState<Product[]>([]);

  // Form Fields
  const [nameAr, setNameAr] = useState('');
  const [nameFr, setNameFr] = useState('');
  const [category, setCategory] = useState('Makeup / المكياج');
  const [pricePieces, setPricePieces] = useState(0);
  const [pricePack, setPricePack] = useState(0);
  const [priceBox, setPriceBox] = useState(0);
  const [packSize, setPackSize] = useState(6);
  const [boxSize, setBoxSize] = useState(24);
  const [stock, setStock] = useState(0);
  const [minStock, setMinStock] = useState(10);
  const [barcode, setBarcode] = useState('');
  const [image, setImage] = useState('');
  const [costPrice, setCostPrice] = useState(0);

  const openAddForm = () => {
    setEditingProduct(null);
    setNameAr('');
    setNameFr('');
    setCategory('Makeup / المكياج');
    setPricePieces(2000);
    setPricePack(11000);
    setPriceBox(40000);
    setPackSize(6);
    setBoxSize(24);
    setStock(50);
    setMinStock(15);
    setBarcode(Math.floor(1000000000000 + Math.random() * 9000000000000).toString());
    setImage('https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=200');
    setCostPrice(1200);
    setShowForm(true);
  };

  const openEditForm = (p: Product) => {
    setEditingProduct(p);
    setNameAr(p.nameAr);
    setNameFr(p.nameFr);
    setCategory(p.category);
    setPricePieces(p.pricePieces);
    setPricePack(p.pricePack);
    setPriceBox(p.priceBox);
    setPackSize(p.packSize);
    setBoxSize(p.boxSize);
    setStock(p.stock);
    setMinStock(p.minStock);
    setBarcode(p.barcode);
    setImage(p.image);
    setCostPrice(p.costPrice || 0);
    setShowForm(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!nameAr || !nameFr) return;

    const saved: Product = {
      id: editingProduct ? editingProduct.id : `prod-${Date.now()}`,
      nameAr,
      nameFr,
      category,
      pricePieces: Number(pricePieces),
      pricePack: Number(pricePack),
      priceBox: Number(priceBox),
      packSize: Number(packSize),
      boxSize: Number(boxSize),
      stock: Number(stock),
      minStock: Number(minStock),
      barcode,
      image: image || 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=200',
      costPrice: Number(costPrice)
    };

    onSaveProduct(saved);
    setShowForm(false);
  };

  const lowStockProducts = products.filter(p => p.stock <= p.minStock);
  const displayedProducts = filterLowStock ? lowStockProducts : products;

  const scrollToProduct = (id: string) => {
    setHighlightedProductId(id);
    const element = document.getElementById(`inventory_card_${id}`);
    if (element) {
      setTimeout(() => {
        element.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 50);
    }
    setTimeout(() => {
      setHighlightedProductId(null);
    }, 4000);
  };

  return (
    <div className="space-y-6" id="product_catalog_view">
      {role === 'subordinate' && (
        <div className="bg-slate-100 border-l-4 border-slate-500 text-slate-700 p-4 rounded-xl text-xs font-bold flex items-center gap-2 animate-in fade-in duration-200" id="subordinate_read_only_stock_banner">
          <Lock className="w-4 h-4 text-slate-600 animate-pulse" />
          <p>
            {lang === 'ar'
              ? 'صلاحية المساعد نشطة (عرض المخزن فقط). لا تمتلك صلاحيات المدير لتغيير المخزون أو تعديل بيانات المنتجات.'
              : 'Permission d\'Adjoint active. Consultation des stocks uniquement. Modification interdite.'}
          </p>
        </div>
      )}

      {/* Header and Add buttons */}
      <div className="flex justify-between items-center bg-white p-5 rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <h2 className="text-md font-bold text-purple-950">{t.products}</h2>
          <p className="text-xs text-slate-400">
            {lang === 'ar' ? 'أضف منتجات تجميلية بأسعار حزمة/علبة متغيرة وراقب حد المخزون' : 'Gérez votre catalogue cosmétique multi-paliers de prix'}
          </p>
        </div>
        {role === 'director' ? (
          <div className="flex gap-2">
            <button
              onClick={() => {
                setBarcodePresetProducts(products);
                setShowBarcodeStudio(true);
              }}
              className="bg-purple-950 hover:bg-purple-900 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-1.5 shadow cursor-pointer active:scale-95"
              id="barcode_generator_studio_trigger"
            >
              <Printer className="w-4.5 h-4.5 text-amber-300" />
              <span>{lang === 'ar' ? 'طباعة ملصقات الباركود (Studio)' : 'Créer & Imprimer Codes-barres'}</span>
            </button>
            <button
              onClick={openAddForm}
              className="bg-amber-400 hover:bg-amber-300 text-purple-950 font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-1.5 shadow cursor-pointer active:scale-95"
              id="add_new_product_trigger"
            >
              <Plus className="w-4 h-4" />
              {t.addProduct}
            </button>
          </div>
        ) : (
          <div className="flex gap-2">
            <button
              onClick={() => {
                setBarcodePresetProducts(products);
                setShowBarcodeStudio(true);
              }}
              className="bg-purple-950 hover:bg-purple-900 text-white font-bold text-xs px-4 py-2.5 rounded-xl transition-all duration-300 flex items-center gap-1.5 shadow cursor-pointer active:scale-95"
              id="barcode_generator_studio_trigger_sub"
            >
              <Printer className="w-4.5 h-4.5 text-amber-300" />
              <span>{lang === 'ar' ? 'طباعة ملصقات الباركود' : 'Imprimer étiquettes'}</span>
            </button>
            <span className="bg-slate-100 border border-slate-200 text-slate-400 font-bold text-xs px-4 py-2.5 rounded-xl flex items-center gap-1.5">
              <Lock className="w-3.5 h-3.5" />
              {lang === 'ar' ? 'المخزن مقفل للمدير' : 'Stock Verrouillé'}
            </span>
          </div>
        )}
      </div>

      {/* VISUAL LOW STOCK OBSERVATORY BANNER / ALERT SYSTEM */}
      {lowStockProducts.length > 0 && (
        <div className="bg-gradient-to-br from-rose-55/70 via-amber-50/45 to-purple-50/25 border border-amber-200/60 rounded-3xl p-5 shadow-sm space-y-4 animate-in fade-in slide-in-from-top-3 duration-350" id="low_stock_observatory_panel">
          <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 border-b border-amber-200/30 pb-3">
            <div className="flex items-center gap-2.5">
              <div className="bg-gradient-to-tr from-amber-400 to-rose-450 p-2.5 rounded-2xl text-purple-950 shadow-sm animate-pulse">
                <BellRing className="w-5 h-5 text-purple-950" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-purple-950 flex items-center gap-1.5">
                  <span>مرصد النواقص وقرب نفاد المخزون</span>
                  <span className="bg-amber-400/20 text-amber-900 text-[10px] px-2.5 py-1 rounded-full font-black flex items-center gap-1 font-sans">
                    <Sparkles className="w-3 h-3 text-amber-600 animate-spin" />
                    <span>{lowStockProducts.length} منتجات في حد الخطر</span>
                  </span>
                </h3>
                <p className="text-[11px] text-slate-500 font-medium leading-relaxed">
                  أنظمة المراقبة الذكية رصدت سلعاً قريبة من النفاد بالرفوف. اضغط على أي منتج أدناه للانتقال التلفزيوني السريع إليه مع فلاش مضيء لتعديل رصيده.
                </p>
              </div>
            </div>

            {/* Quick Toggle Action */}
            <button
              onClick={() => setFilterLowStock(!filterLowStock)}
              className={`text-xs px-4 py-2 rounded-xl font-bold transition-all duration-300 flex items-center gap-2 border ${
                filterLowStock
                  ? 'bg-purple-950 border-purple-900 text-white shadow-md'
                  : 'bg-white hover:bg-slate-50 border-slate-200 text-slate-700 shadow-xs'
              }`}
              id="filter_low_stock_btn"
            >
              <Filter className="w-3.5 h-3.5 text-amber-500" />
              <span>{filterLowStock ? 'عرض كل المستحضرات' : 'عزل وعرض النواقص فقط'}</span>
            </button>
          </div>

          {/* Quick list items panel */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
            {lowStockProducts.map((p) => {
              const isCriticallyOut = p.stock === 0;
              return (
                <div
                  key={p.id}
                  onClick={() => scrollToProduct(p.id)}
                  className={`group p-3 rounded-2xl border cursor-pointer hover:shadow-md transition-all duration-300 flex items-center gap-2 text-right relative overflow-hidden bg-white/90 backdrop-blur-xs ${
                    isCriticallyOut
                      ? 'border-rose-250 bg-rose-50/60 text-rose-950 hover:bg-rose-50'
                      : 'border-amber-200 bg-amber-50/70 text-amber-950 hover:bg-amber-50'
                  }`}
                  id={`fast_alert_chip_${p.id}`}
                >
                  <img
                    src={p.image}
                    alt={p.nameFr}
                    className="w-9 h-9 object-cover rounded-lg border border-slate-100/50 shrink-0 group-hover:scale-105 transition"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="text-[11px] font-bold truncate group-hover:text-amber-850 transition text-purple-950">
                      {lang === 'ar' ? p.nameAr : p.nameFr}
                    </p>
                    <div className="flex items-center gap-1 mt-0.5 animate-pulse">
                      <span className={`text-[9px] font-mono px-1.5 py-0.5 rounded-full font-bold ${
                        isCriticallyOut ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {p.stock} قطعة بالرف
                      </span>
                    </div>
                  </div>
                  <div className="p-1 bg-white hover:bg-slate-50 border rounded-full invisible group-hover:visible transition shrink-0 shadow-sm text-purple-900">
                    <ArrowDownRight className="w-3 h-3 text-purple-900" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Catalog Grid View */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="inventory_items_grid">
        {displayedProducts.map((p) => {
          const isLowStock = p.stock <= p.minStock;
          const isOut = p.stock === 0;
          const isHighlighted = highlightedProductId === p.id;

          return (
            <div
              key={p.id}
              className={`bg-white rounded-2xl border p-5 shadow-xs flex flex-col justify-between hover:shadow-lg transition-all duration-500 scale-transition ${
                isHighlighted
                  ? 'ring-4 ring-amber-400 scale-[1.03] shadow-xl border-amber-400 bg-amber-50/30'
                  : isOut ? 'border-red-500' : isLowStock ? 'border-amber-400' : 'border-slate-150'
              }`}
              id={`inventory_card_${p.id}`}
            >
              <div>
                <div className="relative rounded-xl overflow-hidden aspect-video bg-slate-50 border border-slate-100">
                  <img src={p.image} alt={p.nameFr} className="w-full h-full object-cover" />
                  <span className="absolute top-2.5 right-2.5 text-[9px] font-bold px-2 py-0.5 rounded-full bg-purple-900 border border-purple-800 text-amber-200 uppercase">
                    {p.category}
                  </span>
                </div>

                <div className="mt-4 space-y-1">
                  <h3 className="text-sm font-extrabold text-slate-850 line-clamp-1">{p.nameAr}</h3>
                  <h4 className="text-xs text-slate-500 line-clamp-1 font-mono">{p.nameFr}</h4>
                  <p className="text-[10px] text-slate-400 font-mono">الباركود: {p.barcode}</p>
                </div>

                {/* Units Matrix displaying Piece / Pack / Box rates */}
                <div className="mt-4 p-3 bg-slate-50 border rounded-xl space-y-2 text-xs animate-in">
                  <p className="text-[10px] text-slate-400 font-bold border-b border-slate-200/60 pb-1">أسعار البيع للوحدات:</p>
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-slate-500 text-[10px]">{t.pieces}:</span>
                    <span className="font-bold text-purple-950">{p.pricePieces} ج.م</span>
                  </div>
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-amber-600 text-[10px]">{t.pack} (x{p.packSize}):</span>
                    <span className="font-bold text-amber-700">{p.pricePack} ج.م</span>
                  </div>
                  <div className="flex justify-between items-center font-mono">
                    <span className="text-purple-600 text-[10px]">{t.box} (x{p.boxSize}):</span>
                    <span className="font-bold text-purple-700">{p.priceBox} ج.m</span>
                  </div>
                </div>

                {/* Cost Price & Expected Profit Margins */}
                {p.costPrice !== undefined && p.costPrice > 0 ? (
                  <div className="mt-3 p-3 bg-emerald-50/70 border border-emerald-150/70 rounded-xl space-y-1 text-xs">
                    <div className="flex justify-between items-center border-b border-emerald-200/50 pb-1 mb-1">
                      <span className="font-bold text-emerald-800 text-[10px]">
                        {lang === 'ar' ? 'سعر التكلفة (للواحدة):' : 'Prix de revient (unitaire) :'}
                      </span>
                      <span className="font-mono font-bold text-emerald-950">{p.costPrice} ج.م</span>
                    </div>

                    {/* piece margin calculation */}
                    {p.pricePieces > 0 && (
                      <div className="flex justify-between items-center font-mono text-[10.5px]">
                        <span className="text-emerald-700">{t.pieces}:</span>
                        <div className="flex items-center gap-1 flex-row-reverse text-right">
                          <span className="bg-emerald-100 text-emerald-800 text-[9.5px] px-1 py-0.25 rounded font-black">
                            {Math.round(((p.pricePieces - p.costPrice) / p.pricePieces) * 100)}%
                          </span>
                          <span className="text-emerald-600 text-[10px]">
                            +{(p.pricePieces - p.costPrice)} {lang === 'ar' ? 'ج.م' : 'DZD'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* pack margin calculation */}
                    {p.pricePack > 0 && (
                      <div className="flex justify-between items-center font-mono text-[10.5px]">
                        <span className="text-emerald-700">{t.pack}:</span>
                        <div className="flex items-center gap-1 flex-row-reverse text-right">
                          <span className="bg-emerald-100 text-emerald-800 text-[9.5px] px-1 py-0.25 rounded font-black">
                            {Math.round(((p.pricePack - (p.costPrice * p.packSize)) / p.pricePack) * 100)}%
                          </span>
                          <span className="text-emerald-600 text-[10px]">
                            +{(p.pricePack - (p.costPrice * p.packSize))} {lang === 'ar' ? 'ج.م' : 'DZD'}
                          </span>
                        </div>
                      </div>
                    )}

                    {/* box margin calculation */}
                    {p.priceBox > 0 && (
                      <div className="flex justify-between items-center font-mono text-[10.5px]">
                        <span className="text-emerald-700">{t.box}:</span>
                        <div className="flex items-center gap-1 flex-row-reverse text-right">
                          <span className="bg-emerald-100 text-emerald-800 text-[9.5px] px-1 py-0.25 rounded font-black">
                            {Math.round(((p.priceBox - (p.costPrice * p.boxSize)) / p.priceBox) * 100)}%
                          </span>
                          <span className="text-emerald-600 text-[10px]">
                            +{(p.priceBox - (p.costPrice * p.boxSize))} {lang === 'ar' ? 'ج.م' : 'DZD'}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="mt-3 p-2 text-center bg-slate-50 border border-slate-100 rounded-xl text-[10px] text-slate-400">
                    {lang === 'ar' ? '⚠️ لا يتوفر سعر التكلفة لحساب هامش الربح' : '⚠️ Coût indisponible pour la marge'}
                  </div>
                )}
              </div>

              {/* Stock Status Indicator Alert bar */}
              <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1.5">
                  <span className="text-[10px] text-slate-400">{t.stock}:</span>
                  <span className={`text-xs font-bold font-mono px-2 py-0.5 rounded-md ${
                    isOut ? 'bg-red-500/20 text-red-700 font-black animate-pulse' :
                    isLowStock ? 'bg-amber-400/20 text-amber-700 font-bold' :
                    'bg-slate-100 text-slate-700'
                  }`}>
                    {p.stock} قطعة
                  </span>
                </div>

                {role === 'director' ? (
                  <div className="flex gap-1" id={`admin_prod_actions_${p.id}`}>
                    <button
                      onClick={() => {
                        setBarcodePresetProducts([p]);
                        setShowBarcodeStudio(true);
                      }}
                      className="p-2 bg-purple-50 hover:bg-purple-100 rounded-lg text-purple-700 transition border border-purple-200/30 cursor-pointer active:scale-95 animate-in flex items-center justify-center"
                      title={lang === 'ar' ? 'طباعة ملصق الباركود للمنتج' : 'Imprimer code-barres'}
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => openEditForm(p)}
                      className="p-2 bg-slate-50 hover:bg-slate-150 rounded-lg text-slate-500 transition border border-slate-200/50 cursor-pointer active:scale-95 animate-in"
                      title={lang === 'ar' ? 'تعديل المنتج' : 'Éditer'}
                    >
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => {
                        if(confirm('هل أنت متأكد من حذف هذا مستحضر التجميل من البرنامج؟')){
                          onDeleteProduct(p.id);
                        }
                      }}
                      className="p-2 bg-red-50 hover:bg-red-100 rounded-lg text-red-500 transition border border-red-200/30 cursor-pointer active:scale-95 animate-in"
                      title={lang === 'ar' ? 'حذف المنتج' : 'Supprimer'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (role === 'subordinate' && settings?.salespersonCanDeleteProducts === true) ? (
                  <div className="flex gap-1" id={`salesperson_delete_action_${p.id}`}>
                    <button
                      onClick={() => {
                        setBarcodePresetProducts([p]);
                        setShowBarcodeStudio(true);
                      }}
                      className="p-2 bg-purple-50 hover:bg-purple-100 rounded-lg text-purple-700 transition border border-purple-200/30 cursor-pointer active:scale-95 flex items-center justify-center"
                      title={lang === 'ar' ? 'طباعة ملصق الباركود للمنتج' : 'Imprimer code-barres'}
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <span className="p-2 bg-slate-50 rounded-lg text-slate-300 border border-slate-200 flex items-center justify-center" title="تعديل متاح للمدير فقط">
                      <Lock className="w-4 h-4" />
                    </span>
                    <button
                      onClick={() => {
                        if(confirm(lang === 'ar' ? 'تأكيد الحذف بصلاحية البائع الاستثنائية؟' : 'Confirmer la suppression ?')){
                          onDeleteProduct(p.id);
                        }
                      }}
                      className="p-2 bg-red-50 hover:bg-red-100 rounded-lg text-red-500 transition border border-red-200/30 cursor-pointer active:scale-95 flex items-center justify-center"
                      title={lang === 'ar' ? 'حذف المنتج' : 'Supprimer'}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ) : (
                  <div className="flex gap-1 items-center">
                    <button
                      onClick={() => {
                        setBarcodePresetProducts([p]);
                        setShowBarcodeStudio(true);
                      }}
                      className="p-2 bg-purple-50 hover:bg-purple-100 rounded-lg text-purple-700 transition border border-purple-200/30 cursor-pointer active:scale-95 flex items-center justify-center"
                      title={lang === 'ar' ? 'طباعة ملصق الباركود للمنتج' : 'Imprimer code-barres'}
                    >
                      <Printer className="w-4 h-4" />
                    </button>
                    <span className="text-[10px] text-slate-400 font-bold flex items-center gap-1 bg-slate-50/80 px-2 py-1.5 rounded-lg border">
                      <Lock className="w-3 h-3 text-slate-400 block" />
                      {lang === 'ar' ? 'مغلق' : 'Bloqué'}
                    </span>
                  </div>
                )}
              </div>

              {isLowStock && (
                <div className="mt-2 bg-amber-500/15 border border-amber-300 text-amber-800 p-2 rounded-xl text-[10px] font-bold flex items-center gap-1.5 leading-none">
                  <ShieldAlert className="w-4 h-4 text-amber-600 shrink-0" />
                  {t.lowStockWarning} (أقل من {p.minStock})
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Editor/Add modal sheet */}
      {showForm && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="inventory_editor_dialog_overlay">
          <form
            onSubmit={handleSave}
            className="bg-white rounded-3xl w-full max-w-lg p-6 max-h-[90vh] overflow-y-auto space-y-4 border-b-8 border-purple-950 shadow-2xl animate-in zoom-in-95 ease-out duration-300"
            id="product_editor_form"
          >
            <div className="flex justify-between items-center pb-3 border-b">
              <h3 className="text-md font-bold text-purple-950">
                {editingProduct ? t.editProduct : t.addProduct}
              </h3>
              <button
                type="button"
                className="text-slate-400 hover:text-slate-600 font-bold bg-slate-100 p-1 w-8 h-8 rounded-full"
                onClick={() => setShowForm(false)}
              >
                X
              </button>
            </div>

            {/* Fields Grid */}
            <div className="grid grid-cols-2 gap-4">
              <div className="col-span-2">
                <label className="text-[10px] text-slate-400 font-bold block mb-1">اسم المنتج بالعربية *</label>
                <input
                  type="text"
                  required
                  value={nameAr}
                  onChange={(e) => setNameAr(e.target.value)}
                  className="w-full border rounded-lg p-2 text-sm text-purple-950 focus:ring-2 focus:ring-purple-500 outline-none"
                  id="form_field_nameAr"
                />
              </div>

              <div className="col-span-2">
                <label className="text-[10px] text-slate-400 font-bold block mb-1">Nom du Produit (Français) *</label>
                <input
                  type="text"
                  required
                  value={nameFr}
                  onChange={(e) => setNameFr(e.target.value)}
                  className="w-full border rounded-lg p-2 text-sm text-purple-950 focus:ring-2 focus:ring-purple-500 outline-none"
                  id="form_field_nameFr"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">الفئة (Category)</label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="w-full border rounded-lg p-2 text-sm text-purple-950"
                  id="form_field_category"
                >
                  <option value="Makeup / المكياج">Makeup / المكياج</option>
                  <option value="Skincare / العناية بالبشرة">Skincare / العناية بالبشرة</option>
                  <option value="Perfumes / العطور">Perfumes / العطور</option>
                  <option value="Organic / مستحضرات طبيعية">Organic / مستحضرات طبيعية</option>
                  <option value="Brushes / فرش أدوات">Brushes / فرش أدوات</option>
                </select>
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">الباركود (Barcode)</label>
                <input
                  type="text"
                  value={barcode}
                  onChange={(e) => setBarcode(e.target.value)}
                  className="w-full border rounded-lg p-2 text-sm text-purple-950 font-mono"
                  id="form_field_barcode"
                />
              </div>

              <div className="p-3 bg-purple-50 rounded-xl space-y-2 col-span-2 border">
                <div className="flex justify-between items-center pb-1 border-b border-purple-100">
                  <h4 className="text-xs font-bold text-purple-950">أسعار البيع والتكلفة المتغيرة:</h4>
                  <span className="text-[10px] text-purple-600 bg-purple-100 px-2 py-0.5 rounded font-bold">
                    {lang === 'ar' ? 'الربح وجرد التكلفة' : 'Coûts & Marges'}
                  </span>
                </div>

                <div className="grid grid-cols-4 gap-2">
                  <div className="col-span-2">
                    <label className="text-[9.5px] text-purple-900 font-bold block mb-0.5">
                      {lang === 'ar' ? 'سعر التكلفة (للواحدة) *' : 'Coût de Revient (Unitaire) *'}
                    </label>
                    <input
                      type="number"
                      required
                      value={costPrice || ''}
                      onChange={(e) => setCostPrice(parseFloat(e.target.value) || 0)}
                      className="w-full border rounded px-2 py-1.5 text-xs text-purple-950 font-mono bg-emerald-50 border-emerald-200 focus:ring-1 focus:ring-emerald-500 outline-none"
                      id="form_field_costPrice"
                      placeholder="0"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="text-[9.5px] text-purple-900 font-bold block mb-0.5">
                      {t.pricePieces} (ج.م)*
                    </label>
                    <input
                      type="number"
                      required
                      value={pricePieces || ''}
                      onChange={(e) => setPricePieces(parseFloat(e.target.value) || 0)}
                      className="w-full border rounded px-2 py-1.5 text-xs text-purple-950 font-mono focus:ring-1 focus:ring-purple-500 outline-none"
                      id="form_field_pricePieces"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1">
                  <div>
                    <label className="text-[9px] text-slate-500 block mb-0.5">{t.pricePack} (ج.م)</label>
                    <input
                      type="number"
                      required
                      value={pricePack || ''}
                      onChange={(e) => setPricePack(parseFloat(e.target.value) || 0)}
                      className="w-full border rounded px-1.5 py-1 text-xs text-purple-950 font-mono focus:ring-1 focus:ring-purple-500 outline-none"
                      id="form_field_pricePack"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-slate-500 block mb-0.5">{t.priceBox} (ج.م)</label>
                    <input
                      type="number"
                      required
                      value={priceBox || ''}
                      onChange={(e) => setPriceBox(parseFloat(e.target.value) || 0)}
                      className="w-full border rounded px-1.5 py-1 text-xs text-purple-950 font-mono focus:ring-1 focus:ring-purple-500 outline-none"
                      id="form_field_priceBox"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 pt-1 text-xs">
                  <div>
                    <label className="text-[9px] text-purple-900 block mb-0.5">عدد القطع داخل الحزمة (الحجم)</label>
                    <input
                      type="number"
                      value={packSize}
                      onChange={(e) => setPackSize(parseInt(e.target.value) || 6)}
                      className="w-full border rounded px-1.5 py-1 text-xs text-purple-950"
                      id="form_field_packSize"
                    />
                  </div>
                  <div>
                    <label className="text-[9px] text-purple-900 block mb-0.5">عدد القطع داخل العلبة (الحجم)</label>
                    <input
                      type="number"
                      value={boxSize}
                      onChange={(e) => setBoxSize(parseInt(e.target.value) || 24)}
                      className="w-full border rounded px-1.5 py-1 text-xs text-purple-950"
                      id="form_field_boxSize"
                    />
                  </div>
                </div>

                {/* Auto Calculated Margin Preview */}
                {costPrice > 0 && (
                  <div className="pt-2 mt-2 border-t border-purple-100/65 bg-white/80 p-2.5 rounded-lg space-y-1 text-[11px] animate-in fade-in duration-200">
                    <span className="font-extrabold text-purple-950 text-[10px] block pb-0.5">
                      {lang === 'ar' ? '📊 معاينة فورية للربح والنسبة التقديرية:' : '📊 Aperçu en direct des bénéfices estimatifs :'}
                    </span>
                    <div className="grid grid-cols-3 gap-2 text-center">
                      <div className="bg-emerald-50 border border-emerald-100 p-1.5 rounded flex flex-col justify-between">
                        <span className="text-[9px] text-slate-400 block">{t.pieces}</span>
                        {pricePieces > 0 ? (
                          <>
                            <span className="font-bold text-emerald-800 block text-[10px] truncate">{pricePieces - costPrice} ج.م</span>
                            <span className="text-[8.5px] bg-emerald-100 text-emerald-800 font-extrabold py-0.5 rounded-xs block mt-0.5">
                              {Math.round(((pricePieces - costPrice) / pricePieces) * 100)}%
                            </span>
                          </>
                        ) : <span className="text-slate-400 block">-</span>}
                      </div>
                      <div className="bg-emerald-50 border border-emerald-100 p-1.5 rounded flex flex-col justify-between">
                        <span className="text-[9px] text-slate-400 block">{t.pack}</span>
                        {pricePack > 0 ? (
                          <>
                            <span className="font-bold text-emerald-800 block text-[10px] truncate">{pricePack - (costPrice * packSize)} ج.م</span>
                            <span className="text-[8.5px] bg-emerald-100 text-emerald-800 font-extrabold py-0.5 rounded-xs block mt-0.5">
                              {Math.round(((pricePack - (costPrice * packSize)) / pricePack) * 100)}%
                            </span>
                          </>
                        ) : <span className="text-slate-400 block">-</span>}
                      </div>
                      <div className="bg-emerald-50 border border-emerald-100 p-1.5 rounded flex flex-col justify-between">
                        <span className="text-[9px] text-slate-400 block">{t.box}</span>
                        {priceBox > 0 ? (
                          <>
                            <span className="font-bold text-emerald-800 block text-[10px] truncate">{priceBox - (costPrice * boxSize)} ج.م</span>
                            <span className="text-[8.5px] bg-emerald-100 text-emerald-800 font-extrabold py-0.5 rounded-xs block mt-0.5">
                              {Math.round(((priceBox - (costPrice * boxSize)) / priceBox) * 100)}%
                            </span>
                          </>
                        ) : <span className="text-slate-400 block">-</span>}
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">الكمية المتوفرة (بالقطعة)</label>
                <input
                  type="number"
                  required
                  value={stock}
                  onChange={(e) => setStock(parseInt(e.target.value) || 0)}
                  className="w-full border rounded-lg p-2 text-sm text-purple-950 font-mono"
                  id="form_field_stock"
                />
              </div>

              <div>
                <label className="text-[10px] text-slate-400 font-bold block mb-1">حد التنبيه (من المخزون)</label>
                <input
                  type="number"
                  required
                  value={minStock}
                  onChange={(e) => setMinStock(parseInt(e.target.value) || 0)}
                  className="w-full border rounded-lg p-2 text-sm text-purple-950 font-mono"
                  id="form_field_minStock"
                />
              </div>

              <div className="col-span-2 space-y-3">
                <label className="text-[10px] text-slate-400 font-bold block mb-1">صورة المنتج الحالية (انقر على أي من النماذج السريعة لتغييرها وتكبيرها)</label>
                
                <div className="flex items-center gap-4 bg-slate-50 p-3 rounded-2xl border border-slate-200/60">
                  <div className="relative group/editimg w-24 h-24 rounded-2xl overflow-hidden border bg-white shadow-xs shrink-0 transition-transform duration-300 hover:scale-110">
                    <img 
                      src={image || "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=250"} 
                      alt="Preview" 
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 group-hover/editimg:opacity-100 transition duration-200">
                      <span className="text-[10px] text-white font-bold">معاينة مكبرة</span>
                    </div>
                  </div>
                  
                  <div className="space-y-2 flex-1">
                    <input
                      type="text"
                      placeholder="رابط الصورة المباشر..."
                      value={image}
                      onChange={(e) => setImage(e.target.value)}
                      className="w-full border rounded-lg p-2 text-xs text-purple-950 font-mono outline-none focus:ring-1 focus:ring-purple-500"
                      id="form_field_image"
                    />
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <span className="text-[9px] text-slate-400 font-bold">تغيير سريع:</span>
                      {[
                        { name: 'أحمر شفاه', url: 'https://images.unsplash.com/photo-1586495777744-4413f21062fa?auto=format&fit=crop&q=80&w=250' },
                        { name: 'كريم أساس', url: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=250' },
                        { name: 'عطر فاخر', url: 'https://images.unsplash.com/photo-1541643600914-78b084683601?auto=format&fit=crop&q=80&w=250' },
                        { name: 'سيروم نضارة', url: 'https://images.unsplash.com/photo-1608248597481-496100c80836?auto=format&fit=crop&q=80&w=250' },
                        { name: 'علبة مكياج', url: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=250' }
                      ].map((preset) => (
                        <button
                          key={preset.name}
                          type="button"
                          onClick={() => setImage(preset.url)}
                          className={`text-[9px] font-bold px-2 py-1 rounded-md border transition ${
                            image === preset.url 
                              ? 'bg-purple-900 border-purple-850 text-white shadow-xs scale-95' 
                              : 'bg-white hover:bg-slate-100 border-slate-200 text-slate-600'
                          }`}
                        >
                          {preset.name}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>

            <div className="pt-4 border-t flex justify-end gap-2 text-sm font-bold">
              <button
                type="button"
                className="bg-slate-100 hover:bg-slate-200 text-slate-800 px-4 py-2 rounded-xl text-xs transition duration-300"
                onClick={() => setShowForm(false)}
              >
                {t.cancel}
              </button>
              <button
                type="submit"
                className="bg-purple-900 hover:bg-purple-800 text-white px-5 py-2 rounded-xl text-xs transition duration-300 shadow-md"
                id="save_product_form_btn"
              >
                {t.save}
              </button>
            </div>
          </form>
        </div>
      )}

      {showBarcodeStudio && (
        <BarcodeLabelStudio
          lang={lang}
          products={barcodePresetProducts}
          settings={settings}
          onClose={() => {
            setShowBarcodeStudio(false);
            setBarcodePresetProducts([]);
          }}
        />
      )}
    </div>
  );
}
