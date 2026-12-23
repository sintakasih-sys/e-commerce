import React from 'react';
import {
  Lock,
  Truck,
  SearchCheck,
  CheckCircle2,
  ShieldAlert,
  RotateCcw,
  Wallet,
} from 'lucide-react';
import { formatDateID, formatRupiah } from '../utils/formatters';

const EscrowTimeline = ({ orderStatus = 'paid_in_escrow', escrow = null, compact = false }) => {
  const isDisputeBranch = ['disputed_fake', 'refunded_to_buyer'].includes(orderStatus) ||
    ['frozen_dispute', 'refunded_to_buyer_wallet', 'withdrawn_by_buyer'].includes(escrow?.status);

  const isCancelled = orderStatus === 'cancelled';

  const normalSteps = [
    {
      key: 'escrow_hold',
      title: '1. Dana Ditahan 100% di Escrow',
      desc: 'Uang tidak langsung masuk ke penjual.',
      icon: Lock,
      done: true,
      active: ['paid_in_escrow', 'verifying', 'verified_shipping'].includes(orderStatus),
    },
    {
      key: 'shipping',
      title: '2. Pengiriman Terproteksi',
      desc: 'Paket dikirim ke alamat pembeli.',
      icon: Truck,
      done: ['in_transit', 'delivered', 'completed'].includes(orderStatus),
      active: orderStatus === 'in_transit',
    },
    {
      key: 'inspection',
      title: '3. Inspeksi Pembeli (3×24 Jam)',
      desc: 'Cek tag, jahitan & keaslian barang.',
      icon: SearchCheck,
      done: ['delivered', 'completed'].includes(orderStatus),
      active: orderStatus === 'delivered',
    },
    {
      key: 'release',
      title: '4. Konfirmasi Asli · Selesai',
      desc: 'Dana diteruskan ke dompet penjual.',
      icon: CheckCircle2,
      done: orderStatus === 'completed',
      active: orderStatus === 'completed',
    },
  ];

  const disputeSteps = [
    {
      key: 'escrow_hold',
      title: '1. Dana Ditahan di Escrow',
      desc: 'Dana masih berada 100% di aplikasi.',
      icon: Lock,
      done: true,
      tone: 'amber',
    },
    {
      key: 'frozen',
      title: '2. Sengketa · Dana Dibekukan',
      desc: 'Penjual tidak punya akses melepas dana.',
      icon: ShieldAlert,
      done: true,
      active: escrow?.status === 'frozen_dispute' || orderStatus === 'disputed_fake',
      tone: 'red',
    },
    {
      key: 'refunded',
      title: '3. Refund 100% ke Dompet Pembeli',
      desc: 'Otomatis masuk tanpa izin penjual.',
      icon: RotateCcw,
      done:
        ['refunded_to_buyer_wallet', 'withdrawn_by_buyer'].includes(escrow?.status) ||
        orderStatus === 'refunded_to_buyer',
      active: escrow?.status === 'refunded_to_buyer_wallet',
      tone: 'sage',
    },
    {
      key: 'withdrawn',
      title: '4. Tarik Mandiri ke Bank/E-Wallet',
      desc: 'Ditarik langsung ke rekening pribadi.',
      icon: Wallet,
      done: escrow?.status === 'withdrawn_by_buyer',
      active: escrow?.status === 'withdrawn_by_buyer',
      tone: 'sage',
    },
  ];

  const steps = isDisputeBranch && !isCancelled ? disputeSteps : normalSteps;

  return (
    <div className="bg-white rounded-2xl border border-hairline p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-bold bg-blush text-charcoal border border-[#E4CBC3]">
            <Lock className="w-3.5 h-3.5 text-rose-dusty" />
            PROTEKSI ESCROW LEMARIORI
          </span>
          {escrow?.amount !== undefined && (
            <span className="text-xs font-semibold text-charcoal-muted">
              Nilai Terproteksi:{' '}
              <strong className="text-charcoal">{formatRupiah(escrow.amount)}</strong>
            </span>
          )}
        </div>

        {isCancelled && (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-status-redBg text-status-redText">
            Pesanan Dibatalkan · Dana Kembali ke Dompet
          </span>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
        {steps.map((step) => {
          const Icon = step.icon;
          let boxStyle = 'bg-cream border-hairline text-charcoal-muted';
          if (step.active && step.tone === 'red') {
            boxStyle = 'bg-status-redBg border-[#E5B8B6] text-status-redText ring-1 ring-[#E5B8B6]';
          } else if (step.active) {
            boxStyle = 'bg-blush-soft border-rose-dusty text-charcoal ring-1 ring-rose-dusty/40';
          } else if (step.done) {
            boxStyle = 'bg-status-sageBg/70 border-[#CBE0CE] text-status-sageText';
          }

          return (
            <div
              key={step.key}
              className={`rounded-xl border p-3.5 transition-all flex items-start gap-3 ${boxStyle}`}
            >
              <div className="w-8 h-8 rounded-full bg-white/90 border border-hairline flex items-center justify-center shrink-0">
                <Icon className="w-4 h-4 text-rose-dusty" />
              </div>
              <div>
                <p className="text-xs font-bold leading-snug">{step.title}</p>
                {!compact && (
                  <p className="text-[11px] opacity-85 mt-0.5 leading-relaxed">{step.desc}</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Audit Trail Ledger Logs */}
      {!compact && escrow?.ledgerLogs?.length > 0 && (
        <div className="mt-4 pt-4 border-t border-hairline">
          <p className="text-[11px] font-bold uppercase tracking-wider text-charcoal-muted mb-2.5">
            Jejak Audit Rekening Bersama (Escrow Ledger)
          </p>
          <div className="space-y-2">
            {escrow.ledgerLogs.map((log, idx) => (
              <div
                key={idx}
                className="flex flex-col sm:flex-row sm:items-center justify-between gap-1 text-xs bg-cream rounded-xl px-3.5 py-2 border border-hairline/70"
              >
                <span className="text-charcoal font-medium">{log.note}</span>
                <span className="text-[11px] text-charcoal-muted shrink-0">
                  {formatDateID(log.timestamp, true)}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default EscrowTimeline;
