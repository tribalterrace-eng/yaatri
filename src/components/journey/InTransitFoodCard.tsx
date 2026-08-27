'use client';

import type { ReactElement } from 'react';
import Image from 'next/image';
import Link from 'next/link';

import { FoodIcon } from '@/components/icons';
import type { DemoJourneyViewModel, DemoTicketState } from '@/lib/demo-view-models';
import type { FoodEligibility } from '@/lib/food-eligibility';
import type { FoodOrderLine } from '@/domain/food/types';
import { FOOD_ITEMS } from '@/mocks/fixtures/food';
import { formatINR } from '@/domain/shared/primitives';
import { useShallow } from 'zustand/react/shallow';
import { useSessionStore } from '@/store/session';

export interface InTransitFoodCardProps {
  readonly journey: DemoJourneyViewModel;
  readonly ticket?: DemoTicketState;
  /** The shared gate has already established ticket, seat, phase, stop,
   * cutoff, outlet and connectivity. This card never recreates missing facts. */
  readonly eligibility: FoodEligibility;
}

export function InTransitFoodCard({ journey, ticket, eligibility }: InTransitFoodCardProps): ReactElement | null {
  const { foodCart, setFoodCart } = useSessionStore(
    useShallow((state) => ({
      foodCart: state.foodCart,
      setFoodCart: state.setFoodCart,
    })),
  );

  if (!eligibility.eligible || !eligibility.nextStop || !eligibility.outlet || eligibility.cutoffMin === null) return null;

  const { nextStop, outlet, cutoffMin } = eligibility;

  const featuredItems = FOOD_ITEMS.filter((item) => outlet.items.includes(item.id)).slice(0, 4);

  // Derive passenger seat if available
  const seat = ticket && ticket.kind === 'available' ? ticket.value.passengers[0]?.status : null;
  const berthLabel = seat && (seat.kind === 'CNF' || seat.kind === 'RAC') ? `Coach ${seat.coach} · Berth ${seat.berth}` : null;

  const targetStationName = nextStop.stationName;

  const cartLines = foodCart?.journeyId === journey.id ? foodCart.lines : [];

  const addItemToCart = (itemId: FoodOrderLine['itemId']) => {
    const item = FOOD_ITEMS.find((f) => f.id === itemId);
    if (!item) return;
    const unitPriceP = item.priceP;
    const existing = cartLines.find((line) => line.itemId === itemId);
    const nextLines: FoodOrderLine[] = existing
      ? cartLines.map((line) => (line.itemId === itemId ? { ...line, quantity: line.quantity + 1 } : line))
      : [...cartLines, { itemId, quantity: 1, unitPriceP }];

    setFoodCart({
      journeyId: journey.id,
      deliveryStation: nextStop.stationCode,
      outletId: outlet.id,
      lines: nextLines,
    });
  };

  return (
    <section className="flex flex-col gap-3 rounded-xl border border-divider bg-white p-4 sm:p-5" aria-labelledby="in-transit-food-heading">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-warm-context">
            <FoodIcon className="h-5 w-5 text-orange" aria-hidden="true" />
          </div>
          <div>
            <h2 id="in-transit-food-heading" className="text-base font-semibold text-navy sm:text-lg">
              Order food to {targetStationName}
            </h2>
            <p className="tabular text-xs text-slate">
              {cutoffMin} minutes left to order · {outlet.name}
            </p>
          </div>
        </div>

        <Link
          href={`/journey/${journey.id}/food`}
          className="inline-flex min-h-11 shrink-0 items-center justify-center px-1 text-xs font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] sm:text-sm"
        >
          View full menu →
        </Link>
      </div>

      {berthLabel ? (
        <div className="flex items-center gap-2 rounded-lg bg-canvas px-3 py-1.5 text-xs text-slate">
          <span className="h-2 w-2 rounded-full bg-cnf" aria-hidden="true" />
          <span>
            Delivering directly to your seat: <strong className="font-medium text-navy">{berthLabel}</strong>
          </span>
        </div>
      ) : null}

      {/* Featured Items 2-Column Grid */}
      <div className="mt-1 grid grid-cols-2 gap-2.5" role="region" aria-label="Popular Meals for Next Stop">
        {featuredItems.map((item) => {
          const inCart = cartLines.find((line) => line.itemId === item.id);
          return (
            <div
              key={item.id}
              className="flex flex-col justify-between rounded-lg border border-divider bg-white p-2.5 transition-shadow hover:shadow-sm"
            >

              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-md bg-canvas">
                <Image
                  src={`/images/food/${item.image}`}
                  alt={item.name}
                  fill
                  sizes="180px"
                  className="object-cover"
                  loading="lazy"
                />
                <span
                  className={`absolute left-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded bg-white shadow-xs ${
                    item.veg ? 'text-cnf' : 'text-cancelled'
                  }`}
                  title={item.veg ? 'Pure Veg' : 'Non-Veg'}
                  aria-label={item.veg ? 'Pure Vegetarian' : 'Non-Vegetarian'}
                >
                  <span className={`h-2 w-2 rounded-full ${item.veg ? 'bg-cnf' : 'bg-cancelled'}`} />
                </span>
              </div>

              <div className="mt-2 flex flex-col gap-1">
                <h3 className="line-clamp-1 text-xs font-medium text-navy" title={item.name}>
                  {item.name}
                </h3>
                <div className="flex items-center justify-between pt-1">
                  <span className="tabular text-xs font-bold text-navy">{formatINR(item.priceP)}</span>
                  <button
                    type="button"
                    onClick={() => addItemToCart(item.id)}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md border border-divider bg-white px-3 text-[11px] font-semibold text-action hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                  >
                    {inCart ? `Add (${inCart.quantity})` : '+ Add'}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {cartLines.length > 0 ? (
        <div className="mt-1 flex items-center justify-between rounded-lg bg-[var(--bg-info)] px-3.5 py-2.5 text-xs text-info-text">
          <span>
            <strong className="font-semibold">{cartLines.reduce((sum, l) => sum + l.quantity, 0)} items</strong> in cart
          </span>
          <Link
            href={`/journey/${journey.id}/food`}
            className="font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
          >
            Review Cart & Checkout →
          </Link>
        </div>
      ) : null}
    </section>
  );
}
