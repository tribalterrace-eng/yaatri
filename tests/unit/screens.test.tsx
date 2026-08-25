import type { ImgHTMLAttributes } from 'react';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/image', () => ({ default: ({ alt }: ImgHTMLAttributes<HTMLImageElement>) => <span aria-label={alt} /> }));

import LandingPage from '@/app/page';
import HomePage from '@/app/home/page';
import PlanPage from '@/app/plan/page';
import ComparePage from '@/app/plan/results/page';
import { TrainDetail } from '@/app/train/[trainId]/TrainDetail';
import { getTrain, quoteFor, searchJourneys } from '@/domain/rail/service';
import { useSessionStore } from '@/store/session';
import { freshSession } from '@/mocks/scenarios/types';

const searchSelection = { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A' as const, quota: 'GN' as const, passengers: 1 };
const response = (data: unknown, ok = true) => ({ ok, json: async () => ({ ok, data }) }) as Response;

describe('screen behavior', () => {
  beforeEach(() => {
    push.mockReset();
    vi.unstubAllGlobals();
    useSessionStore.setState({ session: freshSession(), demoJourneyActive: false, recentSearches: [], searchSelection, hasSeenOnboarding: true });
  });

  it('landing starts a fresh no-journey session before navigation', () => {
    useSessionStore.getState().setScenario('offline_ticket');
    useSessionStore.getState().advanceClock(30);
    render(<LandingPage />);
    fireEvent.click(screen.getByRole('button', { name: 'Continue as demo' }));
    expect(useSessionStore.getState().session.clockMin).toBe(0);
    expect(useSessionStore.getState().demoJourneyActive).toBe(false);
    expect(push).toHaveBeenCalledWith('/home');
  });

  it('home renders completed refund truth and shared availability grammar', () => {
    useSessionStore.getState().setScenario('partial_cancel_refund');
    useSessionStore.getState().advanceClock(180);
    render(<HomePage />);
    expect(screen.getByText(/Journey completed/)).toBeInTheDocument();
    expect(screen.getByText('Refund update')).toBeInTheDocument();
    expect(screen.getByText('Confirmed. You have a berth.')).toBeInTheDocument();
  });

  it('uses the selected scenario delay rather than a hard-coded journey delay', () => {
    useSessionStore.getState().setScenario('train_delayed_platform_unconfirmed');
    render(<HomePage />);
    expect(screen.getByText(/47 minutes late/)).toBeInTheDocument();
  });

  it('gives the no-journey Home state a modern railway visual and one planning action', () => {
    render(<HomePage />);

    expect(screen.getByLabelText('A passenger beside a modern train at a sunlit platform')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Plan a journey' })).toBeInTheDocument();
  });

  it('persists plan edits immediately, including validation errors, and exposes async combobox semantics', async () => {
    const fetchMock = vi.fn().mockResolvedValue(response([{ id: 'station_bct', code: 'BCT', name: 'Mumbai Central', nameHi: 'मुंबई सेंट्रल', city: 'Mumbai' }]));
    vi.stubGlobal('fetch', fetchMock);
    render(<PlanPage />);

    const from = screen.getByRole('combobox', { name: /From/ });
    fireEvent.focus(from);
    fireEvent.change(from, { target: { value: 'MUM' } });
    expect(useSessionStore.getState().searchSelection.from).toBe('MUM');
    expect(from).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getByText('Loading station suggestions…')).toBeInTheDocument();
    expect(await screen.findByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: /Mumbai Central/i })).toBeInTheDocument();

    fireEvent.change(screen.getByRole('combobox', { name: /To/ }), { target: { value: 'MUM' } });
    fireEvent.click(screen.getByRole('button', { name: 'Search trains' }));
    expect(screen.getAllByRole('alert')[0]).toHaveTextContent('Choose two different stations');
    expect(useSessionStore.getState().searchSelection.to).toBe('MUM');
    fireEvent.change(screen.getByRole('combobox', { name: /To/ }), { target: { value: 'NDLS' } });
    fireEvent.click(screen.getByRole('button', { name: /Swap origin and destination/i }));
    expect(useSessionStore.getState().searchSelection).toMatchObject({ from: 'NDLS', to: 'MUM' });
  });

  it('retries a failed compare request with a fresh attempt and preserves selection', async () => {
    const session = freshSession();
    const results = searchJourneys(searchSelection, session);
    const fetchMock = vi.fn().mockRejectedValueOnce(new Error('offline')).mockResolvedValueOnce(response(results));
    vi.stubGlobal('fetch', fetchMock);
    useSessionStore.setState({ session, searchSelection });
    render(<ComparePage />);

    expect(await screen.findByText('We could not load trains')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: new RegExp(`${results.length} trains`) })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(useSessionStore.getState().searchSelection).toEqual(searchSelection);
  });

  it('withholds booking while train decision data is unavailable, then retries to render availability and fare data', async () => {
    const session = freshSession();
    const train = getTrain('demo_train_12951')!;
    const results = searchJourneys(searchSelection, session);
    const quote = quoteFor({ trainId: train.id, selection: searchSelection }, session);
    const fetchMock = vi.fn()
      .mockRejectedValueOnce(new Error('search unavailable'))
      .mockRejectedValueOnce(new Error('quote unavailable'))
      .mockResolvedValueOnce(response(results))
      .mockResolvedValueOnce(response(quote));
    vi.stubGlobal('fetch', fetchMock);
    useSessionStore.setState({ session, searchSelection });
    render(<TrainDetail train={train} />);

    expect(await screen.findByText('Train details are unavailable')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Book this train' })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    await waitFor(() => expect(screen.getByText('Fare breakdown')).toBeInTheDocument());
    expect(screen.getByText(/Dep 16:50/)).toBeInTheDocument();
    expect(await screen.findByText('Base fare')).toBeInTheDocument();
    expect(screen.getByText('Confirmed. You have a berth.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Book this train' })).toBeInTheDocument();
  });
});
