import User from '../models/User.js';
import WithdrawalRequest from '../models/WithdrawalRequest.js';
import EscrowTransaction from '../models/EscrowTransaction.js';

const ALLOWED_PAYMENT_CHANNELS = [
  'BCA',
  'Mandiri',
  'BNI',
  'BRI',
  'GoPay',
  'OVO',
  'DANA',
  'ShopeePay',
];

export const getWalletOverview = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    }

    const escrowFilter =
      user.userType === 'seller'
        ? { $or: [{ sellerId: user._id }, { 'sellerShares.sellerId': user._id }] }
        : { buyerId: user._id };

    const escrowHistory = await EscrowTransaction.find(escrowFilter)
      .populate('orderId', 'orderCode totalAmount orderStatus createdAt items')
      .sort({ updatedAt: -1 });

    const withdrawals = await WithdrawalRequest.find({ userId: user._id }).sort({
      createdAt: -1,
    });

    return res.json({
      walletBalance: user.walletBalance,
      bankAccount: user.bankAccount,
      escrowHistory,
      withdrawals,
    });
  } catch (error) {
    next(error);
  }
};

export const requestWithdrawal = async (req, res, next) => {
  try {
    const { amount, bankName, accountNumber, accountHolder } = req.body;
    const numericAmount = Math.round(Number(amount));

    if (!numericAmount || numericAmount < 10000) {
      return res.status(400).json({
        message: 'Nominal penarikan minimal adalah Rp 10.000.',
      });
    }

    if (!bankName || !ALLOWED_PAYMENT_CHANNELS.includes(bankName)) {
      return res.status(400).json({
        message: `Pilih metode pencairan yang didukung (${ALLOWED_PAYMENT_CHANNELS.join(', ')}).`,
      });
    }

    if (!accountNumber || !String(accountNumber).trim() || !accountHolder || !String(accountHolder).trim()) {
      return res.status(400).json({
        message: 'Nomor rekening/e-wallet dan nama pemilik rekening wajib diisi dengan benar.',
      });
    }

    // Potong walletBalance secara ATOMIK bersyarat ($gte) untuk mencegah double withdrawal
    const updatedUser = await User.findOneAndUpdate(
      { _id: req.user._id, walletBalance: { $gte: numericAmount } },
      {
        $inc: { walletBalance: -numericAmount },
        $set: {
          bankAccount: {
            bankName: String(bankName).trim(),
            accountNumber: String(accountNumber).trim(),
            accountHolder: String(accountHolder).trim(),
          },
        },
      },
      { new: true }
    ).select('-password');

    if (!updatedUser) {
      return res.status(400).json({
        message: 'Saldo Dompet Anda tidak mencukupi untuk nominal penarikan tersebut.',
      });
    }

    const source = req.user.userType === 'seller' ? 'seller_payout' : 'escrow_refund';

    const withdrawal = await WithdrawalRequest.create({
      userId: req.user._id,
      amount: numericAmount,
      source,
      bankDetails: {
        bankName: String(bankName).trim(),
        accountNumber: String(accountNumber).trim(),
        accountHolder: String(accountHolder).trim(),
      },
      status: 'pending',
    });

    // Catat audit trail pada transaksi Escrow refund pembeli
    if (source === 'escrow_refund') {
      await EscrowTransaction.updateMany(
        { buyerId: req.user._id, status: 'refunded_to_buyer_wallet' },
        {
          $push: {
            ledgerLogs: {
              action: 'BUYER_DIRECT_WITHDRAWAL_REQUESTED',
              actorId: req.user._id,
              note: `Pembeli mengajukan penarikan dana mandiri sebesar Rp ${numericAmount.toLocaleString(
                'id-ID'
              )} ke ${bankName} (${accountNumber} a.n. ${accountHolder}) tanpa persetujuan penjual.`,
              timestamp: new Date(),
            },
          },
        }
      );
    }

    return res.status(201).json({
      message: `Permintaan penarikan Rp ${numericAmount.toLocaleString(
        'id-ID'
      )} ke ${bankName} berhasil diajukan!`,
      withdrawal,
      walletBalance: updatedUser.walletBalance,
    });
  } catch (error) {
    next(error);
  }
};

export const getMyWithdrawals = async (req, res, next) => {
  try {
    const withdrawals = await WithdrawalRequest.find({ userId: req.user._id }).sort({
      createdAt: -1,
    });
    return res.json(withdrawals);
  } catch (error) {
    next(error);
  }
};
