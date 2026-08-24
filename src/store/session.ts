'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { BookingState } from '@/domain/booking/machine';
import type { BookingDraft } from '@/domain/booking/types';
import type { AssistantContext, AssistantResponse } from '@/domain/assistant/types';
import type { FoodOrderLine } from '@/domain/food/types';
import type { PassengerProfile } from '@/domain/identity/types';
import type { SearchSelection } from '@/domain/rail/types';
import type { StationCode } from '@/domain/rail/types';
import type { DemoId } from '@/domain/shared/primitives';
import type { ServiceRequest } from '@/domain/services/types';
import type { Locale } from '@/lib/i18n';
import { resetSession } from '@/mocks/scenarios/derive';
import { type DemoSession, type ScenarioId, freshSession } from '@/mocks/scenarios/types';

export interface FoodCart {
  readonly journeyId: DemoId<'journey'>;
  readonly deliveryStation: StationCode;
  readonly outletId: DemoId<'outlet'>;
  readonly lines: readonly FoodOrderLine[];
}

export interface PersistedAssistantState {
  readonly context: AssistantContext;
  readonly response: AssistantResponse | null;
}

export interface SessionStore {
  session: DemoSession;
  demoJourneyActive: boolean;
  /** UI language. Persisted so the choice survives a reload, like a real app. */
  locale: Locale;
  searchSelection: SearchSelection;
  recentSearches: SearchSelection[];
  draft: BookingDraft | null;
  savedPassengers: readonly PassengerProfile[];
  foodCart: FoodCart | null;
  serviceRequests: readonly ServiceRequest[];
  assistant: PersistedAssistantState | null;
  setLocale: (locale: Locale) => void;
  setScenario: (scenarioId: ScenarioId) => void;
  setNoJourney: () => void;
  startNoJourney: () => void;
  advanceClock: (minutes: number) => void;
  reset: () => void;
  recordDraft: (id: string) => void;
  recordBooking: (id: string, state: BookingState) => void;
  setSearchSelection: (search: SearchSelection) => void;
  addRecentSearch: (search: SearchSelection) => void;
  saveDraft: (draft: BookingDraft) => void;
  setSavedPassengers: (passengers: readonly PassengerProfile[]) => void;
  setFoodCart: (cart: FoodCart | null) => void;
  upsertServiceRequest: (request: ServiceRequest) => void;
  setAssistantState: (assistant: PersistedAssistantState | null) => void;
  resetFrontendProgress: () => void;
}

const initialFrontendProgress = {
  draft: null,
  savedPassengers: [],
  foodCart: null,
  serviceRequests: [],
  assistant: null,
} as const;

const initialSearch: SearchSelection = {
  from: 'BCT',
  to: 'NDLS',
  date: '2026-08-24',
  trainClass: '3A',
  quota: 'GN',
  passengers: 1,
};

const emptyStorage: Storage = {
  getItem: () => null,
  setItem: () => undefined,
  removeItem: () => undefined,
  clear: () => undefined,
  key: () => null,
  get length() {
    return 0;
  },
};

function sameSearch(a: SearchSelection, b: SearchSelection): boolean {
  return (
    a.from === b.from &&
    a.to === b.to &&
    a.date === b.date &&
    a.trainClass === b.trainClass &&
    a.quota === b.quota &&
    a.passengers === b.passengers
  );
}

export const useSessionStore = create<SessionStore>()(
  persist(
    (set, get) => ({
      session: freshSession(),
      demoJourneyActive: false,
      locale: 'en',
      searchSelection: initialSearch,
      recentSearches: [],
      ...initialFrontendProgress,
      setLocale: (locale) => set({ locale }),
      setScenario: (scenarioId) =>
        set({ session: freshSession(scenarioId), demoJourneyActive: true, ...initialFrontendProgress }),
      setNoJourney: () => set({ demoJourneyActive: false }),
      startNoJourney: () => set({ session: freshSession(), demoJourneyActive: false, ...initialFrontendProgress }),
      advanceClock: (minutes) =>
        set((state) => ({
          session: { ...state.session, clockMin: Math.max(0, state.session.clockMin + Math.trunc(minutes)) },
        })),
      reset: () => set((state) => ({ session: resetSession(state.session), ...initialFrontendProgress })),
      recordDraft: (id) => set((state) => ({ session: { ...state.session, draftId: id } })),
      recordBooking: (id, bookingState) =>
        set((state) => ({ session: { ...state.session, bookingId: id, bookingState }, demoJourneyActive: true })),
      setSearchSelection: (searchSelection) => set({ searchSelection }),
      addRecentSearch: (search) => {
        const withoutSame = get().recentSearches.filter((item) => !sameSearch(item, search));
        set({ recentSearches: [search, ...withoutSame].slice(0, 3) });
      },
      saveDraft: (draft) =>
        set((state) => ({ draft, session: { ...state.session, draftId: draft.id } })),
      setSavedPassengers: (savedPassengers) => set({ savedPassengers }),
      setFoodCart: (foodCart) => set({ foodCart }),
      upsertServiceRequest: (request) =>
        set((state) => ({
          serviceRequests: [
            request,
            ...state.serviceRequests.filter((existing) => existing.id !== request.id),
          ],
        })),
      setAssistantState: (assistant) => set({ assistant }),
      resetFrontendProgress: () =>
        set((state) => ({
          ...initialFrontendProgress,
          session: { ...state.session, draftId: null, bookingId: null, bookingState: null },
        })),
    }),
    {
      name: 'yaatri-demo-session',
      storage: createJSONStorage(() => (typeof window === 'undefined' ? emptyStorage : localStorage)),
      partialize: (state) => ({
        session: state.session,
        demoJourneyActive: state.demoJourneyActive,
        locale: state.locale,
        searchSelection: state.searchSelection,
        recentSearches: state.recentSearches,
        draft: state.draft,
        savedPassengers: state.savedPassengers,
        foodCart: state.foodCart,
        serviceRequests: state.serviceRequests,
        assistant: state.assistant,
      }),
    },
  ),
);
