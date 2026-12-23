import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ShoppingBag, Star } from 'lucide-react';
import VerifiedBadge from './VerifiedBadge';
import { formatRupiah } from '../utils/formatters';
import { handleImageFallback } from '../utils/imageFallback';
import { useAuth } from '../context/AuthContext';
import { useCart } from '../context/CartContext';
import { useToast } from '../context/ToastContext';

const ProductCard = ({ product }) => {
  const { user } = useAuth();
  const { addItemToCart } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [adding, setAdding] = useState(false);

  const handleAddToCart = async (e) => {
    e.preventDefault();
    e.stopPropagation();

    if (!user) {
      showToast('Silakan masuk terlebih dahulu untuk menyimpan ke keranjang.', 'warning');
      navigate('/auth');
      return;
    }

    if (product.stock < 1) {
      showToast('Stok produk ini telah habis.', 'error');
      return;
    }

    try {
      setAdding(true);
      await addItemToCart(product._id, product.size, 1);
      showToast(`"${product.title}" ditambahkan ke keranjang!`);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal menambahkan produk ke keranjang.', 'error');
    } finally {
      setAdding(false);
    }
  };

  const handleShopNow = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      showToast('Silakan masuk terlebih dahulu untuk membeli produk ini.', 'warning');
      navigate('/auth');
      return;
    }
    if (product.stock < 1) {
      showToast('Stok produk ini telah habis.', 'error');
      return;
    }
    navigate('/checkout', {
      state: {
        directItem: {
          productId: product._id,
          title: product.title,
          brand: product.brand,
          mainImg: product.mainImg,
          size: product.size,
          price: product.price,
          originalPrice: product.originalPrice,
          quantity: 1,
        },
      },
    });
  };

  return (
    <div className="group bg-white rounded-2xl border border-hairline overflow-hidden shadow-editorial hover:shadow-cardHover transition-all duration-300 flex flex-col">
      {/* Gambar + Badge Soft Blush di Kiri Atas */}
      <Link
        to={`/products/${product._id}`}
        className="relative aspect-[4/4.3] bg-cream overflow-hidden block"
      >
        <div className="absolute top-3 left-3 z-10">
          <VerifiedBadge
            status={product.authenticityStatus}
            score={product.authScore}
            size="xs"
          />
        </div>

        {product.discount > 0 && (
          <span className="absolute top-3 right-3 z-10 bg-rose-muted text-white text-[10px] font-bold px-2.5 py-0.5 rounded-full">
            Hemat {product.discount}%
          </span>
        )}

        <img
          src={product.mainImg}
          alt={product.title}
          onError={(e) => handleImageFallback(e, product.category)}
          className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-500"
          loading="lazy"
        />

        {product.stock === 0 && (
          <div className="absolute inset-0 bg-espresso/50 flex items-center justify-center">
            <span className="bg-white text-charcoal text-xs font-bold px-4 py-1.5 rounded-full">
              TERJUAL HABIS
            </span>
          </div>
        )}
      </Link>

      {/* Detail Produk */}
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] text-charcoal-muted font-medium mb-1">
            <span className="uppercase tracking-wider text-rose-dusty font-semibold truncate">
              {product.brand}
            </span>
            {product.rating > 0 && (
              <span className="inline-flex items-center gap-1 shrink-0 text-charcoal">
                <Star className="w-3 h-3 fill-gold-warm text-gold-warm" />
                {product.rating.toFixed(1)}
              </span>
            )}
          </div>

          <Link
            to={`/products/${product._id}`}
            className="font-serif text-[16px] font-semibold text-charcoal hover:text-rose-dusty leading-snug line-clamp-2 transition-colors"
          >
            {product.title}
          </Link>

          <p className="text-xs text-charcoal-muted mt-1.5">
            Size: <span className="font-semibold text-charcoal">{product.size}</span> · Kondisi:{' '}
            <span className="font-semibold text-charcoal">{product.condition}</span>
          </p>
        </div>

        <div>
          <div className="flex items-baseline gap-2 flex-wrap mb-3">
            <span className="text-base sm:text-lg font-bold text-charcoal">
              {formatRupiah(product.price)}
            </span>
            {product.originalPrice > product.price && (
              <span className="text-xs text-charcoal-muted line-through">
                {formatRupiah(product.originalPrice)}
              </span>
            )}
          </div>

          <div className="space-y-2">
            <button
              type="button"
              disabled={adding || product.stock === 0}
              onClick={handleAddToCart}
              className="w-full bg-rose-dusty hover:bg-rose-dustyHover disabled:bg-hairline disabled:text-charcoal-muted text-white text-xs font-bold tracking-wider py-2.5 px-4 rounded-full flex items-center justify-center gap-2 transition-colors"
            >
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>
                {product.stock === 0
                  ? 'STOK HABIS'
                  : adding
                  ? 'MENAMBAHKAN...'
                  : 'TAMBAH KE KERANJANG'}
              </span>
            </button>
            {product.stock > 0 && (
              <button
                type="button"
                onClick={handleShopNow}
                className="w-full bg-blush-soft hover:bg-blush text-charcoal border border-hairline text-[11px] font-bold tracking-wide py-2 px-4 rounded-full transition-colors"
              >
                Beli Sekarang (Escrow) →
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProductCard;
