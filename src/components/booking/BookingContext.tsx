'use client';

import { CalendarDays, MapPinned, TrainFront } from 'lucide-react';

import type { BookingDraft } from '@/domain/booking/types';
import { getTrain } from '@/domain/rail/service';
import { formatINR } from '@/domain/shared/primitives';
import { useT } from '@/lib/use-t';

export function BookingContext({ draft, className }: { readonly draft: BookingDraft; readonly className?: string }) {
  const t = useT();
  const train = getTrain(draft.trainId);
  const selection = draft.selection;
  const passengerLabel = selection.passengers === 1 ? t('booking.passengerSingular') : t('booking.passengerPlural');

  return (
    <div className={className} aria-label={t('booking.selectedTrainContext')}>
      <div className="flex items-start gap-3">
        <TrainFront aria-hidden="true" size={20} className="mt-0.5 shrink-0 text-action" />
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-wide text-slate">{t('booking.selectedTrain')}</p>
          <p className="mt-1 truncate font-semibold text-navy">{train ? `${train.number} · ${train.name}` : draft.trainId}</p>
          <p className="mt-1 text-sm text-slate">{selection.trainClass} · {selection.quota} · {selection.passengers} {passengerLabel}</p>
        </div>
      </div>
      <div className="mt-3 grid gap-2 border-t border-divider pt-3 text-sm text-slate sm:grid-cols-2">
        <p className="flex items-center gap-2"><MapPinned aria-hidden="true" size={16} className="shrink-0 text-action" />{selection.from} → {selection.to}</p>
        <p className="flex items-center gap-2"><CalendarDays aria-hidden="true" size={16} className="shrink-0 text-action" /><span className="tabular-nums">{selection.date}</span></p>
      </div>
      <p className="mt-3 text-xs text-slate">
        {draft.quote ? <>{t('booking.quotedTotal')} <span className="tabular-nums font-semibold text-navy">{formatINR(draft.quote.totalP)}</span> · {t('booking.simulated')}</> : t('booking.quoteNeeded')}
      </p>
    </div>
  );
}
