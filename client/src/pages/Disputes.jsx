import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Scale, ShieldAlert, Wallet, Eye, ExternalLink } from 'lucide-react';
import api from '../api/axios';
import { useAuth } from '../context/AuthContext';
import EscrowTimeline from '../components/EscrowTimeline';
import {
  formatRupiah,
  formatDateID,
  DISPUTE_REASON_LABELS,
  getToneClasses,
} from '../utils/formatters';

const Disputes = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [disputes, setDisputes] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!user) {
      navigate('/auth');
      return;
    }
    const fetchDisputes = async () => {
      try {
        setLoading(true);
        const endpoint = user.userType === 'admin' ? '/admin/disputes' : '/disputes/my';
        const { data } = await api.get(endpoint);
        setDisputes(data || []);
      } catch {
        setDisputes([]);
      } finally {
        setLoading(false);
      }
    };
    fetchDisputes();
  }, [user, navigate]);

  if (!user) return null;

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 py-8 space-y-7">
      <div className="bg-white rounded-3xl border border-hairline p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-editorial">
        <div>
          <span className="text-[11px] font-bold uppercase tracking-widest text-rose-dusty">
            Perlindungan Pembeli Tanpa Kompromi
          </span>
          <h1 className="font-serif text-2xl sm:text-3xl font-bold text-charcoal mt-1">
            Pusat Sengketa Keaslian & Pembekuan Escrow
          </h1>
          <p className="text-xs sm:text-sm text-charcoal-muted mt-1 max-w-2xl">
            Saat sengketa diajukan, dana di dalam Escrow otomatis dibekukan. Jika Tim Kurator
            memvonis barang palsu, 100% uang kembali ke Dompet Pembeli tanpa persetujuan penjual.
          </p>
        </div>

        {user.userType === 'admin' ? (
          <Link
            to="/admin"
            className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-5 py-3 rounded-full shrink-0"
          >
            Buka Meja Putusan Kurator →
          </Link>
        ) : (
          <Link
            to="/wallet"
            className="bg-blush-soft hover:bg-blush text-charcoal border border-hairline text-xs font-bold px-5 py-3 rounded-full inline-flex items-center gap-2 shrink-0"
          >
            <Wallet className="w-4 h-4 text-rose-dusty" />
            <span>Dompet Refund Saya</span>
          </Link>
        )}
      </div>

      {loading ? (
        <div className="bg-white rounded-3xl border border-hairline p-10 h-60 animate-pulse" />
      ) : disputes.length === 0 ? (
        <div className="bg-white rounded-3xl border border-hairline p-12 text-center space-y-3 shadow-editorial">
          <Scale className="w-10 h-10 text-rose-muted mx-auto" />
          <h2 className="font-serif text-xl font-bold text-charcoal">
            Tidak Ada Sengketa Keaslian
          </h2>
          <p className="text-xs sm:text-sm text-charcoal-muted max-w-md mx-auto">
            Jika Anda menerima pesanan yang terindikasi tidak asli selama masa inspeksi 3×24 jam,
            buka halaman detail pesanan dan tekan tombol <strong>Ajukan Sengketa</strong>.
          </p>
          <Link
            to="/wallet"
            className="inline-block bg-rose-dusty text-white text-xs font-bold px-6 py-2.5 rounded-full"
          >
            Lihat Pesanan Saya
          </Link>
        </div>
      ) : (
        <div className="space-y-6">
          {disputes.map((dsp) => {
            const tone =
              dsp.status === 'confirmed_fake'
                ? 'sage'
                : dsp.status === 'rejected'
                ? 'amber'
                : 'red';
            const statusText =
              dsp.status === 'confirmed_fake'
                ? 'TERBUKTI PALSU · 100% DANA DIKEMBALIKAN KE DOMPET PEMBELI'
                : dsp.status === 'rejected'
                ? 'PRODUK TERVERIFIKASI ASLI · KLAIM DITOLAK'
                : 'DANA ESCROW DIBEKUKAN · MENUNGGU VONIS KURATOR';

            return (
              <div
                key={dsp._id}
                className="bg-white rounded-3xl border border-hairline p-6 space-y-5 shadow-editorial"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline pb-4">
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-xs font-bold text-rose-dusty">
                        Pesanan: {dsp.orderId?.orderCode || '-'}
                      </span>
                      <span
                        className={`px-3 py-0.5 rounded-full text-[11px] font-bold ${getToneClasses(
                          tone
                        )}`}
                      >
                        {statusText}
                      </span>
                    </div>
                    <h3 className="font-serif text-lg font-bold text-charcoal mt-1">
                      {DISPUTE_REASON_LABELS[dsp.reason] || dsp.reason}
                    </h3>
                    <p className="text-xs text-charcoal-muted">
                      Dilaporkan pada {formatDateID(dsp.createdAt, true)} · Nilai Dibekukan:{' '}
                      <strong className="text-charcoal">
                        {formatRupiah(dsp.escrowId?.amount || dsp.orderId?.totalAmount || 0)}
                      </strong>
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {dsp.status === 'confirmed_fake' && user.userType === 'customer' && (
                      <Link
                        to="/wallet"
                        className="bg-rose-dusty hover:bg-rose-dustyHover text-white text-xs font-bold px-4 py-2.5 rounded-full inline-flex items-center gap-1.5"
                      >
                        <Wallet className="w-3.5 h-3.5" />
                        <span>Tarik Dana Refund</span>
                      </Link>
                    )}
                    {dsp.orderId?._id && (
                      <Link
                        to={`/orders/${dsp.orderId._id}`}
                        className="px-4 py-2.5 rounded-full bg-cream hover:bg-blush-soft border border-hairline text-xs font-bold text-charcoal inline-flex items-center gap-1.5"
                      >
                        <Eye className="w-3.5 h-3.5" />
                        <span>Detail Order</span>
                      </Link>
                    )}
                  </div>
                </div>

                <div className="bg-cream rounded-2xl p-4 space-y-2 text-xs">
                  <strong className="text-charcoal flex items-center gap-1.5">
                    <ShieldAlert className="w-4 h-4 text-status-redText" />
                    Kronologi Pembeli:
                  </strong>
                  <p className="text-charcoal-muted leading-relaxed">{dsp.description}</p>

                  {dsp.evidenceUrls?.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-2">
                      {dsp.evidenceUrls.map((url, idx) => (
                        <a
                          key={idx}
                          href={url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-white border border-hairline text-[11px] font-semibold text-rose-dusty hover:underline"
                        >
                          <span>Bukti Foto #{idx + 1}</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ))}
                    </div>
                  )}
                </div>

                {dsp.adminDecisionNote && (
                  <div className="rounded-2xl bg-blush-soft border border-hairline p-4 text-xs space-y-1">
                    <strong className="text-charcoal block">
                      Catatan Putusan Resmi Kurator LemariOri:
                    </strong>
                    <p className="text-charcoal-muted">{dsp.adminDecisionNote}</p>
                  </div>
                )}

                <EscrowTimeline
                  orderStatus={dsp.orderId?.orderStatus || 'disputed_fake'}
                  escrow={dsp.escrowId}
                  compact
                />
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default Disputes;
