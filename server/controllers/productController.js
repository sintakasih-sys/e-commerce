import Product from '../models/Product.js';
import AdminConfig from '../models/AdminConfig.js';
import User from '../models/User.js';
import Cart from '../models/Cart.js';
import Review from '../models/Review.js';
import Order from '../models/Order.js';
import { calculateDiscountPercentage } from '../utils/pricing.js';

export const getPublicConfig = async (req, res, next) => {
  try {
    let config = await AdminConfig.findOne();
    if (!config) {
      config = await AdminConfig.create({ categories: [] });
    }
    return res.json(config);
  } catch (error) {
    next(error);
  }
};

export const getProducts = async (req, res, next) => {
  try {
    const {
      search,
      category,
      gender,
      condition,
      minPrice,
      maxPrice,
      verifiedOnly,
      sort,
      sellerId,
      scope,
    } = req.query;

    const filter = {};

    // Mode manajemen untuk Seller (produk milik sendiri) atau Admin (semua produk)
    const isAdminManage = scope === 'manage' && req.user && req.user.userType === 'admin';
    const isSellerManage =
      scope === 'manage' && req.user && req.user.userType === 'seller';

    if (isSellerManage) {
      filter.sellerId = req.user._id;
    } else if (isAdminManage) {
      if (sellerId) filter.sellerId = sellerId;
    } else {
      // Katalog publik: sembunyikan produk dari penjual yang disuspend & produk palsu
      const suspendedSellers = await User.find({ isSuspended: true }).select('_id');
      const suspendedIds = suspendedSellers.map((s) => s._id);

      if (sellerId) {
        filter.sellerId = sellerId;
      } else if (suspendedIds.length > 0) {
        filter.sellerId = { $nin: suspendedIds };
      }

      if (verifiedOnly === 'true') {
        filter.authenticityStatus = 'verified_authentic';
      } else {
        filter.authenticityStatus = { $ne: 'rejected_fake' };
      }
    }

    if (search && String(search).trim()) {
      const q = String(search).trim();
      filter.$or = [
        { title: { $regex: q, $options: 'i' } },
        { brand: { $regex: q, $options: 'i' } },
        { description: { $regex: q, $options: 'i' } },
      ];
    }

    if (category && category !== 'all') {
      filter.category = category;
    }

    if (gender && gender !== 'all') {
      filter.gender = gender;
    }

    if (condition && condition !== 'all') {
      filter.condition = condition;
    }

    if (minPrice || maxPrice) {
      filter.price = {};
      if (minPrice && !Number.isNaN(Number(minPrice))) {
        filter.price.$gte = Number(minPrice);
      }
      if (maxPrice && !Number.isNaN(Number(maxPrice))) {
        filter.price.$lte = Number(maxPrice);
      }
      if (Object.keys(filter.price).length === 0) delete filter.price;
    }

    let sortOption = { createdAt: -1 };
    if (sort === 'price_asc') sortOption = { price: 1 };
    else if (sort === 'price_desc') sortOption = { price: -1 };
    else if (sort === 'discount') sortOption = { discount: -1 };
    else if (sort === 'popular') sortOption = { rating: -1, authScore: -1 };
    else if (sort === 'newest') sortOption = { createdAt: -1 };

    const products = await Product.find(filter)
      .populate('sellerId', 'username email fakeStrikeCount isSuspended')
      .sort(sortOption);

    return res.json(products);
  } catch (error) {
    next(error);
  }
};

export const getProductById = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id).populate(
      'sellerId',
      'username email fakeStrikeCount isSuspended createdAt'
    );

    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    }

    const isOwnerOrAdmin =
      req.user &&
      (req.user.userType === 'admin' ||
        String(product.sellerId?._id) === String(req.user._id));

    if (!isOwnerOrAdmin) {
      if (product.authenticityStatus === 'rejected_fake' || product.sellerId?.isSuspended) {
        return res.status(404).json({
          message: 'Produk ini tidak tersedia karena tidak memenuhi standar keaslian LemariOri.',
        });
      }
    }

    return res.json(product);
  } catch (error) {
    next(error);
  }
};

export const createProduct = async (req, res, next) => {
  try {
    const {
      title,
      brand,
      description,
      mainImg,
      authImages,
      carousel,
      size,
      sizes,
      condition,
      category,
      gender,
      price,
      originalPrice,
      stock,
    } = req.body;

    const normalizedSizes = Array.isArray(sizes)
      ? sizes.map((s) => String(s).trim()).filter(Boolean)
      : [];
    const primarySize = String(size || normalizedSizes[0] || '').trim();

    if (!title || !brand || !description || !mainImg || !primarySize || !condition || !category) {
      return res.status(400).json({
        message: 'Mohon lengkapi seluruh informasi wajib produk.',
      });
    }

    if (!authImages?.brandTag || !authImages?.washTag || !authImages?.stitching) {
      return res.status(400).json({
        message:
          'Wajib menyertakan foto autentikasi minimal Brand Tag, Wash Tag, dan Detail Jahitan untuk kurasi keaslian.',
      });
    }

    const sellPrice = Math.round(Number(price));
    const retailPrice = Math.max(sellPrice, Math.round(Number(originalPrice) || sellPrice));
    if (!sellPrice || sellPrice < 1000) {
      return res.status(400).json({ message: 'Harga jual produk tidak valid.' });
    }

    const discount = calculateDiscountPercentage(sellPrice, retailPrice);
    const isAdmin = req.user.userType === 'admin';

    const product = await Product.create({
      sellerId: req.user._id,
      title: String(title).trim(),
      brand: String(brand).trim(),
      description: String(description).trim(),
      mainImg: String(mainImg).trim(),
      authImages: {
        brandTag: String(authImages.brandTag || '').trim(),
        washTag: String(authImages.washTag || '').trim(),
        stitching: String(authImages.stitching || '').trim(),
        serialCode: String(authImages.serialCode || '').trim(),
        defects: Array.isArray(authImages.defects)
          ? authImages.defects.filter((d) => String(d).trim())
          : [],
      },
      carousel: Array.isArray(carousel) ? carousel.filter((c) => String(c).trim()) : [],
      sizes: normalizedSizes.length > 0 ? normalizedSizes : [primarySize],
      size: primarySize,
      condition,
      category: String(category).trim(),
      gender: gender || 'Unisex',
      price: sellPrice,
      originalPrice: retailPrice,
      discount,
      stock: Math.max(0, Math.round(Number(stock ?? 1))),
      authenticityStatus: isAdmin ? 'verified_authentic' : 'pending_review',
      authScore: isAdmin ? 96 : 0,
      authNotes: isAdmin
        ? 'Diverifikasi langsung oleh Tim Kurator LemariOri.'
        : 'Menunggu pemeriksaan foto tag & jahitan oleh Kurator Keaslian.',
    });

    return res.status(201).json({
      message: isAdmin
        ? 'Produk berhasil ditambahkan dan langsung terverifikasi asli.'
        : 'Produk berhasil diunggah dan masuk antrean Legit Check Kurator.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const updateProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    }

    const isOwner = String(product.sellerId) === String(req.user._id);
    const isAdmin = req.user.userType === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'Anda tidak memiliki akses untuk mengubah produk ini.',
      });
    }

    const {
      title,
      brand,
      description,
      mainImg,
      authImages,
      carousel,
      size,
      condition,
      category,
      gender,
      price,
      originalPrice,
      stock,
    } = req.body;

    if (title !== undefined) product.title = String(title).trim();
    if (brand !== undefined) product.brand = String(brand).trim();
    if (description !== undefined) product.description = String(description).trim();
    if (mainImg !== undefined) product.mainImg = String(mainImg).trim();
    if (size !== undefined) product.size = String(size).trim();
    if (condition !== undefined) product.condition = condition;
    if (category !== undefined) product.category = String(category).trim();
    if (gender !== undefined) product.gender = gender;
    if (stock !== undefined) product.stock = Math.max(0, Math.round(Number(stock)));
    if (Array.isArray(carousel)) {
      product.carousel = carousel.filter((c) => String(c).trim());
    }

    if (authImages) {
      product.authImages = {
        brandTag:
          authImages.brandTag !== undefined
            ? String(authImages.brandTag).trim()
            : product.authImages?.brandTag || '',
        washTag:
          authImages.washTag !== undefined
            ? String(authImages.washTag).trim()
            : product.authImages?.washTag || '',
        stitching:
          authImages.stitching !== undefined
            ? String(authImages.stitching).trim()
            : product.authImages?.stitching || '',
        serialCode:
          authImages.serialCode !== undefined
            ? String(authImages.serialCode).trim()
            : product.authImages?.serialCode || '',
        defects: Array.isArray(authImages.defects)
          ? authImages.defects.filter((d) => String(d).trim())
          : product.authImages?.defects || [],
      };

      // Jika seller memperbarui foto autentikasi pada produk yang sebelumnya ditolak, kembalikan ke pending_review
      if (!isAdmin && product.authenticityStatus === 'rejected_fake') {
        product.authenticityStatus = 'pending_review';
        product.authNotes = 'Foto autentikasi diperbarui oleh penjual, menunggu peninjauan ulang.';
      }
    }

    const sellPrice = price !== undefined ? Math.round(Number(price)) : product.price;
    const retailPrice =
      originalPrice !== undefined
        ? Math.max(sellPrice, Math.round(Number(originalPrice)))
        : Math.max(sellPrice, product.originalPrice);

    product.price = sellPrice;
    product.originalPrice = retailPrice;
    product.discount = calculateDiscountPercentage(sellPrice, retailPrice);

    await product.save();

    return res.json({
      message: 'Data produk berhasil diperbarui.',
      product,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteProduct = async (req, res, next) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    }

    const isOwner = String(product.sellerId) === String(req.user._id);
    const isAdmin = req.user.userType === 'admin';
    if (!isOwner && !isAdmin) {
      return res.status(403).json({
        message: 'Anda tidak memiliki izin untuk menghapus produk ini.',
      });
    }

    await Cart.deleteMany({ productId: product._id });
    await product.deleteOne();

    return res.json({
      message: 'Produk berhasil dihapus dari katalog.',
    });
  } catch (error) {
    next(error);
  }
};

export const getProductReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ productId: req.params.id })
      .populate('buyerId', 'username')
      .sort({ createdAt: -1 });
    return res.json(reviews);
  } catch (error) {
    next(error);
  }
};

export const createProductReview = async (req, res, next) => {
  try {
    const productId = req.params.id;
    const { orderId, rating, comment } = req.body;

    const numericRating = Number(rating);
    if (!numericRating || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({ message: 'Rating harus bernilai antara 1 hingga 5 bintang.' });
    }
    if (!comment || !String(comment).trim()) {
      return res.status(400).json({ message: 'Mohon tulis ulasan pengalaman Anda.' });
    }

    // Cari pesanan completed milik pembeli yang memuat produk ini
    const orderFilter = {
      userId: req.user._id,
      orderStatus: 'completed',
      'items.productId': productId,
    };
    if (orderId) {
      orderFilter._id = orderId;
    }

    const completedOrder = await Order.findOne(orderFilter);
    if (!completedOrder) {
      return res.status(403).json({
        message:
          'Ulasan hanya dapat diberikan oleh pembeli yang telah mengonfirmasi keaslian & menyelesaikan pesanan produk ini.',
      });
    }

    const existingReview = await Review.findOne({
      productId,
      orderId: completedOrder._id,
      buyerId: req.user._id,
    });
    if (existingReview) {
      return res.status(409).json({
        message: 'Anda sudah memberikan ulasan untuk produk pada pesanan ini.',
      });
    }

    const review = await Review.create({
      productId,
      orderId: completedOrder._id,
      buyerId: req.user._id,
      rating: numericRating,
      comment: String(comment).trim(),
    });

    const allReviews = await Review.find({ productId });
    const avgRating =
      allReviews.reduce((acc, r) => acc + r.rating, 0) / (allReviews.length || 1);

    await Product.findByIdAndUpdate(productId, {
      rating: Number(avgRating.toFixed(1)),
      reviewCount: allReviews.length,
    });

    const populated = await Review.findById(review._id).populate('buyerId', 'username');
    return res.status(201).json({
      message: 'Terima kasih! Ulasan keaslian Anda berhasil dipublikasikan.',
      review: populated,
    });
  } catch (error) {
    next(error);
  }
};
