import Dispute from '../models/Dispute.js';
import Order from '../models/Order.js';
import EscrowTransaction from '../models/EscrowTransaction.js';
import User from '../models/User.js';
import Product from '../models/Product.js';

export const createDispute = async (req, res, next) => {
  try {
    const { orderId, reason, description, evidenceUrls } = req.body;

    if (!orderId || !reason || !description) {
      return res.status(400).json({
        message: 'ID pesanan, alasan sengketa, dan kronologi wajib diisi.',
      });
    }

    if (!['fake_item', 'wrong_tag', 'not_as_described'].includes(reason)) {
      return res.status(400).json({ message: 'Kategori alasan sengketa tidak valid.' });
    }

    const order = await Order.findById(orderId);
    if (!order) {
      return res.status(404).json({ message: 'Pesanan tidak ditemukan.' });
    }

    if (String(order.userId) !== String(req.user._id)) {
      return res.status(403).json({
        message: 'Hanya pembeli pemilik pesanan yang dapat mengajukan klaim sengketa keaslian.',
      });
    }

    if (['completed', 'refunded_to_buyer', 'cancelled', 'disputed_fake'].includes(order.orderStatus)) {
      return res.status(400).json({
        message: `Sengketa tidak dapat diajukan karena status pesanan saat ini adalah '${order.orderStatus}'.`,
      });
    }

    const existingDispute = await Dispute.findOne({ orderId: order._id });
    if (existingDispute) {
      return res.status(409).json({
        message: 'Sengketa untuk pesanan ini sudah terdaftar dan sedang ditangani Kurator.',
      });
    }

    // Bekukan dana Escrow secara atomik (hanya bila masih held_in_escrow)
    const escrow = await EscrowTransaction.findOneAndUpdate(
      { orderId: order._id, status: 'held_in_escrow' },
      {
        $set: { status: 'frozen_dispute' },
        $push: {
          ledgerLogs: {
            action: 'ESCROW_FROZEN_BY_BUYER_DISPUTE',
            actorId: req.user._id,
            note: `Pembeli melaporkan indikasi barang tidak asli (${reason}). Dana Rp ${order.totalAmount.toLocaleString(
              'id-ID'
            )} DIBEKUKAN OTOMATIS di Escrow. Penjual tidak memiliki akses pencairan.`,
            timestamp: new Date(),
          },
        },
      },
      { new: true }
    );

    if (!escrow) {
      return res.status(409).json({
        message: 'Dana Escrow tidak dapat dibekukan karena statusnya sudah berubah.',
      });
    }

    order.orderStatus = 'disputed_fake';
    await order.save();

    const parsedEvidence = Array.isArray(evidenceUrls)
      ? evidenceUrls.filter((u) => String(u).trim())
      : typeof evidenceUrls === 'string' && evidenceUrls.trim()
      ? evidenceUrls
          .split(',')
          .map((s) => s.trim())
          .filter(Boolean)
      : [];

    const dispute = await Dispute.create({
      orderId: order._id,
      escrowId: escrow._id,
      buyerId: req.user._id,
      sellerId: escrow.sellerId,
      reason,
      description: String(description).trim(),
      evidenceUrls: parsedEvidence,
      status: 'open',
    });

    return res.status(201).json({
      message:
        'Laporan sengketa berhasil dibuka! Dana di Escrow otomatis DIBEKUKAN dan segera diperiksa Tim Kurator Keaslian.',
      dispute,
      order,
      escrow,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyDisputes = async (req, res, next) => {
  try {
    const filter =
      req.user.userType === 'seller'
        ? { sellerId: req.user._id }
        : { buyerId: req.user._id };

    const disputes = await Dispute.find(filter)
      .populate('orderId')
      .populate('escrowId')
      .populate('buyerId', 'username email')
      .populate('sellerId', 'username email fakeStrikeCount isSuspended')
      .sort({ createdAt: -1 });

    return res.json(disputes);
  } catch (error) {
    next(error);
  }
};

export const getAllDisputesAdmin = async (req, res, next) => {
  try {
    const disputes = await Dispute.find()
      .populate('orderId')
      .populate('escrowId')
      .populate('buyerId', 'username email walletBalance')
      .populate('sellerId', 'username email fakeStrikeCount isSuspended')
      .sort({ createdAt: -1 });

    return res.json(disputes);
  } catch (error) {
    next(error);
  }
};

export const resolveDisputeAdmin = async (req, res, next) => {
  try {
    const { decision, adminDecisionNote } = req.body;

    if (!['confirmed_fake', 'rejected'].includes(decision)) {
      return res.status(400).json({
        message: "Keputusan kurator harus berupa 'confirmed_fake' (Terbukti Palsu) atau 'rejected' (Tolak Klaim / Barang Asli).",
      });
    }

    // Update atomik pada Dispute agar tidak pernah dieksekusi ganda (anti double-refund)
    const dispute = await Dispute.findOneAndUpdate(
      { _id: req.params.id, status: { $in: ['open', 'under_review'] } },
      {
        $set: {
          status: decision,
          adminDecisionNote:
            String(adminDecisionNote || '').trim() ||
            (decision === 'confirmed_fake'
              ? 'Berdasarkan pemeriksaan tag, font jahitan, dan kode seri, produk dinyatakan TIDAK ASLI (Fake). Refund 100% dieksekusi otomatis ke Dompet Pembeli.'
              : 'Bukti autentikasi menunjukkan produk ASLI sesuai standar pabrikan. Dana diteruskan ke penjual.'),
          resolvedAt: new Date(),
        },
      },
      { new: true }
    );

    if (!dispute) {
      return res.status(409).json({
        message: 'Sengketa tidak ditemukan atau sudah diputus sebelumnya.',
      });
    }

    const order = await Order.findById(dispute.orderId);

    if (decision === 'confirmed_fake') {
      // Transisi atomik pada EscrowTransaction
      const escrow = await EscrowTransaction.findOneAndUpdate(
        { _id: dispute.escrowId, status: { $in: ['frozen_dispute', 'held_in_escrow'] } },
        {
          $set: {
            status: 'refunded_to_buyer_wallet',
            verificationResult: 'fake',
            verifiedBy: req.user._id,
          },
          $push: {
            ledgerLogs: {
              action: 'CONFIRMED_FAKE_AUTO_REFUND_TO_BUYER',
              actorId: req.user._id,
              note: `Kurator memvonis produk TERBUKTI PALSU. Dana 100% (Rp ${(
                order?.totalAmount || 0
              ).toLocaleString(
                'id-ID'
              )}) dikembalikan langsung ke Saldo Dompet Pembeli TANPA persetujuan penjual.`,
              timestamp: new Date(),
            },
          },
        },
        { new: true }
      );

      if (!escrow) {
        return res.status(409).json({
          message: 'Transaksi Escrow sudah tidak dalam status dibekukan.',
        });
      }

      if (order) {
        order.orderStatus = 'refunded_to_buyer';
        await order.save();

        // Tandai produk terkait sebagai rejected_fake agar tidak bisa dijual kembali
        for (const item of order.items) {
          await Product.findByIdAndUpdate(item.productId, {
            authenticityStatus: 'rejected_fake',
            authScore: 12,
            authNotes: `Ditarik dari katalog: Terbukti palsu pada putusan sengketa pesanan ${order.orderCode}.`,
          });
        }
      }

      // Kreditkan 100% dana langsung ke walletBalance pembeli
      const updatedBuyer = await User.findByIdAndUpdate(
        dispute.buyerId,
        { $inc: { walletBalance: escrow.amount } },
        { new: true }
      ).select('-password');

      // Penalti penjual: tambah fakeStrikeCount, suspend otomatis bila >= 2
      const sellerDoc = await User.findById(dispute.sellerId);
      let updatedSeller = null;
      if (sellerDoc) {
        sellerDoc.fakeStrikeCount = (sellerDoc.fakeStrikeCount || 0) + 1;
        if (sellerDoc.fakeStrikeCount >= 2) {
          sellerDoc.isSuspended = true;
        }
        await sellerDoc.save();
        updatedSeller = {
          _id: sellerDoc._id,
          username: sellerDoc.username,
          fakeStrikeCount: sellerDoc.fakeStrikeCount,
          isSuspended: sellerDoc.isSuspended,
        };
      }

      return res.json({
        message:
          'Putusan Kurator selesai: Barang dinyatakan PALSU. 100% dana telah masuk ke Saldo Dompet Pembeli & siap ditarik mandiri ke rekening pribadi!',
        dispute,
        order,
        escrow,
        buyerWalletBalance: updatedBuyer?.walletBalance,
        sellerPenalty: updatedSeller,
      });
    } else {
      // Sengketa ditolak karena barang terbukti asli -> cairkan ke penjual
      const escrow = await EscrowTransaction.findOneAndUpdate(
        { _id: dispute.escrowId, status: 'frozen_dispute' },
        {
          $set: {
            status: 'released_to_seller',
            verificationResult: 'authentic',
            verifiedBy: req.user._id,
          },
          $push: {
            ledgerLogs: {
              action: 'DISPUTE_REJECTED_RELEASED_TO_SELLER',
              actorId: req.user._id,
              note: 'Kurator memverifikasi produk ASLI. Klaim sengketa ditolak & dana Escrow diteruskan ke penjual.',
              timestamp: new Date(),
            },
          },
        },
        { new: true }
      );

      if (!escrow) {
        return res.status(409).json({
          message: 'Transaksi Escrow sudah diproses sebelumnya.',
        });
      }

      if (order) {
        order.orderStatus = 'completed';
        await order.save();
      }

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
        message: 'Putusan Kurator selesai: Produk terbukti ASLI. Dana Escrow telah diteruskan ke penjual.',
        dispute,
        order,
        escrow,
      });
    }
  } catch (error) {
    next(error);
  }
};
