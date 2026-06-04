import { 
  collection, 
  getDocs, 
  doc, 
  setDoc, 
  getDoc, 
  updateDoc, 
  writeBatch 
} from 'firebase/firestore';
import { db, auth, OperationType, handleFirestoreError } from './firebase';
import { localDb } from './localDb';
import { Product, Sale, RemoteOrder, StoreSettings } from '../types';

export const syncService = {
  /**
   * Performs full synchronization between LocalStorage and Firebase Cloud Firestore
   */
  async syncEverything(
    onProgress: (status: string) => void,
    onSuccess: (status: string) => void,
    onFailure: (err: string) => void
  ) {
    if (!auth.currentUser) {
      onFailure("Auth required: Please login with Google first.");
      return;
    }

    try {
      onProgress("شاري مزامنة الإعدادات... (Syncing Settings)");
      await this.syncSettings();

      onProgress("جاري مزامنة المنتجات والمخزن... (Syncing Catalog)");
      await this.syncProducts();

      onProgress("جاري رفع الفواتير المعلقة... (Syncing POS Sales)");
      await this.syncSales();

      onProgress("جاري مزامنة طلبات الزبائن عن بعد... (Syncing Remote Orders)");
      await this.syncOrders();

      onSuccess("تمت المزامنة السحابية بنجاح! (Sync Completed)");
    } catch (error) {
      console.error("Sync process failed:", error);
      onFailure(error instanceof Error ? error.message : String(error));
    }
  },

  /**
   * Syncs configuration config/store-config
   */
  async syncSettings() {
    const localSettings = localDb.getSettings();
    const configDocRef = doc(db, 'config', 'store-config');

    try {
      const docSnap = await getDoc(configDocRef);
      if (docSnap.exists()) {
        const cloudData = docSnap.data() as StoreSettings;
        // Merge - Cloud priority for store settings to allow centralized branding
        const mergedSettings = { ...localSettings, ...cloudData };
        localDb.saveSettings(mergedSettings);
      } else {
        // Document does not exist in Cloud, write local settings
        await setDoc(configDocRef, {
          id: 'store-config',
          storeName: localSettings.storeName,
          ownerName: localSettings.ownerName,
          logoUrl: localSettings.logoUrl || '',
          phone: localSettings.phone || '',
          address: localSettings.address || '',
        });
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'config/store-config');
    }
  },

  /**
   * Syncs products in products collection
   */
  async syncProducts() {
    const localProds = localDb.getProducts();
    const productsColRef = collection(db, 'products');

    try {
      // 1. Fetch Cloud Products
      const querySnap = await getDocs(productsColRef);
      const cloudProdsMap = new Map<string, Product>();
      
      querySnap.forEach((doc) => {
        cloudProdsMap.set(doc.id, doc.data() as Product);
      });

      // 2. Upload any local products that are missing or newer
      // For simple robust design, we ensure Cloud has all local products.
      const batch = writeBatch(db);
      let batchCount = 0;

      for (const localProduct of localProds) {
        const cloudProduct = cloudProdsMap.get(localProduct.id);
        if (!cloudProduct || Math.abs(cloudProduct.stock - localProduct.stock) > 0.01) {
          const docRef = doc(db, 'products', localProduct.id);
          batch.set(docRef, {
            id: localProduct.id,
            nameAr: localProduct.nameAr,
            nameFr: localProduct.nameFr,
            category: localProduct.category || '',
            pricePieces: localProduct.pricePieces,
            pricePack: localProduct.pricePack,
            priceBox: localProduct.priceBox,
            packSize: localProduct.packSize,
            boxSize: localProduct.boxSize,
            stock: localProduct.stock,
            minStock: localProduct.minStock,
            barcode: localProduct.barcode || '',
            image: localProduct.image || '',
          });
          batchCount++;
        }
      }

      if (batchCount > 0) {
        await batch.commit();
      }

      // 3. Download products that exist in Cloud but are missing locally or have newer state
      const updatedLocalProds = [...localProds];
      cloudProdsMap.forEach((cloudProd, id) => {
        const localIndex = updatedLocalProds.findIndex(p => p.id === id);
        if (localIndex === -1) {
          updatedLocalProds.push(cloudProd);
        } else {
          // If product exists in both, update properties but safeguard stock levels.
          // In real retail, we sync description edits, barcodes, pricing from cloud.
          updatedLocalProds[localIndex] = {
            ...updatedLocalProds[localIndex],
            nameAr: cloudProd.nameAr,
            nameFr: cloudProd.nameFr,
            pricePieces: cloudProd.pricePieces,
            pricePack: cloudProd.pricePack,
            priceBox: cloudProd.priceBox,
            barcode: cloudProd.barcode,
            image: cloudProd.image,
            category: cloudProd.category,
            stock: cloudProd.stock // Take cloud stock as source of truth
          };
        }
      });

      localDb.saveProducts(updatedLocalProds);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'products');
    }
  },

  /**
   * Upload all unsynced local sales to sales collection in Firebase
   */
  async syncSales() {
    const localSales = localDb.getSales();
    const unsyncedSales = localSales.filter(s => s.isSynced === false);

    if (unsyncedSales.length === 0) return;

    try {
      for (const sale of unsyncedSales) {
        const docRef = doc(db, 'sales', sale.id);
        await setDoc(docRef, {
          id: sale.id,
          saleDate: sale.saleDate,
          items: sale.items,
          total: sale.total,
          discount: sale.discount,
          finalTotal: sale.finalTotal,
          paymentMethod: sale.paymentMethod,
          sellerName: sale.sellerName,
        });
        sale.isSynced = true;
      }
      localDb.saveSales(localSales);
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, 'sales');
    }
  },

  /**
   * Pull Remote Orders placed online by customers and sync local order ledger status
   */
  async syncOrders() {
    const localOrders = localDb.getRemoteOrders();
    const ordersColRef = collection(db, 'orders');

    try {
      // 1. Fetch live orders from Cloud
      const querySnap = await getDocs(ordersColRef);
      const cloudOrdersMap = new Map<string, RemoteOrder>();
      
      querySnap.forEach((doc) => {
        cloudOrdersMap.set(doc.id, doc.data() as RemoteOrder);
      });

      // 2. Identify local state changes (e.g., status changed to approved or rejected)
      // and update them in Cloud
      for (const localOrder of localOrders) {
        const cloudOrder = cloudOrdersMap.get(localOrder.id);
        if (cloudOrder && cloudOrder.status !== localOrder.status) {
          const docRef = doc(db, 'orders', localOrder.id);
          await updateDoc(docRef, { status: localOrder.status });
        }
      }

      // 3. For any cloud order, if we don't have it locally or there's a status mismatch, sync it
      const updatedLocalOrders = [...localOrders];
      cloudOrdersMap.forEach((cloudOrder, id) => {
        const idx = updatedLocalOrders.findIndex(o => o.id === id);
        if (idx === -1) {
          updatedLocalOrders.unshift(cloudOrder);
        } else {
          updatedLocalOrders[idx].status = cloudOrder.status;
        }
      });

      localDb.saveRemoteOrders(updatedLocalOrders);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, 'orders');
    }
  },

  /**
   * Let a remote customer place an order on the cosmic public site channel
   */
  async submitRemoteOrderFromCustomer(publicOrder: RemoteOrder) {
    try {
      const orderRef = doc(db, 'orders', publicOrder.id);
      await setDoc(orderRef, {
        id: publicOrder.id,
        customerName: publicOrder.customerName,
        customerPhone: publicOrder.customerPhone,
        total: publicOrder.total,
        status: 'pending',
        createdAt: publicOrder.createdAt,
        items: publicOrder.items,
      });
      return { success: true };
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `orders/${publicOrder.id}`);
      return { success: false, error };
    }
  }
};
