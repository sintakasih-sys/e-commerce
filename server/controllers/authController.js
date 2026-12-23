import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User.js';

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: '7d',
  });
};

const sanitizeUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  userType: user.userType,
  walletBalance: user.walletBalance,
  bankAccount: user.bankAccount,
  fakeStrikeCount: user.fakeStrikeCount,
  isSuspended: user.isSuspended,
  createdAt: user.createdAt,
});

export const register = async (req, res, next) => {
  try {
    const { username, email, password, userType } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({
        message: 'Nama lengkap, email, dan kata sandi wajib diisi.',
      });
    }

    if (String(password).length < 6) {
      return res.status(400).json({
        message: 'Kata sandi minimal harus terdiri dari 6 karakter.',
      });
    }

    // Proteksi ketat: tolak registrasi peran admin dari publik
    if (userType === 'admin') {
      return res.status(403).json({
        message: 'Registrasi peran Admin/Kurator tidak diizinkan melalui halaman publik.',
      });
    }

    const allowedPublicRoles = ['customer', 'seller'];
    const finalRole = userType ? userType : 'customer';
    if (!allowedPublicRoles.includes(finalRole)) {
      return res.status(400).json({
        message: 'Peran pengguna tidak valid. Pilih Pembeli (customer) atau Penjual (seller).',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(409).json({
        message: 'Alamat email ini sudah terdaftar. Silakan gunakan email lain atau masuk.',
      });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(String(password), salt);

    const newUser = await User.create({
      username: String(username).trim(),
      email: normalizedEmail,
      password: hashedPassword,
      userType: finalRole,
      walletBalance: 0,
    });

    const token = generateToken(newUser._id);
    return res.status(201).json({
      message: 'Registrasi berhasil. Selamat datang di LemariOri!',
      token,
      user: sanitizeUser(newUser),
    });
  } catch (error) {
    next(error);
  }
};

export const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: 'Email dan kata sandi wajib diisi.',
      });
    }

    const normalizedEmail = String(email).toLowerCase().trim();
    const user = await User.findOne({ email: normalizedEmail });
    if (!user) {
      return res.status(401).json({
        message: 'Email atau kata sandi salah.',
      });
    }

    const isMatch = await bcrypt.compare(String(password), user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: 'Email atau kata sandi salah.',
      });
    }

    const token = generateToken(user._id);
    return res.json({
      message: `Selamat datang kembali, ${user.username}!`,
      token,
      user: sanitizeUser(user),
    });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'Pengguna tidak ditemukan.' });
    }
    return res.json({ user: sanitizeUser(user) });
  } catch (error) {
    next(error);
  }
};

export const updateBankProfile = async (req, res, next) => {
  try {
    const { bankName, accountNumber, accountHolder } = req.body;
    if (!bankName || !accountNumber || !accountHolder) {
      return res.status(400).json({
        message: 'Nama bank/e-wallet, nomor rekening, dan nama pemilik wajib diisi.',
      });
    }

    const updated = await User.findByIdAndUpdate(
      req.user._id,
      {
        bankAccount: {
          bankName: String(bankName).trim(),
          accountNumber: String(accountNumber).trim(),
          accountHolder: String(accountHolder).trim(),
        },
      },
      { new: true }
    ).select('-password');

    return res.json({
      message: 'Rekening tujuan penarikan berhasil disimpan.',
      user: sanitizeUser(updated),
    });
  } catch (error) {
    next(error);
  }
};
