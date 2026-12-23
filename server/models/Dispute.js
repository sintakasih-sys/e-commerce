import mongoose from 'mongoose';

const disputeSchema = new mongoose.Schema(
  {
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'orders',
      required: true,
    },
    escrowId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'escrow_transactions',
      required: true,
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
    reason: {
      type: String,
      enum: ['fake_item', 'wrong_tag', 'not_as_described'],
      required: true,
    },
    description: {
      type: String,
      required: [true, 'Kronologi sengketa wajib dijelaskan'],
    },
    evidenceUrls: {
      type: [String],
      default: [],
    },
    status: {
      type: String,
      enum: ['open', 'under_review', 'confirmed_fake', 'rejected'],
      default: 'open',
    },
    adminDecisionNote: {
      type: String,
      default: '',
    },
    resolvedAt: {
      type: Date,
    },
  },
  { timestamps: true }
);

const Dispute = mongoose.model('disputes', disputeSchema);
export default Dispute;
