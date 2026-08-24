import { describe, expect, it } from 'vitest';
import { render, screen, within } from '@testing-library/react';
import { createElement } from 'react';

import { JourneySummaryCard, ServiceRequestCard, TicketCard } from '@/components/journey';
import type { BookingDraft } from '@/domain/booking/types';
import { demoId, iso, paise } from '@/domain/shared/primitives';
import { getDemoFrontendState as selectDemoFrontendState, type DemoFrontendReadyState, type DemoFrontendStateInput } from '@/lib/demo-view-models';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { freshSession, type DemoSession } from '@/mocks/scenarios/types';

function getDemoFrontendState(source: DemoSession | DemoFrontendStateInput): DemoFrontendReadyState {
  const state = selectDemoFrontendState(source);
  if (state.kind !== 'ready') throw new Error(state.error.message);
  return state;
}

describe('demo frontend state', () => {
  it('keeps an unconfirmed platform null instead of inventing a platform number', () => {
    const state = getDemoFrontendState(freshSession('train_delayed_platform_unconfirmed'));

    expect(state.activeJourney.platform.value).toBeNull();
    expect(state.activeJourney.platform.title).toBe('Platform not confirmed yet');
    expect(state.activeJourney.platform.meaning).toBe('Usually announced 30–45 minutes before arrival.');
  });

  it('does not name an unknown payment state as failed', () => {
    const state = getDemoFrontendState(freshSession('payment_unknown_reconciled_confirmed'));

    expect(JSON.stringify(state.payment)).not.toMatch(/failed/i);
  });

  it('keeps ticket existence unknown until payment reconciliation produces a confirmed ticket', () => {
    const unknown = getDemoFrontendState(freshSession('payment_unknown_reconciled_confirmed'));
    const reconciling = getDemoFrontendState({ ...freshSession('payment_unknown_reconciled_confirmed'), clockMin: 2 });
    const confirmed = getDemoFrontendState({ ...freshSession('payment_unknown_reconciled_confirmed'), clockMin: 3 });

    expect(unknown.ticket.kind).toBe('unknown');
    expect(reconciling.ticket.kind).toBe('unknown');
    expect(confirmed.ticket.kind).toBe('available');
  });

  it.each([
    'payment_unknown_refund_pending',
    'payment_failed_retry_success',
    'tatkal_inventory_lost',
  ] as const)('never fabricates a ticket for a known no-ticket outcome: %s', (scenarioId) => {
    const session = freshSession(scenarioId);
    const state = getDemoFrontendState({ ...session, clockMin: scenarioId === 'payment_unknown_refund_pending' ? 3 : 0 });

    expect(state.ticket.kind).toBe('none');
  });

  it('advances unknown payment through the booking machine without stalling persisted progress', () => {
    const initial = freshSession('payment_unknown_reconciled_confirmed');
    const persistedUnknown = { ...initial, bookingState: 'PAYMENT_UNKNOWN' as const, clockMin: 2 };
    const persistedReconciling = { ...initial, bookingState: 'RECONCILING' as const, clockMin: 3 };

    expect(getDemoFrontendState(initial).payment.state).toBe('PAYMENT_UNKNOWN');
    expect(getDemoFrontendState(persistedUnknown).payment.state).toBe('RECONCILING');
    expect(getDemoFrontendState(persistedReconciling).payment.state).toBe('CONFIRMED');
    expect(getDemoFrontendState({ ...initial, bookingState: 'PAYMENT_UNKNOWN', clockMin: 3 }).payment.state).toBe('CONFIRMED');
  });

  it('keeps observations anchored and derives delayed ETA from the scripted delay', () => {
    const offline = getDemoFrontendState(freshSession('offline_ticket'));
    const delayed = getDemoFrontendState(freshSession('train_delayed_platform_unconfirmed'));
    const aged = getDemoFrontendState({ ...freshSession('offline_ticket'), clockMin: 6 });

    expect(offline.activeJourney.snapshot.nextStop.value?.expected).toBe('2026-08-25T05:02:00+05:30');
    expect(delayed.activeJourney.snapshot.nextStop.value?.expected).toBe('2026-08-25T05:37:00+05:30');
    expect(aged.activeJourney.availability.updatedAt).toBe(offline.activeJourney.availability.updatedAt);
    expect(aged.ticket.cachedAt).toBe(offline.ticket.cachedAt);
  });

  it('derives chart, cancellation, refund, and multi-passenger ticket state from their scenarios', () => {
    const partial = getDemoFrontendState(freshSession('partial_cancel_refund'));
    const rac = getDemoFrontendState({ ...freshSession('rac_to_confirmed'), clockMin: 180 });
    const likely = getDemoFrontendState({ ...freshSession('wl_likely_confirmed_at_chart'), clockMin: 180 });
    const unlikely = getDemoFrontendState({ ...freshSession('wl_unlikely_plan_b'), clockMin: 180 });

    expect(partial.cancellation?.state).toBe('PARTIALLY_CANCELLED');
    expect(partial.refund?.state).toBe('BANK_PROCESSING');
    expect(partial.ticket.kind === 'available' && partial.ticket.value.passengers).toHaveLength(2);
    expect(rac.chart.state).toBe('CHART_CONFIRMED');
    expect(likely.chart.state).toBe('CHART_CONFIRMED');
    expect(unlikely.chart.state).toBe('CHART_WAITLISTED');
  });

  it.each([
    ['rac_to_confirmed', 'CHART_CONFIRMED'],
    ['wl_likely_confirmed_at_chart', 'CHART_CONFIRMED'],
    ['wl_unlikely_plan_b', 'CHART_WAITLISTED'],
  ] as const)('walks %s chart events before boarding and at their exact boundaries', (scenarioId, terminalState) => {
    const chart = (SCENARIOS[scenarioId] as { chart?: { events: readonly (readonly [number, string])[] } }).chart;
    expect(chart?.events).toHaveLength(2);
    const [prepare, outcome] = chart?.events ?? [];
    expect(prepare).toEqual([30, 'beginPreparation']);
    expect(outcome?.[0]).toBe(60);

    const beforePrepare = getDemoFrontendState({ ...freshSession(scenarioId), clockMin: prepare![0] - 1 });
    const atPrepare = getDemoFrontendState({ ...freshSession(scenarioId), clockMin: prepare![0] });
    const afterPrepare = getDemoFrontendState({ ...freshSession(scenarioId), clockMin: prepare![0] + 1 });
    const beforeOutcome = getDemoFrontendState({ ...freshSession(scenarioId), clockMin: outcome![0] - 1 });
    const atOutcome = getDemoFrontendState({ ...freshSession(scenarioId), clockMin: outcome![0] });
    const afterOutcome = getDemoFrontendState({ ...freshSession(scenarioId), clockMin: outcome![0] + 1 });

    expect([beforePrepare.activeJourney.snapshot.phase, atPrepare.activeJourney.snapshot.phase, afterPrepare.activeJourney.snapshot.phase]).toEqual(['UPCOMING', 'PREPARING', 'PREPARING']);
    expect([beforeOutcome.activeJourney.snapshot.phase, atOutcome.activeJourney.snapshot.phase, afterOutcome.activeJourney.snapshot.phase]).toEqual(['PREPARING', 'AT_STATION', 'AT_STATION']);
    expect([beforePrepare.chart.state, atPrepare.chart.state, afterPrepare.chart.state]).toEqual(['CHART_PENDING', 'CHART_PREPARING', 'CHART_PREPARING']);
    expect([beforeOutcome.chart.state, atOutcome.chart.state, afterOutcome.chart.state]).toEqual(['CHART_PREPARING', terminalState, terminalState]);
    expect(beforePrepare.chart.countdownMin).toBe(1);
    expect(atPrepare.chart.countdownMin).toBe(30);
    expect(atOutcome.chart.countdownMin).toBeNull();
    expect(atPrepare.ticket.kind === 'available' && atPrepare.ticket.value.chartStatus.known).toBe(false);
    expect(atOutcome.ticket.kind === 'available' && atOutcome.ticket.value.chartStatus.known).toBe(true);
  });

  it('projects a supplied booking draft instead of scenario fallback journey data', () => {
    const selection = { from: 'LNL', to: 'CSMT', date: '2026-08-27', trainClass: '3A' as const, quota: 'GN' as const, passengers: 2 };
    const draft: BookingDraft = {
      id: demoId('draft', 'different-route'), state: 'QUOTED', selection, trainId: demoId('train', '11007'),
      passengers: [
        { id: demoId('passenger', 'draft-a'), name: 'Kavya Iyer', age: 58, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false },
        { id: demoId('passenger', 'draft-b'), name: 'Rahul Iyer', age: 62, gender: 'male', berthPreference: 'side-lower', nationality: 'IN', isInfant: false },
      ],
      boardingPoint: 'LNL', contactMobileMasked: '+91 ••••• ••342',
      quote: { id: demoId('quote', 'different-route'), selection, trainId: demoId('train', '11007'), perPassenger: { baseFareP: paise(100000), reservationFeeP: paise(4000), superfastFeeP: paise(4500), gstP: paise(425), tatkalFeeP: paise(0), totalP: paise(108925) }, totalP: paise(217850), expiresAt: iso('2026-08-24T14:45:00+05:30') },
      createdAt: iso('2026-08-24T14:30:00+05:30'), updatedAt: iso('2026-08-24T14:31:00+05:30'),
    };
    const state = getDemoFrontendState({ session: { ...freshSession(), draftId: draft.id, bookingState: 'CONFIRMED' }, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });

    expect(state.ticket.kind).toBe('available');
    if (state.ticket.kind === 'available') {
      expect(state.ticket.value).toMatchObject({ trainNumber: '11007', trainName: 'Deccan Express', from: 'LNL', to: 'CSMT', trainClass: '3A', boardingPoint: 'LNL', departure: '2026-08-27T08:07:00+05:30', arrival: '2026-08-27T10:45:00+05:30' });
      expect(state.ticket.value.passengers.map((passenger) => passenger.profile.name)).toEqual(['Kavya Iyer', 'Rahul Iyer']);
    }
    expect(state.activeJourney.snapshot.route.map((stop) => stop.stationCode)).toEqual(['LNL', 'KYN', 'TNA', 'DR', 'CSMT']);
    expect(state.activeJourney.snapshot.nextStop.value).toMatchObject({ stationCode: 'KYN', stationName: 'Kalyan Jn', scheduled: '2026-08-27T09:15:00+05:30' });
    expect(state.quote?.totalP).toBe(paise(217850));
    expect(state.paymentAttempt.amountP).toBe(paise(217850));

    const invalid = selectDemoFrontendState({ session: { ...freshSession(), draftId: draft.id, bookingState: 'CONFIRMED' }, draft: { ...draft, selection: { ...selection, to: 'BCT' }, quote: draft.quote && { ...draft.quote, selection: { ...selection, to: 'BCT' } } }, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
    expect(invalid).toMatchObject({ kind: 'unavailable', error: { code: 'VALIDATION_FAILED', recoverable: true } });
  });

  it('keeps elderly assistance as a typed catalog choice until an explicit request exists', () => {
    const state = getDemoFrontendState(freshSession());
    expect(state.serviceCatalog.some((item) => item.kind === 'elderly-assistance')).toBe(true);
    expect(state.serviceRequests.some((request) => request.kind === 'elderly-assistance')).toBe(false);

    const active = { id: demoId('service', 'elderly'), idempotencyKey: 'demo_service_elderly', kind: 'elderly-assistance' as const, state: 'REQUESTED' as const, journeyId: state.activeJourney.id, pnr: '0000000000', coach: 'B3', berth: 42, requestedAt: state.now, etaMin: 8 };
    const view = render(createElement(ServiceRequestCard, { request: active, now: state.now }));
    expect(within(view.container).getByRole('region', { name: 'Elderly assistance' })).toBeInTheDocument();
    expect(within(view.container).getByRole('heading', { name: 'Elderly assistance' })).toBeInTheDocument();
  });

  it('uses persisted draft passengers and service requests with canonical journey identities', () => {
    const input = {
      session: { ...freshSession(), draftId: 'demo_draft_custom', bookingId: 'demo_booking_custom', bookingState: 'CONFIRMED' as const },
      draft: null,
      savedPassengers: [
        { id: demoId('passenger', 'meera'), name: 'Meera Shah', age: 63, gender: 'female' as const, berthPreference: 'lower' as const, nationality: 'IN' as const, isInfant: false },
      ],
      foodCart: null,
      serviceRequests: [{ id: demoId('service', 'meera'), idempotencyKey: 'demo_service_meera', kind: 'cleaning' as const, state: 'REQUESTED' as const, journeyId: demoId('journey', 'booking-custom'), pnr: '0000000000', coach: 'B3', berth: 42, requestedAt: iso('2026-08-24T14:30:00+05:30'), etaMin: null }],
      assistant: null,
    };
    const state = getDemoFrontendState(input);

    expect(state.activeJourney.id).toBe('demo_journey_booking-custom');
    expect(state.ticket.kind).toBe('available');
    if (state.ticket.kind === 'available') {
      expect(state.ticket.value.bookingId).toBe('demo_booking_custom');
      expect(state.ticket.value.passengers[0].profile.name).toBe('Meera Shah');
      expect(state.serviceRequests[0].pnr).toBe(state.ticket.value.pnr);
    }
  });

  it('renders truthful platform, waitlist confidence, RAC berth, and real safe actions', () => {
    const delayed = getDemoFrontendState(freshSession('train_delayed_platform_unconfirmed'));
    const waitlisted = getDemoFrontendState(freshSession('wl_likely_confirmed_at_chart'));
    const rac = getDemoFrontendState(freshSession('rac_to_confirmed'));

    render(createElement(JourneySummaryCard, { journey: delayed.activeJourney, now: delayed.now, href: '/journey/demo_journey_12951' }));
    expect(screen.getByText('Platform not confirmed yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view ticket details/i })).toHaveAttribute('href', '/journey/demo_journey_12951');

    const waitlistedView = render(createElement(JourneySummaryCard, { journey: waitlisted.activeJourney, now: waitlisted.now }));
    expect(waitlisted.activeJourney.availability.confidence).toBe('likely');
    expect(within(waitlistedView.container).getByText(/Likely to confirm/)).toBeInTheDocument();
    expect(within(waitlistedView.container).getByText(/Based on this train's last 30 days/)).toBeInTheDocument();
    expect(within(waitlistedView.container).getByText('Not a guarantee. Simulated.')).toBeInTheDocument();

    if (rac.ticket.kind !== 'available') throw new Error('RAC ticket should be available in the confirmed scenario');
    render(createElement(TicketCard, { ticket: rac.ticket.value, cachedAt: rac.ticket.cachedAt, now: rac.now, actionHref: '/journey/demo_journey_12951' }));
    expect(screen.getByText(/You can board. Your final berth may change/)).toBeInTheDocument();
    expect(screen.getByText(/Coach B\d · Berth \d+/)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /view journey details/i })).toBeInTheDocument();

    render(createElement(ServiceRequestCard, { request: { id: demoId('service', 'card'), idempotencyKey: 'demo_service_card', kind: 'cleaning', state: 'REQUESTED', journeyId: rac.activeJourney.id, pnr: '0000000000', coach: 'B3', berth: 42, requestedAt: rac.now, etaMin: null }, now: rac.now, actionHref: '/journey/demo_journey_12951/services' }));
    expect(screen.getByRole('link', { name: /view service status/i })).toHaveAttribute('href', '/journey/demo_journey_12951/services');

    const offlineView = render(createElement(TicketCard, { ticket: rac.ticket.value, cachedAt: rac.ticket.cachedAt, now: rac.now, offline: true }));
    expect(within(offlineView.container).getByRole('status')).toHaveClass('text-info-text');
  });
});
