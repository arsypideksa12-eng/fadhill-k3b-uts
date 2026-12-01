import React, { useMemo, useState } from 'react';
import { ArrowDownRight, Plus, Search } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { HERO_IMAGE_PATH } from '../data/seedData';
import { PRODUCT_CATEGORIES, Product, ProductCategory } from '../types';
import { formatRupiah } from '../utils/receiptGenerator';
import { ProductVisual } from './ProductVisual';

interface StorefrontViewProps {
  onSelectProduct: (product: Product) => void;
  onOpenCart: () => void;
}

export const StorefrontView: React.FC<StorefrontViewProps> = ({
  onSelectProduct,
  onOpenCart,
}) => {
  const { products, loading, addToCart } = useStore();
  const [selectedCategory, setSelectedCategory] = useState<'Semua' | ProductCategory>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<'sku' | 'price-asc' | 'price-desc'>('sku');

  const activeProducts = useMemo(
    () => products.filter((p) => p.active),
    [products]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = { Semua: activeProducts.length };
    for (const cat of PRODUCT_CATEGORIES) {
      counts[cat] = activeProducts.filter((p) => p.category === cat).length;
    }
    return counts;
  }, [activeProducts]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = activeProducts.filter((p) => {
      const matchCat = selectedCategory === 'Semua' || p.category === selectedCategory;
      const matchSearch =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.material.toLowerCase().includes(q) ||
        p.sku.toLowerCase().includes(q);
      return matchCat && matchSearch;
    });

    return [...list].sort((a, b) => {
      if (sortBy === 'price-asc') return a.price - b.price;
      if (sortBy === 'price-desc') return b.price - a.price;
      return a.sku.localeCompare(b.sku);
    });
  }, [activeProducts, selectedCategory, searchQuery, sortBy]);

  return (
    <main>
      {/* Section 1: Editorial Split Hero */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 pt-8 sm:pt-12 pb-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-stretch">
          <div className="lg:col-span-5 flex flex-col justify-between py-2 sm:py-4">
            <div className="space-y-5">
              <p className="text-xs font-medium text-[#8B5A2B] tracking-wide">
                Koleksi Studio Jepara & Jakarta
              </p>
              <h1 className="font-display text-4xl sm:text-5xl lg:text-[54px] font-semibold leading-[1.08] tracking-tight text-[#1F1D1A] [text-wrap:balance]">
                Furniture Kayu Jati untuk Ruang Hidup yang Tenang
              </h1>
              <p className="text-[15px] sm:text-base text-[#5C554C] leading-relaxed max-w-md">
                Dua belas rancangan utama untuk ruang tamu, ruang makan, dan ruang kerja pribadi.
                Dikerjakan dengan sambungan kayu presisi dan material alami berstandar studio.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-[#E5E0D8] flex flex-wrap items-center gap-4">
              <a
                href="#katalog-koleksi"
                className="inline-flex items-center gap-2 px-5 py-3 bg-[#1F1D1A] text-[#FAF9F6] text-sm font-medium rounded-lg hover:bg-[#36322D] transition-colors whitespace-nowrap"
              >
                <span>Jelajahi 12 Koleksi</span>
                <ArrowDownRight className="w-4 h-4" />
              </a>
              <button
                type="button"
                onClick={onOpenCart}
                className="inline-flex items-center px-4 py-3 border border-[#DED8CE] bg-white text-[#1F1D1A] text-sm font-medium rounded-lg hover:bg-[#F2EFE9] transition-colors whitespace-nowrap cursor-pointer"
              >
                Lihat Keranjang
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="relative h-full min-h-[280px] sm:min-h-[380px] lg:min-h-[440px] rounded-xl overflow-hidden border border-[#E5E0D8] bg-[#EDE9E0]">
              <img
                src={HERO_IMAGE_PATH}
                alt="Ruang tamu arsitektural NusaKarya dengan sofa bouclé kayu jati dan meja kopi travertine"
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[#1F1D1A]/65 via-[#1F1D1A]/20 to-transparent flex items-end p-6">
                <p className="text-xs sm:text-sm text-[#FAF9F6] font-medium">
                  Sofa Bouclé Kayumanis · Meja Kopi Travertine Monolit
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* 4-column Craft & Store Strip */}
        <div className="mt-10 grid grid-cols-2 lg:grid-cols-4 border-y border-[#E5E0D8] divide-y lg:divide-y-0 lg:divide-x divide-[#E5E0D8] bg-white">
          <div className="p-5">
            <p className="text-xs text-[#736B60]">Katalog Terkurasi</p>
            <p className="text-base font-semibold text-[#1F1D1A] mt-1 tabular-nums">
              12 Produk Utama
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#736B60]">Kategori Ruang</p>
            <p className="text-base font-semibold text-[#1F1D1A] mt-1">
              Tamu · Makan · Tidur
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#736B60]">Standar Kayu</p>
            <p className="text-base font-semibold text-[#1F1D1A] mt-1">
              Jati Oven Kadar 10%
            </p>
          </div>
          <div className="p-5">
            <p className="text-xs text-[#736B60]">Stok & Order</p>
            <p className="text-base font-semibold text-[#1F1D1A] mt-1">
              Tersinkron Real-Time
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Katalog Koleksi (12 Produk, 3 Kategori) */}
      <section id="katalog-koleksi" className="max-w-7xl mx-auto px-4 sm:px-8 py-10 sm:py-14">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div>
            <p className="text-xs font-medium text-[#8B5A2B]">Katalog Produk</p>
            <h2 className="font-display text-3xl sm:text-4xl font-semibold text-[#1F1D1A] mt-1">
              Koleksi Pilihan Ruangan
            </h2>
          </div>

          <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-[#8A8175] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari produk atau material..."
                className="w-full sm:w-64 pl-9 pr-3.5 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm text-[#1F1D1A] placeholder:text-[#8A8175] focus:outline-none focus:border-[#1F1D1A]"
              />
            </div>

            <select
              aria-label="Urutkan produk"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as 'sku' | 'price-asc' | 'price-desc')}
              className="px-3.5 py-2 bg-white border border-[#DED8CE] rounded-lg text-sm text-[#1F1D1A] focus:outline-none focus:border-[#1F1D1A]"
            >
              <option value="sku">Urutan Kurasi</option>
              <option value="price-asc">Harga: Terendah</option>
              <option value="price-desc">Harga: Tertinggi</option>
            </select>
          </div>
        </div>

        {/* Segmented Interactive Category Tabs */}
        <div className="flex items-center gap-1.5 p-1 bg-[#EDE9E0] rounded-lg w-full sm:w-fit overflow-x-auto mb-8">
          {(['Semua', ...PRODUCT_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-4 py-2 text-xs sm:text-sm font-medium rounded-md transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-white text-[#1F1D1A] shadow-sm'
                  : 'text-[#5C554C] hover:text-[#1F1D1A]'
              }`}
            >
              <span className="tabular-nums">
                {cat} ({categoryCounts[cat] ?? 0})
              </span>
            </button>
          ))}
        </div>

        {/* Product Grid */}
        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div
                key={idx}
                className="bg-white border border-[#E5E0D8] rounded-xl overflow-hidden animate-pulse"
              >
                <div className="aspect-[4/3] bg-[#EDE9E0]" />
                <div className="p-5 space-y-3">
                  <div className="h-3 w-28 bg-[#EDE9E0] rounded" />
                  <div className="h-5 w-3/4 bg-[#EDE9E0] rounded" />
                  <div className="h-4 w-1/3 bg-[#EDE9E0] rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#E5E0D8] rounded-xl p-12 text-center">
            <p className="font-display text-2xl font-semibold text-[#1F1D1A]">
              Produk Tidak Ditemukan
            </p>
            <p className="text-sm text-[#736B60] mt-1">
              Ubah kata kunci pencarian atau pilih kategori ruangan lain.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7">
            {filteredProducts.map((product) => (
              <article
                key={product.id}
                className="group bg-white border border-[#E5E0D8] rounded-xl overflow-hidden flex flex-col transition-transform duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <button
                  type="button"
                  onClick={() => onSelectProduct(product)}
                  className="aspect-[4/3] w-full bg-[#EDE9E0] overflow-hidden cursor-pointer text-left"
                >
                  <ProductVisual
                    imageKey={product.imageKey}
                    alt={product.name}
                    className="transition-transform duration-300 group-hover:scale-[1.03]"
                  />
                </button>

                <div className="p-5 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Zero-pill unboxed metadata */}
                    <p className="text-xs text-[#736B60] flex items-center gap-1.5 truncate">
                      <span>{product.category}</span>
                      <span aria-hidden="true">·</span>
                      <span className="tabular-nums">
                        {product.stock > 0 ? `Stok ${product.stock}` : 'Stok Habis'}
                      </span>
                    </p>

                    <button
                      type="button"
                      onClick={() => onSelectProduct(product)}
                      className="text-left mt-1.5 block w-full cursor-pointer"
                    >
                      <h3 className="text-base font-semibold text-[#1F1D1A] group-hover:text-[#8B5A2B] transition-colors line-clamp-1">
                        {product.name}
                      </h3>
                    </button>

                    <p className="text-xs text-[#736B60] mt-1 line-clamp-1">
                      {product.material}
                    </p>
                  </div>

                  <div className="mt-5 pt-4 border-t border-[#F0ECE4] flex items-center justify-between gap-3">
                    <span className="text-[15px] font-mono tabular-nums font-medium text-[#1F1D1A]">
                      {formatRupiah(product.price)}
                    </span>

                    <button
                      type="button"
                      onClick={() => addToCart(product, 1)}
                      disabled={product.stock <= 0}
                      className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#F2EFE9] text-[#1F1D1A] rounded-lg hover:bg-[#1F1D1A] hover:text-[#FAF9F6] disabled:opacity-40 disabled:hover:bg-[#F2EFE9] disabled:hover:text-[#1F1D1A] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      <Plus className="w-3.5 h-3.5" />
                      <span>{product.stock > 0 ? 'Keranjang' : 'Habis'}</span>
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* Section 3: Craftsmanship & Store Story */}
      <section className="max-w-7xl mx-auto px-4 sm:px-8 py-12 border-t border-[#E5E0D8]">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-5">
            <p className="text-xs font-medium text-[#8B5A2B]">Standar Pengerjaan</p>
            <h2 className="font-display text-3xl font-semibold text-[#1F1D1A] mt-1 [text-wrap:balance]">
              Material Jujur untuk Pemakaian Jangka Panjang
            </h2>
          </div>
          <div className="md:col-span-7 grid grid-cols-1 sm:grid-cols-2 gap-6 text-sm text-[#5C554C] leading-relaxed">
            <div>
              <h3 className="font-semibold text-[#1F1D1A] mb-1.5">Kayu Jati & Sungkai Terpilih</h3>
              <p>
                Setiap rangka melewati pengeringan kiln-dry terkontrol agar stabil menghadapi
                kelembapan tropis tanpa melengkung atau retak rambut.
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-[#1F1D1A] mb-1.5">Pengiriman Kargo Terproteksi</h3>
              <p>
                Dikemas dengan pelindung sudut dan peti kayu aman untuk pengiriman antarkota,
                dilengkapi pemantauan status verifikasi langsung dari studio.
              </p>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
};
