import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { SlidersHorizontal, RotateCcw, ShieldCheck, Search } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import ProductCard from '../components/ProductCard';

const CONDITIONS = ['Like New', '9.5/10', '9/10', '8.5/10', '8/10'];
const GENDERS = ['Pria', 'Wanita', 'Unisex'];

const Products = () => {
  const { config } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);

  const [search, setSearch] = useState(searchParams.get('search') || '');
  const [category, setCategory] = useState(searchParams.get('category') || 'all');
  const [gender, setGender] = useState(searchParams.get('gender') || 'all');
  const [condition, setCondition] = useState(searchParams.get('condition') || 'all');
  const [minPrice, setMinPrice] = useState(searchParams.get('minPrice') || '');
  const [maxPrice, setMaxPrice] = useState(searchParams.get('maxPrice') || '');
  const [verifiedOnly, setVerifiedOnly] = useState(searchParams.get('verifiedOnly') === 'true');
  const [sort, setSort] = useState(searchParams.get('sort') || 'newest');

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
    setCategory(searchParams.get('category') || 'all');
    setGender(searchParams.get('gender') || 'all');
    setCondition(searchParams.get('condition') || 'all');
    setVerifiedOnly(searchParams.get('verifiedOnly') === 'true');
    setSort(searchParams.get('sort') || 'newest');
  }, [searchParams]);

  useEffect(() => {
    const fetchCatalog = async () => {
      try {
        setLoading(true);
        const params = {};
        if (search.trim()) params.search = search.trim();
        if (category !== 'all') params.category = category;
        if (gender !== 'all') params.gender = gender;
        if (condition !== 'all') params.condition = condition;
        if (minPrice) params.minPrice = minPrice;
        if (maxPrice) params.maxPrice = maxPrice;
        if (verifiedOnly) params.verifiedOnly = 'true';
        if (sort) params.sort = sort;

        const { data } = await api.get('/products', { params });
        setProducts(data || []);
      } catch {
        setProducts([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCatalog();
  }, [search, category, gender, condition, minPrice, maxPrice, verifiedOnly, sort]);

  const syncParam = (key, val) => {
    const next = new URLSearchParams(searchParams);
    if (!val || val === 'all' || val === 'false') {
      next.delete(key);
    } else {
      next.set(key, val);
    }
    setSearchParams(next);
  };

  const resetFilters = () => {
    setSearch('');
    setCategory('all');
    setGender('all');
    setCondition('all');
    setMinPrice('');
    setMaxPrice('');
    setVerifiedOnly(false);
    setSort('newest');
    setSearchParams({});
  };

  const activeCategoryName =
    category === 'all'
      ? 'Semua Koleksi Preloved'
      : config?.categories?.find((c) => c.slug === category)?.name || category;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Header Katalog */}
      <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-editorial">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
            Katalog Terkurasi & Dijamin Escrow
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
            {activeCategoryName}
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1">
            Menampilkan <strong>{products.length}</strong> koleksi preloved siap kirim dengan
            perlindungan dana Escrow 100%.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <label className="text-xs font-medium text-charcoal-muted">Urutkan:</label>
          <select
            value={sort}
            onChange={(e) => {
              setSort(e.target.value);
              syncParam('sort', e.target.value);
            }}
            className="bg-cream border border-hairline rounded-full px-4 py-2 text-xs font-semibold text-charcoal focus:outline-none focus:border-rose-dusty"
          >
            <option value="newest">Terbaru Masuk</option>
            <option value="popular">Skor & Rating Tertinggi</option>
            <option value="price_asc">Harga: Terendah ke Tertinggi</option>
            <option value="price_desc">Harga: Tertinggi ke Terendah</option>
            <option value="discount">Hemat Ritel Terbesar</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Sidebar Filter */}
        <aside className="lg:col-span-3 space-y-5">
          <div className="bg-white rounded-2xl border border-hairline p-5 space-y-5 shadow-editorial">
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <div className="flex items-center gap-2 text-sm font-bold text-charcoal">
                <SlidersHorizontal className="w-4 h-4 text-rose-dusty" />
                <span>Filter Kurasi</span>
              </div>
              <button
                type="button"
                onClick={resetFilters}
                className="text-xs font-semibold text-rose-dusty hover:underline inline-flex items-center gap-1"
              >
                <RotateCcw className="w-3 h-3" />
                Reset
              </button>
            </div>

            {/* Kata Kunci */}
            <div>
              <label className="block text-xs font-bold text-charcoal mb-2">Kata Kunci</label>
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-charcoal-muted absolute left-3 top-2.5" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Nama / merek..."
                  className="w-full bg-cream border border-hairline rounded-xl pl-8 pr-3 py-2 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
            </div>

            {/* Toggle Verified Only */}
            <label className="flex items-center justify-between gap-2 p-3 rounded-xl bg-blush-soft/70 border border-hairline cursor-pointer">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-rose-dusty shrink-0" />
                <span className="text-xs font-bold text-charcoal">Hanya Lolos Legit Check</span>
              </div>
              <input
                type="checkbox"
                checked={verifiedOnly}
                onChange={(e) => {
                  setVerifiedOnly(e.target.checked);
                  syncParam('verifiedOnly', String(e.target.checked));
                }}
                className="accent-[#A97E72] w-4 h-4"
              />
            </label>

            {/* Kategori (Single Source of Truth dari AdminConfig) */}
            <div>
              <p className="text-xs font-bold text-charcoal mb-2">Kategori</p>
              <div className="space-y-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setCategory('all');
                    syncParam('category', 'all');
                  }}
                  className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                    category === 'all'
                      ? 'bg-rose-dusty text-white font-semibold'
                      : 'text-charcoal hover:bg-cream'
                  }`}
                >
                  Semua Kategori
                </button>
                {(config?.categories || []).map((cat) => (
                  <button
                    key={cat.slug}
                    type="button"
                    onClick={() => {
                      setCategory(cat.slug);
                      syncParam('category', cat.slug);
                    }}
                    className={`w-full text-left px-3 py-1.5 rounded-lg text-xs transition-colors ${
                      category === cat.slug
                        ? 'bg-rose-dusty text-white font-semibold'
                        : 'text-charcoal hover:bg-cream'
                    }`}
                  >
                    {cat.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Gender */}
            <div>
              <p className="text-xs font-bold text-charcoal mb-2">Peruntukan (Gender)</p>
              <div className="flex flex-wrap gap-1.5">
                {['all', ...GENDERS].map((g) => (
                  <button
                    key={g}
                    type="button"
                    onClick={() => {
                      setGender(g);
                      syncParam('gender', g);
                    }}
                    className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
                      gender === g
                        ? 'bg-rose-dusty text-white border-rose-dusty'
                        : 'bg-cream text-charcoal border-hairline hover:bg-blush-soft'
                    }`}
                  >
                    {g === 'all' ? 'Semua' : g}
                  </button>
                ))}
              </div>
            </div>

            {/* Kondisi */}
            <div>
              <p className="text-xs font-bold text-charcoal mb-2">Kondisi Fisik</p>
              <div className="flex flex-wrap gap-1.5">
                {['all', ...CONDITIONS].map((c) => (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCondition(c);
                      syncParam('condition', c);
                    }}
                    className={`px-3 py-1 rounded-full text-xs font-medium border transition-colors ${
                      condition === c
                        ? 'bg-rose-dusty text-white border-rose-dusty'
                        : 'bg-cream text-charcoal border-hairline hover:bg-blush-soft'
                    }`}
                  >
                    {c === 'all' ? 'Semua' : c}
                  </button>
                ))}
              </div>
            </div>

            {/* Rentang Harga */}
            <div>
              <p className="text-xs font-bold text-charcoal mb-2">Rentang Harga (Rp)</p>
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="number"
                  min="0"
                  value={minPrice}
                  onChange={(e) => setMinPrice(e.target.value)}
                  placeholder="Min"
                  className="bg-cream border border-hairline rounded-xl px-3 py-2 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
                <input
                  type="number"
                  min="0"
                  value={maxPrice}
                  onChange={(e) => setMaxPrice(e.target.value)}
                  placeholder="Maks"
                  className="bg-cream border border-hairline rounded-xl px-3 py-2 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
            </div>
          </div>
        </aside>

        {/* Grid Produk */}
        <div className="lg:col-span-9">
          {loading ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map((n) => (
                <div
                  key={n}
                  className="bg-white rounded-2xl border border-hairline p-4 h-96 animate-pulse"
                />
              ))}
            </div>
          ) : products.length === 0 ? (
            <div className="bg-white rounded-3xl border border-hairline p-12 text-center space-y-3">
              <p className="font-serif text-xl font-bold text-charcoal">
                Belum Ada Koleksi yang Cocok
              </p>
              <p className="text-xs sm:text-sm text-charcoal-muted max-w-md mx-auto">
                Coba longgarkan filter harga, kondisi, atau kata kunci pencarian Anda untuk
                menemukan koleksi preloved original lainnya.
              </p>
              <button
                type="button"
                onClick={resetFilters}
                className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-6 py-2.5 rounded-full transition-colors"
              >
                Tampilkan Semua Koleksi
              </button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Products;
