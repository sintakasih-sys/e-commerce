import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Search,
  ShoppingBag,
  ShieldCheck,
  Wallet,
  User,
  LogOut,
  Scale,
  LayoutDashboard,
  ChevronDown,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { formatRupiah } from '../utils/formatters';

const Header = () => {
  const { user, config, logout } = useAuth();
  const { totalCount, summary } = useCart();
  const navigate = useNavigate();

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [menuOpen, setMenuOpen] = useState(false);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (searchQuery.trim()) params.set('search', searchQuery.trim());
    if (selectedCategory && selectedCategory !== 'all') {
      params.set('category', selectedCategory);
    }
    navigate(`/products?${params.toString()}`);
  };

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
    navigate('/');
  };

  return (
    <header className="w-full sticky top-0 z-40 shadow-sm">
      {/* 1. Top Utility Bar */}
      <div className="bg-rose-dusty text-cream-ivory text-[11px] sm:text-xs py-2 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-center lg:justify-between gap-x-4 gap-y-1 text-center">
          <p className="font-medium tracking-wide">
            Hub Preloved Original Terverifikasi · Gratis Ongkir s/d Rp 500.000
          </p>
          <p className="opacity-95 hidden md:block">
            CS WhatsApp +62 812-0000-1234 · Senin–Minggu: 08.00–22.00 WIB ·{' '}
            <span className="font-semibold underline decoration-blush/70 underline-offset-2">
              100% Jaminan Escrow
            </span>
          </p>
        </div>
      </div>

      {/* 2. Main Header */}
      <div className="bg-white border-b border-hairline">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-4">
          {/* Editorial Logo */}
          <Link to="/" className="flex items-center gap-3 shrink-0 group">
            <div className="w-11 h-11 rounded-2xl bg-blush-soft border border-hairline flex items-center justify-center group-hover:bg-blush transition-colors">
              <svg
                className="w-6 h-6 text-rose-dusty"
                viewBox="0 0 28 28"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path
                  d="M14 3L5 6.8V13.5C5 19.3 8.84 24.64 14 26C19.16 24.64 23 19.3 23 13.5V6.8L14 3Z"
                  stroke="currentColor"
                  strokeWidth="1.75"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <path
                  d="M12.2 11.2C12.2 10.1 13.1 9.4 14.1 9.4C15.1 9.4 15.9 10.1 15.9 11.1C15.9 11.9 14 12.3 14 13.4M9.5 16.8L14 13.8L18.5 16.8H9.5Z"
                  stroke="currentColor"
                  strokeWidth="1.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
              </svg>
            </div>
            <div>
              <span className="block font-serif text-2xl sm:text-[26px] font-bold tracking-tight text-charcoal leading-none">
                Lemari<span className="text-rose-dusty italic font-semibold">Ori</span>
              </span>
              <span className="block text-[11px] text-charcoal-muted tracking-wide mt-0.5">
                Tangan Kedua, Dijamin Asli
              </span>
            </div>
          </Link>

          {/* Search Bar Lebar Membulat */}
          <form
            onSubmit={handleSearchSubmit}
            className="order-3 lg:order-2 w-full lg:max-w-xl flex items-center bg-cream rounded-full border border-hairline focus-within:border-rose-dusty focus-within:bg-white transition-all p-1"
          >
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              aria-label="Filter kategori pencarian"
              className="hidden sm:block bg-transparent text-xs font-medium text-charcoal pl-3.5 pr-2 py-2 border-r border-hairline focus:outline-none cursor-pointer max-w-[155px] truncate"
            >
              <option value="all">Semua Kategori</option>
              {(config?.categories || []).map((cat) => (
                <option key={cat.slug} value={cat.slug}>
                  {cat.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari Carhartt, Nike Dunk, Levi's 501, Coach original..."
              className="flex-1 bg-transparent text-sm text-charcoal placeholder:text-charcoal-muted/80 px-3.5 py-1.5 focus:outline-none"
            />
            <button
              type="submit"
              className="bg-rose-dusty hover:bg-rose-dustyHover text-white rounded-full px-4 py-2 text-xs font-semibold flex items-center gap-1.5 transition-colors shrink-0"
            >
              <Search className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Cari</span>
            </button>
          </form>

          {/* Menu Kanan: Dompet Escrow, Akun Saya, Keranjang */}
          <div className="order-2 lg:order-3 flex items-center gap-2.5 sm:gap-3.5 shrink-0">
            <Link
              to={user ? '/wallet' : '/auth'}
              className="hidden xl:flex items-center gap-2 px-3.5 py-2 rounded-full bg-blush-soft hover:bg-blush border border-hairline transition-colors"
            >
              <Wallet className="w-4 h-4 text-rose-dusty" />
              <div className="text-left leading-tight">
                <span className="block text-[10px] text-charcoal-muted font-medium">
                  {user?.userType === 'seller' ? 'Dompet Penjual' : 'Dompet Escrow'}
                </span>
                <span className="block text-xs font-bold text-charcoal">
                  {user ? `Saldo Refund: ${formatRupiah(user.walletBalance)}` : 'Cek Saldo Refund'}
                </span>
              </div>
            </Link>

            {user ? (
              <div className="relative">
                <button
                  onClick={() => setMenuOpen((prev) => !prev)}
                  className="flex items-center gap-2 px-3 py-2 rounded-full border border-hairline hover:border-rose-muted bg-cream/60 transition-colors"
                >
                  <div className="w-7 h-7 rounded-full bg-rose-dusty text-white text-xs font-bold flex items-center justify-center">
                    {user.username?.charAt(0)?.toUpperCase() || 'U'}
                  </div>
                  <div className="hidden sm:block text-left leading-tight max-w-[125px]">
                    <span className="block text-xs font-semibold text-charcoal truncate">
                      {user.username}
                    </span>
                    <span className="block text-[10px] text-rose-dusty font-semibold">
                      {user.userType === 'admin'
                        ? 'Kurator Admin'
                        : user.userType === 'seller'
                        ? 'Seller Preloved'
                        : formatRupiah(user.walletBalance)}
                    </span>
                  </div>
                  <ChevronDown className="w-3.5 h-3.5 text-charcoal-muted" />
                </button>

                {menuOpen && (
                  <div
                    onMouseLeave={() => setMenuOpen(false)}
                    className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-hairline py-2 z-50"
                  >
                    <div className="px-4 py-2.5 border-b border-hairline bg-blush-soft/50">
                      <p className="text-xs font-bold text-charcoal truncate">{user.username}</p>
                      <p className="text-[11px] text-charcoal-muted truncate">{user.email}</p>
                      <p className="text-xs font-semibold text-rose-dusty mt-1">
                        Saldo Refund: {formatRupiah(user.walletBalance)}
                      </p>
                    </div>

                    {user.userType === 'admin' && (
                      <Link
                        to="/admin"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-charcoal hover:bg-blush-soft"
                      >
                        <ShieldCheck className="w-4 h-4 text-rose-dusty" />
                        Dashboard Kurator & Admin
                      </Link>
                    )}

                    {user.userType === 'seller' && (
                      <Link
                        to="/seller"
                        onClick={() => setMenuOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-charcoal hover:bg-blush-soft"
                      >
                        <LayoutDashboard className="w-4 h-4 text-rose-dusty" />
                        Dashboard Penjual
                      </Link>
                    )}

                    <Link
                      to="/wallet"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-charcoal hover:bg-blush-soft"
                    >
                      <User className="w-4 h-4 text-rose-dusty" />
                      Profil, Pesanan & Dompet Escrow
                    </Link>

                    <Link
                      to="/disputes"
                      onClick={() => setMenuOpen(false)}
                      className="flex items-center gap-2.5 px-4 py-2.5 text-xs font-medium text-charcoal hover:bg-blush-soft"
                    >
                      <Scale className="w-4 h-4 text-rose-dusty" />
                      Pusat Sengketa Keaslian
                    </Link>

                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs font-semibold text-status-redText hover:bg-status-redBg border-t border-hairline mt-1"
                    >
                      <LogOut className="w-4 h-4" />
                      Keluar dari Akun
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="flex items-center gap-2 px-4 py-2 rounded-full border border-rose-dusty text-rose-dusty hover:bg-rose-dusty hover:text-white text-xs font-semibold transition-colors"
              >
                <User className="w-3.5 h-3.5" />
                <span>Masuk / Daftar</span>
              </Link>
            )}

            {/* Ikon Keranjang dengan Jumlah Item & Subtotal Rupiah */}
            <Link
              to="/cart"
              className="flex items-center gap-2.5 px-3.5 py-2 rounded-full bg-cream hover:bg-blush-soft border border-hairline transition-colors"
            >
              <div className="relative">
                <ShoppingBag className="w-4 h-4 text-charcoal" />
                <span className="absolute -top-2 -right-2 min-w-[18px] h-[18px] px-1 rounded-full bg-rose-dusty text-white text-[10px] font-bold flex items-center justify-center">
                  {totalCount}
                </span>
              </div>
              <div className="hidden md:block text-left leading-tight">
                <span className="block text-[10px] text-charcoal-muted">Keranjang</span>
                <span className="block text-xs font-bold text-charcoal">
                  {formatRupiah(summary.subtotal)}
                </span>
              </div>
            </Link>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
