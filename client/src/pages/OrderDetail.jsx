import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import {
  ArrowLeft,
  CheckCircle2,
  ShieldAlert,
  Truck,
  Sparkles,
  Wallet,
  XCircle,
  Clock,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EscrowTimeline from '../components/EscrowTimeline';
import {
  formatRupiah,
  formatDateID,
  ORDER_STATUS_META,
  ESCROW_STATUS_META,
  DISPUTE_REASON_LABELS,
  getToneClasses,
} from '../utils/formatters';
import { handleImageFallback } from '../utils/imageFallback';

const OrderDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user, refreshUser } = useAuth();
  const { showToast } = useToast();

  const [detail, setDetail] = useState(null);
  const [loading, setLoading] = useState(true);
  const [actionBusy, setActionBusy] = useState(false);

  // Form Sengketa Barang Palsu
  const [showDisputeForm, setShowDisputeForm] = useState(false);
  const [reason, setReason] = useState('fake_item');
  const [description, setDescription] = useState('');
  const [evidenceInput, setEvidenceInput] = useState(
    'https://images.unsplash.com/photo-1582719188393-bb71ca45dbb9?auto=format&fit=crop&w=700&q=80'
  );

  // Form Resi (jika dibuka oleh Seller)
  const [trackingInput, setTrackingInput] = useState('');

  const fetchOrderDetail = useCallback(async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/orders/${id}`);
      setDetail(data);
      if (data.order?.trackingNumber) {
        setTrackingInput(data.order.trackingNumber);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Detail pesanan tidak dapat dimuat.', 'error');
      navigate('/wallet');
    } finally {
      setLoading(false);
    }
  }, [id, navigate, showToast]);

  useEffect(() => {
    fetchOrderDetail();
  }, [fetchOrderDetail]);

  if (loading || !detail?.order) {
    return (
      <div className="max-w-5xl mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-hairline p-8 h-80 animate-pulse" />
      </div>
    );
  }

  const { order, escrow, dispute } = detail;
  const statusMeta = ORDER_STATUS_META[order.orderStatus] || ORDER_STATUS_META.paid_in_escrow;
  const escrowMeta = ESCROW_STATUS_META[escrow?.status] || ESCROW_STATUS_META.held_in_escrow;

  const isBuyer = String(order.userId?._id || order.userId) === String(user?._id);
  const isSeller = order.items?.some(
    (it) => String(it.sellerId?._id || it.sellerId) === String(user?._id)
  );
  const isAdmin = user?.userType === 'admin';

  // Aturan wajib: Tombol Batalkan Pesanan HANYA sebelum in_transit
  const canCancel =
    (isBuyer || isAdmin) &&
    ['paid_in_escrow', 'verifying', 'verified_shipping'].includes(order.orderStatus);

  const canSimulateDeliver =
    ['paid_in_escrow', 'verifying', 'verified_shipping', 'in_transit'].includes(
      order.orderStatus
    );

  const canConfirmAuthentic =
    isBuyer && ['delivered', 'in_transit'].includes(order.orderStatus);

  const canOpenDispute =
    isBuyer &&
    !dispute &&
    ['delivered', 'in_transit', 'paid_in_escrow', 'verifying', 'verified_shipping'].includes(
      order.orderStatus
    );

  const handleSimulateDeliver = async () => {
    try {
      setActionBusy(true);
      const { data } = await api.patch(`/orders/${order._id}/simulate-deliver`);
      showToast(data.message);
      await fetchOrderDetail();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menjalankan simulasi.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handleCancelOrder = async () => {
    try {
      setActionBusy(true);
      const { data } = await api.patch(`/orders/${order._id}/cancel`);
      showToast(data.message);
      await refreshUser();
      await fetchOrderDetail();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal membatalkan pesanan.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handleConfirmReceived = async () => {
    try {
      setActionBusy(true);
      const { data } = await api.patch(`/orders/${order._id}/confirm-received`);
      showToast(data.message);
      await refreshUser();
      await fetchOrderDetail();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mengonfirmasi pesanan.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handleSubmitDispute = async (e) => {
    e.preventDefault();
    try {
      setActionBusy(true);
      const evidenceUrls = evidenceInput
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const { data } = await api.post('/disputes', {
        orderId: order._id,
        reason,
        description,
        evidenceUrls,
      });
      showToast(data.message);
      setShowDisputeForm(false);
      await fetchOrderDetail();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mengajukan sengketa.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  const handleShipOrder = async (e) => {
    e.preventDefault();
    try {
      setActionBusy(true);
      const { data } = await api.patch(`/orders/${order._id}/shipping`, {
        trackingNumber: trackingInput,
      });
      showToast(data.message);
      await fetchOrderDetail();
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menyimpan resi.', 'error');
    } finally {
      setActionBusy(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <Link
        to={user?.userType === 'seller' ? '/seller' : user?.userType === 'admin' ? '/admin' : '/wallet'}
        className="inline-flex items-center gap-2 text-xs font-semibold text-charcoal-muted hover:text-rose-dusty"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Daftar Transaksi</span>
      </Link>

      {/* Header Kode Pesanan & Status */}
      <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-7 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-editorial">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-bold uppercase tracking-widest text-rose-dusty">
              Kode Transaksi: {order.orderCode}
            </span>
            <span
              className={`px-3 py-0.5 rounded-full text-[11px] font-bold ${getToneClasses(
                statusMeta.tone
              )}`}
            >
              {statusMeta.label}
            </span>
          </div>
          <h1 className="font-serif text-2xl font-bold text-charcoal mt-1.5">
            Detail Pesanan & Perlindungan Escrow
          </h1>
          <p className="text-xs text-charcoal-muted mt-1">{statusMeta.desc}</p>
        </div>

        <div className="text-left md:text-right">
          <span className="text-[11px] text-charcoal-muted block">Status Dana Escrow</span>
          <span
            className={`inline-block mt-1 px-3.5 py-1 rounded-full text-xs font-bold ${getToneClasses(
              escrowMeta.tone
            )}`}
          >
            {escrowMeta.label}
          </span>
        </div>
      </div>

      {/* Komponen Visual EscrowTimeline + Audit Ledger */}
      <EscrowTimeline orderStatus={order.orderStatus} escrow={escrow} />

      {/* Callout bila sudah Refund 100% ke Dompet Pembeli */}
      {order.orderStatus === 'refunded_to_buyer' && isBuyer && (
        <div className="rounded-3xl bg-status-sageBg border border-[#CBE0CE] p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-bold text-status-sageText">
              100% Dana Refund ({formatRupiah(order.totalAmount)}) Telah Masuk ke Dompet Anda!
            </h3>
            <p className="text-xs text-charcoal">
              Anda dapat langsung menarik dana ini ke rekening BCA/Mandiri/BNI/BRI atau e-wallet
              pribadi tanpa perlu persetujuan penjual.
            </p>
          </div>
          <Link
            to="/wallet"
            className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-6 py-3 rounded-full inline-flex items-center gap-2 shrink-0 shadow-sm"
          >
            <Wallet className="w-4 h-4" />
            <span>Tarik Dana Langsung →</span>
          </Link>
        </div>
      )}

      {/* Panel Aksi Pembeli / Simulator Demo */}
      <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="font-serif text-lg font-bold text-charcoal">
              Tindakan Inspeksi & Pengujian Escrow
            </h2>
            {order.inspectionDeadline && order.orderStatus === 'delivered' && (
              <p className="text-xs text-status-amberText font-semibold flex items-center gap-1.5 mt-1">
                <Clock className="w-3.5 h-3.5" />
                Batas Masa Inspeksi Keaslian 3×24 Jam: {formatDateID(order.inspectionDeadline, true)}
              </p>
            )}
          </div>

          {/* Tombol Mode Demo: Tandai Paket Tiba */}
          {canSimulateDeliver && (
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleSimulateDeliver}
              className="bg-espresso hover:bg-espresso-dark text-blush-soft text-xs font-bold px-4 py-2.5 rounded-full inline-flex items-center gap-2 transition-colors"
            >
              <Sparkles className="w-3.5 h-3.5 text-gold-warm" />
              <span>[Mode Demo] Tandai Paket Tiba (Delivered)</span>
            </button>
          )}
        </div>

        {/* Form Input Resi untuk Penjual */}
        {(isSeller || isAdmin) &&
          ['paid_in_escrow', 'verifying', 'verified_shipping'].includes(order.orderStatus) && (
            <form
              onSubmit={handleShipOrder}
              className="bg-cream rounded-2xl border border-hairline p-4 flex flex-col sm:flex-row gap-3"
            >
              <input
                type="text"
                required
                value={trackingInput}
                onChange={(e) => setTrackingInput(e.target.value)}
                placeholder="Masukkan nomor resi ekspedisi (mis: JNE-LO889120)..."
                className="flex-1 bg-white border border-hairline rounded-xl px-4 py-2 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
              />
              <button
                type="submit"
                disabled={actionBusy}
                className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-5 py-2.5 rounded-full inline-flex items-center justify-center gap-1.5"
              >
                <Truck className="w-3.5 h-3.5" />
                <span>Simpan Resi & Kirim</span>
              </button>
            </form>
          )}

        {/* Tombol Utama Pembeli */}
        <div className="flex flex-wrap items-center gap-3">
          {canConfirmAuthentic && (
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleConfirmReceived}
              className="bg-status-sageText hover:opacity-95 text-white text-xs font-bold px-6 py-3 rounded-full inline-flex items-center gap-2 shadow-sm transition-all"
            >
              <CheckCircle2 className="w-4 h-4" />
              <span>Konfirmasi Asli & Terima Barang</span>
            </button>
          )}

          {canOpenDispute && (
            <button
              type="button"
              disabled={actionBusy}
              onClick={() => setShowDisputeForm((prev) => !prev)}
              className="bg-status-redBg hover:bg-[#F3DADA] text-status-redText border border-[#E6B8B6] text-xs font-bold px-6 py-3 rounded-full inline-flex items-center gap-2 transition-all"
            >
              <ShieldAlert className="w-4 h-4" />
              <span>Indikasi Barang Palsu? Ajukan Sengketa & Bekukan Dana</span>
            </button>
          )}

          {canCancel && (
            <button
              type="button"
              disabled={actionBusy}
              onClick={handleCancelOrder}
              className="bg-cream hover:bg-status-redBg text-charcoal hover:text-status-redText border border-hairline text-xs font-semibold px-5 py-3 rounded-full inline-flex items-center gap-1.5 transition-colors"
            >
              <XCircle className="w-4 h-4" />
              <span>Batalkan Pesanan</span>
            </button>
          )}
        </div>

        {/* Form Klaim Sengketa Barang Palsu */}
        {showDisputeForm && (
          <form
            onSubmit={handleSubmitDispute}
            className="rounded-2xl bg-status-redBg/50 border border-[#E5B8B6] p-5 space-y-4"
          >
            <div>
              <h3 className="font-serif text-base font-bold text-status-redText">
                Formulir Sengketa Barang Palsu & Pembekuan Otomatis Escrow
              </h3>
              <p className="text-xs text-charcoal-muted mt-0.5">
                Begitu laporan dikirim, dana <strong>{formatRupiah(order.totalAmount)}</strong>{' '}
                langsung dibekukan otomatis di Escrow. Penjual tidak dapat mencairkan dana ini.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  Alasan Sengketa Keaslian
                </label>
                <select
                  value={reason}
                  onChange={(e) => setReason(e.target.value)}
                  className="w-full bg-white border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                >
                  <option value="fake_item">{DISPUTE_REASON_LABELS.fake_item}</option>
                  <option value="wrong_tag">{DISPUTE_REASON_LABELS.wrong_tag}</option>
                  <option value="not_as_described">
                    {DISPUTE_REASON_LABELS.not_as_described}
                  </option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-bold text-charcoal mb-1">
                  URL Bukti Foto/Video Unboxing & Tag (pisahkan koma)
                </label>
                <input
                  type="text"
                  required
                  value={evidenceInput}
                  onChange={(e) => setEvidenceInput(e.target.value)}
                  placeholder="https://..."
                  className="w-full bg-white border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1">
                Kronologi & Temuan Ketidaksesuaian Tag/Fisik
              </label>
              <textarea
                rows={3}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Jelaskan bagian tag, font nomor seri, aroma lem, atau jahitan yang terindikasi palsu..."
                className="w-full bg-white border border-hairline rounded-xl p-3.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
              />
            </div>

            <div className="flex items-center gap-3">
              <button
                type="submit"
                disabled={actionBusy}
                className="bg-status-redText hover:opacity-95 text-white text-xs font-bold px-6 py-3 rounded-full"
              >
                {actionBusy ? 'Membekukan Dana...' : 'Kirim Sengketa & Bekukan Dana Escrow'}
              </button>
              <button
                type="button"
                onClick={() => setShowDisputeForm(false)}
                className="text-xs font-semibold text-charcoal-muted hover:text-charcoal"
              >
                Batal
              </button>
            </div>
          </form>
        )}

        {/* Info Sengketa bila sudah ada */}
        {dispute && (
          <div className="rounded-2xl bg-status-redBg/60 border border-[#E5B8B6] p-5 space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold text-status-redText uppercase tracking-wider">
                Laporan Sengketa: {DISPUTE_REASON_LABELS[dispute.reason] || dispute.reason}
              </span>
              <span className="px-3 py-0.5 rounded-full bg-white text-xs font-bold text-status-redText border border-[#E5B8B6]">
                Status: {dispute.status.toUpperCase()}
              </span>
            </div>
            <p className="text-xs text-charcoal leading-relaxed">{dispute.description}</p>
            {dispute.adminDecisionNote && (
              <div className="bg-white/90 rounded-xl p-3 border border-hairline mt-2 text-xs">
                <strong className="text-charcoal block">Putusan Kurator Keaslian:</strong>
                <span className="text-charcoal-muted">{dispute.adminDecisionNote}</span>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Daftar Item & Rincian Pengiriman */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 bg-white rounded-3xl border border-hairline p-6 space-y-4 shadow-editorial">
          <h2 className="font-serif text-lg font-bold text-charcoal">Produk dalam Pesanan</h2>
          {order.items.map((item, idx) => (
            <div
              key={idx}
              className="flex items-center gap-4 border-b border-hairline last:border-b-0 pb-4 last:pb-0"
            >
              <img
                src={item.mainImg}
                alt={item.title}
                onError={(e) => handleImageFallback(e, item.title)}
                className="w-20 h-20 rounded-xl object-cover bg-cream border border-hairline shrink-0"
              />
              <div className="flex-1 min-w-0">
                <span className="text-[11px] font-bold text-rose-dusty uppercase">
                  {item.brand}
                </span>
                <Link
                  to={`/products/${item.productId}`}
                  className="font-serif text-sm sm:text-base font-bold text-charcoal hover:text-rose-dusty block truncate"
                >
                  {item.title}
                </Link>
                <p className="text-xs text-charcoal-muted">
                  Ukuran: {item.size} · Jumlah: {item.quantity} pcs
                </p>
              </div>
              <div className="text-right shrink-0">
                <p className="text-sm font-bold text-charcoal">
                  {formatRupiah(item.priceSnapshot * item.quantity)}
                </p>
                {item.originalPriceSnapshot > item.priceSnapshot && (
                  <p className="text-[11px] text-charcoal-muted line-through">
                    {formatRupiah(item.originalPriceSnapshot * item.quantity)}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        <div className="lg:col-span-5 bg-white rounded-3xl border border-hairline p-6 space-y-4 shadow-editorial">
          <h2 className="font-serif text-lg font-bold text-charcoal">
            Pengiriman & Ringkasan Dana
          </h2>
          <div className="text-xs space-y-1.5 text-charcoal-muted border-b border-hairline pb-4">
            <p>
              <strong className="text-charcoal">Penerima:</strong> {order.shippingAddress?.name} (
              {order.shippingAddress?.mobile})
            </p>
            <p>
              <strong className="text-charcoal">Alamat:</strong> {order.shippingAddress?.address},{' '}
              {order.shippingAddress?.city} {order.shippingAddress?.pincode}
            </p>
            <p>
              <strong className="text-charcoal">Metode Pembayaran:</strong> {order.paymentMethod}
            </p>
            <p>
              <strong className="text-charcoal">Nomor Resi:</strong>{' '}
              {order.trackingNumber || 'Menunggu input resi penjual'}
            </p>
            <p>
              <strong className="text-charcoal">Tanggal Order:</strong>{' '}
              {formatDateID(order.orderDate, true)}
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <div className="flex justify-between text-charcoal-muted">
              <span>Subtotal Produk</span>
              <span>{formatRupiah(order.subtotal)}</span>
            </div>
            <div className="flex justify-between text-charcoal-muted">
              <span>Ongkos Kirim</span>
              <span>
                {order.shippingCost === 0 ? 'GRATIS' : formatRupiah(order.shippingCost)}
              </span>
            </div>
            <div className="flex justify-between text-base font-bold text-charcoal pt-2 border-t border-hairline">
              <span>Total Dana Escrow</span>
              <span className="text-rose-dusty">{formatRupiah(order.totalAmount)}</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default OrderDetail;
