import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Trash2, Lock, ShoppingBag, ArrowRight, ShieldCheck } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import EscrowTimeline from '../components/EscrowTimeline';
import VerifiedBadge from '../components/VerifiedBadge';
import { formatRupiah } from '../utils/formatters';
import { handleImageFallback } from '../utils/imageFallback';

const Cart = () => {
  const { user } = useAuth();
  const { items, summary, updateItemQty, removeItem } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [busyId, setBusyId] = useState('');

  if (!user) {
    return (
      <div className="max-w-3xl mx-auto px-4 py-16 text-center space-y-4">
        <div className="bg-white rounded-3xl border border-hairline p-10 shadow-editorial space-y-4">
          <ShoppingBag className="w-10 h-10 text-rose-dusty mx-auto" />
          <h1 className="font-serif text-2xl font-bold text-charcoal">
            Masuk untuk Melihat Keranjang Escrow Anda
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted">
            Simpan koleksi preloved original pilihan Anda dan nikmati jaminan 100% dana aman di
            Escrow.
          </p>
          <Link
            to="/auth"
            className="inline-flex items-center gap-2 bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-7 py-3 rounded-full"
          >
            Masuk / Daftar Sekarang
          </Link>
        </div>
      </div>
    );
  }

  const handleQtyChange = async (item, delta) => {
    const nextQty = item.quantity + delta;
    if (nextQty < 1) return;
    if (nextQty > (item.productId?.stock || 1)) {
      showToast(
        `Stok maksimal untuk "${item.productId?.title}" hanya ${item.productId?.stock} pcs.`,
        'warning'
      );
      return;
    }

    try {
      setBusyId(item._id);
      await updateItemQty(item._id, nextQty);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mengubah kuantitas.', 'error');
    } finally {
      setBusyId('');
    }
  };

  const handleRemove = async (itemId) => {
    try {
      setBusyId(itemId);
      await removeItem(itemId);
      showToast('Produk dihapus dari keranjang.');
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menghapus produk.', 'error');
    } finally {
      setBusyId('');
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div>
        <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
          Keranjang Terproteksi
        </span>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
          Keranjang Belanja Anda
        </h1>
      </div>

      {/* Indikator Transparan Dana Ditahan di Escrow */}
      <EscrowTimeline orderStatus="paid_in_escrow" compact />

      {items.length === 0 ? (
        <div className="bg-white rounded-3xl border border-hairline p-12 text-center space-y-4 shadow-editorial">
          <ShoppingBag className="w-10 h-10 text-rose-muted mx-auto" />
          <h2 className="font-serif text-xl font-bold text-charcoal">
            Keranjang Anda Masih Kosong
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-muted max-w-md mx-auto">
            Temukan jaket vintage, sneakers original, dan tas terverifikasi dengan perlindungan
            Escrow 100%.
          </p>
          <Link
            to="/products"
            className="inline-flex items-center gap-2 bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-6 py-3 rounded-full"
          >
            <span>Jelajahi Katalog</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Daftar Item Keranjang */}
          <div className="lg:col-span-8 space-y-4">
            {items.map((item) => {
              const prod = item.productId;
              if (!prod) return null;
              return (
                <div
                  key={item._id}
                  className="bg-white rounded-2xl border border-hairline p-4 sm:p-5 flex flex-col sm:flex-row items-start sm:items-center gap-4 shadow-editorial"
                >
                  <Link
                    to={`/products/${prod._id}`}
                    className="w-24 h-24 rounded-xl overflow-hidden bg-cream border border-hairline shrink-0"
                  >
                    <img
                      src={prod.mainImg}
                      alt={prod.title}
                      onError={(e) => handleImageFallback(e, prod.category)}
                      className="w-full h-full object-cover"
                    />
                  </Link>

                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-[11px] font-bold uppercase tracking-wider text-rose-dusty">
                        {prod.brand}
                      </span>
                      <VerifiedBadge
                        status={prod.authenticityStatus}
                        score={prod.authScore}
                        size="xs"
                      />
                    </div>

                    <Link
                      to={`/products/${prod._id}`}
                      className="font-serif text-base font-bold text-charcoal hover:text-rose-dusty block truncate"
                    >
                      {prod.title}
                    </Link>

                    <p className="text-xs text-charcoal-muted">
                      Ukuran: <strong className="text-charcoal">{item.size}</strong> · Kondisi:{' '}
                      <strong className="text-charcoal">{prod.condition}</strong> · Stok tersedia:{' '}
                      {prod.stock}
                    </p>

                    <div className="flex items-baseline gap-2 pt-1">
                      <span className="text-sm sm:text-base font-bold text-charcoal">
                        {formatRupiah(prod.price)}
                      </span>
                      {prod.originalPrice > prod.price && (
                        <span className="text-xs text-charcoal-muted line-through">
                          {formatRupiah(prod.originalPrice)}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Kontrol Kuantitas + / - dan Hapus */}
                  <div className="flex sm:flex-col items-center sm:items-end justify-between w-full sm:w-auto gap-3">
                    <div className="inline-flex items-center bg-cream rounded-full border border-hairline p-1">
                      <button
                        type="button"
                        disabled={busyId === item._id || item.quantity <= 1}
                        onClick={() => handleQtyChange(item, -1)}
                        className="w-7 h-7 rounded-full hover:bg-white font-bold text-sm disabled:opacity-40"
                        aria-label="Kurangi jumlah"
                      >
                        -
                      </button>
                      <span className="px-3.5 text-xs font-bold text-charcoal">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        disabled={busyId === item._id || item.quantity >= prod.stock}
                        onClick={() => handleQtyChange(item, 1)}
                        className="w-7 h-7 rounded-full hover:bg-white font-bold text-sm disabled:opacity-40"
                        aria-label="Tambah jumlah"
                      >
                        +
                      </button>
                    </div>

                    <button
                      type="button"
                      disabled={busyId === item._id}
                      onClick={() => handleRemove(item._id)}
                      className="inline-flex items-center gap-1 text-xs font-semibold text-status-redText hover:underline"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Hapus</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Ringkasan Harga (100% Sinkron dari Helper Backend) */}
          <div className="lg:col-span-4">
            <div className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial sticky top-28">
              <h2 className="font-serif text-xl font-bold text-charcoal">
                Rincian Pembayaran Escrow
              </h2>

              <div className="space-y-2.5 text-xs border-b border-hairline pb-4">
                <div className="flex justify-between text-charcoal-muted">
                  <span>Total Harga Ritel Baru</span>
                  <span>{formatRupiah(summary.totalOriginalPrice)}</span>
                </div>
                <div className="flex justify-between text-status-sageText font-semibold">
                  <span>Hemat Belanja Preloved</span>
                  <span>- {formatRupiah(summary.totalRetailSavings)}</span>
                </div>
                <div className="flex justify-between text-charcoal font-medium pt-1">
                  <span>Subtotal Produk</span>
                  <span>{formatRupiah(summary.subtotal)}</span>
                </div>
                <div className="flex justify-between text-charcoal">
                  <span>Ongkos Kirim Terproteksi</span>
                  <span>
                    {summary.shippingCost === 0 ? (
                      <strong className="text-status-sageText">GRATIS</strong>
                    ) : (
                      formatRupiah(summary.shippingCost)
                    )}
                  </span>
                </div>
              </div>

              <div className="flex justify-between items-baseline">
                <span className="text-sm font-bold text-charcoal">Total Ditahan di Escrow</span>
                <span className="text-xl font-bold text-rose-dusty">
                  {formatRupiah(summary.totalAmount)}
                </span>
              </div>

              <div className="rounded-2xl bg-blush-soft p-3.5 flex items-start gap-2.5 text-[11px] text-charcoal leading-relaxed">
                <ShieldCheck className="w-4 h-4 text-rose-dusty shrink-0 mt-0.5" />
                <span>
                  Dana <strong>{formatRupiah(summary.totalAmount)}</strong> ditahan 100% di Escrow
                  LemariOri dan tidak masuk ke penjual sebelum Anda konfirmasi barang asli.
                </span>
              </div>

              <button
                type="button"
                onClick={() => navigate('/checkout')}
                className="w-full bg-rose-dusty hover:bg-rose-dustyHover text-white font-bold text-xs tracking-wider py-3.5 px-6 rounded-full flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <Lock className="w-4 h-4" />
                <span>LANJUT KE CHECKOUT ESCROW</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Cart;
