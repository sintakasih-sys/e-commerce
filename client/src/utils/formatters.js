export const formatRupiah = (amount) => {
  const num = Math.round(Number(amount) || 0);
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(num);
};

export const formatDateID = (dateInput, withTime = false) => {
  if (!dateInput) return '-';
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return '-';
  return date.toLocaleDateString('id-ID', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit' } : {}),
  });
};

export const ORDER_STATUS_META = {
  paid_in_escrow: {
    label: 'Dana Ditahan di Escrow',
    tone: 'amber',
    desc: 'Pembayaran diterima 100% di Escrow LemariOri, menunggu pengiriman penjual.',
  },
  verifying: {
    label: 'Pemeriksaan Kurator',
    tone: 'amber',
    desc: 'Produk sedang dalam pengecekan silang keaslian pra-kirim.',
  },
  verified_shipping: {
    label: 'Lolos Verifikasi · Siap Kirim',
    tone: 'sage',
    desc: 'Lolos kurasi awal, siap diserahkan ke ekspedisi.',
  },
  in_transit: {
    label: 'Dalam Pengiriman',
    tone: 'amber',
    desc: 'Paket sedang dalam perjalanan menuju alamat Anda. Dana tetap aman di Escrow.',
  },
  delivered: {
    label: 'Tiba · Masa Inspeksi 3 Hari',
    tone: 'amber',
    desc: 'Silakan periksa keaslian produk (3×24 jam) sebelum dana dilepas ke penjual.',
  },
  completed: {
    label: 'Selesai · Terverifikasi Asli',
    tone: 'sage',
    desc: 'Pembeli mengonfirmasi produk asli. Dana Escrow telah diteruskan ke penjual.',
  },
  disputed_fake: {
    label: 'Sengketa Barang Palsu (Escrow Dibekukan)',
    tone: 'red',
    desc: 'Dana dibekukan otomatis di Escrow selama pemeriksaan Tim Kurator.',
  },
  refunded_to_buyer: {
    label: '100% Refund ke Dompet Pembeli',
    tone: 'red',
    desc: 'Dana telah dikembalikan utuh ke Saldo Dompet Anda & siap ditarik ke rekening pribadi.',
  },
  cancelled: {
    label: 'Dibatalkan & Dana Dikembalikan',
    tone: 'red',
    desc: 'Pesanan dibatalkan sebelum dikirim dan dana dikembalikan ke dompet pembeli.',
  },
};

export const ESCROW_STATUS_META = {
  held_in_escrow: {
    label: 'Ditahan Aman di Escrow',
    tone: 'amber',
  },
  frozen_dispute: {
    label: 'Dibekukan (Investigasi Palsu)',
    tone: 'red',
  },
  released_to_seller: {
    label: 'Dicairkan ke Penjual',
    tone: 'sage',
  },
  refunded_to_buyer_wallet: {
    label: 'Dikembalikan 100% ke Dompet Pembeli',
    tone: 'sage',
  },
  withdrawn_by_buyer: {
    label: 'Sudah Ditarik ke Rekening Pembeli',
    tone: 'sage',
  },
};

export const AUTHENTICITY_META = {
  verified_authentic: {
    label: 'VERIFIED · ASLI',
    tone: 'sage',
  },
  pending_review: {
    label: 'MENUNGGU LEGIT CHECK',
    tone: 'amber',
  },
  rejected_fake: {
    label: 'DITOLAK · INDIKASI PALSU',
    tone: 'red',
  },
};

export const DISPUTE_REASON_LABELS = {
  fake_item: 'Indikasi Barang Palsu / KW / Mirror',
  wrong_tag: 'Wash Tag / Kode Seri Tidak Sesuai Foto Autentikasi',
  not_as_described: 'Kondisi Fisik / Minus Berbeda Jauh dari Deskripsi',
};

export const WITHDRAWAL_STATUS_META = {
  pending: { label: 'Menunggu Pencairan', tone: 'amber' },
  processed: { label: 'Sedang Diproses Bank', tone: 'amber' },
  completed: { label: 'Dana Cair ke Rekening', tone: 'sage' },
  rejected: { label: 'Ditolak (Saldo Kembali)', tone: 'red' },
};

export const getToneClasses = (tone) => {
  if (tone === 'sage') {
    return 'bg-status-sageBg text-status-sageText border border-[#CBE0CE]';
  }
  if (tone === 'red') {
    return 'bg-status-redBg text-status-redText border border-[#EAC8C7]';
  }
  return 'bg-status-amberBg text-status-amberText border border-[#EFE0BC]';
};
