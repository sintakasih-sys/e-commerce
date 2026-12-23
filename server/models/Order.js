import mongoose from 'mongoose';

const orderItemSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'products',
      required: true,
    },
    sellerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    title: { type: String, required: true },
    description: { type: String, default: '' },
    brand: { type: String, default: '' },
    mainImg: { type: String, default: '' },
    size: { type: String, required: true },
    quantity: { type: Number, required: true, min: 1 },
    priceSnapshot: { type: Number, required: true, min: 0 },
    originalPriceSnapshot: { type: Number, required: true, min: 0 },
    discountSnapshot: { type: Number, default: 0 },
  },
  { _id: false }
);

const orderSchema = new mongoose.Schema(
  {
    orderCode: {
      type: String,
      required: true,
      unique: true,
    },
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'users',
      required: true,
    },
    // Seluruh atribut root `orderSchema` sesuai ER-Diagram & Schema.js pada PDF
    name: { type: String, default: '' },
    email: { type: String, default: '' },
    mobile: { type: String, default: '' },
    address: { type: String, default: '' },
    pincode: { type: String, default: '' },
    title: { type: String, default: '' },
    description: { type: String, default: '' },
    mainImg: { type: String, default: '' },
    size: { type: String, default: '' },
    quantity: { type: Number, default: 1 },
    price: { type: Number, default: 0 },
    discount: { type: Number, default: 0 },

    // Dukungan multi-item & alamat terstruktur LemariOri Escrow
    items: {
      type: [orderItemSchema],
      required: true,
      validate: [(arr) => arr.length > 0, 'Pesanan minimal memiliki 1 produk'],
    },
    shippingAddress: {
      name: { type: String, required: true },
      email: { type: String, required: true },
      mobile: { type: String, required: true },
      address: { type: String, required: true },
      city: { type: String, required: true },
      pincode: { type: String, required: true },
    },
    paymentMethod: {
      type: String,
      required: true,
    },
    subtotal: {
      type: Number,
      required: true,
      min: 0,
    },
    shippingCost: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
    },
    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },
    orderDate: {
      type: Date,
      default: Date.now,
    },
    deliveryDate: {
      type: Date,
    },
    inspectionDeadline: {
      type: Date,
    },
    trackingNumber: {
      type: String,
      default: '',
    },
    orderStatus: {
      type: String,
      enum: [
        'paid_in_escrow',
        'verifying',
        'verified_shipping',
        'in_transit',
        'delivered',
        'completed',
        'disputed_fake',
        'refunded_to_buyer',
        'cancelled',
      ],
      default: 'paid_in_escrow',
    },
  },
  { timestamps: true }
);

// Sinkronisasi otomatis field root PDF dengan shippingAddress & items[0]
orderSchema.pre('validate', function (next) {
  if (this.shippingAddress) {
    this.name = this.shippingAddress.name || this.name;
    this.email = this.shippingAddress.email || this.email;
    this.mobile = this.shippingAddress.mobile || this.mobile;
    this.address = this.shippingAddress.city
      ? `${this.shippingAddress.address}, ${this.shippingAddress.city}`
      : this.shippingAddress.address || this.address;
    this.pincode = this.shippingAddress.pincode || this.pincode;
  }
  if (Array.isArray(this.items) && this.items.length > 0) {
    const first = this.items[0];
    this.title =
      this.items.length > 1
        ? `${first.title} (+${this.items.length - 1} produk)`
        : first.title;
    this.description = first.description || first.brand || this.description;
    this.mainImg = first.mainImg || this.mainImg;
    this.size = first.size || this.size;
    this.quantity = this.items.reduce((sum, it) => sum + (it.quantity || 1), 0);
    this.price = this.totalAmount || first.priceSnapshot || this.price;
    this.discount = first.discountSnapshot ?? this.discount ?? 0;
  }
  next();
});

export const Orders = mongoose.model('orders', orderSchema);
export default Orders;
