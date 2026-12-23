import mongoose from 'mongoose';

const categorySubSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, trim: true },
    imageUrl: { type: String, default: '' },
  },
  { _id: false }
);

const DEFAULT_BANNER =
  'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80';

const adminSchema = new mongoose.Schema(
  {
    // Sesuai ER-Diagram & Schema.js PDF: `banner` dan `categories`
    banner: {
      type: String,
      default: DEFAULT_BANNER,
    },
    bannerUrl: {
      type: String,
      default: DEFAULT_BANNER,
    },
    promoBannerTitle: {
      type: String,
      default: 'Uang Ditahan di Escrow',
    },
    promoBannerSubtitle: {
      type: String,
      default:
        'Terbukti palsu? Dana langsung kembali ke dompet Anda & ditarik mandiri tanpa persetujuan penjual.',
    },
    categories: {
      type: [categorySubSchema],
      default: [],
    },
  },
  { timestamps: true }
);

adminSchema.pre('validate', function (next) {
  if (this.isModified('bannerUrl') && this.bannerUrl) {
    this.banner = this.bannerUrl;
  } else if (this.isModified('banner') && this.banner) {
    this.bannerUrl = this.banner;
  } else {
    this.banner = this.bannerUrl || this.banner || DEFAULT_BANNER;
    this.bannerUrl = this.banner;
  }
  next();
});

export const Admin = mongoose.model('admin', adminSchema, 'admin');
export default Admin;
