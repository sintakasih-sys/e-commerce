import React from 'react';
import { Link } from 'react-router-dom';
import {
  Lock,
  ShieldCheck,
  SearchCheck,
  Wallet,
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
} from 'lucide-react';

const EscrowGuide = () => {
  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-10 space-y-10">
      {/* Hero Panduan */}
      <div className="rounded-3xl bg-gradient-to-br from-blush-soft via-cream to-white border border-hairline p-8 sm:p-12 text-center space-y-4 shadow-editorial">
        <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-blush text-rose-dusty text-xs font-bold tracking-widest uppercase">
          <ShieldCheck className="w-4 h-4" />
          Standar Keamanan LemariOri
        </span>
        <h1 className="font-serif text-3xl sm:text-4xl font-bold text-charcoal leading-tight">
          Cara Kerja Escrow & Jaminan Refund Mandiri 100%
        </h1>
        <p className="text-xs sm:text-sm text-charcoal-muted max-w-2xl mx-auto leading-relaxed">
          Di LemariOri, Anda tidak pernah perlu khawatir tertipu barang KW atau mirror. Uang Anda
          tidak pernah langsung masuk ke penjual, melainkan dijaga sepenuhnya oleh sistem Escrow
          independen kami.
        </p>
      </div>

      {/* 4 Tahap Perlindungan */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {[
          {
            icon: SearchCheck,
            badge: 'Tahap 1 · Pra-Katalog',
            title: 'Wajib Foto Tag & Kurasi Legit Check',
            desc: 'Setiap penjual wajib melampirkan foto makro Brand Tag, Wash Tag, Detail Jahitan, dan Kode Seri. Kurator kami memberi skor keaslian (0–100) sebelum produk diberi lencana VERIFIED · ASLI.',
          },
          {
            icon: Lock,
            badge: 'Tahap 2 · Saat Pembayaran',
            title: 'Uang Ditahan 100% di Rekening Escrow',
            desc: 'Begitu Anda membayar via QRIS, Virtual Account, atau E-Wallet, saldo penjual tetap Rp 0. Dana disimpan aman di dalam brankas Escrow aplikasi LemariOri.',
          },
          {
            icon: AlertTriangle,
            badge: 'Tahap 3 · Masa Inspeksi 3×24 Jam',
            title: 'Pembekuan Otomatis Jika Terindikasi Palsu',
            desc: 'Sejak paket berstatus Tiba (Delivered), Anda memiliki waktu 3×24 jam untuk memeriksa fisik barang. Menekan tombol Ajukan Sengketa seketika membekukan dana (Frozen Dispute) tanpa bisa diintervensi penjual.',
          },
          {
            icon: Wallet,
            badge: 'Tahap 4 · Hak Mutlak Pembeli',
            title: 'Refund 100% & Tarik Langsung Tanpa Izin Penjual',
            desc: 'Saat kurator memvonis barang terbukti palsu (Confirmed Fake), 100% dana otomatis masuk ke Saldo Dompet Anda dan bisa langsung ditarik ke BCA, Mandiri, BNI, BRI, GoPay, OVO, atau DANA pribadi Anda.',
          },
        ].map((step) => {
          const Icon = step.icon;
          return (
            <div
              key={step.title}
              className="bg-white rounded-3xl border border-hairline p-7 space-y-3 shadow-editorial"
            >
              <div className="flex items-center justify-between">
                <span className="px-3 py-1 rounded-full bg-blush-soft text-rose-dusty text-[11px] font-bold">
                  {step.badge}
                </span>
                <div className="w-10 h-10 rounded-2xl bg-cream border border-hairline flex items-center justify-center">
                  <Icon className="w-5 h-5 text-rose-dusty" />
                </div>
              </div>
              <h2 className="font-serif text-xl font-bold text-charcoal">{step.title}</h2>
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">{step.desc}</p>
            </div>
          );
        })}
      </div>

      {/* Kebijakan Tegas Anti-Seller Nakal */}
      <div className="rounded-3xl bg-espresso text-blush-soft p-8 sm:p-10 flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
        <div className="space-y-2 max-w-2xl">
          <span className="text-[11px] font-bold uppercase tracking-widest text-rose-muted">
            Zero-Tolerance Policy
          </span>
          <h3 className="font-serif text-2xl font-bold text-white">
            Penalti Strike & Pemblokiran Otomatis Penjual Barang Palsu
          </h3>
          <p className="text-xs sm:text-sm text-blush-soft/85 leading-relaxed">
            Setiap produk yang terbukti palsu menambah catatan pelanggaran (Fake Strike) pada akun
            penjual. Penjual yang mencapai 2 pelanggaran otomatis dibekukan permanen dan seluruh
            etalase produknya disembunyikan dari katalog publik LemariOri.
          </p>
          <div className="pt-2 flex flex-wrap gap-4 text-xs text-blush">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-rose-muted" />
              Audit Ledger Transparan
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-rose-muted" />
              Anti Double-Refund & Anti Manipulasi Harga
            </span>
          </div>
        </div>

        <Link
          to="/products"
          className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-7 py-3.5 rounded-full inline-flex items-center gap-2 shrink-0 shadow-md"
        >
          <span>Mulai Belanja Aman</span>
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
};

export default EscrowGuide;
