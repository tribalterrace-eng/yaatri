import type { RailStep } from '@/components/rail';
import { bookingMachine, type BookingState } from '@/domain/booking/machine';
import type {
  BookingDraft,
  PaymentAttempt,
  PassengerStatus,
  Ticket,
  WakeUpAlert,
  TdrRequest,
} from '@/domain/booking/types';
import type { FoodOrderLine } from '@/domain/food/types';
import type { GrievanceRecord } from '@/domain/grievance/types';
import type { PassengerProfile } from '@/domain/identity/types';
import type { JourneySnapshot, PlatformInfo, StopCall } from '@/domain/journey/types';
import type { LoyaltyState, LoyaltyTier } from '@/domain/loyalty/types';
import { initialLoyaltyState } from '@/domain/loyalty/types';
import { getTrain, getTrainByNumber, clockInstant, stationByCode } from '@/domain/rail/service';
import type { Availability, FareQuote, SearchSelection, Train, TrainStop } from '@/domain/rail/types';
import { chartMachine, type ChartState } from '@/domain/resolve/machine';
import type { Cancellation, Refund } from '@/domain/resolve/types';
import type { AssistantContext, AssistantResponse } from '@/domain/assistant/types';
import type { ServiceKind } from '@/domain/services/machine';
import type { ServiceRequest } from '@/domain/services/types';
import type { ApiError } from '@/domain/shared/envelope';
import type { WalletState } from '@/domain/wallet/types';
import { initialWalletState } from '@/domain/wallet/types';
import { deriveBerth, derivePnr, deriveTransactionRef, phaseAt } from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import type { DemoSession } from '@/mocks/scenarios/types';
import { demoId, iso, known, notKnown, observed, paise, type DemoId, type IsoInstant, type Observed, type Paise } from '@/domain/shared/primitives';

const JOURNEY_TRAIN_NUMBER = '12951';
const PLATFORM_UNKNOWN_TITLE = 'Platform not confirmed yet';
const PLATFORM_UNKNOWN_MEANING = 'Usually announced 30–45 minutes before arrival.';
const WAITLIST_BASIS = "Based on this train's last 30 days at this quota. Simulated.";

export interface DemoFoodCart {
  readonly journeyId: DemoId<'journey'>;
  readonly deliveryStation: string;
  readonly outletId: DemoId<'outlet'>;
  readonly lines: readonly FoodOrderLine[];
}

export interface DemoAssistantState {
  readonly context: AssistantContext;
  readonly response: AssistantResponse | null;
}

export interface DemoFrontendStateInput {
  readonly session: DemoSession;
  readonly draft: BookingDraft | null;
  readonly savedPassengers: readonly PassengerProfile[];
  readonly foodCart: DemoFoodCart | null;
  readonly serviceRequests: readonly ServiceRequest[];
  readonly assistant: DemoAssistantState | null;
  readonly wakeUpAlerts?: readonly WakeUpAlert[];
  readonly grievances?: readonly GrievanceRecord[];
  readonly wallet?: WalletState;
  readonly loyalty?: LoyaltyState;
  readonly tdrRequests?: readonly TdrRequest[];
}

export interface DemoPlatformViewModel extends Observed<string | null> {
  readonly title: string;
  readonly meaning: string;
}

export interface DemoJourneyViewModel {
  readonly id: JourneySnapshot['journeyId'];
  readonly snapshot: JourneySnapshot;
  readonly trainNumber: string;
  readonly trainName: string;
  readonly from: string;
  readonly to: string;
  readonly platform: DemoPlatformViewModel;
  readonly railSteps: readonly RailStep[];
  readonly offline: boolean;
  readonly availability: Availability;
}

export interface DemoPaymentViewModel {
  readonly state: BookingState;
  readonly title: string;
  readonly meaning: string;
  readonly transactionRef: string;
  readonly idempotencyKey: string;
  readonly doNotPayAgain: boolean;
  readonly preserved: readonly string[];
  readonly reconciliation: readonly RailStep[];
  readonly safeActionLabel: string;
}

export type DemoTicketState =
  | { readonly kind: 'unknown'; readonly cachedAt: IsoInstant; readonly meaning: string }
  | { readonly kind: 'available'; readonly cachedAt: IsoInstant; readonly value: Ticket }
  | { readonly kind: 'none'; readonly cachedAt: IsoInstant; readonly meaning: string };

export interface DemoChartViewModel {
  readonly state: ChartState;
  readonly planBReady: boolean;
  readonly nextEventAtMin: number | null;
  readonly countdownMin: number | null;
}

/** Presentation metadata complements a domain request; it does not replace its state machine. */
export interface DemoServiceCatalogItem {
  readonly kind: ServiceKind;
  readonly title: string;
}

export interface DemoServiceCardViewModel {
  readonly request: ServiceRequest;
}

export interface DemoWalletViewModel {
  readonly balanceP: Paise;
  readonly isFrozen: boolean;
  readonly activeTransactionsCount: number;
  readonly meaning: string;
}

export interface DemoLoyaltyViewModel {
  readonly points: number;
  readonly tier: LoyaltyTier;
  readonly meaning: string;
}

export interface DemoTravelHistoryViewModel {
  readonly pastJourneysCount: number;
  readonly totalDistanceKm: number;
  readonly meaning: string;
}

export interface DemoFrontendReadyState {
  readonly kind: 'ready';
  readonly now: IsoInstant;
  readonly activeJourney: DemoJourneyViewModel;
  readonly payment: DemoPaymentViewModel;
  readonly ticket: DemoTicketState;
  readonly chart: DemoChartViewModel;
  readonly cancellation: Cancellation | null;
  readonly refund: Refund | null;
  readonly quote: FareQuote | null;
  readonly paymentAttempt: PaymentAttempt;
  readonly serviceCatalog: readonly DemoServiceCatalogItem[];
  readonly serviceRequests: readonly ServiceRequest[];
  readonly serviceCards: readonly DemoServiceCardViewModel[];
  readonly foodCart: DemoFoodCart | null;
  readonly assistant: DemoAssistantState | null;
  readonly wakeUpAlerts: readonly WakeUpAlert[];
  readonly grievances: readonly GrievanceRecord[];
  readonly wallet: DemoWalletViewModel;
  readonly loyalty: DemoLoyaltyViewModel;
  readonly travelHistory: DemoTravelHistoryViewModel;
  readonly tdrRequests: readonly TdrRequest[];
}

export interface DemoFrontendUnavailableState {
  readonly kind: 'unavailable';
  readonly now: IsoInstant;
  readonly error: ApiError;
}

export type DemoFrontendState = DemoFrontendReadyState | DemoFrontendUnavailableState;

function sourceFrom(input: DemoSession | DemoFrontendStateInput): DemoFrontendStateInput {
  return 'session' in input
    ? {
        session: input.session,
        draft: input.draft,
        savedPassengers: input.savedPassengers,
        foodCart: input.foodCart,
        serviceRequests: input.serviceRequests,
        assistant: input.assistant,
        wakeUpAlerts: input.wakeUpAlerts ?? [],
        grievances: input.grievances ?? [],
        wallet: input.wallet ?? initialWalletState,
        loyalty: input.loyalty ?? initialLoyaltyState,
        tdrRequests: input.tdrRequests ?? [],
      }
    : {
        session: input,
        draft: null,
        savedPassengers: [],
        foodCart: null,
        serviceRequests: [],
        assistant: null,
        wakeUpAlerts: [],
        grievances: [],
        wallet: initialWalletState,
        loyalty: initialLoyaltyState,
        tdrRequests: [],
      };
}

function demoIdentifier<Kind extends string>(kind: Kind, candidate: string | null, fallback: string): DemoId<Kind> {
  return candidate?.startsWith(`demo_${kind}_`) ? (candidate as DemoId<Kind>) : demoId(kind, fallback);
}

function journeyTrain() {
  const train = getTrainByNumber(JOURNEY_TRAIN_NUMBER);
  if (!train) throw new Error(`Missing deterministic train ${JOURNEY_TRAIN_NUMBER}`);
  return train;
}

interface JourneySchedule {
  readonly stops: readonly TrainStop[];
  readonly departure: IsoInstant;
  readonly arrival: IsoInstant;
}

interface BookingContext {
  readonly origin: 'draft' | 'fallback';
  readonly selection: SearchSelection;
  readonly train: Train;
  readonly passengers: readonly PassengerProfile[];
  readonly boardingPoint: string;
  readonly quote: FareQuote | null;
  readonly schedule: JourneySchedule;
}

interface InvalidBookingContext {
  readonly error: ApiError;
}

const selectionUnavailable = (): InvalidBookingContext => ({
  error: {
    code: 'VALIDATION_FAILED',
    message: 'This train does not serve the selected journey. Please choose another train.',
    recoverable: true,
    preserved: ['passengers', 'train', 'class', 'quota'],
  },
});

function scheduleInstant(date: string, departsAt: string, offsetMin: number): IsoInstant {
  const istOffsetMs = 5.5 * 60 * 60 * 1000;
  const at = new Date(`${date}T${departsAt}:00+05:30`).getTime() + offsetMin * 60_000 + istOffsetMs;
  return iso(new Date(at).toISOString().replace('.000Z', '+05:30'));
}

function scheduleFor(train: Train, selection: SearchSelection): JourneySchedule | null {
  const fromIndex = train.stops.findIndex((stop) => stop.stationCode === selection.from);
  const toIndex = train.stops.findIndex((stop) => stop.stationCode === selection.to);
  if (fromIndex < 0 || toIndex <= fromIndex || !train.classes.includes(selection.trainClass)) return null;
  const fromStop = train.stops[fromIndex];
  const toStop = train.stops[toIndex];
  if (fromStop.departureOffsetMin === null || toStop.arrivalOffsetMin === null) return null;
  return {
    stops: train.stops.slice(fromIndex, toIndex + 1),
    departure: scheduleInstant(selection.date, train.departsAt, fromStop.departureOffsetMin),
    arrival: scheduleInstant(selection.date, train.departsAt, toStop.arrivalOffsetMin),
  };
}

function bookingContext(input: DemoFrontendStateInput): BookingContext | InvalidBookingContext {
  const origin = input.draft ? 'draft' : 'fallback';
  const selection = input.draft?.selection ?? {
    from: 'BCT',
    to: 'NDLS',
    date: '2026-08-24',
    trainClass: '3A' as const,
    quota: 'GN' as const,
    passengers: 1,
    tripType: 'one-way' as const,
    returnDate: null,
    legs: [],
  };
  const train = input.draft ? getTrain(input.draft.trainId) : journeyTrain();
  if (!train) return selectionUnavailable();
  const schedule = scheduleFor(train, selection);
  if (!schedule) return selectionUnavailable();
  return {
    origin,
    selection,
    train,
    passengers: input.draft?.passengers ?? input.savedPassengers,
    boardingPoint: input.draft?.boardingPoint ?? 'BCT',
    quote: input.draft?.quote ?? null,
    schedule,
  };
}

function eventAt(): IsoInstant {
  return clockInstant({ clockMin: 0 });
}

function fallbackNextStop(delayMin: number): StopCall {
  const minutes = 4 * 60 + 50 + delayMin;
  return {
    stationCode: 'MTJ',
    stationName: 'Mathura Jn',
    scheduled: iso('2026-08-25T04:50:00+05:30'),
    expected: iso(
      `2026-08-25T${String(Math.floor(minutes / 60)).padStart(2, '0')}:${String(minutes % 60).padStart(2, '0')}:00+05:30`,
    ),
    passed: false,
    isNext: true,
  };
}

function journeyRail(phase: JourneySnapshot['phase']): readonly RailStep[] {
  const phases = [
    ['upcoming', 'Upcoming', 'UPCOMING'],
    ['preparing', 'Preparing', 'PREPARING'],
    ['station', 'At station', 'AT_STATION'],
    ['onboard', 'Onboard', 'ONBOARD'],
    ['arriving', 'Arriving', 'ARRIVING'],
    ['completed', 'Completed', 'COMPLETED'],
  ] as const;
  const currentIndex = phases.findIndex(([, , value]) => value === phase);
  return phases.map(([key, label], index) => ({
    key,
    label,
    state: index < currentIndex ? 'done' : index === currentIndex ? 'current' : 'todo',
  }));
}

function availabilityFor(session: DemoSession): Availability {
  const seeded = SCENARIOS[session.scenarioId].availability;
  if (seeded.kind === 'AVAILABLE') return observed({ kind: 'AVAILABLE', count: seeded.count }, eventAt());
  return observed(
    seeded.kind === 'RAC' ? { kind: 'RAC', position: seeded.position } : { kind: 'WL', position: seeded.position },
    eventAt(),
    { confidence: seeded.confidence, basis: WAITLIST_BASIS },
  );
}

function scriptedPaymentState(session: DemoSession): BookingState {
  const script = SCENARIOS[session.scenarioId].payment;
  if (script.outcome === 'success') return 'CONFIRMED';
  if (script.outcome === 'failed_then_success') return session.clockMin === 0 ? 'PAYMENT_FAILED' : 'CONFIRMED';
  if (script.outcome === 'inventory_lost') return 'INVENTORY_LOST';
  let state: BookingState = 'PAYMENT_UNKNOWN';
  if (session.clockMin >= script.reconcileAfterMin) state = bookingMachine.next(state, 'reconcile');
  if (session.clockMin > script.reconcileAfterMin)
    state = bookingMachine.next(
      state,
      script.resolvesTo === 'CONFIRMED' ? 'reconciledConfirmed' : 'reconciledRefundPending',
    );
  return state;
}

function paymentState(session: DemoSession): BookingState {
  const target = scriptedPaymentState(session);
  if (!session.bookingState || session.bookingState === target) return target;
  if (session.bookingState === 'PAYMENT_UNKNOWN' && target === 'RECONCILING')
    return bookingMachine.next('PAYMENT_UNKNOWN', 'reconcile');
  if (session.bookingState === 'PAYMENT_UNKNOWN' && (target === 'CONFIRMED' || target === 'REFUND_PENDING')) {
    const reconciling = bookingMachine.next('PAYMENT_UNKNOWN', 'reconcile');
    return bookingMachine.next(reconciling, target === 'CONFIRMED' ? 'reconciledConfirmed' : 'reconciledRefundPending');
  }
  if (session.bookingState === 'RECONCILING' && (target === 'CONFIRMED' || target === 'REFUND_PENDING'))
    return bookingMachine.next('RECONCILING', target === 'CONFIRMED' ? 'reconciledConfirmed' : 'reconciledRefundPending');
  return session.bookingState;
}

function paymentCopy(state: BookingState) {
  if (state === 'PAYMENT_UNKNOWN')
    return {
      title: 'Checking with the bank',
      meaning: 'Money may have left your account. We are checking whether a ticket exists.',
      safeActionLabel: 'Check status',
    };
  if (state === 'RECONCILING')
    return {
      title: 'Reconciling your payment',
      meaning: 'We are checking the final outcome with the bank.',
      safeActionLabel: 'Check status',
    };
  if (state === 'REFUND_PENDING')
    return {
      title: 'Your money is being returned',
      meaning: 'No ticket was created. Your refund is being processed.',
      safeActionLabel: 'View refund timeline',
    };
  if (state === 'CONFIRMED')
    return {
      title: 'Your ticket is confirmed',
      meaning: 'Your booking is ready. Keep your ticket available for travel.',
      safeActionLabel: 'View ticket',
    };
  if (state === 'PAYMENT_FAILED')
    return {
      title: 'Payment did not complete',
      meaning: 'No ticket was created. Your saved journey details are still here.',
      safeActionLabel: 'Try payment again',
    };
  if (state === 'INVENTORY_LOST')
    return {
      title: 'This berth is no longer available',
      meaning: 'Your passenger details and selected quota are still saved.',
      safeActionLabel: 'See alternatives',
    };
  return {
    title: 'Payment update',
    meaning: 'Your booking details are saved while this payment update is processed.',
    safeActionLabel: 'Check status',
  };
}

function reconciliationSteps(state: BookingState): readonly RailStep[] {
  const currentIndex = state === 'CONFIRMED' || state === 'REFUND_PENDING' ? 3 : state === 'RECONCILING' ? 2 : 1;
  return [
    { key: 'requested', label: 'Requested', state: 'done' },
    { key: 'bank', label: 'Bank contacted', state: currentIndex > 1 ? 'done' : 'current' },
    {
      key: 'reconciling',
      label: 'Reconciling',
      state: currentIndex > 2 ? 'done' : currentIndex === 2 ? 'current' : 'todo',
    },
    { key: 'outcome', label: 'Outcome', state: currentIndex === 3 ? 'current' : 'todo' },
  ];
}

function chartFor(session: DemoSession): DemoChartViewModel {
  let state: ChartState = chartMachine.initial;
  const events = SCENARIOS[session.scenarioId].chart?.events ?? [];
  for (const [minute, event] of events) {
    if (session.clockMin >= minute) state = chartMachine.next(state, event);
  }
  const nextEventAtMin = events.find(([minute]) => minute > session.clockMin)?.[0] ?? null;
  return {
    state,
    planBReady: state === 'CHART_PENDING' || state === 'CHART_PREPARING' || state === 'CHART_WAITLISTED',
    nextEventAtMin,
    countdownMin: nextEventAtMin === null ? null : nextEventAtMin - session.clockMin,
  };
}

function defaultPassengers(partial: boolean): readonly PassengerProfile[] {
  const kirti: PassengerProfile = {
    id: demoId('passenger', 'kirti-bhardwaj'),
    name: 'Kirti Bhardwaj',
    age: 29,
    gender: 'female',
    berthPreference: 'lower',
    nationality: 'IN',
    isInfant: false,
  };
  return partial
    ? [
        kirti,
        {
          id: demoId('passenger', 'arjun-rao'),
          name: 'Arjun Rao',
          age: 34,
          gender: 'male',
          berthPreference: 'upper',
          nationality: 'IN',
          isInfant: false,
        },
      ]
    : [kirti];
}

function passengerStatus(
  session: DemoSession,
  chart: DemoChartViewModel,
  key: string,
  index: number,
  partial: boolean,
): PassengerStatus {
  if (partial && index === 0) return { kind: 'CANCELLED' };
  const seeded = SCENARIOS[session.scenarioId].availability;
  const berth = deriveBerth(key, index);
  if (chart.state === 'CHART_CONFIRMED' || seeded.kind === 'AVAILABLE')
    return { kind: 'CNF', coach: berth.coach, berth: berth.berth, berthType: berth.berthType };
  if (chart.state === 'CHART_RAC' || seeded.kind === 'RAC')
    return { kind: 'RAC', position: seeded.kind === 'RAC' ? seeded.position : 1, coach: berth.coach, berth: berth.berth };
  return { kind: 'WL', position: seeded.kind === 'WL' ? seeded.position : 12 };
}

function ticketFor(
  session: DemoSession,
  bookingId: DemoId<'booking'>,
  key: string,
  context: BookingContext,
  passengers: readonly PassengerProfile[],
  chart: DemoChartViewModel,
): Ticket {
  const partial = session.scenarioId === 'partial_cancel_refund';
  const chartTerminal =
    chart.state === 'CHART_CONFIRMED' || chart.state === 'CHART_RAC' || chart.state === 'CHART_WAITLISTED';
  return {
    pnr: derivePnr(key),
    bookingId,
    trainNumber: context.train.number,
    trainName: context.train.name,
    from: context.selection.from,
    to: context.selection.to,
    departure: context.schedule.departure,
    arrival: context.schedule.arrival,
    trainClass: context.selection.trainClass,
    passengers: passengers.map((profile, index) => ({
      profile,
      status: passengerStatus(session, chart, key, index, partial),
    })),
    boardingPoint: context.boardingPoint,
    chartStatus: chartTerminal ? known('prepared') : notKnown('Chart not prepared'),
  };
}

function ticketState(state: BookingState, ticket: Ticket, cachedAt: IsoInstant): DemoTicketState {
  if (state === 'PAYMENT_UNKNOWN' || state === 'RECONCILING')
    return { kind: 'unknown', cachedAt, meaning: 'Whether a ticket exists is still being checked.' };
  if (state !== 'CONFIRMED') return { kind: 'none', cachedAt, meaning: 'No ticket was created for this outcome.' };
  return { kind: 'available', cachedAt, value: ticket };
}

function resolutionFor(
  session: DemoSession,
  bookingId: DemoId<'booking'>,
  passengers: readonly PassengerProfile[],
  at: IsoInstant,
): Pick<DemoFrontendReadyState, 'cancellation' | 'refund'> {
  if (session.scenarioId !== 'partial_cancel_refund') return { cancellation: null, refund: null };
  return {
    cancellation: {
      id: demoId('cancel', 'partial-12951'),
      idempotencyKey: 'demo_cancel_partial_12951',
      bookingId,
      state: 'PARTIALLY_CANCELLED',
      passengerIds: [passengers[0].id],
      charge: { deductionP: paise(30000), refundP: paise(124000), ruleApplied: 'Simulated partial-cancellation rule.' },
      requestedAt: at,
    },
    refund: {
      id: demoId('refund', 'partial-12951'),
      bookingId,
      state: 'BANK_PROCESSING',
      amountP: paise(124000),
      destinationMasked: 'HDFC ••4821',
      timeline: [
        { state: 'REFUND_REQUESTED', at, expectedBy: null },
        { state: 'REFUND_APPROVED', at, expectedBy: null },
        { state: 'BANK_PROCESSING', at, expectedBy: '29 Aug' },
        { state: 'REFUNDED', at: null, expectedBy: '29 Aug' },
      ],
    },
  };
}

const SERVICE_CATALOG: readonly DemoServiceCatalogItem[] = [
  { kind: 'cleaning', title: 'Clean berth' },
  { kind: 'toilet', title: 'Toilet cleaning' },
  { kind: 'water', title: 'Water' },
  { kind: 'linen', title: 'Linen' },
  { kind: 'blanket', title: 'Blanket' },
  { kind: 'pillow', title: 'Pillow' },
  { kind: 'temperature', title: 'Temperature help' },
  { kind: 'porter', title: 'Porter' },
  { kind: 'wheelchair', title: 'Wheelchair' },
  { kind: 'elderly-assistance', title: 'Elderly assistance' },
  { kind: 'medical', title: 'Medical help' },
  { kind: 'security', title: 'Security help' },
  { kind: 'women-safety', title: "Women's safety" },
  { kind: 'food', title: 'Food order' },
];

function serviceCardsFor(
  input: DemoFrontendStateInput,
  journeyId: DemoId<'journey'>,
  pnr: string,
): readonly DemoServiceCardViewModel[] {
  return input.serviceRequests.map((request) => ({ request: { ...request, journeyId, pnr } }));
}

function snapshotForFallback(
  journeyId: DemoId<'journey'>,
  bookingId: DemoId<'booking'>,
  phase: JourneySnapshot['phase'],
  delayMin: number,
  platformInfo: PlatformInfo,
  at: IsoInstant,
): JourneySnapshot {
  const next = fallbackNextStop(delayMin);
  return {
    journeyId,
    bookingId,
    phase,
    delayMin: observed(delayMin, at),
    nextStop: observed(next, at),
    nextPlatform: observed(platformInfo, at),
    route: [next],
    foodCutoffMin: phase === 'ONBOARD' ? 41 : null,
  };
}

function snapshotForDraft(
  context: BookingContext,
  journeyId: DemoId<'journey'>,
  bookingId: DemoId<'booking'>,
  phase: JourneySnapshot['phase'],
  delayMin: number,
  platformInfo: PlatformInfo,
  at: IsoInstant,
): JourneySnapshot {
  const nextIndex = Math.min(1, context.schedule.stops.length - 1);
  const route = context.schedule.stops.map((stop, index) => {
    const offset = stop.arrivalOffsetMin ?? stop.departureOffsetMin;
    if (offset === null) throw new Error('Validated train stop must have a schedule offset');
    const scheduled = scheduleInstant(context.selection.date, context.train.departsAt, offset);
    return {
      stationCode: stop.stationCode,
      stationName: stationByCode(stop.stationCode)?.name ?? stop.stationCode,
      scheduled,
      expected: scheduleInstant(context.selection.date, context.train.departsAt, offset + delayMin),
      passed: false,
      isNext: index === nextIndex,
    };
  });
  return {
    journeyId,
    bookingId,
    phase,
    delayMin: observed(delayMin, at),
    nextStop: observed(route[nextIndex] ?? null, at),
    nextPlatform: observed(platformInfo, at),
    route,
    foodCutoffMin: phase === 'ONBOARD' ? 41 : null,
  };
}

export function getDemoFrontendState(source: DemoSession | DemoFrontendStateInput): DemoFrontendState {
  const input = sourceFrom(source);
  const { session } = input;
  const scenario = SCENARIOS[session.scenarioId];
  const now = clockInstant(session);
  const at = eventAt();
  const draftId = demoIdentifier('draft', input.draft?.id ?? session.draftId, '12951');
  const bookingId = demoIdentifier('booking', session.bookingId, '12951');
  const journeyId = demoId('journey', bookingId.replace('demo_', ''));
  const idempotencyKey = `demo_pay_${draftId}`;
  const context = bookingContext(input);
  if ('error' in context) return { kind: 'unavailable', now, error: context.error };
  const state = paymentState(session);
  const chart = chartFor(session);
  const passengers =
    context.passengers.length > 0 ? context.passengers : defaultPassengers(session.scenarioId === 'partial_cancel_refund');
  const ticket = ticketState(state, ticketFor(session, bookingId, idempotencyKey, context, passengers, chart), at);
  const platformInfo: PlatformInfo =
    scenario.journey.platformConfirmed && scenario.journey.platform
      ? { platform: known(scenario.journey.platform), note: 'Usually correct for this train.' }
      : { platform: notKnown(PLATFORM_UNKNOWN_MEANING) };
  const platform = observed(platformInfo.platform.known ? platformInfo.platform.value : null, at);
  const phase = phaseAt(scenario, session.clockMin);
  const snapshot =
    context.origin === 'draft'
      ? snapshotForDraft(context, journeyId, bookingId, phase, scenario.journey.delayMin, platformInfo, at)
      : snapshotForFallback(journeyId, bookingId, phase, scenario.journey.delayMin, platformInfo, at);
  const serviceCards = serviceCardsFor(input, journeyId, derivePnr(idempotencyKey));
  const resolution = resolutionFor(session, bookingId, passengers, at);
  const payment: DemoPaymentViewModel = {
    state,
    ...paymentCopy(state),
    transactionRef: deriveTransactionRef(idempotencyKey),
    idempotencyKey,
    doNotPayAgain: state === 'PAYMENT_UNKNOWN' || state === 'RECONCILING',
    preserved: ['passengers', 'train', 'class', 'quota', 'fare'],
    reconciliation: reconciliationSteps(state),
  };

  const walletState = input.wallet ?? initialWalletState;
  const loyaltyState = input.loyalty ?? initialLoyaltyState;

  const wallet: DemoWalletViewModel = {
    balanceP: walletState.balanceP,
    isFrozen: walletState.isFrozen,
    activeTransactionsCount: walletState.transactions.length,
    meaning: walletState.isFrozen
      ? 'Wallet is temporarily locked during verification.'
      : 'Simulated wallet balance for fast booking and instant refunds.',
  };

  const loyalty: DemoLoyaltyViewModel = {
    points: loyaltyState.points,
    tier: loyaltyState.tier,
    meaning: `Tier: ${loyaltyState.tier}. Earn points on every confirmed ticket.`,
  };

  const travelHistory: DemoTravelHistoryViewModel = {
    pastJourneysCount: 3,
    totalDistanceKm: 1384,
    meaning: 'Deterministic travel records across past simulated sessions.',
  };

  return {
    kind: 'ready',
    now,
    activeJourney: {
      id: journeyId,
      snapshot,
      trainNumber: context.train.number,
      trainName: context.train.name,
      from: context.selection.from,
      to: context.selection.to,
      platform: {
        ...platform,
        title: platformInfo.platform.known ? `Platform ${platformInfo.platform.value}` : PLATFORM_UNKNOWN_TITLE,
        meaning: platformInfo.platform.known
          ? (platformInfo.note ?? 'Platform information is simulated.')
          : PLATFORM_UNKNOWN_MEANING,
      },
      railSteps: journeyRail(phase),
      offline: scenario.forceOffline,
      availability: availabilityFor(session),
    },
    payment,
    ticket,
    chart,
    ...resolution,
    quote: context.quote,
    paymentAttempt: {
      id: demoId('pay', draftId.replace('demo_', '')),
      idempotencyKey,
      draftId,
      method: 'upi',
      amountP: context.quote?.totalP ?? paise(254500),
      transactionRef: payment.transactionRef,
      at,
    },
    serviceCatalog: SERVICE_CATALOG,
    serviceRequests: serviceCards.map((card) => card.request),
    serviceCards,
    foodCart: input.foodCart,
    assistant: input.assistant,
    wakeUpAlerts: input.wakeUpAlerts ?? [],
    grievances: input.grievances ?? [],
    wallet,
    loyalty,
    travelHistory,
    tdrRequests: input.tdrRequests ?? [],
  };
}
