import React from 'react';
import { ShieldCheck, Clock, ShieldAlert } from 'lucide-react';

const VerifiedBadge = ({
  status = 'verified_authentic',
  score,
  variant = 'blush',
  size = 'sm',
}) => {
  const sizeClass =
    size === 'xs'
      ? 'px-2.5 py-0.5 text-[10px]'
      : size === 'md'
      ? 'px-3.5 py-1.5 text-xs'
      : 'px-3 py-1 text-[11px]';

  if (status === 'rejected_fake') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide bg-status-redBg text-status-redText border border-[#EAC8C7] ${sizeClass}`}
      >
        <ShieldAlert className="w-3.5 h-3.5" />
        <span>INDIKASI PALSU</span>
      </span>
    );
  }

  if (status === 'pending_review') {
    return (
      <span
        className={`inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wide bg-status-amberBg text-status-amberText border border-[#EFE0BC] ${sizeClass}`}
      >
        <Clock className="w-3.5 h-3.5" />
        <span>MENUNGGU KURASI</span>
      </span>
    );
  }

  const colorStyle =
    variant === 'sage'
      ? 'bg-status-sageBg text-status-sageText border border-[#CBE0CE]'
      : 'bg-blush/95 text-charcoal border border-[#E5CEC6] backdrop-blur-sm';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full font-semibold tracking-wider ${colorStyle} ${sizeClass}`}
    >
      <ShieldCheck className="w-3.5 h-3.5 text-rose-dusty shrink-0" />
      <span>VERIFIED · ASLI</span>
      {typeof score === 'number' && score > 0 && (
        <span className="opacity-80 font-bold">({score}%)</span>
      )}
    </span>
  );
};

export default VerifiedBadge;
