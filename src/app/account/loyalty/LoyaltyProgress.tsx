'use client';

import Link from 'next/link';

import { PaymentIcon } from '@/components/icons';
import { Freshness } from '@/components/rail/Freshness';
import { RailProgress } from '@/components/rail/RailProgress';
import { EmptyState, Pill } from '@/components/ui';
import { pointsToNextTier, pointsToPaise, TIER_CONFIG } from '@/domain/loyalty/tiers';
import { formatINR, iso, observed } from '@/domain/shared/primitives';
import { clockInstant } from '@/domain/rail/service';
import { useSessionStore } from '@/store/session';

export function LoyaltyProgress() {
  const session = useSessionStore((state) => state.session);
  const loyalty = useSessionStore((state) => state.loyalty);

  const now = clockInstant(session);
  const updatedAt = iso('2026-08-24T14:30:00+05:30');

  const tierStatus = pointsToNextTier(loyalty.points);
  const creditValuePaise = pointsToPaise(loyalty.points);

  const steps = [
    {
      key: 'silver',
      label: 'Silver',
      state: (loyalty.tier === 'Silver' ? 'current' : 'done') as 'done' | 'current' | 'todo',
    },
    {
      key: 'gold',
      label: 'Gold',
      state: (loyalty.tier === 'Gold' ? 'current' : loyalty.tier === 'Platinum' ? 'done' : 'todo') as 'done' | 'current' | 'todo',
    },
    {
      key: 'platinum',
      label: 'Platinum',
      state: (loyalty.tier === 'Platinum' ? 'current' : 'todo') as 'done' | 'current' | 'todo',
    },
  ];

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            Rail Rewards & Loyalty
          </h1>
          <p className="mt-1 text-sm text-slate">
            Earn points on journeys, redeem for fare discounts, and unlock tier privileges.
          </p>
        </div>
        <Link
          href="/account"
          className="rounded-lg border border-divider bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-canvas"
        >
          Back to Account
        </Link>
      </div>

      {/* Points & Tier Card */}
      <section className="rounded-xl border border-divider bg-white p-5" aria-labelledby="points-heading">
        <div className="flex items-start justify-between">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-slate">Reward Points</span>
            <div className="mt-1 flex items-baseline gap-3">
              <p id="points-heading" className="text-3xl font-bold tracking-tight text-navy">
                {loyalty.points.toLocaleString()} pts
              </p>
              <Pill tone="info" label={`${loyalty.tier} Member`} />
            </div>
            <p className="mt-1 text-xs text-action font-semibold">
              Redemption value: {formatINR(creditValuePaise)} fare credit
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
            <span className="font-semibold text-navy">Tier Progression</span>
            <span className="text-slate">
              {tierStatus.nextTier
                ? `${tierStatus.pointsNeeded.toLocaleString()} pts to ${tierStatus.nextTier}`
                : 'Highest Tier reached'}
            </span>
          </div>

          <RailProgress steps={steps} orientation="horizontal" className="mt-3" />

          <p className="mt-3 text-xs text-slate">
            Current Tier Benefit: <strong>{TIER_CONFIG[loyalty.tier].multiplier}</strong>
          </p>
        </div>
      </section>

      {/* Activity History */}
      <section className="flex flex-col gap-4" aria-labelledby="activity-heading">
        <h2 id="activity-heading" className="text-lg font-semibold text-navy">
          Points Activity ({loyalty.history.length})
        </h2>

        {loyalty.history.length > 0 ? (
          <div className="flex flex-col gap-3">
            {loyalty.history.map((act) => {
              const isEarn = act.type === 'earned' || act.type === 'bonus';
              return (
                <div
                  key={act.id}
                  className="flex items-center justify-between rounded-xl border border-divider bg-white p-4"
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
            title="No loyalty points activity yet"
            body="Points are earned automatically when your booked train journey completes."
          />
        )}
      </section>
    </div>
  );
}
