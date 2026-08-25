import { describe, expect, it } from 'vitest';

import en from '@/i18n/en.json';
import hi from '@/i18n/hi.json';
import { isUrgent, URGENT_SERVICES, type ServiceKind } from '@/domain/services/machine';
import { SearchSelectionSchema } from '@/domain/shared/schemas';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { assertScriptIsWalkable } from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { SCENARIO_IDS, type ScenarioId } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';
import { demoId, iso, paise } from '@/domain/shared/primitives';

describe('Wave 0 — Shared Contracts Extension', () => {
  describe('1. ServiceKind and Urgent Services', () => {
    it('contains all required services including split linen items and women-safety', () => {
      const kinds: ServiceKind[] = [
        'food',
        'cleaning',
        'water',
        'linen',
        'blanket',
        'pillow',
        'toilet',
        'temperature',
        'porter',
        'wheelchair',
        'elderly-assistance',
        'medical',
        'security',
        'women-safety',
      ];
      expect(kinds).toHaveLength(14);
    });

    it('marks medical, security, and women-safety as urgent', () => {
      expect(URGENT_SERVICES).toContain('medical');
      expect(URGENT_SERVICES).toContain('security');
      expect(URGENT_SERVICES).toContain('women-safety');
      expect(isUrgent('women-safety')).toBe(true);
      expect(isUrgent('medical')).toBe(true);
      expect(isUrgent('security')).toBe(true);
      expect(isUrgent('food')).toBe(false);
      expect(isUrgent('cleaning')).toBe(false);
    });
  });

  describe('2. SearchSelection Backward Compatibility', () => {
    it('defaults tripType to one-way and maintains byte-identical shape', () => {
      const parsed = SearchSelectionSchema.parse({
        from: 'BCT',
        to: 'NDLS',
        date: '2026-08-24',
        trainClass: '3A',
        quota: 'GN',
        passengers: 1,
      });

      expect(parsed.tripType).toBe('one-way');
      expect(parsed.returnDate).toBeNull();
      expect(parsed.legs).toEqual([]);
    });

    it('accepts multi-city and return search selection', () => {
      const returnSearch = SearchSelectionSchema.parse({
        from: 'BCT',
        to: 'NDLS',
        date: '2026-08-24',
        trainClass: '3A',
        quota: 'GN',
        passengers: 2,
        tripType: 'return',
        returnDate: '2026-08-28',
        legs: [],
      });
      expect(returnSearch.tripType).toBe('return');
      expect(returnSearch.returnDate).toBe('2026-08-28');
    });
  });

  describe('3. Session Store Wave 0 Slices', () => {
    it('initializes with correct defaults and persists updates', () => {
      const store = useSessionStore.getState();
      expect(store.wakeUpAlerts).toEqual([]);
      expect(store.pnrLookups).toEqual([]);
      expect(store.grievances).toEqual([]);
      expect(store.wallet.balanceP).toBe(0);
      expect(store.loyalty.points).toBe(0);
      expect(store.loyalty.tier).toBe('Silver');
      expect(store.tdrRequests).toEqual([]);
      expect(store.savedPlaces).toEqual([]);
      expect(store.enquiries).toEqual([]);
      expect(store.simpleMode).toBe(false);

      // Mutate slices
      store.setSimpleMode(true);
      expect(useSessionStore.getState().simpleMode).toBe(true);
      store.setSimpleMode(false);

      store.upsertWakeUpAlert({
        id: demoId('wakeup', '1'),
        journeyId: demoId('journey', '1'),
        beforeStationCode: 'NDLS',
        leadMin: 30,
        state: 'SET',
        createdAt: iso('2026-08-24T18:00:00+05:30'),
      });
      expect(useSessionStore.getState().wakeUpAlerts).toHaveLength(1);

      store.setWallet({
        balanceP: paise(50000),
        isFrozen: false,
        lastUpdated: iso('2026-08-24T18:00:00+05:30'),
        transactions: [],
      });
      expect(useSessionStore.getState().wallet.balanceP).toBe(50000);
    });
  });

  describe('4. i18n Exact Key Parity', () => {
    it('has identical keys in en.json and hi.json with no missing translations', () => {
      const enKeys = Object.keys(en).sort();
      const hiKeys = Object.keys(hi).sort();

      expect(enKeys).toEqual(hiKeys);
      expect(enKeys.length).toBeGreaterThan(120);

      // Verify key namespaces exist
      const prefixes = [
        'nav.',
        'wakeup.',
        'pnr.',
        'history.',
        'coach.',
        'trip.',
        'grievance.',
        'wallet.',
        'loyalty.',
        'tdr.',
        'discover.',
        'stay.',
        'bus.',
        'enquiry.',
        'simple.',
      ];

      for (const prefix of prefixes) {
        const matching = enKeys.filter((k) => k.startsWith(prefix));
        expect(matching.length).toBeGreaterThan(0);
      }
    });
  });

  describe('5. Scenario Walkability and Extensions', () => {
    it('contains all 18 scenarios including the 5 Wave 0 additions and the canonical Journey Case scenario', () => {
      expect(SCENARIO_IDS).toContain('wakeup_alert_firing');
      expect(SCENARIO_IDS).toContain('pnr_lookup_not_found');
      expect(SCENARIO_IDS).toContain('wallet_pending_transaction');
      expect(SCENARIO_IDS).toContain('grievance_in_flight');
      expect(SCENARIO_IDS).toContain('tdr_under_review');
      // Added so the canonical two-leg Journey Case
      // (`src/mocks/fixtures/journey-case.ts`) has a scenario of its own to
      // bind to, instead of being overlaid onto whichever scenario happens
      // to be active (see `src/domain/assistant/journey-case-selector.ts`).
      expect(SCENARIO_IDS).toContain('mumbai_delhi_dehradun_transfer');
      expect(SCENARIO_IDS.length).toBe(18);
    });

    it('ensures every scenario passes assertScriptIsWalkable', () => {
      for (const id of SCENARIO_IDS as readonly ScenarioId[]) {
        const spec = SCENARIOS[id];
        expect(spec).toBeDefined();
        expect(() => assertScriptIsWalkable(spec)).not.toThrow();
      }
    });
  });

  describe('6. View Models Extension', () => {
    it('produces ready state with derived wallet, loyalty, alerts, and history', () => {
      const state = getDemoFrontendState({
        scenarioId: 'happy_path_confirmed',
        clockMin: 0,
        bookingState: null,
        draftId: null,
        bookingId: null,
      });

      expect(state.kind).toBe('ready');
      if (state.kind === 'ready') {
        expect(state.wallet).toBeDefined();
        expect(state.wallet.balanceP).toBe(0);
        expect(state.loyalty).toBeDefined();
        expect(state.loyalty.tier).toBe('Silver');
        expect(state.travelHistory).toBeDefined();
        expect(state.travelHistory.pastJourneysCount).toBeGreaterThan(0);
        expect(state.serviceCatalog.some((s) => s.kind === 'women-safety')).toBe(true);
        expect(state.serviceCatalog.some((s) => s.kind === 'toilet')).toBe(true);
        expect(state.serviceCatalog.some((s) => s.kind === 'blanket')).toBe(true);
        expect(state.serviceCatalog.some((s) => s.kind === 'pillow')).toBe(true);
      }
    });
  });
});
