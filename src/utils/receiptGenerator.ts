import { Timestamp } from 'firebase/firestore';
import { Order } from '../types';

export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatTimestamp(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') {
    return 'Baru saja';
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(ts.toDate());
}

export function formatDateShort(ts?: Timestamp | null): string {
  if (!ts || typeof ts.toDate !== 'function') {
    return 'Hari ini';
  }
  return new Intl.DateTimeFormat('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(ts.toDate());
}

export async function compressReceiptImage(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Gagal membaca berkas gambar.'));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error('Format gambar tidak valid.'));
      img.onload = () => {
        const maxWidth = 720;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas tidak tersedia.'));
          return;
        }
        ctx.fillStyle = '#FFFFFF';
        ctx.fillRect(0, 0, width, height);
        ctx.drawImage(img, 0, 0, width, height);

        let quality = 0.75;
        let dataUrl = canvas.toDataURL('image/jpeg', quality);
        while (dataUrl.length > 380000 && quality > 0.35) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL('image/jpeg', quality);
        }
        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}

export function generateDemoReceiptImage(params: {
  orderNumber: string;
  bankName: string;
  accountHolder: string;
  amount: number;
  referenceCode: string;
  transferDate: string;
}): string {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 460;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    return 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==';
  }

  // Crisp thermal/digital bank transfer receipt background
  ctx.fillStyle = '#FAF9F6';
  ctx.fillRect(0, 0, 640, 460);

  ctx.fillStyle = '#FFFFFF';
  ctx.strokeStyle = '#DDD7CC';
  ctx.lineWidth = 2;
  ctx.fillRect(32, 28, 576, 404);
  ctx.strokeRect(32, 28, 576, 404);

  // Header strip
  ctx.fillStyle = '#1F1D1A';
  ctx.fillRect(32, 28, 576, 68);

  ctx.fillStyle = '#FAF9F6';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillText('BUKTI TRANSFER BANK (CONTOH DEMO)', 56, 62);
  ctx.font = '13px monospace';
  ctx.fillStyle = '#D6CEC0';
  ctx.fillText(`REF: ${params.referenceCode}`, 56, 82);

  // Status line
  ctx.fillStyle = '#1E5B3A';
  ctx.font = 'bold 15px sans-serif';
  ctx.fillText('TRANSAKSI BERHASIL', 56, 130);

  ctx.strokeStyle = '#ECE7DF';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(56, 146);
  ctx.lineTo(584, 146);
  ctx.stroke();

  const rows: [string, string][] = [
    ['Tanggal Transaksi', params.transferDate],
    ['Bank Pengirim', params.bankName],
    ['Nama Pengirim', params.accountHolder],
    ['Rekening Tujuan', 'NusaKarya Living Studio (Demo)'],
    ['Nomor Pesanan', params.orderNumber],
    ['Nominal Transfer', formatRupiah(params.amount)],
  ];

  let y = 182;
  rows.forEach(([label, val], idx) => {
    ctx.fillStyle = '#736B60';
    ctx.font = '14px sans-serif';
    ctx.fillText(label, 56, y);

    ctx.fillStyle = idx === rows.length - 1 ? '#1F1D1A' : '#2C2823';
    ctx.font = idx === rows.length - 1 ? 'bold 17px monospace' : '600 14px sans-serif';
    const textWidth = ctx.measureText(val).width;
    ctx.fillText(val, 584 - textWidth, y);
    y += 38;
  });

  ctx.fillStyle = '#8A8175';
  ctx.font = '12px sans-serif';
  ctx.fillText('Dokumen simulasi latihan aplikasi NusaKarya Living Marketplace.', 56, 412);

  return canvas.toDataURL('image/jpeg', 0.85);
}

export function exportSalesCsv(orders: Order[]): void {
  const headers = [
    'Nomor Order',
    'Tanggal',
    'Nama Pelanggan',
    'Email Demo',
    'Kota Tujuan',
    'Metode Bayar',
    'Status Order',
    'Status Pembayaran',
    'Subtotal (IDR)',
    'Ongkir (IDR)',
    'Total (IDR)',
  ];

  const escape = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;

  const lines = orders.map((o) =>
    [
      o.orderNumber,
      formatDateShort(o.createdAt),
      o.customerName,
      o.customerEmail,
      o.shippingCity,
      o.paymentMethod,
      o.status,
      o.paymentStatus,
      o.subtotal,
      o.shippingFee,
      o.totalAmount,
    ]
      .map(escape)
      .join(',')
  );

  const csvContent = '\uFEFF' + [headers.map(escape).join(','), ...lines].join('\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `laporan-sales-nusakarya-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
