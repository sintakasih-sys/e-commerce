import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Package,
  PlusCircle,
  ShoppingBag,
  Wallet,
  Edit3,
  Trash2,
  Truck,
  Lock,
  Sparkles,
  AlertTriangle,
  Eye,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import VerifiedBadge from '../components/VerifiedBadge';
import {
  formatRupiah,
  formatDateID,
  ORDER_STATUS_META,
  ESCROW_STATUS_META,
  getToneClasses,
} from '../utils/formatters';
import { handleImageFallback } from '../utils/imageFallback';

const EMPTY_PRODUCT_FORM = {
  title: '',
  brand: '',
  description: '',
  mainImg: '',
  brandTag: '',
  washTag: '',
  stitching: '',
  serialCode: '',
  defectsText: '',
  size: 'L',
  condition: '9.5/10',
  category: 'jaket-outerwear',
  gender: 'Unisex',
  price: '',
  originalPrice: '',
  stock: 1,
};

const SellerDashboard = () => {
  const { user, config, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('overview');
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_PRODUCT_FORM);
  const [savingProduct, setSavingProduct] = useState(false);

  const [trackingMap, setTrackingMap] = useState({});
  const [busyOrderId, setBusyOrderId] = useState('');

  const loadSellerData = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [prodRes, ordRes] = await Promise.all([
        api.get('/products?scope=manage'),
        api.get('/orders/seller'),
      ]);
      setProducts(prodRes.data || []);
      setOrders(ordRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memuat data penjual.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (!['seller', 'admin'].includes(user.userType)) {
      showToast('Halaman ini khusus untuk Penjual Preloved.', 'warning');
      navigate('/');
      return;
    }
    loadSellerData();
  }, [user, navigate, loadSellerData, showToast]);

  const fillDemoProductPhotos = () => {
    setForm((prev) => ({
      ...prev,
      title: prev.title || 'Vintage Burberry Nova Check Harrington Jacket',
      brand: prev.brand || 'Burberry London',
      description:
        prev.description ||
        'Jaket Harrington Burberry London original berbahan katun gabardine krem hangat dengan lining Nova Check klasik. Kancing lengkap berukir Burberry, bebas noda.',
      mainImg:
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
      brandTag:
        'https://images.unsplash.com/photo-1582719188393-bb71ca45dbb9?auto=format&fit=crop&w=700&q=80',
      washTag:
        'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=700&q=80',
      stitching:
        'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=700&q=80',
      serialCode:
        'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=700&q=80',
      defectsText: 'Jejak lipatan halus wajar penyimpanan',
      price: prev.price || '2650000',
      originalPrice: prev.originalPrice || '5900000',
    }));
  };

  const handleStartEdit = (prod) => {
    setEditingId(prod._id);
    setForm({
      title: prod.title || '',
      brand: prod.brand || '',
      description: prod.description || '',
      mainImg: prod.mainImg || '',
      brandTag: prod.authImages?.brandTag || '',
      washTag: prod.authImages?.washTag || '',
      stitching: prod.authImages?.stitching || '',
      serialCode: prod.authImages?.serialCode || '',
      defectsText: (prod.authImages?.defects || []).join(', '),
      size: prod.size || 'L',
      condition: prod.condition || '9.5/10',
      category: prod.category || config?.categories?.[0]?.slug || 'jaket-outerwear',
      gender: prod.gender || 'Unisex',
      price: String(prod.price || ''),
      originalPrice: String(prod.originalPrice || ''),
      stock: prod.stock ?? 1,
    });
    setTab('form');
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    const payload = {
      title: form.title,
      brand: form.brand,
      description: form.description,
      mainImg: form.mainImg,
      authImages: {
        brandTag: form.brandTag,
        washTag: form.washTag,
        stitching: form.stitching,
        serialCode: form.serialCode,
        defects: form.defectsText
          ? form.defectsText
              .split(',')
              .map((s) => s.trim())
              .filter(Boolean)
          : [],
      },
      size: form.size,
      condition: form.condition,
      category: form.category,
      gender: form.gender,
      price: Number(form.price),
      originalPrice: Number(form.originalPrice),
      stock: Number(form.stock),
    };

    try {
      setSavingProduct(true);
      if (editingId) {
        const { data } = await api.put(`/products/${editingId}`, payload);
        showToast(data.message);
      } else {
        const { data } = await api.post('/products', payload);
        showToast(data.message);
      }
      setEditingId(null);
      setForm(EMPTY_PRODUCT_FORM);
      await loadSellerData();
      setTab('products');
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan produk.', 'error');
    } finally {
      setSavingProduct(false);
    }
  };

  const handleDeleteProduct = async (prodId, title) => {
    if (!window.confirm(`Hapus produk "${title}" dari etalase Anda?`)) return;
    try {
      const { data } = await api.delete(`/products/${prodId}`);
      showToast(data.message);
      await loadSellerData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus produk.', 'error');
    }
  };

  const handleShipOrder = async (orderId) => {
    const resi = trackingMap[orderId];
    if (!resi || !resi.trim()) {
      showToast('Masukkan nomor resi pengiriman terlebih dahulu.', 'warning');
      return;
    }
    try {
      setBusyOrderId(orderId);
      const { data } = await api.patch(`/orders/${orderId}/shipping`, {
        trackingNumber: resi,
      });
      showToast(data.message);
      await loadSellerData();
      await refreshUser();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan resi.', 'error');
    } finally {
      setBusyOrderId('');
    }
  };

  if (!user) return null;

  const heldEscrowOrders = orders.filter(
    (o) => o.escrow?.status === 'held_in_escrow' || o.escrow?.status === 'frozen_dispute'
  );
  const heldEscrowTotal = heldEscrowOrders.reduce((acc, o) => acc + (o.totalAmount || 0), 0);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Sidebar Deep Espresso #3E2D27 */}
        <aside className="lg:col-span-3">
          <div className="bg-espresso text-blush-soft rounded-3xl p-6 space-y-6 sticky top-28 shadow-editorial">
            <div className="border-b border-white/15 pb-4">
              <span className="text-[10px] font-bold uppercase tracking-widest text-rose-muted">
                Atelier Penjual Preloved
              </span>
              <h1 className="font-serif text-xl font-bold text-white mt-1 truncate">
                {user.username}
              </h1>
              <p className="text-xs text-blush-soft/75 mt-0.5">
                Strike Pelanggaran: <strong>{user.fakeStrikeCount || 0} / 2</strong>
              </p>
            </div>

            <nav className="space-y-1.5">
              {[
                { key: 'overview', label: 'Ringkasan & Saldo', icon: LayoutDashboard },
                { key: 'products', label: `Produk Saya (${products.length})`, icon: Package },
                {
                  key: 'form',
                  label: editingId ? 'Ubah Data Produk' : 'Tambah Produk + Tag',
                  icon: PlusCircle,
                },
                {
                  key: 'orders',
                  label: `Pesanan Escrow (${orders.length})`,
                  icon: ShoppingBag,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => {
                      if (item.key === 'form' && tab !== 'form') {
                        setEditingId(null);
                        setForm(EMPTY_PRODUCT_FORM);
                      }
                      setTab(item.key);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-colors ${
                      tab === item.key
                        ? 'bg-rose-dusty text-white shadow-sm'
                        : 'text-blush-soft/85 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span>{item.label}</span>
                  </button>
                );
              })}

              <Link
                to="/wallet"
                className="w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold text-blush-soft/85 hover:bg-white/10 transition-colors"
              >
                <Wallet className="w-4 h-4" />
                <span>Tarik Saldo Penjualan</span>
              </Link>
            </nav>
          </div>
        </aside>

        {/* Kanvas Konten Warm Cream */}
        <main className="lg:col-span-9 space-y-6">
          {user.isSuspended && (
            <div className="rounded-2xl bg-status-redBg border border-[#E5B8B6] p-5 flex items-start gap-3 text-status-redText">
              <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <strong className="block text-sm">Akun Penjual Anda Dibekukan</strong>
                Toko Anda telah mencapai batas pelanggaran keaslian (2 Fake Strikes). Produk Anda
                disembunyikan dari katalog publik dan penambahan produk baru dinonaktifkan.
              </div>
            </div>
          )}

          {/* Kartu Ringkasan */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-hairline p-5 shadow-editorial">
              <span className="text-xs text-charcoal-muted">Saldo Cair (Pesanan Selesai)</span>
              <p className="text-2xl font-bold text-charcoal mt-1">
                {formatRupiah(user.walletBalance)}
              </p>
              <span className="text-[11px] text-status-sageText font-semibold">
                Siap ditarik ke rekening
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-hairline p-5 shadow-editorial">
              <span className="text-xs text-charcoal-muted">Dana Masih Ditahan di Escrow</span>
              <p className="text-2xl font-bold text-rose-dusty mt-1">
                {formatRupiah(heldEscrowTotal)}
              </p>
              <span className="text-[11px] text-charcoal-muted">
                Cair setelah pembeli konfirmasi asli
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-hairline p-5 shadow-editorial">
              <span className="text-xs text-charcoal-muted">Koleksi di Etalase</span>
              <p className="text-2xl font-bold text-charcoal mt-1">{products.length} Produk</p>
              <span className="text-[11px] text-charcoal-muted">
                {products.filter((p) => p.authenticityStatus === 'verified_authentic').length} lolos
                Legit Check
              </span>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl border border-hairline p-10 h-64 animate-pulse" />
          ) : tab === 'overview' || tab === 'orders' ? (
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
              <div className="flex items-center justify-between">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Pesanan Masuk & Status Dana Escrow
                  </h2>
                  <p className="text-xs text-charcoal-muted">
                    Input nomor resi untuk pesanan yang dananya sudah dijamin di dalam Escrow.
                  </p>
                </div>
              </div>

              {orders.length === 0 ? (
                <p className="text-xs text-charcoal-muted py-8 text-center">
                  Belum ada pesanan untuk produk Anda.
                </p>
              ) : (
                <div className="space-y-4">
                  {orders.map((ord) => {
                    const om =
                      ORDER_STATUS_META[ord.orderStatus] || ORDER_STATUS_META.paid_in_escrow;
                    const em =
                      ESCROW_STATUS_META[ord.escrow?.status] || ESCROW_STATUS_META.held_in_escrow;
                    const canInputResi = [
                      'paid_in_escrow',
                      'verifying',
                      'verified_shipping',
                    ].includes(ord.orderStatus);

                    return (
                      <div
                        key={ord._id}
                        className="rounded-2xl bg-cream border border-hairline p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-xs font-bold text-rose-dusty">
                              {ord.orderCode}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getToneClasses(
                                om.tone
                              )}`}
                            >
                              {om.label}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getToneClasses(
                                em.tone
                              )}`}
                            >
                              Escrow: {em.label}
                            </span>
                          </div>
                          <span className="text-sm font-bold text-charcoal">
                            {formatRupiah(ord.totalAmount)}
                          </span>
                        </div>

                        <div className="text-xs text-charcoal-muted">
                          Pembeli: <strong className="text-charcoal">{ord.userId?.username}</strong>{' '}
                          · Tujuan: {ord.shippingAddress?.city} · {formatDateID(ord.orderDate)}
                        </div>

                        {ord.escrow?.status === 'frozen_dispute' && (
                          <div className="rounded-xl bg-status-redBg border border-[#E5B8B6] p-3 text-xs text-status-redText flex items-center gap-2">
                            <Lock className="w-4 h-4 shrink-0" />
                            <span>
                              Dana pesanan ini sedang <strong>DIBEKUKAN</strong> oleh sistem Escrow
                              karena laporan sengketa pembeli. Penjual tidak dapat melepas pembekuan
                              ini.
                            </span>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 pt-1">
                          {canInputResi ? (
                            <div className="flex-1 flex items-center gap-2">
                              <input
                                type="text"
                                value={trackingMap[ord._id] || ''}
                                onChange={(e) =>
                                  setTrackingMap({ ...trackingMap, [ord._id]: e.target.value })
                                }
                                placeholder="Input No. Resi (contoh: JNE-LO99182)..."
                                className="flex-1 bg-white border border-hairline rounded-full px-4 py-2 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                              />
                              <button
                                type="button"
                                disabled={busyOrderId === ord._id}
                                onClick={() => handleShipOrder(ord._id)}
                                className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-4 py-2 rounded-full inline-flex items-center gap-1.5 shrink-0"
                              >
                                <Truck className="w-3.5 h-3.5" />
                                <span>Kirim Paket</span>
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-charcoal-muted">
                              Resi: <strong className="text-charcoal">{ord.trackingNumber || '-'}</strong>
                            </span>
                          )}

                          <Link
                            to={`/orders/${ord._id}`}
                            className="px-4 py-2 rounded-full bg-white border border-hairline text-xs font-bold text-charcoal hover:bg-blush-soft inline-flex items-center justify-center gap-1.5 shrink-0"
                          >
                            <Eye className="w-3.5 h-3.5" />
                            <span>Detail Transaksi</span>
                          </Link>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : tab === 'products' ? (
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    Daftar Koleksi Preloved Saya
                  </h2>
                  <p className="text-xs text-charcoal-muted">
                    Ubah stok, perbarui bukti foto autentikasi, atau hapus produk dari katalog.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    setEditingId(null);
                    setForm(EMPTY_PRODUCT_FORM);
                    setTab('form');
                  }}
                  className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5"
                >
                  <PlusCircle className="w-3.5 h-3.5" />
                  <span>Tambah Produk Baru</span>
                </button>
              </div>

              {products.length === 0 ? (
                <p className="text-xs text-charcoal-muted py-8 text-center">
                  Anda belum mengunggah produk preloved.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {products.map((prod) => (
                    <div
                      key={prod._id}
                      className="rounded-2xl bg-cream border border-hairline p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <img
                          src={prod.mainImg}
                          alt={prod.title}
                          onError={(e) => handleImageFallback(e, prod.category)}
                          className="w-16 h-16 rounded-xl object-cover bg-white border border-hairline shrink-0"
                        />
                        <div className="min-w-0 space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <VerifiedBadge
                              status={prod.authenticityStatus}
                              score={prod.authScore}
                              size="xs"
                            />
                            <span className="text-[11px] font-semibold text-charcoal-muted">
                              Stok: {prod.stock} · Size: {prod.size}
                            </span>
                          </div>
                          <h3 className="font-serif text-sm sm:text-base font-bold text-charcoal truncate">
                            {prod.title}
                          </h3>
                          <p className="text-xs font-bold text-rose-dusty">
                            {formatRupiah(prod.price)}{' '}
                            <span className="text-charcoal-muted font-normal line-through ml-1">
                              {formatRupiah(prod.originalPrice)}
                            </span>
                          </p>
                        </div>
                      </div>

                      {/* Wajib: Tombol Ubah sekaligus Hapus produk */}
                      <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleStartEdit(prod)}
                          className="px-3.5 py-2 rounded-full bg-white hover:bg-blush-soft border border-hairline text-xs font-bold text-charcoal inline-flex items-center gap-1.5"
                        >
                          <Edit3 className="w-3.5 h-3.5 text-rose-dusty" />
                          <span>Ubah</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteProduct(prod._id, prod.title)}
                          className="px-3.5 py-2 rounded-full bg-status-redBg hover:opacity-90 border border-[#E6B8B6] text-xs font-bold text-status-redText inline-flex items-center gap-1.5"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>Hapus</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : (
            /* Form Tambah / Ubah Produk Preloved dengan Bukti Tag */
            <form
              onSubmit={handleProductSubmit}
              className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 space-y-5 shadow-editorial"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-hairline pb-4">
                <div>
                  <h2 className="font-serif text-xl font-bold text-charcoal">
                    {editingId
                      ? 'Ubah Informasi & Bukti Autentikasi Produk'
                      : 'Unggah Koleksi Preloved + Foto Legit Check'}
                  </h2>
                  <p className="text-xs text-charcoal-muted">
                    Wajib melampirkan foto Brand Tag, Wash Tag, dan Detail Jahitan agar lolos kurasi.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={fillDemoProductPhotos}
                  className="px-3.5 py-2 rounded-full bg-blush-soft hover:bg-blush text-xs font-bold text-charcoal inline-flex items-center gap-1.5"
                >
                  <Sparkles className="w-3.5 h-3.5 text-rose-dusty" />
                  <span>Isi Contoh Data & Foto Demo</span>
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Nama Produk</label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Merek (Brand)</label>
                  <input
                    type="text"
                    required
                    value={form.brand}
                    onChange={(e) => setForm({ ...form, brand: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Kategori</label>
                  <select
                    value={form.category}
                    onChange={(e) => setForm({ ...form, category: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3 py-2.5 text-xs"
                  >
                    {(config?.categories || []).map((c) => (
                      <option key={c.slug} value={c.slug}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Ukuran</label>
                  <input
                    type="text"
                    required
                    value={form.size}
                    onChange={(e) => setForm({ ...form, size: e.target.value })}
                    placeholder="L / 42 EU / One Size"
                    className="w-full bg-cream border border-hairline rounded-xl px-3 py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Kondisi</label>
                  <select
                    value={form.condition}
                    onChange={(e) => setForm({ ...form, condition: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3 py-2.5 text-xs"
                  >
                    {['Like New', '9.5/10', '9/10', '8.5/10', '8/10'].map((c) => (
                      <option key={c} value={c}>
                        {c}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Gender</label>
                  <select
                    value={form.gender}
                    onChange={(e) => setForm({ ...form, gender: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3 py-2.5 text-xs"
                  >
                    {['Pria', 'Wanita', 'Unisex'].map((g) => (
                      <option key={g} value={g}>
                        {g}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Harga Jual Preloved (Rp)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    required
                    value={form.price}
                    onChange={(e) => setForm({ ...form, price: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Harga Ritel Baru Asli (Rp)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    required
                    value={form.originalPrice}
                    onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Stok (pcs)</label>
                  <input
                    type="number"
                    min="0"
                    required
                    value={form.stock}
                    onChange={(e) => setForm({ ...form, stock: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Deskripsi Detail & Sejarah Pemakaian
                </label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full bg-cream border border-hairline rounded-xl p-3.5 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  URL Foto Utama Produk
                </label>
                <input
                  type="url"
                  required
                  value={form.mainImg}
                  onChange={(e) => setForm({ ...form, mainImg: e.target.value })}
                  placeholder="https://..."
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                />
              </div>

              {/* Foto Autentikasi Wajib */}
              <div className="rounded-2xl bg-blush-soft/60 border border-hairline p-4 space-y-3">
                <p className="text-xs font-bold text-charcoal">
                  Dokumen Foto Autentikasi (Wajib untuk Legit Check Kurator)
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-charcoal mb-1">
                      Foto Brand / Neck Tag *
                    </label>
                    <input
                      type="url"
                      required
                      value={form.brandTag}
                      onChange={(e) => setForm({ ...form, brandTag: e.target.value })}
                      className="w-full bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-charcoal mb-1">
                      Foto Wash / Care Tag *
                    </label>
                    <input
                      type="url"
                      required
                      value={form.washTag}
                      onChange={(e) => setForm({ ...form, washTag: e.target.value })}
                      className="w-full bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-charcoal mb-1">
                      Foto Konstruksi Jahitan Dalam *
                    </label>
                    <input
                      type="url"
                      required
                      value={form.stitching}
                      onChange={(e) => setForm({ ...form, stitching: e.target.value })}
                      className="w-full bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-charcoal mb-1">
                      Foto Kode Seri / Stamp (Opsional)
                    </label>
                    <input
                      type="url"
                      value={form.serialCode}
                      onChange={(e) => setForm({ ...form, serialCode: e.target.value })}
                      className="w-full bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-charcoal mb-1">
                    Daftar Minus / Patina bila ada (pisahkan dengan koma)
                  </label>
                  <input
                    type="text"
                    value={form.defectsText}
                    onChange={(e) => setForm({ ...form, defectsText: e.target.value })}
                    placeholder="Contoh: Fade tipis di pergelangan, tanpa box asli"
                    className="w-full bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                  />
                </div>
              </div>

              <div className="flex items-center gap-3">
                <button
                  type="submit"
                  disabled={savingProduct}
                  className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-7 py-3 rounded-full shadow-sm"
                >
                  {savingProduct
                    ? 'Menyimpan...'
                    : editingId
                    ? 'Simpan Perubahan Produk'
                    : 'Unggah & Ajukan Legit Check'}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={() => {
                      setEditingId(null);
                      setForm(EMPTY_PRODUCT_FORM);
                      setTab('products');
                    }}
                    className="text-xs font-semibold text-charcoal-muted hover:text-charcoal"
                  >
                    Batalkan Edit
                  </button>
                )}
              </div>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};

export default SellerDashboard;
