import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import {
  collection,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType, testConnection } from '../firebase';
import { ensureSeedData } from '../data/seedData';
import {
  BLUEPRINT_LIMITS,
  CartItem,
  Customer,
  Order,
  OrderStatus,
  PaymentMethod,
  PaymentProof,
  Product,
} from '../types';

interface StoreContextValue {
  products: Product[];
  customers: Customer[];
  orders: Order[];
  paymentProofs: PaymentProof[];
  loading: boolean;
  dbConnected: boolean;
  currentUser: Customer | null;
  cart: CartItem[];
  cartCount: number;
  cartSubtotal: number;
  toastMessage: string | null;
  showToast: (msg: string) => void;
  loginWithDemo: (email: string, password: string) => Promise<{ ok: boolean; error?: string }>;
  registerDemoCustomer: (payload: {
    name: string;
    demoEmail: string;
    phone: string;
    city: string;
    address: string;
    demoPassword: string;
  }) => Promise<{ ok: boolean; error?: string }>;
  logout: () => void;
  addToCart: (product: Product, qty?: number) => void;
  updateCartQuantity: (productId: string, qty: number) => void;
  removeFromCart: (productId: string) => void;
  clearCart: () => void;
  placeOrder: (payload: {
    shippingAddress: string;
    shippingCity: string;
    customerPhone: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }) => Promise<Order>;
  submitPaymentProof: (payload: {
    order: Order;
    bankName: string;
    accountHolder: string;
    transferAmount: number;
    transferDate: string;
    referenceCode: string;
    proofImageData: string;
  }) => Promise<void>;
  approvePaymentProof: (proof: PaymentProof, reviewNote: string) => Promise<void>;
  rejectPaymentProof: (proof: PaymentProof, reviewNote: string) => Promise<void>;
  updateOrderStatus: (order: Order, status: OrderStatus, notes?: string) => Promise<void>;
  saveProduct: (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    isNew: boolean
  ) => Promise<void>;
  adjustProductStock: (product: Product, delta: number) => Promise<void>;
  deleteProduct: (productId: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const SESSION_STORAGE_KEY = 'nusakarya_demo_user_id';
const CART_STORAGE_KEY = 'nusakarya_cart_items';

function makeSafeId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${prefix}_${Date.now()}_${rand}`.replace(/[^a-zA-Z0-9_-]/g, '');
}

function toMillis(ts?: Timestamp | null): number {
  return ts && typeof ts.toMillis === 'function' ? ts.toMillis() : 0;
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [products, setProducts] = useState<Product[]>([]);
  const [customers, setCustomers] = useState<Customer[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [paymentProofs, setPaymentProofs] = useState<PaymentProof[]>([]);
  const [loading, setLoading] = useState(true);
  const [dbConnected, setDbConnected] = useState(true);
  const [sessionUserId, setSessionUserId] = useState<string | null>(() => {
    try {
      return localStorage.getItem(SESSION_STORAGE_KEY);
    } catch {
      return null;
    }
  });
  const [savedCartRaw, setSavedCartRaw] = useState<{ productId: string; quantity: number }[]>(() => {
    try {
      const raw = localStorage.getItem(CART_STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch {
      return [];
    }
  });
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3500);
  };

  useEffect(() => {
    let active = true;
    let unsubProducts: (() => void) | undefined;
    let unsubCustomers: (() => void) | undefined;
    let unsubOrders: (() => void) | undefined;
    let unsubProofs: (() => void) | undefined;

    async function init() {
      const online = await testConnection();
      if (active) setDbConnected(online);

      await ensureSeedData();

      unsubProducts = onSnapshot(
        query(collection(db, 'products')),
        (snap) => {
          const list: Product[] = snap.docs
            .map((d) => d.data() as Product)
            .sort((a, b) => a.sku.localeCompare(b.sku));
          if (active) {
            setProducts(list);
            setLoading(false);
          }
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'products')
      );

      unsubCustomers = onSnapshot(
        query(collection(db, 'customers'), where('isDemo', '==', true)),
        (snap) => {
          const list: Customer[] = snap.docs
            .map((d) => d.data() as Customer)
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          if (active) setCustomers(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'customers')
      );

      unsubOrders = onSnapshot(
        query(collection(db, 'orders'), where('isDemo', '==', true)),
        (snap) => {
          const list: Order[] = snap.docs
            .map((d) => d.data() as Order)
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          if (active) setOrders(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'orders')
      );

      unsubProofs = onSnapshot(
        query(collection(db, 'paymentProofs'), where('isDemo', '==', true)),
        (snap) => {
          const list: PaymentProof[] = snap.docs
            .map((d) => d.data() as PaymentProof)
            .sort((a, b) => toMillis(b.createdAt) - toMillis(a.createdAt));
          if (active) setPaymentProofs(list);
        },
        (err) => handleFirestoreError(err, OperationType.LIST, 'paymentProofs')
      );
    }

    init().catch((err) => {
      console.error('Initialization failed:', err);
      if (active) setLoading(false);
    });

    return () => {
      active = false;
      unsubProducts?.();
      unsubCustomers?.();
      unsubOrders?.();
      unsubProofs?.();
    };
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(savedCartRaw));
    } catch {
      // Ignore storage quota errors
    }
  }, [savedCartRaw]);

  const currentUser = useMemo(() => {
    if (!sessionUserId) return null;
    return customers.find((c) => c.id === sessionUserId) || null;
  }, [customers, sessionUserId]);

  const cart: CartItem[] = useMemo(() => {
    if (products.length === 0) return [];
    const items: CartItem[] = [];
    for (const entry of savedCartRaw) {
      const prod = products.find((p) => p.id === entry.productId && p.active);
      if (prod && prod.stock > 0) {
        items.push({
          product: prod,
          quantity: Math.min(entry.quantity, prod.stock),
        });
      }
    }
    return items;
  }, [products, savedCartRaw]);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const cartSubtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0),
    [cart]
  );

  const loginWithDemo = async (
    email: string,
    password: string
  ): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = email.trim().toLowerCase();
    const matched = customers.find(
      (c) => c.demoEmail.toLowerCase() === cleanEmail && c.demoPassword === password
    );
    if (!matched) {
      return {
        ok: false,
        error: 'Email demo atau kata sandi tidak cocok. Gunakan salah satu akun demo yang tersedia.',
      };
    }
    setSessionUserId(matched.id);
    try {
      localStorage.setItem(SESSION_STORAGE_KEY, matched.id);
    } catch {
      // Ignore storage error
    }
    showToast(`Berhasil masuk sebagai ${matched.name}`);
    return { ok: true };
  };

  const registerDemoCustomer = async (payload: {
    name: string;
    demoEmail: string;
    phone: string;
    city: string;
    address: string;
    demoPassword: string;
  }): Promise<{ ok: boolean; error?: string }> => {
    const cleanEmail = payload.demoEmail.trim().toLowerCase();
    if (customers.some((c) => c.demoEmail.toLowerCase() === cleanEmail)) {
      return { ok: false, error: 'Email demo tersebut sudah terdaftar.' };
    }
    const id = makeSafeId('cust');
    const newCustomer = {
      id,
      name: payload.name.trim().slice(0, BLUEPRINT_LIMITS.CUSTOMER_NAME_MAX),
      demoEmail: cleanEmail.slice(0, BLUEPRINT_LIMITS.EMAIL_MAX),
      phone: payload.phone.trim().slice(0, BLUEPRINT_LIMITS.PHONE_MAX),
      city: payload.city.trim().slice(0, BLUEPRINT_LIMITS.CITY_MAX),
      address: payload.address.trim().slice(0, BLUEPRINT_LIMITS.ADDRESS_MAX),
      role: 'customer' as const,
      demoPassword: payload.demoPassword.slice(0, 64),
      isDemo: true,
      authUid: '',
      totalOrders: 0,
      totalSpent: 0,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      await setDoc(doc(db, 'customers', id), newCustomer);
      setSessionUserId(id);
      localStorage.setItem(SESSION_STORAGE_KEY, id);
      showToast(`Akun demo ${newCustomer.name} berhasil dibuat`);
      return { ok: true };
    } catch (err) {
      handleFirestoreError(err, OperationType.CREATE, `customers/${id}`);
    }
  };

  const logout = () => {
    setSessionUserId(null);
    try {
      localStorage.removeItem(SESSION_STORAGE_KEY);
    } catch {
      // Ignore
    }
    showToast('Anda telah keluar dari sesi demo.');
  };

  const addToCart = (product: Product, qty = 1) => {
    if (product.stock <= 0) {
      showToast('Stok produk sedang habis.');
      return;
    }
    setSavedCartRaw((prev) => {
      const existing = prev.find((i) => i.productId === product.id);
      if (existing) {
        const nextQty = Math.min(existing.quantity + qty, product.stock);
        return prev.map((i) => (i.productId === product.id ? { ...i, quantity: nextQty } : i));
      }
      return [...prev, { productId: product.id, quantity: Math.min(qty, product.stock) }];
    });
    showToast(`${product.name} ditambahkan ke keranjang`);
  };

  const updateCartQuantity = (productId: string, qty: number) => {
    if (qty <= 0) {
      removeFromCart(productId);
      return;
    }
    const prod = products.find((p) => p.id === productId);
    const maxQty = prod ? prod.stock : qty;
    setSavedCartRaw((prev) =>
      prev.map((i) => (i.productId === productId ? { ...i, quantity: Math.min(qty, maxQty) } : i))
    );
  };

  const removeFromCart = (productId: string) => {
    setSavedCartRaw((prev) => prev.filter((i) => i.productId !== productId));
  };

  const clearCart = () => {
    setSavedCartRaw([]);
  };

  const placeOrder = async (payload: {
    shippingAddress: string;
    shippingCity: string;
    customerPhone: string;
    paymentMethod: PaymentMethod;
    notes: string;
  }): Promise<Order> => {
    if (!currentUser) {
      throw new Error('Silakan masuk dengan akun demo terlebih dahulu sebelum checkout.');
    }
    if (cart.length === 0) {
      throw new Error('Keranjang belanja masih kosong.');
    }

    const orderId = makeSafeId('ord');
    const orderNumber = `NK-2026-${String(Math.floor(1000 + Math.random() * 8999))}`;
    const items = cart.slice(0, BLUEPRINT_LIMITS.MAX_ORDER_ITEMS).map((entry) => ({
      productId: entry.product.id,
      productName: entry.product.name.slice(0, BLUEPRINT_LIMITS.PRODUCT_NAME_MAX),
      category: entry.product.category,
      price: entry.product.price,
      quantity: entry.quantity,
      subtotal: entry.product.price * entry.quantity,
      imageKey: entry.product.imageKey,
    }));

    const subtotal = items.reduce((sum, i) => sum + i.subtotal, 0);
    const shippingFee = subtotal >= 10000000 ? 0 : 250000;
    const totalAmount = subtotal + shippingFee;

    const orderDoc = {
      id: orderId,
      orderNumber,
      customerId: currentUser.id,
      customerName: currentUser.name.slice(0, BLUEPRINT_LIMITS.CUSTOMER_NAME_MAX),
      customerEmail: currentUser.demoEmail.slice(0, BLUEPRINT_LIMITS.EMAIL_MAX),
      customerPhone: (payload.customerPhone || currentUser.phone).trim().slice(0, BLUEPRINT_LIMITS.PHONE_MAX),
      shippingAddress: payload.shippingAddress.trim().slice(0, BLUEPRINT_LIMITS.SHIPPING_ADDRESS_MAX),
      shippingCity: payload.shippingCity.trim().slice(0, BLUEPRINT_LIMITS.CITY_MAX),
      paymentMethod: payload.paymentMethod,
      items,
      subtotal,
      shippingFee,
      totalAmount,
      status: 'Menunggu Pembayaran' as const,
      paymentStatus: 'Belum Bayar' as const,
      notes: payload.notes.trim().slice(0, BLUEPRINT_LIMITS.NOTES_MAX),
      isDemo: true,
      createdAt: serverTimestamp(),
      updatedAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'orders', orderId), orderDoc);

      for (const entry of cart) {
        const nextStock = Math.max(0, entry.product.stock - entry.quantity);
        batch.update(doc(db, 'products', entry.product.id), {
          stock: nextStock,
          updatedAt: serverTimestamp(),
        });
      }

      batch.update(doc(db, 'customers', currentUser.id), {
        totalOrders: (currentUser.totalOrders || 0) + 1,
        totalSpent: currentUser.totalSpent || 0,
        updatedAt: serverTimestamp(),
      });

      await batch.commit();
      clearCart();
      showToast(`Pesanan ${orderNumber} berhasil dibuat`);
      return orderDoc as unknown as Order;
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `orders/${orderId}`);
    }
  };

  const submitPaymentProof = async (payload: {
    order: Order;
    bankName: string;
    accountHolder: string;
    transferAmount: number;
    transferDate: string;
    referenceCode: string;
    proofImageData: string;
  }): Promise<void> => {
    const proofId = makeSafeId('proof');
    const proofDoc = {
      id: proofId,
      orderId: payload.order.id,
      orderNumber: payload.order.orderNumber,
      customerId: payload.order.customerId,
      customerName: payload.order.customerName,
      bankName: payload.bankName.trim().slice(0, 60),
      accountHolder: payload.accountHolder.trim().slice(0, 100),
      transferAmount: Math.max(1, Number(payload.transferAmount)),
      transferDate: payload.transferDate.trim().slice(0, 40),
      referenceCode: payload.referenceCode.trim().slice(0, 80),
      proofImageData: payload.proofImageData.slice(0, BLUEPRINT_LIMITS.PROOF_IMAGE_MAX),
      status: 'Menunggu Approval' as const,
      reviewedBy: '',
      reviewNote: '',
      isDemo: true,
      createdAt: serverTimestamp(),
      reviewedAt: serverTimestamp(),
    };

    try {
      const batch = writeBatch(db);
      batch.set(doc(db, 'paymentProofs', proofId), proofDoc);
      batch.update(doc(db, 'orders', payload.order.id), {
        status: 'Menunggu Verifikasi',
        paymentStatus: 'Menunggu Approval',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast(`Bukti pembayaran untuk ${payload.order.orderNumber} berhasil dikirim`);
    } catch (err) {
      handleFirestoreError(err, OperationType.WRITE, `paymentProofs/${proofId}`);
    }
  };

  const approvePaymentProof = async (proof: PaymentProof, reviewNote: string): Promise<void> => {
    const targetOrder = orders.find((o) => o.id === proof.orderId);
    const targetCustomer = customers.find((c) => c.id === proof.customerId);
    const reviewer = currentUser?.name || 'Admin Demo';

    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'paymentProofs', proof.id), {
        status: 'Disetujui',
        reviewedBy: reviewer.slice(0, 100),
        reviewNote: (reviewNote || 'Bukti transfer valid dan terkonfirmasi.').trim().slice(0, 300),
        reviewedAt: serverTimestamp(),
      });

      if (targetOrder) {
        batch.update(doc(db, 'orders', targetOrder.id), {
          paymentStatus: 'Disetujui',
          status: targetOrder.status === 'Menunggu Verifikasi' || targetOrder.status === 'Menunggu Pembayaran' ? 'Diproses' : targetOrder.status,
          updatedAt: serverTimestamp(),
        });
      }

      if (targetCustomer && targetOrder && targetOrder.paymentStatus !== 'Disetujui') {
        batch.update(doc(db, 'customers', targetCustomer.id), {
          totalOrders: targetCustomer.totalOrders || 1,
          totalSpent: (targetCustomer.totalSpent || 0) + targetOrder.totalAmount,
          updatedAt: serverTimestamp(),
        });
      }

      await batch.commit();
      showToast(`Pembayaran ${proof.orderNumber} disetujui`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `paymentProofs/${proof.id}`);
    }
  };

  const rejectPaymentProof = async (proof: PaymentProof, reviewNote: string): Promise<void> => {
    const reviewer = currentUser?.name || 'Admin Demo';
    try {
      const batch = writeBatch(db);
      batch.update(doc(db, 'paymentProofs', proof.id), {
        status: 'Ditolak',
        reviewedBy: reviewer.slice(0, 100),
        reviewNote: (reviewNote || 'Nominal atau bukti transfer tidak sesuai. Mohon unggah ulang.').trim().slice(0, 300),
        reviewedAt: serverTimestamp(),
      });
      batch.update(doc(db, 'orders', proof.orderId), {
        paymentStatus: 'Ditolak',
        status: 'Menunggu Pembayaran',
        updatedAt: serverTimestamp(),
      });
      await batch.commit();
      showToast(`Bukti pembayaran ${proof.orderNumber} ditolak`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `paymentProofs/${proof.id}`);
    }
  };

  const updateOrderStatus = async (order: Order, status: OrderStatus, notes?: string): Promise<void> => {
    try {
      await updateDoc(doc(db, 'orders', order.id), {
        status,
        paymentStatus: order.paymentStatus,
        notes: (notes !== undefined ? notes : order.notes).slice(0, BLUEPRINT_LIMITS.NOTES_MAX),
        updatedAt: serverTimestamp(),
      });
      showToast(`Status pesanan ${order.orderNumber} diperbarui ke ${status}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `orders/${order.id}`);
    }
  };

  const saveProduct = async (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    isNew: boolean
  ): Promise<void> => {
    const id = isNew ? makeSafeId('prod') : (data.id || makeSafeId('prod'));
    const sanitized = {
      id,
      sku: data.sku.trim().slice(0, BLUEPRINT_LIMITS.SKU_MAX),
      name: data.name.trim().slice(0, BLUEPRINT_LIMITS.PRODUCT_NAME_MAX),
      category: data.category,
      price: Math.max(1000, Math.min(BLUEPRINT_LIMITS.PRICE_MAX, Number(data.price))),
      stock: Math.max(0, Math.min(BLUEPRINT_LIMITS.STOCK_MAX, Math.round(Number(data.stock)))),
      material: data.material.trim().slice(0, BLUEPRINT_LIMITS.MATERIAL_MAX),
      dimensions: data.dimensions.trim().slice(0, BLUEPRINT_LIMITS.DIMENSIONS_MAX),
      description: data.description.trim().slice(0, BLUEPRINT_LIMITS.DESCRIPTION_MAX),
      imageKey: data.imageKey.trim().slice(0, BLUEPRINT_LIMITS.IMAGE_KEY_MAX),
      featured: Boolean(data.featured),
      active: Boolean(data.active),
    };

    try {
      if (isNew) {
        await setDoc(doc(db, 'products', id), {
          ...sanitized,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast(`Produk "${sanitized.name}" berhasil ditambahkan`);
      } else {
        await updateDoc(doc(db, 'products', id), {
          sku: sanitized.sku,
          name: sanitized.name,
          category: sanitized.category,
          price: sanitized.price,
          stock: sanitized.stock,
          material: sanitized.material,
          dimensions: sanitized.dimensions,
          description: sanitized.description,
          imageKey: sanitized.imageKey,
          featured: sanitized.featured,
          active: sanitized.active,
          updatedAt: serverTimestamp(),
        });
        showToast(`Produk "${sanitized.name}" berhasil diperbarui`);
      }
    } catch (err) {
      handleFirestoreError(err, isNew ? OperationType.CREATE : OperationType.UPDATE, `products/${id}`);
    }
  };

  const adjustProductStock = async (product: Product, delta: number): Promise<void> => {
    const nextStock = Math.max(0, Math.min(BLUEPRINT_LIMITS.STOCK_MAX, product.stock + delta));
    try {
      await updateDoc(doc(db, 'products', product.id), {
        stock: nextStock,
        updatedAt: serverTimestamp(),
      });
      showToast(`Stok ${product.name} diperbarui menjadi ${nextStock}`);
    } catch (err) {
      handleFirestoreError(err, OperationType.UPDATE, `products/${product.id}`);
    }
  };

  const deleteProduct = async (productId: string): Promise<void> => {
    try {
      await deleteDoc(doc(db, 'products', productId));
      showToast('Produk dihapus dari katalog');
    } catch (err) {
      handleFirestoreError(err, OperationType.DELETE, `products/${productId}`);
    }
  };

  return (
    <StoreContext.Provider
      value={{
        products,
        customers,
        orders,
        paymentProofs,
        loading,
        dbConnected,
        currentUser,
        cart,
        cartCount,
        cartSubtotal,
        toastMessage,
        showToast,
        loginWithDemo,
        registerDemoCustomer,
        logout,
        addToCart,
        updateCartQuantity,
        removeFromCart,
        clearCart,
        placeOrder,
        submitPaymentProof,
        approvePaymentProof,
        rejectPaymentProof,
        updateOrderStatus,
        saveProduct,
        adjustProductStock,
        deleteProduct,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore harus digunakan di dalam StoreProvider');
  return ctx;
}
