import React, { useEffect, useState } from 'react';
import { ArrowRight, Minus, Plus, ShoppingBag, Trash2, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Order, PAYMENT_METHODS, PaymentMethod } from '../types';
import { formatRupiah } from '../utils/receiptGenerator';
import { ProductVisual } from './ProductVisual';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenLogin: () => void;
  onOrderCreated: (order: Order) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  onOpenLogin,
  onOrderCreated,
}) => {
  const {
    cart,
    cartSubtotal,
    currentUser,
    updateCartQuantity,
    removeFromCart,
    placeOrder,
    loginWithDemo,
  } = useStore();

  const [step, setStep] = useState<'cart' | 'checkout'>('cart');
  const [shippingCity, setShippingCity] = useState('');
  const [shippingAddress, setShippingAddress] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('Transfer Bank BCA');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (currentUser) {
      setShippingCity((prev) => prev || currentUser.city);
      setShippingAddress((prev) => prev || currentUser.address);
      setCustomerPhone((prev) => prev || currentUser.phone);
    }
  }, [currentUser]);

  useEffect(() => {
    if (!isOpen) {
      setStep('cart');
      setError(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const shippingFee = cartSubtotal >= 10000000 || cartSubtotal === 0 ? 0 : 250000;
  const totalAmount = cartSubtotal + shippingFee;

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (!currentUser) {
      setError('Silakan masuk akun demo pelanggan terlebih dahulu.');
      return;
    }
    setSubmitting(true);
    try {
      const created = await placeOrder({
        shippingAddress,
        shippingCity,
        customerPhone,
        paymentMethod,
        notes,
      });
      onClose();
      onOrderCreated(created);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal membuat pesanan.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-[#1F1D1A]/45 backdrop-blur-[2px]">
      <div
        className="bg-[#FAF9F6] w-full max-w-md h-full flex flex-col border-l border-[#E5E0D8] shadow-2xl"
        role="dialog"
        aria-modal="true"
        aria-label="Keranjang Belanja"
      >
        {/* Header */}
        <div className="px-6 py-5 bg-white border-b border-[#E5E0D8] flex items-center justify-between">
          <div>
            <p className="text-xs text-[#8B5A2B] font-medium">
              {step === 'cart' ? 'Ringkasan Pilihan' : 'Konfirmasi Pengiriman'}
            </p>
            <h2 className="font-display text-2xl font-semibold text-[#1F1D1A]">
              {step === 'cart' ? 'Keranjang Belanja' : 'Checkout Pesanan'}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Keranjang"
            className="p-2 text-[#5C554C] hover:text-[#1F1D1A] rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-4">
              <div className="w-14 h-14 mx-auto rounded-full bg-[#F2EFE9] flex items-center justify-center text-[#736B60]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <div>
                <p className="font-display text-2xl font-semibold text-[#1F1D1A]">
                  Keranjang Masih Kosong
                </p>
                <p className="text-sm text-[#736B60] mt-1">
                  Jelajahi koleksi kayu jati dan tambahkan furniture pilihan Anda.
                </p>
              </div>
            </div>
          ) : step === 'cart' ? (
            <>
              <div className="bg-[#F2EFE9] border border-[#E5E0D8] rounded-lg px-4 py-3 text-xs text-[#5C554C]">
                {cartSubtotal >= 10000000
                  ? 'Pesanan Anda memenuhi syarat Gratis Ongkos Kirim Kargo Kayu.'
                  : `Tambah ${formatRupiah(10000000 - cartSubtotal)} lagi untuk Gratis Ongkos Kirim.`}
              </div>

              <div className="divide-y divide-[#E5E0D8]">
                {cart.map(({ product, quantity }) => (
                  <div key={product.id} className="py-4 flex gap-4">
                    <div className="w-24 h-20 rounded-lg overflow-hidden border border-[#E5E0D8] shrink-0 bg-[#EDE9E0]">
                      <ProductVisual imageKey={product.imageKey} alt={product.name} />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-xs text-[#736B60] truncate">
                        {product.category} · {product.sku}
                      </p>
                      <h3 className="text-sm font-semibold text-[#1F1D1A] truncate">
                        {product.name}
                      </h3>
                      <p className="text-sm font-mono tabular-nums text-[#1F1D1A] mt-1">
                        {formatRupiah(product.price)}
                      </p>

                      <div className="flex items-center justify-between mt-3">
                        <div className="inline-flex items-center border border-[#DED8CE] rounded-md bg-white">
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity - 1)}
                            aria-label="Kurangi jumlah"
                            className="p-1.5 text-[#5C554C] hover:text-[#1F1D1A] cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 text-xs font-mono tabular-nums font-medium">
                            {quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateCartQuantity(product.id, quantity + 1)}
                            disabled={quantity >= product.stock}
                            aria-label="Tambah jumlah"
                            className="p-1.5 text-[#5C554C] hover:text-[#1F1D1A] disabled:opacity-40 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>

                        <button
                          type="button"
                          onClick={() => removeFromCart(product.id)}
                          aria-label="Hapus item"
                          className="p-1.5 text-[#8A8175] hover:text-[#8E2A2A] transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </>
          ) : (
            <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
              {!currentUser ? (
                <div className="bg-white border border-[#E5E0D8] rounded-lg p-4 space-y-3">
                  <p className="text-sm font-medium text-[#1F1D1A]">
                    Masuk Akun Demo untuk Melanjutkan
                  </p>
                  <p className="text-xs text-[#736B60]">
                    Agar pesanan dan riwayat pembayaran tersimpan di database secara real-time,
                    gunakan akun pelanggan demo.
                  </p>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => loginWithDemo('sari.demo@nusakarya.test', 'demo1234')}
                      className="px-3 py-2 bg-[#1F1D1A] text-[#FAF9F6] text-xs font-medium rounded-md hover:bg-[#36322D] cursor-pointer"
                    >
                      1-Klik: Sari Kusuma (Demo)
                    </button>
                    <button
                      type="button"
                      onClick={onOpenLogin}
                      className="px-3 py-2 border border-[#DED8CE] bg-white text-[#1F1D1A] text-xs font-medium rounded-md hover:bg-[#F2EFE9] cursor-pointer"
                    >
                      Pilih Akun Lain
                    </button>
                  </div>
                </div>
              ) : (
                <div className="bg-white border border-[#E5E0D8] rounded-lg px-4 py-3 text-xs">
                  <span className="text-[#736B60]">Memesan sebagai: </span>
                  <span className="font-semibold text-[#1F1D1A]">{currentUser.name}</span>
                  <span className="text-[#736B60]"> · {currentUser.demoEmail}</span>
                </div>
              )}

              {error && (
                <div className="bg-[#FDF2F2] border border-[#E8C5C5] text-[#8E2A2A] text-xs px-3.5 py-2.5 rounded-lg">
                  {error}
                </div>
              )}

              <div>
                <label className="block text-xs font-medium text-[#5C554C] mb-1">
                  Nomor Telepon Penerima
                </label>
                <input
                  type="text"
                  required
                  value={customerPhone}
                  onChange={(e) => setCustomerPhone(e.target.value)}
                  placeholder="0812-0000-2002"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C554C] mb-1">
                  Kota Tujuan
                </label>
                <input
                  type="text"
                  required
                  value={shippingCity}
                  onChange={(e) => setShippingCity(e.target.value)}
                  placeholder="Bandung / Jakarta / Surabaya"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C554C] mb-1">
                  Alamat Lengkap Pengiriman
                </label>
                <textarea
                  rows={2}
                  required
                  value={shippingAddress}
                  onChange={(e) => setShippingAddress(e.target.value)}
                  placeholder="Nama jalan, nomor rumah, kecamatan"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C554C] mb-1">
                  Metode Pembayaran
                </label>
                <select
                  value={paymentMethod}
                  onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                >
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>
                      {m}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-medium text-[#5C554C] mb-1">
                  Catatan Pengiriman (Opsional)
                </label>
                <input
                  type="text"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Mis: Kirim di hari kerja / lantai 2"
                  className="w-full px-3.5 py-2.5 bg-white border border-[#DED8CE] rounded-lg text-sm focus:outline-none focus:border-[#1F1D1A]"
                />
              </div>
            </form>
          )}
        </div>

        {/* Footer Summary */}
        {cart.length > 0 && (
          <div className="px-6 py-5 bg-white border-t border-[#E5E0D8] space-y-4">
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between text-[#5C554C]">
                <span>Subtotal Produk</span>
                <span className="font-mono tabular-nums">{formatRupiah(cartSubtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C554C]">
                <span>Kargo Pengiriman</span>
                <span className="font-mono tabular-nums">
                  {shippingFee === 0 ? 'Gratis' : formatRupiah(shippingFee)}
                </span>
              </div>
              <div className="flex justify-between text-base font-semibold text-[#1F1D1A] pt-2 border-t border-[#E5E0D8]">
                <span>Total Tagihan</span>
                <span className="font-mono tabular-nums">{formatRupiah(totalAmount)}</span>
              </div>
            </div>

            {step === 'cart' ? (
              <button
                type="button"
                onClick={() => setStep('checkout')}
                className="w-full py-3 px-4 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] transition-colors flex items-center justify-center gap-2 cursor-pointer"
              >
                <span>Lanjut ke Checkout</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('cart')}
                  className="px-4 py-3 border border-[#DED8CE] bg-white text-[#1F1D1A] text-sm font-medium rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
                >
                  Kembali
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting || !currentUser}
                  className="flex-1 py-3 px-4 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting ? 'Membuat Pesanan...' : 'Buat Pesanan Sekarang'}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
};
