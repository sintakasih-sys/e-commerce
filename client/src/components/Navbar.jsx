import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Grid, ChevronDown, ShieldCheck } from 'lucide-react';
import { useAuth } from '../context/AuthContext';

const Navbar = () => {
  const { config, user } = useAuth();
  const [catOpen, setCatOpen] = useState(false);

  const navLinkClass = ({ isActive }) =>
    `text-xs sm:text-[13px] font-medium transition-colors whitespace-nowrap py-1 ${
      isActive
        ? 'text-rose-dusty font-semibold border-b-2 border-rose-dusty'
        : 'text-charcoal hover:text-rose-dusty'
    }`;

  const sellTarget =
    user?.userType === 'seller'
      ? '/seller'
      : user?.userType === 'admin'
      ? '/admin'
      : '/auth?mode=register&role=seller';

  return (
    <nav className="bg-white border-b border-hairline">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-2.5 flex items-center justify-between gap-4">
        {/* Kiri: Tombol Pill Dusty Rose Dropdown Jelajahi Kategori */}
        <div className="relative shrink-0">
          <button
            type="button"
            onClick={() => setCatOpen((prev) => !prev)}
            className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-semibold px-4 py-2 rounded-full flex items-center gap-2 transition-colors shadow-sm"
          >
            <Grid className="w-3.5 h-3.5" />
            <span>Jelajahi Kategori</span>
            <ChevronDown className="w-3.5 h-3.5" />
          </button>

          {catOpen && (
            <div
              onMouseLeave={() => setCatOpen(false)}
              className="absolute left-0 mt-2 w-60 bg-white rounded-2xl shadow-xl border border-hairline py-2 z-50"
            >
              <Link
                to="/products"
                onClick={() => setCatOpen(false)}
                className="block px-4 py-2 text-xs font-semibold text-rose-dusty hover:bg-blush-soft"
              >
                Semua Koleksi Preloved
              </Link>
              {(config?.categories || []).map((cat) => (
                <Link
                  key={cat.slug}
                  to={`/products?category=${cat.slug}`}
                  onClick={() => setCatOpen(false)}
                  className="block px-4 py-2 text-xs text-charcoal hover:bg-blush-soft hover:text-rose-dusty transition-colors"
                >
                  {cat.name}
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Tengah: Menu Horizontal */}
        <div className="flex items-center gap-5 lg:gap-7 overflow-x-auto no-scrollbar py-0.5">
          <NavLink to="/" end className={navLinkClass}>
            Beranda
          </NavLink>
          <NavLink to="/products" className={navLinkClass}>
            Kategori
          </NavLink>
          <Link
            to="/products?verifiedOnly=true"
            className="text-xs sm:text-[13px] font-medium text-charcoal hover:text-rose-dusty whitespace-nowrap"
          >
            Lolos Legit Check
          </Link>
          <Link
            to="/products?sort=newest"
            className="text-xs sm:text-[13px] font-medium text-charcoal hover:text-rose-dusty whitespace-nowrap"
          >
            Baru Masuk
          </Link>
          <NavLink to="/escrow-guide" className={navLinkClass}>
            Cara Kerja Escrow
          </NavLink>
          <Link
            to={sellTarget}
            className="text-xs sm:text-[13px] font-medium text-charcoal hover:text-rose-dusty whitespace-nowrap"
          >
            {user?.userType === 'seller'
              ? 'Dashboard Seller'
              : user?.userType === 'admin'
              ? 'Panel Kurator'
              : 'Mulai Jual'}
          </Link>
          <a
            href="#footer-contact"
            className="text-xs sm:text-[13px] font-medium text-charcoal hover:text-rose-dusty whitespace-nowrap"
          >
            Hubungi Kami
          </a>
        </div>

        {/* Kanan: Pill Soft Blush 100% ESCROW AMAN */}
        <Link
          to="/escrow-guide"
          className="hidden md:inline-flex items-center gap-1.5 bg-blush text-charcoal px-3.5 py-1.5 rounded-full text-[11px] font-bold tracking-wider border border-[#E4CBC3] shrink-0 hover:bg-blush-soft transition-colors"
        >
          <ShieldCheck className="w-3.5 h-3.5 text-rose-dusty" />
          <span>100% ESCROW AMAN</span>
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;
