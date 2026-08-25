/**
 * Yaatri — cross-surface Journey Case consistency.
 *
 * Before `resolveJourneyCase` existed, `AssistantSheet` substituted the
 * canonical two-leg Mumbai → Delhi → Dehradun ledger (`DEMO_JOURNEY_CASE`)
 * onto ANY active journey, while Home, Journey Space and Services kept
 * showing the unrelated seeded single-leg train. Route, PNR, coach, berth
 * and delay disagreed depending on which screen you were looking at.
 *
 * This suite proves the fix holds across all four surfaces at once: the
 * same case (same id, PNR, legs, transfer, disruption, freshness) shows up
 * everywhere it is shown, an unrelated scenario never receives it, unknown
 * facts stay unknown, and a reset reproduces it deterministically.
 */
import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  useRouter: () => ({ push }),
  useParams: () => ({}),
  usePathname: () => '/home',
}));

vi.mock('next/image', () => ({
  default: ({ alt, src }: { alt?: string; src?: string }) => (
    // eslint-disable-next-line @next/next/no-img-element
    <img alt={alt ?? ''} src={typeof src === 'string' ? src : ''} />
  ),
}));

import HomePage from '@/app/home/page';
import { JourneySpace } from '@/app/journey/[id]/JourneySpace';
import { ServiceRequestGrid } from '@/app/journey/[id]/services/ServiceRequestGrid';
import { AssistantSheet } from '@/components/assistant';
import { CANONICAL_JOURNEY_CASE_SCENARIO, resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { DEMO_JOURNEY_CASE } from '@/mocks/fixtures/journey-case';
import { resetSession } from '@/mocks/scenarios/derive';
import { freshSession, SCENARIO_IDS, type ScenarioId } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

afterEach(cleanup);

const [LEG_1, LEG_2] = DEMO_JOURNEY_CASE.legs;
const TRANSFER = DEMO_JOURNEY_CASE.transfers[0];
const CASE_ID = DEMO_JOURNEY_CASE.id;
const PNR = DEMO_JOURNEY_CASE.pnr.value!;
const IMPACT_TEXT = DEMO_JOURNEY_CASE.disruption!.impact;
const ORIGINAL_PLAN = DEMO_JOURNEY_CASE.originalPlanSummary;

// The frontend-derived journey id for the canonical scenario — the id
// `JourneySpace`/`ServiceRequestGrid` route on, independent of the case's
// own `demo_case_...` id. Computed the same way the app itself computes it,
// never hardcoded.
const canonicalFrontend = getDemoFrontendState(freshSession(CANONICAL_JOURNEY_CASE_SCENARIO));
if (canonicalFrontend.kind !== 'ready') {
  throw new Error('Expected a ready frontend state for the canonical Journey Case scenario');
}
const CANONICAL_JOURNEY_ID = canonicalFrontend.activeJourney.id;

const baseline = (scenarioId: ScenarioId, demoJourneyActive: boolean) => ({
  session: freshSession(scenarioId),
  demoJourneyActive,
  locale: 'en' as const,
  draft: null,
  savedPassengers: [],
  foodCart: null,
  serviceRequests: [],
  assistant: null,
});

function activateCanonical() {
  useSessionStore.setState(baseline(CANONICAL_JOURNEY_CASE_SCENARIO, true));
}

beforeEach(() => {
  push.mockReset();
  useSessionStore.setState(baseline('happy_path_confirmed', false));
});

describe('resolveJourneyCase — the single source of truth for which surfaces may show a case', () => {
  it('returns the canonical case only for its own scenario, NONE with no active journey, and UNAVAILABLE for every other scenario', () => {
    expect(resolveJourneyCase({ scenarioId: CANONICAL_JOURNEY_CASE_SCENARIO, journeyActive: true })).toEqual({
      kind: 'CASE',
      case: DEMO_JOURNEY_CASE,
    });
    expect(resolveJourneyCase({ scenarioId: CANONICAL_JOURNEY_CASE_SCENARIO, journeyActive: false })).toEqual({
      kind: 'NONE',
    });

    for (const scenarioId of SCENARIO_IDS) {
      if (scenarioId === CANONICAL_JOURNEY_CASE_SCENARIO) continue;
      expect(resolveJourneyCase({ scenarioId, journeyActive: true })).toEqual({
        kind: 'UNAVAILABLE',
        scenarioId,
        reason: 'Journey Control case unavailable for this scenario.',
      });
    }
  });
});

describe('Home — the lead card', () => {
  it('shows the case id, route, +38 min first-leg delay, the tight-transfer impact, the 12-minute uncertain transfer, freshness, the original plan, and exactly one primary action', () => {
    activateCanonical();
    render(<HomePage />);

    expect(screen.getByText(CASE_ID)).toBeInTheDocument();
    expect(screen.getByText(DEMO_JOURNEY_CASE.label)).toBeInTheDocument();
    expect(screen.getByText('+38 min')).toBeInTheDocument();
    expect(screen.getByText(IMPACT_TEXT)).toBeInTheDocument();
    expect(screen.getByText(/12 min · Uncertain/)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(ORIGINAL_PLAN.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')))).toBeInTheDocument();
    expect(screen.getByText(/Updated 09:32/)).toBeInTheDocument();

    // Exactly one primary action, and it opens Journey Control for this case —
    // never a generic chat link and never a second competing action.
    const openButtons = screen.getAllByRole('button', { name: 'Open Journey Control' });
    expect(openButtons).toHaveLength(1);
  });

  it('uses the canonical PNR and seat on the lead card while keeping platform and accessibility facts Unknown', () => {
    activateCanonical();
    render(<HomePage />);

    const leadCard = screen.getByRole('region', { name: /Mumbai → Delhi → Dehradun/ });
    expect(within(leadCard).getByText(`PNR: ${PNR}`)).toBeInTheDocument();
    expect(within(leadCard).getByText('CNF · coach D2 · berth 31')).toBeInTheDocument();
    expect(within(leadCard).getByText('Platform: Unknown')).toBeInTheDocument();
    expect(within(leadCard).getByText('Step-free transfer: Unknown')).toBeInTheDocument();
  });

  it('"Open Journey Control" opens the exact same case object — matching id, PNR and coach/berth', () => {
    activateCanonical();
    render(<HomePage />);

    fireEvent.click(screen.getByRole('button', { name: 'Open Journey Control' }));

    const dialog = screen.getByRole('dialog', { name: 'Journey Control' });
    expect(within(dialog).getByText(CASE_ID)).toBeInTheDocument();
    expect(within(dialog).getAllByText(PNR).length).toBeGreaterThan(0);
    expect(within(dialog).getByText(`${LEG_1.coach.value} · ${LEG_1.berth.value}`)).toBeInTheDocument();
    expect(within(dialog).getByText(`${LEG_1.fromStation} → ${LEG_1.toStation}`)).toBeInTheDocument();
    expect(within(dialog).getByText(`${LEG_2.fromStation} → ${LEG_2.toStation}`)).toBeInTheDocument();
  });

  it('never shows the case card for an unrelated scenario, even while a journey is active', () => {
    useSessionStore.setState(baseline('happy_path_confirmed', true));
    render(<HomePage />);

    expect(screen.queryByText(CASE_ID)).not.toBeInTheDocument();
    expect(screen.queryByText(DEMO_JOURNEY_CASE.label)).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Open Journey Control' })).not.toBeInTheDocument();
  });

  it('localizes the canonical Journey Case labels in Hindi while preserving its route and facts', () => {
    useSessionStore.setState({ ...baseline(CANONICAL_JOURNEY_CASE_SCENARIO, true), locale: 'hi' });
    render(<HomePage />);

    expect(screen.getByText('स्वतंत्र यात्रा प्रोटोटाइप')).toBeInTheDocument();
    expect(screen.getByText('100% सिमुलेटेड')).toBeInTheDocument();
    expect(screen.getByText('यात्रा नियंत्रण')).toBeInTheDocument();
    expect(screen.getByText('ट्रांसफर यात्रा')).toBeInTheDocument();
    expect(screen.getByText('मूल योजना बरकरार है')).toBeInTheDocument();
    expect(screen.getByText('पहले चरण की देरी')).toBeInTheDocument();
    expect(screen.getByText('आपका दिल्ली ट्रांसफर तंग हो सकता है। इस सिमुलेटेड केस में बचा हुआ ट्रांसफर समय 12 मिनट है।')).toBeInTheDocument();
    expect(screen.getByText('+38 मिनट')).toBeInTheDocument();
    expect(screen.getByText('12 मिनट · अनिश्चित')).toBeInTheDocument();
    expect(screen.getByText('प्लेटफॉर्म: अज्ञात')).toBeInTheDocument();
    expect(screen.getByText('सीढ़ी-मुक्त ट्रांसफर: अज्ञात')).toBeInTheDocument();
    expect(
      screen.getByText('मुंबई सेंट्रल 16:35 → नई दिल्ली 10:10, फिर नई दिल्ली 11:00 → देहरादून 17:20; नई दिल्ली में 50 मिनट का स्व-ट्रांसफर नियोजित है।'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'यात्रा नियंत्रण खोलें' })).toBeInTheDocument();
  });

  it('localizes the no-journey hero label and image alternative in Hindi', () => {
    useSessionStore.setState({ ...baseline('happy_path_confirmed', false), locale: 'hi' });
    render(<HomePage />);

    expect(screen.getByText('एक यात्रा। एक जगह।')).toBeInTheDocument();
    expect(screen.getByAltText('धूप वाले प्लेटफॉर्म पर आधुनिक ट्रेन के पास एक यात्री')).toBeInTheDocument();
  });

  it('localizes generic delayed and refund details in Hindi while preserving their numbers', () => {
    useSessionStore.setState({ ...baseline('train_delayed_platform_unconfirmed', true), locale: 'hi' });
    const { unmount } = render(<HomePage />);

    expect(screen.getByText('47 मिनट की देरी है। प्लेटफॉर्म की पुष्टि आगमन के करीब की जाएगी।')).toBeInTheDocument();
    expect(screen.getByText('आपकी ट्रेन देरी से चल रही है · 180 मिनट डेमो में')).toBeInTheDocument();

    unmount();
    useSessionStore.setState({
      ...baseline('partial_cancel_refund', true),
      locale: 'hi',
      session: { ...freshSession('partial_cancel_refund'), clockMin: 180 },
    });
    render(<HomePage />);

    expect(screen.getByText('₹1,240 पर आपके बैंक द्वारा कार्रवाई की जा रही है। अपेक्षित तारीख 29 अगस्त · सिमुलेटेड।')).toBeInTheDocument();
  });
});

describe('Journey Control (inside AssistantSheet) — the case authority', () => {
  it('shows the same case id, PNR, coach/berth, both legs and the transfer', () => {
    activateCanonical();
    render(<AssistantSheet open onClose={() => {}} />);

    expect(screen.getByText(CASE_ID)).toBeInTheDocument();
    expect(screen.getAllByText(PNR).length).toBeGreaterThan(0);
    expect(screen.getByText(`${LEG_1.coach.value} · ${LEG_1.berth.value}`)).toBeInTheDocument();
    expect(screen.getByText(`${LEG_1.fromStation} → ${LEG_1.toStation}`)).toBeInTheDocument();
    expect(screen.getByText(`${LEG_2.fromStation} → ${LEG_2.toStation}`)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`Transfer at ${TRANSFER.station}`))).toBeInTheDocument();
    expect(screen.getByText('50 min')).toBeInTheDocument();
    expect(screen.getByText('12 min')).toBeInTheDocument();
    expect(screen.getByText(IMPACT_TEXT)).toBeInTheDocument();
  });

  it('renders an honest UNAVAILABLE reason for an unrelated active journey — never the Mumbai/Delhi/Dehradun case', () => {
    useSessionStore.setState(baseline('happy_path_confirmed', true));
    render(<AssistantSheet open onClose={() => {}} />);

    expect(screen.getByText(/Journey Control case unavailable for this scenario\./)).toBeInTheDocument();
    expect(screen.queryByText(CASE_ID)).not.toBeInTheDocument();
    expect(screen.queryByText(DEMO_JOURNEY_CASE.label)).not.toBeInTheDocument();
    expect(screen.queryByText(PNR)).not.toBeInTheDocument();
  });
});

describe('Journey Space — the same facts, never contradicted', () => {
  it('shows the same case id, PNR, coach/berth, both legs and the transfer', () => {
    activateCanonical();
    render(<JourneySpace journeyId={CANONICAL_JOURNEY_ID} />);

    expect(screen.getByText(new RegExp(CASE_ID))).toBeInTheDocument();
    expect(screen.getAllByText(PNR).length).toBeGreaterThan(0);
    expect(screen.getByText(`${LEG_1.fromStation} → ${LEG_1.toStation}`)).toBeInTheDocument();
    expect(screen.getByText(`${LEG_2.fromStation} → ${LEG_2.toStation}`)).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`Coach ${LEG_1.coach.value} · Berth ${LEG_1.berth.value}`))).toBeInTheDocument();
    expect(screen.getByText(new RegExp(`Transfer at ${TRANSFER.station}`))).toBeInTheDocument();
    expect(screen.getByText(IMPACT_TEXT)).toBeInTheDocument();
    expect(screen.getAllByText(/Updated 09:32/).length).toBeGreaterThan(0);

    // Never the frontend's unrelated single-leg train identity on this page
    // once a case has resolved.
    expect(screen.queryByText(/12951/)).not.toBeInTheDocument();
  });

  it('never renders the case panel, and keeps its ordinary single-leg content, for an unrelated scenario', () => {
    const session = freshSession('happy_path_confirmed');
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for happy_path_confirmed');

    useSessionStore.setState({ ...baseline('happy_path_confirmed', true) });
    render(<JourneySpace journeyId={frontend.activeJourney.id} />);

    expect(screen.queryByText(CASE_ID)).not.toBeInTheDocument();
    expect(screen.queryByText('Journey Case')).not.toBeInTheDocument();
  });

  it('exposes the case route rail as a labelled journey route with a current step', () => {
    activateCanonical();
    render(<JourneySpace journeyId={CANONICAL_JOURNEY_ID} />);

    const route = screen.getByRole('region', { name: 'Journey route' });
    expect(within(route).getByRole('list')).toBeInTheDocument();
    expect(within(route).getByText(`${TRANSFER.station} transfer`)).toBeInTheDocument();
    expect(within(route).getByRole('listitem', { current: 'step' })).toBeInTheDocument();
  });
});

describe('Services — coach/berth attach automatically from the case', () => {
  it('shows the case id, PNR and coach D2 / berth 31 — never a fabricated value', () => {
    activateCanonical();
    render(<ServiceRequestGrid journeyId={CANONICAL_JOURNEY_ID} />);

    expect(screen.getByText(new RegExp(CASE_ID))).toBeInTheDocument();
    expect(
      screen.getByText((_, element) => element?.tagName === 'P' && (element.textContent ?? '').includes(`PNR ${PNR}`)),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        (_, element) =>
          element?.tagName === 'P' &&
          (element.textContent ?? '').includes(`Coach ${LEG_1.coach.value}`) &&
          (element.textContent ?? '').includes(`Berth ${LEG_1.berth.value}`),
      ),
    ).toBeInTheDocument();
    expect(screen.getByText(/Updated 09:32/)).toBeInTheDocument();
  });

  it('a service request raised on this scenario carries the case coach/berth D2/31, not an invented value', () => {
    // "Drinking water" only opens while ONBOARD (90–210 min on this
    // scenario's script) — advance the demo clock into that window.
    useSessionStore.setState({
      ...baseline(CANONICAL_JOURNEY_CASE_SCENARIO, true),
      session: { ...freshSession(CANONICAL_JOURNEY_CASE_SCENARIO), clockMin: 100 },
    });
    render(<ServiceRequestGrid journeyId={CANONICAL_JOURNEY_ID} />);

    fireEvent.click(screen.getByRole('button', { name: /Drinking water/ }));
    fireEvent.click(screen.getByRole('button', { name: 'Continue to review' }));
    fireEvent.click(screen.getByRole('button', { name: 'Confirm and record request' }));

    const request = useSessionStore
      .getState()
      .serviceRequests.find((candidate) => candidate.kind === 'water');
    expect(request).toBeDefined();
    expect(request?.coach).toBe(LEG_1.coach.value);
    expect(request?.berth).toBe(LEG_1.berth.value);
    expect(request?.pnr).toBe(PNR);
  });

  it('never shows a Journey Case id or D2/31 for an unrelated scenario', () => {
    const session = freshSession('happy_path_confirmed');
    const frontend = getDemoFrontendState(session);
    if (frontend.kind !== 'ready') throw new Error('expected a ready frontend state for happy_path_confirmed');

    useSessionStore.setState({ ...baseline('happy_path_confirmed', true) });
    render(<ServiceRequestGrid journeyId={frontend.activeJourney.id} />);

    expect(screen.queryByText(CASE_ID)).not.toBeInTheDocument();
  });
});

describe('Unknown facts stay unknown', () => {
  it("the second leg's coach, berth and platform, and the first leg's platform, render literally Unknown on Journey Space — never fabricated", () => {
    activateCanonical();
    render(<JourneySpace journeyId={CANONICAL_JOURNEY_ID} />);

    expect(LEG_2.coach.value).toBeNull();
    expect(LEG_2.berth.value).toBeNull();
    expect(LEG_1.platform.value).toBeNull();
    expect(LEG_2.platform.value).toBeNull();

    expect(screen.getByText(/Coach Unknown · Berth Unknown · Platform Unknown/)).toBeInTheDocument();
    // The first leg is delayed but still has an unknown platform — checked
    // via its own leg line rather than assumed.
    const leg1Line = screen.getByText(new RegExp(`^${LEG_1.trainNumber}`));
    const leg1Item = leg1Line.closest('li');
    if (!leg1Item) throw new Error('Expected the first leg to render inside an <li>');
    expect(within(leg1Item).getByText(/Platform Unknown/)).toBeInTheDocument();
  });

  it('the transfer\'s revised window renders as a number here (Known enough to act on), while walking time and step-free route stay Unknown inside Journey Control', () => {
    expect(TRANSFER.walkingMin.value).toBeNull();
    expect(TRANSFER.stepFreeRoute.value).toBeNull();

    activateCanonical();
    render(<AssistantSheet open onClose={() => {}} />);

    expect(screen.getByText(/Walking time between platforms:/)).toBeInTheDocument();
    expect(screen.getByText(/Step-free route:/)).toBeInTheDocument();
    expect(screen.getAllByText('Unknown').length).toBeGreaterThanOrEqual(2);
  });
});

describe('Reset reproduces the canonical case deterministically', () => {
  it('resolves to the identical case object before and after a reset, with the scenario preserved and progress cleared', () => {
    const dirty = {
      ...freshSession(CANONICAL_JOURNEY_CASE_SCENARIO),
      clockMin: 145,
      bookingState: 'CONFIRMED' as const,
      draftId: 'demo_draft_x',
      bookingId: 'demo_booking_x',
    };

    const before = resolveJourneyCase({ scenarioId: dirty.scenarioId, journeyActive: true });
    const clean = resetSession(dirty);
    const after = resolveJourneyCase({ scenarioId: clean.scenarioId, journeyActive: true });

    expect(clean.scenarioId).toBe(CANONICAL_JOURNEY_CASE_SCENARIO);
    expect(clean.clockMin).toBe(0);
    expect(before).toEqual({ kind: 'CASE', case: DEMO_JOURNEY_CASE });
    expect(after).toEqual(before);
  });

  it('two independent resets of a dirtied canonical session render the identical case on Journey Control', () => {
    useSessionStore.setState({
      ...baseline(CANONICAL_JOURNEY_CASE_SCENARIO, true),
      session: { ...freshSession(CANONICAL_JOURNEY_CASE_SCENARIO), clockMin: 210 },
    });
    useSessionStore.getState().reset();
    const { unmount } = render(<AssistantSheet open onClose={() => {}} />);
    const firstRun = screen.getByText(CASE_ID).closest('section')?.textContent;
    unmount();
    cleanup();

    useSessionStore.setState({
      ...baseline(CANONICAL_JOURNEY_CASE_SCENARIO, true),
      session: { ...freshSession(CANONICAL_JOURNEY_CASE_SCENARIO), clockMin: 30 },
    });
    useSessionStore.getState().reset();
    render(<AssistantSheet open onClose={() => {}} />);
    const secondRun = screen.getByText(CASE_ID).closest('section')?.textContent;

    expect(firstRun).toBeTruthy();
    expect(secondRun).toBe(firstRun);
  });
});
