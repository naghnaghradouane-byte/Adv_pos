export interface Product {
  id: string;
  nameAr: string;
  nameFr: string;
  category: string;
  pricePieces: number;
  pricePack: number;
  priceBox: number;
  packSize: number; // e.g., 6 pieces
  boxSize: number;  // e.g., 24 pieces
  stock: number;    // tracked strictly as equivalent pieces in the system
  minStock: number; // threshold for alerts
  barcode: string;
  image: string;
  costPrice?: number; // Cost price of a single piece in native currency DZD/EGP (calculated for package margin)
}

export interface CartItem {
  id: string; // unique id for each row in cart (id + unit)
  product: Product;
  quantity: number;
  unit: 'pieces' | 'pack' | 'box';
  customPrice?: number; // Manual override key
}

export interface SaleItem {
  productId: string;
  nameAr: string;
  nameFr: string;
  qty: number;
  unit: 'pieces' | 'pack' | 'box';
  price: number;
  subtotal: number;
}

export interface ManualPriceAdjustment {
  productId: string;
  productNameAr: string;
  productNameFr: string;
  originalPrice: number;
  adjustedPrice: number;
  unit: 'pieces' | 'pack' | 'box';
  username: string;
  timestamp: string;
}

export interface Sale {
  id: string;
  saleDate: string;
  items: SaleItem[];
  total: number;
  discount: number;
  finalTotal: number;
  paymentMethod: 'cash' | 'card' | 'credit';
  sellerName: string;
  isSynced: boolean;
  priceAdjustments?: ManualPriceAdjustment[];
  location?: { lat: number; lng: number; accuracy?: number } | null;
  customerName?: string;
  isRefunded?: boolean;
}

export interface RemoteOrderItem {
  productId: string;
  nameAr: string;
  nameFr: string;
  qty: number;
  unit: 'pieces' | 'pack' | 'box';
  priceSelected: number;
  subtotal: number;
}

export interface RemoteOrder {
  id: string;
  customerName: string;
  customerPhone: string;
  items: RemoteOrderItem[];
  total: number;
  status: 'pending' | 'approved' | 'rejected';
  createdAt: string;
}

export interface StoreSettings {
  storeName: string;
  ownerName: string;
  logoUrl: string;
  phone: string;
  address: string;
  storeLat?: number;
  storeLng?: number;
  geofenceRadius?: number; // distance in meters, e.g., 200
  forceStoreLocation?: boolean; // restrict checkout toggle
  salespersonCanDiscount?: boolean;
  salespersonCanEditPrices?: boolean;
  salespersonSeeRevenue?: boolean;
  salespersonCanDeleteProducts?: boolean;
  themeColor?: 'purple' | 'blue' | 'green' | 'amber' | 'rose';
  customPosTitle?: string;
  customProductsTitle?: string;
  customSalesTitle?: string;
  customOrdersTitle?: string;
  customContactsTitle?: string;
  customSettingsTitle?: string;
  customAppLogoIcon?: 'sparkles' | 'shield' | 'compass' | 'shopping' | 'database';
  customPosIcon?: string;
  customProductsIcon?: string;
  customSalesIcon?: string;
  customOrdersIcon?: string;
  customContactsIcon?: string;
  customSettingsIcon?: string;
  salespersonActive?: boolean;
  adsEnabled?: boolean;
  adsText?: string;
  adsType?: 'info' | 'promo' | 'alert';
}

export interface Contact {
  id: string;
  name: string;
  phone: string;
  type: 'customer' | 'supplier';
  photoUrl: string;
  address: string;
  googleMapsUrl?: string; // Google Maps Location Link
  notes?: string;
  createdAt: string;
}

export interface DebtTransaction {
  id: string;
  contactId: string; // references Contact.id
  contactName: string;
  contactType: 'customer' | 'supplier';
  type: 'borrow' | 'pay'; // borrow/purchase = increases debt, pay = reduces debt
  amount: number;
  date: string;
  invoiceId?: string; // Optional related sale/purchase invoice ID
  notes?: string;
}

export interface SupplierInvoice {
  id: string; // custom invoice number
  supplierId: string; // references supplier Contact
  supplierName: string;
  date: string;
  itemsDescription: string;
  totalAmount: number;
  paidAmount: number;
  debtAmount: number; // totalAmount - paidAmount
  status: 'unpaid' | 'partial' | 'paid';
  notes?: string;
}


