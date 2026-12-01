import {
  collection,
  doc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  where,
  writeBatch,
} from 'firebase/firestore';
import { db, handleFirestoreError, OperationType } from '../firebase';
import { Customer, Order, Product } from '../types';
import { generateDemoReceiptImage } from '../utils/receiptGenerator';

export const HERO_IMAGE_PATH = '/src/assets/images/hero_furniture_showroom_1796098753272.jpg';

export const STUDIO_VISUAL_OPTIONS: { key: string; label: string }[] = [
  { key: '/src/assets/images/prod_sofa_boucle_1796098753482.jpg', label: 'Foto Studio: Sofa Bouclé Kayumanis' },
  { key: '/src/assets/images/prod_armchair_rotan_1796098754671.jpg', label: 'Foto Studio: Kursi Santai Rotan' },
  { key: '/src/assets/images/prod_dining_table_1796098754274.jpg', label: 'Foto Studio: Meja Makan Jati Solid' },
  { key: '/src/assets/images/prod_dining_chair_1796098754239.jpg', label: 'Foto Studio: Kursi Makan Walnut' },
  { key: '/src/assets/images/prod_platform_bed_1796098753945.jpg', label: 'Foto Studio: Tempat Tidur Platform' },
  { key: 'svg:coffee-table', label: 'Ilustrasi Studio: Meja Kopi Travertine' },
  { key: 'svg:credenza', label: 'Ilustrasi Studio: Credenza TV Minimalis' },
  { key: 'svg:bar-stool', label: 'Ilustrasi Studio: Bangku Bar Rotan' },
  { key: 'svg:sideboard', label: 'Ilustrasi Studio: Kabinet Saji Kaca' },
  { key: 'svg:architect-desk', label: 'Ilustrasi Studio: Meja Kerja Arsitek' },
  { key: 'svg:nightstand', label: 'Ilustrasi Studio: Nakas Batu Alam' },
  { key: 'svg:wardrobe', label: 'Ilustrasi Studio: Lemari Pakaian Kisi' },
];

export const INITIAL_PRODUCTS: Omit<Product, 'createdAt' | 'updatedAt'>[] = [
  // Kategori 1: Ruang Tamu (4 produk)
  {
    id: 'prod_01',
    sku: 'NK-RT-01',
    name: 'Sofa Bouclé Kayumanis 3-Seater',
    category: 'Ruang Tamu',
    price: 12800000,
    stock: 6,
    material: 'Kayu Jati Perhutani & Kain Bouclé Ivory',
    dimensions: '220 × 92 × 78 cm',
    description:
      'Sofa tiga dudukan berangka jati solid dengan sambungan pasak presisi dan bantalan busa densitas tinggi berlapis kain bouclé lembut.',
    imageKey: '/src/assets/images/prod_sofa_boucle_1796098753482.jpg',
    featured: true,
    active: true,
  },
  {
    id: 'prod_02',
    sku: 'NK-RT-02',
    name: 'Kursi Santai Jati & Rotan Ubud',
    category: 'Ruang Tamu',
    price: 4650000,
    stock: 11,
    material: 'Jati Solid, Anyaman Rotan Alami & Linen',
    dimensions: '74 × 80 × 76 cm',
    description:
      'Kursi santai bergaya tropis modern dengan sandaran rotan anyam tangan dari pengrajin Cirebon dan sandaran lengan ergonomis.',
    imageKey: '/src/assets/images/prod_armchair_rotan_1796098754671.jpg',
    featured: true,
    active: true,
  },
  {
    id: 'prod_03',
    sku: 'NK-RT-03',
    name: 'Meja Kopi Travertine Monolit',
    category: 'Ruang Tamu',
    price: 3900000,
    stock: 8,
    material: 'Batu Travertine Honed & Rangka Dalam Baja',
    dimensions: '110 × 65 × 34 cm',
    description:
      'Meja kopi rendah dengan permukaan batu alam travertine bertekstur pori halus dan kaki balok geometris yang kokoh.',
    imageKey: 'svg:coffee-table',
    featured: false,
    active: true,
  },
  {
    id: 'prod_04',
    sku: 'NK-RT-04',
    name: 'Credenza TV Jati Minimalis 180',
    category: 'Ruang Tamu',
    price: 6400000,
    stock: 5,
    material: 'Kayu Jati Grade A & Kuningan Sikat',
    dimensions: '180 × 45 × 52 cm',
    description:
      'Rak media rendah dengan empat kompartemen tersembunyi, jalur manajemen kabel rapi, dan engsel soft-close tahan lama.',
    imageKey: 'svg:credenza',
    featured: false,
    active: true,
  },

  // Kategori 2: Ruang Makan (4 produk)
  {
    id: 'prod_05',
    sku: 'NK-RM-01',
    name: 'Meja Makan Jati Solid 6-Seater',
    category: 'Ruang Makan',
    price: 11500000,
    stock: 4,
    material: 'Kayu Jati Solid Finishing Natural Matte',
    dimensions: '200 × 95 × 75 cm',
    description:
      'Meja makan keluarga dengan tepian chamfer miring halus dan kaki pilar meruncing, dilapisi pelindung anti-noda berbahan dasar air.',
    imageKey: '/src/assets/images/prod_dining_table_1796098754274.jpg',
    featured: true,
    active: true,
  },
  {
    id: 'prod_06',
    sku: 'NK-RM-02',
    name: 'Kursi Makan Lengkung Walnut & Kulit',
    category: 'Ruang Makan',
    price: 2450000,
    stock: 18,
    material: 'Kayu Walnut Gelap & Kulit Saddle Cognac',
    dimensions: '54 × 52 × 77 cm',
    description:
      'Kursi makan dengan sandaran lengkung steam-bent yang mengikuti kontur punggung serta dudukan kulit sintetis premium berwarna cognac.',
    imageKey: '/src/assets/images/prod_dining_chair_1796098754239.jpg',
    featured: true,
    active: true,
  },
  {
    id: 'prod_07',
    sku: 'NK-RM-03',
    name: 'Bangku Bar Rotan Anyam Tinggi',
    category: 'Ruang Makan',
    price: 1850000,
    stock: 14,
    material: 'Jati Tua, Rotan Alami & Pijakan Kuningan',
    dimensions: '46 × 48 × 98 cm',
    description:
      'Bangku counter kitchen island setinggi 70 cm dudukan dengan pijakan kaki berlapis kuningan anti-gores.',
    imageKey: 'svg:bar-stool',
    featured: false,
    active: true,
  },
  {
    id: 'prod_08',
    sku: 'NK-RM-04',
    name: 'Kabinet Saji Kaca Bergalur',
    category: 'Ruang Makan',
    price: 7200000,
    stock: 3,
    material: 'Kayu Sungkai Natural & Kaca Fluted 6mm',
    dimensions: '135 × 42 × 110 cm',
    description:
      'Bufet penyimpanan perlengkapan makan dengan pintu kaca bergalur semi-transparan dan rak ambalan yang dapat disesuaikan.',
    imageKey: 'svg:sideboard',
    featured: false,
    active: true,
  },

  // Kategori 3: Kamar Tidur & Kerja (4 produk)
  {
    id: 'prod_09',
    sku: 'NK-KT-01',
    name: 'Rangka Tempat Tidur Platform Queen',
    category: 'Kamar Tidur & Kerja',
    price: 9800000,
    stock: 5,
    material: 'Kayu Jati Solid, Anyaman Rotan & Linen Oat',
    dimensions: '172 × 214 × 105 cm',
    description:
      'Rangka tempat tidur bergaya Japandi rendah dengan kepala ranjang berlapis kain linen dan aksen anyaman rotan.',
    imageKey: '/src/assets/images/prod_platform_bed_1796098753945.jpg',
    featured: true,
    active: true,
  },
  {
    id: 'prod_10',
    sku: 'NK-KT-02',
    name: 'Meja Kerja Arsitek Laci Tersembunyi',
    category: 'Kamar Tidur & Kerja',
    price: 5200000,
    stock: 9,
    material: 'Kayu Oak Veneer, Jati & Alas Kulit Meja',
    dimensions: '150 × 70 × 75 cm',
    description:
      'Meja kerja luas dengan dua laci tipis tersembunyi, kompartemen adaptor listrik di belakang, dan permukaan anti-silau.',
    imageKey: 'svg:architect-desk',
    featured: false,
    active: true,
  },
  {
    id: 'prod_11',
    sku: 'NK-KT-03',
    name: 'Nakas Batu Alam & Jati Jepara',
    category: 'Kamar Tidur & Kerja',
    price: 1950000,
    stock: 15,
    material: 'Jati Jepara & Top Batu Andesit Halus',
    dimensions: '48 × 42 × 54 cm',
    description:
      'Meja samping tempat tidur berdesain ringkas dengan satu laci penyimpanan dan rak terbuka untuk buku bacaan malam.',
    imageKey: 'svg:nightstand',
    featured: false,
    active: true,
  },
  {
    id: 'prod_12',
    sku: 'NK-KT-04',
    name: 'Lemari Pakaian Kisi Jati 2 Pintu',
    category: 'Kamar Tidur & Kerja',
    price: 13400000,
    stock: 3,
    material: 'Kayu Jati Oven & Rel Geser Aluminium',
    dimensions: '160 × 60 × 210 cm',
    description:
      'Lemari pakaian dua pintu geser dengan detail kisi kayu vertikal untuk sirkulasi udara alami dan gantungan baju kuningan.',
    imageKey: 'svg:wardrobe',
    featured: false,
    active: true,
  },
];

export const INITIAL_CUSTOMERS: Omit<Customer, 'createdAt' | 'updatedAt'>[] = [
  {
    id: 'cust_demo_admin',
    name: 'Raka Pratama (Admin Demo)',
    demoEmail: 'admin.demo@nusakarya.test',
    phone: '0811-0000-1001',
    city: 'Jakarta Selatan',
    address: 'Jl. Kemang Raya No. 48, Studio NusaKarya, Jakarta Selatan',
    role: 'admin',
    demoPassword: 'demo1234',
    isDemo: true,
    authUid: '',
    totalOrders: 0,
    totalSpent: 0,
  },
  {
    id: 'cust_demo_sari',
    name: 'Sari Kusuma (Demo)',
    demoEmail: 'sari.demo@nusakarya.test',
    phone: '0812-0000-2002',
    city: 'Bandung',
    address: 'Jl. Dago Pakar Barat No. 19, Coblong, Bandung 40198',
    role: 'customer',
    demoPassword: 'demo1234',
    isDemo: true,
    authUid: '',
    totalOrders: 1,
    totalSpent: 16400000,
  },
  {
    id: 'cust_demo_budi',
    name: 'Budi Santoso (Demo)',
    demoEmail: 'budi.demo@nusakarya.test',
    phone: '0813-0000-3003',
    city: 'Surabaya',
    address: 'Perumahan CitraLand Blok G-12, Sambikerep, Surabaya 60217',
    role: 'customer',
    demoPassword: 'demo1234',
    isDemo: true,
    authUid: '',
    totalOrders: 1,
    totalSpent: 0,
  },
];

let seedPromise: Promise<void> | null = null;

export async function ensureSeedData(): Promise<void> {
  if (seedPromise) return seedPromise;

  seedPromise = (async () => {
    try {
      const existingProducts = await getDocs(query(collection(db, 'products'), limit(1)));
      const existingCustomers = await getDocs(
        query(collection(db, 'customers'), where('isDemo', '==', true), limit(1))
      );

      if (!existingProducts.empty && !existingCustomers.empty) {
        return;
      }

      // Batch 1: Products & Customers (must exist in Firestore before orders reference customerId)
      const batch1 = writeBatch(db);

      if (existingProducts.empty) {
        for (const prod of INITIAL_PRODUCTS) {
          const ref = doc(db, 'products', prod.id);
          batch1.set(ref, {
            ...prod,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      if (existingCustomers.empty) {
        for (const cust of INITIAL_CUSTOMERS) {
          const ref = doc(db, 'customers', cust.id);
          batch1.set(ref, {
            ...cust,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        }
      }

      await batch1.commit();

      if (existingCustomers.empty) {
        // Batch 2: Create sample orders referencing committed customers
        const order1: Omit<Order, 'createdAt' | 'updatedAt'> = {
          id: 'ord_seed_01',
          orderNumber: 'NK-2026-1001',
          customerId: 'cust_demo_sari',
          customerName: 'Sari Kusuma (Demo)',
          customerEmail: 'sari.demo@nusakarya.test',
          customerPhone: '0812-0000-2002',
          shippingAddress: 'Jl. Dago Pakar Barat No. 19, Coblong, Bandung 40198',
          shippingCity: 'Bandung',
          paymentMethod: 'Transfer Bank BCA',
          items: [
            {
              productId: 'prod_05',
              productName: 'Meja Makan Jati Solid 6-Seater',
              category: 'Ruang Makan',
              price: 11500000,
              quantity: 1,
              subtotal: 11500000,
              imageKey: '/src/assets/images/prod_dining_table_1796098754274.jpg',
            },
            {
              productId: 'prod_06',
              productName: 'Kursi Makan Lengkung Walnut & Kulit',
              category: 'Ruang Makan',
              price: 2450000,
              quantity: 2,
              subtotal: 4900000,
              imageKey: '/src/assets/images/prod_dining_chair_1796098754239.jpg',
            },
          ],
          subtotal: 16400000,
          shippingFee: 0,
          totalAmount: 16400000,
          status: 'Menunggu Pembayaran',
          paymentStatus: 'Belum Bayar',
          notes: 'Mohon dikirim akhir pekan pagi.',
          isDemo: true,
        };

        const order2: Omit<Order, 'createdAt' | 'updatedAt'> = {
          id: 'ord_seed_02',
          orderNumber: 'NK-2026-1002',
          customerId: 'cust_demo_budi',
          customerName: 'Budi Santoso (Demo)',
          customerEmail: 'budi.demo@nusakarya.test',
          customerPhone: '0813-0000-3003',
          shippingAddress: 'Perumahan CitraLand Blok G-12, Sambikerep, Surabaya 60217',
          shippingCity: 'Surabaya',
          paymentMethod: 'Transfer Bank Mandiri',
          items: [
            {
              productId: 'prod_02',
              productName: 'Kursi Santai Jati & Rotan Ubud',
              category: 'Ruang Tamu',
              price: 4650000,
              quantity: 1,
              subtotal: 4650000,
              imageKey: '/src/assets/images/prod_armchair_rotan_1796098754671.jpg',
            },
          ],
          subtotal: 4650000,
          shippingFee: 250000,
          totalAmount: 4900000,
          status: 'Menunggu Pembayaran',
          paymentStatus: 'Belum Bayar',
          notes: 'Packing kayu standar ekspedisi luar kota.',
          isDemo: true,
        };

        const batch2 = writeBatch(db);
        batch2.set(doc(db, 'orders', order1.id), {
          ...order1,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        batch2.set(doc(db, 'orders', order2.id), {
          ...order2,
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        await batch2.commit();

        // Batch 3: Create sample payment proofs (referencing committed orders) & transition order statuses
        const batch3 = writeBatch(db);

        const proof1Image = generateDemoReceiptImage({
          orderNumber: 'NK-2026-1001',
          bankName: 'BCA',
          accountHolder: 'Sari Kusuma',
          amount: 16400000,
          referenceCode: 'BCA-DEMO-884120',
          transferDate: '29 Nov 2026',
        });

        const proof2Image = generateDemoReceiptImage({
          orderNumber: 'NK-2026-1002',
          bankName: 'Mandiri',
          accountHolder: 'Budi Santoso',
          amount: 4900000,
          referenceCode: 'MDR-DEMO-992014',
          transferDate: '30 Nov 2026',
        });

        batch3.set(doc(db, 'paymentProofs', 'proof_seed_01'), {
          id: 'proof_seed_01',
          orderId: 'ord_seed_01',
          orderNumber: 'NK-2026-1001',
          customerId: 'cust_demo_sari',
          customerName: 'Sari Kusuma (Demo)',
          bankName: 'BCA',
          accountHolder: 'Sari Kusuma',
          transferAmount: 16400000,
          transferDate: '29 Nov 2026',
          referenceCode: 'BCA-DEMO-884120',
          proofImageData: proof1Image,
          status: 'Menunggu Approval',
          reviewedBy: '',
          reviewNote: '',
          isDemo: true,
          createdAt: serverTimestamp(),
          reviewedAt: serverTimestamp(),
        });

        batch3.set(doc(db, 'paymentProofs', 'proof_seed_02'), {
          id: 'proof_seed_02',
          orderId: 'ord_seed_02',
          orderNumber: 'NK-2026-1002',
          customerId: 'cust_demo_budi',
          customerName: 'Budi Santoso (Demo)',
          bankName: 'Mandiri',
          accountHolder: 'Budi Santoso',
          transferAmount: 4900000,
          transferDate: '30 Nov 2026',
          referenceCode: 'MDR-DEMO-992014',
          proofImageData: proof2Image,
          status: 'Menunggu Approval',
          reviewedBy: '',
          reviewNote: '',
          isDemo: true,
          createdAt: serverTimestamp(),
          reviewedAt: serverTimestamp(),
        });

        batch3.update(doc(db, 'orders', 'ord_seed_01'), {
          status: 'Selesai',
          paymentStatus: 'Disetujui',
          updatedAt: serverTimestamp(),
        });

        batch3.update(doc(db, 'orders', 'ord_seed_02'), {
          status: 'Menunggu Verifikasi',
          paymentStatus: 'Menunggu Approval',
          updatedAt: serverTimestamp(),
        });

        await batch3.commit();

        // Batch 4: Mark proof_seed_01 as Disetujui
        const batch4 = writeBatch(db);
        batch4.update(doc(db, 'paymentProofs', 'proof_seed_01'), {
          status: 'Disetujui',
          reviewedBy: 'Raka Pratama (Admin Demo)',
          reviewNote: 'Mutasi BCA terverifikasi sesuai nominal.',
          reviewedAt: serverTimestamp(),
        });
        await batch4.commit();
      }
    } catch (error) {
      seedPromise = null;
      handleFirestoreError(error, OperationType.WRITE, 'products/seed');
    }
  })();

  return seedPromise;
}
