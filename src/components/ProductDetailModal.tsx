import React, { useState } from 'react';
import { Check, Minus, Plus, ShoppingBag, X } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { Product } from '../types';
import { formatRupiah } from '../utils/receiptGenerator';
import { ProductVisual } from './ProductVisual';

interface ProductDetailModalProps {
  product: Product | null;
  onClose: () => void;
  onOpenCart: () => void;
}

export const ProductDetailModal: React.FC<ProductDetailModalProps> = ({
  product,
  onClose,
  onOpenCart,
}) => {
  const { addToCart } = useStore();
  const [qty, setQty] = useState(1);

  if (!product) return null;

  const handleAdd = () => {
    addToCart(product, qty);
    onClose();
    onOpenCart();
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1F1D1A]/50 backdrop-blur-[2px] flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="bg-[#FAF9F6] border border-[#E5E0D8] rounded-xl max-w-4xl w-full overflow-hidden shadow-2xl grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto">
        {/* Left Visual */}
        <div className="md:col-span-7 bg-[#EDE9E0] aspect-[4/3] md:aspect-auto md:min-h-[420px] relative">
          <ProductVisual imageKey={product.imageKey} alt={product.name} />
        </div>

        {/* Right Contiguous Purchase Module */}
        <div className="md:col-span-5 p-6 sm:p-8 flex flex-col justify-between bg-white">
          <div>
            <div className="flex items-start justify-between gap-4">
              <p className="text-xs text-[#736B60]">
                {product.category} <span aria-hidden="true">·</span>{' '}
                <span className="font-mono">{product.sku}</span>
              </p>
              <button
                type="button"
                onClick={onClose}
                aria-label="Tutup Detail"
                className="p-1.5 text-[#5C554C] hover:text-[#1F1D1A] rounded-lg hover:bg-[#F2EFE9] cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <h2 id="pdp-title" className="font-display text-3xl font-semibold text-[#1F1D1A] mt-2">
              {product.name}
            </h2>

            <p className="text-xl font-mono tabular-nums font-medium text-[#1F1D1A] mt-3">
              {formatRupiah(product.price)}
            </p>

            <p className="text-sm text-[#5C554C] leading-relaxed mt-4">
              {product.description}
            </p>

            <dl className="mt-6 pt-5 border-t border-[#E5E0D8] space-y-2.5 text-sm">
              <div className="flex justify-between gap-4">
                <dt className="text-[#736B60]">Material</dt>
                <dd className="text-right text-[#1F1D1A] font-medium">{product.material}</dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#736B60]">Dimensi</dt>
                <dd className="text-right text-[#1F1D1A] font-mono tabular-nums">
                  {product.dimensions}
                </dd>
              </div>
              <div className="flex justify-between gap-4">
                <dt className="text-[#736B60]">Ketersediaan</dt>
                <dd className="text-right font-medium text-[#1F1D1A] inline-flex items-center gap-1.5">
                  {product.stock > 0 ? (
                    <>
                      <Check className="w-3.5 h-3.5 text-[#1E5B3A]" />
                      <span className="tabular-nums text-[#1E5B3A]">
                        Tersedia ({product.stock} unit)
                      </span>
                    </>
                  ) : (
                    <span className="text-[#8E2A2A]">Stok Habis</span>
                  )}
                </dd>
              </div>
            </dl>
          </div>

          <div className="mt-8 pt-5 border-t border-[#E5E0D8] flex items-center gap-3">
            <div className="inline-flex items-center border border-[#DED8CE] rounded-lg bg-[#FAF9F6]">
              <button
                type="button"
                onClick={() => setQty((q) => Math.max(1, q - 1))}
                aria-label="Kurangi kuantitas"
                className="p-2.5 text-[#5C554C] hover:text-[#1F1D1A] cursor-pointer"
              >
                <Minus className="w-4 h-4" />
              </button>
              <span className="px-3 text-sm font-mono tabular-nums font-medium">{qty}</span>
              <button
                type="button"
                onClick={() => setQty((q) => Math.min(Math.max(1, product.stock), q + 1))}
                disabled={qty >= product.stock}
                aria-label="Tambah kuantitas"
                className="p-2.5 text-[#5C554C] hover:text-[#1F1D1A] disabled:opacity-40 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <button
              type="button"
              onClick={handleAdd}
              disabled={product.stock <= 0}
              className="flex-1 py-3 px-4 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] disabled:opacity-40 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
            >
              <ShoppingBag className="w-4 h-4" />
              <span>{product.stock > 0 ? 'Tambah ke Keranjang' : 'Stok Habis'}</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
