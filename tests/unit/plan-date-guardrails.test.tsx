import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import PlanPage from '@/app/plan/page';
import {
  resolveSafeSearchSelection,
  validateDepartureDate,
  validateLegs,
  validateReturnDate,
} from '@/components/plan/searchValidation';
import { addDaysToDate, calculateDateEligibility } from '@/domain/rail/arp';
import type { SearchSelection } from '@/domain/rail/types';
import en from '@/i18n/en.json';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore, type SessionStore } from '@/store/session';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

// Fixed "now" for every test — 2026-08-25 in IST, matching the app's stated
// current date. Never real wall-clock time (see task brief).
const NOW = new Date('2026-08-25T10:00:00+05:30');
const NOW_BEFORE_OPEN = new Date('2026-08-25T07:30:00+05:30');
const TODAY = '2026-08-25';

const BASE_SEARCH: SearchSelection = {
  from: 'BCT',
  to: 'NDLS',
  date: TODAY,
  trainClass: '3A',
  quota: 'GN',
  passengers: 2,
  tripType: 'one-way',
  returnDate: null,
  legs: [],
};

function setStore(overrides: Partial<SearchSelection> = {}, extra: Record<string, unknown> = {}) {
  useSessionStore.setState({
    session: freshSession('happy_path_confirmed'),
    searchSelection: { ...BASE_SEARCH, ...overrides },
    recentSearches: [],
    selectedTrain: null,
    ...extra,
  });
}

// Mirrors plan/page.tsx's own (unexported) `longDate` formatting exactly, so
// tests can assert on the "Your route" panel without depending on it.
function longDate(dateStr: string): string {
  const [y, m, d] = dateStr.split('-').map(Number);
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  return `${d} ${months[m - 1]} ${y}`;
}

/**
 * The real zustand/persist middleware hydrates synchronously from jsdom's
 * (synchronous) localStorage, so by the time any test's `render()` runs,
 * `useSessionStore.persist.hasHydrated()` is already `true` — there is no
 * window in a single-threaded, synchronous storage backend where a real
 * hydration is genuinely still in flight when a component mounts.
 *
 * To exercise plan/page.tsx's post-mount hydration-adoption path — the exact
 * "server/first-client-render shows the pre-hydration default, rehydration
 * lands slightly later" race the bug report describes — this stubs the two
 * public rehydration hooks the page consumes (`hasHydrated`/
 * `onFinishHydration`, per the task brief) so the test controls precisely
 * when "hydration finishes" relative to mount, instead of depending on
 * storage timing this environment can't reproduce.
 */
function mockPendingHydration(): { finish: (state: SessionStore) => void; restore: () => void } {
  let finishCallback: ((state: SessionStore) => void) | undefined;
  const hasHydratedSpy = vi.spyOn(useSessionStore.persist, 'hasHydrated').mockReturnValue(false);
  const onFinishSpy = vi.spyOn(useSessionStore.persist, 'onFinishHydration').mockImplementation((cb) => {
    finishCallback = cb;
    return () => {
      finishCallback = undefined;
    };
  });
  return {
    finish: (state) => {
      if (!finishCallback) throw new Error('PlanPage never registered an onFinishHydration listener');
      finishCallback(state);
    },
    restore: () => {
      hasHydratedSpy.mockRestore();
      onFinishSpy.mockRestore();
    },
  };
}

describe('searchValidation helpers (Part 1) — the Plan page glue over the ARP domain', () => {
  it('resolveSafeSearchSelection leaves an already-valid selection untouched', () => {
    const resolved = resolveSafeSearchSelection(BASE_SEARCH, NOW);
    expect(resolved.wasCorrected).toBe(false);
    expect(resolved.selection).toBe(BASE_SEARCH);
  });

  it('resolveSafeSearchSelection corrects a stale date to current IST via the ARP domain, preserving everything else', () => {
    const stale: SearchSelection = { ...BASE_SEARCH, date: '2020-01-01', trainClass: '1A', quota: 'SS', passengers: 4 };
    const resolved = resolveSafeSearchSelection(stale, NOW);

    expect(resolved.wasCorrected).toBe(true);
    expect(resolved.reason).toBe('Past dates cannot be booked');
    // Derived from the ARP domain's own notion of "today" — not a hardcoded string.
    expect(resolved.selection.date).toBe(calculateDateEligibility({ now: NOW }).minJourneyDate);
    expect(resolved.selection).toMatchObject({
      from: 'BCT', to: 'NDLS', trainClass: '1A', quota: 'SS', passengers: 4, date: TODAY,
    });
  });

  it('validates a train-specific shorter ARP window', () => {
    const day45 = addDaysToDate(TODAY, 45);
    const result = validateDepartureDate({ date: day45, originStation: 'BCT', quota: 'GN', trainNumber: '12015', now: NOW });
    expect(result.allowed).toBe(false);
    expect(result.eligibility.maxDays).toBe(30);
    expect(result.reason).toContain('shorter (30 days)');
  });

  it('validates the extended Foreign Tourist (FT) quota window', () => {
    const day200 = addDaysToDate(TODAY, 200);
    const result = validateDepartureDate({ date: day200, originStation: 'BCT', quota: 'FT', now: NOW });
    expect(result.allowed).toBe(true);
    expect(result.eligibility.maxDays).toBe(365);
    expect(result.eligibility.ruleCode).toBe('FOREIGN_TOURIST_365_DAYS');
  });

  it('opening day is blocked before 08:00 IST and allowed after, through the same helper the page submits with', () => {
    const openingDay = addDaysToDate(TODAY, 60);
    const before = validateDepartureDate({ date: openingDay, originStation: 'BCT', quota: 'GN', now: NOW_BEFORE_OPEN });
    expect(before.allowed).toBe(false);
    expect(before.reason).toContain('Opens at 08:00 IST');

    const after = validateDepartureDate({ date: openingDay, originStation: 'BCT', quota: 'GN', now: NOW });
    expect(after.allowed).toBe(true);
  });

  it('rejects a return date on or before the departure date', () => {
    const result = validateReturnDate({ returnDate: TODAY, departureDate: TODAY, originStation: 'NDLS', quota: 'GN', now: NOW });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBe('Return date must be after the departure date');
  });

  it('accepts a return date after departure and within its own ARP window', () => {
    const result = validateReturnDate({
      returnDate: addDaysToDate(TODAY, 3),
      departureDate: TODAY,
      originStation: 'NDLS',
      quota: 'GN',
      now: NOW,
    });
    expect(result.allowed).toBe(true);
  });

  it('rejects a multi-city leg that runs earlier than the leg before it', () => {
    const legs = [
      { from: 'BCT', to: 'ADI', date: addDaysToDate(TODAY, 5) },
      { from: 'ADI', to: 'JP', date: addDaysToDate(TODAY, 2) }, // before leg 0 — out of order
    ];
    const result = validateLegs(legs, 'GN', NOW);
    expect(result.allowed).toBe(false);
    expect(result.firstInvalidIndex).toBe(1);
    expect(result.reasons[1]).toMatch(/on or after leg 1's date/);
  });

  it('accepts chronologically ordered multi-city legs', () => {
    const legs = [
      { from: 'BCT', to: 'ADI', date: addDaysToDate(TODAY, 2) },
      { from: 'ADI', to: 'JP', date: addDaysToDate(TODAY, 4) },
      { from: 'JP', to: 'NDLS', date: addDaysToDate(TODAY, 4) }, // same day is fine
    ];
    const result = validateLegs(legs, 'GN', NOW);
    expect(result.allowed).toBe(true);
    expect(result.reasons).toEqual([null, null, null]);
  });
});

describe('Plan page — date guardrails at every entry point (Part 1)', () => {
  beforeEach(() => {
    push.mockReset();
  });

  it('never persists a frozen literal for a fresh session: the store default tracks the injected "now"', async () => {
    vi.useFakeTimers();
    try {
      vi.setSystemTime(new Date('2026-11-05T09:00:00+05:30'));
      vi.resetModules();
      const fresh = await import('@/store/session');
      expect(fresh.useSessionStore.getState().searchSelection.date).toBe('2026-11-05');
    } finally {
      vi.useRealTimers();
    }
  });

  it('corrects a stale persisted date on load, preserves every other field, and tells the passenger plainly', () => {
    setStore({ date: '2026-08-20', trainClass: '2A', quota: 'SS', passengers: 3 });
    render(<PlanPage now={NOW} />);

    expect(screen.getByRole('status')).toHaveTextContent(/no longer bookable/i);
    expect(useSessionStore.getState().searchSelection).toMatchObject({
      from: 'BCT', to: 'NDLS', trainClass: '2A', quota: 'SS', passengers: 3, date: TODAY,
    });
  });

  it('shows no stale-date notice when the persisted date is still valid', () => {
    setStore({ date: TODAY });
    render(<PlanPage now={NOW} />);
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('restoring an expired recent search fixes only the date and preserves the rest', () => {
    setStore(
      { date: TODAY },
      {
        recentSearches: [
          { from: 'MAS', to: 'SBC', date: '2019-01-01', trainClass: 'CC', quota: 'GN', passengers: 1, tripType: 'one-way', returnDate: null, legs: [] },
        ],
      },
    );
    render(<PlanPage now={NOW} />);

    fireEvent.click(screen.getByRole('button', { name: /MAS.*SBC/ }));

    expect(screen.getByRole('status')).toHaveTextContent(/no longer bookable/i);
    expect(useSessionStore.getState().searchSelection).toMatchObject({
      from: 'MAS', to: 'SBC', trainClass: 'CC', quota: 'GN', passengers: 1, date: TODAY,
    });
  });

  it('disables a past date in the 5-day comparison strip with an accessible, non-colour reason', () => {
    setStore({ date: TODAY });
    render(<PlanPage now={NOW} />);

    // The strip spans today-2..today+2 (2026-08-23..2026-08-27); 23 Aug is past.
    const button = screen.getByRole('button', { name: /23 August.*unavailable.*Past dates cannot be booked/i });
    expect(button).toBeDisabled();
  });

  it('disables an out-of-window date in the 5-day strip once a train-specific shorter ARP applies', () => {
    const nearBoundary = addDaysToDate(TODAY, 29); // 30-day window ends the next day
    setStore({ date: nearBoundary }, { selectedTrain: { number: '12015', name: 'Ajmer Shatabdi' } });
    render(<PlanPage now={NOW} />);

    const outOfWindowDate = addDaysToDate(TODAY, 31); // one day beyond the 30-day window (day 30 itself is still bookable)
    const [, , dayNum] = outOfWindowDate.split('-');
    const button = screen.getByRole('button', { name: new RegExp(`${Number(dayNum)} September.*unavailable.*shorter \\(30 days\\)`, 'i') });
    expect(button).toBeDisabled();
  });

  it('blocks a form submission with an invalid date, shows an inline reason, moves focus to the date section, and preserves entered data', () => {
    // Valid under the standard 60-day rule, but beyond the 30-day window a
    // train-specific ARP would impose.
    setStore({ from: 'BCT', to: 'NDLS', date: addDaysToDate(TODAY, 35), trainClass: '2A', quota: 'GN', passengers: 2 });
    render(<PlanPage now={NOW} />);

    // Refine eligibility the way a train pick from results would (Part 1 §6):
    // this date was valid under the standard rule but is not under the
    // train's 30-day window — no click on a disabled cell was needed.
    act(() => {
      useSessionStore.setState({ selectedTrain: { number: '12015', name: 'Ajmer Shatabdi' } });
    });

    // Revalidated live, without a submit — the inline warning already shows.
    expect(screen.getByText(/is no longer bookable/i)).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Search trains' }));

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText(/Your journey date isn't bookable/i)).toBeInTheDocument();
    // Focus moves to the date section, per Part 1 §5.
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement?.textContent).toContain('Full Calendar & ARP Rules');
    // Nothing entered was lost.
    expect(useSessionStore.getState().searchSelection).toMatchObject({
      from: 'BCT', to: 'NDLS', trainClass: '2A', quota: 'GN', passengers: 2,
    });
  });

  it('proceeds to results on a valid submission', () => {
    setStore({ from: 'BCT', to: 'NDLS', date: TODAY });
    render(<PlanPage now={NOW} />);

    fireEvent.click(screen.getByRole('button', { name: 'Search trains' }));

    expect(push).toHaveBeenCalledWith('/plan/results');
    expect(useSessionStore.getState().searchSelection).toMatchObject({ from: 'BCT', to: 'NDLS', date: TODAY });
  });

  it('blocks submission of a return trip whose return date is not after departure', () => {
    // Saved as a return trip, so "More journey types" starts open — the tabs
    // are already visible without an extra click.
    setStore({ from: 'BCT', to: 'NDLS', date: TODAY, tripType: 'return', returnDate: TODAY });
    render(<PlanPage now={NOW} />);

    expect(screen.getByRole('tab', { name: 'Return', selected: true })).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Search trains' }));

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText(/Your return date isn't bookable/i)).toBeInTheDocument();
    // Focus moves to the return-date section.
    expect(document.activeElement).not.toBe(document.body);
    expect(document.activeElement?.textContent).toContain('Return date');
  });

  it('an opening-day date saved before it opens (before 08:00 IST) is corrected on load, with the reason surfaced', () => {
    const openingDay = addDaysToDate(TODAY, 60);
    setStore({ from: 'BCT', to: 'NDLS', date: openingDay });

    render(<PlanPage now={NOW_BEFORE_OPEN} />);

    expect(screen.getByRole('status')).toHaveTextContent(/Opens at 08:00 IST/i);
    expect(useSessionStore.getState().searchSelection.date).toBe(TODAY);
  });

  it('the same opening-day date needs no correction, and submits successfully, once past 08:00 IST', () => {
    const openingDay = addDaysToDate(TODAY, 60);
    setStore({ from: 'BCT', to: 'NDLS', date: openingDay });

    render(<PlanPage now={NOW} />);

    expect(screen.queryByRole('status')).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Search trains' }));
    expect(push).toHaveBeenCalledWith('/plan/results');
  });
});

describe('Plan page — multi-city ordering blocks submission (Part 1 §7)', () => {
  beforeEach(() => {
    push.mockReset();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('blocks a multi-city search whose legs are out of chronological order', () => {
    setStore({
      tripType: 'multi-city',
      legs: [
        { from: 'BCT', to: 'ADI', date: addDaysToDate(TODAY, 5) },
        { from: 'ADI', to: 'JP', date: addDaysToDate(TODAY, 2) },
      ],
    });
    render(<PlanPage now={NOW} />);

    fireEvent.click(screen.getByRole('button', { name: 'Search trains' }));

    expect(push).not.toHaveBeenCalled();
    expect(screen.getByText(/Leg 2 isn't bookable/i)).toBeInTheDocument();
  });
});

describe('Plan page — adopts searchSelection once zustand/persist finishes hydrating', () => {
  let hydration: ReturnType<typeof mockPendingHydration> | undefined;

  beforeEach(() => {
    push.mockReset();
  });

  afterEach(() => {
    hydration?.restore();
    hydration = undefined;
  });

  it('adopts a persisted VALID future date/class/passengers/route into the form once hydration finishes after mount', () => {
    // What the form shows before persistence has confirmed it hydrated —
    // this is what a pre-hydration first render is stuck with today.
    setStore(); // BASE_SEARCH: BCT -> NDLS, TODAY, 3A, GN, 2 passengers
    hydration = mockPendingHydration();

    render(<PlanPage now={NOW} />);

    // Still showing the pre-hydration default — hydration hasn't finished.
    expect((screen.getByRole('combobox', { name: /From/ }) as HTMLInputElement).value).toBe('BCT');
    expect((screen.getByLabelText(en['plan.passengers']) as HTMLSelectElement).value).toBe('2');

    const persisted: SearchSelection = {
      from: 'MAS',
      to: 'SBC',
      date: addDaysToDate(TODAY, 12),
      trainClass: '2A',
      quota: 'GN',
      passengers: 4,
      tripType: 'one-way',
      returnDate: null,
      legs: [],
    };

    act(() => {
      useSessionStore.setState({ searchSelection: persisted });
      hydration!.finish(useSessionStore.getState());
    });

    expect((screen.getByRole('combobox', { name: /From/ }) as HTMLInputElement).value).toBe('MAS');
    expect((screen.getByRole('combobox', { name: /To/ }) as HTMLInputElement).value).toBe('SBC');
    expect(screen.getByText(longDate(persisted.date))).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /travel preferences/i })).toHaveTextContent('Class 2A');
    expect((screen.getByLabelText(en['plan.passengers']) as HTMLSelectElement).value).toBe('4');
    // A still-bookable persisted date needs no correction and no notice.
    expect(screen.queryByRole('status')).not.toBeInTheDocument();
  });

  it('a persisted PAST date is corrected once hydration finishes: only the date moves, everything else is preserved, and the notice appears', () => {
    setStore();
    hydration = mockPendingHydration();

    render(<PlanPage now={NOW} />);

    const persisted: SearchSelection = {
      from: 'MAS',
      to: 'SBC',
      date: '2020-01-01',
      trainClass: '1A',
      quota: 'SS',
      passengers: 3,
      tripType: 'one-way',
      returnDate: null,
      legs: [],
    };

    act(() => {
      useSessionStore.setState({ searchSelection: persisted });
      hydration!.finish(useSessionStore.getState());
    });

    expect(screen.getByRole('status')).toHaveTextContent(/no longer bookable/i);
    expect(screen.getByRole('status')).toHaveTextContent('2020-01-01');
    expect(screen.getByText(longDate(TODAY))).toBeInTheDocument();
    expect((screen.getByRole('combobox', { name: /From/ }) as HTMLInputElement).value).toBe('MAS');
    expect((screen.getByRole('combobox', { name: /To/ }) as HTMLInputElement).value).toBe('SBC');
    expect(screen.getByRole('button', { name: /travel preferences/i })).toHaveTextContent('Class 1A');
    expect((screen.getByLabelText(en['plan.passengers']) as HTMLSelectElement).value).toBe('3');

    // The correction is written back so it survives the next reload too.
    expect(useSessionStore.getState().searchSelection).toMatchObject({
      from: 'MAS', to: 'SBC', trainClass: '1A', quota: 'SS', passengers: 3, date: TODAY,
    });
  });

  it('never clobbers a field the passenger already changed before hydration finished', () => {
    setStore(); // BASE_SEARCH: 3A, 2 passengers
    hydration = mockPendingHydration();

    render(<PlanPage now={NOW} />);

    // The passenger edits before the (still-pending) hydration resolves.
    fireEvent.change(screen.getByLabelText(en['plan.passengers']), { target: { value: '5' } });
    expect((screen.getByLabelText(en['plan.passengers']) as HTMLSelectElement).value).toBe('5');

    // Deliberately hand the finish callback a state object carrying a
    // *different* persisted selection than what's already shown, without
    // touching the live store — isolating "did the form re-adopt this" from
    // zustand's own last-write-wins merge semantics, which are out of this
    // page's control.
    const staleHydratedValue: SearchSelection = { ...BASE_SEARCH, trainClass: '1A', passengers: 6 };
    act(() => {
      hydration!.finish({ ...useSessionStore.getState(), searchSelection: staleHydratedValue });
    });

    // The user's own edit stands — hydration never overwrote it.
    expect((screen.getByLabelText(en['plan.passengers']) as HTMLSelectElement).value).toBe('5');
    expect(screen.getByRole('button', { name: /travel preferences/i })).toHaveTextContent('Class 3A');
    expect(useSessionStore.getState().searchSelection).toMatchObject({ passengers: 5, trainClass: '3A' });
  });
});
