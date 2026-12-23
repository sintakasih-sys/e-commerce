import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { ShieldCheck, Lock, User, Store, Sparkles } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const QUICK_DEMO_USERS = [
  { label: 'Pembeli: Budi', email: 'budi@lemariori.id', role: 'customer' },
  { label: 'Pembeli: Sari (Sengketa)', email: 'sari@lemariori.id', role: 'customer' },
  { label: 'Penjual: Vintage', email: 'tokovintage@lemariori.id', role: 'seller' },
  { label: 'Kurator / Admin', email: 'admin@lemariori.id', role: 'admin' },
];

const Auth = () => {
  const [searchParams] = useSearchParams();
  const initialMode = searchParams.get('mode') === 'register' ? 'register' : 'login';
  const initialRole = searchParams.get('role') === 'seller' ? 'seller' : 'customer';

  const [mode, setMode] = useState(initialMode);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  // WAJIB: Hanya 'customer' atau 'seller' (TANPA opsi 'admin' di registrasi publik)
  const [userType, setUserType] = useState(initialRole);
  const [submitting, setSubmitting] = useState(false);

  const { login, register } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    if (searchParams.get('mode') === 'register') setMode('register');
    if (searchParams.get('role') === 'seller') setUserType('seller');
  }, [searchParams]);

  const redirectByRole = (role) => {
    if (role === 'admin') navigate('/admin');
    else if (role === 'seller') navigate('/seller');
    else navigate('/');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setSubmitting(true);
      if (mode === 'login') {
        const data = await login(email, password);
        showToast(data.message);
        redirectByRole(data.user.userType);
      } else {
        const safeRole = userType === 'seller' ? 'seller' : 'customer';
        const data = await register({
          username,
          email,
          password,
          userType: safeRole,
        });
        showToast(data.message);
        redirectByRole(data.user.userType);
      }
    } catch (err) {
      showToast(err.response?.data?.message || 'Autentikasi gagal.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDemoLogin = async (demoEmail) => {
    try {
      setSubmitting(true);
      const data = await login(demoEmail, 'password123');
      showToast(data.message);
      redirectByRole(data.user.userType);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal masuk akun demo.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 py-12">
      <div className="bg-white rounded-3xl border border-hairline overflow-hidden grid grid-cols-1 lg:grid-cols-12 shadow-editorial">
        {/* Panel Editorial Kiri */}
        <div className="lg:col-span-5 bg-gradient-to-br from-rose-promoStart to-espresso text-white p-8 sm:p-10 flex flex-col justify-between">
          <div className="space-y-4">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold tracking-wider">
              <ShieldCheck className="w-3.5 h-3.5" />
              100% ESCROW PROTECTION
            </span>
            <h1 className="font-serif text-3xl font-bold leading-tight">
              Tangan Kedua, Dijamin Asli.
            </h1>
            <p className="text-xs sm:text-sm text-blush-soft/90 leading-relaxed">
              Setiap rupiah yang Anda bayarkan dijaga di dalam rekening Escrow LemariOri. Terbukti
              palsu? Dana kembali utuh ke dompet Anda dan bebas ditarik mandiri tanpa persetujuan
              penjual.
            </p>
          </div>

          <div className="pt-8 space-y-2.5 text-xs text-blush-soft/90">
            <p className="flex items-center gap-2">
              <Lock className="w-4 h-4 text-blush shrink-0" />
              <span>Masa inspeksi pembeli 3×24 jam setelah paket tiba</span>
            </p>
            <p className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blush shrink-0" />
              <span>Kurasi wajib foto Brand Tag, Wash Tag & Jahitan</span>
            </p>
          </div>
        </div>

        {/* Form Kanan */}
        <div className="lg:col-span-7 p-7 sm:p-10 space-y-6">
          <div className="flex rounded-full bg-cream p-1 border border-hairline">
            <button
              type="button"
              onClick={() => setMode('login')}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${
                mode === 'login'
                  ? 'bg-rose-dusty text-white shadow-sm'
                  : 'text-charcoal-muted hover:text-charcoal'
              }`}
            >
              Masuk ke Akun
            </button>
            <button
              type="button"
              onClick={() => setMode('register')}
              className={`flex-1 py-2.5 rounded-full text-xs font-bold transition-all ${
                mode === 'register'
                  ? 'bg-rose-dusty text-white shadow-sm'
                  : 'text-charcoal-muted hover:text-charcoal'
              }`}
            >
              Daftar Akun Baru
            </button>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {mode === 'register' && (
              <>
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1.5">
                    Nama Lengkap / Nama Toko Preloved
                  </label>
                  <input
                    type="text"
                    required
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="Contoh: Rina Pratiwi atau Arsip Vintage"
                    className="w-full bg-cream border border-hairline rounded-xl px-4 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
                  />
                </div>

                {/* Pilihan Peran: HANYA Pembeli (customer) atau Penjual (seller) */}
                <div>
                  <label className="block text-xs font-bold text-charcoal mb-1.5">
                    Daftar Sebagai
                  </label>
                  <div className="grid grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setUserType('customer')}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-2.5 ${
                        userType === 'customer'
                          ? 'bg-blush-soft border-rose-dusty ring-1 ring-rose-dusty/40'
                          : 'bg-cream border-hairline hover:bg-blush-soft/40'
                      }`}
                    >
                      <User className="w-4 h-4 text-rose-dusty shrink-0 mt-0.5" />
                      <div>
                        <span className="block text-xs font-bold text-charcoal">
                          Pembeli Preloved
                        </span>
                        <span className="block text-[11px] text-charcoal-muted">
                          Belanja aman dengan Escrow
                        </span>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setUserType('seller')}
                      className={`p-3.5 rounded-2xl border text-left transition-all flex items-start gap-2.5 ${
                        userType === 'seller'
                          ? 'bg-blush-soft border-rose-dusty ring-1 ring-rose-dusty/40'
                          : 'bg-cream border-hairline hover:bg-blush-soft/40'
                      }`}
                    >
                      <Store className="w-4 h-4 text-rose-dusty shrink-0 mt-0.5" />
                      <div>
                        <span className="block text-xs font-bold text-charcoal">
                          Penjual Preloved
                        </span>
                        <span className="block text-[11px] text-charcoal-muted">
                          Jual koleksi original terkurasi
                        </span>
                      </div>
                    </button>
                  </div>
                </div>
              </>
            )}

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">Alamat Email</label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="nama@email.com"
                className="w-full bg-cream border border-hairline rounded-xl px-4 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-charcoal mb-1.5">Kata Sandi</label>
              <input
                type="password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimal 6 karakter"
                className="w-full bg-cream border border-hairline rounded-xl px-4 py-2.5 text-xs text-charcoal focus:outline-none focus:border-rose-dusty"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-rose-dusty hover:bg-rose-dustyHover text-white font-bold text-xs tracking-wider py-3.5 rounded-full shadow-sm transition-colors disabled:opacity-50"
            >
              {submitting
                ? 'MEMPROSES...'
                : mode === 'login'
                ? 'MASUK KE LEMARIORI'
                : 'DAFTAR SEKARANG'}
            </button>
          </form>

          {/* Akses Cepat Akun Demo */}
          {mode === 'login' && (
            <div className="pt-4 border-t border-hairline space-y-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal-muted flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-gold-warm" />
                Masuk Cepat Akun Demo (Sandi: password123)
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                {QUICK_DEMO_USERS.map((u) => (
                  <button
                    key={u.email}
                    type="button"
                    disabled={submitting}
                    onClick={() => handleDemoLogin(u.email)}
                    className="text-left px-3.5 py-2 rounded-xl bg-cream hover:bg-blush-soft border border-hairline transition-colors"
                  >
                    <span className="block text-xs font-bold text-charcoal">{u.label}</span>
                    <span className="block text-[11px] text-charcoal-muted truncate">
                      {u.email}
                    </span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Auth;
