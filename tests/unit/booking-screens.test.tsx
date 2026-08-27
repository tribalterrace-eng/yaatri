import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({ useRouter: () => ({ push }) }));
vi.mock('next/image', () => ({ default: ({ alt }: { alt: string }) => <span aria-label={alt} /> }));

import { PassengersForm } from '@/app/book/[draftId]/passengers/PassengersForm';
import { TrainDetail } from '@/app/train/[trainId]/TrainDetail';
import type { BookingDraft } from '@/domain/booking/types';
import { demoId, formatINR, iso } from '@/domain/shared/primitives';
import { getTrain, quoteFor, searchJourneys } from '@/domain/rail/service';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

const draft: BookingDraft = {
  id: demoId('draft', 'booking-screen'),
  state: 'DRAFT',
  selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
  trainId: demoId('train', '12951'),
  passengers: [],
  boardingPoint: 'BCT',
  contactMobileMasked: '',
  quote: null,
  createdAt: iso('2026-08-24T14:30:00+05:30'),
  updatedAt: iso('2026-08-24T14:30:00+05:30'),
};

describe('PassengersForm', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession(),
      draft,
      savedPassengers: [],
      demoJourneyActive: false,
    });
  });

  it('keeps a valid name when an invalid mobile number is announced', () => {
    render(<PassengersForm draftId={draft.id} />);

    fireEvent.change(screen.getByLabelText(/Passenger name/), { target: { value: 'Asha Demo' } });
    fireEvent.change(screen.getByLabelText(/Mobile number/), { target: { value: '12' } });
    fireEvent.click(screen.getByRole('button', { name: 'Continue to review' }));

    expect(screen.getByLabelText(/Passenger name/)).toHaveValue('Asha Demo');
    expect(screen.getByRole('alert')).toHaveTextContent('Enter a valid 10-digit mobile number');
  });
});

import { PaymentForm } from '@/app/book/[draftId]/pay/PaymentForm';

describe('PaymentForm — recordBooking commitment', () => {
  const quotedDraft: BookingDraft = {
    ...draft,
    state: 'QUOTED',
    quote: quoteFor({ trainId: draft.trainId, selection: draft.selection }, freshSession('happy_path_confirmed')),
    passengers: [
      {
        id: demoId('passenger', '1'),
        name: 'Asha Demo',
        age: 28,
        gender: 'female',
        berthPreference: 'lower',
        nationality: 'IN',
        isInfant: false,
      },
    ],
  };

  afterEach(() => {
    vi.useRealTimers();
  });

  it('shows a processing state and commits only one booking for repeated payment activation', () => {
    vi.useFakeTimers();
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      draft: quotedDraft,
      savedPassengers: [],
      demoJourneyActive: false,
    });
    const recordBooking = vi.spyOn(useSessionStore.getState(), 'recordBooking');

    render(<PaymentForm draftId={quotedDraft.id} />);
    const pay = screen.getByRole('button', { name: /^Pay/i });
    fireEvent.click(pay);
    fireEvent.click(pay);

    expect(screen.getByRole('status')).toHaveTextContent('Processing this simulated payment');
    expect(screen.getByRole('status')).not.toHaveTextContent(/IRCTC iPAY/i);
    expect(screen.getByRole('button', { name: 'Processing payment' })).toBeDisabled();
    expect(useSessionStore.getState().demoJourneyActive).toBe(false);

    act(() => {
      vi.advanceTimersByTime(300);
    });

    expect(recordBooking).toHaveBeenCalledTimes(1);
    expect(useSessionStore.getState().session.bookingState).toBe('CONFIRMED');
    expect(screen.getByRole('heading', { name: 'Booking confirmed' })).toBeInTheDocument();
  });

  it('commits booking to session store on success and activates demo journey', () => {
    vi.useFakeTimers();
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      draft: quotedDraft,
      savedPassengers: [],
      demoJourneyActive: false,
    });

    render(<PaymentForm draftId={quotedDraft.id} />);
    expect(useSessionStore.getState().demoJourneyActive).toBe(false);

    fireEvent.click(screen.getByRole('button', { name: /^Pay/i }));
    act(() => {
      vi.advanceTimersByTime(300);
    });

    const state = useSessionStore.getState();
    expect(state.demoJourneyActive).toBe(true);
    expect(state.session.bookingState).toBe('CONFIRMED');
    expect(state.session.bookingId).toBe('demo_booking_12951');

    expect(screen.getByRole('heading', { name: 'Booking confirmed' })).toBeInTheDocument();
    expect(screen.getByText('Your simulated ticket is ready.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'View ticket' }));
    expect(push).toHaveBeenCalledWith('/journey');
  });

  it('does not record booking on failed payment and preserves demoJourneyActive: false', () => {
    vi.useFakeTimers();
    useSessionStore.setState({
      session: { ...freshSession('payment_failed_retry_success'), clockMin: 0 },
      draft: quotedDraft,
      savedPassengers: [],
      demoJourneyActive: false,
    });

    render(<PaymentForm draftId={quotedDraft.id} />);

    fireEvent.click(screen.getByRole('button', { name: /^Pay/i }));
    act(() => {
      vi.advanceTimersByTime(300);
    });

    const state = useSessionStore.getState();
    expect(state.demoJourneyActive).toBe(false);
    expect(state.session.bookingState).toBe(null);
    expect(screen.getByRole('heading', { name: 'Payment did not complete' })).toBeInTheDocument();
  });

  it('does not record booking on lost inventory and preserves demoJourneyActive: false', () => {
    vi.useFakeTimers();
    useSessionStore.setState({
      session: freshSession('tatkal_inventory_lost'),
      draft: quotedDraft,
      savedPassengers: [],
      demoJourneyActive: false,
    });

    render(<PaymentForm draftId={quotedDraft.id} />);

    fireEvent.click(screen.getByRole('button', { name: /^Pay/i }));
    act(() => {
      vi.advanceTimersByTime(300);
    });

    const state = useSessionStore.getState();
    expect(state.demoJourneyActive).toBe(false);
    expect(state.session.bookingState).toBe(null);
    expect(screen.getByRole('heading', { name: 'This berth is no longer available' })).toBeInTheDocument();
  });

  it('does not expose a Pay action after the fare quote has expired', () => {
    const expiredDraft: BookingDraft = {
      ...quotedDraft,
      quote: { ...quotedDraft.quote!, expiresAt: iso('2020-01-01T00:00:00+05:30') },
    };
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      draft: expiredDraft,
      savedPassengers: [],
      demoJourneyActive: false,
    });

    render(<PaymentForm draftId={expiredDraft.id} />);

    expect(screen.getByText('Payment cannot start yet')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^Pay/i })).not.toBeInTheDocument();
  });
});

describe('TrainDetail booking entry', () => {
  it('preserves the search while class and quota choices refresh the shown fare', async () => {
    const selection = { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A' as const, quota: 'GN' as const, passengers: 1 };
    const session = freshSession();
    const train = getTrain('demo_train_12951')!;
    vi.stubGlobal('fetch', vi.fn((url, init) => {
      const body = JSON.parse(String(init?.body));
      if (url === '/api/quotes') {
        return Promise.resolve({ ok: true, json: async () => ({ ok: true, data: quoteFor({ trainId: body.trainId, selection: body.selection }, session) }) });
      }
      return Promise.resolve({ ok: true, json: async () => ({ ok: true, data: searchJourneys(body, session) }) });
    }));
    useSessionStore.setState({ session, draft: null, savedPassengers: [], searchSelection: selection });

    render(<TrainDetail train={train} />);
    await screen.findByRole('button', { name: 'Book this train' });

    fireEvent.click(within(screen.getByRole('group', { name: 'Class' })).getByRole('button', { name: '2A' }));
    fireEvent.click(within(screen.getByRole('group', { name: 'Quota' })).getByRole('button', { name: 'Tatkal' }));

    expect(useSessionStore.getState().searchSelection).toMatchObject({ from: 'BCT', to: 'NDLS', date: '2026-08-24', passengers: 1, trainClass: '2A', quota: 'TQ' });
    expect(screen.getByRole('button', { name: '2A' })).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Tatkal' })).toHaveAttribute('aria-pressed', 'true');
    const selectedQuote = quoteFor({ trainId: train.id, selection: { ...selection, trainClass: '2A', quota: 'TQ' } }, session);
    await waitFor(() => expect(screen.getByText(formatINR(selectedQuote.totalP))).toBeInTheDocument());
  });

  it('creates a persisted quoted draft and enters its passenger route', async () => {
    const selection = { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A' as const, quota: 'GN' as const, passengers: 1 };
    const session = freshSession();
    const train = getTrain('demo_train_12951')!;
    const results = searchJourneys(selection, session);
    const quote = quoteFor({ trainId: train.id, selection }, session);
    vi.stubGlobal('fetch', vi.fn()
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, data: results }) })
      .mockResolvedValueOnce({ ok: true, json: async () => ({ ok: true, data: quote }) }));
    useSessionStore.setState({ session, draft: null, savedPassengers: [], searchSelection: selection });

    render(<TrainDetail train={train} />);
    fireEvent.click(await screen.findByRole('button', { name: 'Book this train' }));

    expect(useSessionStore.getState().draft).toMatchObject({ trainId: train.id, quote, state: 'QUOTED' });
    expect(push).toHaveBeenCalledWith(`/book/${useSessionStore.getState().draft!.id}/passengers`);
  });
});
