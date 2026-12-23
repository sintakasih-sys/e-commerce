# LemariOri — Marketplace Preloved Original & Escrow Protection

> **"Tangan Kedua, Dijamin Asli."**  
> *Koleksi Preloved Original, Dana Aman 100%.*

**LemariOri** adalah aplikasi web e-commerce *full-stack* berbasis **MERN Stack (MongoDB, Express.js, React.js Vite, Node.js)** dengan arsitektur **MVC** yang dirancang khusus untuk jual-beli pakaian bekas (*preloved*), jaket vintage, sneakers, dan koleksi *luxury* berstandar keaslian tinggi di Indonesia.

---

## Fitur Inti & Keunggulan Sistem Escrow

1. **Penahanan Dana 100% di Escrow (`held_in_escrow`)**  
   Saat pembeli melakukan pembayaran checkout, seluruh perhitungan harga dan ongkir dihitung ulang murni dari database di sisi server, lalu uang ditahan **100% di dalam sistem Escrow aplikasi** (saldo penjual tetap `Rp 0`).
2. **Kurasi Bukti Keaslian (*Legit Check*)**  
   Penjual wajib menyertakan foto makro *Brand Tag*, *Wash Tag*, *Detail Jahitan*, serta *Kode Seri* untuk dinilai skor keasliannya (`0–100`) oleh Tim Kurator.
3. **Masa Inspeksi Pembeli 3×24 Jam & Pembekuan Otomatis (`frozen_dispute`)**  
   Setelah paket tiba (`delivered`), pembeli memiliki waktu 3×24 jam untuk memeriksa fisik barang. Jika ditemukan indikasi barang palsu, pengajuan sengketa seketika membekukan dana di Escrow tanpa bisa dicairkan oleh penjual.
4. **Refund Otomatis 100% & Penarikan Mandiri Tanpa Persetujuan Penjual**  
   Saat Kurator/Admin memutus produk terbukti palsu (`confirmed_fake`):
   - **100% dana pembelian langsung dikreditkan secara atomik ke `walletBalance` pembeli** tanpa persetujuan atau campur tangan penjual.
   - Pembeli dapat **menarik langsung saldo refund ke rekening BCA, Mandiri, BNI, BRI, GoPay, OVO, DANA, atau ShopeePay pribadi** melalui halaman **Dompet Escrow**.
   - Penjual menerima penalti `fakeStrikeCount + 1` (otomatis `isSuspended: true` jika mencapai 2 pelanggaran, dan seluruh produknya disembunyikan dari katalog publik).

---

## Arsitektur Folder (MERN + MVC)

```text
lemariori/
├── client/                     # Frontend React (Vite) + Tailwind CSS + Axios
│   └── src/
│       ├── api/                # Konfigurasi Axios + JWT Bearer Interceptor
│       ├── components/         # Header, Navbar, ProductCard, VerifiedBadge, EscrowTimeline, Footer, DemoSimulatorBar
│       ├── context/            # AuthContext, CartContext, ToastContext
│       ├── pages/              # Home, Products, ProductDetail, Cart, Checkout, OrderDetail, WalletProfile, Disputes, EscrowGuide, SellerDashboard, AdminVerifierDashboard, Auth
│       ├── utils/              # Formatter Rupiah (id-ID), label status semantik, SVG fallback gambar
│       └── App.jsx
├── server/                     # Backend Node.js + Express + Mongoose (MVC)
│   ├── config/db.js            # Koneksi MONGO_URI (app.listen dipanggil hanya setelah DB terhubung)
│   ├── models/                 # User, AdminConfig, Product, Cart, Order, EscrowTransaction, Dispute, WithdrawalRequest, Review
│   ├── controllers/            # Logika bisnis, kalkulasi harga/diskon & state machine atomik Escrow
│   ├── routes/                 # Endpoint REST API modular
│   ├── middleware/             # authMiddleware (JWT), roleMiddleware, errorHandler
│   ├── utils/pricing.js        # Helper kalkulasi diskon & total harga terpusat di server
│   ├── scripts/seed.js         # Seed data demo idempoten berbahasa Indonesia
│   ├── .env.example            # Template konfigurasi environment
│   └── index.js                # Entry point utama server (Port 5000)
└── README.md
```

---

## Prasyarat & Instalasi

- **Node.js** `v20 LTS` atau lebih baru
- **MongoDB** lokal (`mongodb://127.0.0.1:27017/lemariori`) atau **MongoDB Atlas**  
  *(Catatan: Jika service MongoDB lokal belum dinyalakan saat pengembangan, `server/config/db.js` juga dilengkapi fallback otomatis ke Embedded MongoDB Server agar aplikasi tetap langsung berjalan penuh).*

### 1. Konfigurasi & Jalankan Backend (`Port 5000`)

```bash
cd server
npm install
```

Pastikan file `.env` tersedia di dalam folder `server/` (Anda dapat menyalin dari `.env.example`):

```env
PORT=5000
MONGO_URI=mongodb://127.0.0.1:27017/lemariori
JWT_SECRET=lemariori_rahasia_escrow_jwt_2026_aman_terpercaya
CLIENT_URL=http://localhost:5173
```

Isi database dengan data awal demo berbahasa Indonesia:

```bash
npm run seed
```

Jalankan server backend:

```bash
npm run dev
```

Server akan berjalan di **`http://localhost:5000`**.

### 2. Jalankan Frontend (`Port 5173`)

Buka terminal baru, lalu masuk ke folder `client/`:

```bash
cd client
npm install
npm run dev
```

Aplikasi web dapat diakses di **`http://localhost:5173`**.

---

## Kredensial Akun Demo (`npm run seed`)

Seluruh akun demo menggunakan kata sandi yang sama: **`password123`**

| Peran | Nama Akun | Email | Kata Sandi | Skenario Siap Uji |
| :--- | :--- | :--- | :--- | :--- |
| **Admin / Kurator** | Kurator Utama LemariOri | `admin@lemariori.id` | `password123` | Memutus sengketa barang palsu (Refund 100%), Legit Check produk `pending_review`, proses pencairan bank, kelola kategori |
| **Seller 1** | Atelier Vintage Menteng | `tokovintage@lemariori.id` | `password123` | Kelola produk vintage, input resi pengiriman, pantau dana Escrow & tarik saldo penjualan |
| **Seller 2** | Sneakers & Streetwear Hub | `sneakershub@lemariori.id` | `password123` | Memiliki 1 produk dalam sengketa aktif & 1 produk `pending_review` |
| **Customer 1** | Budi Santoso | `budi@lemariori.id` | `password123` | Memiliki pesanan berstatus **`delivered`** (`LO-20261222-1001`) siap uji *Konfirmasi Asli* atau *Ajukan Sengketa* |
| **Customer 2** | Sari Wulandari | `sari@lemariori.id` | `password123` | Memiliki sengketa barang palsu aktif (`LO-20261222-1002` / `frozen_dispute`) senilai `Rp 1.450.000` siap divonis Kurator |

> **Tips Pengujian Cepat:** Gunakan tombol mengambang **"Mode Demo Simulator"** di pojok kiri bawah layar aplikasi untuk berpindah antar akun demo dalam 1 klik dan memicu simulasi *Bayar ke Escrow*, *Tandai Paket Tiba (Delivered)*, *Vonis Terbukti Palsu (Refund 100%)*, hingga *Selesaikan Pencairan Bank*.
