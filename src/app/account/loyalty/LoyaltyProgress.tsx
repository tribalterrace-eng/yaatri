'use client';

import Link from 'next/link';

import { PaymentIcon } from '@/components/icons';
import { Freshness } from '@/components/rail/Freshness';
import { RailProgress } from '@/components/rail/RailProgress';
import { EmptyState, Pill } from '@/components/ui';
import { pointsToNextTier, pointsToPaise, TIER_CONFIG } from '@/domain/loyalty/tiers';
import { formatINR, iso, observed } from '@/domain/shared/primitives';
import { clockInstant } from '@/domain/rail/service';
import { useShallow } from 'zustand/react/shallow';
import { useSessionStore } from '@/store/session';
import { useT } from '@/lib/use-t';

export function LoyaltyProgress() {
  const t = useT();
  const { session, loyalty } = useSessionStore(
    useShallow((state) => ({
      session: state.session,
      loyalty: state.loyalty,
    })),
  );

  const now = clockInstant(session);
  const updatedAt = iso('2026-08-24T14:30:00+05:30');

  const tierStatus = pointsToNextTier(loyalty.points);
  const creditValuePaise = pointsToPaise(loyalty.points);

  const steps = [
    {
      key: 'silver',
      label: t('loyalty.silver'),
      state: (loyalty.tier === 'Silver' ? 'current' : 'done') as 'done' | 'current' | 'todo',
    },
    {
      key: 'gold',
      label: t('loyalty.gold'),
      state: (loyalty.tier === 'Gold' ? 'current' : loyalty.tier === 'Platinum' ? 'done' : 'todo') as 'done' | 'current' | 'todo',
    },
    {
      key: 'platinum',
      label: t('loyalty.platinum'),
      state: (loyalty.tier === 'Platinum' ? 'current' : 'todo') as 'done' | 'current' | 'todo',
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-7xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold leading-10 tracking-tight text-navy">
            {t('loyalty.heading')}
          </h1>
          <p className="mt-1 text-sm text-slate">
            {t('loyalty.description')}
          </p>
        </div>
        <Link
          href="/account"
          className="inline-flex min-h-11 items-center rounded-lg border border-divider bg-white px-4 text-xs font-semibold text-navy hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          {t('loyalty.backToAccount')}
        </Link>
      </div>

      {/* Points & Tier Card */}
      <section className="rounded-xl border border-divider bg-white p-6" aria-labelledby="points-heading">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate">{t('loyalty.rewardPoints')}</span>
            <div className="mt-1 flex items-baseline gap-3">
              <p id="points-heading" className="text-3xl font-bold tracking-tight text-navy">
                {loyalty.points.toLocaleString()} pts
              </p>
              <Pill tone="info" label={`${loyalty.tier} ${t('loyalty.member')}`} />
            </div>
            <p className="mt-1 text-xs text-slate">
              {t('loyalty.illustrativeValue')} {formatINR(creditValuePaise)} — {t('loyalty.notRedeemable')}
            </p>
          </div>
          <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-navy/5 text-navy">
            <PaymentIcon className="h-6 w-6" />
          </span>
        </div>

        <Freshness observed={observed('loyalty standing', updatedAt)} now={now} className="mt-3 text-slate" />

        {/* Tier Progress Bar */}
        <div className="mt-6 border-t border-divider pt-4">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-navy">{t('loyalty.tierProgression')}</span>
            <span className="text-slate">
              {tierStatus.nextTier
                ? `${tierStatus.pointsNeeded.toLocaleString()} ${t('loyalty.pointsTo')} ${tierStatus.nextTier}`
                : t('loyalty.highestTier')}
            </span>
          </div>

          <RailProgress steps={steps} orientation="horizontal" className="mt-3" />

          <p className="mt-3 text-xs text-slate">
            {t('loyalty.tierMultiplier')} <strong>{TIER_CONFIG[loyalty.tier].multiplier}</strong> · {t('loyalty.noBookingEffect')}
          </p>
        </div>
      </section>

      {/* Activity History */}
      <section className="flex flex-col gap-4" aria-labelledby="activity-heading">
        <h2 id="activity-heading" className="text-lg font-semibold text-navy">
          {t('loyalty.pointsActivity')} ({loyalty.history.length})
        </h2>

        {loyalty.history.length > 0 ? (
          <div className="flex flex-col gap-3">
            {loyalty.history.map((act) => {
              const isEarn = act.type === 'earned' || act.type === 'bonus';
              return (
                <div
                  key={act.id}
                  className="flex items-center justify-between rounded-xl border border-divider bg-white p-6"
                >
                  <div>
                    <p className="text-sm font-semibold text-navy">{act.description}</p>
                    <p className="text-xs text-slate">{act.at.split('T')[0]}</p>
                  </div>
                  <span
                    className={`text-sm font-bold ${
                      isEarn ? 'text-action' : 'text-navy'
                    }`}
                  >
                    {isEarn ? '+' : '-'}{act.points} pts
                  </span>
                </div>
              );
            })}
          </div>
        ) : (
          <EmptyState
            title={t('loyalty.noActivity')}
            body={t('loyalty.noActivityBody')}
          />
        )}
      </section>
    </div>
  );
}
