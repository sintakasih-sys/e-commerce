import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Lock, ShieldCheck, Sparkles, ArrowLeft } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import EscrowTimeline from '../components/EscrowTimeline';
import { formatRupiah } from '../utils/formatters';

const PAYMENT_OPTIONS = [
  'QRIS Escrow (Instan)',
  'BCA Virtual Account',
  'Mandiri Virtual Account',
  'BNI Virtual Account',
  'BRI Virtual Account',
  'GoPay Escrow',
  'OVO Escrow',
  'DANA Escrow',
];

const Checkout = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { items: cartItems, summary: cartSummary, fetchCart } = useCart();
  const { showToast } = useToast();

  const directItem = location.state?.directItem || null;

  const [shippingAddress, setShippingAddress] = useState({
    name: user?.username || '',
    email: user?.email || '',
    mobile: '081288990011',
    address: 'Jl. Melawai Raya No. 15, Kebayoran Baru',
    city: 'Jakarta Selatan',
    pincode: '12160',
  });
  const [paymentMethod, setPaymentMethod] = useState(PAYMENT_OPTIONS[0]);
  const [submitting, setSubmitting] = useState(false);

  if (!user) {
    navigate('/auth');
    return null;
  }

  // Estimasi tampilan UI (backend tetap akan menghitung ulang 100% murni dari database!)
  const previewItems = directItem
    ? [
        {
          _id: directItem.productId,
          title: directItem.title,
          brand: directItem.brand,
          size: directItem.size,
          quantity: directItem.quantity,
          price: directItem.price,
        },
      ]
    : cartItems.map((c) => ({
        _id: c._id,
        title: c.productId?.title,
        brand: c.productId?.brand,
        size: c.size,
        quantity: c.quantity,
        price: c.productId?.price || 0,
      }));

  const previewSubtotal = directItem
    ? directItem.price * directItem.quantity
    : cartSummary.subtotal;
  const previewShipping =
    previewSubtotal === 0 ? 0 : previewSubtotal >= 500000 ? 0 : 22000;
  const previewTotal = previewSubtotal + previewShipping;

  const handleCheckoutSubmit = async (e) => {
    e.preventDefault();
    if (previewItems.length === 0) {
      showToast('Tidak ada produk untuk dibayar.', 'warning');
      return;
    }

    try {
      setSubmitting(true);
      const payload = {
        shippingAddress,
        paymentMethod,
        ...(directItem
          ? {
              directItem: {
                productId: directItem.productId,
                size: directItem.size,
                quantity: directItem.quantity,
              },
            }
          : {}),
      };

      const { data } = await api.post('/orders/checkout', payload);
      await fetchCart();
      showToast(data.message);
      navigate(`/orders/${data.order._id}`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Checkout gagal diproses.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <Link
        to="/cart"
        className="inline-flex items-center gap-2 text-xs font-semibold text-charcoal-muted hover:text-rose-dusty"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Keranjang</span>
      </Link>

      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
          Rekening Bersama Terproteksi
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
          Checkout & Proteksi Escrow 100%
        </h1>
      </div>

      <EscrowTimeline orderStatus="paid_in_escrow" compact />

      <form onSubmit={handleCheckoutSubmit} className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Form Alamat & Metode Pembayaran */}
        <div className="lg:col-span-7 space-y-6">
          <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-7 space-y-4 shadow-editorial">
            <h2 className="font-serif text-xl font-bold text-charcoal">
              1. Alamat Pengiriman Pembeli
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Nama Penerima
                </label>
                <input
                  type="text"
                  required
                  value={shippingAddress.name}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, name: e.target.value })
                  }
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Email Notifikasi Escrow
                </label>
                <input
                  type="email"
                  required
                  value={shippingAddress.email}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, email: e.target.value })
                  }
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Nomor WhatsApp / HP
                </label>
                <input
                  type="text"
                  required
                  value={shippingAddress.mobile}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, mobile: e.target.value })
                  }
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Kota</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.city}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, city: e.target.value })
                  }
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="sm:col-span-2">
                <label className="block text-xs font-semibold text-charcoal mb-1">
                  Alamat Lengkap
                </label>
                <input
                  type="text"
                  required
                  value={shippingAddress.address}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, address: e.target.value })
                  }
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-charcoal mb-1">Kode Pos</label>
                <input
                  type="text"
                  required
                  value={shippingAddress.pincode}
                  onChange={(e) =>
                    setShippingAddress({ ...shippingAddress, pincode: e.target.value })
                  }
                  className="w-full bg-cream border border-hairline rounded-xl px-3.5 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                />
              </div>
            </div>
          </div>

          <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-7 space-y-4 shadow-editorial">
            <h2 className="font-serif text-xl font-bold text-charcoal">
              2. Metode Pembayaran ke Rekening Escrow
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {PAYMENT_OPTIONS.map((opt) => (
                <label
                  key={opt}
                  className={`flex items-center gap-3 p-3.5 rounded-2xl border cursor-pointer transition-all ${
                    paymentMethod === opt
                      ? 'bg-blush-soft border-rose-dusty font-bold text-charcoal'
                      : 'bg-cream border-hairline text-charcoal hover:bg-blush-soft/50'
                  }`}
                >
                  <input
                    type="radio"
                    name="paymentMethod"
                    value={opt}
                    checked={paymentMethod === opt}
                    onChange={() => setPaymentMethod(opt)}
                    className="accent-[#A97E72]"
                  />
                  <span className="text-xs">{opt}</span>
                </label>
              ))}
            </div>
          </div>
        </div>

        {/* Ringkasan & Simulator Bayar ke Escrow */}
        <div className="lg:col-span-5">
          <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-7 space-y-5 shadow-editorial sticky top-28">
            <h2 className="font-serif text-xl font-bold text-charcoal">Ringkasan Pesanan</h2>

            <div className="space-y-3 max-h-60 overflow-y-auto pr-1">
              {previewItems.map((it) => (
                <div
                  key={it._id}
                  className="flex items-center justify-between gap-3 text-xs border-b border-hairline pb-2.5"
                >
                  <div className="min-w-0">
                    <p className="font-bold text-charcoal truncate">{it.title}</p>
                    <p className="text-charcoal-muted">
                      Size {it.size} × {it.quantity}
                    </p>
                  </div>
                  <span className="font-bold text-charcoal shrink-0">
                    {formatRupiah(it.price * it.quantity)}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2 text-xs border-b border-hairline pb-4">
              <div className="flex justify-between text-charcoal-muted">
                <span>Subtotal Produk (Dihitung Server)</span>
                <span>{formatRupiah(previewSubtotal)}</span>
              </div>
              <div className="flex justify-between text-charcoal-muted">
                <span>Ongkos Kirim Terproteksi</span>
                <span>
                  {previewShipping === 0 ? (
                    <strong className="text-status-sageText">GRATIS</strong>
                  ) : (
                    formatRupiah(previewShipping)
                  )}
                </span>
              </div>
            </div>

            <div className="flex justify-between items-baseline">
              <span className="text-sm font-bold text-charcoal">Total Dana Masuk Escrow</span>
              <span className="text-2xl font-bold text-rose-dusty">
                {formatRupiah(previewTotal)}
              </span>
            </div>

            <div className="rounded-2xl bg-status-sageBg/80 border border-[#CBE0CE] p-3.5 text-xs text-status-sageText space-y-1">
              <div className="font-bold flex items-center gap-1.5">
                <ShieldCheck className="w-4 h-4" />
                <span>Proteksi Anti-Barang-Palsu Aktif</span>
              </div>
              <p className="text-[11px] leading-relaxed">
                Saldo penjual tetap <strong>Rp 0</strong> saat Anda membayar. Jika produk terbukti
                palsu, dana kembali 100% ke Dompet Anda & ditarik mandiri tanpa persetujuan penjual.
              </p>
            </div>

            {/* Panel Simulator Pengujian Lokal: Bayar ke Escrow */}
            <div className="rounded-2xl bg-cream border border-dashed border-rose-muted p-3.5 space-y-2">
              <span className="inline-flex items-center gap-1 text-[10px] font-bold uppercase tracking-wider text-rose-dusty">
                <Sparkles className="w-3.5 h-3.5 text-gold-warm" />
                Mode Demo · Simulator Pembayaran Lokal
              </span>
              <button
                type="submit"
                disabled={submitting || previewItems.length === 0}
                className="w-full bg-rose-dusty hover:bg-rose-dustyHover text-white font-bold text-xs tracking-wider py-3.5 px-6 rounded-full flex items-center justify-center gap-2 shadow-md transition-colors disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                <span>
                  {submitting
                    ? 'MEMPROSES ESCROW...'
                    : `BAYAR KE ESCROW (${formatRupiah(previewTotal)})`}
                </span>
              </button>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
