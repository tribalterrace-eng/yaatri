import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
  useRouter: () => ({ push }),
}));

import { AssistantSheet } from '@/components/assistant';
import { AssistantLauncher } from '@/components/shell';
import AccountPage from '@/app/account/page';
import HowItScalesPage from '@/app/how-it-scales/page';
import TrustPage from '@/app/trust/page';
import type { BookingDraft } from '@/domain/booking/types';
import { demoId, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

// This suite has no vitest `globals: true`, so testing-library's automatic
// afterEach cleanup never registers — do it explicitly (see tests/unit/screens.test.tsx).
afterEach(cleanup);

const baseline = () => ({
  session: freshSession(),
  demoJourneyActive: true,
  draft: null,
  savedPassengers: [],
  foodCart: null,
  serviceRequests: [],
  assistant: null,
});

beforeEach(() => {
  push.mockReset();
  useSessionStore.setState(baseline());
});

describe('AssistantSheet — the five prepared questions', () => {
  it('renders exactly five deterministic prepared questions', () => {
    render(<AssistantSheet open onClose={() => {}} />);
    const group = screen.getByRole('group', { name: 'Prepared questions' });
    expect(within(group).getAllByRole('button')).toHaveLength(5);
  });

  // Task 6 checklist item 1: a failing test asserting the food question
  // produces a native navigation action, before AssistantSheet existed. It
  // failed at that point with "Cannot find module '@/components/assistant'"
  // — a missing-component failure, not an assertion failure. It now passes
  // against the real component and the real derived journey id, never a
  // hardcoded one (the plan's literal example id does not match what the
  // frozen `getDemoFrontendState` actually derives for a fresh session).
  it('"Khana order kar sakta hoon?" produces a native navigation action to the real journey\'s food screen', () => {
    const state = getDemoFrontendState(freshSession());
    if (state.kind !== 'ready') throw new Error('Expected a ready demo frontend state for the default session');
    const expectedJourneyId = state.activeJourney.id;

    render(<AssistantSheet open onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Khana order kar sakta hoon?' }));

    const link = screen.getByRole('link', { name: 'See food options' });
    expect(link).toHaveAttribute('href', `/journey/${expectedJourneyId}/food`);
  });

  it('answers with the real simulated delay and next stop, not an invented one', () => {
    useSessionStore.setState({ ...baseline(), session: freshSession('train_delayed_platform_unconfirmed') });
    render(<AssistantSheet open onClose={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mera train late hai kya?' }));

    expect(screen.getByText(/12951 is running 47 minutes late\. Next stop Mathura Jn, ETA 05:37\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'View live status' })).toBeInTheDocument();
  });

  it('the food answer reflects the real onboard cutoff once a session is onboard', () => {
    useSessionStore.setState({ ...baseline(), session: { ...freshSession('assistant_fallback'), clockMin: 100 } });
    render(<AssistantSheet open onClose={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Khana order kar sakta hoon?' }));

    expect(screen.getByText(/41 minutes bache hain/)).toBeInTheDocument();
  });

  it('the RAC question is informational only — no navigation action at all', () => {
    render(<AssistantSheet open onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'RAC ka matlab kya hai?' }));

    expect(screen.getByText('Aap board kar sakte hain. Chart banne tak berth badal sakti hai.')).toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });

  it('the payment question routes to recovery for the draft actually in progress, never a pay button', () => {
    const draft: BookingDraft = {
      id: demoId('draft', 'assistant-test'),
      state: 'PAYMENT_UNKNOWN',
      selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
      trainId: demoId('train', '12951'),
      passengers: [],
      boardingPoint: 'BCT',
      contactMobileMasked: '',
      quote: null,
      createdAt: iso('2026-08-24T14:30:00+05:30'),
      updatedAt: iso('2026-08-24T14:30:00+05:30'),
    };
    useSessionStore.setState({ ...baseline(), session: freshSession('payment_unknown_reconciled_confirmed'), draft });

    render(<AssistantSheet open onClose={() => {}} />);
    fireEvent.click(screen.getByRole('button', { name: 'Payment kat gaya ticket nahi bana.' }));

    expect(screen.getByText(/Dobara pay mat kijiye\./)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Check payment status' })).toHaveAttribute('href', `/book/${draft.id}/recovery`);
    // "Check payment status" is a read-only view action — the forbidden thing
    // is a control that would EXECUTE a payment, not one that mentions it.
    expect(screen.queryByRole('link', { name: /^pay( now)?$/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^pay( now)?$|confirm payment/i })).not.toBeInTheDocument();
  });

  it('the refund question shows the real refund amount and links to its timeline', () => {
    useSessionStore.setState({ ...baseline(), session: freshSession('partial_cancel_refund') });
    render(<AssistantSheet open onClose={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mera refund kahan hai?' }));

    expect(screen.getByText(/₹1,240 requested\. Bank processing\. Expected by 29 Aug\./)).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'See refund timeline' });
    expect(link.getAttribute('href')).toMatch(/^\/journey\/.+\/refund$/);
  });

  it('is deterministic — asking the same question twice gives the same answer', () => {
    useSessionStore.setState({ ...baseline(), session: freshSession('train_delayed_platform_unconfirmed') });
    render(<AssistantSheet open onClose={() => {}} />);

    fireEvent.click(screen.getByRole('button', { name: 'Mera train late hai kya?' }));
    const first = screen.getByText(/12951 is running/).textContent;
    fireEvent.click(screen.getByRole('button', { name: 'RAC ka matlab kya hai?' }));
    fireEvent.click(screen.getByRole('button', { name: 'Mera train late hai kya?' }));
    const second = screen.getByText(/12951 is running/).textContent;

    expect(second).toBe(first);
  });

  it('never exposes a high-consequence write across any of the five prepared questions', () => {
    const questions = [
      'RAC ka matlab kya hai?',
      'Mera train late hai kya?',
      'Khana order kar sakta hoon?',
      'Payment kat gaya ticket nahi bana.',
      'Mera refund kahan hai?',
    ];
    useSessionStore.setState({ ...baseline(), session: freshSession('partial_cancel_refund') });
    render(<AssistantSheet open onClose={() => {}} />);

    for (const question of questions) {
      fireEvent.click(screen.getByRole('button', { name: question }));
      expect(screen.queryByRole('link', { name: /^pay$|^cancel$|^confirm/i })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /^pay$|^cancel$|^confirm/i })).not.toBeInTheDocument();
    }
  });
});

describe('AssistantLauncher', () => {
  it('opens the assistant sheet as a labelled dialog when clicked', () => {
    render(<AssistantLauncher />);
    fireEvent.click(screen.getByRole('button', { name: 'Ask Yaatri assistant' }));

    const dialog = screen.getByRole('dialog', { name: 'Ask Yaatri' });
    expect(dialog).toBeInTheDocument();
  });

  it('closes on the sheet\'s own close control', () => {
    render(<AssistantLauncher />);
    fireEvent.click(screen.getByRole('button', { name: 'Ask Yaatri assistant' }));
    fireEvent.click(screen.getByRole('button', { name: 'Close' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('Account page', () => {
  it('shows the demo profile and saved passengers, with exactly one primary action', () => {
    useSessionStore.setState({
      ...baseline(),
      savedPassengers: [
        { id: demoId('passenger', 'meera'), name: 'Meera Shah', age: 63, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false },
      ],
    });

    render(<AccountPage />);

    expect(screen.getByText('Ananya Rao')).toBeInTheDocument();
    // "Meera Shah" also legitimately appears inside the ticket below — with no
    // draft in progress, the ticket falls back to saved passengers, so scope
    // this check to the "Saved passengers" section itself.
    expect(within(screen.getByRole('region', { name: 'Saved passengers' })).getByText('Meera Shah')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Plan a journey' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'Plan a journey' }));
    expect(push).toHaveBeenCalledWith('/plan');
  });

  it('shows an honest empty state for saved passengers and grievances rather than a fake working control', () => {
    render(<AccountPage />);

    expect(screen.getByText('No saved passengers yet')).toBeInTheDocument();
    expect(screen.getByText('No grievances filed')).toBeInTheDocument();
    expect(screen.getByText(/not built in this demo/)).toBeInTheDocument();
  });

  it('toggles the page language between English and Hindi', () => {
    render(<AccountPage />);
    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'हिं' }));
    expect(screen.getByRole('heading', { name: 'खाता' })).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: 'EN' }));
    expect(screen.getByRole('heading', { name: 'Account' })).toBeInTheDocument();
  });

  it('renders the real ticket when one exists for the active scenario', () => {
    useSessionStore.setState({ ...baseline(), session: freshSession('happy_path_confirmed') });
    render(<AccountPage />);
    expect(screen.getByText('PNR')).toBeInTheDocument();
  });

  it('renders the real open refund with a link to its timeline', () => {
    useSessionStore.setState({ ...baseline(), session: freshSession('partial_cancel_refund') });
    render(<AccountPage />);

    expect(screen.getByText('₹1,240')).toBeInTheDocument();
    const link = screen.getByRole('link', { name: 'View refund timeline' });
    expect(link.getAttribute('href')).toMatch(/^\/journey\/.+\/refund$/);
  });
});

describe('Trust page', () => {
  it('lists every domain with what is real, what is simulated, and what a real provider would be', () => {
    render(<TrustPage />);

    expect(screen.getByRole('heading', { name: 'What is real, what is mocked' })).toBeInTheDocument();
    const table = screen.getByRole('table');
    expect(within(table).getByText('Payment')).toBeInTheDocument();
    expect(within(table).getByText(/idempotency-keyed/)).toBeInTheDocument();
    expect(within(table).getByText(/There is no payment gateway and no bank/)).toBeInTheDocument();
    expect(within(table).getByText('The assistant')).toBeInTheDocument();
    expect(within(table).getByText(/no live language model/)).toBeInTheDocument();
  });

  it('scrolls the table inside its own container rather than the page', () => {
    render(<TrustPage />);
    const table = screen.getByRole('table');
    expect(table.parentElement).toHaveClass('overflow-x-auto');
  });

  it('never uses the forbidden IRCTC eCatering phrase and states independence plainly', () => {
    render(<TrustPage />);
    expect(screen.queryByText(/IRCTC eCatering/)).not.toBeInTheDocument();
    expect(screen.getByText(/not affiliated with, endorsed by, or connected to Indian Railways or IRCTC/)).toBeInTheDocument();
  });

  it('links onward to the scale story', () => {
    render(<TrustPage />);
    expect(screen.getByRole('link', { name: /how this would actually scale/i })).toHaveAttribute('href', '/how-it-scales');
  });
});

describe('How It Scales page', () => {
  it('covers state machines, idempotency, reconciliation, adapter seams, offline strategy and national-scale risk — no admin console', () => {
    render(<HowItScalesPage />);

    expect(screen.getByRole('heading', { name: 'How this would actually scale' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The state machines' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /Idempotency/ })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'The reconciliation model' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Offline strategy' })).toBeInTheDocument();
    expect(screen.getByRole('heading', { name: /breaks at 2\.3 crore passengers a day/ })).toBeInTheDocument();
    expect(screen.getByText('Tatkal at 10:00:00.')).toBeInTheDocument();
    // The page explicitly disclaims building one — check there's no actual
    // admin surface (a form, an input, a table of records) rather than
    // searching for the word, which the disclaimer itself legitimately uses.
    expect(screen.getByText(/Nothing here is an admin console/)).toBeInTheDocument();
    expect(screen.queryByRole('table')).not.toBeInTheDocument();
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
  });
});
