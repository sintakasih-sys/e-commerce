import mongoose from 'mongoose';

const ledgerLogSchema = new mongoose.Schema(
  {
    action: { type: String, required: true },
    actorId: { type: mongoose.Schema.Types.ObjectId, ref: 'users' },
    note: { type: String, default: '' },
    timestamp: { type: Date, default: Date.now },
  },
  { _id: false }
);

const sellerShareSchema = new mongoose.Schema(
  {
    sellerId: { type: mongoose.Schema.Types.ObjectId, ref: 'users', required: true },
    amount: { type: Number, required: true, min: 0 },
  },
  { _id: false }
);

const escrowTransactionSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'orders',
      required: true,
      unique: true,
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    sellerShares: {
      type: [sellerShareSchema],
      default: [],
    },
    amount: {
      type: Number,
      required: true,
      min: 0,
    },
    status: {
      type: String,
      enum: [
        'held_in_escrow',
        'frozen_dispute',
        'released_to_seller',
        'refunded_to_buyer_wallet',
        'withdrawn_by_buyer',
      ],
      default: 'held_in_escrow',
    },
    verificationResult: {
      type: String,
      enum: ['pending', 'authentic', 'fake'],
      default: 'pending',
    },
    verifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
    },
    ledgerLogs: {
      type: [ledgerLogSchema],
      default: [],
    },
  },
  { timestamps: true }
);

const EscrowTransaction = mongoose.model(
  'escrow_transactions',
  escrowTransactionSchema,
  'escrow_transactions'
);
export default EscrowTransaction;
