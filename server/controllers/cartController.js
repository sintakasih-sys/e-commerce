import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import { calculateCartSummary } from '../utils/pricing.js';

const buildCartResponse = async (userId) => {
  const rawItems = await Cart.find({ userId })
    .populate({
      path: 'productId',
      populate: { path: 'sellerId', select: 'username isSuspended' },
    })
    .sort({ createdAt: -1 });

  const validItems = [];
  for (const item of rawItems) {
    const p = item.productId;
    if (!p || p.authenticityStatus === 'rejected_fake' || p.sellerId?.isSuspended) {
      await Cart.findByIdAndDelete(item._id);
      continue;
    }
    validItems.push(item);
  }

  const lineItems = validItems.map((item) => ({
    price: item.productId.price,
    originalPrice: item.productId.originalPrice,
    quantity: item.quantity,
  }));

  const summary = calculateCartSummary(lineItems);
  return { items: validItems, summary };
};

export const getCart = async (req, res, next) => {
  try {
    const data = await buildCartResponse(req.user._id);
    return res.json(data);
  } catch (error) {
    next(error);
  }
};

export const addToCart = async (req, res, next) => {
  try {
    const { productId, size, quantity = 1 } = req.body;
    const qtyToAdd = Math.max(1, Math.round(Number(quantity) || 1));

    const product = await Product.findById(productId);
    if (!product || product.authenticityStatus === 'rejected_fake') {
      return res.status(404).json({ message: 'Produk tidak ditemukan atau tidak lolos kurasi.' });
    }

    const seller = await User.findById(product.sellerId);
    if (seller?.isSuspended) {
      return res.status(400).json({ message: 'Penjual produk ini sedang dibekukan.' });
    }

    if (String(product.sellerId) === String(req.user._id)) {
      return res.status(400).json({
        message: 'Anda tidak dapat membeli produk yang Anda jual sendiri.',
      });
    }

    if (product.stock < 1) {
      return res.status(400).json({ message: 'Maaf, stok produk preloved ini sudah habis.' });
    }

    const selectedSize = String(size || product.size).trim();
    const existingItem = await Cart.findOne({
      userId: req.user._id,
      productId: product._id,
      size: selectedSize,
    });

    if (existingItem) {
      const nextQty = existingItem.quantity + qtyToAdd;
      if (nextQty > product.stock) {
        return res.status(400).json({
          message: `Stok tersedia hanya ${product.stock} pcs (di keranjang sudah ada ${existingItem.quantity} pcs).`,
        });
      }
      existingItem.quantity = nextQty;
      existingItem.title = product.title;
      existingItem.description = product.description;
      existingItem.mainImg = product.mainImg;
      existingItem.price = product.price;
      existingItem.discount = product.discount;
      await existingItem.save();
    } else {
      if (qtyToAdd > product.stock) {
        return res.status(400).json({
          message: `Stok tersedia hanya ${product.stock} pcs.`,
        });
      }
      await Cart.create({
        userId: req.user._id,
        productId: product._id,
        title: product.title,
        description: product.description,
        mainImg: product.mainImg,
        size: selectedSize,
        quantity: qtyToAdd,
        price: product.price,
        discount: product.discount,
      });
    }

    const data = await buildCartResponse(req.user._id);
    return res.status(201).json({
      message: 'Produk berhasil ditambahkan ke keranjang.',
      ...data,
    });
  } catch (error) {
    next(error);
  }
};

export const updateCartItemQuantity = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const { quantity } = req.body;
    const nextQty = Math.round(Number(quantity));

    if (!nextQty || nextQty < 1) {
      return res.status(400).json({ message: 'Kuantitas minimal adalah 1.' });
    }

    const cartItem = await Cart.findOne({ _id: itemId, userId: req.user._id });
    if (!cartItem) {
      return res.status(404).json({ message: 'Item keranjang tidak ditemukan.' });
    }

    const product = await Product.findById(cartItem.productId);
    if (!product) {
      await cartItem.deleteOne();
      return res.status(404).json({ message: 'Produk sudah tidak tersedia.' });
    }

    if (nextQty > product.stock) {
      return res.status(400).json({
        message: `Stok maksimal untuk koleksi preloved ini hanya ${product.stock} pcs.`,
      });
    }

    cartItem.quantity = nextQty;
    await cartItem.save();

    const data = await buildCartResponse(req.user._id);
    return res.json({
      message: 'Kuantitas keranjang diperbarui.',
      ...data,
    });
  } catch (error) {
    next(error);
  }
};

export const removeCartItem = async (req, res, next) => {
  try {
    const { itemId } = req.params;
    const deleted = await Cart.findOneAndDelete({ _id: itemId, userId: req.user._id });
    if (!deleted) {
      return res.status(404).json({ message: 'Item keranjang tidak ditemukan.' });
    }

    const data = await buildCartResponse(req.user._id);
    return res.json({
      message: 'Produk dihapus dari keranjang.',
      ...data,
    });
  } catch (error) {
    next(error);
  }
};
