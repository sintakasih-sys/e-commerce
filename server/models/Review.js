import mongoose from 'mongoose';

const reviewSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'products',
      required: true,
    },
    orderId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'orders',
      required: true,
    },
    buyerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },
    comment: {
      type: String,
      required: [true, 'Komentar ulasan wajib diisi'],
      trim: true,
    },
  },
  { timestamps: true }
);

reviewSchema.index({ productId: 1, orderId: 1, buyerId: 1 }, { unique: true });

const Review = mongoose.model('reviews', reviewSchema);
export default Review;
