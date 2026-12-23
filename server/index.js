import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

import { connectDB } from './config/db.js';
import { seedDatabase } from './scripts/seed.js';
import authRoutes from './routes/authRoutes.js';
import configRoutes from './routes/configRoutes.js';
import productRoutes from './routes/productRoutes.js';
import cartRoutes from './routes/cartRoutes.js';
import orderRoutes from './routes/orderRoutes.js';
import escrowRoutes from './routes/escrowRoutes.js';
import disputeRoutes from './routes/disputeRoutes.js';
import { walletRouter, withdrawalRouter } from './routes/walletRoutes.js';
import adminRoutes from './routes/adminRoutes.js';
import { notFoundHandler, errorHandler } from './middleware/errorHandler.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;
const CLIENT_URL = process.env.CLIENT_URL || 'http://localhost:5173';

app.use(
  cors({
    origin: [CLIENT_URL, 'http://127.0.0.1:5173', 'http://localhost:5174', 'http://127.0.0.1:5174'],
    credentials: true,
  })
);
app.use(express.json({ limit: '5mb' }));

app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    app: 'LemariOri Escrow API',
    tagline: 'Tangan Kedua, Dijamin Asli.',
    timestamp: new Date().toISOString(),
  });
});

app.use('/api/auth', authRoutes);
app.use('/api/config', configRoutes);
app.use('/api/products', productRoutes);
app.use('/api/cart', cartRoutes);
app.use('/api/orders', orderRoutes);
app.use('/api/escrow', escrowRoutes);
app.use('/api/disputes', disputeRoutes);
app.use('/api/wallet', walletRouter);
app.use('/api/withdrawals', withdrawalRouter);
app.use('/api/admin', adminRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

// Pastikan app.listen HANYA dipanggil setelah MongoDB terkoneksi
const startServer = async () => {
  try {
    const { isMemoryFallback } = await connectDB();

    // Auto-seed bila database masih kosong (terutama pada sesi pengembangan awal / embedded DB)
    await seedDatabase({ resetExisting: false });

    app.listen(PORT, () => {
      console.log(
        `[LemariOri Server] Berjalan di http://localhost:${PORT} (CORS: ${CLIENT_URL})${
          isMemoryFallback ? ' [Mode Embedded MongoDB]' : ''
        }`
      );
    });
  } catch (error) {
    console.error('[LemariOri Server] Gagal menjalankan server:', error.message);
    process.exit(1);
  }
};

startServer();
