import React, { useEffect, useState, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  ShieldCheck,
  Truck,
  Lock,
  Wallet,
  ChevronLeft,
  ChevronRight,
  Star,
  Sparkles,
  CheckCircle2,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ProductCard from '../components/ProductCard';
import { handleImageFallback } from '../utils/imageFallback';

const Home = () => {
  const { config, user } = useAuth();
  const { showToast } = useToast();
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loadingProducts, setLoadingProducts] = useState(true);
  const [newsletterEmail, setNewsletterEmail] = useState('');
  const carouselRef = useRef(null);

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        setLoadingProducts(true);
        const { data } = await api.get('/products?verifiedOnly=true&sort=popular');
        setFeaturedProducts((data || []).slice(0, 8));
      } catch {
        setFeaturedProducts([]);
      } finally {
        setLoadingProducts(false);
      }
    };
    loadFeatured();
  }, []);

  const scrollCategories = (dir) => {
    if (!carouselRef.current) return;
    carouselRef.current.scrollBy({
      left: dir === 'left' ? -320 : 320,
      behavior: 'smooth',
    });
  };

  const handleNewsletter = (e) => {
    e.preventDefault();
    if (!newsletterEmail.trim() || !newsletterEmail.includes('@')) {
      showToast('Masukkan alamat email yang valid untuk berlangganan kurasi.', 'warning');
      return;
    }
    showToast('Terima kasih! Anda terdaftar di buletin kurasi preloved LemariOri.');
    setNewsletterEmail('');
  };

  const sellLink =
    user?.userType === 'seller'
      ? '/seller'
      : user?.userType === 'admin'
      ? '/admin'
      : '/auth?mode=register&role=seller';

  return (
    <div className="space-y-14 pb-6">
      {/* 4. SPLIT HERO BANNER */}
      <section className="relative overflow-hidden bg-gradient-to-br from-cream via-cream to-blush-soft border-b border-hairline">
        {/* Aksen Siluet Bunga Organik Tipis di Sudut */}
        <svg
          className="pointer-events-none absolute -top-12 -left-12 w-72 h-72 text-rose-muted/15"
          viewBox="0 0 200 200"
          fill="currentColor"
        >
          <path d="M100 15C115 50 150 65 185 80C150 95 135 130 120 175C95 140 60 125 15 110C55 90 80 55 100 15Z" />
        </svg>
        <svg
          className="pointer-events-none absolute -bottom-16 -right-10 w-96 h-96 text-rose-dusty/10"
          viewBox="0 0 240 240"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.5"
        >
          <circle cx="120" cy="120" r="95" />
          <path d="M120 25 C155 75, 155 165, 120 215 C85 165, 85 75, 120 25 Z" />
          <path d="M25 120 C75 85, 165 85, 215 120 C165 155, 75 155, 25 120 Z" />
        </svg>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 lg:py-16 grid grid-cols-1 lg:grid-cols-12 gap-10 items-center relative z-10">
          {/* Kiri: Editorial Copy */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-blush/80 border border-[#E5CEC6] text-xs font-bold tracking-widest text-rose-dusty uppercase">
              <Sparkles className="w-3.5 h-3.5" />
              <span>KEASLIAN YANG BISA DIPERCAYA</span>
            </div>

            <h1 className="font-serif text-4xl sm:text-5xl lg:text-[54px] font-bold text-charcoal leading-[1.13] tracking-tight">
              Preloved Original,
              <span className="block text-rose-dusty italic font-semibold mt-1">
                Tanpa Risiko Palsu
              </span>
            </h1>

            <p className="text-sm sm:text-base text-charcoal-muted leading-relaxed max-w-xl">
              Koleksi pakaian bekas, jaket vintage, dan sneakers pilihan terkurasi ketat. Dana
              ditahan 100% di Escrow—bisa ditarik langsung jika barang terbukti palsu tanpa
              persetujuan penjual.
            </p>

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/products"
                className="bg-rose-dusty hover:bg-rose-dustyHover text-white font-bold text-xs sm:text-sm tracking-wider px-7 py-3.5 rounded-full inline-flex items-center gap-2 shadow-md transition-all"
              >
                <span>MULAI BELANJA</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                to="/escrow-guide"
                className="bg-white/80 hover:bg-blush-soft text-rose-dusty border border-rose-dusty font-bold text-xs sm:text-sm tracking-wider px-6 py-3.5 rounded-full inline-flex items-center gap-2 transition-all"
              >
                <span>CARA KERJA ESCROW</span>
              </Link>
            </div>

            {/* Lencana Perisai Ceklis Bulat Lembut */}
            <div className="pt-2 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-full bg-status-sageBg border border-[#CBE0CE] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5 text-status-sageText" />
              </div>
              <div className="text-xs text-charcoal-muted leading-snug">
                <strong className="text-charcoal block">
                  Koleksi Preloved Original, Dana Aman 100%.
                </strong>
                Inspeksi mandiri 3×24 jam sejak barang tiba sebelum uang diteruskan ke penjual.
              </div>
            </div>
          </div>

          {/* Kanan: Visual Flatlay / Kurasi Fashion + Stiker Bulat 100% REFUND */}
          <div className="lg:col-span-5 relative">
            <div className="relative mx-auto max-w-md">
              {/* Stiker Bulat Soft Blush 100% REFUND */}
              <div className="absolute -top-5 -right-3 sm:-right-5 z-20 w-24 h-24 sm:w-28 sm:h-28 rounded-full bg-blush border-2 border-rose-muted shadow-lg flex flex-col items-center justify-center text-center p-2 rotate-6">
                <span className="text-[10px] font-bold uppercase tracking-widest text-rose-dusty">
                  Jaminan
                </span>
                <span className="font-serif text-lg sm:text-xl font-bold text-charcoal leading-none my-0.5">
                  100%
                </span>
                <span className="text-[10px] font-extrabold tracking-wider text-charcoal">
                  REFUND
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3.5 bg-white/80 backdrop-blur-sm p-3.5 rounded-3xl border border-hairline shadow-editorial">
                <div className="col-span-2 aspect-[16/10] rounded-2xl overflow-hidden bg-cream relative">
                  <img
                    src={
                      config?.bannerUrl ||
                      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=900&q=80'
                    }
                    alt="Kurasi Pakaian Preloved Original LemariOri"
                    onError={(e) => handleImageFallback(e, 'Jaket & Outerwear')}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2.5 left-2.5 bg-white/90 backdrop-blur px-3 py-1 rounded-full text-[11px] font-semibold text-charcoal">
                    Kurasi Outerwear & Knitwear
                  </span>
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden bg-cream relative">
                  <img
                    src="https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80"
                    alt="Sneakers Original Terkurasi"
                    onError={(e) => handleImageFallback(e, 'sneakers')}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 bg-blush/95 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-charcoal">
                    Sneakers Legit
                  </span>
                </div>
                <div className="aspect-square rounded-2xl overflow-hidden bg-cream relative">
                  <img
                    src="https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80"
                    alt="Tas & Denim Vintage"
                    onError={(e) => handleImageFallback(e, 'brand-mewah')}
                    className="w-full h-full object-cover"
                  />
                  <span className="absolute bottom-2 left-2 bg-blush/95 px-2.5 py-0.5 rounded-full text-[10px] font-bold text-charcoal">
                    Archive & Luxury
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. STRIP 4 KEUNGGULAN CEPAT */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 -mt-6 relative z-20">
        <div className="bg-white rounded-2xl border border-hairline shadow-editorial p-5 sm:p-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {[
            {
              icon: ShieldCheck,
              title: 'Lolos Legit Check',
              desc: 'Kurasi ketat tag, font seri & jahitan',
            },
            {
              icon: Truck,
              title: 'Gratis Ongkir Terproteksi',
              desc: 'Minimal belanja Rp 500rb se-Indonesia',
            },
            {
              icon: Lock,
              title: 'Pembayaran Escrow',
              desc: 'Dana ditahan 100% aman di aplikasi',
            },
            {
              icon: Wallet,
              title: 'Tarik Dana Langsung',
              desc: 'Refund mandiri jika terbukti palsu',
            },
          ].map((feat) => {
            const Icon = feat.icon;
            return (
              <div key={feat.title} className="flex items-center gap-3.5">
                <div className="w-11 h-11 rounded-2xl bg-blush-soft border border-hairline flex items-center justify-center shrink-0">
                  <Icon className="w-5 h-5 text-rose-dusty" strokeWidth={1.8} />
                </div>
                <div>
                  <h3 className="font-sans text-sm font-bold text-charcoal">{feat.title}</h3>
                  <p className="text-xs text-charcoal-muted mt-0.5">{feat.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 6. PILIH BERDASARKAN KATEGORI */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
              Eksplorasi Lemari
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
              Pilih Berdasarkan Kategori
            </h2>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => scrollCategories('left')}
              aria-label="Geser kategori ke kiri"
              className="w-9 h-9 rounded-full bg-white border border-hairline hover:border-rose-dusty hover:text-rose-dusty flex items-center justify-center transition-colors"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => scrollCategories('right')}
              aria-label="Geser kategori ke kanan"
              className="w-9 h-9 rounded-full bg-white border border-hairline hover:border-rose-dusty hover:text-rose-dusty flex items-center justify-center transition-colors"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>

        <div
          ref={carouselRef}
          className="flex gap-4 overflow-x-auto no-scrollbar pb-2 scroll-smooth"
        >
          {(config?.categories || []).map((cat) => (
            <Link
              key={cat.slug}
              to={`/products?category=${cat.slug}`}
              className="group shrink-0 w-40 sm:w-44 bg-white rounded-2xl border border-hairline p-3 hover:border-rose-muted hover:shadow-cardHover transition-all text-center"
            >
              <div className="aspect-square rounded-xl overflow-hidden bg-cream mb-3">
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  onError={(e) => handleImageFallback(e, cat.name)}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  loading="lazy"
                />
              </div>
              <h3 className="text-xs sm:text-sm font-semibold text-charcoal group-hover:text-rose-dusty transition-colors">
                {cat.name}
              </h3>
              <span className="text-[11px] text-charcoal-muted">Lihat Koleksi →</span>
            </Link>
          ))}
        </div>
      </section>

      {/* 7. DUAL SPLIT PROMO BANNER */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Kiri: Lebar, Gradient Hangat Muted Rose #BA8E80 -> #A67B6E */}
          <div className="lg:col-span-7 relative overflow-hidden rounded-3xl bg-gradient-to-r from-rose-promoStart to-rose-promoEnd text-white p-7 sm:p-9 flex flex-col justify-between shadow-editorial">
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-3 max-w-lg">
                <span className="inline-block text-[11px] font-bold uppercase tracking-widest text-blush-soft/95">
                  JAMINAN ANTI-BARANG-PALSU
                </span>
                <h2 className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
                  {config?.promoBannerTitle || 'Uang Ditahan di Escrow'}
                </h2>
                <p className="text-xs sm:text-sm text-white/90 leading-relaxed">
                  {config?.promoBannerSubtitle ||
                    'Terbukti palsu? Dana langsung kembali ke dompet Anda & ditarik mandiri tanpa persetujuan penjual'}
                </p>
              </div>

              {/* Stiker Bulat Soft Blush 100% REFUND */}
              <div className="hidden sm:flex shrink-0 w-24 h-24 rounded-full bg-blush text-charcoal border-2 border-white/60 flex-col items-center justify-center text-center shadow-md">
                <span className="font-serif text-lg font-bold leading-none">100%</span>
                <span className="text-[10px] font-extrabold tracking-wider mt-0.5">REFUND</span>
              </div>
            </div>

            <div className="pt-6">
              <Link
                to="/escrow-guide"
                className="inline-flex items-center gap-2 bg-white hover:bg-blush-soft text-charcoal text-xs font-bold px-5 py-3 rounded-full transition-colors shadow-sm"
              >
                <span>Pelajari Aturan Escrow</span>
                <ArrowRight className="w-3.5 h-3.5 text-rose-dusty" />
              </Link>
            </div>
          </div>

          {/* Kanan: Kartu Soft Blush #F6ECE8 */}
          <div className="lg:col-span-5 rounded-3xl bg-blush-soft border border-hairline p-7 sm:p-9 flex flex-col justify-between">
            <div className="space-y-3">
              <span className="inline-block px-3 py-1 rounded-full bg-white text-rose-dusty text-[11px] font-bold tracking-wider">
                KOMUNITAS SELLER TERVERIFIKASI
              </span>
              <h2 className="font-serif text-2xl sm:text-[26px] font-bold text-charcoal leading-snug">
                Punya Preloved Original? Jual di LemariOri
              </h2>
              <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
                Verifikasi cepat 24 jam & dana aman. Pembeli lebih percaya berbelanja koleksi
                berharga tinggi karena lencana lolos Legit Check.
              </p>
            </div>

            <div className="pt-6">
              <Link
                to={sellLink}
                className="inline-flex items-center gap-2 bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-6 py-3 rounded-full transition-colors shadow-sm"
              >
                <span>Mulai Jual Sekarang</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* 8. BARIS PRODUK — "KURASI PILIHAN HARI INI" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-end justify-between gap-4 mb-6">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
              100% Lolos Pemeriksaan Tag & Jahitan
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
              Kurasi Pilihan Hari Ini
            </h2>
          </div>
          <Link
            to="/products"
            className="text-xs sm:text-sm font-semibold text-rose-dusty hover:text-rose-dustyHover inline-flex items-center gap-1 shrink-0"
          >
            <span>Lihat Semua</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>

        {loadingProducts ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {[1, 2, 3, 4].map((n) => (
              <div
                key={n}
                className="bg-white rounded-2xl border border-hairline p-4 h-96 animate-pulse flex flex-col justify-between"
              >
                <div className="bg-cream rounded-xl h-56" />
                <div className="space-y-2">
                  <div className="h-4 bg-cream rounded w-2/3" />
                  <div className="h-3 bg-cream rounded w-1/2" />
                  <div className="h-9 bg-blush-soft rounded-full mt-2" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {featuredProducts.map((product) => (
              <ProductCard key={product._id} product={product} />
            ))}
          </div>
        )}
      </section>

      {/* 9. ALUR "CARA KERJA ESCROW & REFUND MANDIRI" */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-3xl bg-blush-soft/80 border border-hairline p-7 sm:p-10">
          <div className="text-center max-w-2xl mx-auto mb-8">
            <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
              Transparan & Tanpa Drama Penjual
            </span>
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
              Cara Kerja Escrow & Refund Mandiri
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5 items-center">
            {[
              {
                num: '1. Bayar ke Escrow',
                badge: 'Dana Ditahan',
                desc: 'Uang pembayaran Anda disimpan 100% di rekening Escrow LemariOri, bukan masuk ke penjual.',
              },
              {
                num: '2. Periksa Keaslian',
                badge: '3 Hari Inspeksi',
                desc: 'Saat paket tiba, Anda punya waktu 3×24 jam memeriksa tag, bahan, jahitan, dan kelengkapan.',
              },
              {
                num: '3. Tarik Dana Langsung Jika Palsu',
                badge: 'Refund Mandiri Tanpa Penjual',
                desc: 'Terbukti palsu? Dana otomatis kembali ke Dompet Anda & langsung ditarik ke bank/e-wallet pribadi.',
              },
            ].map((step, index) => (
              <div key={step.num} className="relative flex items-center gap-3">
                <div className="flex-1 bg-white rounded-2xl border border-hairline p-6 shadow-sm">
                  <span className="inline-block px-3 py-1 rounded-full bg-blush text-rose-dusty text-[11px] font-bold mb-3">
                    {step.badge}
                  </span>
                  <h3 className="font-serif text-lg font-bold text-charcoal mb-1.5">{step.num}</h3>
                  <p className="text-xs text-charcoal-muted leading-relaxed">{step.desc}</p>
                </div>
                {index < 2 && (
                  <ArrowRight className="hidden md:block w-5 h-5 text-rose-dusty shrink-0" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 10. BUKTI SOSIAL & NEWSLETTER (3 KOLOM) */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Kolom 1: 50K+ Transaksi Aman Terverifikasi */}
          <div className="bg-white rounded-3xl border border-hairline p-7 flex flex-col justify-between shadow-editorial">
            <div>
              <div className="flex items-center gap-1 mb-3">
                {[1, 2, 3, 4, 5].map((i) => (
                  <Star key={i} className="w-4 h-4 fill-gold-warm text-gold-warm" />
                ))}
                <span className="text-xs font-bold text-charcoal ml-1.5">4.96 / 5.0</span>
              </div>
              <h3 className="font-serif text-2xl font-bold text-charcoal">
                50K+ Transaksi Aman Terverifikasi
              </h3>
              <p className="text-xs text-charcoal-muted mt-2 leading-relaxed">
                Dipercaya kolektor streetwear, pecinta arsip vintage, dan pembeli luxury preloved di
                seluruh Indonesia.
              </p>
            </div>

            <div className="flex items-center gap-3 pt-6">
              <div className="flex -space-x-2.5">
                {['BS', 'SW', 'RA', 'DN'].map((init, idx) => (
                  <div
                    key={init}
                    className={`w-9 h-9 rounded-full border-2 border-white flex items-center justify-center text-xs font-bold ${
                      idx % 2 === 0
                        ? 'bg-rose-dusty text-white'
                        : 'bg-blush text-charcoal'
                    }`}
                  >
                    {init}
                  </div>
                ))}
                <div className="w-9 h-9 rounded-full border-2 border-white bg-espresso text-blush-soft flex items-center justify-center text-xs font-bold">
                  +5K
                </div>
              </div>
              <span className="text-xs font-semibold text-charcoal-muted">
                Pembeli Aktif Terlindungi
              </span>
            </div>
          </div>

          {/* Kolom 2: Kartu Kutipan Testimoni Pembeli (#F6ECE8) */}
          <div className="bg-blush-soft rounded-3xl border border-hairline p-7 flex flex-col justify-between">
            <p className="font-serif italic text-base text-charcoal leading-relaxed">
              “Pernah dapat sneakers yang tag-nya meragukan, saya klaim sengketa di LemariOri.
              Besoknya divonis palsu oleh kurator dan uang Rp 1,45 juta langsung masuk ke dompet
              saya, tinggal tarik ke BCA tanpa perlu debat sama penjual!”
            </p>
            <div className="flex items-center justify-between pt-5 mt-4 border-t border-hairline">
              <div>
                <p className="text-xs font-bold text-charcoal">Nadia Kusumawardhani</p>
                <p className="text-[11px] text-charcoal-muted">Kolektor Preloved · Jakarta Selatan</p>
              </div>
              <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-status-sageText bg-status-sageBg px-2.5 py-1 rounded-full">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Refund Terbukti
              </span>
            </div>
          </div>

          {/* Kolom 3: Kotak Langganan Email */}
          <div className="bg-white rounded-3xl border border-hairline p-7 flex flex-col justify-between shadow-editorial">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
                Kabar Kurasi Mingguan
              </span>
              <h3 className="font-serif text-xl font-bold text-charcoal mt-1">
                Dapatkan Koleksi Preloved Terbaik
              </h3>
              <p className="text-xs text-charcoal-muted mt-2 leading-relaxed">
                Jadilah yang pertama tahu saat jaket Carhartt langka, tas Coach vintage, atau
                sneakers kurasi baru lolos Legit Check.
              </p>
            </div>

            <form onSubmit={handleNewsletter} className="pt-5 space-y-2.5">
              <div className="flex items-center gap-2 bg-cream rounded-full border border-hairline p-1.5">
                <input
                  type="email"
                  value={newsletterEmail}
                  onChange={(e) => setNewsletterEmail(e.target.value)}
                  placeholder="Alamat email Anda..."
                  className="flex-1 bg-white rounded-full px-4 py-2 text-xs text-charcoal focus:outline-none"
                />
                <button
                  type="submit"
                  className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-5 py-2 rounded-full transition-colors shrink-0"
                >
                  DAFTAR
                </button>
              </div>
              <p className="text-[11px] text-charcoal-muted px-2">
                Bebas spam. Hanya kurasi terverifikasi asli setiap pekan.
              </p>
            </form>
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
