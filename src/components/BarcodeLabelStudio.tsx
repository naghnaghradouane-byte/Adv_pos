import React, { useState, useEffect } from 'react';
import { 
  Printer, 
  Settings, 
  Eye, 
  Plus, 
  Minus, 
  Trash2, 
  FileText, 
  X, 
  Tag, 
  LayoutGrid, 
  Sliders, 
  Sparkles,
  HelpCircle,
  Undo
} from 'lucide-react';
import { Product, StoreSettings } from '../types';
import BarcodeSVG from './BarcodeSVG';

interface BarcodeLabelStudioProps {
  lang: 'ar' | 'fr';
  products: Product[];
  settings?: StoreSettings;
  onClose: () => void;
}

interface QueuedItem {
  product: Product;
  quantity: number;
  priceType: 'pieces' | 'pack' | 'box';
}

export default function BarcodeLabelStudio({
  lang,
  products,
  settings,
  onClose
}: BarcodeLabelStudioProps) {
  const isAr = lang === 'ar';

  // 1. Label customization state
  const [storeName, setStoreName] = useState(settings?.storeName || (isAr ? 'صالون التجميل والأناقة' : 'Salon Elégance & Beauté'));
  const [showStoreName, setShowStoreName] = useState(true);
  const [showProductName, setShowProductName] = useState(true);
  const [showProductPrice, setShowProductPrice] = useState(true);
  const [showBarcodeText, setShowBarcodeText] = useState(true);
  const [customFooter, setCustomFooter] = useState('');
  const [showCustomFooter, setShowCustomFooter] = useState(false);

  // Layout selection
  // 'thermal-5030' (50x30mm), 'thermal-4020' (40x20mm), 'a4-grid-24' (3x8 grid), 'a4-grid-40' (4x10 grid)
  const [layoutType, setLayoutType] = useState<'thermal-5030' | 'thermal-4020' | 'a4-grid-24' | 'a4-grid-40'>('thermal-5030');

  // Multi-product printing queue
  const [queue, setQueue] = useState<QueuedItem[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  // Sizing and barcode height modifiers
  const [scaleFactor, setScaleFactor] = useState(1.1);
  const [barcodeHeight, setBarcodeHeight] = useState(38);

  // Selected single quick template option
  const [quickProduct, setQuickProduct] = useState<Product | null>(null);

  // Initialize with the first product if available to have default queue
  useEffect(() => {
    if (products.length > 0 && queue.length === 0) {
      setQueue([
        {
          product: products[0],
          quantity: 2,
          priceType: 'pieces'
        }
      ]);
    }
  }, [products]);

  // Add to printing queue
  const addToQueue = (product: Product) => {
    const existsIndex = queue.findIndex(item => item.product.id === product.id);
    if (existsIndex > -1) {
      const updated = [...queue];
      updated[existsIndex].quantity += 1;
      setQueue(updated);
    } else {
      setQueue([...queue, { product, quantity: 1, priceType: 'pieces' }]);
    }
  };

  const updateQuantity = (productId: string, delta: number) => {
    setQueue(
      queue.map(item => {
        if (item.product.id === productId) {
          const newVal = Math.max(1, item.quantity + delta);
          return { ...item, quantity: newVal };
        }
        return item;
      })
    );
  };

  const updatePriceType = (productId: string, type: 'pieces' | 'pack' | 'box') => {
    setQueue(
      queue.map(item => {
        if (item.product.id === productId) {
          return { ...item, priceType: type };
        }
        return item;
      })
    );
  };

  const removeFromQueue = (productId: string) => {
    setQueue(queue.filter(item => item.product.id !== productId));
  };

  // Quick helper to fetch the price for a product based on priceType
  const getProductPrice = (product: Product, type: 'pieces' | 'pack' | 'box') => {
    if (type === 'pack') return product.pricePack;
    if (type === 'box') return product.priceBox;
    return product.pricePieces;
  };

  const getPriceLabel = (product: Product, type: 'pieces' | 'pack' | 'box') => {
    if (type === 'pack') return `${isAr ? 'حزمة' : 'Pack'} (x${product.packSize})`;
    if (type === 'box') return `${isAr ? 'علبة' : 'Box'} (x${product.boxSize})`;
    return isAr ? 'قطعة' : 'Pièce';
  };

  // Total labels in queue
  const totalLabelsToPrint = queue.reduce((sum, item) => sum + item.quantity, 0);

  // Flattened array of labels for generating previews / prints
  const flattenedLabels: { product: Product; priceType: 'pieces' | 'pack' | 'box'; index: number }[] = [];
  queue.forEach(item => {
    for (let i = 0; i < item.quantity; i++) {
      flattenedLabels.push({
        product: item.product,
        priceType: item.priceType,
        index: i
      });
    }
  });

  // Print system handler
  const handlePrint = () => {
    if (flattenedLabels.length === 0) {
      alert(isAr ? 'برجاء إضافة منتج واحد على الأقل لطباعة الباركود!' : 'Veuillez ajouter au moins un produit à la file d\'attente !');
      return;
    }

    // Capture layout properties
    let pageCssRule = '';
    let bodyCssRule = 'margin: 0; padding: 0;';
    let containerCssRule = '';
    let itemStyle = '';

    if (layoutType === 'thermal-5030') {
      pageCssRule = '@page { size: 50mm 30mm; margin: 0; }';
      containerCssRule = 'display: flex; flex-direction: column; overflow: hidden;';
      itemStyle = `
        width: 50mm;
        height: 30mm;
        box-sizing: border-box;
        padding: 2mm 3mm;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        text-align: center;
        background-color: #ffffff;
        page-break-after: always;
        font-family: system-ui, sans-serif;
      `;
    } else if (layoutType === 'thermal-4020') {
      pageCssRule = '@page { size: 40mm 20mm; margin: 0; }';
      containerCssRule = 'display: flex; flex-direction: column; overflow: hidden;';
      itemStyle = `
        width: 40mm;
        height: 20mm;
        box-sizing: border-box;
        padding: 1mm 2mm;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        text-align: center;
        background-color: #ffffff;
        page-break-after: always;
        font-family: system-ui, sans-serif;
      `;
    } else if (layoutType === 'a4-grid-24') {
      // 3 columns x 8 rows
      pageCssRule = '@page { size: A4 portrait; margin: 8mm 6mm; }';
      containerCssRule = `
        display: grid;
        grid-template-columns: repeat(3, 64mm);
        gap: 2mm 3mm;
        justify-content: center;
        background-color: #ffffff;
        font-family: system-ui, sans-serif;
      `;
      itemStyle = `
        width: 64mm;
        height: 34mm;
        box-sizing: border-box;
        border: 1px dashed #e2e8f0;
        border-radius: 4px;
        padding: 2mm;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        text-align: center;
        background-color: #ffffff;
      `;
    } else {
      // A4 grid 40 (4 columns x 10 rows)
      pageCssRule = '@page { size: A4 portrait; margin: 8mm 5mm; }';
      containerCssRule = `
        display: grid;
        grid-template-columns: repeat(4, 48mm);
        gap: 1.5mm 2.2mm;
        justify-content: center;
        background-color: #ffffff;
        font-family: system-ui, sans-serif;
      `;
      itemStyle = `
        width: 48mm;
        height: 27mm;
        box-sizing: border-box;
        border: 1px dashed #e4e4e7;
        border-radius: 3px;
        padding: 1.5mm;
        display: flex;
        flex-direction: column;
        justify-content: space-between;
        align-items: center;
        text-align: center;
        background-color: #ffffff;
        overflow: hidden;
      `;
    }

    // Build the print iframe or window
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('الرجاء السماح بالنوافذ المنبثقة لطباعة الباركود!');
      return;
    }

    // Generate accurate HTML content inside popup
    const htmlLabels = flattenedLabels.map((item, idx) => {
      const priceVal = getProductPrice(item.product, item.priceType);
      const limitText = (text: string, limit: number) => {
        return text.length > limit ? text.substring(0, limit) + '...' : text;
      };

      // Inline Barcode generator utilizing raw SVG rendering
      // Let's call standard Code 39 binary generation for printing
      // This is a redundant fall-back code to guarantee inline rendering inside the direct document
      return `
        <div style="${itemStyle}">
          ${showStoreName ? `<div style="font-size: 8.5px; font-weight: bold; color: #4b5563; border-bottom: 0.5px solid #e5e7eb; width: 100%; white-space: nowrap; overflow: hidden; text-overflow: ellipsis; padding-bottom: 2px;">${storeName}</div>` : ''}
          
          <div style="flex-grow: 1; display: flex; flex-direction: column; justify-content: center; align-items: center; gap: 2px; width: 100%;">
            ${showProductName ? `<div style="font-size: 9.5px; font-weight: 800; color: #000; line-height: 1.25; margin-top: 1px; word-break: break-all; max-height: 24px; overflow: hidden;">${limitText(item.product.nameAr, 38)}</div>` : ''}
            
            <!-- Dynamic Barcode Image -->
            <div style="margin: 2px 0;">
              <svg id="p-barcode-${idx}" style="display: block;"></svg>
            </div>
            
            ${showBarcodeText ? `<div style="font-size: 7.5px; font-family: monospace; letter-spacing: 2px; font-weight: bold; margin-bottom: 1px;">${item.product.barcode}</div>` : ''}
          </div>

          <div style="display: flex; justify-content: space-between; align-items: center; width: 100%; border-top: 0.5px solid #e5e7eb; padding-top: 2px;">
            ${showProductPrice ? `<div style="font-size: 10.5px; font-weight: 900; color: #000;">${priceVal.toLocaleString()} <span style="font-size: 7px;">ج.م</span></div>` : '<div></div>'}
            <div style="font-size: 7px; background-color: #f3f4f6; padding: 1px 3.5px; border-radius: 2px; font-weight: bold; text-transform: uppercase;">
              ${getPriceLabel(item.product, item.priceType)}
            </div>
          </div>
          ${showCustomFooter && customFooter ? `<div style="font-size: 6.5px; color: #9ca3af; width: 100%; text-align: center; margin-top: 1px;">${customFooter}</div>` : ''}
        </div>
      `;
    }).join('');

    // Prepopulate script to automatically render the barcodes on window load
    const drawJavascriptCode = `
      const patterns = {
        '0': '000110100', '1': '100100001', '2': '001100001', '3': '101100000',
        '4': '000110001', '5': '100110000', '6': '001110000', '7': '000100101',
        '8': '100100100', '9': '001100100', 'A': '100001001', 'B': '001001001',
        'C': '101001000', 'D': '000011001', 'E': '100011000', 'F': '001011000',
        'G': '000001101', 'H': '100001100', 'I': '001001100', 'J': '000011100',
        'K': '100000011', 'L': '001000011', 'M': '101000010', 'N': '000010011',
        'O': '100010010', 'P': '001010010', 'Q': '000000111', 'R': '100000110',
        'S': '001000110', 'T': '000010110', 'U': '110000001', 'V': '011000001',
        'W': '111000000', 'X': '010010001', 'Y': '110010000', 'Z': '011010000',
        '-': '010000101', '.': '110000100', ' ': '011000100', '*': '010010100',
        '$': '010101000', '/': '010100010', '+': '010001010', '%': '000101010'
      };

      const labelsData = ${JSON.stringify(flattenedLabels.map(l => l.product.barcode))};
      const scale = ${scaleFactor};
      const barcodeH = ${barcodeHeight};

      window.addEventListener('load', () => {
        labelsData.forEach((barcodeRaw, index) => {
          let code30 = barcodeRaw.toUpperCase();
          let clean = '';
          for (let i = 0; i < code30.length; i++) {
            let char = code30[i];
            if (patterns[char]) clean += char;
            else clean += ' ';
          }
          if (!clean.startsWith('*')) clean = '*' + clean;
          if (!clean.endsWith('*')) clean = clean + '*';

          const narrow = 1;
          const wide = 3;
          let currentX = 0;
          let svgContent = '';

          for (let c = 0; c < clean.length; c++) {
            let char = clean[c];
            let pattern = patterns[char] || patterns[' '];

            for (let i = 0; i < 9; i++) {
              let isBar = i % 2 === 0;
              let isWide = pattern[i] === '1';
              let w = isWide ? wide : narrow;

              if (isBar) {
                svgContent += '<rect x="' + currentX + '" y="0" width="' + w + '" height="' + barcodeH + '" fill="#000000" />';
              }
              currentX += w;
            }
            currentX += 1; // gap
          }

          const svgElem = document.getElementById('p-barcode-' + index);
          if (svgElem) {
            svgElem.setAttribute('viewBox', '0 0 ' + currentX + ' ' + barcodeH);
            svgElem.setAttribute('width', (currentX * scale) + 'px');
            svgElem.setAttribute('height', barcodeH + 'px');
            svgElem.innerHTML = svgContent;
          }
        });

        // Trigger native document generation
        setTimeout(() => {
          window.print();
        }, 350);
      });
    `;

    printWindow.document.write(`
      <!DOCTYPE html>
      <html lang="${lang === 'ar' ? 'ar' : 'fr'}">
        <head>
          <title>${isAr ? 'طباعة باركود المنتجات' : 'Impression Code-barres'}</title>
          <meta charset="utf-8" />
          <style>
            ${pageCssRule}
            body {
              ${bodyCssRule}
              -webkit-print-color-adjust: exact;
              print-color-adjust: exact;
            }
            #print-container {
              ${containerCssRule}
            }
            @media print {
              .noprint { display: none !important; }
            }
          </style>
        </head>
        <body dir="${isAr ? 'rtl' : 'ltr'}">
          <div id="print-container">
            ${htmlLabels}
          </div>
          <script>
            ${drawJavascriptCode}
          </script>
        </body>
      </html>
    `);

    printWindow.document.close();
  };

  // Filter products by query
  const filteredProducts = products.filter(p => {
    const q = searchQuery.toLowerCase();
    return p.nameAr.toLowerCase().includes(q) || 
           p.nameFr.toLowerCase().includes(q) || 
           p.barcode.toLowerCase().includes(q) ||
           p.category.toLowerCase().includes(q);
  });

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center z-50 p-4 overflow-y-auto" id="label_studio_modal_layout">
      <div 
        className="bg-white rounded-3xl w-full max-w-6xl shadow-2xl border border-purple-100 flex flex-col md:flex-row h-[90vh] overflow-hidden"
        style={{ direction: isAr ? 'rtl' : 'ltr' }}
      >
        
        {/* Left Side: Parameters / Customize & Queue Container */}
        <div className="w-full md:w-2/5 border-l border-slate-100 p-5 flex flex-col justify-between overflow-y-auto bg-slate-50/50 space-y-5">
          <div className="space-y-4">
            
            {/* Header title */}
            <div className="flex justify-between items-start border-b pb-3">
              <div className="space-y-1">
                <h3 className="text-sm font-black text-purple-950 flex items-center gap-1.5">
                  <Printer className="w-4 h-4 text-purple-700" />
                  <span>{isAr ? 'استوديو صانع ملصقات الباركود' : 'Atelier d\'étiquettes Code-barres'}</span>
                </h3>
                <p className="text-[10.5px] text-slate-400 font-medium">
                  {isAr ? 'خصّص حجم ومظهر الباركود واطبع لجميع السلع دفعة واحدة.' : 'Sélectionnez les dimensions, les prix et ajustez le rendu.'}
                </p>
              </div>
              <button 
                onClick={onClose}
                className="text-slate-400 bg-white border hover:bg-slate-100 p-1.5 rounded-lg transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Layout type preset switcher */}
            <div className="bg-white p-3 rounded-2xl border shadow-2xs space-y-2">
              <span className="text-[10px] text-slate-400 font-bold block uppercase tracking-wider">{isAr ? 'نوع ورق الطباعة وقالب الملصق:' : 'Format de sortie & gabarit :'}</span>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => setLayoutType('thermal-5030')}
                  className={`p-2.5 rounded-xl border text-right transition flex flex-col justify-between h-15 cursor-pointer ${
                    layoutType === 'thermal-5030' 
                      ? 'border-purple-600 bg-purple-50/20 text-purple-950 shadow-2xs' 
                      : 'border-slate-100 bg-slate-50 hover:border-slate-200 text-slate-600'
                  }`}
                >
                  <span className="text-xs font-black">{isAr ? 'ملصق حراري مفرد' : 'Thermal Standard'}</span>
                  <span className="text-[8.5px] font-mono text-purple-700 font-bold">50mm x 30mm</span>
                </button>

                <button
                  onClick={() => setLayoutType('thermal-4020')}
                  className={`p-2.5 rounded-xl border text-right transition flex flex-col justify-between h-15 cursor-pointer ${
                    layoutType === 'thermal-4020' 
                      ? 'border-purple-600 bg-purple-50/20 text-purple-950 shadow-2xs' 
                      : 'border-slate-100 bg-slate-50 hover:border-slate-200 text-slate-600'
                  }`}
                >
                  <span className="text-xs font-black">{isAr ? 'ملصق ثرمال صغير' : 'Mini Thermique'}</span>
                  <span className="text-[8.5px] font-mono text-purple-700 font-bold">40mm x 20mm</span>
                </button>

                <button
                  onClick={() => setLayoutType('a4-grid-24')}
                  className={`p-2.5 rounded-xl border text-right transition flex flex-col justify-between h-15 cursor-pointer ${
                    layoutType === 'a4-grid-24' 
                      ? 'border-purple-600 bg-purple-50/20 text-purple-950 shadow-2xs' 
                      : 'border-slate-100 bg-slate-50 hover:border-slate-200 text-slate-600'
                  }`}
                >
                  <span className="text-xs font-black">{isAr ? 'ورق لاصق A4 (قالب 24)' : 'Feuille A4 (24)'}</span>
                  <span className="text-[8.5px] font-mono text-purple-700 font-bold">3 col x 8 rows (64x34mm)</span>
                </button>

                <button
                  onClick={() => setLayoutType('a4-grid-40')}
                  className={`p-2.5 rounded-xl border text-right transition flex flex-col justify-between h-15 cursor-pointer ${
                    layoutType === 'a4-grid-40' 
                      ? 'border-purple-600 bg-purple-50/20 text-purple-950 shadow-2xs' 
                      : 'border-slate-100 bg-slate-50 hover:border-slate-200 text-slate-600'
                  }`}
                >
                  <span className="text-xs font-black">{isAr ? 'ورق لاصق A4 (مكثف 40)' : 'Feuille A4 (40)'}</span>
                  <span className="text-[8.5px] font-mono text-purple-700 font-bold">4 col x 10 rows (48x27mm)</span>
                </button>
              </div>
            </div>

            {/* Design customization fields */}
            <div className="bg-white p-3.5 rounded-2xl border shadow-2xs space-y-3.5">
              <div className="flex justify-between items-center border-b pb-2">
                <span className="text-[10px] text-slate-400 font-black uppercase tracking-wider flex items-center gap-1">
                  <Sliders className="w-3.5 h-3.5 text-purple-650" />
                  <span>{isAr ? 'تخصيص البيانات المطبوعة:' : 'Champs d\'étiquettes :'}</span>
                </span>
                <span className="text-[9px] bg-slate-100 text-slate-600 font-bold px-2 py-0.5 rounded-full">معاينة مباشرة</span>
              </div>

              {/* Toggles */}
              <div className="space-y-1">
                {/* Store name */}
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <label className="text-xs text-slate-700 font-bold cursor-pointer" htmlFor="toggle_storeName">
                    {isAr ? 'إدراج اسم المحل' : 'Nom de l\'établissement'}
                  </label>
                  <input
                    id="toggle_storeName"
                    type="checkbox"
                    checked={showStoreName}
                    onChange={(e) => setShowStoreName(e.target.checked)}
                    className="accent-purple-700 w-4 h-4 cursor-pointer"
                  />
                </div>
                {showStoreName && (
                  <input
                    type="text"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    className="w-full bg-slate-50 border rounded-lg px-2.5 py-1.5 text-xs text-slate-800 font-semibold focus:outline-none"
                    placeholder={isAr ? 'اسم المكان...' : 'Nom...'}
                  />
                )}

                {/* Product name */}
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <label className="text-xs text-slate-700 font-bold cursor-pointer" htmlFor="toggle_prodName">
                    {isAr ? 'طباعة اسم المنتج' : 'Nom du produit'}
                  </label>
                  <input
                    id="toggle_prodName"
                    type="checkbox"
                    checked={showProductName}
                    onChange={(e) => setShowProductName(e.target.checked)}
                    className="accent-purple-700 w-4 h-4 cursor-pointer"
                  />
                </div>

                {/* Price */}
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <label className="text-xs text-slate-700 font-bold cursor-pointer" htmlFor="toggle_prodPrice">
                    {isAr ? 'إدراج سعر البيع' : 'Tarif de vente'}
                  </label>
                  <input
                    id="toggle_prodPrice"
                    type="checkbox"
                    checked={showProductPrice}
                    onChange={(e) => setShowProductPrice(e.target.checked)}
                    className="accent-purple-700 w-4 h-4 cursor-pointer"
                  />
                </div>

                {/* Barcode digits */}
                <div className="flex items-center justify-between py-1 border-b border-slate-50">
                  <label className="text-xs text-slate-700 font-bold cursor-pointer" htmlFor="toggle_barcodeText">
                    {isAr ? 'إدراج أرقام الباركود بالأسفل' : 'Numéro du code-barres'}
                  </label>
                  <input
                    id="toggle_barcodeText"
                    type="checkbox"
                    checked={showBarcodeText}
                    onChange={(e) => setShowBarcodeText(e.target.checked)}
                    className="accent-purple-700 w-4 h-4 cursor-pointer"
                  />
                </div>

                {/* Footnote */}
                <div className="flex items-center justify-between py-1">
                  <label className="text-xs text-slate-700 font-bold cursor-pointer" htmlFor="toggle_footer">
                    {isAr ? 'كتابة تذييل مخصص (تنبيه أو مصدر)' : 'Note de bas de page'}
                  </label>
                  <input
                    id="toggle_footer"
                    type="checkbox"
                    checked={showCustomFooter}
                    onChange={(e) => setShowCustomFooter(e.target.checked)}
                    className="accent-purple-700 w-4 h-4 cursor-pointer"
                  />
                </div>
                {showCustomFooter && (
                  <input
                    type="text"
                    value={customFooter}
                    onChange={(e) => setCustomFooter(e.target.value)}
                    className="w-full bg-slate-50 border rounded-lg px-2.5 py-1.5 text-xs text-slate-800 focus:outline-none"
                    placeholder={isAr ? 'مثال: صنع في الجزائر / غير قابل للإرجاع' : 'Ex: Fabriqué en Algérie'}
                  />
                )}
              </div>

              {/* Slider modifiers */}
              <div className="pt-2 border-t border-slate-100 grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-extrabold block">
                    {isAr ? 'طول الباركود:' : 'Hauteur barres :'} {barcodeHeight}px
                  </label>
                  <input
                    type="range"
                    min="15"
                    max="65"
                    value={barcodeHeight}
                    onChange={(e) => setBarcodeHeight(Number(e.target.value))}
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] text-slate-400 font-extrabold block">
                    {isAr ? 'عامل التكبير:' : 'Echelle x :'} {scaleFactor}x
                  </label>
                  <input
                    type="range"
                    min="0.7-x"
                    step="0.05"
                    max="1.6"
                    value={scaleFactor}
                    onChange={(e) => setScaleFactor(Number(e.target.value))}
                    className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-purple-700"
                  />
                </div>
              </div>

            </div>

          </div>

          {/* Action button at bottom */}
          <div className="pt-4 border-t border-slate-200 space-y-2">
            <div className="flex justify-between text-xs font-mono font-bold text-slate-500">
              <span>{isAr ? 'إجمالي الملصقات المصدرة:' : 'Total étiquettes :'}</span>
              <span className="text-purple-950 text-sm font-black">{totalLabelsToPrint} {isAr ? 'ملصق' : 'U'}</span>
            </div>
            
            <button
              onClick={handlePrint}
              className="w-full bg-purple-950 text-amber-200 font-extrabold py-3 rounded-2xl text-xs hover:bg-purple-900 transition flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              <Printer className="w-4 h-4" />
              <span>{isAr ? 'بدء الطباعة الآن بالفورمات' : 'Générer l\'Impression PDF'}</span>
            </button>
          </div>

        </div>

        {/* Right Side: Product Catalog lookup list and Dynamic Print preview queue */}
        <div className="w-full md:w-3/5 flex flex-col justify-between overflow-hidden">
          
          {/* Top Panel: Product quick selection list (adding items to print queue) */}
          <div className="p-4 border-b border-slate-100 bg-slate-50/50 space-y-3 shrink-0">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
              <span className="text-xs font-black text-slate-800 flex items-center gap-1">
                <Tag className="w-4 h-4 text-amber-500" />
                <span>{isAr ? 'المنتجات المسجلة بالمحل (انقر لإلحاقها بالطباعة):' : 'Ajouter des produits au lot :'}</span>
              </span>
              
              <input
                type="text"
                placeholder={isAr ? 'ابحث باسم المنتج أو الفئة لفلترة الخيارات المتاحة...' : 'Filtrer les produits...'}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="bg-white border rounded-lg text-xs px-2.5 py-1.5 w-full sm:w-64 focus:outline-none focus:ring-1 focus:ring-purple-600"
              />
            </div>

            {/* Quick overflow scrollable product badges */}
            <div className="flex gap-2 overflow-x-auto pb-1.5 scrollbar-thin">
              {filteredProducts.slice(0, 10).map(product => {
                const isSelected = queue.some(i => i.product.id === product.id);
                return (
                  <button
                    key={product.id}
                    onClick={() => addToQueue(product)}
                    className={`px-3 py-1.5 rounded-full border text-xs font-bold transition shrink-0 flex items-center gap-1.5 cursor-pointer ${
                      isSelected 
                        ? 'bg-amber-450 border-amber-300 text-purple-950 shadow-xs' 
                        : 'bg-white hover:bg-slate-50 border-slate-150 text-slate-700'
                    }`}
                  >
                    <span>{isAr ? product.nameAr : product.nameFr}</span>
                    <Plus className="w-3.5 h-3.5 text-purple-950" />
                  </button>
                );
              })}
              {filteredProducts.length === 0 && (
                <span className="text-[11px] text-slate-400 italic">{isAr ? 'لا توجد منتجات مطابقة للبحث' : 'Aucun produit trouvé'}</span>
              )}
            </div>
          </div>

          {/* Center Dynamic Bento Pane: Active printed Queue adjustment + Live layout sheet render */}
          <div className="flex-1 overflow-y-auto p-5 grid grid-cols-1 xl:grid-cols-2 gap-5 min-h-0 bg-slate-100/30">
            
            {/* Column 1: Print Queue list */}
            <div className="bg-white rounded-2xl border p-4 space-y-3 flex flex-col justify-between">
              <div className="space-y-3">
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-xs font-extrabold text-slate-800">{isAr ? 'كميات بطاقات السلع المطلوبة:' : 'Fiches du lot à imprimer :'}</span>
                  {queue.length > 0 && (
                    <button 
                      onClick={() => setQueue([])} 
                      className="text-[10px] text-red-500 hover:text-red-700 font-extrabold flex items-center gap-1 cursor-pointer"
                    >
                      <Trash2 className="w-3 h-3" />
                      <span>{isAr ? 'تفريغ السلة' : 'Vider le lot'}</span>
                    </button>
                  )}
                </div>

                {queue.length === 0 ? (
                  <div className="py-12 text-center text-slate-400 space-y-2">
                    <LayoutGrid className="w-8 h-8 text-slate-300 mx-auto" />
                    <p className="text-[11.5px] font-bold">{isAr ? 'سلة طباعة الباركود فارغة.' : 'Aucun produit sélectionné dans le lot.'}</p>
                    <p className="text-[9.5px] leading-relaxed">{isAr ? 'اختر بعض السلع التجميلية من الأعلى لبناء وطباعة البورتريه ملصق.' : 'Sélectionnez des articles cosmétiques en haut pour peupler.'}</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[290px] overflow-y-auto pr-1">
                    {queue.map(item => (
                      <div key={item.product.id} className="p-2.5 bg-slate-50 border rounded-xl flex items-center justify-between gap-3 text-right">
                        <div className="flex-1 space-y-1">
                          <span className="text-xs font-black text-slate-850 block">{isAr ? item.product.nameAr : item.product.nameFr}</span>
                          
                          {/* Unit price picker toggle inside label */}
                          <div className="flex gap-1.5 flex-wrap pt-0.5">
                            {(['pieces', 'pack', 'box'] as const).map(type => (
                              <button
                                key={type}
                                onClick={() => updatePriceType(item.product.id, type)}
                                className={`text-[8.5px] px-2 py-0.5 rounded transition font-bold cursor-pointer ${
                                  item.priceType === type 
                                    ? 'bg-purple-900 text-white' 
                                    : 'bg-white hover:bg-slate-100 text-slate-550 border'
                                }`}
                              >
                                {type === 'pieces' ? `${isAr ? 'قطعة' : 'Pièce'} (${item.product.pricePieces}ج.م)` : 
                                 type === 'pack' ? `${isAr ? 'حزمة' : 'Pack'} (${item.product.pricePack}ج.م)` : 
                                 `${isAr ? 'علبة' : 'Box'} (${item.product.priceBox}ج.م)`}
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Quantity triggers for printer copies count */}
                        <div className="flex items-center gap-2 text-center select-none" style={{ direction: 'ltr' }}>
                          <button
                            onClick={() => updateQuantity(item.product.id, -1)}
                            className="bg-white border hover:bg-slate-100 p-1 rounded-md text-slate-650 cursor-pointer"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-bold font-mono w-6 text-slate-850">{item.quantity}</span>
                          <button
                            onClick={() => updateQuantity(item.product.id, 1)}
                            className="bg-white border hover:bg-slate-100 p-1 rounded-md text-slate-650 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>

                        <button
                          onClick={() => removeFromQueue(item.product.id)}
                          className="text-slate-400 hover:text-red-500 transition shrink-0 cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Tips for thermal printer Alignment */}
              <div className="bg-amber-50 border border-amber-100 p-3 rounded-xl mt-3 text-[10.5px] text-amber-850 flex items-start gap-2 leading-relaxed">
                <HelpCircle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
                <p>
                  {isAr 
                    ? 'نصيحة الطباعة: تأكد دائماً من ضبط حجم الصفحة ومقاس الهوامش (margins = None) في إعدادات متصفح الكروم للحصول على محاذاة فيزيائية 100% متطابقة مع حجم الملصق.'
                    : 'Astuce : Réglez les marges sur "Aucune" dans la boîte de dialogue d\'impression de Chrome.'}
                </p>
              </div>
            </div>

            {/* Column 2: Live HTML / SVG stylesheet Visual sheet Render preview */}
            <div className="bg-white rounded-2xl border p-4 space-y-3 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-center border-b pb-2">
                  <span className="text-xs font-extrabold text-slate-800 flex items-center gap-1.5">
                    <Eye className="w-4 h-4 text-purple-650" />
                    <span>{isAr ? 'معاينة ورقة الملصقات الافتراضية:' : 'Visualisation du modèle :'}</span>
                  </span>
                  <span className="text-[9.5px] text-slate-400">{layoutType.includes('thermal') ? (isAr ? 'رول مفرد' : 'Rouleau') : (isAr ? 'شبكة صفحة A4' : 'Grille A4')}</span>
                </div>

                {/* Simulated rendering container */}
                <div className="mt-4 overflow-auto max-h-[350px] bg-slate-100 p-3.5 rounded-xl border flex items-center justify-center">
                  <div className="grid gap-3 p-2 bg-white rounded-lg border shadow-sm">
                    {flattenedLabels.length === 0 ? (
                      <p className="text-[11px] text-slate-450 italic py-8 text-center">{isAr ? 'لا يوجد ملصقات هنا للعرض.' : 'Rien à prévisualiser.'}</p>
                    ) : (
                      <div 
                        className={`grid ${
                          layoutType === 'a4-grid-24' 
                            ? 'grid-cols-2 lg:grid-cols-3' 
                            : layoutType === 'a4-grid-40' 
                            ? 'grid-cols-2 lg:grid-cols-4' 
                            : 'grid-cols-1'
                        } gap-2`}
                      >
                        {flattenedLabels.slice(0, 4).map((item, idx) => {
                          const priceVal = getProductPrice(item.product, item.priceType);
                          
                          return (
                            <div 
                              key={`preview-${idx}`}
                              className="bg-white p-2.5 rounded-lg border border-slate-200 flex flex-col justify-between items-center space-y-1 w-28 text-center scroll-mx-0.5 shadow-3xs hover:border-purple-300 transition"
                            >
                              {showStoreName && (
                                <span className="text-[7.5px] font-black text-slate-500 block truncate w-full border-b pb-0.5">{storeName}</span>
                              )}
                              
                              <div className="flex-1 flex flex-col justify-center items-center w-full">
                                {showProductName && (
                                  <span className="text-[8.5px] font-black text-slate-800 block line-clamp-1 w-full">{isAr ? item.product.nameAr : item.product.nameFr}</span>
                                )}
                                
                                {/* Real-time Barcode SVG component rendering */}
                                <div className="py-1 transform scale-95 origin-center">
                                  <BarcodeSVG 
                                    value={item.product.barcode} 
                                    width={0.8} 
                                    height={20} 
                                    showText={showBarcodeText} 
                                  />
                                </div>
                              </div>

                              <div className="flex justify-between items-center w-full border-t pt-1 font-mono text-[8px]">
                                {showProductPrice && (
                                  <span className="font-extrabold text-slate-850">{priceVal} ج.م</span>
                                )}
                                <span className="bg-slate-100 px-1 py-0.2 rounded text-[7px] text-slate-655 font-bold">
                                  {item.priceType === 'pieces' ? (isAr ? 'قطعة' : 'Pcs') : item.priceType === 'pack' ? (isAr ? 'حزم' : 'Pack') : (isAr ? 'علب' : 'Box')}
                                </span>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                    )}
                  </div>
                </div>
                {flattenedLabels.length > 4 && (
                  <p className="text-[9.5px] text-slate-400 text-center mt-2 italic leading-relaxed">
                    {isAr 
                      ? `تم عرض 4 ملصقات نموذجية فقط في المعاينة لتسريع الأداء (سيتم طباعة جميع الـ ${totalLabelsToPrint} كاملة بالطباعة الفعلية).` 
                      : `Seules 4 étiquettes affichées dans la prévisualisation (les ${totalLabelsToPrint} seront imprimées).`}
                  </p>
                )}
              </div>

              {/* Instant template resetting */}
              <div className="flex justify-end gap-2 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setStoreName(settings?.storeName || (isAr ? 'صالون التجميل والأناقة' : 'Salon Elégance & Beauté'));
                    setShowStoreName(true);
                    setShowProductName(true);
                    setShowProductPrice(true);
                    setShowBarcodeText(true);
                    setCustomFooter('');
                    setShowCustomFooter(false);
                    setScaleFactor(1.1);
                    setBarcodeHeight(38);
                  }}
                  className="text-[10px] text-slate-400 hover:text-purple-950 font-bold flex items-center gap-1 transition cursor-pointer"
                >
                  <Undo className="w-3.5 h-3.5" />
                  <span>{isAr ? 'إعادة المحاذاة الافتراضية' : 'Réinstaller defaults'}</span>
                </button>
              </div>
            </div>

          </div>

        </div>

      </div>
    </div>
  );
}
