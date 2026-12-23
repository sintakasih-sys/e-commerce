import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Instagram, MessageCircle, Mail, MapPin } from 'lucide-react';

const PAYMENT_BADGES = ['QRIS', 'BCA', 'Mandiri', 'BNI', 'BRI', 'GoPay', 'OVO', 'DANA'];

const Footer = () => {
  return (
    <footer id="footer-contact" className="bg-espresso text-blush-soft mt-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          {/* Brand Column */}
          <div className="space-y-3">
            <Link to="/" className="inline-flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-white/10 border border-white/15 flex items-center justify-center">
                <ShieldCheck className="w-5 h-5 text-rose-muted" />
              </div>
              <span className="font-serif text-2xl font-bold text-white tracking-tight">
                Lemari<span className="text-rose-muted italic">Ori</span>
              </span>
            </Link>
            <p className="font-serif italic text-sm text-blush">
              “Tangan Kedua, Dijamin Asli.”
            </p>
            <p className="text-xs text-blush-soft/80 leading-relaxed">
              Koleksi Preloved Original, Dana Aman 100%. Setiap transaksi dilindungi sistem Escrow
              mandiri—terbukti palsu, uang kembali utuh ke dompet Anda dan bebas ditarik langsung
              tanpa persetujuan penjual.
            </p>
          </div>

          {/* Tautan Cepat */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white mb-4">
              Jelajahi & Layanan
            </h4>
            <ul className="space-y-2.5 text-xs text-blush-soft/85">
              <li>
                <Link to="/escrow-guide" className="hover:text-white transition-colors">
                  Tentang Kami & Standar Legit Check
                </Link>
              </li>
              <li>
                <Link to="/escrow-guide" className="hover:text-white transition-colors">
                  Aturan Escrow & Proteksi 3×24 Jam
                </Link>
              </li>
              <li>
                <Link to="/wallet" className="hover:text-white transition-colors">
                  Tarik Saldo Refund Mandiri
                </Link>
              </li>
              <li>
                <Link to="/disputes" className="hover:text-white transition-colors">
                  Pusat Bantuan & Sengketa Barang Palsu
                </Link>
              </li>
              <li>
                <Link
                  to="/auth?mode=register&role=seller"
                  className="hover:text-white transition-colors"
                >
                  Cara Jual Preloved Original
                </Link>
              </li>
            </ul>
          </div>

          {/* Kategori Populer */}
          <div>
            <h4 className="font-serif text-base font-semibold text-white mb-4">
              Kurasi Terpopuler
            </h4>
            <ul className="space-y-2.5 text-xs text-blush-soft/85">
              <li>
                <Link
                  to="/products?category=jaket-outerwear"
                  className="hover:text-white transition-colors"
                >
                  Jaket Vintage & Outerwear
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=sneakers"
                  className="hover:text-white transition-colors"
                >
                  Sneakers Terverifikasi
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=denim-celana"
                  className="hover:text-white transition-colors"
                >
                  Selvedge Denim & Celana
                </Link>
              </li>
              <li>
                <Link
                  to="/products?category=brand-mewah"
                  className="hover:text-white transition-colors"
                >
                  Tas & Koleksi Brand Mewah
                </Link>
              </li>
            </ul>
          </div>

          {/* Kontak & Sosial */}
          <div className="space-y-3 text-xs text-blush-soft/85">
            <h4 className="font-serif text-base font-semibold text-white mb-4">
              Hubungi Kurator Kami
            </h4>
            <p className="flex items-start gap-2">
              <MapPin className="w-4 h-4 text-rose-muted shrink-0 mt-0.5" />
              <span>Atelier Kurasi LemariOri, Jl. Cikini Raya No. 78, Menteng, Jakarta Pusat</span>
            </p>
            <p className="flex items-center gap-2">
              <MessageCircle className="w-4 h-4 text-rose-muted shrink-0" />
              <span>WhatsApp CS: +62 812-0000-1234 (08.00–22.00 WIB)</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-rose-muted shrink-0" />
              <span>kurator@lemariori.id</span>
            </p>

            <div className="flex items-center gap-2.5 pt-2">
              <a
                href="#instagram"
                onClick={(e) => e.preventDefault()}
                aria-label="Instagram LemariOri"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-dusty flex items-center justify-center transition-colors"
              >
                <Instagram className="w-4 h-4 text-blush-soft" />
              </a>
              <a
                href="#whatsapp"
                onClick={(e) => e.preventDefault()}
                aria-label="WhatsApp LemariOri"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-dusty flex items-center justify-center transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-blush-soft" />
              </a>
              <a
                href="#email"
                onClick={(e) => e.preventDefault()}
                aria-label="Email LemariOri"
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-rose-dusty flex items-center justify-center transition-colors"
              >
                <Mail className="w-4 h-4 text-blush-soft" />
              </a>
            </div>
          </div>
        </div>

        {/* Metode Pembayaran Escrow Indonesia */}
        <div className="pt-8 flex flex-col lg:flex-row items-center justify-between gap-4">
          <p className="text-xs text-blush-soft/70">
            © {new Date().getFullYear()} LemariOri Indonesia. Hak cipta dilindungi. Seluruh dana
            transaksi dijamin Escrow.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <span className="text-[11px] text-blush-soft/75 mr-1">Metode Escrow & Refund:</span>
            {PAYMENT_BADGES.map((method) => (
              <span
                key={method}
                className="px-2.5 py-1 rounded-md bg-white/10 border border-white/15 text-[11px] font-semibold tracking-wide text-blush-soft"
              >
                {method}
              </span>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
