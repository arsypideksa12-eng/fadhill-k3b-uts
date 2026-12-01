import { Timestamp } from 'firebase/firestore';

export type ProductCategory = 'Ruang Tamu' | 'Ruang Makan' | 'Kamar Tidur & Kerja';

export type PaymentMethod =
  | 'Transfer Bank BCA'
  | 'Transfer Bank Mandiri'
  | 'QRIS Studio'
  | 'Virtual Account BNI';

export type OrderStatus =
  | 'Menunggu Pembayaran'
  | 'Menunggu Verifikasi'
  | 'Diproses'
  | 'Dikirim'
  | 'Selesai'
  | 'Dibatalkan'
  | 'Ditolak';

export type PaymentStatus =
  | 'Belum Bayar'
  | 'Menunggu Approval'
  | 'Disetujui'
  | 'Ditolak';

export type UserRole = 'customer' | 'admin';

export const PRODUCT_CATEGORIES: ProductCategory[] = [
  'Ruang Tamu',
  'Ruang Makan',
  'Kamar Tidur & Kerja',
];

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Transfer Bank BCA',
  'Transfer Bank Mandiri',
  'QRIS Studio',
  'Virtual Account BNI',
];

export const BLUEPRINT_LIMITS = {
  ID_REGEX: /^[a-zA-Z0-9_-]+$/,
  ID_MAX: 64,
  SKU_MAX: 32,
  PRODUCT_NAME_MAX: 120,
  PRICE_MAX: 500000000,
  STOCK_MAX: 10000,
  MATERIAL_MAX: 100,
  DIMENSIONS_MAX: 80,
  DESCRIPTION_MAX: 1000,
  IMAGE_KEY_MAX: 300,
  CUSTOMER_NAME_MAX: 100,
  EMAIL_MAX: 120,
  PHONE_MAX: 30,
  CITY_MAX: 80,
  ADDRESS_MAX: 300,
  SHIPPING_ADDRESS_MAX: 350,
  NOTES_MAX: 400,
  PROOF_IMAGE_MAX: 450000,
  MAX_ORDER_ITEMS: 20,
} as const;

export interface Product {
  id: string;
  sku: string;
  name: string;
  category: ProductCategory;
  price: number;
  stock: number;
  material: string;
  dimensions: string;
  description: string;
  imageKey: string;
  featured: boolean;
  active: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface Customer {
  id: string;
  name: string;
  demoEmail: string;
  phone: string;
  city: string;
  address: string;
  role: UserRole;
  demoPassword: string;
  isDemo: boolean;
  authUid: string;
  totalOrders: number;
  totalSpent: number;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface OrderItem {
  productId: string;
  productName: string;
  category: string;
  price: number;
  quantity: number;
  subtotal: number;
  imageKey: string;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  shippingAddress: string;
  shippingCity: string;
  paymentMethod: PaymentMethod;
  items: OrderItem[];
  subtotal: number;
  shippingFee: number;
  totalAmount: number;
  status: OrderStatus;
  paymentStatus: PaymentStatus;
  notes: string;
  isDemo: boolean;
  createdAt?: Timestamp | null;
  updatedAt?: Timestamp | null;
}

export interface PaymentProof {
  id: string;
  orderId: string;
  orderNumber: string;
  customerId: string;
  customerName: string;
  bankName: string;
  accountHolder: string;
  transferAmount: number;
  transferDate: string;
  referenceCode: string;
  proofImageData: string;
  status: 'Menunggu Approval' | 'Disetujui' | 'Ditolak';
  reviewedBy: string;
  reviewNote: string;
  isDemo: boolean;
  createdAt?: Timestamp | null;
  reviewedAt?: Timestamp | null;
}

export interface CartItem {
  product: Product;
  quantity: number;
}
