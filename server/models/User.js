import mongoose from 'mongoose';

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true, 'Nama pengguna wajib diisi'],
      trim: true,
    },
    email: {
      type: String,
      required: [true, 'Email wajib diisi'],
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: [true, 'Kata sandi wajib diisi'],
    },
    userType: {
      type: String,
      enum: ['customer', 'seller', 'admin'],
      default: 'customer',
    },
    // Sinkron penuh dengan atribut `usertype` pada ER-Diagram & Schema.js di PDF
    usertype: {
      type: String,
      enum: ['customer', 'seller', 'admin'],
      default: 'customer',
    },
    walletBalance: {
      type: Number,
      default: 0,
      min: 0,
    },
    bankAccount: {
      bankName: { type: String, default: '' },
      accountNumber: { type: String, default: '' },
      accountHolder: { type: String, default: '' },
    },
    fakeStrikeCount: {
      type: Number,
      default: 0,
      min: 0,
    },
    isSuspended: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

userSchema.pre('validate', function (next) {
  if (this.userType && !this.usertype) {
    this.usertype = this.userType;
  } else if (this.usertype && !this.userType) {
    this.userType = this.usertype;
  } else if (this.isModified('userType')) {
    this.usertype = this.userType;
  } else if (this.isModified('usertype')) {
    this.userType = this.usertype;
  }
  next();
});

export const User = mongoose.model('users', userSchema);
export default User;
