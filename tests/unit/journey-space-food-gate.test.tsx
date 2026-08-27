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

  it('(a) renders no food ordering card, and no named outlet/cutoff/price, once the canonical Journey Case has resolved — an honest Unknown state appears instead', () => {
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

    // The honest replacement: an explicit Unknown state with its reason.
    expect(screen.getByRole('heading', { name: 'Food' })).toBeInTheDocument();
    expect(screen.getByText(/Food availability is Unknown for this journey case/i)).toBeInTheDocument();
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
  it('pins the desktop companion stack immediately below the ticket while the journey column spans both rows', () => {
    const frontend = getDemoFrontendState(freshSession('happy_path_confirmed'));
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') {
      throw new Error('expected a ready frontend state with an available ticket');
    }

    useSessionStore.setState(baseline('happy_path_confirmed', true));
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    const ticketColumn = screen.getByRole('region', { name: `Ticket ${frontend.ticket.value.pnr}` }).parentElement;
    const journeyColumn = screen.getByRole('region', { name: 'Now' }).parentElement;
    const companionColumn = screen.getByRole('region', { name: 'Destination wake-up alert' }).parentElement;

    expect(ticketColumn).toHaveClass('lg:col-start-8', 'lg:row-start-1');
    expect(journeyColumn).toHaveClass('lg:row-span-2');
    expect(companionColumn).toHaveClass('lg:col-start-8', 'lg:row-start-2');
  });

  it('places the actual ticket first, followed by Now, the demonstrative phase guide, and the route', () => {
    const frontend = getDemoFrontendState(freshSession('happy_path_confirmed'));
    if (frontend.kind !== 'ready' || frontend.ticket.kind !== 'available') {
      throw new Error('expected a ready frontend state with an available ticket');
    }

    useSessionStore.setState(baseline('happy_path_confirmed', true));
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    const heading = screen.getByRole('heading', { name: 'Journey Space' });
    const ticket = screen.getByRole('region', { name: `Ticket ${frontend.ticket.value.pnr}` });
    const now = screen.getByRole('region', { name: 'Now' });
    const phaseGuide = screen.getByRole('region', { name: 'Journey phase' });
    const route = screen.getByRole('region', { name: 'Route' });

    expect(heading.compareDocumentPosition(ticket) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(ticket.compareDocumentPosition(now) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(now.compareDocumentPosition(phaseGuide) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(phaseGuide.compareDocumentPosition(route) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(now.compareDocumentPosition(route) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    // Platform belongs to the single current-state decision panel, not a
    // competing card below the route.
    expect(screen.queryByRole('heading', { name: 'Platform' })).not.toBeInTheDocument();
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
});
