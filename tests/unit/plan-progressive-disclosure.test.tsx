import { fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import PlanPage from '@/app/plan/page';
import en from '@/i18n/en.json';
import { addDaysToDate } from '@/domain/rail/arp';
import type { SearchSelection } from '@/domain/rail/types';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));

const NOW = new Date('2026-08-25T10:00:00+05:30');
const TODAY = '2026-08-25';

const BASE_SEARCH: SearchSelection = {
  from: 'BCT',
  to: 'NDLS',
  date: TODAY,
  trainClass: '3A',
  quota: 'GN',
  passengers: 1,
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

describe('Plan page — progressive disclosure (Part 2)', () => {
  beforeEach(() => {
    push.mockReset();
  });

  it('hides Travellers and Travel preferences until the route and date are valid, then reveals them', () => {
    setStore({ from: 'BCT', to: 'BCT' }); // same station: route invalid
    render(<PlanPage now={NOW} />);

    expect(screen.queryByText('Travellers')).not.toBeInTheDocument();
    expect(screen.queryByText('Travel preferences')).not.toBeInTheDocument();
    expect(screen.queryByLabelText(en['plan.passengers'])).not.toBeInTheDocument();

    fireEvent.change(screen.getByRole('combobox', { name: /To/ }), { target: { value: 'NDLS' } });

    expect(screen.getByText('Travellers')).toBeInTheDocument();
    expect(screen.getByText('Travel preferences')).toBeInTheDocument();
    expect(screen.getByLabelText(en['plan.passengers'])).toBeInTheDocument();
  });

  it('keeps both station inputs and the icon-only swap control in one labelled route object', () => {
    setStore({ from: 'BCT', to: 'NDLS' });
    render(<PlanPage now={NOW} />);

    const route = screen.getByRole('group', { name: 'Journey route' });
    const swap = within(route).getByRole('button', { name: 'Swap origin and destination' });

    expect(within(route).getByRole('combobox', { name: en['plan.from'] })).toHaveValue('BCT');
    expect(within(route).getByRole('combobox', { name: en['plan.to'] })).toHaveValue('NDLS');
    expect(swap).toHaveClass('h-11', 'w-11');
    expect(swap).toHaveTextContent('');

    fireEvent.click(swap);
    expect(useSessionStore.getState().searchSelection).toMatchObject({ from: 'NDLS', to: 'BCT' });
  });

  it('keeps the desktop planning workspace bounded with an 8/4 planning and context split', () => {
    setStore();
    const { container } = render(<PlanPage now={NOW} />);
    const form = container.querySelector('form');

    expect(container.firstElementChild).toHaveClass('max-w-7xl');
    expect(form).toBeInTheDocument();
    expect(form?.parentElement).toHaveClass('lg:col-span-8');
    expect(screen.getByRole('complementary', { name: 'Route and booking guidance' })).toHaveClass('lg:col-span-4');
  });

  it('shows all class choices immediately while retaining the currently selected class and quota', () => {
    setStore({ trainClass: '1A', quota: 'TQ' });
    render(<PlanPage now={NOW} />);

    const toggle = screen.getByRole('button', { name: /travel preferences/i });
    expect(toggle).toHaveAttribute('aria-expanded', 'true');
    expect(toggle).toHaveTextContent('Class 1A');
    expect(toggle).toHaveTextContent('Tatkal');

    const classGroup = screen.getByRole('group', { name: en['plan.class'] });
    for (const trainClass of ['SL', '3A', '2A', '1A', 'CC', 'EC']) {
      expect(within(classGroup).getByText(trainClass)).toBeInTheDocument();
    }
    expect(screen.getByRole('group', { name: en['plan.quota'] })).toBeInTheDocument();
  });

  it('shows only the selected class/quota explanation, and it updates live', () => {
    setStore({ trainClass: 'SL', quota: 'GN' });
    render(<PlanPage now={NOW} />);

    expect(screen.getByText(/Sleeper — non-AC berths/)).toBeInTheDocument();
    expect(screen.getByText(/default quota/i)).toBeInTheDocument();
    // Not every quota's description is dumped at once.
    expect(screen.queryByText(/Tatkal opening times/i)).not.toBeInTheDocument();

    const quotaGroup = screen.getByRole('group', { name: en['plan.quota'] });
    fireEvent.click(within(quotaGroup).getByText(en['plan.quotaTQ']));

    expect(screen.getByText(/Tatkal opening times/i)).toBeInTheDocument();
    expect(screen.queryByText(/default quota/i)).not.toBeInTheDocument();
  });

  it('every disclosure toggle is keyboard-activatable and exposes aria-expanded/aria-controls', async () => {
    const user = userEvent.setup();
    setStore();
    render(<PlanPage now={NOW} />);

    const journeyToggle = screen.getByRole('button', { name: /more journey types/i });
    expect(journeyToggle).toHaveAttribute('aria-controls', 'journey-type-panel');
    expect(journeyToggle).toHaveAttribute('aria-expanded', 'false');
    journeyToggle.focus();
    await user.keyboard('{Enter}');
    expect(journeyToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('tab', { name: 'One Way' })).toBeInTheDocument();

    const prefsToggle = screen.getByRole('button', { name: /travel preferences/i });
    expect(prefsToggle).toHaveAttribute('aria-controls', 'travel-preferences-panel');
    expect(prefsToggle).toHaveAttribute('aria-expanded', 'true');
    prefsToggle.focus();
    await user.keyboard('{Enter}');
    expect(prefsToggle).toHaveAttribute('aria-expanded', 'false');
    await user.keyboard('{Enter}');
    expect(prefsToggle).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByRole('group', { name: en['plan.class'] })).toBeInTheDocument();
  });

  it('every disclosure control clears the 44px accessible touch-target floor', () => {
    setStore();
    render(<PlanPage now={NOW} />);

    for (const name of [/more journey types/i, /travel preferences/i]) {
      const toggle = screen.getByRole('button', { name });
      expect(toggle.className).toMatch(/\bmin-h-11\b/);
    }
    // TripTypeTabs regression: it used to ship a 40px (min-h-10) touch target.
    fireEvent.click(screen.getByRole('button', { name: /more journey types/i }));
    for (const tab of screen.getAllByRole('tab')) {
      expect(tab.className).toMatch(/\bmin-h-11\b/);
      expect(tab.className).not.toMatch(/\bmin-h-10\b/);
    }
  });

  it('preserves passengers, class and quota when disclosures are collapsed and reopened', () => {
    setStore();
    render(<PlanPage now={NOW} />);

    fireEvent.change(screen.getByLabelText(en['plan.passengers']), { target: { value: '4' } });

    const classGroup = screen.getByRole('group', { name: en['plan.class'] });
    fireEvent.click(within(classGroup).getByText('2A'));
    fireEvent.click(screen.getByRole('button', { name: /travel preferences/i })); // collapse

    expect(screen.getByRole('button', { name: /travel preferences/i })).toHaveTextContent('Class 2A');
    expect((screen.getByLabelText(en['plan.passengers']) as HTMLSelectElement).value).toBe('4');

    // Opening and closing "More journey types" does not disturb any of it.
    fireEvent.click(screen.getByRole('button', { name: /more journey types/i }));
    fireEvent.click(screen.getByRole('button', { name: /more journey types/i }));

    expect(screen.getByRole('button', { name: /travel preferences/i })).toHaveTextContent('Class 2A');
    expect((screen.getByLabelText(en['plan.passengers']) as HTMLSelectElement).value).toBe('4');
    expect(useSessionStore.getState().searchSelection).toMatchObject({ trainClass: '2A', passengers: 4 });
  });

  it('keeps Return fully reachable and functional behind "More journey types"', () => {
    setStore({ from: 'BCT', to: 'NDLS', date: TODAY });
    render(<PlanPage now={NOW} />);

    fireEvent.click(screen.getByRole('button', { name: /more journey types/i }));
    fireEvent.click(screen.getByRole('tab', { name: 'Return' }));
    expect(screen.getByText('Return date')).toBeInTheDocument();

    const returnDates = screen.getAllByRole('group', { name: 'Return date' });
    const validReturn = within(returnDates[0]).getAllByRole('button').find((b) => b.getAttribute('aria-disabled') !== 'true' && !b.hasAttribute('disabled'));
    expect(validReturn).toBeTruthy();
    fireEvent.click(validReturn!);

    fireEvent.click(screen.getByRole('button', { name: 'Search trains' }));
    expect(push).toHaveBeenCalledWith('/plan/results');
    expect(useSessionStore.getState().searchSelection.tripType).toBe('return');
    expect(useSessionStore.getState().searchSelection.returnDate).not.toBeNull();
  });

  it('keeps Multi City fully reachable and functional behind "More journey types"', () => {
    setStore({
      tripType: 'multi-city',
      legs: [
        { from: 'BCT', to: 'ADI', date: addDaysToDate(TODAY, 2) },
        { from: 'ADI', to: 'JP', date: addDaysToDate(TODAY, 4) },
      ],
    });
    render(<PlanPage now={NOW} />);

    expect(screen.getByText('Journey Legs (2/3)')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Search trains' }));
    expect(push).toHaveBeenCalledWith('/plan/results');
  });

  it('exposes exactly one primary action on the page', () => {
    setStore();
    render(<PlanPage now={NOW} />);

    const primaryButtons = screen
      .getAllByRole('button')
      .filter(
        (button) =>
          button.className.includes('bg-gradient-primary') && button.className.includes('text-white'),
      );

    expect(primaryButtons).toHaveLength(1);
    expect(primaryButtons[0]).toHaveTextContent(en['action.search']);
    expect(primaryButtons[0]).toHaveAttribute('type', 'submit');
  });

  it('never re-introduces the removed marketing content', () => {
    setStore();
    const { container } = render(<PlanPage now={NOW} />);

    expect(screen.queryByText('Popular Corridors')).not.toBeInTheDocument();
    expect(screen.queryByText('Quota codes in this prototype')).not.toBeInTheDocument();
    expect(screen.queryByText(/Fares in this prototype/)).not.toBeInTheDocument();
    expect(container.querySelector('img[src*="vande_bharat"]')).not.toBeInTheDocument();
    expect(container.querySelector('img')).not.toBeInTheDocument();
  });

  it('shows a Stage 4 consequence preview before Search once the route and date are valid, and it names the simulated-data boundary', () => {
    setStore({ from: 'BCT', to: 'NDLS', date: TODAY });
    render(<PlanPage now={NOW} />);

    const summaries = screen.getAllByLabelText('Search summary');
    expect(summaries.length).toBeGreaterThan(0);
    for (const summary of summaries) {
      expect(within(summary).getByText(/Bookable through/)).toBeInTheDocument();
      expect(within(summary).getByText(/not affiliated with, endorsed by, or connected to Indian Railways or IRCTC/)).toBeInTheDocument();
    }
  });

  it('splits the consequence preview responsively: inline copy is mobile-only, the side-panel copy is desktop-only', () => {
    setStore({ from: 'BCT', to: 'NDLS', date: TODAY });
    render(<PlanPage now={NOW} />);

    const summaries = screen.getAllByLabelText('Search summary');
    expect(summaries).toHaveLength(2);
    // Responsive split may live on the preview's own root class or on its
    // immediate wrapper, depending on which placement it is.
    const classes = summaries.map((el) => `${el.className} ${el.parentElement?.className ?? ''}`);
    expect(classes.some((c) => c.includes('lg:hidden'))).toBe(true);
    expect(classes.some((c) => c.includes('hidden') && c.includes('lg:flex'))).toBe(true);
  });
});
