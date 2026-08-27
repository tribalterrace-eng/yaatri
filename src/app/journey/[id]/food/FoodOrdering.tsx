'use client';

import { useMemo, useState, type ReactNode } from 'react';
import { useShallow } from 'zustand/react/shallow';

import Image from 'next/image';
import { useRouter } from 'next/navigation';

import { ServiceRequestCard } from '@/components/journey';
import { Freshness } from '@/components/rail';
import { Button, EmptyState, ErrorState } from '@/components/ui';
import { resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import { FOOD_CATEGORIES, type FoodCategory, type FoodOrder, type FoodOrderLine } from '@/domain/food/types';
import type { Paise } from '@/domain/shared/primitives';
import { demoId, formatINR, paise } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { resolveFoodEligibility, type FoodEligibilityCode } from '@/lib/food-eligibility';
import { useT } from '@/lib/use-t';
import { FOOD_ITEMS } from '@/mocks/fixtures/food';
import { useSessionStore } from '@/store/session';

export interface FoodOrderingProps {
  readonly journeyId: string;
}

const CATEGORY_LABEL: Record<FoodCategory, string> = {
  main: 'Meals',
  breakfast: 'Breakfast',
  snacks: 'Snacks',
  beverages: 'Beverages',
  desserts: 'Desserts',
};

function Shell({ children }: { children: ReactNode }) {
  return <div className="mx-auto flex w-full max-w-3xl flex-col gap-5 px-4 py-6 sm:px-6">{children}</div>;
}

function unavailableFoodCopy(code: FoodEligibilityCode, t: ReturnType<typeof useT>): { title: string; body: string } {
  const title = t('food.unavailable.title');
  switch (code) {
    case 'CASE_CAPABILITY_UNKNOWN':
      return { title, body: t('food.unavailable.caseCapabilityUnknown') };
    case 'TICKET_REQUIRED':
      return { title, body: t('food.unavailable.ticketRequired') };
    case 'SEAT_REQUIRED':
      return { title, body: t('food.unavailable.seatRequired') };
    case 'OFFLINE':
      return { title, body: t('food.unavailable.offline') };
    case 'PHASE_UNAVAILABLE':
      return { title, body: t('food.unavailable.phase') };
    case 'STOP_UNKNOWN':
      return { title, body: t('food.unavailable.stopUnknown') };
    case 'CUTOFF_UNKNOWN':
      return { title, body: t('food.unavailable.cutoffUnknown') };
    case 'CUTOFF_PASSED':
      return { title, body: t('food.unavailable.cutoffPassed') };
    case 'OUTLET_UNAVAILABLE':
      return { title, body: t('food.unavailable.outletUnavailable') };
    case 'ELIGIBLE':
      return { title, body: t('food.unavailable.generic') };
  }
}

export function FoodOrdering({ journeyId }: FoodOrderingProps) {
  const router = useRouter();
  const t = useT();
  const {
    session,
    draft,
    savedPassengers,
    foodCart,
    serviceRequests,
    assistant,
    demoJourneyActive,
    setFoodCart,
  } = useSessionStore(
    useShallow((s) => ({
      session: s.session,
      draft: s.draft,
      savedPassengers: s.savedPassengers,
      foodCart: s.foodCart,
      serviceRequests: s.serviceRequests,
      assistant: s.assistant,
      demoJourneyActive: s.demoJourneyActive,
      setFoodCart: s.setFoodCart,
    })),
  );
  const [placedOrder, setPlacedOrder] = useState<FoodOrder | null>(null);

  const frontend = useMemo(
    () =>
      getDemoFrontendState({
        session,
        draft,
        savedPassengers,
        foodCart,
        serviceRequests,
        assistant,
      }),
    [session, draft, savedPassengers, foodCart, serviceRequests, assistant],
  );

  // Invariant 5 (BUILD/NEXT_SESSION_PICKUP.md §4): `getDemoFrontendState`
  // derives a journey from the scenario alone and never consults
  // `demoJourneyActive`, so without this check a journey viewed earlier keeps
  // rendering food ordering here even after the user has returned to
  // "Continue as demo" (which sets `demoJourneyActive: false`) and has no
  // journey. Same gate as `journey/page.tsx`, `/account` and `/services`.
  if (!demoJourneyActive) {
    return (
      <Shell>
        <EmptyState
          title="No active journey"
          body="Food ordering is available once you have a journey. Search and book a train to see it here."
          action={{ label: 'Plan a journey', href: '/plan' }}
        />
      </Shell>
    );
  }

  if (frontend.kind === 'unavailable') {
    return (
      <Shell>
        <ErrorState title="Food ordering is unavailable" body={frontend.error.message} preserved={frontend.error.preserved ?? []} altAction={{ label: 'Go to trips', href: '/journey' }} />
      </Shell>
    );
  }

  if (frontend.activeJourney.id !== journeyId) {
    return (
      <Shell>
        <ErrorState title="This journey isn't available" body="It may have been reset in this demo." preserved={['saved trips']} altAction={{ label: 'Go to trips', href: '/journey' }} />
      </Shell>
    );
  }

  const { activeJourney, ticket, now } = frontend;
  const backHref = `/journey/${activeJourney.id}`;
  const caseResolution = resolveJourneyCase({ scenarioId: session.scenarioId, journeyActive: true });
  const seat = ticket.kind === 'available' ? ticket.value.passengers[0]?.status : null;
  const berthInfo = seat && (seat.kind === 'CNF' || seat.kind === 'RAC') ? { coach: seat.coach, berth: seat.berth } : null;
  const nextStop = activeJourney.snapshot.nextStop.value;
  const cutoffMin = activeJourney.snapshot.foodCutoffMin;
  const foodEligibility = resolveFoodEligibility({
    hasJourneyCase: caseResolution.kind === 'CASE',
    hasConfirmedTicket: ticket.kind === 'available',
    hasConfirmedSeat: berthInfo !== null,
    offline: activeJourney.offline,
    phase: activeJourney.snapshot.phase,
    nextStop,
    cutoffMin,
  });

  const foodStop = foodEligibility.nextStop;
  const foodOutlet = foodEligibility.outlet;
  const foodCutoffMin = foodEligibility.cutoffMin;
  if (!foodEligibility.eligible || !berthInfo || !foodStop || !foodOutlet || foodCutoffMin === null) {
    const unavailable = unavailableFoodCopy(foodEligibility.code, t);
    return (
      <Shell>
        <EmptyState title={unavailable.title} body={unavailable.body} action={{ label: 'Back to journey', href: backHref }} />
      </Shell>
    );
  }

  const deliveryStation = foodStop.stationCode;

  const outlet = foodOutlet;

  const cart = foodCart && foodCart.journeyId === activeJourney.id ? foodCart : null;
  const lines = cart?.lines ?? [];
  const total: Paise = paise(lines.reduce((sum, line) => sum + line.unitPriceP * line.quantity, 0));

  function quantityOf(itemId: FoodOrderLine['itemId']): number {
    return lines.find((line) => line.itemId === itemId)?.quantity ?? 0;
  }

  function updateQuantity(itemId: FoodOrderLine['itemId'], unitPriceP: Paise, delta: number) {
    const withoutItem = lines.filter((line) => line.itemId !== itemId);
    const nextQuantity = quantityOf(itemId) + delta;
    const nextLines = nextQuantity > 0 ? [...withoutItem, { itemId, quantity: nextQuantity, unitPriceP }] : withoutItem;
    setFoodCart(nextLines.length > 0 ? { journeyId: activeJourney.id, deliveryStation, outletId: outlet.id, lines: nextLines } : null);
  }

  function placeOrder() {
    if (lines.length === 0) return;
    const order: FoodOrder = {
      id: demoId('order', `${activeJourney.id}-${outlet.id}`),
      idempotencyKey: `demo_food_${activeJourney.id}`,
      journeyId: activeJourney.id,
      deliveryStation,
      outletId: outlet.id,
      lines,
      totalP: total,
      state: 'REQUESTED',
      placedAt: now,
    };
    setFoodCart(null);
    setPlacedOrder(order);
  }

  if (placedOrder) {
    return (
      <Shell>
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Order placed</h1>
        <p className="text-sm leading-5 text-slate">Your order is simulated. Track it the same way you would any onboard request.</p>
        <ServiceRequestCard request={placedOrder} now={now} title="Food order" />
        <Button variant="primary" fullWidth onClick={() => router.push(backHref)}>
          Back to journey
        </Button>
      </Shell>
    );
  }

  return (
    <Shell>
      <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Order food</h1>

      <section className="rounded-xl border border-divider bg-white p-4" aria-labelledby="food-context-heading">
            <h2 id="food-context-heading" className="text-lg font-semibold text-navy">Delivery details</h2>
            <p className="mt-2 text-sm leading-5 text-slate">
              {activeJourney.trainNumber} · {activeJourney.trainName} · Coach {berthInfo.coach} · Berth {berthInfo.berth}
            </p>
            <p className="mt-1 text-sm leading-5 text-slate">
              Delivered at {foodStop.stationName} by {outlet.name}
            </p>
            <p className="mt-1 text-sm font-medium text-ink">{foodCutoffMin} minutes left to order</p>
            <Freshness observed={activeJourney.snapshot.nextStop} now={now} className="mt-3" />
          </section>

            <>
              {FOOD_CATEGORIES.map((category) => {
                const items = FOOD_ITEMS.filter((item) => item.category === category);
                if (items.length === 0) return null;
                return (
                  <section key={category} aria-labelledby={`category-${category}-heading`} className="flex flex-col gap-3">
                    <h2 id={`category-${category}-heading`} className="text-base font-semibold text-navy">
                      {CATEGORY_LABEL[category]}
                    </h2>
                    <ul className="flex flex-col gap-3">
                      {items.map((item) => {
                        const qty = quantityOf(item.id);
                        return (
                          <li key={item.id} className="flex items-center gap-3 rounded-xl border border-divider bg-white p-3">
                            <Image
                              src={`/images/food/${item.image}`}
                              alt={`${item.name}, ${item.veg ? 'vegetarian' : 'non-vegetarian'}`}
                              width={64}
                              height={64}
                              className="h-16 w-16 shrink-0 rounded-lg object-cover"
                            />
                            <div className="flex-1">
                              <p className="text-sm font-medium text-ink">{item.name}</p>
                              <p className="mt-0.5 text-xs text-slate">{item.veg ? 'Veg' : 'Non-veg'} · {formatINR(item.priceP)}</p>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                aria-label={`Remove one ${item.name}`}
                                disabled={qty === 0}
                                onClick={() => updateQuantity(item.id, item.priceP, -1)}
                                className="flex h-11 w-11 items-center justify-center rounded-lg border border-divider text-lg text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] disabled:opacity-40"
                              >
                                −
                              </button>
                              <span className="w-5 text-center text-sm tabular-nums" aria-live="polite">
                                {qty}
                              </span>
                              <button
                                type="button"
                                aria-label={`Add one ${item.name}`}
                                onClick={() => updateQuantity(item.id, item.priceP, 1)}
                                className="flex h-11 w-11 items-center justify-center rounded-lg border border-divider text-lg text-navy focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
                              >
                                +
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
                  </section>
                );
              })}

              <section className="rounded-xl border border-divider bg-white p-4" aria-labelledby="cart-heading">
                <h2 id="cart-heading" className="text-lg font-semibold text-navy">Your cart</h2>
                {lines.length === 0 ? (
                  <p className="mt-2 text-sm text-slate">Add items to order.</p>
                ) : (
                  <ul className="mt-3 flex flex-col gap-2">
                    {lines.map((line) => {
                      const item = FOOD_ITEMS.find((candidate) => candidate.id === line.itemId);
                      if (!item) return null;
                      return (
                        <li key={line.itemId} className="flex items-center justify-between text-sm text-slate">
                          <span>{item.name} × {line.quantity}</span>
                          <span className="tabular-nums text-ink">{formatINR(paise(line.unitPriceP * line.quantity))}</span>
                        </li>
                      );
                    })}
                  </ul>
                )}
                <p className="mt-3 flex items-center justify-between text-sm font-semibold text-navy">
                  <span>Total</span>
                  <span className="tabular-nums">{formatINR(total)}</span>
                </p>
              </section>

              <Button variant="primary" fullWidth disabled={lines.length === 0} onClick={placeOrder}>
                {lines.length > 0 ? `Place order · ${formatINR(total)}` : 'Place order'}
              </Button>
            </>
    </Shell>
  );
}
