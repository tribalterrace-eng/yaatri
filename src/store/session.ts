'use client';

import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';

import type { BookingState } from '@/domain/booking/machine';
import type {
  BookingDraft,
  EnquiryRecord,
  PnrLookupRecord,
  TdrRequest,
  WakeUpAlert,
} from '@/domain/booking/types';
import type { AssistantContext, AssistantResponse } from '@/domain/assistant/types';
import type { SavedPlace } from '@/domain/discover/types';
import type { FoodOrderLine } from '@/domain/food/types';
import type { GrievanceRecord } from '@/domain/grievance/types';
import type { PassengerProfile } from '@/domain/identity/types';
import type { LoyaltyState } from '@/domain/loyalty/types';
import { initialLoyaltyState } from '@/domain/loyalty/types';
import { getCurrentIstTime } from '@/domain/rail/arp';
import type { SearchSelection, StationCode } from '@/domain/rail/types';
import type { ServiceRequest } from '@/domain/services/types';
import type { DemoId } from '@/domain/shared/primitives';
import type { WalletState } from '@/domain/wallet/types';
import { initialWalletState } from '@/domain/wallet/types';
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
  /**
   * The train the passenger last opened from results. Date eligibility is
   * re-run against it so a train-specific advance-reservation window can
   * refine the calendar after selection.
   */
  selectedTrain: { readonly number: string; readonly name: string } | null;
  draft: BookingDraft | null;
  savedPassengers: readonly PassengerProfile[];
  foodCart: FoodCart | null;
  serviceRequests: readonly ServiceRequest[];
  assistant: PersistedAssistantState | null;
  wakeUpAlerts: readonly WakeUpAlert[];
  pnrLookups: readonly PnrLookupRecord[];
  grievances: readonly GrievanceRecord[];
  wallet: WalletState;
  loyalty: LoyaltyState;
  tdrRequests: readonly TdrRequest[];
  savedPlaces: readonly SavedPlace[];
  enquiries: readonly EnquiryRecord[];
  simpleMode: boolean;
  hasSeenOnboarding: boolean;
  /** Count of consequential Journey Control decisions recorded this session. */
  decisions: number;
  incrementDecisions: (by?: number) => void;
  setLocale: (locale: Locale) => void;
  setScenario: (scenarioId: ScenarioId) => void;
  setNoJourney: () => void;
  startNoJourney: () => void;
  advanceClock: (minutes: number) => void;
  reset: () => void;
  recordDraft: (id: string) => void;
  recordBooking: (id: string, state: BookingState) => void;
  setSearchSelection: (search: SearchSelection) => void;
  setSelectedTrain: (train: { readonly number: string; readonly name: string } | null) => void;
  addRecentSearch: (search: SearchSelection) => void;
  saveDraft: (draft: BookingDraft) => void;
  setSavedPassengers: (passengers: readonly PassengerProfile[]) => void;
  setFoodCart: (cart: FoodCart | null) => void;
  upsertServiceRequest: (request: ServiceRequest) => void;
  setAssistantState: (assistant: PersistedAssistantState | null) => void;
  setWakeUpAlerts: (alerts: readonly WakeUpAlert[]) => void;
  upsertWakeUpAlert: (alert: WakeUpAlert) => void;
  addPnrLookup: (record: PnrLookupRecord) => void;
  addGrievance: (record: GrievanceRecord) => void;
  setWallet: (wallet: WalletState) => void;
  setLoyalty: (loyalty: LoyaltyState) => void;
  addTdrRequest: (request: TdrRequest) => void;
  toggleSavedPlace: (place: SavedPlace) => void;
  addEnquiry: (record: EnquiryRecord) => void;
  setSimpleMode: (enabled: boolean) => void;
  completeOnboarding: () => void;
  resetFrontendProgress: () => void;
}

const initialFrontendProgress = {
  draft: null,
  savedPassengers: [],
  foodCart: null,
  serviceRequests: [],
  assistant: null,
  wakeUpAlerts: [],
  pnrLookups: [],
  grievances: [],
  wallet: initialWalletState,
  loyalty: initialLoyaltyState,
  tdrRequests: [],
  savedPlaces: [],
  enquiries: [],
  simpleMode: false,
  hasSeenOnboarding: true,
  decisions: 0,
} as const;

/**
 * The store's default journey date must never be a frozen literal (Part 1):
 * a hard-coded date drifts into the past the moment "today" moves past it,
 * which is exactly the stale-date defect this build fixes. Deriving it from
 * `getCurrentIstTime()` at module load means a fresh session always starts
 * on a bookable day, in step with the ARP domain's own notion of "today".
 */
const initialSearch: SearchSelection = {
  from: 'BCT',
  to: 'NDLS',
  date: getCurrentIstTime().dateStr,
  trainClass: '3A',
  quota: 'GN',
  passengers: 1,
  tripType: 'one-way',
  returnDate: null,
  legs: [],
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
    a.passengers === b.passengers &&
    (a.tripType ?? 'one-way') === (b.tripType ?? 'one-way') &&
    (a.returnDate ?? null) === (b.returnDate ?? null)
  );
}

/** A selected train only refines the exact route, date, class and quota it came from. */
function sameTrainRefinementSearch(a: SearchSelection, b: SearchSelection): boolean {
  return (
    a.from === b.from &&
    a.to === b.to &&
    a.date === b.date &&
    a.trainClass === b.trainClass &&
    a.quota === b.quota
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
      selectedTrain: null,
      ...initialFrontendProgress,
      incrementDecisions: (by = 1) => set((state) => ({ decisions: state.decisions + by })),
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
      setSearchSelection: (searchSelection) =>
        set((state) => ({
          searchSelection,
          selectedTrain: sameTrainRefinementSearch(state.searchSelection, searchSelection)
            ? state.selectedTrain
            : null,
        })),
      setSelectedTrain: (selectedTrain) => set({ selectedTrain }),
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
      setWakeUpAlerts: (wakeUpAlerts) => set({ wakeUpAlerts }),
      upsertWakeUpAlert: (alert) =>
        set((state) => ({
          wakeUpAlerts: [alert, ...state.wakeUpAlerts.filter((existing) => existing.id !== alert.id)],
        })),
      addPnrLookup: (record) =>
        set((state) => ({
          pnrLookups: [record, ...state.pnrLookups.filter((existing) => existing.pnr !== record.pnr)].slice(0, 10),
        })),
      addGrievance: (record) =>
        set((state) => ({
          grievances: [record, ...state.grievances.filter((existing) => existing.id !== record.id)],
        })),
      setWallet: (wallet) => set({ wallet }),
      setLoyalty: (loyalty) => set({ loyalty }),
      addTdrRequest: (request) =>
        set((state) => ({
          tdrRequests: [request, ...state.tdrRequests.filter((existing) => existing.id !== request.id)],
        })),
      toggleSavedPlace: (place) =>
        set((state) => {
          const exists = state.savedPlaces.some((p) => p.id === place.id);
          return {
            savedPlaces: exists
              ? state.savedPlaces.filter((p) => p.id !== place.id)
              : [place, ...state.savedPlaces],
          };
        }),
      addEnquiry: (record) =>
        set((state) => ({
          enquiries: [record, ...state.enquiries.filter((existing) => existing.id !== record.id)].slice(0, 20),
        })),
      setSimpleMode: (simpleMode) => set({ simpleMode }),
      completeOnboarding: () => set({ hasSeenOnboarding: true }),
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
        selectedTrain: state.selectedTrain,
        draft: state.draft,
        savedPassengers: state.savedPassengers,
        foodCart: state.foodCart,
        serviceRequests: state.serviceRequests,
        assistant: state.assistant,
        wakeUpAlerts: state.wakeUpAlerts,
        pnrLookups: state.pnrLookups,
        grievances: state.grievances,
        wallet: state.wallet,
        loyalty: state.loyalty,
        tdrRequests: state.tdrRequests,
        savedPlaces: state.savedPlaces,
        enquiries: state.enquiries,
        simpleMode: state.simpleMode,
        hasSeenOnboarding: state.hasSeenOnboarding,
        decisions: state.decisions,
      }),
    },
  ),
);
