import Order from '../models/Order.js';
import Cart from '../models/Cart.js';
import Product from '../models/Product.js';
import User from '../models/User.js';
import EscrowTransaction from '../models/EscrowTransaction.js';
import Dispute from '../models/Dispute.js';
import { calculateCartSummary } from '../utils/pricing.js';

const generateOrderCode = () => {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  const d = String(now.getDate()).padStart(2, '0');
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `LO-${y}${m}${d}-${rand}`;
};

export const checkoutOrder = async (req, res, next) => {
  const decrementedProducts = [];

  try {
    const { shippingAddress, paymentMethod, directItem } = req.body;

    if (
      !shippingAddress?.name ||
      !shippingAddress?.email ||
      !shippingAddress?.mobile ||
      !shippingAddress?.address ||
      !shippingAddress?.city ||
      !shippingAddress?.pincode
    ) {
      return res.status(400).json({
        message: 'Mohon lengkapi seluruh informasi alamat pengiriman.',
      });
    }

    if (!paymentMethod) {
      return res.status(400).json({
        message: 'Pilih metode pembayaran Escrow terlebih dahulu.',
      });
    }

    let sourceItems = [];
    let isFromCart = false;

    if (directItem && directItem.productId) {
      sourceItems = [
        {
          productId: directItem.productId,
          size: directItem.size,
          quantity: Math.max(1, Math.round(Number(directItem.quantity) || 1)),
        },
      ];
    } else {
      const cartDocs = await Cart.find({ userId: req.user._id });
      if (!cartDocs.length) {
        return res.status(400).json({
          message: 'Keranjang belanja Anda masih kosong.',
        });
      }
      sourceItems = cartDocs.map((c) => ({
        productId: c.productId,
        size: c.size,
        quantity: c.quantity,
      }));
      isFromCart = true;
    }

    // Validasi & kurangi stok secara atomik, ambil harga murni dari database
    const verifiedOrderItems = [];
    const pricingInputs = [];

    for (const src of sourceItems) {
      const productCheck = await Product.findById(src.productId).populate(
        'sellerId',
        'username isSuspended'
      );

      if (!productCheck) {
        throw Object.assign(new Error('Salah satu produk tidak ditemukan.'), { statusCode: 404 });
      }
      if (productCheck.authenticityStatus === 'rejected_fake') {
        throw Object.assign(
          new Error(`Produk "${productCheck.title}" tidak lolos verifikasi keaslian.`),
          { statusCode: 400 }
        );
      }
      if (productCheck.sellerId?.isSuspended) {
        throw Object.assign(
          new Error(`Penjual untuk "${productCheck.title}" sedang dibekukan.`),
          { statusCode: 400 }
        );
      }
      if (String(productCheck.sellerId?._id) === String(req.user._id)) {
        throw Object.assign(
          new Error(`Anda tidak dapat membeli produk milik sendiri ("${productCheck.title}").`),
          { statusCode: 400 }
        );
      }

      const updatedProd = await Product.findOneAndUpdate(
        { _id: productCheck._id, stock: { $gte: src.quantity } },
        { $inc: { stock: -src.quantity } },
        { new: true }
      );

      if (!updatedProd) {
        throw Object.assign(
          new Error(`Stok produk "${productCheck.title}" tidak mencukupi.`),
          { statusCode: 400 }
        );
      }

      decrementedProducts.push({ productId: updatedProd._id, quantity: src.quantity });

      verifiedOrderItems.push({
        productId: updatedProd._id,
        sellerId: productCheck.sellerId._id,
        title: updatedProd.title,
        description: updatedProd.description,
        brand: updatedProd.brand,
        mainImg: updatedProd.mainImg,
        size: String(src.size || updatedProd.size),
        quantity: src.quantity,
        priceSnapshot: updatedProd.price,
        originalPriceSnapshot: updatedProd.originalPrice,
        discountSnapshot: updatedProd.discount || 0,
      });

      pricingInputs.push({
        price: updatedProd.price,
        originalPrice: updatedProd.originalPrice,
        quantity: src.quantity,
      });
    }

    // Hitung subtotal, ongkir, dan totalAmount 100% di sisi server
    const pricing = calculateCartSummary(pricingInputs);

    const order = await Order.create({
      orderCode: generateOrderCode(),
      userId: req.user._id,
      items: verifiedOrderItems,
      shippingAddress: {
        name: String(shippingAddress.name).trim(),
        email: String(shippingAddress.email).trim(),
        mobile: String(shippingAddress.mobile).trim(),
        address: String(shippingAddress.address).trim(),
        city: String(shippingAddress.city).trim(),
        pincode: String(shippingAddress.pincode).trim(),
      },
      paymentMethod: String(paymentMethod).trim(),
      subtotal: pricing.subtotal,
      shippingCost: pricing.shippingCost,
      totalAmount: pricing.totalAmount,
      orderDate: new Date(),
      orderStatus: 'paid_in_escrow',
    });

    // Hitung alokasi dana per penjual (tetap tertahan di Escrow, saldo penjual Rp 0 bertambah saat ini)
    const shareMap = new Map();
    verifiedOrderItems.forEach((it) => {
      const key = String(it.sellerId);
      const prev = shareMap.get(key) || 0;
      shareMap.set(key, prev + it.priceSnapshot * it.quantity);
    });

    const sellerEntries = Array.from(shareMap.entries());
    const sellerShares = sellerEntries.map(([sId, itemSub], idx) => ({
      sellerId: sId,
      amount: idx === 0 ? itemSub + pricing.shippingCost : itemSub,
    }));

    const primarySellerId = verifiedOrderItems[0].sellerId;

    const escrow = await EscrowTransaction.create({
      orderId: order._id,
      buyerId: req.user._id,
      sellerId: primarySellerId,
      sellerShares,
      amount: pricing.totalAmount,
      status: 'held_in_escrow',
      verificationResult: 'pending',
      ledgerLogs: [
        {
          action: 'PAYMENT_HELD_IN_ESCROW',
          actorId: req.user._id,
          note: `Pembayaran ${order.paymentMethod} sebesar Rp ${pricing.totalAmount.toLocaleString(
            'id-ID'
          )} diterima dan ditahan 100% di Rekening Bersama Escrow LemariOri. Saldo penjual belum bertambah.`,
          timestamp: new Date(),
        },
      ],
    });

    if (isFromCart) {
      await Cart.deleteMany({ userId: req.user._id });
    }

    return res.status(201).json({
      message:
        'Pembayaran berhasil! Dana Anda kini ditahan 100% dengan aman di sistem Escrow LemariOri.',
      order,
      escrow,
    });
  } catch (error) {
    // Rollback stok bila terjadi kegagalan di tengah proses
    for (const item of decrementedProducts) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      });
    }
    next(error);
  }
};

export const getMyOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({ userId: req.user._id }).sort({ createdAt: -1 }).lean();
    const orderIds = orders.map((o) => o._id);

    const escrows = await EscrowTransaction.find({ orderId: { $in: orderIds } }).lean();
    const disputes = await Dispute.find({ orderId: { $in: orderIds } }).lean();

    const escrowMap = new Map(escrows.map((e) => [String(e.orderId), e]));
    const disputeMap = new Map(disputes.map((d) => [String(d.orderId), d]));

    const enriched = orders.map((o) => ({
      ...o,
      escrow: escrowMap.get(String(o._id)) || null,
      dispute: disputeMap.get(String(o._id)) || null,
    }));

    return res.json(enriched);
  } catch (error) {
    next(error);
  }
};

export const getSellerOrders = async (req, res, next) => {
  try {
    const filter =
      req.user.userType === 'admin' ? {} : { 'items.sellerId': req.user._id };

    const orders = await Order.find(filter)
      .populate('userId', 'username email')
      .sort({ createdAt: -1 })
      .lean();

    const orderIds = orders.map((o) => o._id);
    const escrows = await EscrowTransaction.find({ orderId: { $in: orderIds } }).lean();
    const disputes = await Dispute.find({ orderId: { $in: orderIds } }).lean();

    const escrowMap = new Map(escrows.map((e) => [String(e.orderId), e]));
    const disputeMap = new Map(disputes.map((d) => [String(d.orderId), d]));

    const enriched = orders.map((o) => ({
      ...o,
      escrow: escrowMap.get(String(o._id)) || null,
      dispute: disputeMap.get(String(o._id)) || null,
    }));

    return res.json(enriched);
  } catch (error) {
    next(error);
  }
};

export const getOrderById = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id)
      .populate('userId', 'username email')
      .populate('items.sellerId', 'username email fakeStrikeCount isSuspended');

    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    const isBuyer = String(order.userId?._id) === String(req.user._id);
    const isSeller = order.items.some(
      (it) => String(it.sellerId?._id || it.sellerId) === String(req.user._id)
    );
    const isAdmin = req.user.userType === 'admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      return res.status(403).json({
        message: 'Akses ditolak. Anda bukan pemilik transaksi ini.',
      });
    }

    const escrow = await EscrowTransaction.findOne({ orderId: order._id })
      .populate('buyerId', 'username email')
      .populate('sellerId', 'username email')
      .populate('verifiedBy', 'username email');

    const dispute = await Dispute.findOne({ orderId: order._id });

    return res.json({ order, escrow, dispute });
  } catch (error) {
    next(error);
  }
};

export const updateOrderShipping = async (req, res, next) => {
  try {
    const { trackingNumber } = req.body;
    if (!trackingNumber || !String(trackingNumber).trim()) {
      return res.status(400).json({ message: 'Nomor resi pengiriman wajib diisi.' });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    const isSeller = order.items.some(
      (it) => String(it.sellerId) === String(req.user._id)
    );
    const isAdmin = req.user.userType === 'admin';
    if (!isSeller && !isAdmin) {
      return res.status(403).json({
        message: 'Hanya penjual terkait yang dapat menginput nomor resi.',
      });
    }

    if (!['paid_in_escrow', 'verifying', 'verified_shipping'].includes(order.orderStatus)) {
      return res.status(400).json({
        message: `Resi tidak dapat diinput pada status pesanan '${order.orderStatus}'.`,
      });
    }

    order.trackingNumber = String(trackingNumber).trim().toUpperCase();
    order.orderStatus = 'in_transit';
    await order.save();

    const escrow = await EscrowTransaction.findOneAndUpdate(
      { orderId: order._id },
      {
        $push: {
          ledgerLogs: {
            action: 'ORDER_SHIPPED_IN_TRANSIT',
            actorId: req.user._id,
            note: `Paket dikirim oleh penjual dengan nomor resi ${order.trackingNumber}. Dana tetap ditahan di Escrow.`,
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    return res.json({
      message: `Nomor resi ${order.trackingNumber} berhasil disimpan. Status pesanan kini Dalam Pengiriman.`,
      order,
      escrow,
    });
  } catch (error) {
    next(error);
  }
};

export const cancelOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    const isBuyer = String(order.userId) === String(req.user._id);
    const isAdmin = req.user.userType === 'admin';
    if (!isBuyer && !isAdmin) {
      return res.status(403).json({
        message: 'Anda tidak memiliki izin untuk membatalkan pesanan ini.',
      });
    }

    // WAJIB DITOLAK jika sudah in_transit, delivered, completed, disputed, refunded, atau cancelled
    if (!['paid_in_escrow', 'verifying', 'verified_shipping'].includes(order.orderStatus)) {
      return res.status(400).json({
        message:
          'Pesanan tidak dapat dibatalkan karena paket sudah dalam pengiriman atau telah diproses.',
      });
    }

    // Update atomik pada Escrow agar tidak pernah double-refund
    const escrow = await EscrowTransaction.findOneAndUpdate(
      { orderId: order._id, status: 'held_in_escrow' },
      {
        $set: { status: 'refunded_to_buyer_wallet' },
        $push: {
          ledgerLogs: {
            action: 'ORDER_CANCELLED_REFUNDED',
            actorId: req.user._id,
            note: 'Pesanan dibatalkan sebelum pengiriman. 100% dana Escrow dikembalikan ke Saldo Dompet Pembeli.',
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!escrow) {
      return res.status(409).json({
        message: 'Dana Escrow pesanan ini tidak lagi berstatus ditahan.',
      });
    }

    order.orderStatus = 'cancelled';
    await order.save();

    // Kembalikan stok produk
    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.productId, {
        $inc: { stock: item.quantity },
      });
    }

    // Kreditkan dana kembali ke dompet pembeli
    await User.findByIdAndUpdate(order.userId, {
      $inc: { walletBalance: escrow.amount },
    });

    return res.json({
      message:
        'Pesanan berhasil dibatalkan. Dana 100% telah dikembalikan ke Saldo Dompet Refund Anda.',
      order,
      escrow,
    });
  } catch (error) {
    next(error);
  }
};

export const simulateDeliverOrder = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    const isBuyer = String(order.userId) === String(req.user._id);
    const isSeller = order.items.some((it) => String(it.sellerId) === String(req.user._id));
    const isAdmin = req.user.userType === 'admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      return res.status(403).json({ message: 'Akses ditolak.' });
    }

    if (!['paid_in_escrow', 'verifying', 'verified_shipping', 'in_transit'].includes(order.orderStatus)) {
      return res.status(400).json({
        message: `Simulasi paket tiba tidak dapat dijalankan pada status '${order.orderStatus}'.`,
      });
    }

    const now = new Date();
    const deadline = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000); // 3x24 jam

    if (!order.trackingNumber) {
      order.trackingNumber = `JNE-LO${Math.floor(100000 + Math.random() * 900000)}`;
    }
    order.deliveryDate = now;
    order.inspectionDeadline = deadline;
    order.orderStatus = 'delivered';
    await order.save();

    const escrow = await EscrowTransaction.findOneAndUpdate(
      { orderId: order._id },
      {
        $push: {
          ledgerLogs: {
            action: 'PACKAGE_DELIVERED_INSPECTION_STARTED',
            actorId: req.user._id,
            note: `[Mode Demo] Paket tiba di alamat pembeli. Masa inspeksi keaslian 3x24 jam dimulai hingga ${deadline.toLocaleDateString(
              'id-ID'
            )}. Dana masih ditahan di Escrow.`,
            timestamp: now,
          },
        },
      },
      { new: true }
    );

    return res.json({
      message:
        'Simulasi berhasil: Paket ditandai Tiba (Delivered). Masa inspeksi keaslian 3×24 jam bagi pembeli kini aktif!',
      order,
      escrow,
    });
  } catch (error) {
    next(error);
  }
};

export const confirmOrderReceived = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    if (String(order.userId) !== String(req.user._id)) {
      return res.status(403).json({
        message: 'Hanya pembeli pesanan ini yang dapat mengonfirmasi penerimaan & keaslian barang.',
      });
    }

    if (!['delivered', 'in_transit'].includes(order.orderStatus)) {
      return res.status(400).json({
        message: 'Konfirmasi barang diterima hanya dapat dilakukan setelah paket dikirim/tiba.',
      });
    }

    // State machine atomik: hanya lepas jika masih held_in_escrow
    const escrow = await EscrowTransaction.findOneAndUpdate(
      { orderId: order._id, status: 'held_in_escrow' },
      {
        $set: {
          status: 'released_to_seller',
          verificationResult: 'authentic',
        },
        $push: {
          ledgerLogs: {
            action: 'ESCROW_RELEASED_TO_SELLER',
            actorId: req.user._id,
            note: 'Pembeli mengonfirmasi barang ASLI & sesuai deskripsi. Dana Escrow dicairkan otomatis ke Saldo Dompet Penjual.',
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!escrow) {
      return res.status(409).json({
        message: 'Dana Escrow sudah diproses sebelumnya atau sedang dibekukan dalam sengketa.',
      });
    }

    order.orderStatus = 'completed';
    if (!order.deliveryDate) order.deliveryDate = new Date();
    await order.save();

    // Kreditkan saldo masing-masing penjual
    if (escrow.sellerShares && escrow.sellerShares.length > 0) {
      for (const share of escrow.sellerShares) {
        await User.findByIdAndUpdate(share.sellerId, {
          $inc: { walletBalance: share.amount },
        });
      }
    } else {
      await User.findByIdAndUpdate(escrow.sellerId, {
        $inc: { walletBalance: escrow.amount },
      });
    }

    return res.json({
      message:
        'Terima kasih! Keaslian dikonfirmasi dan dana Escrow telah diteruskan ke penjual.',
      order,
      escrow,
    });
  } catch (error) {
    next(error);
  }
};

export const getEscrowByOrderId = async (req, res, next) => {
  try {
    const order = await Order.findById(req.params.orderId);
    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    const isBuyer = String(order.userId) === String(req.user._id);
    const isSeller = order.items.some((it) => String(it.sellerId) === String(req.user._id));
    const isAdmin = req.user.userType === 'admin';

    if (!isBuyer && !isSeller && !isAdmin) {
      return res.status(403).json({ message: 'Akses ke data Escrow ini ditolak.' });
    }

    const escrow = await EscrowTransaction.findOne({ orderId: order._id })
      .populate('buyerId', 'username email')
      .populate('sellerId', 'username email')
      .populate('verifiedBy', 'username email');

    if (!escrow) {
      return res.status(404).json({ message: 'Data transaksi Escrow tidak ditemukan.' });
    }

    return res.json(escrow);
  } catch (error) {
    next(error);
  }
};
