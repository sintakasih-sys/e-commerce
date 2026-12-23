import mongoose from 'mongoose';

const productSchema = new mongoose.Schema(
  {
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    title: {
      type: String,
      required: [true, 'Nama produk wajib diisi'],
      trim: true,
    },
    brand: {
      type: String,
      required: [true, 'Merek produk wajib diisi'],
      trim: true,
    },
    description: {
      type: String,
      required: [true, 'Deskripsi produk wajib diisi'],
    },
    mainImg: {
      type: String,
      required: [true, 'Foto utama produk wajib diisi'],
    },
    authImages: {
      brandTag: { type: String, default: '' },
      washTag: { type: String, default: '' },
      stitching: { type: String, default: '' },
      serialCode: { type: String, default: '' },
      defects: { type: [String], default: [] },
    },
    carousel: {
      type: [String],
      default: [],
    },
    // Sesuai ER-Diagram & Schema.js PDF: `sizes: Array` sekaligus `size: String`
    sizes: {
      type: [String],
      default: [],
    },
    size: {
      type: String,
      required: [true, 'Ukuran produk wajib diisi'],
      trim: true,
    },
    condition: {
      type: String,
      enum: ['Like New', '9.5/10', '9/10', '8.5/10', '8/10'],
      required: true,
    },
    category: {
      type: String,
      required: [true, 'Kategori produk wajib dipilih'],
      trim: true,
    },
    gender: {
      type: String,
      enum: ['Pria', 'Wanita', 'Unisex'],
      default: 'Unisex',
    },
    price: {
      type: Number,
      required: [true, 'Harga jual wajib diisi'],
      min: 1000,
    },
    originalPrice: {
      type: Number,
      required: [true, 'Harga ritel asli wajib diisi'],
      min: 1000,
    },
    discount: {
      type: Number,
      default: 0,
      min: 0,
      max: 99,
    },
    stock: {
      type: Number,
      default: 1,
      min: 0,
    },
    authenticityStatus: {
      type: String,
      enum: ['pending_review', 'verified_authentic', 'rejected_fake'],
      default: 'pending_review',
    },
    authScore: {
      type: Number,
      default: 0,
      min: 0,
      max: 100,
    },
    authNotes: {
      type: String,
      default: '',
    },
    rating: {
      type: Number,
      default: 0,
      min: 0,
      max: 5,
    },
    reviewCount: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

productSchema.pre('validate', function (next) {
  if ((!this.sizes || this.sizes.length === 0) && this.size) {
    this.sizes = [this.size];
  } else if (Array.isArray(this.sizes) && this.sizes.length > 0 && !this.size) {
    this.size = this.sizes[0];
  } else if (this.size && Array.isArray(this.sizes) && !this.sizes.includes(this.size)) {
    this.sizes = [this.size, ...this.sizes];
  }
  next();
});

export const Product = mongoose.model('products', productSchema);
export default Product;
