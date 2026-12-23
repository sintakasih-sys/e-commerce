import User from '../models/User.js';
import Product from '../models/Product.js';
import Order from '../models/Order.js';
import EscrowTransaction from '../models/EscrowTransaction.js';
import Dispute from '../models/Dispute.js';
import WithdrawalRequest from '../models/WithdrawalRequest.js';
import AdminConfig from '../models/AdminConfig.js';

export const getAdminSummary = async (req, res, next) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalSellers,
      totalProducts,
      pendingProductsCount,
      totalOrders,
      activeDisputesCount,
      pendingWithdrawalsCount,
      heldEscrows,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ userType: 'customer' }),
      User.countDocuments({ userType: 'seller' }),
      Product.countDocuments(),
      Product.countDocuments({ authenticityStatus: 'pending_review' }),
      Order.countDocuments(),
      Dispute.countDocuments({ status: { $in: ['open', 'under_review'] } }),
      WithdrawalRequest.countDocuments({ status: { $in: ['pending', 'processed'] } }),
      EscrowTransaction.find({ status: { $in: ['held_in_escrow', 'frozen_dispute'] } }).select(
        'amount status'
      ),
      Order.find()
        .populate('userId', 'username email')
        .sort({ createdAt: -1 })
        .limit(10)
        .lean(),
    ]);

    const heldEscrowAmount = heldEscrows.reduce((sum, e) => sum + (e.amount || 0), 0);
    const frozenEscrowAmount = heldEscrows
      .filter((e) => e.status === 'frozen_dispute')
      .reduce((sum, e) => sum + (e.amount || 0), 0);

    return res.json({
      totalUsers,
      totalCustomers,
      totalSellers,
      totalProducts,
      pendingProductsCount,
      totalOrders,
      heldEscrowAmount,
      frozenEscrowAmount,
      activeDisputesCount,
      pendingWithdrawalsCount,
      recentOrders,
    });
  } catch (error) {
    next(error);
  }
};

export const updateAdminConfig = async (req, res, next) => {
  try {
    const { banner, bannerUrl, promoBannerTitle, promoBannerSubtitle, categories } = req.body;
    let config = await AdminConfig.findOne();
    if (!config) {
      config = new AdminConfig();
    }

    const nextBanner = bannerUrl !== undefined ? bannerUrl : banner;
    if (nextBanner !== undefined) {
      config.bannerUrl = String(nextBanner).trim();
      config.banner = config.bannerUrl;
    }
    if (promoBannerTitle !== undefined) config.promoBannerTitle = String(promoBannerTitle).trim();
    if (promoBannerSubtitle !== undefined)
      config.promoBannerSubtitle = String(promoBannerSubtitle).trim();

    if (Array.isArray(categories)) {
      config.categories = categories
        .filter((c) => c.name && c.slug)
        .map((c) => ({
          name: String(c.name).trim(),
          slug: String(c.slug)
            .toLowerCase()
            .trim()
            .replace(/\s+/g, '-'),
          imageUrl: String(c.imageUrl || '').trim(),
        }));
    }

    await config.save();
    return res.json({
      message: 'Konfigurasi banner & kategori LemariOri berhasil diperbarui.',
      config,
    });
  } catch (error) {
    next(error);
  }
};

export const getPendingProductsAdmin = async (req, res, next) => {
  try {
    const { status } = req.query;
    const filter = status && status !== 'all' ? { authenticityStatus: status } : { authenticityStatus: 'pending_review' };

    const products = await Product.find(filter)
      .populate('sellerId', 'username email fakeStrikeCount isSuspended')
      .sort({ createdAt: -1 });

    return res.json(products);
  } catch (error) {
    next(error);
  }
};

export const verifyProductAuthenticity = async (req, res, next) => {
  try {
    const { authenticityStatus, authScore, authNotes, giveStrike } = req.body;

    if (!['verified_authentic', 'rejected_fake', 'pending_review'].includes(authenticityStatus)) {
      return res.status(400).json({ message: 'Status verifikasi keaslian tidak valid.' });
    }

    const product = await Product.findById(req.params.id);
    if (!product) {
      return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    }

    const numericScore = Math.min(100, Math.max(0, Math.round(Number(authScore ?? 95))));
    product.authenticityStatus = authenticityStatus;
    product.authScore =
      authenticityStatus === 'rejected_fake' ? Math.min(numericScore, 35) : numericScore;
    product.authNotes =
      String(authNotes || '').trim() ||
      (authenticityStatus === 'verified_authentic'
        ? 'Lolos pemeriksaan Legit Check: Brand tag, wash tag, dan konstruksi jahitan terverifikasi asli.'
        : 'Ditolak Kurator: Detail font tag dan jahitan tidak sesuai standar keaslian pabrikan.');

    await product.save();

    let sellerPenalty = null;
    if (authenticityStatus === 'rejected_fake' && giveStrike) {
      const seller = await User.findById(product.sellerId);
      if (seller) {
        seller.fakeStrikeCount = (seller.fakeStrikeCount || 0) + 1;
        if (seller.fakeStrikeCount >= 2) {
          seller.isSuspended = true;
        }
        await seller.save();
        sellerPenalty = {
          fakeStrikeCount: seller.fakeStrikeCount,
          isSuspended: seller.isSuspended,
        };
      }
    }

    return res.json({
      message:
        authenticityStatus === 'verified_authentic'
          ? `Produk "${product.title}" dinyatakan LOLOS LEGIT CHECK (Skor ${product.authScore}/100).`
          : `Produk "${product.title}" ditolak sebagai terindikasi palsu.`,
      product,
      sellerPenalty,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllUsersAdmin = async (req, res, next) => {
  try {
    const users = await User.find().select('-password').sort({ createdAt: -1 });
    return res.json(users);
  } catch (error) {
    next(error);
  }
};

export const getAllOrdersAdmin = async (req, res, next) => {
  try {
    const orders = await Order.find()
      .populate('userId', 'username email')
      .sort({ createdAt: -1 })
      .lean();

    const orderIds = orders.map((o) => o._id);
    const escrows = await EscrowTransaction.find({ orderId: { $in: orderIds } }).lean();
    const escrowMap = new Map(escrows.map((e) => [String(e.orderId), e]));

    const enriched = orders.map((o) => ({
      ...o,
      escrow: escrowMap.get(String(o._id)) || null,
    }));

    return res.json(enriched);
  } catch (error) {
    next(error);
  }
};

export const updateOrderStatusAdmin = async (req, res, next) => {
  try {
    const { orderStatus, trackingNumber } = req.body;
    const allowedAdminTransitions = [
      'paid_in_escrow',
      'verifying',
      'verified_shipping',
      'in_transit',
      'delivered',
    ];

    if (!allowedAdminTransitions.includes(orderStatus)) {
      return res.status(400).json({
        message:
          'Perubahan status ke selesai/refund harus melalui mekanisme Konfirmasi Pembeli atau Putusan Sengketa Escrow.',
      });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    if (['completed', 'refunded_to_buyer', 'cancelled'].includes(order.orderStatus)) {
      return res.status(400).json({
        message: 'Pesanan yang sudah selesai atau dibatalkan tidak dapat diubah kembali.',
      });
    }

    order.orderStatus = orderStatus;
    if (trackingNumber) {
      order.trackingNumber = String(trackingNumber).trim().toUpperCase();
    }
    if (orderStatus === 'delivered') {
      const now = new Date();
      order.deliveryDate = now;
      order.inspectionDeadline = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
      if (!order.trackingNumber) {
        order.trackingNumber = `JNE-LO${Math.floor(100000 + Math.random() * 900000)}`;
      }
    }
    await order.save();

    await EscrowTransaction.findOneAndUpdate(
      { orderId: order._id },
      {
        $push: {
          ledgerLogs: {
            action: `ADMIN_STATUS_UPDATE_${orderStatus.toUpperCase()}`,
            actorId: req.user._id,
            note: `Status pesanan diperbarui oleh Admin menjadi '${orderStatus}'. Dana tetap terlindungi di Escrow.`,
            timestamp: new Date(),
          },
        },
      }
    );

    return res.json({
      message: `Status pesanan ${order.orderCode} berhasil diperbarui menjadi '${orderStatus}'.`,
      order,
    });
  } catch (error) {
    next(error);
  }
};

export const toggleSuspendUserAdmin = async (req, res, next) => {
  try {
    const targetUser = await User.findById(req.params.id).select('-password');
    if (!targetUser) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    }

    if (targetUser.userType === 'admin') {
      return res.status(400).json({ message: 'Akun Admin/Kurator tidak dapat disuspend.' });
    }

    const { isSuspended } = req.body;
    targetUser.isSuspended =
      typeof isSuspended === 'boolean' ? isSuspended : !targetUser.isSuspended;
    await targetUser.save();

    return res.json({
      message: targetUser.isSuspended
        ? `Akun ${targetUser.username} berhasil dibekukan. Seluruh produknya disembunyikan dari katalog publik.`
        : `Pembekuan akun ${targetUser.username} telah dicabut.`,
      user: targetUser,
    });
  } catch (error) {
    next(error);
  }
};

export const getAllWithdrawalsAdmin = async (req, res, next) => {
  try {
    const withdrawals = await WithdrawalRequest.find()
      .populate('userId', 'username email userType walletBalance')
      .sort({ createdAt: -1 });
    return res.json(withdrawals);
  } catch (error) {
    next(error);
  }
};

export const processWithdrawalAdmin = async (req, res, next) => {
  try {
    const { status, adminNote } = req.body;
    if (!['processed', 'completed', 'rejected'].includes(status)) {
      return res.status(400).json({ message: 'Status pemrosesan penarikan tidak valid.' });
    }

    // Atomik: hanya proses penarikan yang masih pending atau processed
    const withdrawal = await WithdrawalRequest.findOneAndUpdate(
      { _id: req.params.id, status: { $in: ['pending', 'processed'] } },
      {
        $set: {
          status,
          adminNote:
            String(adminNote || '').trim() ||
            (status === 'completed'
              ? 'Dana berhasil ditransfer ke rekening/e-wallet tujuan.'
              : status === 'rejected'
              ? 'Nomor rekening tidak valid. Saldo dikembalikan utuh ke dompet Anda.'
              : 'Sedang dalam antrean kliring transfer bank.'),
          processedAt: new Date(),
        },
      },
      { new: true }
    ).populate('userId', 'username email userType walletBalance');

    if (!withdrawal) {
      return res.status(409).json({
        message: 'Permintaan penarikan tidak ditemukan atau sudah selesai diproses sebelumnya.',
      });
    }

    if (status === 'rejected') {
      // Kembalikan saldo ke dompet pengguna jika transfer ditolak
      await User.findByIdAndUpdate(withdrawal.userId._id || withdrawal.userId, {
        $inc: { walletBalance: withdrawal.amount },
      });
    }

    if (status === 'completed' && withdrawal.source === 'escrow_refund') {
      await EscrowTransaction.updateMany(
        {
          buyerId: withdrawal.userId._id || withdrawal.userId,
          status: 'refunded_to_buyer_wallet',
        },
        {
          $set: { status: 'withdrawn_by_buyer' },
          $push: {
            ledgerLogs: {
              action: 'REFUND_WITHDRAWN_TO_BUYER_BANK',
              actorId: req.user._id,
              note: `Pencairan refund Rp ${withdrawal.amount.toLocaleString('id-ID')} ke ${
                withdrawal.bankDetails.bankName
              } (${withdrawal.bankDetails.accountNumber}) telah selesai ditransfer.`,
              timestamp: new Date(),
            },
          },
        }
      );
    }

    return res.json({
      message:
        status === 'completed'
          ? 'Pencairan dana berhasil diselesaikan!'
          : status === 'rejected'
          ? 'Penarikan ditolak dan saldo telah dikembalikan ke dompet pengguna.'
          : 'Status penarikan diperbarui menjadi Sedang Diproses.',
      withdrawal,
    });
  } catch (error) {
    next(error);
  }
};
