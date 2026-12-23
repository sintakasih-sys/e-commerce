import mongoose from 'mongoose';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

let memoryServerInstance = null;

export const connectDB = async () => {
  const mongoUri = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/lemariori';

  try {
    const conn = await mongoose.connect(mongoUri, {
      serverSelectionTimeoutMS: 3500,
    });
    console.log(`[MongoDB] Terhubung ke database: ${conn.connection.host}/${conn.connection.name}`);
    return { conn, isMemoryFallback: false };
  } catch (err) {
    if (process.env.DISABLE_MEMORY_FALLBACK === 'true') {
      console.error(`[MongoDB] Gagal terhubung ke ${mongoUri}: ${err.message}`);
      throw err;
    }

    console.warn(
      `[MongoDB] Instance lokal/Atlas (${mongoUri}) tidak terjangkau (${err.message}). Mengaktifkan MongoDB Embedded Fallback agar aplikasi tetap berjalan penuh...`
    );

    const { MongoMemoryServer } = await import('mongodb-memory-server');
    const dbPath = path.join(__dirname, '..', '.data', 'mongodb');
    fs.mkdirSync(dbPath, { recursive: true });

    try {
      memoryServerInstance = await MongoMemoryServer.create({
        binary: { version: '4.4.29' },
        instance: {
          port: 27017,
          ip: '127.0.0.1',
          dbName: 'lemariori',
          dbPath,
          storageEngine: 'wiredTiger',
        },
      });
    } catch {
      memoryServerInstance = await MongoMemoryServer.create({
        binary: { version: '4.4.29' },
        instance: { dbName: 'lemariori' },
      });
    }

    const fallbackUri = memoryServerInstance.getUri('lemariori');
    const conn = await mongoose.connect(fallbackUri);
    console.log(`[MongoDB] Terhubung ke MongoDB Embedded Server: ${fallbackUri}`);
    return { conn, isMemoryFallback: true };
  }
};

export const closeDB = async () => {
  await mongoose.connection.close();
  if (memoryServerInstance) {
    await memoryServerInstance.stop();
  }
};
