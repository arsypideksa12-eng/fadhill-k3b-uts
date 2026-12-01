import React, { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  FileImage,
  Package,
  Sparkles,
  Upload,
  X,
  XCircle,
} from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order } from '../types';
import {
  compressReceiptImage,
  formatRupiah,
  formatTimestamp,
  generateDemoReceiptImage,
} from '../utils/receiptGenerator';
import { ProductVisual } from './ProductVisual';

interface CustomerOrdersViewProps {
  highlightedOrder: Order | null;
  onClearHighlightedOrder: () => void;
  onOpenLogin: () => void;
}

export const CustomerOrdersView: React.FC<CustomerOrdersViewProps> = ({
  highlightedOrder,
  onClearHighlightedOrder,
  onOpenLogin,
}) => {
  const {
    currentUser,
    orders,
    paymentProofs,
    submitPaymentProof,
    loginWithDemo,
  } = useStore();

  const [uploadOrder, setUploadOrder] = useState<Order | null>(highlightedOrder);
  const [bankName, setBankName] = useState('BCA');
  const [accountHolder, setAccountHolder] = useState('');
  const [transferAmount, setTransferAmount] = useState(0);
  const [transferDate, setTransferDate] = useState(() =>
    new Date().toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' })
  );
  const [referenceCode, setReferenceCode] = useState('');
  const [proofImageData, setProofImageData] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  React.useEffect(() => {
    if (highlightedOrder) {
      openProofModal(highlightedOrder);
      onClearHighlightedOrder();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [highlightedOrder]);

  const myOrders = useMemo(() => {
    if (!currentUser) return [];
    if (currentUser.role === 'admin') return orders;
    return orders.filter((o) => o.customerId === currentUser.id);
  }, [currentUser, orders]);

  const openProofModal = (order: Order) => {
    setUploadOrder(order);
    setAccountHolder(order.customerName.replace(' (Demo)', ''));
    setTransferAmount(order.totalAmount);
    setReferenceCode(`TRF-${order.orderNumber.replace('NK-', '')}`);
    setProofImageData('');
    setFormError(null);
  };

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const compressed = await compressReceiptImage(file);
      setProofImageData(compressed);
      setFormError(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal memproses gambar.');
    }
  };

  const handleGenerateSampleReceipt = () => {
    if (!uploadOrder) return;
    const ref = referenceCode || `TRF-${uploadOrder.orderNumber.replace('NK-', '')}`;
    setReferenceCode(ref);
    const dataUrl = generateDemoReceiptImage({
      orderNumber: uploadOrder.orderNumber,
      bankName,
      accountHolder: accountHolder || uploadOrder.customerName,
      amount: transferAmount || uploadOrder.totalAmount,
      referenceCode: ref,
      transferDate,
    });
    setProofImageData(dataUrl);
    setFormError(null);
  };

  const handleProofSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!uploadOrder) return;
    if (!proofImageData) {
      setFormError('Unggah gambar bukti transfer atau klik "Buat Contoh Struk Demo".');
      return;
    }
    setSubmitting(true);
    setFormError(null);
    try {
      await submitPaymentProof({
        order: uploadOrder,
        bankName,
        accountHolder,
        transferAmount,
        transferDate,
        referenceCode,
        proofImageData,
      });
      setUploadOrder(null);
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Gagal mengirim bukti pembayaran.');
    } finally {
      setSubmitting(false);
    }
  };

  if (!currentUser) {
    return (
      <section className="max-w-3xl mx-auto px-4 sm:px-8 py-16">
        <div className="bg-white border border-[#E5E0D8] rounded-xl p-8 sm:p-10 text-center space-y-5">
          <p className="text-xs font-medium text-[#8B5A2B]">Riwayat Order & Pembayaran</p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A]">
            Masuk dengan Akun Demo untuk Melihat Pesanan
          </h1>
          <p className="text-sm text-[#5C554C] max-w-md mx-auto leading-relaxed">
            Pilih akun pelanggan demo di bawah untuk memantau status pesanan real-time dan
            mengunggah bukti pembayaran transfer.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => loginWithDemo('sari.demo@nusakarya.test', 'demo1234')}
              className="px-4 py-2.5 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] cursor-pointer"
            >
              Masuk: Sari Kusuma (Demo)
            </button>
            <button
              type="button"
              onClick={() => loginWithDemo('budi.demo@nusakarya.test', 'demo1234')}
              className="px-4 py-2.5 border border-[#DED8CE] bg-white text-[#1F1D1A] text-sm font-medium rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
            >
              Masuk: Budi Santoso (Demo)
            </button>
            <button
              type="button"
              onClick={onOpenLogin}
              className="px-4 py-2.5 text-sm font-medium text-[#8B5A2B] hover:underline cursor-pointer"
            >
              Buka Form Login Lengkap
            </button>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-8 py-10 sm:py-14 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#E5E0D8] pb-6">
        <div>
          <p className="text-xs font-medium text-[#8B5A2B]">
            Akun Aktif · {currentUser.name}
          </p>
          <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
            Riwayat Pesanan & Bukti Bayar
          </h1>
        </div>
        <p className="text-xs text-[#736B60] tabular-nums">
          Total {myOrders.length} pesanan tersinkronisasi real-time
        </p>
      </div>

      {myOrders.length === 0 ? (
        <div className="bg-white border border-[#E5E0D8] rounded-xl p-12 text-center space-y-3">
          <Package className="w-8 h-8 text-[#8A8175] mx-auto" />
          <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
            Belum Ada Pesanan
          </h2>
          <p className="text-sm text-[#736B60]">
            Tambahkan furniture dari katalog ke keranjang untuk membuat pesanan pertama Anda.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          {myOrders.map((order) => {
            const latestProof = paymentProofs.find((p) => p.orderId === order.id);
            const canUploadProof =
              order.paymentStatus === 'Belum Bayar' || order.paymentStatus === 'Ditolak';

            return (
              <article
                key={order.id}
                className="bg-white border border-[#E5E0D8] rounded-xl overflow-hidden"
              >
                <div className="px-6 py-4 bg-[#F7F5F0] border-b border-[#E5E0D8] flex flex-wrap items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-3 text-xs text-[#5C554C]">
                    <span className="font-mono font-semibold text-sm text-[#1F1D1A]">
                      {order.orderNumber}
                    </span>
                    <span aria-hidden="true">·</span>
                    <span>{formatTimestamp(order.createdAt)}</span>
                    <span aria-hidden="true">·</span>
                    <span>{order.paymentMethod}</span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 text-xs font-medium">
                    <span className="inline-flex items-center gap-1.5 text-[#1F1D1A]">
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
                      <span>Pembayaran: {order.paymentStatus}</span>
                    </span>
                    <span aria-hidden="true" className="text-[#C5BEB3]">|</span>
                    <span className="text-[#1F1D1A]">Status Order: {order.status}</span>
                  </div>
                </div>

                <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                  <div className="lg:col-span-8 space-y-3">
                    {order.items.map((item, idx) => (
                      <div
                        key={`${order.id}-${item.productId}-${idx}`}
                        className="flex items-center gap-4"
                      >
                        <div className="w-16 h-14 rounded-md overflow-hidden border border-[#E5E0D8] bg-[#EDE9E0] shrink-0">
                          <ProductVisual imageKey={item.imageKey} alt={item.productName} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium text-[#1F1D1A] truncate">
                            {item.productName}
                          </p>
                          <p className="text-xs text-[#736B60] tabular-nums">
                            {item.quantity} unit × {formatRupiah(item.price)}
                          </p>
                        </div>
                        <p className="text-sm font-mono tabular-nums font-medium text-[#1F1D1A]">
                          {formatRupiah(item.subtotal)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <div className="lg:col-span-4 lg:border-l lg:border-[#E5E0D8] lg:pl-6 space-y-3">
                    <div className="text-xs text-[#5C554C] space-y-1">
                      <p className="font-medium text-[#1F1D1A]">Tujuan Pengiriman</p>
                      <p>{order.shippingAddress}</p>
                      <p>
                        {order.shippingCity} · {order.customerPhone}
                      </p>
                    </div>

                    <div className="pt-3 border-t border-[#E5E0D8] flex items-baseline justify-between">
                      <span className="text-xs text-[#736B60]">Total Tagihan</span>
                      <span className="text-lg font-mono tabular-nums font-semibold text-[#1F1D1A]">
                        {formatRupiah(order.totalAmount)}
                      </span>
                    </div>

                    {latestProof && latestProof.reviewNote && (
                      <div className="text-xs bg-[#F7F5F0] border border-[#E5E0D8] rounded-lg px-3 py-2 text-[#5C554C]">
                        <span className="font-medium text-[#1F1D1A]">Catatan Admin: </span>
                        {latestProof.reviewNote}
                      </div>
                    )}

                    {canUploadProof ? (
                      <button
                        type="button"
                        onClick={() => openProofModal(order)}
                        className="w-full py-2.5 px-4 bg-[#1F1D1A] text-[#FAF9F6] text-xs font-medium rounded-lg hover:bg-[#36322D] transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                        <span>
                          {order.paymentStatus === 'Ditolak'
                            ? 'Unggah Ulang Bukti Bayar'
                            : 'Unggah Bukti Pembayaran'}
                        </span>
                      </button>
                    ) : latestProof ? (
                      <div className="flex items-center gap-2 text-xs text-[#5C554C]">
                        <FileImage className="w-4 h-4 text-[#8B5A2B]" />
                        <span>
                          Bukti Ref <span className="font-mono">{latestProof.referenceCode}</span>{' '}
                          ({latestProof.status})
                        </span>
                      </div>
                    ) : null}
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Modal Unggah Bukti Pembayaran */}
      {uploadOrder && (
        <div
          className="fixed inset-0 z-50 bg-[#1F1D1A]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
          role="dialog"
          aria-modal="true"
        >
          <div className="bg-[#FAF9F6] border border-[#E5E0D8] rounded-xl max-w-lg w-full max-h-[92vh] overflow-y-auto shadow-2xl">
            <div className="px-6 py-5 bg-white border-b border-[#E5E0D8] flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-[#8B5A2B]">
                  Order {uploadOrder.orderNumber}
                </p>
                <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
                  Konfirmasi Bukti Pembayaran
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setUploadOrder(null)}
                className="p-2 text-[#5C554C] hover:text-[#1F1D1A] rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleProofSubmit} className="p-6 space-y-4">
              <div className="bg-white border border-[#E5E0D8] rounded-lg p-4 text-xs space-y-1">
                <p className="font-medium text-[#1F1D1A]">
                  Rekening Tujuan Studio (Demo Latihan)
                </p>
                <p className="text-[#5C554C]">
                  BCA 8820-1145-900 a.n. PT NusaKarya Living · Nominal:{' '}
                  <span className="font-mono font-semibold text-[#1F1D1A]">
                    {formatRupiah(uploadOrder.totalAmount)}
                  </span>
                </p>
              </div>

              {formError && (
                <div className="bg-[#FDF2F2] border border-[#E8C5C5] text-[#8E2A2A] text-xs px-3.5 py-2.5 rounded-lg">
                  {formError}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1">
                    Bank / Kanal Pengirim
                  </label>
                  <select
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
                  >
                    <option value="BCA">BCA</option>
                    <option value="Mandiri">Mandiri</option>
                    <option value="BNI">BNI</option>
                    <option value="BRI">BRI</option>
                    <option value="QRIS">QRIS</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1">
                    Nama Pengirim
                  </label>
                  <input
                    type="text"
                    required
                    value={accountHolder}
                    onChange={(e) => setAccountHolder(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1">
                    Nominal Transfer (IDR)
                  </label>
                  <input
                    type="number"
                    required
                    min={1000}
                    value={transferAmount}
                    onChange={(e) => setTransferAmount(Number(e.target.value))}
                    className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm font-mono tabular-nums"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-[#5C554C] mb-1">
                    Kode Referensi Transfer
                  </label>
                  <input
                    type="text"
                    required
                    value={referenceCode}
                    onChange={(e) => setReferenceCode(e.target.value)}
                    className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm font-mono"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C554C] mb-1">
                  Tanggal Transfer
                </label>
                <input
                  type="text"
                  required
                  value={transferDate}
                  onChange={(e) => setTransferDate(e.target.value)}
                  className="w-full px-3 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm"
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="block text-xs font-medium text-[#5C554C]">
                    Lampiran Gambar Bukti Transfer
                  </label>
                  <button
                    type="button"
                    onClick={handleGenerateSampleReceipt}
                    className="inline-flex items-center gap-1.5 text-xs font-medium text-[#8B5A2B] hover:underline cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Buat Contoh Struk Demo</span>
                  </button>
                </div>

                <label className="block border border-dashed border-[#C5BEB3] bg-white rounded-lg p-4 text-center cursor-pointer hover:border-[#1F1D1A] transition-colors">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleFileChange}
                    className="hidden"
                  />
                  {proofImageData ? (
                    <div className="space-y-2">
                      <img
                        src={proofImageData}
                        alt="Pratinjau Bukti Pembayaran"
                        className="max-h-48 mx-auto rounded border border-[#E5E0D8]"
                      />
                      <p className="text-xs text-[#5C554C]">Klik untuk mengganti berkas gambar</p>
                    </div>
                  ) : (
                    <div className="py-4 space-y-1">
                      <Upload className="w-5 h-5 mx-auto text-[#736B60]" />
                      <p className="text-xs font-medium text-[#1F1D1A]">
                        Pilih gambar struk (JPG/PNG) atau klik Buat Contoh Struk Demo
                      </p>
                    </div>
                  )}
                </label>
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full py-3 px-4 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Mengirim ke Admin...' : 'Kirim Bukti Pembayaran'}
              </button>
            </form>
          </div>
        </div>
      )}
    </section>
  );
};
