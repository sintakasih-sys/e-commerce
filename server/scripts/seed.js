import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDB, closeDB } from '../config/db.js';
import User from '../models/User.js';
import AdminConfig from '../models/AdminConfig.js';
import Product from '../models/Product.js';
import Cart from '../models/Cart.js';
import Order from '../models/Order.js';
import EscrowTransaction from '../models/EscrowTransaction.js';
import Dispute from '../models/Dispute.js';
import WithdrawalRequest from '../models/WithdrawalRequest.js';
import Review from '../models/Review.js';
import { calculateDiscountPercentage } from '../utils/pricing.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '..', '.env') });

export const seedDatabase = async ({ resetExisting = true } = {}) => {
  if (!resetExisting) {
    const existingCount = await User.countDocuments();
    if (existingCount > 0) {
      return { skipped: true };
    }
  }

  // Bersihkan koleksi agar idempoten saat dijalankan ulang
  await Promise.all([
    User.deleteMany({}),
    AdminConfig.deleteMany({}),
    Product.deleteMany({}),
    Cart.deleteMany({}),
    Order.deleteMany({}),
    EscrowTransaction.deleteMany({}),
    Dispute.deleteMany({}),
    WithdrawalRequest.deleteMany({}),
    Review.deleteMany({}),
  ]);

  const salt = await bcrypt.genSalt(10);
  const defaultPassword = await bcrypt.hash('password123', salt);

  // 1. Akun Pengguna (1 Admin/Kurator, 2 Seller, 2 Customer)
  const [adminUser, sellerVintage, sellerSneakers, buyerBudi, buyerSari] = await User.create([
    {
      username: 'Kurator Utama LemariOri',
      email: 'admin@lemariori.id',
      password: defaultPassword,
      userType: 'admin',
      walletBalance: 0,
    },
    {
      username: 'Atelier Vintage Menteng',
      email: 'tokovintage@lemariori.id',
      password: defaultPassword,
      userType: 'seller',
      walletBalance: 2850000,
      bankAccount: {
        bankName: 'BCA',
        accountNumber: '5240998123',
        accountHolder: 'Atelier Vintage Menteng',
      },
      fakeStrikeCount: 0,
      isSuspended: false,
    },
    {
      username: 'Sneakers & Streetwear Hub',
      email: 'sneakershub@lemariori.id',
      password: defaultPassword,
      userType: 'seller',
      walletBalance: 0,
      bankAccount: {
        bankName: 'Mandiri',
        accountNumber: '1370019283746',
        accountHolder: 'Sneakers Hub Indonesia',
      },
      fakeStrikeCount: 0,
      isSuspended: false,
    },
    {
      username: 'Budi Santoso',
      email: 'budi@lemariori.id',
      password: defaultPassword,
      userType: 'customer',
      walletBalance: 450000,
      bankAccount: {
        bankName: 'BCA',
        accountNumber: '7410889921',
        accountHolder: 'Budi Santoso',
      },
    },
    {
      username: 'Sari Wulandari',
      email: 'sari@lemariori.id',
      password: defaultPassword,
      userType: 'customer',
      walletBalance: 0,
      bankAccount: {
        bankName: 'GoPay',
        accountNumber: '081288997766',
        accountHolder: 'Sari Wulandari',
      },
    },
  ]);

  // 2. Konfigurasi Admin & 8 Kategori Preloved (Single Source of Truth)
  const categories = [
    {
      name: 'Jaket & Outerwear',
      slug: 'jaket-outerwear',
      imageUrl: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Kaos Vintage',
      slug: 'kaos-vintage',
      imageUrl: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Hoodie & Crewneck',
      slug: 'hoodie-crewneck',
      imageUrl: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Denim & Celana',
      slug: 'denim-celana',
      imageUrl: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Sneakers',
      slug: 'sneakers',
      imageUrl: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Tas & Ransel',
      slug: 'tas-ransel',
      imageUrl: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Aksesori',
      slug: 'aksesori',
      imageUrl: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=600&q=80',
    },
    {
      name: 'Brand Mewah',
      slug: 'brand-mewah',
      imageUrl: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=600&q=80',
    },
  ];

  await AdminConfig.create({
    bannerUrl:
      'https://images.unsplash.com/photo-1490481651871-ab68de25d43d?auto=format&fit=crop&w=1200&q=80',
    promoBannerTitle: 'Uang Ditahan di Escrow',
    promoBannerSubtitle:
      'Terbukti palsu? Dana langsung kembali ke dompet Anda & ditarik mandiri tanpa persetujuan penjual.',
    categories,
  });

  // Foto bukti autentikasi realistis (detail kain, label, jahitan)
  const tagPhoto1 =
    'https://images.unsplash.com/photo-1582719188393-bb71ca45dbb9?auto=format&fit=crop&w=700&q=80';
  const washPhoto1 =
    'https://images.unsplash.com/photo-1620799140408-edc6dcb6d633?auto=format&fit=crop&w=700&q=80';
  const stitchPhoto1 =
    'https://images.unsplash.com/photo-1605518216938-7c31b7b14ad0?auto=format&fit=crop&w=700&q=80';
  const serialPhoto1 =
    'https://images.unsplash.com/photo-1556905055-8f358a7a47b2?auto=format&fit=crop&w=700&q=80';

  // 3. Katalog 14 Produk Preloved (13 Verified Authentic + 1 Pending Review)
  const rawProducts = [
    {
      sellerId: sellerVintage._id,
      title: 'Vintage Carhartt J97 Detroit Jacket Moss Green',
      brand: 'Carhartt WIP',
      description:
        'Jaket ikonik Carhartt J97 Detroit berbahan heavy duck canvas warna Moss Green dengan kerah corduroy coklat tua. Fade alami sangat proporsional, ritsleting kuningan YKK USA lancar tanpa macet, lining blanket utuh bebas sobek.',
      mainImg: 'https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80',
      carousel: [
        'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
      ],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: ['Patina halus alami di ujung lengan kanan (khas pemakaian vintage)'],
      },
      size: 'L',
      sizes: ['M', 'L'],
      condition: '9.5/10',
      category: 'jaket-outerwear',
      gender: 'Unisex',
      price: 2850000,
      originalPrice: 4500000,
      stock: 2,
      authenticityStatus: 'verified_authentic',
      authScore: 98,
      authNotes: 'Leatherette patch Carhartt, kode RN#14806 pada wash tag, dan triple-stitching terverifikasi 100% asli.',
      rating: 5.0,
      reviewCount: 2,
    },
    {
      sellerId: sellerSneakers._id,
      title: 'Nike Dunk Low Retro Vintage Navy White',
      brand: 'Nike',
      description:
        'Nike Dunk Low Retro rilisan resmi dengan midsole bernuansa sail vintage dan kulit navy glossy lembut. Lengkap beserta box original, kertas pelindung utuh, insole masih sangat tebal, pemakaian indoor 3 kali.',
      mainImg: 'https://images.unsplash.com/photo-1552346154-21d32810aba3?auto=format&fit=crop&w=800&q=80',
      carousel: [
        'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=800&q=80',
      ],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: ['Crease tipis wajar di toebox depan'],
      },
      size: '42 EU',
      condition: '9.5/10',
      category: 'sneakers',
      gender: 'Unisex',
      price: 1450000,
      originalPrice: 2099000,
      stock: 2,
      authenticityStatus: 'verified_authentic',
      authScore: 96,
      authNotes: 'Font SKU lidah sepatu, footbed strobel stitching, dan UV stamp box terverifikasi original Nike.',
      rating: 4.9,
      reviewCount: 1,
    },
    {
      sellerId: sellerVintage._id,
      title: "Vintage Levi's 501 Selvedge Big E Straight Denim",
      brand: "Levi's Vintage Clothing",
      description:
        "Celana jeans Levi's 501 Redline Selvedge dengan tab Big E dan kancing top button stamp 555 Valencia Street. Potongan straight klasik yang jatuh sempurna, warna indigo medium wash bersih dan sudah di-laundry uap.",
      mainImg: 'https://images.unsplash.com/photo-1542272604-787c3835535d?auto=format&fit=crop&w=800&q=80',
      carousel: [
        'https://images.unsplash.com/photo-1582552938357-32b906df40cb?auto=format&fit=crop&w=800&q=80',
      ],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: '32x30',
      condition: '9/10',
      category: 'denim-celana',
      gender: 'Pria',
      price: 1350000,
      originalPrice: 2399000,
      stock: 2,
      authenticityStatus: 'verified_authentic',
      authScore: 97,
      authNotes: 'Hidden rivet tembaga, chain-stitch hem, dan kode pabrik balik kancing utama autentik.',
      rating: 4.8,
      reviewCount: 1,
    },
    {
      sellerId: sellerSneakers._id,
      title: 'Stüssy World Tour Heavyweight Fleece Hoodie Warm Cream',
      brand: 'Stüssy',
      description:
        'Hoodie Stüssy World Tour warna Warm Cream berbahan 430gsm heavyweight cotton fleece yang hangat dan berstruktur. Sablon plastisol depan dan punggung masih tajam tanpa retak sedikit pun.',
      mainImg: 'https://images.unsplash.com/photo-1556821840-3a63f95609a7?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'L',
      condition: 'Like New',
      category: 'hoodie-crewneck',
      gender: 'Unisex',
      price: 1650000,
      originalPrice: 2650000,
      stock: 3,
      authenticityStatus: 'verified_authentic',
      authScore: 99,
      authNotes: 'Woven neck label Stüssy generasi terbaru dan benang obras dalam sesuai standar ritel resmi.',
      rating: 5.0,
      reviewCount: 0,
    },
    {
      sellerId: sellerVintage._id,
      title: 'Vintage Patagonia Synchilla Snap-T Fleece Oatmeal',
      brand: 'Patagonia',
      description:
        'Pullover fleece Patagonia Synchilla warna Oatmeal dengan aksen kerah dan saku dada dusty terracotta. Bulu fleece masih sangat empuk dan mengembang, seluruh kancing snap YKK berfungsi presisi.',
      mainImg: 'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'M',
      condition: '9.5/10',
      category: 'jaket-outerwear',
      gender: 'Unisex',
      price: 1250000,
      originalPrice: 2190000,
      stock: 1,
      authenticityStatus: 'verified_authentic',
      authScore: 96,
      authNotes: 'Kode musim FA19 pada white tag dalam cocok dengan katalog arsip resmi Patagonia.',
      rating: 4.9,
      reviewCount: 0,
    },
    {
      sellerId: sellerVintage._id,
      title: 'Retro Adidas Originals Beckenbauer Track Jacket Burgundy',
      brand: 'Adidas Originals',
      description:
        'Tracktop klasik Adidas Beckenbauer dengan bordir Trefoil dada dan 3-stripes krem hangat di sepanjang lengan. Bahan poly-cotton pique nyaman dipakai harian maupun layering kasual.',
      mainImg: 'https://images.unsplash.com/photo-1544441893-675973e31985?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'L',
      sizes: ['M', 'L'],
      condition: '9.5/10',
      category: 'jaket-outerwear',
      gender: 'Unisex',
      price: 780000,
      originalPrice: 1450000,
      stock: 2,
      authenticityStatus: 'verified_authentic',
      authScore: 95,
      authNotes: 'QR tag produksi Adidas AG dengan kode artikel cocok sempurna.',
      rating: 4.8,
      reviewCount: 0,
    },
    {
      sellerId: sellerVintage._id,
      title: '90s Oasis Morning Glory Single-Stitch Vintage Tour Tee',
      brand: 'Screen Stars Vintage',
      description:
        'Kaos musik vintage era akhir 90-an dengan konstruksi jahitan single-stitch pada lengan dan bawah baju. Warna washed charcoal natural dengan grafis album yang berkarakter autentik.',
      mainImg: 'https://images.unsplash.com/photo-1521572163474-6864f9cf17ab?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: ['Pinhole mikro 1mm di bagian bawah belakang (sudah diperkuat rapi)'],
      },
      size: 'XL',
      condition: '8.5/10',
      category: 'kaos-vintage',
      gender: 'Unisex',
      price: 1750000,
      originalPrice: 2900000,
      stock: 1,
      authenticityStatus: 'verified_authentic',
      authScore: 94,
      authNotes: 'Konstruksi tubular body tanpa jahitan samping & single-stitch hem terverifikasi era 90s asli.',
      rating: 4.9,
      reviewCount: 0,
    },
    {
      sellerId: sellerVintage._id,
      title: 'Maison Kitsuné Double Fox Head Patch Crewneck Soft Blush',
      brand: 'Maison Kitsuné',
      description:
        'Sweatshirt crewneck Maison Kitsuné Paris warna Soft Blush yang anggun dan lembut. Bordir Double Fox Head sangat rapat dan rapi, potongan regular fit yang manis dipadukan kemeja maupun celana bahan.',
      mainImg: 'https://images.unsplash.com/photo-1618354691373-d851c5c3a990?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'M',
      condition: 'Like New',
      category: 'hoodie-crewneck',
      gender: 'Wanita',
      price: 1890000,
      originalPrice: 3850000,
      stock: 2,
      authenticityStatus: 'verified_authentic',
      authScore: 99,
      authNotes: 'Care label Made in Portugal, kerapatan benang patch rubah, dan rib leher terverifikasi 100% asli.',
      rating: 5.0,
      reviewCount: 0,
    },
    {
      sellerId: sellerVintage._id,
      title: 'Coach Vintage Ergo 9033 Glovetanned Leather Bag Espresso',
      brand: 'Coach New York',
      description:
        'Tas bahu hobo klasik Coach Ergo seri 9033 berbahan full-grain glovetanned cowhide leather warna Deep Espresso. Dilengkapi hangtag kulit asli dan emboss creed patch nomor seri di bagian kantong dalam.',
      mainImg: 'https://images.unsplash.com/photo-1584917865442-de89df76afd3?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'One Size',
      condition: '9.5/10',
      category: 'brand-mewah',
      gender: 'Wanita',
      price: 3450000,
      originalPrice: 6900000,
      stock: 1,
      authenticityStatus: 'verified_authentic',
      authScore: 99,
      authNotes: 'Creed leather stamp nomor seri No. G9D-9033, hardware solid brass, dan tekstur kulit lolos uji kurator luxury.',
      rating: 5.0,
      reviewCount: 0,
    },
    {
      sellerId: sellerSneakers._id,
      title: 'New Balance 990v5 Made in USA Castle Rock Grey',
      brand: 'New Balance',
      description:
        'Sneakers ikonik New Balance 990v5 Made in USA berbahan pigskin suede dan breathable mesh. Bantalan ENCAP masih sangat responsif dan bersih, cocok untuk gaya smart-casual.',
      mainImg: 'https://images.unsplash.com/photo-1539185441755-769473a23570?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: '43 EU',
      condition: '9/10',
      category: 'sneakers',
      gender: 'Pria',
      price: 1980000,
      originalPrice: 3699000,
      stock: 2,
      authenticityStatus: 'verified_authentic',
      authScore: 97,
      authNotes: 'Hologram UV tongue tag NB USA dan tekstur suede lolos pemeriksaan keaslian.',
      rating: 4.9,
      reviewCount: 0,
    },
    {
      sellerId: sellerSneakers._id,
      title: 'Porter Yoshida Tanker Helmet Bag Sage Olive',
      brand: 'Porter Yoshida & Co.',
      description:
        'Tas selempang & jinjing Porter Yoshida seri Tanker Made in Japan dengan bagian dalam oranye terang khas flight jacket MA-1. Ringan, tahan percikan air, dan muat laptop 14 inci.',
      mainImg: 'https://images.unsplash.com/photo-1548036328-c9fa89d128fa?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'One Size',
      condition: '9.5/10',
      category: 'tas-ransel',
      gender: 'Unisex',
      price: 2150000,
      originalPrice: 3600000,
      stock: 2,
      authenticityStatus: 'verified_authentic',
      authScore: 98,
      authNotes: 'Woven label Tokyo Porter, ukiran ritsleting Yoshida, dan jahitan bartack terverifikasi asli Jepang.',
      rating: 4.9,
      reviewCount: 0,
    },
    {
      sellerId: sellerVintage._id,
      title: 'Gentle Monster Lang 01 Oversized Acetate Sunglasses',
      brand: 'Gentle Monster',
      description:
        'Kacamata hitam Gentle Monster Lang 01 frame asetat hitam mengilap dengan lensa Zeiss UV400. Disertai pouch kulit krem original, kain pembersih, dan kartu sertifikat kode autentikasi.',
      mainImg: 'https://images.unsplash.com/photo-1511499767150-a48a237f0083?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'One Size',
      condition: 'Like New',
      category: 'aksesori',
      gender: 'Unisex',
      price: 2250000,
      originalPrice: 3950000,
      stock: 2,
      authenticityStatus: 'verified_authentic',
      authScore: 97,
      authNotes: 'Serial Zeis laser mark dan kartu autentikasi Gentle Monster terverifikasi.',
      rating: 5.0,
      reviewCount: 0,
    },
    {
      sellerId: sellerVintage._id,
      title: 'Polo Ralph Lauren Cable-Knit Cotton Cardigan Warm Ivory',
      brand: 'Polo Ralph Lauren',
      description:
        'Cardigan rajut kabel 100% Pima Cotton warna Warm Ivory dengan bordir Pony warna dusty rose di dada kiri. Sangat lembut di kulit, kancing mutiara lengkap beserta 1 kancing cadangan di tag dalam.',
      mainImg: 'https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'S',
      condition: 'Like New',
      category: 'kaos-vintage',
      gender: 'Wanita',
      price: 1120000,
      originalPrice: 2490000,
      stock: 3,
      authenticityStatus: 'verified_authentic',
      authScore: 98,
      authNotes: 'QR code digital ID Ralph Lauren pada neck tag mengarah valid ke portal autentikasi resmi.',
      rating: 5.0,
      reviewCount: 0,
    },
    {
      sellerId: sellerSneakers._id,
      title: "Arc'teryx Beta LT Gore-Tex Waterproof Shell Jacket",
      brand: "Arc'teryx",
      description:
        "Jaket teknis tahan air Arc'teryx Beta LT dengan membran 3L Gore-Tex dan seam tape mikro rapi di seluruh bagian dalam. Cocok untuk aktivitas outdoor maupun gorpcore harian.",
      mainImg: 'https://images.unsplash.com/photo-1544022613-e87ca75a784a?auto=format&fit=crop&w=800&q=80',
      carousel: [],
      authImages: {
        brandTag: tagPhoto1,
        washTag: washPhoto1,
        stitching: stitchPhoto1,
        serialCode: serialPhoto1,
        defects: [],
      },
      size: 'M',
      condition: '9.5/10',
      category: 'jaket-outerwear',
      gender: 'Unisex',
      price: 3750000,
      originalPrice: 6800000,
      stock: 1,
      authenticityStatus: 'pending_review',
      authScore: 0,
      authNotes: 'Menunggu kurasi foto seam-tape Gore-Tex & bordir logo dada oleh Tim Kurator.',
      rating: 0,
      reviewCount: 0,
    },
  ];

  const productsWithDiscount = rawProducts.map((p) => ({
    ...p,
    discount: calculateDiscountPercentage(p.price, p.originalPrice),
  }));

  const createdProducts = await Product.create(productsWithDiscount);
  const carharttProd = createdProducts[0];
  const dunkProd = createdProducts[1];
  const levisProd = createdProducts[2];

  const now = new Date();
  const threeDaysLater = new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000);
  const twoDaysAgo = new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000);
  const fiveDaysAgo = new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000);

  // 4A. Transaksi 1: Completed (sudah selesai & diberi ulasan)
  const completedOrder = await Order.create({
    orderCode: 'LO-20261218-1000',
    userId: buyerBudi._id,
    items: [
      {
        productId: carharttProd._id,
        sellerId: sellerVintage._id,
        title: carharttProd.title,
        brand: carharttProd.brand,
        mainImg: carharttProd.mainImg,
        size: carharttProd.size,
        quantity: 1,
        priceSnapshot: carharttProd.price,
        originalPriceSnapshot: carharttProd.originalPrice,
      },
    ],
    shippingAddress: {
      name: 'Budi Santoso',
      email: 'budi@lemariori.id',
      mobile: '081234567890',
      address: 'Jl. Tebet Barat Dalam Raya No. 42, Tebet',
      city: 'Jakarta Selatan',
      pincode: '12810',
    },
    paymentMethod: 'QRIS Escrow',
    subtotal: carharttProd.price,
    shippingCost: 0,
    totalAmount: carharttProd.price,
    orderDate: fiveDaysAgo,
    deliveryDate: twoDaysAgo,
    trackingNumber: 'JNE-LO9011223',
    orderStatus: 'completed',
  });

  await EscrowTransaction.create({
    orderId: completedOrder._id,
    buyerId: buyerBudi._id,
    sellerId: sellerVintage._id,
    sellerShares: [{ sellerId: sellerVintage._id, amount: carharttProd.price }],
    amount: carharttProd.price,
    status: 'released_to_seller',
    verificationResult: 'authentic',
    verifiedBy: adminUser._id,
    ledgerLogs: [
      {
        action: 'PAYMENT_HELD_IN_ESCROW',
        actorId: buyerBudi._id,
        note: 'Pembayaran Rp 2.850.000 diterima dan ditahan 100% di Escrow LemariOri.',
        timestamp: fiveDaysAgo,
      },
      {
        action: 'ESCROW_RELEASED_TO_SELLER',
        actorId: buyerBudi._id,
        note: 'Pembeli mengonfirmasi jaket Carhartt 100% asli. Dana diteruskan ke penjual.',
        timestamp: twoDaysAgo,
      },
    ],
  });

  await Review.create([
    {
      productId: carharttProd._id,
      orderId: completedOrder._id,
      buyerId: buyerBudi._id,
      rating: 5,
      comment:
        'Kualitas kurasi LemariOri luar biasa! Tag RN#14806 dan tekstur kanvas Carhartt J97-nya 100% original sesuai foto autentikasi. Tenang belanja mahal karena uang dijaga di Escrow dulu.',
    },
  ]);

  // 4B. Transaksi 2: Status DELIVERED (Siap diuji Konfirmasi Asli ATAU Ajukan Sengketa Barang Palsu!)
  const deliveredOrder = await Order.create({
    orderCode: 'LO-20261222-1001',
    userId: buyerBudi._id,
    items: [
      {
        productId: levisProd._id,
        sellerId: sellerVintage._id,
        title: levisProd.title,
        brand: levisProd.brand,
        mainImg: levisProd.mainImg,
        size: levisProd.size,
        quantity: 1,
        priceSnapshot: levisProd.price,
        originalPriceSnapshot: levisProd.originalPrice,
      },
    ],
    shippingAddress: {
      name: 'Budi Santoso',
      email: 'budi@lemariori.id',
      mobile: '081234567890',
      address: 'Jl. Tebet Barat Dalam Raya No. 42, Tebet',
      city: 'Jakarta Selatan',
      pincode: '12810',
    },
    paymentMethod: 'BCA Virtual Account',
    subtotal: levisProd.price,
    shippingCost: 0,
    totalAmount: levisProd.price,
    orderDate: twoDaysAgo,
    deliveryDate: now,
    inspectionDeadline: threeDaysLater,
    trackingNumber: 'SICEPAT-LO774821',
    orderStatus: 'delivered',
  });

  await EscrowTransaction.create({
    orderId: deliveredOrder._id,
    buyerId: buyerBudi._id,
    sellerId: sellerVintage._id,
    sellerShares: [{ sellerId: sellerVintage._id, amount: levisProd.price }],
    amount: levisProd.price,
    status: 'held_in_escrow',
    verificationResult: 'pending',
    ledgerLogs: [
      {
        action: 'PAYMENT_HELD_IN_ESCROW',
        actorId: buyerBudi._id,
        note: 'Pembayaran BCA VA sebesar Rp 1.350.000 ditahan 100% di Escrow LemariOri.',
        timestamp: twoDaysAgo,
      },
      {
        action: 'PACKAGE_DELIVERED_INSPECTION_STARTED',
        actorId: sellerVintage._id,
        note: 'Paket tiba di alamat pembeli. Masa inspeksi keaslian 3x24 jam sedang berjalan.',
        timestamp: now,
      },
    ],
  });

  // 4C. Transaksi 3: Sengketa Barang Palsu Aktif (disputed_fake / frozen_dispute) siap diputus di Dashboard Admin!
  const disputedOrder = await Order.create({
    orderCode: 'LO-20261222-1002',
    userId: buyerSari._id,
    items: [
      {
        productId: dunkProd._id,
        sellerId: sellerSneakers._id,
        title: dunkProd.title,
        brand: dunkProd.brand,
        mainImg: dunkProd.mainImg,
        size: dunkProd.size,
        quantity: 1,
        priceSnapshot: dunkProd.price,
        originalPriceSnapshot: dunkProd.originalPrice,
      },
    ],
    shippingAddress: {
      name: 'Sari Wulandari',
      email: 'sari@lemariori.id',
      mobile: '081288997766',
      address: 'Jl. Dago Asri I No. 18, Coblong',
      city: 'Bandung',
      pincode: '40135',
    },
    paymentMethod: 'GoPay Escrow',
    subtotal: dunkProd.price,
    shippingCost: 0,
    totalAmount: dunkProd.price,
    orderDate: twoDaysAgo,
    deliveryDate: now,
    inspectionDeadline: threeDaysLater,
    trackingNumber: 'JNT-LO553920',
    orderStatus: 'disputed_fake',
  });

  const frozenEscrow = await EscrowTransaction.create({
    orderId: disputedOrder._id,
    buyerId: buyerSari._id,
    sellerId: sellerSneakers._id,
    sellerShares: [{ sellerId: sellerSneakers._id, amount: dunkProd.price }],
    amount: dunkProd.price,
    status: 'frozen_dispute',
    verificationResult: 'pending',
    ledgerLogs: [
      {
        action: 'PAYMENT_HELD_IN_ESCROW',
        actorId: buyerSari._id,
        note: 'Pembayaran GoPay sebesar Rp 1.450.000 ditahan 100% di Escrow LemariOri.',
        timestamp: twoDaysAgo,
      },
      {
        action: 'ESCROW_FROZEN_BY_BUYER_DISPUTE',
        actorId: buyerSari._id,
        note: 'Pembeli mengajukan sengketa indikasi barang tidak asli (fake_item). Dana Rp 1.450.000 otomatis DIBEKUKAN di Escrow.',
        timestamp: now,
      },
    ],
  });

  await Dispute.create({
    orderId: disputedOrder._id,
    escrowId: frozenEscrow._id,
    buyerId: buyerSari._id,
    sellerId: sellerSneakers._id,
    reason: 'fake_item',
    description:
      'Saat unboxing, font kode ukuran pada size tag bagian dalam lidah sepatu terlihat miring, bau lem sangat menyengat, dan jahitan insole strobel tidak rapi tidak seperti standar Nike original.',
    evidenceUrls: [
      'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=700&q=80',
      'https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?auto=format&fit=crop&w=700&q=80',
    ],
    status: 'open',
  });

  console.log('[Seed] Data demo LemariOri berhasil diisi lengkap!');
  return {
    skipped: false,
    usersCount: 5,
    categoriesCount: categories.length,
    productsCount: createdProducts.length,
  };
};

// Eksekusi langsung jika dipanggil lewat `npm run seed` / `node scripts/seed.js`
const isDirectRun =
  process.argv[1] && path.resolve(process.argv[1]) === path.resolve(__filename);

if (isDirectRun) {
  (async () => {
    try {
      await connectDB();
      const result = await seedDatabase({ resetExisting: true });
      console.log('[Seed Selesai]', result);
      await closeDB();
      process.exit(0);
    } catch (err) {
      console.error('[Seed Gagal]', err);
      process.exit(1);
    }
  })();
}
