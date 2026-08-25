/**
 * Yaatri — trips list (`/journey`) Journey Case consistency.
 *
 * `resolveJourneyCase` (see `src/domain/assistant/journey-case-selector.ts`)
 * is already correctly consumed by Home, Journey Space and Services, so all
 * three agree on route, PNR, coach and berth for the canonical
 * `mumbai_delhi_dehradun_transfer` scenario. The trips LIST page
 * (`src/app/journey/page.tsx`) was missed: it rendered `JourneySummaryCard`
 * purely from the frontend's own single-leg fixture, so it showed
 * "12951 · Mumbai Rajdhani · BCT → NDLS · CNF · B1-58" while the other three
 * surfaces showed the canonical two-leg Mumbai → Delhi → Dehradun case.
 *
 * This suite proves the list now shows the case as authority for its own
 * scenario, and that an unrelated scenario still renders its own
 * scenario-derived journey with no canonical-case leakage.
 */
import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import JourneyListPage from '@/app/journey/page';
import { CANONICAL_JOURNEY_CASE_SCENARIO } from '@/domain/assistant/journey-case-selector';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { DEMO_JOURNEY_CASE } from '@/mocks/fixtures/journey-case';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

afterEach(cleanup);

const [LEG_1] = DEMO_JOURNEY_CASE.legs;
const CASE_PNR = DEMO_JOURNEY_CASE.pnr.value!;

function setupStore(scenarioId: Parameters<typeof freshSession>[0], demoJourneyActive: boolean) {
  useSessionStore.setState({
    session: freshSession(scenarioId),
    demoJourneyActive,
    draft: null,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
  });
}

beforeEach(() => {
  setupStore('happy_path_confirmed', false);
});

describe('Trips list — the canonical case is authority for its own scenario', () => {
  it('shows the case train identity, route, PNR and coach/berth — never the unrelated single-leg train', () => {
    setupStore(CANONICAL_JOURNEY_CASE_SCENARIO, true);
    render(<JourneyListPage />);

    // Case-authored facts, exactly matching Home / Journey Space / Services.
    expect(screen.getByText(LEG_1.trainNumber)).toBeInTheDocument();
    expect(screen.getByText(LEG_1.trainName)).toBeInTheDocument();
    expect(screen.getByText(DEMO_JOURNEY_CASE.label)).toBeInTheDocument();
    expect(screen.getByText(`PNR ${CASE_PNR}`)).toBeInTheDocument();
    expect(screen.getByText(`Coach ${LEG_1.coach.value} · Berth ${LEG_1.berth.value}`)).toBeInTheDocument();
    expect(screen.getByText(/Updated 09:32/)).toBeInTheDocument();

    // The frontend's own unrelated single-leg train, PNR and seat never
    // leak onto the card once a case has resolved for this scenario.
    expect(screen.queryByText('12951')).not.toBeInTheDocument();
    expect(screen.queryByText(/CNF ·/)).not.toBeInTheDocument();
  });

  it('still links the card to the frontend-derived journey id so the detail page opens', () => {
    setupStore(CANONICAL_JOURNEY_CASE_SCENARIO, true);
    const frontend = getDemoFrontendState(freshSession(CANONICAL_JOURNEY_CASE_SCENARIO));
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for the canonical scenario');

    render(<JourneyListPage />);

    const link = screen.getByRole('link', { name: 'View ticket details' });
    expect(link).toHaveAttribute('href', `/journey/${frontend.activeJourney.id}`);
  });
});

describe('Trips list — an unrelated scenario keeps its own scenario-derived journey', () => {
  it('renders the ordinary single-leg train with no canonical-case leakage', () => {
    setupStore('happy_path_confirmed', true);
    render(<JourneyListPage />);

    // Ordinary scenario-derived rendering, unchanged.
    expect(screen.getByText('12951')).toBeInTheDocument();

    // Never the canonical case's route or PNR on an unrelated scenario.
    expect(screen.queryByText(/Dehradun/)).not.toBeInTheDocument();
    expect(screen.queryByText(/MDD_48271/)).not.toBeInTheDocument();
  });

  it('renders the honest empty state with no journey active — unchanged', () => {
    setupStore('happy_path_confirmed', false);
    render(<JourneyListPage />);

    expect(screen.getByText('No trips yet')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Plan a journey' })).toHaveAttribute('href', '/plan');
    expect(screen.queryByText(/Dehradun/)).not.toBeInTheDocument();
    expect(screen.queryByText(/MDD_48271/)).not.toBeInTheDocument();
  });
});
