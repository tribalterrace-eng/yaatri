import { beforeEach, describe, expect, it } from 'vitest';

import { useSessionStore } from '@/store/session';
import { demoId, iso } from '@/domain/shared/primitives';

const search = {
  from: 'BCT',
  to: 'NDLS',
  date: '2026-08-24',
  trainClass: '3A' as const,
  quota: 'GN' as const,
  passengers: 1,
};

describe('session store', () => {
  beforeEach(() => {
    useSessionStore.getState().reset();
  });

  it('changes scenario by creating a fresh deterministic session', () => {
    useSessionStore.getState().setScenario('offline_ticket');

    expect(useSessionStore.getState().session).toMatchObject({
      scenarioId: 'offline_ticket',
      clockMin: 0,
      bookingState: null,
    });
    expect(useSessionStore.getState().demoJourneyActive).toBe(true);
  });

  it('advances the demo clock without changing its selected scenario', () => {
    useSessionStore.getState().setScenario('rac_to_confirmed');
    useSessionStore.getState().advanceClock(30);

    expect(useSessionStore.getState().session).toMatchObject({ scenarioId: 'rac_to_confirmed', clockMin: 30 });
  });

  it('records draft and booking progress then clears it on reset', () => {
    const store = useSessionStore.getState();
    store.recordDraft('demo_draft_12951');
    store.recordBooking('demo_booking_12951', 'CONFIRMED');

    expect(useSessionStore.getState().session).toMatchObject({
      draftId: 'demo_draft_12951',
      bookingId: 'demo_booking_12951',
      bookingState: 'CONFIRMED',
    });

    useSessionStore.getState().reset();
    expect(useSessionStore.getState().session).toMatchObject({ draftId: null, bookingId: null, bookingState: null });
    expect(useSessionStore.getState().demoJourneyActive).toBe(true);
  });

  it('can begin the demo with no journey while scenario selection activates one', () => {
    useSessionStore.getState().setNoJourney();
    expect(useSessionStore.getState().demoJourneyActive).toBe(false);

    useSessionStore.getState().setScenario('happy_path_confirmed');
    expect(useSessionStore.getState().demoJourneyActive).toBe(true);
  });

  it('starts a fresh no-journey demo session from persisted progress', () => {
    useSessionStore.getState().setScenario('offline_ticket');
    useSessionStore.getState().advanceClock(30);
    useSessionStore.getState().recordDraft('demo_draft_saved');
    useSessionStore.getState().startNoJourney();

    expect(useSessionStore.getState().session).toMatchObject({
      scenarioId: 'happy_path_confirmed', clockMin: 0, draftId: null, bookingId: null, bookingState: null,
    });
    expect(useSessionStore.getState().demoJourneyActive).toBe(false);
  });

  it('keeps the three most recent searches, promoting a repeated selection', () => {
    const store = useSessionStore.getState();
    store.addRecentSearch(search);
    store.addRecentSearch({ ...search, date: '2026-08-25' });
    store.addRecentSearch({ ...search, date: '2026-08-26' });
    store.addRecentSearch({ ...search, date: '2026-08-25' });
    store.addRecentSearch({ ...search, date: '2026-08-27' });

    expect(useSessionStore.getState().recentSearches.map((item) => item.date)).toEqual([
      '2026-08-27',
      '2026-08-25',
      '2026-08-26',
    ]);
  });

  it('keeps the current entered search across route navigation', () => {
    useSessionStore.getState().setSearchSelection({ ...search, quota: 'TQ' });

    expect(useSessionStore.getState().searchSelection).toMatchObject({ from: 'BCT', to: 'NDLS', quota: 'TQ' });
  });

  it('clears a selected train when a train-refinement search field changes', () => {
    const store = useSessionStore.getState();
    store.setSearchSelection(search);
    store.setSelectedTrain({ number: '12951', name: 'Mumbai Rajdhani' });

    store.setSearchSelection({ ...search, date: '2026-08-25' });

    expect(useSessionStore.getState().selectedTrain).toBeNull();
  });

  it('atomically clears scenario-owned frontend progress when changing or resetting a scenario', () => {
    const store = useSessionStore.getState();
    store.setSavedPassengers([{ id: demoId('passenger', 'reset'), name: 'Reset Passenger', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false }]);
    store.recordDraft('demo_draft_reset');
    store.upsertServiceRequest({ id: demoId('service', 'reset'), idempotencyKey: 'demo_service_reset', kind: 'cleaning', state: 'REQUESTED', journeyId: demoId('journey', 'reset'), pnr: '1234567890', coach: 'B3', berth: 42, requestedAt: iso('2026-08-24T14:30:00+05:30'), etaMin: null });

    store.setScenario('offline_ticket');
    expect(useSessionStore.getState()).toMatchObject({ draft: null, savedPassengers: [], serviceRequests: [] });
    expect(useSessionStore.getState().session).toMatchObject({ draftId: null, bookingId: null, bookingState: null });

    useSessionStore.getState().setSavedPassengers([{ id: demoId('passenger', 'again'), name: 'Again Passenger', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false }]);
    useSessionStore.getState().reset();
    expect(useSessionStore.getState()).toMatchObject({ draft: null, savedPassengers: [], serviceRequests: [] });
    expect(useSessionStore.getState().session).toMatchObject({ draftId: null, bookingId: null, bookingState: null });
  });
});
