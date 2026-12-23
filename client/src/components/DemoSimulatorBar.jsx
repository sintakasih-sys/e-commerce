import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, ChevronUp, ChevronDown, ShieldCheck, User, Store, Wallet } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

const DEMO_ACCOUNTS = [
  {
    label: 'Pembeli (Budi)',
    desc: 'Punya order Tiba siap uji Konfirmasi / Sengketa',
    email: 'budi@lemariori.id',
    password: 'password123',
    redirect: '/wallet',
    icon: User,
  },
  {
    label: 'Pembeli (Sari)',
    desc: 'Punya sengketa barang palsu aktif (Rp 1,45 Jt)',
    email: 'sari@lemariori.id',
    password: 'password123',
    redirect: '/disputes',
    icon: Wallet,
  },
  {
    label: 'Penjual Vintage',
    desc: 'Kelola produk, foto tag & input resi',
    email: 'tokovintage@lemariori.id',
    password: 'password123',
    redirect: '/seller',
    icon: Store,
  },
  {
    label: 'Kurator / Admin',
    desc: 'Vonis sengketa palsu (Refund 100%) & pencairan bank',
    email: 'admin@lemariori.id',
    password: 'password123',
    redirect: '/admin',
    icon: ShieldCheck,
  },
];

const DemoSimulatorBar = () => {
  const { user, login } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const [switching, setSwitching] = useState('');

  const handleQuickSwitch = async (acc) => {
    try {
      setSwitching(acc.email);
      await login(acc.email, acc.password);
      showToast(`[Mode Demo] Beralih ke akun ${acc.label}`);
      setOpen(false);
      navigate(acc.redirect);
    } catch (err) {
      showToast(err.response?.data?.message || 'Gagal beralih akun demo.', 'error');
    } finally {
      setSwitching('');
    }
  };

  return (
    <div className="fixed bottom-4 left-4 z-50">
      {open && (
        <div className="mb-2.5 w-80 bg-white rounded-2xl shadow-2xl border border-hairline overflow-hidden">
          <div className="bg-espresso text-blush-soft px-4 py-3 flex items-center justify-between">
            <div>
              <span className="text-[10px] uppercase tracking-widest text-rose-muted font-bold block">
                Panel Simulator Lokal
              </span>
              <h4 className="font-serif text-sm font-semibold text-white">
                Mode Demo · Uji Cepat Escrow
              </h4>
            </div>
            <button
              onClick={() => setOpen(false)}
              className="text-blush-soft/70 hover:text-white p-1"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <div className="p-3 space-y-2 bg-cream">
            <p className="text-[11px] text-charcoal-muted leading-relaxed px-1">
              Klik akun demo di bawah untuk menguji alur <strong>Bayar ke Escrow</strong> →{' '}
              <strong>Paket Tiba</strong> → <strong>Kurator Vonis Palsu (Refund 100%)</strong> →{' '}
              <strong>Tarik Dana Mandiri</strong>:
            </p>
            {DEMO_ACCOUNTS.map((acc) => {
              const Icon = acc.icon;
              const isCurrent = user?.email === acc.email;
              return (
                <button
                  key={acc.email}
                  type="button"
                  disabled={Boolean(switching)}
                  onClick={() => handleQuickSwitch(acc)}
                  className={`w-full text-left p-2.5 rounded-xl border transition-all flex items-start gap-2.5 ${
                    isCurrent
                      ? 'bg-blush border-rose-dusty'
                      : 'bg-white hover:bg-blush-soft border-hairline'
                  }`}
                >
                  <div className="w-7 h-7 rounded-full bg-blush-soft flex items-center justify-center shrink-0 mt-0.5">
                    <Icon className="w-3.5 h-3.5 text-rose-dusty" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-1">
                      <span className="text-xs font-bold text-charcoal">{acc.label}</span>
                      {isCurrent && (
                        <span className="text-[10px] font-bold text-rose-dusty">Aktif</span>
                      )}
                    </div>
                    <p className="text-[11px] text-charcoal-muted leading-snug">{acc.desc}</p>
                  </div>
                </button>
              );
            })}
          </div>
        </div>
      )}

      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        className="bg-espresso hover:bg-espresso-dark text-blush-soft text-xs font-semibold px-4 py-2.5 rounded-full shadow-lg border border-white/15 flex items-center gap-2 transition-all"
      >
        <Sparkles className="w-3.5 h-3.5 text-gold-warm" />
        <span>Mode Demo Simulator</span>
        {open ? <ChevronDown className="w-3.5 h-3.5" /> : <ChevronUp className="w-3.5 h-3.5" />}
      </button>
    </div>
  );
};

export default DemoSimulatorBar;
