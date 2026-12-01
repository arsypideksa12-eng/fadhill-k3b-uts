import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Download,
  Edit3,
  Lock,
  Minus,
  Plus,
  Search,
  ShieldCheck,
  Trash2,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { STUDIO_VISUAL_OPTIONS } from '../data/seedData';
import {
  Order,
  OrderStatus,
  PaymentProof,
  PRODUCT_CATEGORIES,
  Product,
  ProductCategory,
} from '../types';
import {
  exportSalesCsv,
  formatRupiah,
  formatTimestamp,
} from '../utils/receiptGenerator';
import { ProductVisual } from './ProductVisual';

type AdminTab = 'products' | 'orders' | 'approvals' | 'customers' | 'sales';

const ORDER_STATUSES: OrderStatus[] = [
  'Menunggu Pembayaran',
  'Menunggu Verifikasi',
  'Diproses',
  'Dikirim',
  'Selesai',
  'Dibatalkan',
  'Ditolak',
];

export const AdminPanelView: React.FC = () => {
  const {
    currentUser,
    products,
    customers,
    orders,
    paymentProofs,
    loginWithDemo,
    saveProduct,
    adjustProductStock,
    deleteProduct,
    updateOrderStatus,
    approvePaymentProof,
    rejectPaymentProof,
  } = useStore();

  const [activeTab, setActiveTab] = useState<AdminTab>('products');

  // Admin Login Gate Form State
  const [loginEmail, setLoginEmail] = useState('admin.demo@nusakarya.test');
  const [loginPassword, setLoginPassword] = useState('demo1234');
  const [loginError, setLoginError] = useState<string | null>(null);
  const [loginLoading, setLoginLoading] = useState(false);

  // Product Management State
  const [prodSearch, setProdSearch] = useState('');
  const [prodCatFilter, setProdCatFilter] = useState<'Semua' | ProductCategory>('Semua');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isAddingProduct, setIsAddingProduct] = useState(false);
  const [confirmDeleteProd, setConfirmDeleteProd] = useState<Product | null>(null);

  // Order Management State
  const [orderSearch, setOrderSearch] = useState('');
  const [orderStatusFilter, setOrderStatusFilter] = useState<'Semua' | OrderStatus>('Semua');
  const [selectedOrderDetail, setSelectedOrderDetail] = useState<Order | null>(null);

  // Payment Proof Approval State
  const [reviewNotes, setReviewNotes] = useState<Record<string, string>>({});
  const [zoomedProof, setZoomedProof] = useState<PaymentProof | null>(null);
  const [processingProofId, setProcessingProofId] = useState<string | null>(null);

  // Customer Management State
  const [customerSearch, setCustomerSearch] = useState('');
  const [selectedCustomerId, setSelectedCustomerId] = useState<string | null>(null);

  const pendingApprovalsCount = useMemo(
    () => paymentProofs.filter((p) => p.status === 'Menunggu Approval').length,
    [paymentProofs]
  );

  // Admin Login Submit
  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoginError(null);
    setLoginLoading(true);
    try {
      const res = await loginWithDemo(loginEmail, loginPassword);
      if (!res.ok) {
        setLoginError(res.error || 'Kredensial demo tidak sesuai.');
        return;
      }
      const matched = customers.find(
        (c) => c.demoEmail.toLowerCase() === loginEmail.trim().toLowerCase()
      );
      if (matched && matched.role !== 'admin') {
        setLoginError('Akun ini berstatus Pelanggan. Gunakan akun Admin Demo untuk mengelola panel.');
      }
    } finally {
      setLoginLoading(false);
    }
  };

  if (!currentUser || currentUser.role !== 'admin') {
    return (
      <section className="max-w-lg mx-auto px-4 sm:px-6 py-14 sm:py-20">
        <div className="bg-white border border-[#E5E0D8] rounded-xl p-8 space-y-6">
          <div>
            <p className="text-xs font-medium text-[#8B5A2B]">Otentikasi Pengelola Toko</p>
            <h1 className="font-display text-3xl font-semibold text-[#1F1D1A] mt-1">
              Login Admin Panel
            </h1>
            <p className="text-sm text-[#5C554C] mt-2 leading-relaxed">
              Masuk menggunakan akun demo admin di bawah untuk mengelola produk, stok, pesanan,
              pelanggan, approval bukti bayar, dan laporan sales.
            </p>
          </div>

          <div className="bg-[#F2EFE9] border border-[#E5E0D8] rounded-lg px-4 py-3 text-xs space-y-1">
            <p className="font-medium text-[#1F1D1A]">Kredensial Admin Demo (Latihan):</p>
            <p className="font-mono text-[#5C554C]">
              Email: admin.demo@nusakarya.test · Sandi: demo1234
            </p>
          </div>

          {loginError && (
            <div className="bg-[#FDF2F2] border border-[#E8C5C5] text-[#8E2A2A] text-xs px-4 py-3 rounded-lg">
              {loginError}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-[#5C554C] mb-1.5">
                Email Admin Demo
              </label>
              <input
                type="email"
                required
                value={loginEmail}
                onChange={(e) => setLoginEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-[#5C554C] mb-1.5">
                Kata Sandi
              </label>
              <input
                type="password"
                required
                value={loginPassword}
                onChange={(e) => setLoginPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 bg-[#FAF9F6] border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
              />
            </div>

            <div className="flex flex-col sm:flex-row gap-3 pt-1">
              <button
                type="submit"
                disabled={loginLoading}
                className="flex-1 py-2.5 px-4 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] disabled:opacity-50 inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Lock className="w-4 h-4" />
                <span>{loginLoading ? 'Memverifikasi...' : 'Masuk Admin Panel'}</span>
              </button>

              <button
                type="button"
                onClick={() => loginWithDemo('admin.demo@nusakarya.test', 'demo1234')}
                className="py-2.5 px-4 border border-[#DED8CE] bg-white text-[#1F1D1A] text-sm font-medium rounded-lg hover:bg-[#F2EFE9] inline-flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ShieldCheck className="w-4 h-4 text-[#8B5A2B]" />
                <span>1-Klik Admin Demo</span>
              </button>
            </div>
          </form>
        </div>
      </section>
    );
  }

  const filteredProducts = products.filter((p) => {
    const matchCat = prodCatFilter === 'Semua' || p.category === prodCatFilter;
    const q = prodSearch.trim().toLowerCase();
    const matchSearch =
      !q || p.name.toLowerCase().includes(q) || p.sku.toLowerCase().includes(q);
    return matchCat && matchSearch;
  });

  const filteredOrders = orders.filter((o) => {
    const matchStatus = orderStatusFilter === 'Semua' || o.status === orderStatusFilter;
    const q = orderSearch.trim().toLowerCase();
    const matchSearch =
      !q ||
      o.orderNumber.toLowerCase().includes(q) ||
      o.customerName.toLowerCase().includes(q) ||
      o.shippingCity.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const filteredCustomers = customers.filter((c) => {
    const q = customerSearch.trim().toLowerCase();
    return (
      !q ||
      c.name.toLowerCase().includes(q) ||
      c.demoEmail.toLowerCase().includes(q) ||
      c.city.toLowerCase().includes(q)
    );
  });

  // Sales Report Analytics
  const verifiedOrders = orders.filter(
    (o) => o.paymentStatus === 'Disetujui' && o.status !== 'Dibatalkan' && o.status !== 'Ditolak'
  );
  const totalVerifiedRevenue = verifiedOrders.reduce((s, o) => s + o.totalAmount, 0);
  const averageOrderValue =
    verifiedOrders.length > 0 ? Math.round(totalVerifiedRevenue / verifiedOrders.length) : 0;
  const pendingApprovalValue = orders
    .filter((o) => o.paymentStatus === 'Menunggu Approval')
    .reduce((s, o) => s + o.totalAmount, 0);

  const categorySales = PRODUCT_CATEGORIES.map((cat) => {
    let revenue = 0;
    let units = 0;
    for (const order of verifiedOrders) {
      for (const item of order.items) {
        if (item.category === cat) {
          revenue += item.subtotal;
          units += item.quantity;
        }
      }
    }
    return { category: cat, revenue, units };
  });
  const maxCategoryRevenue = Math.max(1, ...categorySales.map((c) => c.revenue));

  const productSalesMap = new Map<
    string,
    { productName: string; category: string; units: number; revenue: number; stock: number }
  >();
  for (const prod of products) {
    productSalesMap.set(prod.id, {
      productName: prod.name,
      category: prod.category,
      units: 0,
      revenue: 0,
      stock: prod.stock,
    });
  }
  for (const order of verifiedOrders) {
    for (const item of order.items) {
      const existing = productSalesMap.get(item.productId);
      if (existing) {
        existing.units += item.quantity;
        existing.revenue += item.subtotal;
      } else {
        productSalesMap.set(item.productId, {
          productName: item.productName,
          category: item.category,
          units: item.quantity,
          revenue: item.subtotal,
          stock: 0,
        });
      }
    }
  }
  const topSellingProducts = Array.from(productSalesMap.values()).sort(
    (a, b) => b.revenue - a.revenue
  );

  return (
    <section className="max-w-7xl mx-auto px-4 sm:px-8 py-8 sm:py-12 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E0D8] pb-6">
        <div>
          <p className="text-xs font-medium text-[#8B5A2B]">
            Panel Pengelola · {currentUser.name}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
            Manajemen Toko & Operasional
          </h1>
        </div>

        <div className="flex items-center gap-3 text-xs text-[#5C554C] tabular-nums">
          <span>{products.length} Produk</span>
          <span aria-hidden="true">·</span>
          <span>{orders.length} Pesanan</span>
          <span aria-hidden="true">·</span>
          <span className={pendingApprovalsCount > 0 ? 'font-semibold text-[#8B5A2B]' : ''}>
            {pendingApprovalsCount} Menunggu Approval
          </span>
        </div>
      </div>

      {/* Segmented Admin Tabs */}
      <div className="flex items-center gap-1.5 p-1 bg-[#EDE9E0] rounded-lg overflow-x-auto">
        {(
          [
            { id: 'products', label: 'Produk & Stok' },
            { id: 'orders', label: 'Order & Riwayat' },
            {
              id: 'approvals',
              label: `Approval Pembayaran (${pendingApprovalsCount})`,
            },
            { id: 'customers', label: 'Data Pelanggan' },
            { id: 'sales', label: 'Laporan Sales' },
          ] as { id: AdminTab; label: string }[]
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              activeTab === tab.id
                ? 'bg-white text-[#1F1D1A] shadow-sm'
                : 'text-[#5C554C] hover:text-[#1F1D1A]'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB 1: PRODUK & STOK */}
      {activeTab === 'products' && (
        <div className="space-y-5">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="w-4 h-4 text-[#8A8175] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="search"
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  placeholder="Cari SKU atau nama produk..."
                  className="pl-9 pr-3.5 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm w-64"
                />
              </div>

              <select
                value={prodCatFilter}
                onChange={(e) => setProdCatFilter(e.target.value as 'Semua' | ProductCategory)}
                className="px-3.5 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
              >
                <option value="Semua">Semua Kategori</option>
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={() => {
                setEditingProduct(null);
                setIsAddingProduct(true);
              }}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] cursor-pointer whitespace-nowrap"
            >
              <Plus className="w-4 h-4" />
              <span>Tambah Produk Baru</span>
            </button>
          </div>

          <div className="bg-white border border-[#E5E0D8] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E5E0D8] bg-[#F7F5F0] text-xs font-medium text-[#5C554C]">
                  <th className="py-3.5 px-4">SKU</th>
                  <th className="py-3.5 px-4">Produk</th>
                  <th className="py-3.5 px-4">Kategori</th>
                  <th className="py-3.5 px-4 text-right">Harga</th>
                  <th className="py-3.5 px-4 text-center">Stok Real-Time</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-sm">
                {filteredProducts.map((p) => (
                  <tr key={p.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3.5 px-4 font-mono text-xs text-[#736B60]">{p.sku}</td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-12 h-10 rounded border border-[#E5E0D8] overflow-hidden shrink-0 bg-[#EDE9E0]">
                          <ProductVisual imageKey={p.imageKey} alt={p.name} />
                        </div>
                        <div className="min-w-0">
                          <p className="font-medium text-[#1F1D1A] truncate max-w-[240px]">
                            {p.name}
                          </p>
                          <p className="text-xs text-[#736B60] truncate max-w-[240px]">
                            {p.material}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5C554C]">{p.category}</td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium">
                      {formatRupiah(p.price)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center justify-center gap-2">
                        <button
                          type="button"
                          onClick={() => adjustProductStock(p, -1)}
                          disabled={p.stock <= 0}
                          aria-label={`Kurangi stok ${p.name}`}
                          className="p-1 border border-[#DED8CE] rounded hover:bg-[#F2EFE9] disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" />
                        </button>
                        <span
                          className={`w-8 text-center font-mono tabular-nums font-semibold ${
                            p.stock <= 2 ? 'text-[#8E2A2A]' : 'text-[#1F1D1A]'
                          }`}
                        >
                          {p.stock}
                        </span>
                        <button
                          type="button"
                          onClick={() => adjustProductStock(p, 1)}
                          aria-label={`Tambah stok ${p.name}`}
                          className="p-1 border border-[#DED8CE] rounded hover:bg-[#F2EFE9] cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-xs font-medium">
                      {p.active ? (
                        <span className="text-[#1E5B3A]">Aktif</span>
                      ) : (
                        <span className="text-[#8A8175]">Nonaktif</span>
                      )}
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <div className="inline-flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => {
                            setIsAddingProduct(false);
                            setEditingProduct(p);
                          }}
                          className="p-1.5 text-[#5C554C] hover:text-[#1F1D1A] rounded hover:bg-[#F2EFE9] cursor-pointer"
                          title="Edit Produk"
                        >
                          <Edit3 className="w-4 h-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmDeleteProd(p)}
                          className="p-1.5 text-[#8A8175] hover:text-[#8E2A2A] rounded hover:bg-[#FDF2F2] cursor-pointer"
                          title="Hapus Produk"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 2: ORDER & RIWAYAT */}
      {activeTab === 'orders' && (
        <div className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8A8175] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Cari no. order, pelanggan, kota..."
                className="pl-9 pr-3.5 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm w-full sm:w-72"
              />
            </div>

            <select
              value={orderStatusFilter}
              onChange={(e) => setOrderStatusFilter(e.target.value as 'Semua' | OrderStatus)}
              className="px-3.5 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
            >
              <option value="Semua">Semua Status Order</option>
              {ORDER_STATUSES.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
          </div>

          <div className="bg-white border border-[#E5E0D8] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[840px]">
              <thead>
                <tr className="border-b border-[#E5E0D8] bg-[#F7F5F0] text-xs font-medium text-[#5C554C]">
                  <th className="py-3.5 px-4">Nomor Order</th>
                  <th className="py-3.5 px-4">Tanggal</th>
                  <th className="py-3.5 px-4">Pelanggan</th>
                  <th className="py-3.5 px-4">Pembayaran</th>
                  <th className="py-3.5 px-4 text-right">Total</th>
                  <th className="py-3.5 px-4">Status Order</th>
                  <th className="py-3.5 px-4 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-sm">
                {filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-[#FAF9F6]">
                    <td className="py-3.5 px-4 font-mono text-xs font-semibold text-[#1F1D1A]">
                      {order.orderNumber}
                    </td>
                    <td className="py-3.5 px-4 text-xs text-[#5C554C]">
                      {formatTimestamp(order.createdAt)}
                    </td>
                    <td className="py-3.5 px-4">
                      <p className="font-medium text-[#1F1D1A]">{order.customerName}</p>
                      <p className="text-xs text-[#736B60]">{order.shippingCity}</p>
                    </td>
                    <td className="py-3.5 px-4 text-xs">
                      <div className="flex items-center gap-1.5">
                        {order.paymentStatus === 'Disetujui' && (
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#1E5B3A]" />
                        )}
                        {order.paymentStatus === 'Ditolak' && (
                          <XCircle className="w-3.5 h-3.5 text-[#8E2A2A]" />
                        )}
                        {(order.paymentStatus === 'Menunggu Approval' ||
                          order.paymentStatus === 'Belum Bayar') && (
                          <Clock className="w-3.5 h-3.5 text-[#8B5A2B]" />
                        )}
                        <span>{order.paymentStatus}</span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium">
                      {formatRupiah(order.totalAmount)}
                    </td>
                    <td className="py-3.5 px-4">
                      <select
                        value={order.status}
                        disabled={order.status === 'Selesai'}
                        onChange={(e) => updateOrderStatus(order, e.target.value as OrderStatus)}
                        className="px-2.5 py-1.5 bg-[#FAF9F6] border border-[#DED8CE] rounded-md text-xs font-medium disabled:opacity-60"
                      >
                        {ORDER_STATUSES.map((st) => (
                          <option key={st} value={st}>
                            {st}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3.5 px-4 text-right">
                      <button
                        type="button"
                        onClick={() => setSelectedOrderDetail(order)}
                        className="text-xs font-medium text-[#8B5A2B] hover:underline cursor-pointer"
                      >
                        Lihat Item ({order.items.length})
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 3: APPROVAL BUKTI PEMBAYARAN */}
      {activeTab === 'approvals' && (
        <div className="space-y-5">
          {paymentProofs.length === 0 ? (
            <div className="bg-white border border-[#E5E0D8] rounded-xl p-12 text-center text-sm text-[#736B60]">
              Belum ada bukti pembayaran yang diunggah oleh pelanggan.
            </div>
          ) : (
            <div className="space-y-5">
              {paymentProofs.map((proof) => {
                const order = orders.find((o) => o.id === proof.orderId);
                const isPending = proof.status === 'Menunggu Approval';
                const noteVal = reviewNotes[proof.id] ?? proof.reviewNote ?? '';

                return (
                  <article
                    key={proof.id}
                    className="bg-white border border-[#E5E0D8] rounded-xl overflow-hidden"
                  >
                    <div className="px-6 py-4 bg-[#F7F5F0] border-b border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C554C]">
                        <span className="font-mono font-semibold text-sm text-[#1F1D1A]">
                          {proof.orderNumber}
                        </span>
                        <span aria-hidden="true">·</span>
                        <span>{proof.customerName}</span>
                        <span aria-hidden="true">·</span>
                        <span>Dikirim {formatTimestamp(proof.createdAt)}</span>
                      </div>

                      <div className="inline-flex items-center gap-1.5 text-xs font-medium">
                        {proof.status === 'Disetujui' && (
                          <>
                            <CheckCircle2 className="w-4 h-4 text-[#1E5B3A]" />
                            <span className="text-[#1E5B3A]">Disetujui</span>
                          </>
                        )}
                        {proof.status === 'Ditolak' && (
                          <>
                            <XCircle className="w-4 h-4 text-[#8E2A2A]" />
                            <span className="text-[#8E2A2A]">Ditolak</span>
                          </>
                        )}
                        {proof.status === 'Menunggu Approval' && (
                          <>
                            <Clock className="w-4 h-4 text-[#8B5A2B]" />
                            <span className="text-[#8B5A2B]">Menunggu Approval Admin</span>
                          </>
                        )}
                      </div>
                    </div>

                    <div className="p-6 grid grid-cols-1 md:grid-cols-12 gap-6 items-start">
                      {/* Proof Image Thumbnail */}
                      <div className="md:col-span-4">
                        <button
                          type="button"
                          onClick={() => setZoomedProof(proof)}
                          className="w-full aspect-[4/3] bg-[#EDE9E0] border border-[#E5E0D8] rounded-lg overflow-hidden cursor-zoom-in block"
                        >
                          <img
                            src={proof.proofImageData}
                            alt={`Bukti transfer ${proof.orderNumber}`}
                            className="w-full h-full object-contain"
                          />
                        </button>
                        <p className="text-xs text-[#736B60] mt-2 text-center">
                          Klik gambar untuk memperbesar struk
                        </p>
                      </div>

                      {/* Verification Details & Actions */}
                      <div className="md:col-span-8 space-y-4">
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                          <div>
                            <p className="text-[#736B60]">Bank Pengirim</p>
                            <p className="font-medium text-[#1F1D1A] mt-0.5">{proof.bankName}</p>
                          </div>
                          <div>
                            <p className="text-[#736B60]">Atas Nama</p>
                            <p className="font-medium text-[#1F1D1A] mt-0.5">
                              {proof.accountHolder}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#736B60]">Kode Referensi</p>
                            <p className="font-mono font-medium text-[#1F1D1A] mt-0.5">
                              {proof.referenceCode}
                            </p>
                          </div>
                          <div>
                            <p className="text-[#736B60]">Tanggal Transfer</p>
                            <p className="font-medium text-[#1F1D1A] mt-0.5">
                              {proof.transferDate}
                            </p>
                          </div>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-3 border-t border-[#E5E0D8]">
                          <div>
                            <p className="text-xs text-[#736B60]">Nominal Ditransfer</p>
                            <p className="text-lg font-mono tabular-nums font-semibold text-[#1F1D1A]">
                              {formatRupiah(proof.transferAmount)}
                            </p>
                          </div>
                          <div>
                            <p className="text-xs text-[#736B60]">Tagihan Sistem Order</p>
                            <p className="text-lg font-mono tabular-nums font-semibold text-[#1F1D1A]">
                              {order ? formatRupiah(order.totalAmount) : '-'}
                            </p>
                          </div>
                        </div>

                        {isPending ? (
                          <div className="pt-3 border-t border-[#E5E0D8] space-y-3">
                            <div>
                              <label className="block text-xs font-medium text-[#5C554C] mb-1">
                                Catatan Verifikasi Admin
                              </label>
                              <input
                                type="text"
                                value={noteVal}
                                onChange={(e) =>
                                  setReviewNotes((prev) => ({
                                    ...prev,
                                    [proof.id]: e.target.value,
                                  }))
                                }
                                placeholder="Contoh: Mutasi terkonfirmasi sesuai nominal"
                                className="w-full px-3.5 py-2 bg-[#FAF9F6] border border-[#DED8CE] rounded-lg text-sm"
                              />
                            </div>

                            <div className="flex flex-wrap gap-3">
                              <button
                                type="button"
                                disabled={processingProofId === proof.id}
                                onClick={async () => {
                                  setProcessingProofId(proof.id);
                                  try {
                                    await approvePaymentProof(proof, noteVal);
                                  } finally {
                                    setProcessingProofId(null);
                                  }
                                }}
                                className="px-4 py-2.5 bg-[#1E5B3A] text-white text-xs font-medium rounded-lg hover:bg-[#16462C] disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                              >
                                <CheckCircle2 className="w-4 h-4" />
                                <span>Setujui Pembayaran</span>
                              </button>

                              <button
                                type="button"
                                disabled={processingProofId === proof.id}
                                onClick={async () => {
                                  setProcessingProofId(proof.id);
                                  try {
                                    await rejectPaymentProof(proof, noteVal);
                                  } finally {
                                    setProcessingProofId(null);
                                  }
                                }}
                                className="px-4 py-2.5 border border-[#E8C5C5] bg-[#FDF2F2] text-[#8E2A2A] text-xs font-medium rounded-lg hover:bg-[#F9E3E3] disabled:opacity-50 inline-flex items-center gap-2 cursor-pointer"
                              >
                                <XCircle className="w-4 h-4" />
                                <span>Tolak Bukti</span>
                              </button>
                            </div>
                          </div>
                        ) : (
                          <div className="pt-3 border-t border-[#E5E0D8] text-xs text-[#5C554C]">
                            <p>
                              Direview oleh{' '}
                              <span className="font-medium text-[#1F1D1A]">
                                {proof.reviewedBy || 'Admin'}
                              </span>{' '}
                              pada {formatTimestamp(proof.reviewedAt)}
                            </p>
                            {proof.reviewNote && (
                              <p className="mt-1">Catatan: {proof.reviewNote}</p>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* TAB 4: DATA PELANGGAN */}
      {activeTab === 'customers' && (
        <div className="space-y-5">
          <div className="flex items-center justify-between gap-4">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8A8175] absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="search"
                value={customerSearch}
                onChange={(e) => setCustomerSearch(e.target.value)}
                placeholder="Cari nama, email demo, kota..."
                className="pl-9 pr-3.5 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm w-72"
              />
            </div>
            <p className="text-xs text-[#736B60] tabular-nums">
              {filteredCustomers.length} akun demo terdaftar
            </p>
          </div>

          <div className="bg-white border border-[#E5E0D8] rounded-xl overflow-x-auto">
            <table className="w-full text-left border-collapse min-w-[780px]">
              <thead>
                <tr className="border-b border-[#E5E0D8] bg-[#F7F5F0] text-xs font-medium text-[#5C554C]">
                  <th className="py-3.5 px-4">Pelanggan</th>
                  <th className="py-3.5 px-4">Kontak Demo</th>
                  <th className="py-3.5 px-4">Kota & Alamat</th>
                  <th className="py-3.5 px-4">Peran</th>
                  <th className="py-3.5 px-4 text-center">Total Order</th>
                  <th className="py-3.5 px-4 text-right">Belanja Terverifikasi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-sm">
                {filteredCustomers.map((cust) => {
                  const custOrders = orders.filter((o) => o.customerId === cust.id);
                  const isExpanded = selectedCustomerId === cust.id;
                  return (
                    <React.Fragment key={cust.id}>
                      <tr
                        onClick={() =>
                          setSelectedCustomerId(isExpanded ? null : cust.id)
                        }
                        className="hover:bg-[#FAF9F6] cursor-pointer"
                      >
                        <td className="py-3.5 px-4 font-medium text-[#1F1D1A]">
                          {cust.name}
                        </td>
                        <td className="py-3.5 px-4 text-xs">
                          <p className="font-mono text-[#1F1D1A]">{cust.demoEmail}</p>
                          <p className="text-[#736B60]">{cust.phone}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs text-[#5C554C] max-w-[260px]">
                          <p className="font-medium text-[#1F1D1A]">{cust.city}</p>
                          <p className="truncate">{cust.address}</p>
                        </td>
                        <td className="py-3.5 px-4 text-xs font-medium text-[#8B5A2B]">
                          {cust.role === 'admin' ? 'Admin' : 'Pelanggan'}
                        </td>
                        <td className="py-3.5 px-4 text-center font-mono tabular-nums">
                          {custOrders.length}
                        </td>
                        <td className="py-3.5 px-4 text-right font-mono tabular-nums font-medium">
                          {formatRupiah(cust.totalSpent || 0)}
                        </td>
                      </tr>
                      {isExpanded && (
                        <tr className="bg-[#FAF9F6]">
                          <td colSpan={6} className="px-6 py-4 text-xs text-[#5C554C]">
                            <p className="font-semibold text-[#1F1D1A] mb-2">
                              Riwayat Transaksi {cust.name}:
                            </p>
                            {custOrders.length === 0 ? (
                              <p>Belum ada pesanan tercatat.</p>
                            ) : (
                              <div className="space-y-1.5">
                                {custOrders.map((co) => (
                                  <div
                                    key={co.id}
                                    className="flex flex-wrap justify-between gap-2 py-1 border-b border-[#E5E0D8] last:border-0"
                                  >
                                    <span className="font-mono text-[#1F1D1A]">
                                      {co.orderNumber} · {co.status} ({co.paymentStatus})
                                    </span>
                                    <span className="font-mono tabular-nums font-medium text-[#1F1D1A]">
                                      {formatRupiah(co.totalAmount)}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            )}
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* TAB 5: LAPORAN SALES */}
      {activeTab === 'sales' && (
        <div className="space-y-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
                Ringkasan Kinerja Penjualan
              </h2>
              <p className="text-xs text-[#736B60] mt-0.5">
                Dihitung secara otomatis dari transaksi dengan pembayaran yang telah disetujui.
              </p>
            </div>

            <button
              type="button"
              onClick={() => exportSalesCsv(orders)}
              className="inline-flex items-center gap-2 px-4 py-2.5 border border-[#DED8CE] bg-white text-[#1F1D1A] text-xs font-medium rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
            >
              <Download className="w-4 h-4" />
              <span>Download CSV Laporan</span>
            </button>
          </div>

          {/* 4 KPI Cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            <div className="bg-white border border-[#E5E0D8] rounded-xl p-5">
              <p className="text-xs text-[#736B60]">Omzet Terverifikasi</p>
              <p className="text-2xl font-mono tabular-nums font-semibold text-[#1F1D1A] mt-2">
                {formatRupiah(totalVerifiedRevenue)}
              </p>
            </div>
            <div className="bg-white border border-[#E5E0D8] rounded-xl p-5">
              <p className="text-xs text-[#736B60]">Order Terverifikasi</p>
              <p className="text-2xl font-mono tabular-nums font-semibold text-[#1F1D1A] mt-2">
                {verifiedOrders.length} / {orders.length}
              </p>
            </div>
            <div className="bg-white border border-[#E5E0D8] rounded-xl p-5">
              <p className="text-xs text-[#736B60]">Rata-rata Nilai Order</p>
              <p className="text-2xl font-mono tabular-nums font-semibold text-[#1F1D1A] mt-2">
                {formatRupiah(averageOrderValue)}
              </p>
            </div>
            <div className="bg-white border border-[#E5E0D8] rounded-xl p-5">
              <p className="text-xs text-[#736B60]">Menunggu Approval</p>
              <p className="text-2xl font-mono tabular-nums font-semibold text-[#8B5A2B] mt-2">
                {formatRupiah(pendingApprovalValue)}
              </p>
            </div>
          </div>

          {/* Category Revenue SVG Chart */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-6 space-y-5">
            <h3 className="font-display text-xl font-semibold text-[#1F1D1A]">
              Kontribusi Penjualan per Kategori
            </h3>
            <div className="space-y-4">
              {categorySales.map((row) => {
                const widthPct = Math.round((row.revenue / maxCategoryRevenue) * 100);
                return (
                  <div key={row.category} className="space-y-1.5">
                    <div className="flex justify-between text-xs sm:text-sm">
                      <span className="font-medium text-[#1F1D1A]">
                        {row.category}{' '}
                        <span className="text-[#736B60] font-normal tabular-nums">
                          ({row.units} unit terjual)
                        </span>
                      </span>
                      <span className="font-mono tabular-nums font-medium text-[#1F1D1A]">
                        {formatRupiah(row.revenue)}
                      </span>
                    </div>
                    <div className="w-full h-3 bg-[#F2EFE9] rounded-sm overflow-hidden">
                      <div
                        className="h-full bg-[#1F1D1A] transition-all duration-300"
                        style={{ width: `${Math.max(row.revenue > 0 ? 4 : 0, widthPct)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Products Table */}
          <div className="bg-white border border-[#E5E0D8] rounded-xl overflow-x-auto">
            <div className="px-6 py-4 border-b border-[#E5E0D8]">
              <h3 className="font-display text-xl font-semibold text-[#1F1D1A]">
                Performa Penjualan Produk
              </h3>
            </div>
            <table className="w-full text-left border-collapse min-w-[640px]">
              <thead>
                <tr className="border-b border-[#E5E0D8] bg-[#F7F5F0] text-xs font-medium text-[#5C554C]">
                  <th className="py-3 px-4">Nama Produk</th>
                  <th className="py-3 px-4">Kategori</th>
                  <th className="py-3 px-4 text-center">Unit Terjual</th>
                  <th className="py-3 px-4 text-center">Sisa Stok</th>
                  <th className="py-3 px-4 text-right">Pendapatan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EFECE6] text-sm">
                {topSellingProducts.map((row, idx) => (
                  <tr key={idx}>
                    <td className="py-3 px-4 font-medium text-[#1F1D1A]">
                      {row.productName}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5C554C]">{row.category}</td>
                    <td className="py-3 px-4 text-center font-mono tabular-nums">
                      {row.units}
                    </td>
                    <td className="py-3 px-4 text-center font-mono tabular-nums">
                      {row.stock}
                    </td>
                    <td className="py-3 px-4 text-right font-mono tabular-nums font-medium">
                      {formatRupiah(row.revenue)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Modal Add / Edit Product */}
      {(isAddingProduct || editingProduct) && (
        <ProductFormModal
          initialProduct={editingProduct}
          onClose={() => {
            setIsAddingProduct(false);
            setEditingProduct(null);
          }}
          onSave={async (data, isNew) => {
            await saveProduct(data, isNew);
            setIsAddingProduct(false);
            setEditingProduct(null);
          }}
        />
      )}

      {/* Confirm Delete Modal */}
      {confirmDeleteProd && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5E0D8] rounded-xl max-w-sm w-full p-6 space-y-4">
            <h3 className="font-display text-2xl font-semibold text-[#1F1D1A]">
              Hapus Produk?
            </h3>
            <p className="text-sm text-[#5C554C]">
              Produk <strong>{confirmDeleteProd.name}</strong> akan dihapus permanen dari
              database toko di semua perangkat.
            </p>
            <div className="flex justify-end gap-3 pt-2">
              <button
                type="button"
                onClick={() => setConfirmDeleteProd(null)}
                className="px-4 py-2 border border-[#DED8CE] rounded-lg text-xs font-medium cursor-pointer"
              >
                Batal
              </button>
              <button
                type="button"
                onClick={async () => {
                  await deleteProduct(confirmDeleteProd.id);
                  setConfirmDeleteProd(null);
                }}
                className="px-4 py-2 bg-[#8E2A2A] text-white rounded-lg text-xs font-medium cursor-pointer"
              >
                Hapus Permanen
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Order Detail Modal */}
      {selectedOrderDetail && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/50 flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-white border border-[#E5E0D8] rounded-xl max-w-lg w-full max-h-[88vh] overflow-y-auto p-6 space-y-4">
            <div className="flex items-center justify-between border-b border-[#E5E0D8] pb-3">
              <div>
                <p className="text-xs font-mono text-[#8B5A2B]">
                  {selectedOrderDetail.orderNumber}
                </p>
                <h3 className="font-display text-2xl font-semibold">Rincian Pesanan</h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrderDetail(null)}
                className="p-1.5 rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="text-xs text-[#5C554C] space-y-1">
              <p>
                <strong>Pelanggan:</strong> {selectedOrderDetail.customerName} (
                {selectedOrderDetail.customerPhone})
              </p>
              <p>
                <strong>Alamat:</strong> {selectedOrderDetail.shippingAddress},{' '}
                {selectedOrderDetail.shippingCity}
              </p>
              {selectedOrderDetail.notes && (
                <p>
                  <strong>Catatan:</strong> {selectedOrderDetail.notes}
                </p>
              )}
            </div>
            <div className="divide-y divide-[#E5E0D8] border-y border-[#E5E0D8]">
              {selectedOrderDetail.items.map((item, idx) => (
                <div key={idx} className="py-3 flex justify-between text-sm">
                  <div>
                    <p className="font-medium text-[#1F1D1A]">{item.productName}</p>
                    <p className="text-xs text-[#736B60] tabular-nums">
                      {item.quantity} × {formatRupiah(item.price)}
                    </p>
                  </div>
                  <p className="font-mono tabular-nums font-medium">
                    {formatRupiah(item.subtotal)}
                  </p>
                </div>
              ))}
            </div>
            <div className="flex justify-between font-semibold text-base">
              <span>Total Tagihan</span>
              <span className="font-mono tabular-nums">
                {formatRupiah(selectedOrderDetail.totalAmount)}
              </span>
            </div>
          </div>
        </div>
      )}

      {/* Zoomed Payment Proof Modal */}
      {zoomedProof && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/75 flex items-center justify-center p-4"
          onClick={() => setZoomedProof(null)}
        >
          <div
            className="bg-white rounded-xl max-w-2xl w-full p-4 space-y-3"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <p className="text-sm font-medium">
                Bukti Transfer {zoomedProof.orderNumber} · {zoomedProof.referenceCode}
              </p>
              <button
                type="button"
                onClick={() => setZoomedProof(null)}
                className="p-1.5 rounded hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <img
              src={zoomedProof.proofImageData}
              alt="Bukti Transfer"
              className="w-full max-h-[75vh] object-contain rounded border border-[#E5E0D8]"
            />
          </div>
        </div>
      )}
    </section>
  );
};

interface ProductFormModalProps {
  initialProduct: Product | null;
  onClose: () => void;
  onSave: (
    data: Omit<Product, 'id' | 'createdAt' | 'updatedAt'> & { id?: string },
    isNew: boolean
  ) => Promise<void>;
}

const ProductFormModal: React.FC<ProductFormModalProps> = ({
  initialProduct,
  onClose,
  onSave,
}) => {
  const isNew = !initialProduct;
  const [sku, setSku] = useState(
    initialProduct?.sku || `NK-NEW-${Math.floor(10 + Math.random() * 89)}`
  );
  const [name, setName] = useState(initialProduct?.name || '');
  const [category, setCategory] = useState<ProductCategory>(
    initialProduct?.category || 'Ruang Tamu'
  );
  const [price, setPrice] = useState(initialProduct?.price || 3500000);
  const [stock, setStock] = useState(initialProduct?.stock ?? 5);
  const [material, setMaterial] = useState(
    initialProduct?.material || 'Kayu Jati Solid'
  );
  const [dimensions, setDimensions] = useState(
    initialProduct?.dimensions || '120 × 60 × 75 cm'
  );
  const [description, setDescription] = useState(
    initialProduct?.description ||
      'Karya furniture minimalis berbahan kayu solid dengan finishing matte natural.'
  );
  const [imageKey, setImageKey] = useState(
    initialProduct?.imageKey || STUDIO_VISUAL_OPTIONS[0].key
  );
  const [featured, setFeatured] = useState(initialProduct?.featured ?? false);
  const [active, setActive] = useState(initialProduct?.active ?? true);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await onSave(
        {
          id: initialProduct?.id,
          sku,
          name,
          category,
          price,
          stock,
          material,
          dimensions,
          description,
          imageKey,
          featured,
          active,
        },
        isNew
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1D1A]/50 flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
    >
      <div className="bg-[#FAF9F6] border border-[#E5E0D8] rounded-xl max-w-xl w-full max-h-[92vh] overflow-y-auto shadow-2xl">
        <div className="px-6 py-5 bg-white border-b border-[#E5E0D8] flex items-center justify-between">
          <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
            {isNew ? 'Tambah Produk Furniture' : 'Edit Produk & Stok'}
          </h2>
          <button
            type="button"
            onClick={onClose}
            className="p-2 text-[#5C554C] hover:text-[#1F1D1A] rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#5C554C] mb-1">SKU</label>
              <input
                type="text"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm font-mono"
              />
            </div>
            <div className="sm:col-span-2">
              <label className="block text-xs font-medium text-[#5C554C] mb-1">
                Nama Produk
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#5C554C] mb-1">
                Kategori
              </label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value as ProductCategory)}
                className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
              >
                {PRODUCT_CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C554C] mb-1">
                Harga (IDR)
              </label>
              <input
                type="number"
                required
                min={1000}
                value={price}
                onChange={(e) => setPrice(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm font-mono tabular-nums"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C554C] mb-1">Stok</label>
              <input
                type="number"
                required
                min={0}
                value={stock}
                onChange={(e) => setStock(Number(e.target.value))}
                className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm font-mono tabular-nums"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-medium text-[#5C554C] mb-1">Material</label>
              <input
                type="text"
                required
                value={material}
                onChange={(e) => setMaterial(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#5C554C] mb-1">Dimensi</label>
              <input
                type="text"
                required
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm font-mono"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C554C] mb-1">
              Visual Studio
            </label>
            <select
              value={imageKey}
              onChange={(e) => setImageKey(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
            >
              {STUDIO_VISUAL_OPTIONS.map((opt) => (
                <option key={opt.key} value={opt.key}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-medium text-[#5C554C] mb-1">
              Deskripsi Produk
            </label>
            <textarea
              rows={3}
              required
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
            />
          </div>

          <div className="flex items-center gap-6 text-xs font-medium text-[#1F1D1A]">
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="rounded border-[#DED8CE]"
              />
              <span>Tampilkan di Katalog</span>
            </label>
            <label className="inline-flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={featured}
                onChange={(e) => setFeatured(e.target.checked)}
                className="rounded border-[#DED8CE]"
              />
              <span>Produk Unggulan</span>
            </label>
          </div>

          <div className="pt-2 flex justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 border border-[#DED8CE] bg-white rounded-lg text-sm font-medium cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 bg-[#1F1D1A] text-[#FAF9F6] rounded-lg text-sm font-medium hover:bg-[#36322D] disabled:opacity-50 cursor-pointer"
            >
              {saving ? 'Menyimpan...' : 'Simpan Produk'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};
