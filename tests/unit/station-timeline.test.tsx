import { cleanup, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  useRouter: () => ({ push: vi.fn() }),
  useParams: () => ({}),
}));

vi.mock('next/image', () => ({
  default: ({ alt }: { alt: string }) => <span aria-label={alt} />,
}));

import { JourneySpace } from '@/app/journey/[id]/JourneySpace';
import { StationTimeline } from '@/components/journey';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

/**
 * StationTimeline — station-by-station timeline for Journey Space.
 *
 * These tests assert real derived content (station names in route order,
 * clock times worked out from the train fixture's offsets), not merely
 * that the component renders. Train 12951 (Mumbai Rajdhani, BCT→NDLS,
 * departs 16:50) is the fixed, real fixture in
 * src/mocks/fixtures/trains.ts: BCT(dep 0) → DR(arr 25) → KYN(arr 80) →
 * MTJ(arr 720) → NDLS(arr 840). Every expected time below is
 * `16:50 + offset`, worked out by hand from those literal offsets — not
 * copied from the component under test.
 */

afterEach(() => {
  cleanup();
});

function resetStore() {
  useSessionStore.setState({
    session: freshSession(),
    demoJourneyActive: false,
    draft: null,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
  });
}

describe('StationTimeline', () => {
  const EXPECTED_STOPS: ReadonlyArray<readonly [name: string, time: string]> = [
    ['Mumbai Central', '16:50'],
    ['Dadar', '17:15'],
    ['Kalyan Jn', '18:10'],
    ['Mathura Jn', '04:50'],
    ['New Delhi', '06:50'],
  ];

  it('renders every stop between origin and destination, in route order, with times derived from the train fixture offsets', () => {
    render(
      <StationTimeline
        trainNumber="12951"
        from="BCT"
        to="NDLS"
        journeyDate="2026-08-24"
        delayMin={0}
        nextStationCode="MTJ"
      />,
    );

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(EXPECTED_STOPS.length);

    EXPECTED_STOPS.forEach(([name, time], index) => {
      expect(items[index]).toHaveTextContent(name);
      expect(items[index]).toHaveTextContent(time);
    });
  });

  it('marks stops before the next station done, the next station current, and later stops todo — never guessed', () => {
    render(
      <StationTimeline
        trainNumber="12951"
        from="BCT"
        to="NDLS"
        journeyDate="2026-08-24"
        delayMin={0}
        nextStationCode="MTJ"
      />,
    );

    const bct = screen.getByText('Mumbai Central').closest('li');
    const dr = screen.getByText('Dadar').closest('li');
    const kyn = screen.getByText('Kalyan Jn').closest('li');
    const mtj = screen.getByText('Mathura Jn').closest('li');
    const ndls = screen.getByText('New Delhi').closest('li');

    for (const done of [bct, dr, kyn]) {
      expect(done).not.toHaveAttribute('aria-current');
      expect(done?.querySelector('span.rounded-full')?.className).toContain('bg-cnf');
    }

    expect(mtj).toHaveAttribute('aria-current', 'step');
    expect(mtj?.querySelector('span.rounded-full')?.className).toContain('border-action');

    expect(ndls).not.toHaveAttribute('aria-current');
    expect(ndls?.querySelector('span.rounded-full')?.className).toContain('border-divider');
  });

  it('shifts every displayed time by the scenario delay, honestly reflecting the same delay shown elsewhere on the screen', () => {
    render(
      <StationTimeline
        trainNumber="12951"
        from="BCT"
        to="NDLS"
        journeyDate="2026-08-24"
        delayMin={30}
        nextStationCode="MTJ"
      />,
    );

    // 16:50+30, 17:15+30, 18:10+30, 04:50+30, 06:50+30
    const delayedExpected: ReadonlyArray<readonly [string, string]> = [
      ['Mumbai Central', '17:20'],
      ['Dadar', '17:45'],
      ['Kalyan Jn', '18:40'],
      ['Mathura Jn', '05:20'],
      ['New Delhi', '07:20'],
    ];
    const items = screen.getAllByRole('listitem');
    delayedExpected.forEach(([name, time], index) => {
      expect(items[index]).toHaveTextContent(name);
      expect(items[index]).toHaveTextContent(time);
    });
  });

  it('treats "no further stop tracked" (null) as every stop done, consistent with the "journey complete" prose it accompanies elsewhere on the screen', () => {
    render(
      <StationTimeline
        trainNumber="12951"
        from="BCT"
        to="NDLS"
        journeyDate="2026-08-24"
        delayMin={0}
        nextStationCode={null}
      />,
    );

    for (const item of screen.getAllByRole('listitem')) {
      expect(item).not.toHaveAttribute('aria-current');
      expect(item.querySelector('span.rounded-full')?.className).toContain('bg-cnf');
    }
  });

  it('never displays a platform number for a stop', () => {
    render(
      <StationTimeline
        trainNumber="12951"
        from="BCT"
        to="NDLS"
        journeyDate="2026-08-24"
        delayMin={0}
        nextStationCode="MTJ"
      />,
    );

    expect(screen.queryByText(/Platform \d/)).not.toBeInTheDocument();
    expect(screen.queryByText(/% sure|% likely|% confident/i)).not.toBeInTheDocument();
  });

  it('states its meaning honestly instead of rendering nothing when the train is not in the fixtures', () => {
    render(
      <StationTimeline
        trainNumber="00000"
        from="BCT"
        to="NDLS"
        journeyDate="2026-08-24"
        delayMin={0}
        nextStationCode={null}
      />,
    );

    expect(screen.queryAllByRole('listitem')).toHaveLength(0);
    expect(screen.getByText(/isn't available/i)).toBeInTheDocument();
  });

  it('slices the timeline to just the requested leg when from/to are not the train endpoints', () => {
    render(
      <StationTimeline
        trainNumber="12951"
        from="DR"
        to="KYN"
        journeyDate="2026-08-24"
        delayMin={0}
        nextStationCode="KYN"
      />,
    );

    const items = screen.getAllByRole('listitem');
    expect(items).toHaveLength(2);
    expect(items[0]).toHaveTextContent('Dadar');
    expect(items[1]).toHaveTextContent('Kalyan Jn');
    expect(screen.queryByText('Mumbai Central')).not.toBeInTheDocument();
    expect(screen.queryByText('New Delhi')).not.toBeInTheDocument();
  });
});

describe('Journey Space — station-by-station timeline wired in', () => {
  beforeEach(resetStore);

  it('shows the full route (not just origin and destination) for the common no-draft demo journey', () => {
    const session = freshSession('happy_path_confirmed');
    useSessionStore.setState({ session, demoJourneyActive: true });
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state');

    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    const routeSection = screen.getByRole('heading', { name: 'Route' }).closest('section');
    if (!routeSection) throw new Error('expected a Route section');
    const items = within(routeSection).getAllByRole('listitem');

    expect(items.map((item) => item.textContent)).toEqual([
      expect.stringContaining('Mumbai Central'),
      expect.stringContaining('Dadar'),
      expect.stringContaining('Kalyan Jn'),
      expect.stringContaining('Mathura Jn'),
      expect.stringContaining('New Delhi'),
    ]);
  });
});
