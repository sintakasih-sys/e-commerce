import mongoose from 'mongoose';

const withdrawalRequestSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    amount: {
      type: Number,
      required: true,
      min: [10000, 'Minimal penarikan dana adalah Rp 10.000'],
    },
    source: {
      type: String,
      enum: ['escrow_refund', 'seller_payout'],
      required: true,
    },
    bankDetails: {
      bankName: { type: String, required: true },
      accountNumber: { type: String, required: true },
      accountHolder: { type: String, required: true },
    },
    status: {
      type: String,
      enum: ['pending', 'processed', 'completed', 'rejected'],
      default: 'pending',
    },
    adminNote: {
      type: String,
      default: '',
    },
    processedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const WithdrawalRequest = mongoose.model('withdrawals', withdrawalRequestSchema);
export default WithdrawalRequest;
