import React, { useState, useRef, useEffect } from 'react';
import { Search, Camera, QrCode, Trash2, Plus, Minus, Edit, CreditCard, Banknote, ShoppingCart, ArrowRight, ArrowLeft, CheckCircle, RefreshCw, Mic, MicOff, Compass, Lock, MapPin, User, Users } from 'lucide-react';
import { TranslationKeys } from '../locales';
import { Product, CartItem, Sale, SaleItem, ManualPriceAdjustment, StoreSettings, Contact } from '../types';

interface POSRegisterProps {
  t: TranslationKeys;
  lang: 'ar' | 'fr';
  products: Product[];
  onAddSale: (sale: Sale) => void;
  settings: StoreSettings;
  onUpdateSettings?: (settings: StoreSettings) => void;
  user?: any;
  role?: 'director' | 'subordinate';
  contacts?: Contact[];
}

export default function POSRegister({
  t,
  lang,
  products,
  onAddSale,
  settings,
  onUpdateSettings,
  user,
  role = 'director',
  contacts = []
}: POSRegisterProps) {
  const { storeName, ownerName, logoUrl, phone, address, storeLat = 36.7538, storeLng = 3.0588, geofenceRadius = 150, forceStoreLocation = false } = settings;

  const [searchQuery, setSearchQuery] = useState('');
  const [cart, setCart] = useState<CartItem[]>([]);
  const [lastAddedProduct, setLastAddedProduct] = useState<Product | null>(null);
  const [discount, setDiscount] = useState<number>(0);
  const [paymentMethod, setPaymentMethod] = useState<'cash' | 'card' | 'credit'>('cash');
  const [activeBarcodeCamera, setActiveBarcodeCamera] = useState(false);
  const [cameraError, setCameraError] = useState(false);

  // Customer selection states
  const [customerName, setCustomerName] = useState('');
  const [selectedContactId, setSelectedContactId] = useState('');
  const [customerMode, setCustomerMode] = useState<'free' | 'select'>('free');

  // GPS Proximity Detection & Simulation states
  const [userLocation, setUserLocation] = useState<{ lat: number; lng: number } | null>(null);
  const [gpsLoading, setGpsLoading] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const [isSimulated, setIsSimulated] = useState(false);

  // Sub-tab page navigation within POS
  // 'catalog' = displays sticky total bar & grids of catalogs
  // 'checkout' = separate page displaying list details, modify options, discount, cancel & checkout actions
  const [activeSubTab, setActiveSubTab] = useState<'catalog' | 'checkout'>('catalog');

  // Distance calculator using Haversine formula
  const calculateDistanceMeters = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
    const R = 6371e3; // Earth radius in metres
    const φ1 = (lat1 * Math.PI) / 180;
    const φ2 = (lat2 * Math.PI) / 180;
    const Δφ = ((lat2 - lat1) * Math.PI) / 180;
    const Δλ = ((lon2 - lon1) * Math.PI) / 180;

    const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
              Math.cos(φ1) * Math.cos(φ2) *
              Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

    return R * c; 
  };

  const getGpsLocation = () => {
    if (!navigator.geolocation) {
      setGpsError(lang === 'ar' ? 'المتصفح لا يدعم تحديد الموقع' : 'GPS non supporté');
      return;
    }
    setGpsLoading(true);
    setGpsError(null);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setUserLocation({
          lat: pos.coords.latitude,
          lng: pos.coords.longitude
        });
        setGpsLoading(false);
      },
      (err) => {
        console.error('Error getting GPS:', err);
        setGpsError(lang === 'ar' ? 'فشل التحميل التلقائي' : 'Problème de réception GPS');
        setGpsLoading(false);
      },
      { enableHighAccuracy: true, timeout: 5000 }
    );
  };

  const handleSimulateAtStore = () => {
    setUserLocation({
      lat: storeLat,
      lng: storeLng
    });
    setIsSimulated(true);
  };

  // Automatically request GPS if forceStoreLocation features is running
  useEffect(() => {
    if (forceStoreLocation && !userLocation && !isSimulated) {
      getGpsLocation();
    }
  }, [activeSubTab, forceStoreLocation]);

  // Input states on individual product cards
  const [cardInputs, setCardInputs] = useState<Record<string, { qty: number; unit: 'pieces' | 'box' | 'pack' }>>({});

  // Manual price editing inside checkout table
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [manualPriceInput, setManualPriceInput] = useState<string>('');

  // Finished receipt modal
  const [showReceipt, setShowReceipt] = useState<Sale | null>(null);

  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  const [isListening, setIsListening] = useState(false);
  const [speechError, setSpeechError] = useState<string | null>(null);
  const recognitionRef = useRef<any>(null);

  const toggleVoiceSearch = () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert(lang === 'ar' ? 'البحث الصوتي غير مدعوم في هذا المتصفح. يرجى استخدام Google Chrome أو Microsoft Edge.' : 'La recherche vocale n\'est pas supportée dans ce navigateur. Veuillez utiliser Chrome ou Edge.');
      return;
    }

    if (isListening) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsListening(false);
      return;
    }

    setSpeechError(null);
    try {
      const recognition = new SpeechRecognition();
      // Supports both Arabic and French
      recognition.lang = lang === 'ar' ? 'ar-SA' : 'fr-FR';
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
      };

      recognition.onerror = (event: any) => {
        console.error('Speech recognition error:', event.error);
        if (event.error === 'not-allowed') {
          setSpeechError(lang === 'ar' ? 'يرجى تفعيل صلاحية الميكروفون' : 'Activer l\'accès micro');
        } else {
          setSpeechError(event.error);
        }
        setIsListening(false);
      };

      recognition.onend = () => {
        setIsListening(false);
      };

      recognition.onresult = (event: any) => {
        const transcript = event.results[0][0].transcript;
        if (transcript) {
          setSearchQuery(transcript);
        }
      };

      recognitionRef.current = recognition;
      recognition.start();
    } catch (e) {
      console.error(e);
      setIsListening(false);
    }
  };

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, []);

  // Filter components
  const filteredProducts = products.filter(p => {
    const q = searchQuery.toLowerCase();
    return (
      p.nameAr.toLowerCase().includes(q) ||
      p.nameFr.toLowerCase().includes(q) ||
      p.barcode.includes(q) ||
      p.category.toLowerCase().includes(q)
    );
  });

  useEffect(() => {
    if (activeBarcodeCamera) {
      setCameraError(false);
      navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } })
        .then(stream => {
          if (videoRef.current) videoRef.current.srcObject = stream;
          streamRef.current = stream;
        })
        .catch(err => {
          console.error("Camera access error", err);
          setCameraError(true);
        });
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [activeBarcodeCamera]);

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const handleSimulateScan = () => {
    if (products.length === 0) return;
    const randomProduct = products[Math.floor(Math.random() * products.length)];
    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.frequency.setValueAtTime(1200, audioCtx.currentTime);
      gain.gain.setValueAtTime(0.1, audioCtx.currentTime);
      osc.start();
      osc.stop(audioCtx.currentTime + 0.1);
    } catch (e) {}

    addToCartDetailed(randomProduct, 1, 'pieces');
    setSearchQuery('');
  };

  // Standard conversion from packs/boxes to base stock pieces
  const getPiecesRequired = (qty: number, unit: 'pieces' | 'pack' | 'box', product: Product): number => {
    if (unit === 'pack') return qty * product.packSize;
    if (unit === 'box') return qty * product.boxSize;
    return qty;
  };

  const getPriceForUnit = (item: CartItem): number => {
    if (item.customPrice !== undefined) return item.customPrice;
    if (item.unit === 'pack') return item.product.pricePack;
    if (item.unit === 'box') return item.product.priceBox;
    return item.product.pricePieces;
  };

  // Add Item to POS Cart with custom quantity & unit
  const addToCartDetailed = (product: Product, quantityToRequest: number, unitSelected: 'pieces' | 'box' | 'pack') => {
    const cartId = `${product.id}-${unitSelected}`;
    const existing = cart.find(item => item.id === cartId);

    // Calculate sum of already requested pieces for this product in cart
    const existingCartQtyForProduct = cart
      .filter(item => item.product.id === product.id)
      .reduce((acc, curr) => acc + getPiecesRequired(curr.quantity, curr.unit, curr.product), 0);

    const neededPieces = getPiecesRequired(quantityToRequest, unitSelected, product);

    if (product.stock < (existingCartQtyForProduct + neededPieces)) {
      alert(lang === 'ar' ? 'الكمية المطلوبة تتجاوز المتاح في المخزن!' : t.insufficientStock);
      return;
    }

    if (existing) {
      setCart(cart.map(item =>
        item.id === cartId ? { ...item, quantity: item.quantity + quantityToRequest } : item
      ));
    } else {
      setCart([...cart, {
        id: cartId,
        product,
        quantity: quantityToRequest,
        unit: unitSelected
      }]);
    }

    setLastAddedProduct(product);

    // Reset card input qty to 1
    setCardInputs(prev => ({
      ...prev,
      [product.id]: { qty: 1, unit: 'pieces' }
    }));
  };

  const updateCartItemUnit = (cartItemId: string, newUnit: 'pieces' | 'pack' | 'box') => {
    const itemIndex = cart.findIndex(i => i.id === cartItemId);
    if (itemIndex === -1) return;

    const item = cart[itemIndex];
    const newCartId = `${item.product.id}-${newUnit}`;

    const otherItemsPieces = cart
      .filter(i => i.id !== cartItemId && i.product.id === item.product.id)
      .reduce((acc, curr) => acc + getPiecesRequired(curr.quantity, curr.unit, curr.product), 0);

    const neededPieces = getPiecesRequired(item.quantity, newUnit, item.product);

    if (item.product.stock < (otherItemsPieces + neededPieces)) {
      alert(lang === 'ar' ? 'المخزون غير كافٍ لتحويل الوحدة!' : t.insufficientStock);
      return;
    }

    const duplicateRow = cart.find(i => i.id === newCartId && i.id !== cartItemId);
    if (duplicateRow) {
      setCart(cart
        .map(i => i.id === newCartId ? { ...i, quantity: i.quantity + item.quantity } : i)
        .filter(i => i.id !== cartItemId)
      );
    } else {
      setCart(cart.map(i =>
        i.id === cartItemId ? { ...i, id: newCartId, unit: newUnit, customPrice: undefined } : i
      ));
    }
  };

  const updateCartItemQty = (cartItemId: string, delta: number) => {
    const item = cart.find(i => i.id === cartItemId);
    if (!item) return;

    const currentPiecesFootprint = cart
      .filter(i => i.product.id === item.product.id)
      .reduce((acc, curr) => acc + getPiecesRequired(curr.quantity, curr.unit, curr.product), 0);

    const newQty = item.quantity + delta;
    if (newQty <= 0) {
      removeFromCart(cartItemId);
      return;
    }

    if (delta > 0) {
      const addedPieces = getPiecesRequired(1, item.unit, item.product);
      if (item.product.stock < (currentPiecesFootprint + addedPieces)) {
        alert(lang === 'ar' ? 'الكمية المطلوبة تتجاوز رصيد المخزن المتبقي!' : t.insufficientStock);
        return;
      }
    }

    setCart(cart.map(i =>
      i.id === cartItemId ? { ...i, quantity: newQty } : i
    ));
  };

  const removeFromCart = (cartItemId: string) => {
    setCart(cart.filter(i => i.id !== cartItemId));
  };

  const handleManualPriceSave = () => {
    if (!editingItemId) return;
    const decimalPrice = parseFloat(manualPriceInput);
    if (!isNaN(decimalPrice) && decimalPrice >= 0) {
      setCart(cart.map(i =>
        i.id === editingItemId ? { ...i, customPrice: decimalPrice } : i
      ));
    }
    setEditingItemId(null);
    setManualPriceInput('');
  };

  // Calculations (Egyptian pounds EGP / ج.م as standard checkout display)
  const totalBrut = cart.reduce((acc, curr) => acc + (getPriceForUnit(curr) * curr.quantity), 0);
  const totalNet = Math.max(0, totalBrut - discount);

  // Save/Confirm action logic
  const handleCheckout = () => {
    if (cart.length === 0) return;

    // GPS location check if safety restriction feature is active (Start)
    if (forceStoreLocation) {
      if (!userLocation) {
        alert(lang === 'ar' 
          ? 'تنبيه: حارس الموقع الجغرافي نشط. يجب جلب موقعك بالضغط على "جلب موقع GPS" أو تفعيل محاكاة التواجد لإتمام عملية البيع.' 
          : 'Erreur: Proximité GPS obligatoire pour vendre au détail. Veuillez activer votre position.');
        return;
      }
      const dist = calculateDistanceMeters(userLocation.lat, userLocation.lng, storeLat, storeLng);
      if (dist > geofenceRadius) {
        alert(lang === 'ar'
          ? `عفواً! حارس الموقع الجغرافي نشط، وأنت متواجد خارج نطاق المحل المعتمد بـ ${dist.toFixed(0)} متر. يرجى التموقع بالمتجر أو إيقاف حارس الموقع.`
          : `Accès refusé: Vous êtes à ${dist.toFixed(0)}m, hors du périmètre autorisé.`);
        return;
      }
    }

    const operatorName = user?.displayName || ownerName || 'بائع معتمد';

    // Formulate sale item arrays
    const saleItems: SaleItem[] = cart.map(item => ({
      productId: item.product.id,
      nameAr: item.product.nameAr,
      nameFr: item.product.nameFr,
      qty: item.quantity,
      unit: item.unit,
      price: getPriceForUnit(item),
      subtotal: getPriceForUnit(item) * item.quantity
    }));

    // Record logs of manual price updates performed by sellers
    const priceAdjustments: ManualPriceAdjustment[] = cart
      .filter(item => item.customPrice !== undefined)
      .map(item => {
        const originalPrice = item.unit === 'pack'
          ? item.product.pricePack
          : item.unit === 'box'
          ? item.product.priceBox
          : item.product.pricePieces;

        return {
          productId: item.product.id,
          productNameAr: item.product.nameAr,
          productNameFr: item.product.nameFr,
          originalPrice,
          adjustedPrice: item.customPrice!,
          unit: item.unit,
          username: operatorName,
          timestamp: new Date().toISOString()
        };
      });

    const newSale: Sale = {
      id: `rcpt-${Date.now().toString().slice(-6)}`,
      saleDate: new Date().toISOString(),
      items: saleItems,
      total: totalBrut,
      discount: discount,
      finalTotal: totalNet,
      paymentMethod: paymentMethod,
      sellerName: operatorName,
      isSynced: false,
      priceAdjustments: priceAdjustments.length > 0 ? priceAdjustments : undefined,
      location: userLocation ? { lat: userLocation.lat, lng: userLocation.lng, accuracy: isSimulated ? 1 : 15 } : null,
      customerName: customerName.trim() || undefined
    };

    onAddSale(newSale);
    setShowReceipt(newSale);
    setCart([]);
    setLastAddedProduct(null);
    setDiscount(0);
    setCustomerName('');
    setSelectedContactId('');
    setCustomerMode('free');
    setActiveSubTab('catalog'); // Reset index view
  };

  const handleCancelSale = () => {
    if (confirm(lang === 'ar' ? 'هل أنت متأكد من إلغاء وتفريغ البيع الحالي؟' : 'Annuler la vente actuelle?')) {
      setCart([]);
      setLastAddedProduct(null);
      setDiscount(0);
      setActiveSubTab('catalog');
    }
  };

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

  return (
    <div className="space-y-6" id="pos_register_subpage">
      {/* PERSISTENT SLIM & ELEGANT FLOATING ACTION BAR AT THE TOP OF POS REGISTER */}
      <div 
        onClick={() => setActiveSubTab(activeSubTab === 'catalog' ? 'checkout' : 'catalog')}
        className="sticky -top-6 z-50 bg-white/95 backdrop-blur-md border-b border-slate-150 py-2.5 px-6 -mx-6 mb-4 shadow-sm flex items-center justify-between gap-4 transition-all duration-300 cursor-pointer hover:bg-slate-50/90 active:scale-99 ring-1 ring-slate-900/5"
        style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}
        id="persistent_floating_sales_bar"
      >
        {/* Balance & Last Added Item Display */}
        <div className="flex items-center gap-3">
          <div className="bg-slate-900 text-blue-400 p-1.5 rounded-lg font-bold flex items-center justify-center shrink-0 border border-slate-700">
            <ShoppingCart className="w-3.5 h-3.5 text-blue-400" />
          </div>
          <div className="text-right">
            <span className="text-[9px] text-slate-400 font-bold block leading-none uppercase tracking-wider">الرصيد الإجمالي للفاتورة (Total Sales)</span>
            <span 
              key={totalNet}
              className="text-sm font-mono font-black text-slate-900 block mt-0.5 leading-none animate-in fade-in zoom-in-95 duration-250" 
              id="floating_total_balance_label"
            >
              {totalNet} ج.م
            </span>
          </div>

          {/* Last Added Product Visual Thumbnail Indicator */}
          {lastAddedProduct && cart.length > 0 && (
            <div 
              className="flex items-center gap-2 border-r border-slate-200/85 pr-3 mr-1 rtl:border-r rtl:border-l-0 ltr:border-l ltr:border-r-0 ltr:pl-3 ltr:ml-1 shrink-0"
              id="last_added_product_mini_preview"
            >
              <div className="relative w-8 h-8 rounded-lg overflow-hidden border border-slate-250 bg-slate-50 shadow-xs shrink-0 transition-transform duration-300 hover:scale-[1.15]">
                <img
                  src={lastAddedProduct.image || "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=150"}
                  alt={lastAddedProduct.nameFr}
                  className="w-full h-full object-cover"
                  referrerPolicy="no-referrer"
                />
              </div>
              <div className="hidden sm:block text-right">
                <span className="text-[8px] text-blue-600 font-black block leading-none uppercase">آخر منتج مضاف (Recent)</span>
                <span className="text-[10px] font-bold text-slate-700 block mt-0.5 max-w-[120px] truncate">
                  {lang === 'ar' ? lastAddedProduct.nameAr : lastAddedProduct.nameFr}
                </span>
              </div>
            </div>
          )}
        </div>

        {/* Account Display */}
        <div className="flex items-center gap-2.5">
          <div className="text-right">
            <span className="text-[9px] text-slate-400 font-bold block leading-none">تفاصيل الحساب والسلة</span>
            <span className="text-xs font-mono font-extrabold text-slate-700 block mt-0.5 leading-none">
              {cart.length === 0 ? 'السلة فارغة' : `${cart.length} أصناف مضافة`}
            </span>
          </div>
          <div className="bg-blue-600 text-white px-2.5 py-1 rounded-lg text-[9px] font-black uppercase shrink-0 hover:bg-blue-500 transition-colors">
            {activeSubTab === 'checkout' ? 'الكتالوج الكلي' : 'عرض الفاتورة السريع'}
          </div>
        </div>
      </div>

      {/* 1. VIEW 1: CATALOGS & Grid View */}
      {activeSubTab === 'catalog' && (
        <div className="space-y-6 animate-in fade-in duration-300">

          {/* Search, Filter & scan bar */}
          <div className="space-y-3">
            <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-3 items-center justify-between">
              <div className="relative w-full md:w-80 flex items-center">
                <Search className="absolute right-3 top-2.5 w-4 h-4 text-blue-400" />
                <input
                  type="text"
                  placeholder={t.searchPlaceholder}
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 text-slate-800 placeholder-slate-400 text-xs pl-10 pr-10 py-2 rounded-xl border border-slate-200 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  id="product_search_input"
                />
                <button
                  type="button"
                  onClick={toggleVoiceSearch}
                  className={`absolute left-2.5 p-1.5 rounded-lg transition-all duration-300 flex items-center justify-center cursor-pointer ${
                    isListening 
                      ? 'bg-rose-500 text-white animate-pulse shadow-md shadow-rose-200 ring-2 ring-rose-400/30'
                      : 'bg-blue-50 hover:bg-blue-100 text-blue-950 hover:scale-105 active:scale-95'
                  }`}
                  title={lang === 'ar' ? 'البحث الصوتي الذكي' : 'Recherche vocale intelligente'}
                  id="voice_search_mic_btn"
                >
                  {isListening ? (
                    <MicOff className="w-3.5 h-3.5" />
                  ) : (
                    <Mic className="w-3.5 h-3.5 text-slate-800" />
                  )}
                </button>
              </div>

              <div className="flex gap-2 w-full md:w-auto">
                <button
                  onClick={() => setActiveBarcodeCamera(!activeBarcodeCamera)}
                  className={`flex-1 md:flex-none flex items-center gap-2 justify-center px-4 py-2 rounded-xl text-xs font-bold transition duration-300 border ${
                    activeBarcodeCamera
                      ? 'bg-blue-900 border-blue-800 text-white'
                      : 'bg-blue-50 hover:bg-blue-100 border-slate-150 text-blue-900'
                  }`}
                >
                  <Camera className="w-3.5 h-3.5 text-blue-500" />
                  {t.scanBarcode}
                </button>

                <button
                  onClick={handleSimulateScan}
                  className="flex-1 md:flex-none bg-blue-600 hover:bg-blue-500 text-white font-bold px-4 py-2 rounded-xl text-xs transition duration-300 shadow flex items-center justify-center gap-1.5"
                >
                  <Plus className="w-3.5 h-3.5 bg-slate-800 text-white rounded-full" />
                  {t.simulateScan}
                </button>
              </div>
            </div>

            {isListening && (
              <div className="bg-rose-50 border border-rose-100 rounded-xl p-3 flex items-center justify-between animate-in slide-in-from-top-1 duration-200 shadow-sm">
                <div className="flex items-center gap-2.5">
                  <span className="relative flex h-2 w-2">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-rose-400 opacity-75"></span>
                    <span className="relative inline-flex rounded-full h-2 w-2 bg-rose-500"></span>
                  </span>
                  <span className="text-[11px] text-rose-700 font-bold">
                    {lang === 'ar' ? 'جاري الاستماع للميكروفون... انطق اسم مستحضر تجميل لتبحث عنه فوراً' : 'En écoute... parlez pour rechercher un produit cosmétique instantanément'}
                  </span>
                </div>
                <button 
                  type="button"
                  onClick={() => {
                    if (recognitionRef.current) recognitionRef.current.stop();
                    setIsListening(false);
                  }} 
                  className="text-[10px] bg-rose-100 hover:bg-rose-200 text-rose-700 font-black px-2.5 py-1 rounded-lg transition cursor-pointer"
                >
                  {lang === 'ar' ? 'إيقاف' : 'Arrêter'}
                </button>
              </div>
            )}

            {speechError && (
              <div className="bg-amber-50 border border-amber-100 rounded-xl p-2.5 flex items-center justify-between text-xs text-amber-800 font-medium animate-in fade-in">
                <span>{lang === 'ar' ? `تنبيه البحث الصوتي: ${speechError}` : `Alerte vocale: ${speechError}`}</span>
                <button type="button" onClick={() => setSpeechError(null)} className="text-[10px] font-black underline bg-amber-100/50 hover:bg-amber-100 px-2 py-0.5 rounded transition cursor-pointer">X</button>
              </div>
            )}
          </div>

          {activeBarcodeCamera && (
            <div className="bg-slate-900 rounded-2xl p-4 border-2 border-dashed border-amber-400 text-center relative overflow-hidden">
              <div className="absolute top-2 right-2 z-10">
                <button onClick={() => setActiveBarcodeCamera(false)} className="bg-red-500 hover:bg-red-600 text-white text-xs px-2 py-1 rounded">X</button>
              </div>
              {cameraError ? (
                <p className="text-red-400 text-xs p-4">{t.cameraAccessError}</p>
              ) : (
                <div className="relative w-full max-w-sm mx-auto aspect-video bg-black rounded-lg overflow-hidden">
                  <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
                  <div className="absolute top-1/2 left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_8px_rgba(239,68,68,0.8)] animate-bounce" />
                </div>
              )}
            </div>
          )}

          {/* CATALOG GRID */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5" id="pos_product_catalog_cards">
            {filteredProducts.map((p) => {
              const isLowStock = p.stock <= p.minStock;
              const inputState = cardInputs[p.id] || { qty: 1, unit: 'pieces' };

              return (
                <div
                  key={p.id}
                  className={`bg-white rounded-2xl border p-4 shadow-sm hover:shadow-md transition-all duration-300 flex flex-col justify-between relative ${
                    isLowStock ? 'border-amber-400' : 'border-slate-100'
                  }`}
                  id={`pos_prod_${p.id}`}
                >
                  <div>
                    {/* Upper Meta */}
                    <div className="flex gap-3">
                      <div className="relative overflow-hidden rounded-xl border border-slate-250 bg-slate-50 shrink-0 w-20 h-20 transition-transform duration-300 hover:scale-110 shadow-xs">
                        <img
                          src={p.image || "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=250"}
                          alt={p.nameFr}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="text-sm font-bold text-slate-800 line-clamp-1">
                          {lang === 'ar' ? p.nameAr : p.nameFr}
                        </h3>
                        <p className="text-[9px] text-blue-900 font-extrabold bg-blue-50 px-2 py-0.5 rounded-full mt-1 inline-block">
                          {p.category}
                        </p>
                        <p className="text-[9px] text-slate-400 font-mono mt-0.5">{p.barcode}</p>
                      </div>
                    </div>

                    {/* Stock Display (Must stay visible at all times!) */}
                    <div className="mt-3 bg-slate-50 p-2 rounded-xl border border-slate-100 flex justify-between items-center">
                      <span className="text-[10px] text-slate-500 font-bold">المخزون المتاح:</span>
                      <span className={`text-xs font-mono font-black px-2 py-0.5 rounded-full ${
                        isLowStock ? 'bg-amber-150 text-amber-700 animate-pulse' : 'bg-slate-200 text-slate-700'
                      }`}>
                        {p.stock} قطعة / وحدة
                      </span>
                    </div>

                    {/* Pricing standard levels */}
                    <div className="mt-3 grid grid-cols-2 gap-2 text-center text-[10px]">
                      <div className="bg-blue-50/50 p-1.5 rounded-xl border border-blue-100/60">
                        <span className="text-slate-400 block">سعر القطعة</span>
                        <span className="text-xs font-extrabold text-blue-950 font-mono">{p.pricePieces} ج.م</span>
                      </div>
                      <div className="bg-slate-50 p-1.5 rounded-xl border border-slate-200">
                        <span className="text-slate-500 font-bold block">سعر الكرتون (x{p.boxSize})</span>
                        <span className="text-xs font-extrabold text-slate-700 font-mono">{p.priceBox} ج.م</span>
                      </div>
                    </div>
                  </div>

                  {/* Manual Quantities & Unit addition panel directly on the card */}
                  <div className="mt-4 pt-3 border-t border-slate-100 space-y-3.5">
                    
                    {/* Quantity Field - UNIT ONLY */}
                    <div className="space-y-1">
                      <div className="flex justify-between items-center">
                        <label className="text-[10px] text-slate-500 font-bold">الكمية المطلوبة:</label>
                        <span className="text-[9px] text-blue-900 font-black">
                          {inputState.qty} {inputState.unit === 'pieces' ? 'وحدة' : 'كرتون'}
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5">
                        <input
                          type="number"
                          min="1"
                          value={inputState.qty}
                          onChange={(e) => {
                            const val = Math.max(1, parseInt(e.target.value) || 1);
                            setCardInputs(prev => ({
                              ...prev,
                              [p.id]: { ...inputState, qty: val }
                            }));
                          }}
                          className="flex-1 bg-slate-50 text-slate-900 font-mono font-bold text-center border rounded-lg py-1.5 text-xs focus:outline-none focus:ring-1 focus:ring-blue-500"
                        />
                      </div>
                    </div>

                    {/* Unit Toggle: بالوحدة (pieces) vs بالكرتون (box) */}
                    <div className="grid grid-cols-2 gap-1 bg-slate-100 p-0.5 rounded-lg border text-xs">
                      <button
                        type="button"
                        onClick={() => setCardInputs(prev => ({
                          ...prev,
                          [p.id]: { ...inputState, unit: 'pieces' }
                        }))}
                        className={`py-1 rounded font-bold transition ${
                          inputState.unit === 'pieces' 
                            ? 'bg-blue-600 text-white shadow-sm' 
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        بالوحدة
                      </button>
                      <button
                        type="button"
                        onClick={() => setCardInputs(prev => ({
                          ...prev,
                          [p.id]: { ...inputState, unit: 'box' }
                        }))}
                        className={`py-1 rounded font-bold transition ${
                          inputState.unit === 'box' 
                            ? 'bg-blue-600 text-white shadow-sm' 
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        بالكرتون
                      </button>
                    </div>

                    {/* CTA "إضافة للبيع" with down animation indicator & Quick Add */}
                    <div className="grid grid-cols-3 gap-2">
                      <button
                        type="button"
                        onClick={() => addToCartDetailed(p, 1, 'pieces')}
                        className="col-span-1 bg-blue-50 hover:bg-blue-100 text-blue-900 font-black py-2 rounded-xl text-xs transition duration-200 flex flex-col items-center justify-center gap-0.5 border border-blue-200 shadow-sm cursor-pointer active:scale-95"
                        id={`quick_add_btn_${p.id}`}
                        title={lang === 'ar' ? 'إضافة قطعة واحدة فوراً' : 'Quick add 1 unit'}
                      >
                        <Plus className="w-3.5 h-3.5 text-blue-900" />
                        <span className="text-[9px] font-black">{lang === 'ar' ? 'سريعة +1' : 'Quick +1'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => addToCartDetailed(p, inputState.qty, inputState.unit)}
                        className="col-span-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-xl text-xs transition duration-200 flex items-center justify-center gap-1.5 border border-blue-500 cursor-pointer active:scale-95 animate-in fade-in"
                        id={`add_detailed_btn_${p.id}`}
                      >
                        <span>{lang === 'ar' ? 'إضافة بالكمية' : 'Ajouter qté'}</span>
                        <ShoppingCart className="w-3.5 h-3.5 text-white" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 2. VIEW 2: CHECKOUT / BILLING SUMMARY TABLE PAGE ("ينتقل إلى صفحة أخرى") */}
      {activeSubTab === 'checkout' && (
        <div className="space-y-6 animate-in slide-in-from-left-3 duration-300">
          
          {/* Header page bar */}
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
            <button
              onClick={() => setActiveSubTab('catalog')}
              className="flex items-center gap-1.5 text-xs text-blue-600 hover:text-blue-700 font-bold"
            >
              <ArrowLeft className="w-4 h-4" />
              <span>الكتالوج وإضافة منتجات</span>
            </button>
            <h2 className="text-md font-extrabold text-slate-900 flex items-center gap-2">
              <ShoppingCart className="w-5 h-5 text-blue-500" />
              <span>بيان تفاصيل الحساب والدفع</span>
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Left Column: Cart items table where seller can modify or cancel ("يغير أو يلغي") */}
            <div className="lg:col-span-8 bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
              <h3 className="text-sm font-bold text-slate-800 border-b pb-2 flex items-center gap-1.5">
                <span>المواد المدرجة بالفاتورة</span>
                <span className="text-xs bg-blue-50 text-blue-950 px-2 py-0.5 rounded-full font-black">
                  {cart.length} أصناف
                </span>
              </h3>

              {cart.length === 0 ? (
                <div className="py-24 text-center text-slate-400 space-y-4">
                  <ShoppingCart className="w-12 h-12 mx-auto opacity-15 text-slate-600" />
                  <p className="text-xs font-bold">سلة المشتريات فارغة تماماً.</p>
                  <button
                    onClick={() => setActiveSubTab('catalog')}
                    className="bg-blue-600 text-white font-bold text-xs px-4 py-2 rounded-lg"
                  >
                    تصفح الكتالوج للبدء
                  </button>
                </div>
              ) : (
                <div className="space-y-3">
                  {cart.map((item) => {
                    const currentPrice = getPriceForUnit(item);
                    const isEditingThis = editingItemId === item.id;
                    const isPriceManualOverride = item.customPrice !== undefined;

                    return (
                      <div
                        key={item.id}
                        className={`p-3.5 rounded-xl border-2 flex flex-col sm:flex-row sm:items-center justify-between gap-3 transition ${
                          isPriceManualOverride ? 'bg-amber-50/50 border-amber-300' : 'bg-slate-50/70 border-slate-100'
                        }`}
                        id={`checkout_item_${item.id}`}
                      >
                        <div className="space-y-1 flex-1 min-w-0">
                          <h4 className="text-xs font-bold text-slate-800 truncate">
                            {lang === 'ar' ? item.product.nameAr : item.product.nameFr}
                          </h4>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-[9px] bg-blue-50 text-slate-800 font-extrabold px-2 py-0.5 rounded border border-blue-200">
                              {item.unit === 'pieces' ? 'قطعة / وحدة' : item.unit === 'pack' ? 'حزمة' : 'كرتون / علبة'}
                            </span>
                            <span className="text-[9px] text-slate-400 font-mono">الباركود: {item.product.barcode}</span>
                          </div>
                        </div>

                        {/* Adjust qty & change price widgets */}
                        <div className="flex flex-wrap items-center gap-4 justify-between sm:justify-end">
                          
                          {/* Unit toggler */}
                          <div className="flex bg-slate-200 p-0.5 rounded-lg text-[9px] font-bold">
                            {(['pieces', 'box'] as const).map(u => (
                              <button
                                key={u}
                                onClick={() => updateCartItemUnit(item.id, u)}
                                className={`px-2 py-0.5 rounded ${item.unit === u ? 'bg-blue-600 text-white' : 'text-slate-500'}`}
                              >
                                {u === 'pieces' ? 'وحدة' : 'كرتون'}
                              </button>
                            ))}
                          </div>

                          {/* Plus minus quantity changes - Add to the right and subtract to the left */}
                          <div className="flex items-center gap-1 bg-white border rounded-lg p-0.5" style={{ direction: 'rtl' }}>
                            <button
                              onClick={() => updateCartItemQty(item.id, 1)}
                              className="p-1.5 hover:bg-slate-100 rounded cursor-pointer active:scale-95"
                              title={lang === 'ar' ? 'إضافة' : 'Ajouter'}
                            >
                              <Plus className="w-3.5 h-3.5 text-blue-600 font-bold" />
                            </button>
                            <span className="text-xs font-mono font-bold text-slate-800 w-8 text-center bg-slate-50 rounded select-none py-0.5">
                              {item.quantity}
                            </span>
                            <button
                              onClick={() => updateCartItemQty(item.id, -1)}
                              className="p-1.5 hover:bg-slate-100 rounded cursor-pointer active:scale-95"
                              title={lang === 'ar' ? 'إنقاص' : 'Soustraire'}
                            >
                              <Minus className="w-3.5 h-3.5 text-slate-500 font-bold" />
                            </button>
                          </div>

                          {/* Price settings & manual override logging ("يغير") */}
                          <div className="text-right min-w-[125px]">
                            {isEditingThis ? (
                              <div className="flex gap-1 items-center">
                                <input
                                  type="number"
                                  value={manualPriceInput}
                                  onChange={(e) => setManualPriceInput(e.target.value)}
                                  className="w-16 bg-white text-xs border border-blue-500 rounded p-1 text-center"
                                />
                                <button onClick={handleManualPriceSave} className="bg-blue-600 text-white text-[9px] px-2 py-1 rounded">حفظ</button>
                                <button onClick={() => setEditingItemId(null)} className="text-red-500 font-bold text-xs p-1">X</button>
                              </div>
                            ) : (
                              <div className="space-y-0.5">
                                <span className="text-xs font-mono font-black text-slate-800 block flex items-center justify-end gap-1">
                                  {role === 'subordinate' && settings?.salespersonCanEditPrices === false ? (
                                    <Lock className="w-3 h-3 text-slate-400" title="مغلق من المدير" />
                                  ) : (
                                    <Edit
                                      className="w-3 h-3 text-amber-600 hover:text-amber-800 cursor-pointer"
                                      onClick={() => {
                                        setEditingItemId(item.id);
                                        setManualPriceInput(currentPrice.toString());
                                      }}
                                    />
                                  )}
                                  {currentPrice} ج.م
                                </span>
                                {isPriceManualOverride && (
                                  <span className="text-[9px] text-amber-600 font-bold block">
                                    (تعديل يدوي بالرقابة المعززة)
                                  </span>
                                )}
                                <span className="text-[10px] text-slate-400 block font-mono">
                                  المجموع: {currentPrice * item.quantity} ج.م
                                </span>
                              </div>
                            )}
                          </div>

                          {/* Trash button */}
                          <button
                            onClick={() => removeFromCart(item.id)}
                            className="text-slate-400 hover:text-red-650 p-1"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Right Column: Checkout action controls & Summary */}
            <div className="lg:col-span-4 space-y-4">
              <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm space-y-4">
                <h3 className="text-sm font-bold text-slate-800 border-b pb-2">عملية حساب البيع</h3>

                {/* Math values */}
                <div className="space-y-1.5 text-xs text-slate-600">
                  <div className="flex justify-between font-mono">
                    <span>المجموع الجزئي:</span>
                    <span>{totalBrut} ج.م</span>
                  </div>

                  {/* Discount input */}
                  <div className="flex justify-between items-center gap-2">
                    <span>قيمة الخصم:</span>
                    <div className="flex gap-1 items-center font-mono">
                      {role === 'subordinate' && settings?.salespersonCanDiscount === false && (
                        <Lock className="w-3 h-3 text-slate-400" title="مغلق من المدير" />
                      )}
                      <input
                        type="number"
                        min="0"
                        disabled={role === 'subordinate' && settings?.salespersonCanDiscount === false}
                        value={discount || ''}
                        onChange={(e) => setDiscount(Math.max(0, parseFloat(e.target.value) || 0))}
                        placeholder={role === 'subordinate' && settings?.salespersonCanDiscount === false ? "مغلق" : "خصم نقدي"}
                        className={`w-20 text-xs text-center border rounded px-1.5 py-1 text-slate-850 outline-none ${
                          role === 'subordinate' && settings?.salespersonCanDiscount === false 
                            ? 'bg-slate-100 text-slate-400 cursor-not-allowed border-slate-200' 
                            : 'bg-slate-50'
                        }`}
                      />
                      <span className="font-bold text-slate-400 font-mono">ج.م</span>
                    </div>
                  </div>

                  {/* Highlight final EGP Total */}
                  <div className="flex justify-between text-slate-900 font-black text-sm bg-blue-50/50 p-2.5 rounded-xl border border-blue-150 font-mono">
                    <span>المجموع الكلي للسداد:</span>
                    <span className="text-blue-600 text-base">{totalNet} ج.م</span>
                  </div>
                </div>

                {/* Customer Details Selector */}
                <div className="space-y-2 text-xs border-t border-slate-100 pt-3">
                  <div className="flex justify-between items-center">
                    <label className="text-slate-600 font-bold flex items-center gap-1">
                      <User className="w-3.5 h-3.5 text-blue-600" />
                      <span>{lang === 'ar' ? 'بيانات العميل / الزبون:' : 'Données du Client :'}</span>
                    </label>
                    <div className="flex gap-1.5 bg-slate-100 p-0.5 rounded-lg">
                      <button
                        type="button"
                        onClick={() => {
                          setCustomerMode('free');
                          setCustomerName('');
                          setSelectedContactId('');
                        }}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                          customerMode === 'free'
                            ? 'bg-white text-slate-850 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {lang === 'ar' ? 'بيع عابر (حر)' : 'Client libre'}
                      </button>
                      <button
                        type="button"
                        onClick={() => setCustomerMode('select')}
                        className={`px-2 py-0.5 rounded text-[10px] font-bold transition cursor-pointer ${
                          customerMode === 'select'
                            ? 'bg-white text-slate-850 shadow-xs'
                            : 'text-slate-500 hover:text-slate-800'
                        }`}
                      >
                        {lang === 'ar' ? 'زبون مسجل' : 'Client enregistré'}
                      </button>
                    </div>
                  </div>

                  {customerMode === 'free' ? (
                    <input
                      type="text"
                      placeholder={lang === 'ar' ? 'ادخل اسم الزبون (اختياري)...' : 'Nom du client (facultatif)...'}
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full bg-slate-50 text-xs text-slate-800 placeholder-slate-400 px-3 py-1.5 rounded-lg border border-slate-200 focus:outline-none focus:ring-1 focus:ring-blue-500 font-medium"
                      id="pos_customer_free_input"
                    />
                  ) : (
                    <select
                      value={selectedContactId}
                      onChange={(e) => {
                        const contactId = e.target.value;
                        setSelectedContactId(contactId);
                        if (contactId === '') {
                          setCustomerName('');
                        } else {
                          const contact = contacts.find(c => c.id === contactId);
                          if (contact) {
                            setCustomerName(contact.name);
                          }
                        }
                      }}
                      className="w-full bg-slate-50 text-xs text-slate-800 font-bold px-3 py-1.5 rounded-lg border border-slate-205 focus:outline-none focus:ring-1 focus:ring-blue-500"
                      id="pos_customer_select"
                    >
                      <option value="">-- {lang === 'ar' ? 'اختر العميل من المجهزين' : 'Choisir le Client'} --</option>
                      {contacts
                        .filter(c => c.type === 'customer')
                        .map(c => (
                          <option key={c.id} value={c.id}>
                            {c.name} ({c.phone || (lang === 'ar' ? 'بدون رقم' : 'Sans phone')})
                          </option>
                        ))}
                    </select>
                  )}
                </div>

                {/* Payment Selector */}
                <div className="space-y-1 text-xs">
                  <label className="text-slate-500 font-bold">{lang === 'ar' ? 'طريقة الدفع:' : 'Mode de paiement :'}</label>
                  <div className="grid grid-cols-3 gap-1 pt-1">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('cash')}
                      className={`flex flex-col items-center gap-1 justify-center py-2 px-1 rounded-lg font-bold border transition cursor-pointer ${
                        paymentMethod === 'cash' 
                          ? 'bg-blue-600 border-blue-500 text-white shadow-sm' 
                          : 'bg-white hover:bg-slate-50 text-slate-650'
                      }`}
                    >
                      <Banknote className="w-4 h-4 text-emerald-500 filter" />
                      <span className="text-[10px]">{lang === 'ar' ? 'كاش (نقدي)' : 'Espèces'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('card')}
                      className={`flex flex-col items-center gap-1 justify-center py-2 px-1 rounded-lg font-bold border transition cursor-pointer ${
                        paymentMethod === 'card' 
                          ? 'bg-blue-600 border-blue-500 text-white shadow-sm' 
                          : 'bg-white hover:bg-slate-50 text-slate-650'
                      }`}
                    >
                      <CreditCard className="w-4 h-4 text-cyan-500" />
                      <span className="text-[10px]">{lang === 'ar' ? 'بطاقة بنكية' : 'Carte'}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('credit')}
                      className={`flex flex-col items-center gap-1 justify-center py-2 px-1 rounded-lg font-bold border transition cursor-pointer ${
                        paymentMethod === 'credit' 
                          ? 'bg-purple-600 border-purple-500 text-white shadow-sm' 
                          : 'bg-white hover:bg-slate-50 text-slate-650'
                      }`}
                    >
                      <Lock className="w-4 h-4 text-purple-500" />
                      <span className="text-[10px]">{lang === 'ar' ? 'كريدي (دين)' : 'Crédit'}</span>
                    </button>
                  </div>
                </div>

                {/* PROXIMITY GEOGUARD PANEL IN POS SIDEBAR */}
                <div className="p-4 bg-slate-50 border border-slate-200/60 rounded-xl space-y-2.5 font-sans" style={{ direction: lang === 'ar' ? 'rtl' : 'ltr' }}>
                  <div className="flex justify-between items-center text-xs">
                    <span className="font-bold text-slate-700 flex items-center gap-1">
                      <Compass className={`w-4 h-4 text-blue-600 ${forceStoreLocation ? 'animate-spin-slow' : ''}`} />
                      {lang === 'ar' ? 'البوابة الأمنية للموقع (GPS)' : 'Portail GPS'}
                    </span>
                    
                    {/* START / STOP BUTTON FOR THIS FEATURE */}
                    <button
                      type="button"
                      onClick={() => {
                        if (onUpdateSettings) {
                          onUpdateSettings({
                            ...settings,
                            forceStoreLocation: !forceStoreLocation
                          });
                        }
                      }}
                      className={`text-[9px] font-extrabold px-2 py-1 rounded-md transition cursor-pointer active:scale-95 ${
                        forceStoreLocation 
                          ? 'bg-amber-500 text-slate-950 font-black' 
                          : 'bg-slate-200 text-slate-700'
                      }`}
                    >
                      {forceStoreLocation ? (lang === 'ar' ? 'إيقاف حارس الموقع' : 'Arrêter') : (lang === 'ar' ? 'بدء تشغيل الموقع' : 'Démarrer')}
                    </button>
                  </div>

                  <p className="text-[9.5px] text-slate-400 leading-normal">
                    {lang === 'ar' 
                      ? 'للسماح بالبيع بالتجزئة، يجب تواجدك الجغرافي داخل نطاق الصالون.' 
                      : 'La facturation exige votre présence effective au magasin.'}
                  </p>

                  <div className="bg-white p-2.5 rounded-lg border text-[9.5px] font-mono space-y-1.5 shadow-3xs">
                    <div className="flex justify-between text-slate-500">
                      <span>{lang === 'ar' ? 'حالة حارس الموقع:' : 'Statut GPS:'}</span>
                      <span className={`font-black uppercase text-[8.5px] px-1.5 py-0.5 rounded-full ${
                        forceStoreLocation 
                          ? 'bg-red-500/10 text-red-650 border border-red-500/20 animate-pulse' 
                          : 'bg-slate-100 text-slate-500'
                      }`}>
                        {forceStoreLocation ? (lang === 'ar' ? 'نشط ومفعل' : 'Actif') : (lang === 'ar' ? 'متوقف' : 'Inactif')}
                      </span>
                    </div>

                    {forceStoreLocation && (
                      <div className="space-y-1.5 pt-1 border-t">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">{lang === 'ar' ? 'مستهدف المتجر:' : 'Cible Shop:'}</span>
                          <span className="text-slate-700">({storeLat.toFixed(4)}, {storeLng.toFixed(4)})</span>
                        </div>

                        <div className="flex justify-between items-center">
                          <span className="text-slate-400">{lang === 'ar' ? 'موقع البائع:' : 'Votre GPS:'}</span>
                          {userLocation ? (
                            <span className={`${isSimulated ? 'text-blue-600 font-bold' : 'text-slate-800'}`}>
                              ({userLocation.lat.toFixed(4)}, {userLocation.lng.toFixed(4)})
                              {isSimulated && ' (محاكى)'}
                            </span>
                          ) : (
                            <button
                              type="button"
                              onClick={getGpsLocation}
                              disabled={gpsLoading}
                              className="bg-blue-600 hover:bg-blue-500 text-white text-[8.5px] font-bold px-2 py-0.5 rounded-md cursor-pointer transition active:scale-95"
                            >
                              {gpsLoading ? 'جاري التحضير..' : 'جلب موقع GPS'}
                            </button>
                          )}
                        </div>

                        {userLocation && (
                          <div className="flex justify-between items-center bg-slate-50 p-1.5 rounded-md border text-[9px] font-semibold">
                            <span className="text-slate-400">{lang === 'ar' ? 'المسافة للمتجر:' : 'Distance:'}</span>
                            {(() => {
                              const d = calculateDistanceMeters(userLocation.lat, userLocation.lng, storeLat, storeLng);
                              const ok = d <= geofenceRadius;
                              return (
                                <span className={`font-black ${ok ? 'text-emerald-600' : 'text-red-600 animate-pulse'}`}>
                                  {d.toFixed(1)} متر 
                                  {ok ? ' (✓ متواجد)' : ` (❌ بعيد جداً!)`}
                                </span>
                              );
                            })()}
                          </div>
                        )}

                        {gpsError && <p className="text-[8.5px] text-red-500 animate-pulse text-right">{gpsError}</p>}

                        {/* Simulator button */}
                        <div className="flex justify-between items-center pt-1 border-t text-[9px]">
                          <span className="text-slate-400 italic">{lang === 'ar' ? 'لتجربة النطاق الأخضر فورياً:' : 'Simulateur :'}</span>
                          <button
                            type="button"
                            onClick={handleSimulateAtStore}
                            className="bg-indigo-50 hover:bg-indigo-100 text-indigo-700 font-extrabold text-[8.5px] px-2 py-0.5 rounded transition cursor-pointer"
                          >
                            📍 {lang === 'ar' ? 'محاكاة التواجد بالمتجر' : 'Simuler'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* Confirm checkout ("يحفظ") */}
                {(() => {
                  const distance = userLocation ? calculateDistanceMeters(userLocation.lat, userLocation.lng, storeLat, storeLng) : null;
                  const isOutOfRange = forceStoreLocation && (distance === null || distance > geofenceRadius);
                  return (
                    <button
                      type="button"
                      onClick={handleCheckout}
                      disabled={cart.length === 0}
                      className={`w-full text-white disabled:opacity-50 py-3 rounded-xl font-extrabold text-xs transition duration-200 shadow flex items-center justify-center gap-1.5 cursor-pointer active:scale-95 ${
                        isOutOfRange 
                          ? 'bg-rose-650 hover:bg-rose-700' 
                          : 'bg-gradient-to-r from-blue-700 to-blue-600 hover:from-blue-600 hover:to-blue-500'
                      }`}
                      id="confirm_checkout_action_btn"
                    >
                      {isOutOfRange ? (
                        <>
                          <Lock className="w-4 h-4 text-white animate-pulse" />
                          <span>{lang === 'ar' ? 'الموقع مغلق: يجب التواجد بالمتجر للبيع' : 'GPS Verrouillé : Absent du magasin'}</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 text-white" />
                          <span>{lang === 'ar' ? 'تأكيد وحفظ عملية البيع' : 'تأكيد وحفظ عملية البيع'}</span>
                        </>
                      )}
                    </button>
                  );
                })()}

                {/* Cancel sale entirely ("يلغي البيع") */}
                {cart.length > 0 && (
                  <button
                    type="button"
                    onClick={handleCancelSale}
                    className="w-full bg-red-50 hover:bg-red-100 hover:text-red-700 text-red-600 py-2.5 rounded-xl font-bold text-[10px] transition flex items-center justify-center gap-1 border border-red-200 cursor-pointer"
                    id="cancel_pos_sale_btn"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>إلغاء البيع ومسح سلة المشتريات</span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. FINISHED RECEIPT MODAL WITH EGP & DIGITAL QR LINK */}
      {showReceipt && (
        <div className="fixed inset-0 bg-black/75 backdrop-blur-xs flex items-center justify-center z-50 p-4" id="checkout_receipt_modal">
          <div className="bg-white rounded-3xl w-full max-w-sm flex flex-col max-h-[90vh] overflow-y-auto relative p-6 border-b-8 border-slate-950 shadow-2xl animate-in zoom-in-95">
            <button
              className="absolute top-4 left-4 text-slate-400 hover:text-slate-600 font-bold p-1 bg-slate-100 rounded-full w-8 h-8 flex items-center justify-center text-sm"
              onClick={() => setShowReceipt(null)}
            >
              X
            </button>

            <div className="text-center pb-4 border-b border-dashed border-slate-200">
              <span className="text-[10px] text-blue-900 bg-blue-50 border border-blue-100 font-bold px-3 py-1 rounded-full uppercase tracking-wider">
                {t.checkoutSuccess}
              </span>

              <img
                src={logoUrl || "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=150"}
                alt="Logo"
                className="w-14 h-14 object-cover mx-auto rounded-full mt-4 border-2 border-blue-500"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=150";
                }}
              />
              <h2 className="text-base font-black text-slate-900 mt-1">{storeName}</h2>
              <p className="text-[10px] text-slate-400">{address}</p>
              <p className="text-[10px] text-slate-400 font-mono mt-0.5">{phone}</p>
            </div>

            <div className="py-4 space-y-3.5 text-xs text-slate-600">
              <div className="flex justify-between font-mono">
                <span>رقم الفاتورة:</span>
                <span className="font-bold text-slate-800">{showReceipt.id}</span>
              </div>
              <div className="flex justify-between font-mono">
                <span>تاريخ العملية:</span>
                <span className="text-slate-800">{new Date(showReceipt.saleDate).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span>البائع المسؤول:</span>
                <span className="text-slate-800 font-bold">{showReceipt.sellerName}</span>
              </div>
              {showReceipt.customerName && (
                <div className="flex justify-between">
                  <span>{lang === 'ar' ? 'الزبون / العميل:' : 'Client :'}</span>
                  <span className="text-blue-800 font-extrabold">{showReceipt.customerName}</span>
                </div>
              )}

              {/* Items List */}
              <div className="pt-2 border-t border-slate-100 space-y-2">
                {showReceipt.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between items-start text-xs font-mono">
                    <div className="flex-1 min-w-0 pr-2">
                      <p className="font-bold text-slate-800 truncate">
                        {lang === 'ar' ? item.nameAr : item.nameFr}
                      </p>
                      <span className="text-[9px] text-slate-400">
                        {item.qty} x {item.price} ({item.unit === 'pieces' ? 'قطعة' : 'كرتون'})
                      </span>
                    </div>
                    <span className="font-bold text-slate-800">{item.subtotal} ج.م</span>
                  </div>
                ))}
              </div>

              {/* Totals Section */}
              <div className="pt-2.5 border-t border-dashed border-slate-250 space-y-1 bg-slate-50 p-2.5 rounded-xl font-mono">
                <div className="flex justify-between text-slate-500">
                  <span>المجموع الجزئي:</span>
                  <span>{showReceipt.total} ج.م</span>
                </div>
                {showReceipt.discount > 0 && (
                  <div className="flex justify-between text-red-500">
                    <span>قيمة الخصم:</span>
                    <span>-{showReceipt.discount} ج.م</span>
                  </div>
                )}
                <div className="flex justify-between text-slate-900 font-black text-sm pt-1 border-t border-slate-200 font-mono">
                  <span>المجموع النهائي:</span>
                  <span>{showReceipt.finalTotal} ج.م</span>
                </div>
              </div>

              <div className="bg-slate-900 border border-slate-850 text-white rounded-lg p-2 text-center text-[10px] font-bold">
                {showReceipt.paymentMethod === 'cash' 
                  ? (lang === 'ar' ? 'تم الدفع نقداً (كاش)' : 'Payé en Espèces (Cash)')
                  : showReceipt.paymentMethod === 'card'
                  ? (lang === 'ar' ? 'تم الدفع بالبطاقة البنكية' : 'Payé par Carte Bancaire')
                  : (lang === 'ar' ? 'معاملة على الحساب (كريدي)' : 'Achat à Crédit (Compte)')}
              </div>
            </div>

            {/* Smart Digital QR Code Generation and Interaction */}
            <div className="pt-4 border-t border-slate-100 text-center space-y-2">
              <p className="text-[9px] text-blue-900 font-extrabold px-4">{t.scanToVerify}</p>

              <div className="w-28 h-28 bg-slate-50 border border-slate-205 rounded-2xl mx-auto flex items-center justify-center p-2 shadow-inner">
                <img
                  src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=${encodeURIComponent(getDynamicQrUrl(showReceipt))}`}
                  alt="QR Code"
                  className="w-full h-full object-contain"
                />
              </div>

              <button
                onClick={() => {
                  window.open(getDynamicQrUrl(showReceipt), '_blank');
                }}
                className="text-[9px] text-blue-600 font-bold hover:underline flex items-center gap-1 justify-center mx-auto cursor-pointer"
              >
                معاينة الفاتورة الرقمية على المتصفح مباشرة
              </button>
            </div>

            <div className="mt-4 text-center text-[9px] text-slate-400 italic">
              شكراً لزيارتكم • The King, Shop Elegance and Beauty تفخر بخدمتكم
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
