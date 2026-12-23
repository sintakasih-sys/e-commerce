import React, { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShoppingBag,
  ShieldCheck,
  Lock,
  Star,
  AlertCircle,
  CheckCircle2,
  ArrowLeft,
  Store,
  Send,
} from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';
import VerifiedBadge from '../components/VerifiedBadge';
import ProductCard from '../components/ProductCard';
import { formatRupiah, formatDateID } from '../utils/formatters';
import { handleImageFallback } from '../utils/imageFallback';

const ProductDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { addItemToCart } = useCart();
  const { showToast } = useToast();

  const [product, setProduct] = useState(null);
  const [recommended, setRecommended] = useState([]);
  const [reviews, setReviews] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeImg, setActiveImg] = useState('');
  const [selectedSize, setSelectedSize] = useState('');
  const [quantity, setQuantity] = useState(1);
  const [submittingCart, setSubmittingCart] = useState(false);

  const [canReviewOrder, setCanReviewOrder] = useState(null);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewComment, setReviewComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);

  useEffect(() => {
    const loadDetail = async () => {
      try {
        setLoading(true);
        const [prodRes, revRes] = await Promise.all([
          api.get(`/products/${id}`),
          api.get(`/products/${id}/reviews`),
        ]);
        setProduct(prodRes.data);
        setActiveImg(prodRes.data.mainImg);
        setSelectedSize(prodRes.data.size || prodRes.data.sizes?.[0] || 'One Size');
        setReviews(revRes.data || []);

        try {
          const { data: recData } = await api.get(
            `/products?category=${prodRes.data.category}&verifiedOnly=true`
          );
          setRecommended(
            (recData || []).filter((item) => String(item._id) !== String(id)).slice(0, 4)
          );
        } catch {
          setRecommended([]);
        }

        if (user && user.userType === 'customer') {
          try {
            const { data: myOrders } = await api.get('/orders/my');
            const eligible = (myOrders || []).find(
              (o) =>
                o.orderStatus === 'completed' &&
                o.items?.some((it) => String(it.productId) === String(id))
            );
            setCanReviewOrder(eligible || null);
          } catch {
            setCanReviewOrder(null);
          }
        }
      } catch (err) {
        showToast(err.response?.data?.message || 'Produk tidak ditemukan.', 'error');
        navigate('/products');
      } finally {
        setLoading(false);
      }
    };
    loadDetail();
  }, [id, user, navigate, showToast]);

  if (loading || !product) {
    return (
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white rounded-3xl border border-hairline p-8 h-96 animate-pulse" />
      </div>
    );
  }

  const galleryImages = [
    { label: 'Foto Utama', url: product.mainImg },
    ...(product.carousel || []).map((url, idx) => ({ label: `Sudut ${idx + 2}`, url })),
    ...(product.authImages?.brandTag
      ? [{ label: 'Brand Tag', url: product.authImages.brandTag }]
      : []),
    ...(product.authImages?.washTag
      ? [{ label: 'Wash Tag', url: product.authImages.washTag }]
      : []),
    ...(product.authImages?.stitching
      ? [{ label: 'Jahitan', url: product.authImages.stitching }]
      : []),
    ...(product.authImages?.serialCode
      ? [{ label: 'Kode Seri', url: product.authImages.serialCode }]
      : []),
  ];

  const handleAdd = async () => {
    if (!user) {
      showToast('Silakan masuk untuk berbelanja dengan proteksi Escrow.', 'warning');
      navigate('/auth');
      return;
    }
    try {
      setSubmittingCart(true);
      await addItemToCart(product._id, selectedSize || product.size, quantity);
      showToast('Produk berhasil ditambahkan ke keranjang!');
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menambahkan ke keranjang.', 'error');
    } finally {
      setSubmittingCart(false);
    }
  };

  const handleBuyNowEscrow = () => {
    if (!user) {
      showToast('Silakan masuk untuk melanjutkan pembayaran ke Escrow.', 'warning');
      navigate('/auth');
      return;
    }
    navigate('/checkout', {
      state: {
        directItem: {
          productId: product._id,
          title: product.title,
          brand: product.brand,
          mainImg: product.mainImg,
          size: selectedSize || product.size,
          price: product.price,
          originalPrice: product.originalPrice,
          quantity,
        },
      },
    });
  };

  const handleReviewSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmittingReview(true);
      const { data } = await api.post(`/products/${product._id}/reviews`, {
        orderId: canReviewOrder?._id,
        rating: reviewRating,
        comment: reviewComment,
      });
      setReviews((prev) => [data.review, ...prev]);
      setReviewComment('');
      showToast(data.message);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal mengirim ulasan.', 'error');
    } finally {
      setSubmittingReview(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
      <Link
        to="/products"
        className="inline-flex items-center gap-2 text-xs font-semibold text-charcoal-muted hover:text-rose-dusty"
      >
        <ArrowLeft className="w-4 h-4" />
        <span>Kembali ke Katalog Preloved</span>
      </Link>

      {/* Panel Utama */}
      <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-8 shadow-editorial">
        {/* Galeri Foto & Bukti Tag Keaslian */}
        <div className="lg:col-span-6 space-y-4">
          <div className="relative aspect-square rounded-2xl overflow-hidden bg-cream border border-hairline">
            <div className="absolute top-4 left-4 z-10">
              <VerifiedBadge
                status={product.authenticityStatus}
                score={product.authScore}
                size="md"
              />
            </div>
            <img
              src={activeImg || product.mainImg}
              alt={product.title}
              onError={(e) => handleImageFallback(e, product.category)}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5">
            {galleryImages.map((img, idx) => (
              <button
                key={`${img.label}-${idx}`}
                type="button"
                onClick={() => setActiveImg(img.url)}
                className={`rounded-xl overflow-hidden border p-1 bg-cream text-center transition-all ${
                  activeImg === img.url
                    ? 'border-rose-dusty ring-2 ring-rose-dusty/30'
                    : 'border-hairline hover:border-rose-muted'
                }`}
              >
                <div className="aspect-square rounded-lg overflow-hidden mb-1">
                  <img
                    src={img.url}
                    alt={img.label}
                    onError={(e) => handleImageFallback(e, img.label)}
                    className="w-full h-full object-cover"
                  />
                </div>
                <span className="block text-[10px] font-semibold text-charcoal truncate">
                  {img.label}
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Informasi Produk & Jaminan Escrow */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-widest text-rose-dusty">
                {product.brand} · {product.gender}
              </span>
              {product.rating > 0 && (
                <span className="inline-flex items-center gap-1 text-xs font-bold text-charcoal bg-cream px-3 py-1 rounded-full border border-hairline">
                  <Star className="w-3.5 h-3.5 fill-gold-warm text-gold-warm" />
                  {product.rating.toFixed(1)} ({reviews.length} ulasan asli)
                </span>
              )}
            </div>

            <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal leading-snug">
              {product.title}
            </h1>

            <div className="flex items-baseline gap-3 flex-wrap">
              <span className="text-2xl sm:text-3xl font-bold text-charcoal">
                {formatRupiah(product.price)}
              </span>
              {product.originalPrice > product.price && (
                <>
                  <span className="text-sm text-charcoal-muted line-through">
                    Harga Ritel Baru: {formatRupiah(product.originalPrice)}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blush text-rose-dusty text-xs font-bold">
                    Hemat {product.discount}%
                  </span>
                </>
              )}
            </div>

            {/* Spesifikasi Ringkas */}
            <div className="grid grid-cols-3 gap-3 pt-1">
              <div className="bg-cream rounded-xl p-3 border border-hairline">
                <span className="block text-[11px] text-charcoal-muted">Ukuran</span>
                <strong className="text-sm text-charcoal">{product.size}</strong>
              </div>
              <div className="bg-cream rounded-xl p-3 border border-hairline">
                <span className="block text-[11px] text-charcoal-muted">Kondisi Fisik</span>
                <strong className="text-sm text-charcoal">{product.condition}</strong>
              </div>
              <div className="bg-cream rounded-xl p-3 border border-hairline">
                <span className="block text-[11px] text-charcoal-muted">Stok Tersedia</span>
                <strong className="text-sm text-charcoal">{product.stock} pcs</strong>
              </div>
            </div>

            {/* Pilihan Ukuran bila multi-size tersedia */}
            {Array.isArray(product.sizes) && product.sizes.length > 1 && (
              <div className="space-y-1.5">
                <span className="text-xs font-bold text-charcoal">Pilih Ukuran Tersedia:</span>
                <div className="flex flex-wrap gap-2">
                  {product.sizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition-colors ${
                        selectedSize === sz
                          ? 'bg-rose-dusty text-white border-rose-dusty'
                          : 'bg-cream text-charcoal border-hairline hover:bg-blush-soft'
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>
            )}

            <p className="text-xs sm:text-sm text-charcoal-muted leading-relaxed">
              {product.description}
            </p>

            {/* Laporan Hasil Legit Check Kurator */}
            <div className="rounded-2xl bg-status-sageBg/60 border border-[#CBE0CE] p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-status-sageText">
                  <ShieldCheck className="w-4 h-4" />
                  Catatan Legit Check Kurator
                </span>
                {product.authScore > 0 && (
                  <span className="text-xs font-extrabold text-status-sageText">
                    Skor Keaslian: {product.authScore}/100
                  </span>
                )}
              </div>
              <p className="text-xs text-charcoal leading-relaxed">
                {product.authNotes ||
                  'Telah melewati pemeriksaan brand tag, wash tag, dan jahitan oleh Kurator LemariOri.'}
              </p>

              {product.authImages?.defects?.length > 0 && (
                <div className="pt-2 border-t border-[#CBE0CE]/70">
                  <span className="text-[11px] font-bold text-charcoal block mb-1">
                    Transparansi Minus / Jejak Pemakaian Wajar:
                  </span>
                  <ul className="list-disc list-inside text-xs text-charcoal-muted space-y-0.5">
                    {product.authImages.defects.map((def, i) => (
                      <li key={i}>{def}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>

            {/* Kotak Proteksi Escrow */}
            <div className="rounded-2xl bg-blush-soft border border-hairline p-4 flex items-start gap-3">
              <Lock className="w-5 h-5 text-rose-dusty shrink-0 mt-0.5" />
              <div className="text-xs leading-relaxed">
                <strong className="text-charcoal block">
                  100% Dana Ditahan di Escrow LemariOri
                </strong>
                <span className="text-charcoal-muted">
                  Uang Anda tidak masuk ke penjual saat bayar. Jika saat tiba barang terindikasi
                  palsu, dana langsung kembali ke Dompet Anda & dapat ditarik ke rekening pribadi
                  tanpa persetujuan penjual.
                </span>
              </div>
            </div>
          </div>

          {/* Kuantitas & Tombol CTA */}
          <div className="space-y-3 pt-2 border-t border-hairline">
            {product.stock > 0 && (
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold text-charcoal">Jumlah Pembelian:</span>
                <div className="inline-flex items-center bg-cream rounded-full border border-hairline p-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    className="w-7 h-7 rounded-full hover:bg-white font-bold text-sm"
                  >
                    -
                  </button>
                  <span className="px-4 text-xs font-bold">{quantity}</span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(product.stock, q + 1))}
                    className="w-7 h-7 rounded-full hover:bg-white font-bold text-sm"
                  >
                    +
                  </button>
                </div>
              </div>
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                disabled={submittingCart || product.stock === 0}
                onClick={handleAdd}
                className="bg-white hover:bg-blush-soft text-rose-dusty border border-rose-dusty font-bold text-xs tracking-wider py-3.5 px-5 rounded-full flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
              >
                <ShoppingBag className="w-4 h-4" />
                <span>TAMBAH KE KERANJANG</span>
              </button>

              <button
                type="button"
                disabled={product.stock === 0}
                onClick={handleBuyNowEscrow}
                className="bg-rose-dusty hover:bg-rose-dustyHover text-white font-bold text-xs tracking-wider py-3.5 px-5 rounded-full flex items-center justify-center gap-2 transition-colors shadow-sm disabled:opacity-50"
              >
                <Lock className="w-4 h-4" />
                <span>{product.stock === 0 ? 'STOK HABIS' : 'BELI AMAN VIA ESCROW'}</span>
              </button>
            </div>

            {/* Info Penjual */}
            <div className="flex items-center justify-between pt-2 text-xs text-charcoal-muted">
              <span className="inline-flex items-center gap-1.5">
                <Store className="w-3.5 h-3.5 text-rose-dusty" />
                Penjual: <strong className="text-charcoal">{product.sellerId?.username || 'Seller Terverifikasi'}</strong>
              </span>
              <span className="inline-flex items-center gap-1 text-status-sageText font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Rekam Jejak Keaslian Terjaga
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Bagian Ulasan Pembeli Terverifikasi */}
      <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 space-y-6 shadow-editorial">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
              Hanya dari Pesanan Selesai
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal">
              Ulasan Pembeli Terverifikasi ({reviews.length})
            </h2>
          </div>
        </div>

        {canReviewOrder && (
          <form
            onSubmit={handleReviewSubmit}
            className="bg-blush-soft/70 rounded-2xl border border-hairline p-5 space-y-3"
          >
            <p className="text-xs font-bold text-charcoal">
              Anda telah menyelesaikan pesanan ({canReviewOrder.orderCode}). Bagikan ulasan keaslian
              produk ini:
            </p>
            <div className="flex items-center gap-3">
              <span className="text-xs text-charcoal-muted">Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setReviewRating(star)}
                  className="p-0.5"
                >
                  <Star
                    className={`w-5 h-5 ${
                      star <= reviewRating
                        ? 'fill-gold-warm text-gold-warm'
                        : 'text-charcoal-muted'
                    }`}
                  />
                </button>
              ))}
            </div>
            <textarea
              rows={2}
              required
              value={reviewComment}
              onChange={(e) => setReviewComment(e.target.value)}
              placeholder="Ceritakan kondisi fisik, kecocokan tag keaslian, dan pengalaman Escrow Anda..."
              className="w-full bg-white rounded-xl border border-hairline p-3 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
            />
            <button
              type="submit"
              disabled={submittingReview}
              className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-5 py-2.5 rounded-full inline-flex items-center gap-1.5"
            >
              <Send className="w-3.5 h-3.5" />
              <span>{submittingReview ? 'Mengirim...' : 'Kirim Ulasan'}</span>
            </button>
          </form>
        )}

        {reviews.length === 0 ? (
          <div className="text-center py-6 text-xs text-charcoal-muted flex flex-col items-center gap-2">
            <AlertCircle className="w-5 h-5 text-rose-muted" />
            <span>Belum ada ulasan tertulis untuk koleksi ini.</span>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {reviews.map((rev) => (
              <div
                key={rev._id}
                className="bg-cream rounded-2xl border border-hairline p-4 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-charcoal">
                    {rev.buyerId?.username || 'Pembeli Terverifikasi'}
                  </span>
                  <span className="text-[11px] text-charcoal-muted">
                    {formatDateID(rev.createdAt)}
                  </span>
                </div>
                <div className="flex items-center gap-0.5">
                  {[1, 2, 3, 4, 5].map((s) => (
                    <Star
                      key={s}
                      className={`w-3.5 h-3.5 ${
                        s <= rev.rating ? 'fill-gold-warm text-gold-warm' : 'text-hairline'
                      }`}
                    />
                  ))}
                </div>
                <p className="text-xs text-charcoal leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        )}
      </div>
      {/* Bagian Rekomendasi Untuk Anda (Recommended for You - Sesuai Skenario PDF) */}
      {recommended.length > 0 && (
        <div className="space-y-5">
          <div>
            <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
              Dipilih Khusus Sesuai Gaya Anda
            </span>
            <h2 className="font-serif text-xl sm:text-2xl font-bold text-charcoal mt-1">
              Rekomendasi Untuk Anda
            </h2>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {recommended.map((rec) => (
              <ProductCard key={rec._id} product={rec} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetail;
