import React, { useEffect, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Wallet,
  ArrowUpRight,
  Package,
  ShieldCheck,
  Clock,
  XCircle,
  Eye,
  Lock,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import {
  formatRupiah,
  formatDateID,
  ORDER_STATUS_META,
  ESCROW_STATUS_META,
  WITHDRAWAL_STATUS_META,
  getToneClasses,
} from '../utils/formatters';
import { handleImageFallback } from '../utils/imageFallback';

const PAYOUT_CHANNELS = [
  'BCA',
  'Mandiri',
  'BNI',
  'BRI',
  'GoPay',
  'OVO',
  'DANA',
  'ShopeePay',
];

const WalletProfile = () => {
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('orders');
  const [walletData, setWalletData] = useState({
    walletBalance: 0,
    bankAccount: {},
    escrowHistory: [],
    withdrawals: [],
  });
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const [bankName, setBankName] = useState('BCA');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountHolder, setAccountHolder] = useState('');
  const [amount, setAmount] = useState('');
  const [withdrawing, setWithdrawing] = useState(false);

  const loadAll = useCallback(async () => {
    if (!user) return;
    try {
      setLoading(true);
      const [walRes, ordRes] = await Promise.all([
        api.get('/wallet'),
        user.userType === 'seller' ? api.get('/orders/seller') : api.get('/orders/my'),
      ]);

      setWalletData(walRes.data);
      setOrders(ordRes.data || []);

      if (walRes.data.bankAccount?.bankName) {
        setBankName(walRes.data.bankAccount.bankName);
      }
      if (walRes.data.bankAccount?.accountNumber) {
        setAccountNumber(walRes.data.bankAccount.accountNumber);
      }
      if (walRes.data.bankAccount?.accountHolder) {
        setAccountHolder(walRes.data.bankAccount.accountHolder);
      } else if (user.username) {
        setAccountHolder(user.username);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal memuat data dompet.', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, showToast]);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    loadAll();
  }, [user, navigate, loadAll]);

  const handleWithdrawSubmit = async (e) => {
    e.preventDefault();
    try {
      setWithdrawing(true);
      const { data } = await api.post('/withdrawals', {
        amount: Number(amount),
        bankName,
        accountNumber,
        accountHolder,
      });
      showToast(data.message);
      setAmount('');
      await refreshUser();
      await loadAll();
      setActiveTab('withdrawals');
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mengajukan penarikan dana.', 'error');
    } finally {
      setWithdrawing(false);
    }
  };

  const handleQuickCancelOrder = async (orderId) => {
    try {
      const { data } = await api.patch(`/orders/${orderId}/cancel`);
      showToast(data.message);
      await refreshUser();
      await loadAll();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membatalkan pesanan.', 'error');
    }
  };

  if (!user) return null;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Kartu Atas: Profil & Dompet Escrow Mandiri */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Saldo Dompet */}
        <div className="lg:col-span-5 rounded-3xl bg-gradient-to-br from-espresso to-[#563E36] text-white p-7 flex flex-col justify-between shadow-editorial">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/10 text-[11px] font-bold text-blush">
                <Wallet className="w-3.5 h-3.5" />
                {user.userType === 'seller' ? 'DOMPET HASIL PENJUALAN' : 'DOMPET REFUND ESCROW'}
              </span>
              <span className="text-xs text-blush-soft/80 capitalize">{user.userType}</span>
            </div>

            <div>
              <p className="text-xs text-blush-soft/80">
                {user.userType === 'seller'
                  ? 'Saldo Cair Siap Ditarik'
                  : 'Saldo Refund Siap Ditarik Mandiri'}
              </p>
              <h1 className="font-sans text-3xl sm:text-4xl font-bold tracking-tight mt-1">
                {formatRupiah(walletData.walletBalance)}
              </h1>
            </div>

            <p className="text-xs text-blush-soft/85 leading-relaxed">
              {user.userType === 'seller'
                ? 'Dana pesanan baru masuk ke saldo ini setelah pembeli mengonfirmasi keaslian produk.'
                : 'Dana pengembalian barang palsu masuk 100% ke dompet ini dan dapat Anda tarik langsung ke rekening pribadi tanpa persetujuan penjual.'}
            </p>
          </div>

          <div className="pt-6 mt-6 border-t border-white/15 flex items-center justify-between text-xs">
            <div>
              <span className="font-bold block text-white">{user.username}</span>
              <span className="text-blush-soft/75">{user.email}</span>
            </div>
            <span className="inline-flex items-center gap-1 text-blush font-semibold">
              <ShieldCheck className="w-4 h-4" />
              Terlindungi
            </span>
          </div>
        </div>

        {/* Form Tarik Dana Langsung */}
        <div className="lg:col-span-7 bg-white rounded-3xl border border-hairline p-6 sm:p-7 shadow-editorial">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
            <div>
              <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
                Tanpa Persetujuan Penjual
              </span>
              <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal">
                Tarik Dana Langsung ke Rekening / E-Wallet
              </h2>
            </div>
            {walletData.walletBalance > 0 && (
              <button
                type="button"
                onClick={() => setAmount(String(walletData.walletBalance))}
                className="text-xs font-bold text-rose-dusty hover:underline"
              >
                Tarik Semua ({formatRupiah(walletData.walletBalance)})
              </button>
            )}
          </div>

          <form onSubmit={handleWithdrawSubmit} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Bank / E-Wallet Tujuan
                </label>
                <select
                  value={bankName}
                  onChange={(e) => setBankName(e.target.value)}
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs font-semibold text-charcoal focus:outline-none focus:border-rose-dusty"
                >
                  {PAYOUT_CHANNELS.map((ch) => (
                    <option key={ch} value={ch}>
                      {ch}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Nomor Rekening / HP
                </label>
                <input
                  type="text"
                  required
                  value={accountNumber}
                  onChange={(e) => setAccountNumber(e.target.value)}
                  placeholder="Contoh: 7410889921"
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Nama Pemilik Rekening
                </label>
                <input
                  type="text"
                  required
                  value={accountHolder}
                  onChange={(e) => setAccountHolder(e.target.value)}
                  placeholder="Sesuai buku tabungan"
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-end gap-3">
              <div className="flex-1">
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Nominal Penarikan (Rp, minimal Rp 10.000)
                </label>
                <input
                  type="number"
                  min={10000}
                  max={walletData.walletBalance || undefined}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  placeholder="Masukkan nominal Rupiah..."
                  className="w-full bg-cream border border-hairline rounded-xl px-4 py-2.5 text-sm font-bold text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>

              <button
                type="submit"
                disabled={withdrawing || walletData.walletBalance < 10000}
                className="bg-rose-dusty hover:bg-rose-dustyHover disabled:bg-hairline disabled:text-charcoal-muted text-white text-xs font-bold tracking-wider px-7 py-3 rounded-full inline-flex items-center justify-center gap-2 transition-colors shrink-0"
              >
                <ArrowUpRight className="w-4 h-4" />
                <span>{withdrawing ? 'MEMPROSES...' : 'TARIK DANA LANGSUNG'}</span>
              </button>
            </div>
          </form>
        </div>
      </div>

      {/* Navigasi Tab Riwayat */}
      <div className="flex flex-wrap items-center gap-2 border-b border-hairline pb-3">
        {[
          { key: 'orders', label: `Pesanan Saya (${orders.length})`, icon: Package },
          {
            key: 'escrow',
            label: `Mutasi Rekening Escrow (${walletData.escrowHistory?.length || 0})`,
            icon: Lock,
          },
          {
            key: 'withdrawals',
            label: `Riwayat Penarikan Bank (${walletData.withdrawals?.length || 0})`,
            icon: Clock,
          },
        ].map((tab) => {
          const Icon = tab.icon;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 rounded-full text-xs font-bold inline-flex items-center gap-2 transition-colors ${
                activeTab === tab.key
                  ? 'bg-rose-dusty text-white'
                  : 'bg-white text-charcoal border border-hairline hover:bg-blush-soft'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Isi Tab */}
      {loading ? (
        <div className="bg-white rounded-3xl border border-hairline p-10 h-60 animate-pulse" />
      ) : activeTab === 'orders' ? (
        <div className="space-y-4">
          {orders.length === 0 ? (
            <div className="bg-white rounded-3xl border border-hairline p-10 text-center space-y-3">
              <p className="font-serif text-lg font-bold text-charcoal">Belum Ada Pesanan</p>
              <Link
                to="/products"
                className="inline-block bg-rose-dusty text-white text-xs font-bold px-6 py-2.5 rounded-full"
              >
                Mulai Belanja Preloved
              </Link>
            </div>
          ) : (
            orders.map((ord) => {
              const meta = ORDER_STATUS_META[ord.orderStatus] || ORDER_STATUS_META.paid_in_escrow;
              // Aturan bug fix: Tombol Batalkan hanya tampil sebelum in_transit
              const allowCancel =
                user.userType === 'customer' &&
                ['paid_in_escrow', 'verifying', 'verified_shipping'].includes(ord.orderStatus);

              return (
                <div
                  key={ord._id}
                  className="bg-white rounded-2xl border border-hairline p-5 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 shadow-editorial"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={ord.items?.[0]?.mainImg}
                      alt={ord.items?.[0]?.title}
                      onError={(e) => handleImageFallback(e, ord.items?.[0]?.title)}
                      className="w-20 h-20 rounded-xl object-cover bg-cream border border-hairline shrink-0"
                    />
                    <div className="space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-xs font-bold text-rose-dusty">{ord.orderCode}</span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getToneClasses(
                            meta.tone
                          )}`}
                        >
                          {meta.label}
                        </span>
                      </div>
                      <h3 className="font-serif text-base font-bold text-charcoal">
                        {ord.items?.[0]?.title}
                        {ord.items?.length > 1 && ` (+${ord.items.length - 1} produk lainnya)`}
                      </h3>
                      <p className="text-xs text-charcoal-muted">
                        Total Escrow: <strong className="text-charcoal">{formatRupiah(ord.totalAmount)}</strong>{' '}
                        · {formatDateID(ord.orderDate)}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto justify-end">
                    {allowCancel && (
                      <button
                        type="button"
                        onClick={() => handleQuickCancelOrder(ord._id)}
                        className="px-4 py-2 rounded-full border border-hairline text-xs font-semibold text-status-redText hover:bg-status-redBg inline-flex items-center gap-1"
                      >
                        <XCircle className="w-3.5 h-3.5" />
                        <span>Batalkan</span>
                      </button>
                    )}

                    <Link
                      to={`/orders/${ord._id}`}
                      className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5"
                    >
                      <Eye className="w-3.5 h-3.5" />
                      <span>Detail & Timeline Escrow</span>
                    </Link>
                  </div>
                </div>
              );
            })
          )}
        </div>
      ) : activeTab === 'escrow' ? (
        <div className="bg-white rounded-3xl border border-hairline overflow-hidden shadow-editorial">
          {walletData.escrowHistory?.length === 0 ? (
            <p className="p-8 text-center text-xs text-charcoal-muted">
              Belum ada mutasi transaksi Escrow.
            </p>
          ) : (
            <div className="divide-y divide-hairline">
              {walletData.escrowHistory.map((esc) => {
                const em = ESCROW_STATUS_META[esc.status] || ESCROW_STATUS_META.held_in_escrow;
                return (
                  <div
                    key={esc._id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-charcoal">
                          Order {esc.orderId?.orderCode || '-'}
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getToneClasses(
                            em.tone
                          )}`}
                        >
                          {em.label}
                        </span>
                      </div>
                      <p className="text-xs text-charcoal-muted mt-1">
                        {esc.ledgerLogs?.[esc.ledgerLogs.length - 1]?.note ||
                          'Dana terlindungi di dalam sistem Escrow.'}
                      </p>
                    </div>
                    <div className="text-left sm:text-right shrink-0">
                      <span className="text-sm font-bold text-charcoal block">
                        {formatRupiah(esc.amount)}
                      </span>
                      {esc.orderId?._id && (
                        <Link
                          to={`/orders/${esc.orderId._id}`}
                          className="text-[11px] font-semibold text-rose-dusty hover:underline"
                        >
                          Lihat Jejak Audit →
                        </Link>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      ) : (
        <div className="bg-white rounded-3xl border border-hairline overflow-hidden shadow-editorial">
          {walletData.withdrawals?.length === 0 ? (
            <p className="p-8 text-center text-xs text-charcoal-muted">
              Belum ada pengajuan penarikan dana ke rekening pribadi.
            </p>
          ) : (
            <div className="divide-y divide-hairline">
              {walletData.withdrawals.map((wd) => {
                const wm = WITHDRAWAL_STATUS_META[wd.status] || WITHDRAWAL_STATUS_META.pending;
                return (
                  <div
                    key={wd._id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-charcoal">
                          {wd.bankDetails?.bankName} · {wd.bankDetails?.accountNumber} (a.n.{' '}
                          {wd.bankDetails?.accountHolder})
                        </span>
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-[11px] font-bold ${getToneClasses(
                            wm.tone
                          )}`}
                        >
                          {wm.label}
                        </span>
                      </div>
                      <p className="text-[11px] text-charcoal-muted">
                        Sumber:{' '}
                        {wd.source === 'escrow_refund'
                          ? 'Refund Mandiri Barang Palsu (Escrow)'
                          : 'Pencairan Penjualan Preloved'}{' '}
                        · Diajukan {formatDateID(wd.createdAt, true)}
                      </p>
                      {wd.adminNote && (
                        <p className="text-xs text-charcoal font-medium">Catatan: {wd.adminNote}</p>
                      )}
                    </div>
                    <span className="text-base font-bold text-rose-dusty shrink-0">
                      {formatRupiah(wd.amount)}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default WalletProfile;
