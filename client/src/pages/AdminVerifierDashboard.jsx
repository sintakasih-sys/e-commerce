import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
  ShieldCheck,
  Scale,
  SearchCheck,
  Wallet,
  Users,
  Settings,
  Package,
  ShoppingBag,
  PlusCircle,
  Edit3,
  Trash2,
  CheckCircle2,
  XCircle,
  Sparkles,
  ExternalLink,
  Ban,
  Plus,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import VerifiedBadge from '../components/VerifiedBadge';
import {
  formatRupiah,
  formatDateID,
  ORDER_STATUS_META,
  DISPUTE_REASON_LABELS,
  WITHDRAWAL_STATUS_META,
  getToneClasses,
} from '../utils/formatters';
import { handleImageFallback } from '../utils/imageFallback';

const AdminVerifierDashboard = () => {
  const { user, config, fetchPublicConfig } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [tab, setTab] = useState('disputes');
  const [summary, setSummary] = useState(null);
  const [disputes, setDisputes] = useState([]);
  const [pendingProducts, setPendingProducts] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [allOrders, setAllOrders] = useState([]);
  const [orderStatusDraft, setOrderStatusDraft] = useState({});
  const [withdrawals, setWithdrawals] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState('');

  // Form New Product di Admin Dashboard (Sesuai PDF Hal. 18-19 + Standar Legit Check LemariOri)
  const [newProd, setNewProd] = useState({
    title: '',
    brand: '',
    description: '',
    mainImg: '',
    carousel1: '',
    carousel2: '',
    carousel3: '',
    sizes: ['L'],
    customSize: '',
    condition: '9.5/10',
    category: 'jaket-outerwear',
    gender: 'Unisex',
    price: '',
    originalPrice: '',
    stock: 1,
    brandTag:
      'https://images.unsplash.com/photo-1582719188393-bb71ca45dbb9?auto=format&fit=crop&w=700&q=80',
    washTag:
      'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=700&q=80',
    stitching:
      'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=700&q=80',
  });

  // State Kurasi Produk
  const [scoreInputs, setScoreInputs] = useState({});
  const [noteInputs, setNoteInputs] = useState({});

  // State Edit Produk Cepat oleh Admin
  const [editProd, setEditProd] = useState(null);

  // State Konfigurasi Banner & Kategori Dinamis
  const [bannerUrl, setBannerUrl] = useState('');
  const [promoTitle, setPromoTitle] = useState('');
  const [promoSubtitle, setPromoSubtitle] = useState('');
  const [categoriesDraft, setCategoriesDraft] = useState([]);
  const [newCatName, setNewCatName] = useState('');
  const [newCatImg, setNewCatImg] = useState('');

  const loadAdminData = useCallback(async () => {
    if (!user || user.userType !== 'admin') return;
    try {
      setLoading(true);
      const [sumRes, dispRes, pendRes, allProdRes, allOrdRes, wdRes, usrRes] = await Promise.all([
        api.get('/admin/summary'),
        api.get('/admin/disputes'),
        api.get('/admin/products/pending?status=pending_review'),
        api.get('/products?scope=manage'),
        api.get('/admin/orders'),
        api.get('/admin/withdrawals'),
        api.get('/admin/users'),
      ]);
      setSummary(sumRes.data);
      setDisputes(dispRes.data || []);
      setPendingProducts(pendRes.data || []);
      setAllProducts(allProdRes.data || []);
      setAllOrders(allOrdRes.data || []);
      setWithdrawals(wdRes.data || []);
      setUsersList(usrRes.data || []);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memuat data Dashboard Kurator.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    if (user.userType !== 'admin') {
      showToast('Akses terbatas khusus Kurator Keaslian & Admin LemariOri.', 'error');
      navigate('/');
      return;
    }
    loadAdminData();
  }, [user, navigate, loadAdminData, showToast]);

  useEffect(() => {
    if (config) {
      setBannerUrl(config.bannerUrl || '');
      setPromoTitle(config.promoBannerTitle || '');
      setPromoSubtitle(config.promoBannerSubtitle || '');
      setCategoriesDraft(config.categories || []);
    }
  }, [config]);

  const handleResolveDispute = async (disputeId, decision) => {
    try {
      setBusyId(disputeId);
      const { data } = await api.patch(`/admin/disputes/${disputeId}/resolve`, {
        decision,
      });
      showToast(data.message);
      await loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memutus sengketa.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleVerifyProduct = async (productId, authenticityStatus, giveStrike = false) => {
    try {
      setBusyId(productId);
      const authScore =
        authenticityStatus === 'verified_authentic'
          ? Number(scoreInputs[productId] || 96)
          : Number(scoreInputs[productId] || 18);
      const authNotes = noteInputs[productId] || '';

      const { data } = await api.patch(`/admin/products/${productId}/verify`, {
        authenticityStatus,
        authScore,
        authNotes,
        giveStrike,
      });
      showToast(data.message);
      await loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan hasil kurasi.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleAdminSaveProductEdit = async (e) => {
    e.preventDefault();
    if (!editProd) return;
    try {
      setBusyId(editProd._id);
      const { data } = await api.put(`/products/${editProd._id}`, {
        title: editProd.title,
        brand: editProd.brand,
        price: Number(editProd.price),
        originalPrice: Number(editProd.originalPrice),
        stock: Number(editProd.stock),
        size: editProd.size,
        condition: editProd.condition,
      });
      showToast(data.message);
      setEditProd(null);
      await loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mengubah produk.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleAdminDeleteProduct = async (prodId, title) => {
    if (!window.confirm(`Hapus permanen produk "${title}" dari katalog LemariOri?`)) return;
    try {
      setBusyId(prodId);
      const { data } = await api.delete(`/products/${prodId}`);
      showToast(data.message);
      await loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus produk.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleProcessWithdrawal = async (withdrawalId, status) => {
    try {
      setBusyId(withdrawalId);
      const { data } = await api.patch(`/admin/withdrawals/${withdrawalId}/process`, {
        status,
      });
      showToast(data.message);
      await loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memproses pencairan dana.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleToggleSuspend = async (userId) => {
    try {
      setBusyId(userId);
      const { data } = await api.patch(`/admin/users/${userId}/suspend`, {});
      showToast(data.message);
      await loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memperbarui status akun.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleAddCategoryDraft = () => {
    if (!newCatName.trim()) return;
    const slug = newCatName
      .toLowerCase()
      .trim()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '');
    if (categoriesDraft.some((c) => c.slug === slug)) {
      showToast('Kategori dengan slug tersebut sudah ada.', 'warning');
      return;
    }
    setCategoriesDraft([
      ...categoriesDraft,
      {
        name: newCatName.trim(),
        slug,
        imageUrl:
          newCatImg.trim() ||
          'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
      },
    ]);
    setNewCatName('');
    setNewCatImg('');
  };

  const handleToggleSizeCheckbox = (sz) => {
    setNewProd((prev) => {
      const exists = prev.sizes.includes(sz);
      const nextSizes = exists ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz];
      return { ...prev, sizes: nextSizes };
    });
  };

  const handleAdminCreateProduct = async (e) => {
    e.preventDefault();
    try {
      setBusyId('new-product');
      const finalSizes = [
        ...newProd.sizes,
        ...(newProd.customSize.trim() ? [newProd.customSize.trim()] : []),
      ];
      const primarySize = finalSizes[0] || 'One Size';
      const carousel = [newProd.carousel1, newProd.carousel2, newProd.carousel3]
        .map((u) => u.trim())
        .filter(Boolean);

      const { data } = await api.post('/products', {
        title: newProd.title,
        brand: newProd.brand,
        description: newProd.description,
        mainImg: newProd.mainImg,
        carousel,
        sizes: finalSizes.length ? finalSizes : [primarySize],
        size: primarySize,
        condition: newProd.condition,
        category: newProd.category,
        gender: newProd.gender,
        price: Number(newProd.price),
        originalPrice: Number(newProd.originalPrice || newProd.price),
        stock: Number(newProd.stock || 1),
        authImages: {
          brandTag: newProd.brandTag,
          washTag: newProd.washTag,
          stitching: newProd.stitching,
        },
      });
      showToast(data.message);
      setNewProd((prev) => ({
        ...prev,
        title: '',
        brand: '',
        description: '',
        mainImg: '',
        carousel1: '',
        carousel2: '',
        carousel3: '',
        price: '',
        originalPrice: '',
      }));
      await loadAdminData();
      setTab('catalog');
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menambahkan produk.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleAdminUpdateOrderStatus = async (orderId, currentStatus) => {
    const nextStatus = orderStatusDraft[orderId] || currentStatus;
    try {
      setBusyId(orderId);
      const { data } = await api.patch(`/admin/orders/${orderId}/status`, {
        orderStatus: nextStatus,
      });
      showToast(data.message);
      await loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memperbarui status pesanan.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleAdminCancelOrder = async (orderId) => {
    try {
      setBusyId(orderId);
      const { data } = await api.patch(`/orders/${orderId}/cancel`);
      showToast(data.message);
      await loadAdminData();
    } catch (err) {
      showToast(err.response?.data?.message || 'Pesanan tidak dapat dibatalkan.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleSaveConfig = async (e) => {
    e.preventDefault();
    try {
      setBusyId('config');
      const { data } = await api.put('/admin/config', {
        bannerUrl,
        promoBannerTitle: promoTitle,
        promoBannerSubtitle: promoSubtitle,
        categories: categoriesDraft,
      });
      showToast(data.message);
      await fetchPublicConfig();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memperbarui konfigurasi.', 'error');
    } finally {
      setBusyId('');
    }
  };

  if (!user || user.userType !== 'admin') return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-7">
        {/* Sidebar Deep Espresso (#3E2D27) */}
        <aside className="lg:col-span-3">
          <div className="bg-espresso text-blush-soft rounded-3xl p-6 space-y-6 sticky top-28 shadow-editorial">
            <div className="border-b border-white/15 pb-4">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-widest text-rose-muted">
                <ShieldCheck className="w-3.5 h-3.5" />
                Meja Kurator & Escrow
              </span>
              <h1 className="font-serif text-xl font-bold text-white mt-1">
                Admin Verifier
              </h1>
              <p className="text-xs text-blush-soft/75 truncate">{user.email}</p>
            </div>

            <nav className="space-y-1.5">
              {[
                {
                  key: 'disputes',
                  label: `Sengketa Palsu (${summary?.activeDisputesCount ?? 0})`,
                  icon: Scale,
                },
                {
                  key: 'curation',
                  label: `Antrean Legit Check (${pendingProducts.length})`,
                  icon: SearchCheck,
                },
                {
                  key: 'catalog',
                  label: `Semua Produk (${allProducts.length})`,
                  icon: Package,
                },
                {
                  key: 'new_product',
                  label: 'Tambah Produk Baru',
                  icon: PlusCircle,
                },
                {
                  key: 'orders',
                  label: `Semua Pesanan (${allOrders.length})`,
                  icon: ShoppingBag,
                },
                {
                  key: 'withdrawals',
                  label: `Pencairan Bank (${summary?.pendingWithdrawalsCount ?? 0})`,
                  icon: Wallet,
                },
                {
                  key: 'users',
                  label: `Pengguna & Penalti (${usersList.length})`,
                  icon: Users,
                },
                {
                  key: 'config',
                  label: 'Banner & Kategori',
                  icon: Settings,
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <button
                    key={item.key}
                    type="button"
                    onClick={() => setTab(item.key)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-2xl text-xs font-bold transition-colors ${
                      tab === item.key
                        ? 'bg-rose-dusty text-white shadow-sm'
                        : 'text-blush-soft/85 hover:bg-white/10'
                    }`}
                  >
                    <Icon className="w-4 h-4 shrink-0" />
                    <span className="truncate">{item.label}</span>
                  </button>
                );
              })}
            </nav>
          </div>
        </aside>

        {/* Kanvas Konten Warm Cream */}
        <main className="lg:col-span-9 space-y-6">
          {/* 6 Kartu Analitik Utama */}
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="bg-white rounded-2xl border border-hairline p-4 shadow-editorial">
              <span className="text-[11px] text-charcoal-muted">Dana Tertahan di Escrow</span>
              <p className="text-lg sm:text-xl font-bold text-rose-dusty mt-1">
                {formatRupiah(summary?.heldEscrowAmount || 0)}
              </p>
              <span className="text-[10px] text-status-redText font-semibold">
                Dibekukan Sengketa: {formatRupiah(summary?.frozenEscrowAmount || 0)}
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-hairline p-4 shadow-editorial">
              <span className="text-[11px] text-charcoal-muted">Sengketa Barang Palsu Aktif</span>
              <p className="text-lg sm:text-xl font-bold text-status-redText mt-1">
                {summary?.activeDisputesCount || 0} Kasus
              </p>
              <span className="text-[10px] text-charcoal-muted">Siap divonis Kurator</span>
            </div>

            <div className="bg-white rounded-2xl border border-hairline p-4 shadow-editorial">
              <span className="text-[11px] text-charcoal-muted">Antrean Penarikan Dana</span>
              <p className="text-lg sm:text-xl font-bold text-status-amberText mt-1">
                {summary?.pendingWithdrawalsCount || 0} Permintaan
              </p>
              <span className="text-[10px] text-charcoal-muted">Transfer Bank / E-Wallet</span>
            </div>

            <div className="bg-white rounded-2xl border border-hairline p-4 shadow-editorial">
              <span className="text-[11px] text-charcoal-muted">Total Pengguna</span>
              <p className="text-lg sm:text-xl font-bold text-charcoal mt-1">
                {summary?.totalUsers || 0} Akun
              </p>
              <span className="text-[10px] text-charcoal-muted">
                {summary?.totalCustomers || 0} Pembeli · {summary?.totalSellers || 0} Seller
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-hairline p-4 shadow-editorial">
              <span className="text-[11px] text-charcoal-muted">Total Koleksi Produk</span>
              <p className="text-lg sm:text-xl font-bold text-charcoal mt-1">
                {summary?.totalProducts || 0} Item
              </p>
              <span className="text-[10px] text-rose-dusty font-semibold">
                {summary?.pendingProductsCount || 0} menunggu Legit Check
              </span>
            </div>

            <div className="bg-white rounded-2xl border border-hairline p-4 shadow-editorial">
              <span className="text-[11px] text-charcoal-muted">Total Transaksi Order</span>
              <p className="text-lg sm:text-xl font-bold text-charcoal mt-1">
                {summary?.totalOrders || 0} Pesanan
              </p>
              <span className="text-[10px] text-status-sageText font-semibold">
                100% Terlindungi Escrow
              </span>
            </div>
          </div>

          {loading ? (
            <div className="bg-white rounded-3xl border border-hairline p-10 h-64 animate-pulse" />
          ) : tab === 'disputes' ? (
            /* TAB 1: MEJA PUTUSAN SENGKETA BARANG PALSU */
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Meja Putusan Sengketa Barang Palsu & Refund Otomatis
                </h2>
                <p className="text-xs text-charcoal-muted mt-0.5">
                  Memvonis <strong>Terbukti Palsu</strong> akan otomatis mengembalikan 100% dana ke
                  Saldo Dompet Pembeli tanpa izin penjual, serta memberi penalti Strike pada penjual.
                </p>
              </div>

              {disputes.length === 0 ? (
                <p className="text-xs text-charcoal-muted py-8 text-center">
                  Belum ada laporan sengketa.
                </p>
              ) : (
                <div className="space-y-4">
                  {disputes.map((dsp) => {
                    const isOpen = ['open', 'under_review'].includes(dsp.status);
                    return (
                      <div
                        key={dsp._id}
                        className="rounded-2xl bg-cream border border-hairline p-5 space-y-4"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <span className="text-xs font-bold text-rose-dusty">
                              Order: {dsp.orderId?.orderCode || '-'} · Nilai Escrow:{' '}
                              {formatRupiah(dsp.escrowId?.amount || dsp.orderId?.totalAmount || 0)}
                            </span>
                            <h3 className="font-serif text-base font-bold text-charcoal mt-0.5">
                              {DISPUTE_REASON_LABELS[dsp.reason] || dsp.reason}
                            </h3>
                          </div>
                          <span
                            className={`px-3 py-1 rounded-full text-[11px] font-bold ${getToneClasses(
                              dsp.status === 'confirmed_fake'
                                ? 'sage'
                                : dsp.status === 'rejected'
                                ? 'amber'
                                : 'red'
                            )}`}
                          >
                            {dsp.status === 'confirmed_fake'
                              ? 'VONIS PALSU · 100% REFUND KE PEMBELI'
                              : dsp.status === 'rejected'
                              ? 'DITOLAK · BARANG ASLI'
                              : 'ESCROW DIBEKUKAN · MENUNGGU VONIS'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs bg-white rounded-xl p-3.5 border border-hairline">
                          <div>
                            <span className="text-charcoal-muted block">Pembeli Pelapor:</span>
                            <strong className="text-charcoal">
                              {dsp.buyerId?.username} ({dsp.buyerId?.email})
                            </strong>
                            <span className="block text-[11px] text-rose-dusty">
                              Saldo Dompet Saat Ini: {formatRupiah(dsp.buyerId?.walletBalance || 0)}
                            </span>
                          </div>
                          <div>
                            <span className="text-charcoal-muted block">Penjual Terlapor:</span>
                            <strong className="text-charcoal">
                              {dsp.sellerId?.username} ({dsp.sellerId?.email})
                            </strong>
                            <span className="block text-[11px] text-status-redText font-semibold">
                              Rekam Strike: {dsp.sellerId?.fakeStrikeCount || 0} / 2{' '}
                              {dsp.sellerId?.isSuspended ? '(DIBEKUKAN)' : ''}
                            </span>
                          </div>
                        </div>

                        <p className="text-xs text-charcoal leading-relaxed bg-white/70 rounded-xl p-3.5 border border-hairline">
                          <strong>Kronologi Pembeli:</strong> {dsp.description}
                        </p>

                        {dsp.evidenceUrls?.length > 0 && (
                          <div className="flex flex-wrap gap-2">
                            {dsp.evidenceUrls.map((u, idx) => (
                              <a
                                key={idx}
                                href={u}
                                target="_blank"
                                rel="noreferrer"
                                className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-hairline text-[11px] font-bold text-rose-dusty hover:underline"
                              >
                                <span>Lihat Bukti Foto #{idx + 1}</span>
                                <ExternalLink className="w-3 h-3" />
                              </a>
                            ))}
                          </div>
                        )}

                        {isOpen ? (
                          <div className="flex flex-wrap items-center gap-3 pt-2 border-t border-hairline">
                            <button
                              type="button"
                              disabled={busyId === dsp._id}
                              onClick={() => handleResolveDispute(dsp._id, 'confirmed_fake')}
                              className="bg-status-redText hover:opacity-95 text-white text-xs font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-2 shadow-sm"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-gold-warm" />
                              <span>
                                [Mode Demo] Vonis Terbukti Palsu (Refund 100% ke Dompet Pembeli)
                              </span>
                            </button>

                            <button
                              type="button"
                              disabled={busyId === dsp._id}
                              onClick={() => handleResolveDispute(dsp._id, 'rejected')}
                              className="bg-white hover:bg-status-sageBg text-status-sageText border border-[#CBE0CE] text-xs font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Produk Asli (Cairkan ke Penjual)</span>
                            </button>
                          </div>
                        ) : (
                          <p className="text-xs text-charcoal-muted italic">
                            Diputus pada {formatDateID(dsp.resolvedAt, true)}: {dsp.adminDecisionNote}
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : tab === 'curation' ? (
            /* TAB 2: ANTREAN KURASI LEGIT CHECK PRODUK BARU */
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Antrean Kurasi Keaslian Produk Baru (Legit Check)
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Periksa kelengkapan Brand Tag, Wash Tag, dan Jahitan sebelum memberi lencana
                  VERIFIED · ASLI.
                </p>
              </div>

              {pendingProducts.length === 0 ? (
                <p className="text-xs text-charcoal-muted py-8 text-center">
                  Seluruh produk dalam antrean telah selesai dikurasi!
                </p>
              ) : (
                <div className="space-y-4">
                  {pendingProducts.map((prod) => (
                    <div
                      key={prod._id}
                      className="rounded-2xl bg-cream border border-hairline p-5 space-y-4"
                    >
                      <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                        <div className="flex items-start gap-4">
                          <img
                            src={prod.mainImg}
                            alt={prod.title}
                            onError={(e) => handleImageFallback(e, prod.category)}
                            className="w-20 h-20 rounded-xl object-cover bg-white border border-hairline shrink-0"
                          />
                          <div>
                            <span className="text-[11px] font-bold uppercase text-rose-dusty">
                              {prod.brand} · Size {prod.size} · {prod.condition}
                            </span>
                            <h3 className="font-serif text-base font-bold text-charcoal">
                              {prod.title}
                            </h3>
                            <p className="text-xs text-charcoal-muted">
                              Penjual: <strong>{prod.sellerId?.username}</strong> · Harga:{' '}
                              <strong>{formatRupiah(prod.price)}</strong>
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Foto Bukti Tag */}
                      <div className="flex flex-wrap gap-2">
                        {[
                          { label: 'Brand Tag', url: prod.authImages?.brandTag },
                          { label: 'Wash Tag', url: prod.authImages?.washTag },
                          { label: 'Jahitan', url: prod.authImages?.stitching },
                          { label: 'Kode Seri', url: prod.authImages?.serialCode },
                        ]
                          .filter((x) => x.url)
                          .map((img) => (
                            <a
                              key={img.label}
                              href={img.url}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-white border border-hairline text-xs font-semibold text-charcoal hover:text-rose-dusty"
                            >
                              <span>Cek {img.label}</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          ))}
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <div>
                          <label className="block text-[11px] font-bold text-charcoal mb-1">
                            Skor Keaslian (0–100)
                          </label>
                          <input
                            type="number"
                            min="0"
                            max="100"
                            value={scoreInputs[prod._id] ?? 96}
                            onChange={(e) =>
                              setScoreInputs({ ...scoreInputs, [prod._id]: e.target.value })
                            }
                            className="w-full bg-white border border-hairline rounded-xl px-3 py-2 text-xs font-bold"
                          />
                        </div>
                        <div className="sm:col-span-3">
                          <label className="block text-[11px] font-bold text-charcoal mb-1">
                            Catatan Hasil Pemeriksaan Kurator
                          </label>
                          <input
                            type="text"
                            value={noteInputs[prod._id] ?? ''}
                            onChange={(e) =>
                              setNoteInputs({ ...noteInputs, [prod._id]: e.target.value })
                            }
                            placeholder="Contoh: Seam tape, font wash tag, dan ritsleting YKK terverifikasi 100% asli."
                            className="w-full bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                          />
                        </div>
                      </div>

                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          disabled={busyId === prod._id}
                          onClick={() => handleVerifyProduct(prod._id, 'verified_authentic', false)}
                          className="bg-status-sageText hover:opacity-95 text-white text-xs font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Lolos Legit Check (Verified Asli)</span>
                        </button>
                        <button
                          type="button"
                          disabled={busyId === prod._id}
                          onClick={() => handleVerifyProduct(prod._id, 'rejected_fake', true)}
                          className="bg-status-redBg hover:opacity-90 text-status-redText border border-[#E5B8B6] text-xs font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Tolak Indikasi Palsu (+1 Strike Seller)</span>
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          ) : tab === 'catalog' ? (
            /* TAB 3: KELOLA SEMUA PRODUK (UBAH & HAPUS OLEH ADMIN) */
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Manajemen Seluruh Produk Katalog
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Admin dapat mengubah informasi maupun menghapus produk di seluruh platform.
                </p>
              </div>

              {editProd && (
                <form
                  onSubmit={handleAdminSaveProductEdit}
                  className="rounded-2xl bg-blush-soft border border-rose-dusty p-5 space-y-3"
                >
                  <h3 className="font-serif text-base font-bold text-charcoal">
                    Ubah Cepat Produk: {editProd.title}
                  </h3>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <input
                      type="text"
                      required
                      value={editProd.title}
                      onChange={(e) => setEditProd({ ...editProd, title: e.target.value })}
                      placeholder="Nama Produk"
                      className="bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      required
                      value={editProd.price}
                      onChange={(e) => setEditProd({ ...editProd, price: e.target.value })}
                      placeholder="Harga Jual"
                      className="bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                    />
                    <input
                      type="number"
                      required
                      value={editProd.stock}
                      onChange={(e) => setEditProd({ ...editProd, stock: e.target.value })}
                      placeholder="Stok"
                      className="bg-white border border-hairline rounded-xl px-3 py-2 text-xs"
                    />
                  </div>
                  <div className="flex items-center gap-3">
                    <button
                      type="submit"
                      className="bg-rose-dusty text-white text-xs font-bold px-5 py-2 rounded-full"
                    >
                      Simpan Perubahan
                    </button>
                    <button
                      type="button"
                      onClick={() => setEditProd(null)}
                      className="text-xs font-semibold text-charcoal-muted"
                    >
                      Batal
                    </button>
                  </div>
                </form>
              )}

              <div className="space-y-3">
                {allProducts.map((prod) => (
                  <div
                    key={prod._id}
                    className="rounded-2xl bg-cream border border-hairline p-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                  >
                    <div className="flex items-center gap-3.5 min-w-0">
                      <img
                        src={prod.mainImg}
                        alt={prod.title}
                        onError={(e) => handleImageFallback(e, prod.category)}
                        className="w-14 h-14 rounded-xl object-cover bg-white border border-hairline shrink-0"
                      />
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <VerifiedBadge
                            status={prod.authenticityStatus}
                            score={prod.authScore}
                            size="xs"
                          />
                          <span className="text-[11px] text-charcoal-muted">
                            Seller: {prod.sellerId?.username || '-'} · Stok: {prod.stock}
                          </span>
                        </div>
                        <Link
                          to={`/products/${prod._id}`}
                          className="font-serif text-sm font-bold text-charcoal hover:text-rose-dusty block truncate mt-0.5"
                        >
                          {prod.title}
                        </Link>
                        <span className="text-xs font-bold text-rose-dusty">
                          {formatRupiah(prod.price)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2 shrink-0 self-end sm:self-center">
                      <button
                        type="button"
                        onClick={() => setEditProd(prod)}
                        className="px-3.5 py-2 rounded-full bg-white hover:bg-blush-soft border border-hairline text-xs font-bold text-charcoal inline-flex items-center gap-1.5"
                      >
                        <Edit3 className="w-3.5 h-3.5 text-rose-dusty" />
                        <span>Ubah</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAdminDeleteProduct(prod._id, prod.title)}
                        className="px-3.5 py-2 rounded-full bg-status-redBg hover:opacity-90 border border-[#E6B8B6] text-xs font-bold text-status-redText inline-flex items-center gap-1.5"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Hapus</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ) : tab === 'new_product' ? (
            /* TAB BARU SESUAI PDF HAL. 19: TAMBAH PRODUK BARU OLEH ADMIN */
            <form
              onSubmit={handleAdminCreateProduct}
              className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 space-y-5 shadow-editorial"
            >
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Tambah Produk Baru ke Katalog
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Produk yang ditambahkan langsung oleh Admin/Kurator otomatis berstatus Verified ·
                  Asli.
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Nama Produk</label>
                  <input
                    type="text"
                    required
                    value={newProd.title}
                    onChange={(e) => setNewProd({ ...newProd, title: e.target.value })}
                    placeholder="Contoh: Vintage Nike ACG Fleece Jacket"
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Merek (Brand)</label>
                  <input
                    type="text"
                    required
                    value={newProd.brand}
                    onChange={(e) => setNewProd({ ...newProd, brand: e.target.value })}
                    placeholder="Contoh: Nike ACG"
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Deskripsi Produk
                </label>
                <textarea
                  rows={2}
                  required
                  value={newProd.description}
                  onChange={(e) => setNewProd({ ...newProd, description: e.target.value })}
                  placeholder="Deskripsi lengkap produk, material, dan keaslian..."
                  className="w-full bg-cream border border-hairline rounded-xl p-3 text-xs"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Thumbnail / Foto Utama URL
                </label>
                <input
                  type="url"
                  required
                  value={newProd.mainImg}
                  onChange={(e) => setNewProd({ ...newProd, mainImg: e.target.value })}
                  placeholder="https://images.unsplash.com/..."
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <input
                  type="url"
                  value={newProd.carousel1}
                  onChange={(e) => setNewProd({ ...newProd, carousel1: e.target.value })}
                  placeholder="Foto Tambahan Carousel 1 URL"
                  className="bg-cream border border-hairline rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="url"
                  value={newProd.carousel2}
                  onChange={(e) => setNewProd({ ...newProd, carousel2: e.target.value })}
                  placeholder="Foto Tambahan Carousel 2 URL"
                  className="bg-cream border border-hairline rounded-xl px-3 py-2 text-xs"
                />
                <input
                  type="url"
                  value={newProd.carousel3}
                  onChange={(e) => setNewProd({ ...newProd, carousel3: e.target.value })}
                  placeholder="Foto Tambahan Carousel 3 URL"
                  className="bg-cream border border-hairline rounded-xl px-3 py-2 text-xs"
                />
              </div>

              {/* Available Size Checkboxes (S, M, L, XL) + Custom Size sesuai PDF */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-2">
                    Ukuran Tersedia (Available Size)
                  </label>
                  <div className="flex flex-wrap items-center gap-3">
                    {['S', 'M', 'L', 'XL'].map((sz) => (
                      <label
                        key={sz}
                        className="inline-flex items-center gap-1.5 text-xs font-semibold text-charcoal cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={newProd.sizes.includes(sz)}
                          onChange={() => handleToggleSizeCheckbox(sz)}
                          className="accent-[#A97E72]"
                        />
                        <span>{sz}</span>
                      </label>
                    ))}
                    <input
                      type="text"
                      value={newProd.customSize}
                      onChange={(e) => setNewProd({ ...newProd, customSize: e.target.value })}
                      placeholder="Ukuran lain (42 EU / One Size)"
                      className="bg-cream border border-hairline rounded-xl px-3 py-1.5 text-xs flex-1 min-w-[140px]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-2">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Gender</label>
                    <select
                      value={newProd.gender}
                      onChange={(e) => setNewProd({ ...newProd, gender: e.target.value })}
                      className="w-full bg-cream border border-hairline rounded-xl px-2.5 py-2 text-xs"
                    >
                      {['Pria', 'Wanita', 'Unisex'].map((g) => (
                        <option key={g} value={g}>
                          {g}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Kategori</label>
                    <select
                      value={newProd.category}
                      onChange={(e) => setNewProd({ ...newProd, category: e.target.value })}
                      className="w-full bg-cream border border-hairline rounded-xl px-2.5 py-2 text-xs"
                    >
                      {(config?.categories || []).map((c) => (
                        <option key={c.slug} value={c.slug}>
                          {c.name}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">Kondisi</label>
                    <select
                      value={newProd.condition}
                      onChange={(e) => setNewProd({ ...newProd, condition: e.target.value })}
                      className="w-full bg-cream border border-hairline rounded-xl px-2.5 py-2 text-xs"
                    >
                      {['Like New', '9.5/10', '9/10', '8.5/10', '8/10'].map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    required
                    value={newProd.price}
                    onChange={(e) => setNewProd({ ...newProd, price: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    Harga Ritel Baru (Rp)
                  </label>
                  <input
                    type="number"
                    min="1000"
                    required
                    value={newProd.originalPrice}
                    onChange={(e) => setNewProd({ ...newProd, originalPrice: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">Stok</label>
                  <input
                    type="number"
                    min="1"
                    required
                    value={newProd.stock}
                    onChange={(e) => setNewProd({ ...newProd, stock: e.target.value })}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={busyId === 'new-product'}
                className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-7 py-3 rounded-full shadow-sm"
              >
                {busyId === 'new-product' ? 'Menambahkan...' : 'Tambahkan Produk ke Katalog'}
              </button>
            </form>
          ) : tab === 'orders' ? (
            /* TAB BARU SESUAI PDF HAL. 18: SEMUA PESANAN (ALL ORDERS) */
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Semua Pesanan Pelanggan (All Orders)
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Pantau seluruh transaksi, perbarui tahapan pengiriman/verifikasi, dan lihat status
                  dana Escrow.
                </p>
              </div>

              {allOrders.length === 0 ? (
                <p className="text-xs text-charcoal-muted py-8 text-center">
                  Belum ada pesanan yang masuk.
                </p>
              ) : (
                <div className="space-y-4">
                  {allOrders.map((ord) => {
                    const om =
                      ORDER_STATUS_META[ord.orderStatus] || ORDER_STATUS_META.paid_in_escrow;
                    const canUpdateStatus = ![
                      'completed',
                      'refunded_to_buyer',
                      'cancelled',
                      'disputed_fake',
                    ].includes(ord.orderStatus);
                    const canAdminCancel = [
                      'paid_in_escrow',
                      'verifying',
                      'verified_shipping',
                    ].includes(ord.orderStatus);

                    return (
                      <div
                        key={ord._id}
                        className="rounded-2xl bg-cream border border-hairline p-4 sm:p-5 space-y-3"
                      >
                        <div className="flex flex-wrap items-start justify-between gap-3">
                          <div className="flex items-start gap-3.5">
                            <img
                              src={ord.mainImg || ord.items?.[0]?.mainImg}
                              alt={ord.title}
                              onError={(e) => handleImageFallback(e, ord.title)}
                              className="w-16 h-16 rounded-xl object-cover bg-white border border-hairline shrink-0"
                            />
                            <div>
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
                              </div>
                              <Link
                                to={`/orders/${ord._id}`}
                                className="font-serif text-sm sm:text-base font-bold text-charcoal hover:text-rose-dusty block mt-0.5"
                              >
                                {ord.title || ord.items?.[0]?.title}
                              </Link>
                              <p className="text-xs text-charcoal-muted">
                                Size: {ord.size} · Qty: {ord.quantity} · Total:{' '}
                                <strong className="text-charcoal">
                                  {formatRupiah(ord.totalAmount)}
                                </strong>{' '}
                                · Metode: {ord.paymentMethod}
                              </p>
                              <p className="text-[11px] text-charcoal-muted mt-0.5">
                                Pembeli: {ord.name} ({ord.email} / {ord.mobile}) · Alamat:{' '}
                                {ord.address} ({ord.pincode}) · {formatDateID(ord.orderDate)}
                              </p>
                            </div>
                          </div>
                        </div>

                        {canUpdateStatus && (
                          <div className="flex flex-wrap items-center gap-2.5 pt-2 border-t border-hairline">
                            <select
                              value={orderStatusDraft[ord._id] || ord.orderStatus}
                              onChange={(e) =>
                                setOrderStatusDraft({
                                  ...orderStatusDraft,
                                  [ord._id]: e.target.value,
                                })
                              }
                              className="bg-white border border-hairline rounded-full px-3.5 py-1.5 text-xs font-semibold text-charcoal"
                            >
                              <option value="paid_in_escrow">Dana Ditahan di Escrow</option>
                              <option value="verifying">Pemeriksaan Kurator</option>
                              <option value="verified_shipping">Lolos Verifikasi · Siap Kirim</option>
                              <option value="in_transit">Dalam Pengiriman (In-Transit)</option>
                              <option value="delivered">Paket Tiba (Delivered)</option>
                            </select>
                            <button
                              type="button"
                              disabled={busyId === ord._id}
                              onClick={() =>
                                handleAdminUpdateOrderStatus(ord._id, ord.orderStatus)
                              }
                              className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-4 py-1.5 rounded-full"
                            >
                              Perbarui Status
                            </button>
                            {canAdminCancel && (
                              <button
                                type="button"
                                disabled={busyId === ord._id}
                                onClick={() => handleAdminCancelOrder(ord._id)}
                                className="bg-status-redBg text-status-redText border border-[#E5B8B6] text-xs font-bold px-4 py-1.5 rounded-full"
                              >
                                Batalkan Pesanan
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : tab === 'withdrawals' ? (
            /* TAB 4: ANTREAN PENCAIRAN DANA BANK / E-WALLET */
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Antrean Pencairan Dana ke Rekening / E-Wallet
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Memproses penarikan refund mandiri pembeli maupun pencairan hasil penjualan
                  seller.
                </p>
              </div>

              {withdrawals.length === 0 ? (
                <p className="text-xs text-charcoal-muted py-8 text-center">
                  Belum ada pengajuan penarikan dana.
                </p>
              ) : (
                <div className="space-y-3.5">
                  {withdrawals.map((wd) => {
                    const wm =
                      WITHDRAWAL_STATUS_META[wd.status] || WITHDRAWAL_STATUS_META.pending;
                    const canProcess = ['pending', 'processed'].includes(wd.status);
                    return (
                      <div
                        key={wd._id}
                        className="rounded-2xl bg-cream border border-hairline p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4"
                      >
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-sm font-bold text-rose-dusty">
                              {formatRupiah(wd.amount)}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getToneClasses(
                                wm.tone
                              )}`}
                            >
                              {wm.label}
                            </span>
                            <span className="px-2.5 py-0.5 rounded-full bg-white border border-hairline text-[10px] font-bold text-charcoal">
                              {wd.source === 'escrow_refund'
                                ? 'REFUND PEMBELI'
                                : 'PENCAIRAN SELLER'}
                            </span>
                          </div>
                          <p className="text-xs font-bold text-charcoal">
                            Tujuan: {wd.bankDetails?.bankName} · {wd.bankDetails?.accountNumber}{' '}
                            (a.n. {wd.bankDetails?.accountHolder})
                          </p>
                          <p className="text-[11px] text-charcoal-muted">
                            Pemohon: {wd.userId?.username} ({wd.userId?.email}) ·{' '}
                            {formatDateID(wd.createdAt, true)}
                          </p>
                        </div>

                        {canProcess && (
                          <div className="flex flex-wrap items-center gap-2 shrink-0">
                            <button
                              type="button"
                              disabled={busyId === wd._id}
                              onClick={() => handleProcessWithdrawal(wd._id, 'completed')}
                              className="bg-status-sageText hover:opacity-95 text-white text-xs font-bold px-4 py-2.5 rounded-full inline-flex items-center gap-1.5"
                            >
                              <Sparkles className="w-3.5 h-3.5 text-gold-warm" />
                              <span>[Mode Demo] Selesaikan Pencairan Bank</span>
                            </button>
                            <button
                              type="button"
                              disabled={busyId === wd._id}
                              onClick={() => handleProcessWithdrawal(wd._id, 'rejected')}
                              className="bg-status-redBg text-status-redText border border-[#E5B8B6] text-xs font-bold px-4 py-2.5 rounded-full"
                            >
                              Tolak (Kembalikan Saldo)
                            </button>
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          ) : tab === 'users' ? (
            /* TAB 5: MANAJEMEN PENGGUNA & SUSPEND PENJUAL NAKAL */
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Daftar Pengguna & Pengawasan Strike Penjual
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Penjual dengan ≥ 2 pelanggaran keaslian otomatis dibekukan dari katalog publik.
                </p>
              </div>

              <div className="space-y-3">
                {usersList.map((u) => (
                  <div
                    key={u._id}
                    className="rounded-2xl bg-cream border border-hairline p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-charcoal">{u.username}</span>
                        <span className="px-2.5 py-0.5 rounded-full bg-white border border-hairline text-[10px] font-bold uppercase text-rose-dusty">
                          {u.userType}
                        </span>
                        {u.isSuspended && (
                          <span className="px-2.5 py-0.5 rounded-full bg-status-redBg text-status-redText text-[10px] font-bold">
                            DIBEKUKAN (SUSPENDED)
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-charcoal-muted mt-0.5">
                        {u.email} · Saldo Dompet: <strong>{formatRupiah(u.walletBalance)}</strong>
                        {u.userType === 'seller' && (
                          <span className="ml-2 text-status-redText font-semibold">
                            · Fake Strike: {u.fakeStrikeCount || 0}/2
                          </span>
                        )}
                      </p>
                    </div>

                    {u.userType !== 'admin' && (
                      <button
                        type="button"
                        disabled={busyId === u._id}
                        onClick={() => handleToggleSuspend(u._id)}
                        className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-1.5 shrink-0 ${
                          u.isSuspended
                            ? 'bg-status-sageBg text-status-sageText border border-[#CBE0CE]'
                            : 'bg-status-redBg text-status-redText border border-[#E5B8B6]'
                        }`}
                      >
                        <Ban className="w-3.5 h-3.5" />
                        <span>{u.isSuspended ? 'Cabut Pembekuan' : 'Bekukan Akun'}</span>
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ) : (
            /* TAB 6: KONFIGURASI BANNER & KATEGORI DINAMIS (SINGLE SOURCE OF TRUTH) */
            <form
              onSubmit={handleSaveConfig}
              className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 space-y-5 shadow-editorial"
            >
              <div>
                <h2 className="font-serif text-xl font-bold text-charcoal">
                  Konfigurasi Banner & Kategori Dinamis
                </h2>
                <p className="text-xs text-charcoal-muted">
                  Satu sumber kebenaran: perubahan kategori di sini langsung memperbarui halaman
                  Beranda, dropdown Header/Navbar, dan sidebar filter Katalog.
                </p>
              </div>

              <div className="space-y-3">
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1">
                    URL Gambar Hero Banner Utama
                  </label>
                  <input
                    type="url"
                    value={bannerUrl}
                    onChange={(e) => setBannerUrl(e.target.value)}
                    className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                  />
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Judul Promo Banner Escrow
                    </label>
                    <input
                      type="text"
                      value={promoTitle}
                      onChange={(e) => setPromoTitle(e.target.value)}
                      className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-bold text-charcoal mb-1">
                      Subjudul Promo Banner Escrow
                    </label>
                    <input
                      type="text"
                      value={promoSubtitle}
                      onChange={(e) => setPromoSubtitle(e.target.value)}
                      className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs"
                    />
                  </div>
                </div>
              </div>

              <div className="space-y-3 pt-2 border-t border-hairline">
                <label className="block text-xs font-bold text-charcoal">
                  Daftar Kategori Aktif ({categoriesDraft.length})
                </label>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {categoriesDraft.map((cat, idx) => (
                    <div
                      key={cat.slug}
                      className="flex items-center justify-between gap-2 bg-cream rounded-xl px-3.5 py-2 border border-hairline"
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-charcoal truncate">{cat.name}</p>
                        <p className="text-[10px] text-charcoal-muted">slug: {cat.slug}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setCategoriesDraft(categoriesDraft.filter((_, i) => i !== idx))
                        }
                        className="text-status-redText hover:opacity-80 p-1"
                        aria-label="Hapus kategori"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row gap-2 pt-2">
                  <input
                    type="text"
                    value={newCatName}
                    onChange={(e) => setNewCatName(e.target.value)}
                    placeholder="Nama kategori baru (mis: Jam Tangan Vintage)..."
                    className="flex-1 bg-cream border border-hairline rounded-xl px-3.5 py-2 text-xs"
                  />
                  <input
                    type="url"
                    value={newCatImg}
                    onChange={(e) => setNewCatImg(e.target.value)}
                    placeholder="URL foto sampul (opsional)..."
                    className="flex-1 bg-cream border border-hairline rounded-xl px-3.5 py-2 text-xs"
                  />
                  <button
                    type="button"
                    onClick={handleAddCategoryDraft}
                    className="bg-blush hover:bg-blush-soft text-charcoal text-xs font-bold px-4 py-2 rounded-xl inline-flex items-center justify-center gap-1 shrink-0"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Tambah</span>
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={busyId === 'config'}
                className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-7 py-3 rounded-full shadow-sm"
              >
                {busyId === 'config' ? 'Menyimpan...' : 'Simpan Konfigurasi Platform'}
              </button>
            </form>
          )}
        </main>
      </div>
    </div>
  );
};

export default AdminVerifierDashboard;
