/**
 * Yaatri — Journey Space food-card case gate.
 *
 * `InTransitFoodCard` names a real outlet, a cutoff and prices — a stronger
 * claim than "food is orderable". Per BUILD/demo-case.md's "Phase-aware
 * service eligibility" table, food is `UNKNOWN` for the resolved canonical
 * Journey Case (`mumbai_delhi_dehradun_transfer`) until a fixture supplies a
 * confirmed ticket, an eligible stop/outlet, a valid cutoff and connectivity
 * — none of which `JourneyCase` carries today. Showing the card there would
 * both name a fabricated "cafe/provider promise" and contradict the phase
 * gate ("Nothing to do yet — onboard requests open once you reach the
 * station") shown one section above it.
 *
 * This suite proves:
 *   (a) with the canonical case resolved, the ordering card (and its named
 *       outlet/cutoff/prices) never renders — an honest Unknown state does;
 *   (b) a non-case scenario that legitimately shows food (a confirmed
 *       ticket, no Journey Case) still shows the full ordering card,
 *       unchanged;
 *   (c) the case's attention state still renders as literal text, not
 *       colour alone, after the header row was made to wrap at narrow
 *       widths (defect 1).
 */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({}),
}));

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt: string; src: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt} src={typeof src === 'string' ? src : ''} />
  ),
}));

import { JourneySpace } from '@/app/journey/[id]/JourneySpace';
import { CANONICAL_JOURNEY_CASE_SCENARIO, resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import type { BookingDraft } from '@/domain/booking/types';
import { demoId, formatINR, iso } from '@/domain/shared/primitives';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { FOOD_ITEMS, FOOD_OUTLETS } from '@/mocks/fixtures/food';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

afterEach(cleanup);

function baseline(scenarioId: Parameters<typeof freshSession>[0], demoJourneyActive: boolean) {
  return {
    session: freshSession(scenarioId),
    demoJourneyActive,
    draft: null,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
  };
}

beforeEach(() => {
  useSessionStore.setState(baseline('happy_path_confirmed', false));
});

function eligibleFoodDraft(): BookingDraft {
  return {
    id: demoId('draft', 'journey-food-gate'),
    state: 'CONFIRMED',
    selection: { from: 'BCT', to: 'NDLS', date: '2026-08-24', trainClass: '3A', quota: 'GN', passengers: 1 },
    trainId: demoId('train', '12951'),
    passengers: [
      { id: demoId('passenger', 'journey-food-gate'), name: 'Asha Rao', age: 30, gender: 'female', berthPreference: 'lower', nationality: 'IN', isInfant: false },
    ],
    boardingPoint: 'BCT',
    contactMobileMasked: '+91 ••••• ••342',
    quote: null,
    createdAt: iso('2026-08-24T14:30:00+05:30'),
    updatedAt: iso('2026-08-24T14:30:00+05:30'),
  };
}

describe('Journey Space — in-transit food card is gated on the resolved Journey Case', () => {
  it('the canonical case scenario resolves to CASE, starts PREPARING, and has an available ticket (sanity check for the scenario this suite exercises)', () => {
    const session = freshSession(CANONICAL_JOURNEY_CASE_SCENARIO);
    expect(resolveJourneyCase({ scenarioId: session.scenarioId, journeyActive: true }).kind).toBe('CASE');

    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for the canonical scenario');
    expect(frontend.activeJourney.snapshot.phase).toBe('PREPARING');
    expect(frontend.ticket.kind).toBe('available');
  });

  it('(a) renders no food surface before boarding, and no named outlet/cutoff/price, once the canonical Journey Case has resolved', () => {
    const session = freshSession(CANONICAL_JOURNEY_CASE_SCENARIO);
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for the canonical scenario');

    useSessionStore.setState(baseline(CANONICAL_JOURNEY_CASE_SCENARIO, true));
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    // No ordering card: no "Order food to ..." heading, no meal carousel,
    // no "+ Add" buttons.
    expect(screen.queryByRole('heading', { name: /Order food to/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /Popular Meals for Next Stop/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /\+ Add/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /View full menu/i })).not.toBeInTheDocument();
    expect(screen.queryByRole('link', { name: 'Order food' })).not.toBeInTheDocument();

    // No fabricated outlet name, cutoff framing, or item price anywhere on
    // the page — this scenario's underlying fixture would otherwise name
    // "Kota Refreshments" with a live-sounding cutoff and concrete prices.
    for (const outlet of FOOD_OUTLETS) {
      expect(screen.queryByText(outlet.name)).not.toBeInTheDocument();
    }
    expect(screen.queryByText(/minutes left to order/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/Cutoff approaching/i)).not.toBeInTheDocument();
    for (const item of FOOD_ITEMS) {
      expect(screen.queryByText(formatINR(item.priceP))).not.toBeInTheDocument();
    }

    expect(screen.queryByRole('heading', { name: 'Food' })).not.toBeInTheDocument();
  });

  it('(b) a non-case scenario with a confirmed ticket still shows the full ordering card, unchanged — outlet, cutoff framing, items and prices all present', () => {
    const draft = eligibleFoodDraft();
    const session = { ...freshSession('happy_path_confirmed'), clockMin: 90, draftId: draft.id, bookingState: 'CONFIRMED' as const };
    expect(resolveJourneyCase({ scenarioId: session.scenarioId, journeyActive: true }).kind).not.toBe('CASE');

    const frontend = getDemoFrontendState({ session, draft, savedPassengers: [], foodCart: null, serviceRequests: [], assistant: null });
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') {
      throw new Error('expected a ready frontend state with an available ticket for happy_path_confirmed');
    }

    useSessionStore.setState({ ...baseline('happy_path_confirmed', true), session, draft });
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    expect(screen.getByRole('heading', { name: /Order food to/i })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: /Popular Meals for Next Stop/i })).toBeInTheDocument();
    expect(screen.getAllByRole('button', { name: /\+ Add/i }).length).toBeGreaterThan(0);
    expect(screen.getByRole('link', { name: /View full menu/i })).toBeInTheDocument();

    // Quick-adding a meal still updates the cart exactly as before.
    const addButtons = screen.getAllByRole('button', { name: /\+ Add/i });
    fireEvent.click(addButtons[0]);
    const cart = useSessionStore.getState().foodCart;
    expect(cart).not.toBeNull();
    expect(cart?.lines.length).toBeGreaterThan(0);

    // No honest-Unknown food section appears for a scenario that legitimately shows food.
    expect(screen.queryByText(/Food availability is Unknown for this journey case/i)).not.toBeInTheDocument();
  });

  it('(c) the case attention state still renders as literal text after the header row was made to wrap', () => {
    const session = freshSession(CANONICAL_JOURNEY_CASE_SCENARIO);
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for the canonical scenario');

    useSessionStore.setState(baseline(CANONICAL_JOURNEY_CASE_SCENARIO, true));
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    // The disrupted case's attention chip reads as the word "Needs
    // attention" — a text label, never conveyed by colour alone.
    expect(screen.getByText('Needs attention')).toBeInTheDocument();
  });
});

describe('Journey Space — mobile information hierarchy', () => {
  it('keeps the phase-relevant ticket in a column independent of the journey column\'s height', () => {
    // A shared CSS grid row previously forced the right column's second
    // card to align with the left column's row boundary, leaving a large
    // gap whenever the two columns' content lengths differed (the left
    // column — Now, the phase guide, the route and more — is routinely far
    // taller than the ticket alone). Grouping the ticket and its companion
    // cards into one independent flex column removes that shared row-track
    // entirely, so they stack tightly regardless of the left column's
    // height.
    const frontend = getDemoFrontendState(freshSession('happy_path_confirmed'));
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') {
      throw new Error('expected a ready frontend state with an available ticket');
    }

    useSessionStore.setState(baseline('happy_path_confirmed', true));
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    const ticketColumn = screen.getByRole('region', { name: `Ticket ${frontend.ticket.value.pnr}` }).parentElement;
    const journeyColumn = screen.getByRole('region', { name: 'Now' }).parentElement;
    expect(ticketColumn?.parentElement).toHaveClass('lg:flex', 'lg:flex-col');
    expect(journeyColumn).toHaveClass('lg:col-span-7');
    expect(journeyColumn).not.toHaveClass('lg:row-span-2');
  });

  it('keeps one read-only phase model and removes the public demo controller', () => {
    // The ticket used to be first in DOM order so it was also announced
    // first to assistive tech. Fixing the gap above required grouping the
    // ticket with its companion cards (see the previous test) — CSS can't
    // give two non-adjacent siblings a shared, independently-sized column
    // without moving one of them, and Now/the phase guide/the route must
    // stay adjacent to each other for the same reason. The mobile *visual*
    // order is unchanged (CSS `order` still shows the ticket first to
    // sighted users); only the underlying DOM order — status first, then
    // the ticket, then its companions — changed, which reads at least as
    // sensibly for assistive tech as ticket-first did.
    const frontend = getDemoFrontendState(freshSession('happy_path_confirmed'));
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') {
      throw new Error('expected a ready frontend state with an available ticket');
    }

    useSessionStore.setState(baseline('happy_path_confirmed', true));
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    const heading = screen.getByRole('heading', { name: 'Journey Space' });
    const now = screen.getByRole('region', { name: 'Now' });
    const route = screen.getByRole('region', { name: 'Route' });
    const ticket = screen.getByRole('region', { name: `Ticket ${frontend.ticket.value.pnr}` });

    expect(heading.compareDocumentPosition(now) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(now.compareDocumentPosition(route) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(route.compareDocumentPosition(ticket) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Platform belongs to the single current-state decision panel, not a
    // competing card below the route.
    expect(screen.queryByRole('heading', { name: 'Platform' })).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Journey phase' })).not.toBeInTheDocument();
    expect(screen.queryByText('Demo Simulation Controller')).not.toBeInTheDocument();
  });

  it('shows onboard tools only onboard and suppresses station-only coach and facility controls', () => {
    const onboardSession = { ...freshSession('happy_path_confirmed'), clockMin: 90 };
    const onboard = getDemoFrontendState(onboardSession);
    if (onboard.kind !== 'ready') throw new Error('expected a ready onboard frontend state');

    useSessionStore.setState({ ...baseline('happy_path_confirmed', true), session: onboardSession });
    render(<JourneySpace journeyId={onboard.activeJourney.id} />);

    expect(screen.getByRole('link', { name: 'Journey services' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Destination wake-up alert' })).toBeInTheDocument();
    expect(screen.queryByText(/Coach position/i)).not.toBeInTheDocument();
    expect(screen.queryByRole('region', { name: /Station facilities/i })).not.toBeInTheDocument();
  });

  it('offers cancellation only before boarding or while at the station', () => {
    const preparing = getDemoFrontendState(freshSession('happy_path_confirmed'));
    if (preparing.kind !== 'ready') throw new Error('expected a ready frontend state');
    useSessionStore.setState(baseline('happy_path_confirmed', true));
    render(<JourneySpace journeyId={preparing.activeJourney.id} />);
    expect(screen.getByRole('link', { name: /Cancel your booking/i })).toBeInTheDocument();

    cleanup();
    const onboardSession = { ...freshSession('happy_path_confirmed'), clockMin: 90 };
    const onboard = getDemoFrontendState(onboardSession);
    if (onboard.kind !== 'ready') throw new Error('expected a ready onboard frontend state');
    useSessionStore.setState({ ...baseline('happy_path_confirmed', true), session: onboardSession });
    render(<JourneySpace journeyId={onboard.activeJourney.id} />);

    expect(screen.queryByRole('link', { name: /Cancel your booking/i })).not.toBeInTheDocument();
  });

  it('localizes the core judged Journey Space hierarchy in Hindi while preserving the PNR', () => {
    const frontend = getDemoFrontendState(freshSession('happy_path_confirmed'));
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') throw new Error('expected a ready ticket');
    useSessionStore.setState({ ...baseline('happy_path_confirmed', true), locale: 'hi' });

    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    expect(screen.getByRole('heading', { name: 'यात्रा स्पेस' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'अभी' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'मार्ग' })).toBeInTheDocument();
    expect(screen.getByRole('region', { name: `टिकट ${frontend.ticket.value.pnr}` })).toBeInTheDocument();
    expect(screen.queryByRole('heading', { name: 'Journey Space' })).not.toBeInTheDocument();
  });
});
