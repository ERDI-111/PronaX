import React from 'react';
import { BadgeCheck, ShieldCheck } from 'lucide-react';

interface TrustBadgeProps {
  ownerType?: 'privat' | 'agjenci' | string | null;
  isVerified?: boolean;
  compact?: boolean;
  className?: string;
}

export default function TrustBadge({
  ownerType,
  isVerified,
  compact = false,
  className = '',
}: TrustBadgeProps) {
  const isAgency = ownerType === 'agjenci';

  if (isAgency) {
    return (
      <span
        className={`inline-flex items-center gap-1 rounded-full font-bold border ${
          compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
        } bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/30 dark:text-blue-300 dark:border-blue-800 ${className}`}
        title={isVerified ? 'Agjenci e Verifikuar në PronaX' : 'Agjenci e Patundshmërisë'}
      >
        <ShieldCheck className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
        <span>{isVerified ? 'Agjenci e Verifikuar' : 'Agjenci'}</span>
      </span>
    );
  }

  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full font-bold border ${
        compact ? 'px-2 py-0.5 text-[10px]' : 'px-2.5 py-1 text-[11px]'
      } bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800 ${className}`}
      title="Shitës direkt — pa komision agjencie"
    >
      <BadgeCheck className={compact ? 'w-3 h-3 shrink-0' : 'w-3.5 h-3.5 shrink-0'} />
      <span>{compact ? 'Pronar • 0% Komision' : 'Pronar Direkt • 0% Komision'}</span>
    </span>
  );
}
