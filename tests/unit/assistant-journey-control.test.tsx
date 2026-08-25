import { cleanup, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const push = vi.fn();
vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
  useRouter: () => ({ push }),
}));

import { AssistantSheet } from '@/components/assistant';
import { JourneyControl } from '@/components/assistant/JourneyControl';
import * as journeyCaseModule from '@/domain/assistant/journey-case';
import { GOVERNED_CAPABILITIES, routeForIntent } from '@/domain/assistant/journey-case';
import { DEMO_JOURNEY_CASE } from '@/mocks/fixtures/journey-case';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

// This suite has no vitest `globals: true`, so testing-library's automatic
// afterEach cleanup never registers — do it explicitly (see
// tests/unit/assistant-account-trust.test.tsx and tests/unit/screens.test.tsx).
afterEach(cleanup);

// The Journey Case fixture this suite exercises through <AssistantSheet> is
// bound to exactly one scenario (`resolveJourneyCase` in
// `src/domain/assistant/journey-case-selector.ts`): a case is no longer
// substituted onto whatever scenario happens to be active. Before that
// selector existed, `AssistantSheet` rendered `DEMO_JOURNEY_CASE` for ANY
// active journey, so this suite's default `freshSession()` (scenario
// `happy_path_confirmed`) happened to show it too. It now must select the
// scenario the case actually belongs to, or `<AssistantSheet>` renders the
// honest "case unavailable" state instead and every assertion below that
// expects Mumbai/Delhi/Dehradun content would fail for the right reason.
const baseline = () => ({
  session: freshSession('mumbai_delhi_dehradun_transfer'),
  demoJourneyActive: true,
  draft: null,
  savedPassengers: [],
  foodCart: null,
  serviceRequests: [],
  assistant: null,
  locale: 'en' as const,
});

beforeEach(() => {
  push.mockReset();
  useSessionStore.setState(baseline());
});

function renderActiveSheet() {
  return render(<AssistantSheet open onClose={() => {}} />);
}

describe('Journey Case isolation', () => {
  it('with no active journey, explains the absence and never borrows the demo case', () => {
    useSessionStore.setState({ ...baseline(), demoJourneyActive: false });
    render(<AssistantSheet open onClose={() => {}} />);

    expect(
      screen.getByText(
        'No journey case is selected, so there is nothing to control yet. Plan a journey and the case appears here with its legs, evidence and next safe action.',
      ),
    ).toBeInTheDocument();
    expect(screen.queryByText('Mumbai → Delhi → Dehradun')).not.toBeInTheDocument();
    expect(screen.queryByText('demo_pnr_MDD_48271')).not.toBeInTheDocument();
  });
});

describe('One shared case, not personas', () => {
  it('shows all five governed roles in one case without making them selectable personas', () => {
    renderActiveSheet();

    for (const capability of GOVERNED_CAPABILITIES) {
      expect(screen.queryByRole('button', { name: capability.label })).not.toBeInTheDocument();
      expect(screen.getAllByText(capability.label).length).toBeGreaterThanOrEqual(2);
    }

    expect(screen.getByText(/Payment, ticket change, cancellation, refund, identity and urgent escalation are never/)).toBeInTheDocument();
  });
});

describe('Two-leg disruption', () => {
  it('renders both legs and the transfer node with planned and revised windows', () => {
    renderActiveSheet();

    expect(screen.getByText('Mumbai Central → New Delhi')).toBeInTheDocument();
    expect(screen.getByText('New Delhi → Dehradun')).toBeInTheDocument();
    expect(screen.getByText(/Transfer at New Delhi/)).toBeInTheDocument();
    expect(screen.getByText('50 min')).toBeInTheDocument();
    expect(screen.getByText('12 min')).toBeInTheDocument();
  });
});

describe('Disruption sequence', () => {
  it('places observed change before the graph, then places impact after the transfer confidence envelope', () => {
    renderActiveSheet();

    const changeHeading = screen.getByRole('heading', { name: 'What changed:' });
    const impactHeading = screen.getByRole('heading', { name: 'What this means for you' });
    const impactSentence = screen.getByText(
      'Your Delhi transfer may be tight. The remaining transfer window is 12 minutes in this simulated case.',
    );
    const graphHeading = screen.getByRole('heading', { name: 'Your journey' });

    // DOCUMENT_POSITION_FOLLOWING (4): graph follows change, impact follows graph.
    expect(changeHeading.compareDocumentPosition(graphHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(graphHeading.compareDocumentPosition(impactHeading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(graphHeading.compareDocumentPosition(impactSentence) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('Evidence, confidence and limitations', () => {
  it('renders a provenance line with Source, Updated and Confidence, plus a visible limitation', () => {
    renderActiveSheet();

    const evidenceHeading = screen.getByRole('heading', { name: 'Evidence and limits' });
    const evidenceSection = evidenceHeading.closest('section');
    if (!evidenceSection) throw new Error('Expected the evidence heading to be inside a <section>');

    expect(evidenceSection.textContent).toMatch(/Source:/);
    expect(evidenceSection.textContent).toMatch(/Updated/);
    expect(evidenceSection.textContent).toMatch(/Confidence:/);
    expect(
      within(evidenceSection).getByText('Scenario-derived. Not a live running-status observation.'),
    ).toBeInTheDocument();
  });

  it('shows both Uncertain and Unknown as confidence labels somewhere in the case UI', () => {
    renderActiveSheet();
    const legButtons = screen
      .getAllByRole('button')
      .filter((button) => button.hasAttribute('aria-expanded') && /^Leg 1/.test(button.textContent ?? ''));
    fireEvent.click(legButtons[0]!);

    // The observed-change evidence line renders "Confidence: Uncertain".
    expect(screen.getAllByText(/Confidence: Uncertain/).length).toBeGreaterThan(0);
    // The expanded leg's platform evidence line renders "Confidence: Unknown".
    expect(screen.getAllByText(/Confidence: Unknown/).length).toBeGreaterThan(0);
  });
});

describe('Unknown stays unknown', () => {
  it('renders platform as Unknown when a leg is expanded, and never fabricates a platform number', () => {
    renderActiveSheet();

    const legButtons = screen.getAllByRole('button').filter((button) => button.hasAttribute('aria-expanded') && /^Leg 1/.test(button.textContent ?? ''));
    expect(legButtons).toHaveLength(1);
    fireEvent.click(legButtons[0]!);

    const legItem = legButtons[0]!.closest('li');
    if (!legItem) throw new Error('Expected the leg toggle to render inside an <li>');
    const platformDt = within(legItem)
      .getAllByText('Platform')
      .find((el) => el.tagName === 'DT');
    if (!platformDt) throw new Error('Expected a Platform <dt> inside the expanded leg detail');
    const detailRow = platformDt.closest('div');
    if (!detailRow) throw new Error('Expected the Platform row to render inside a <div>');
    expect(within(detailRow).getByText('Unknown')).toBeInTheDocument();
    // No fabricated platform digits anywhere in that row.
    expect(detailRow.textContent).not.toMatch(/Platform\s*\d/);
  });

  it("renders the transfer's walking time and step-free route as Unknown", () => {
    renderActiveSheet();

    expect(screen.getByText(/Walking time between platforms:/)).toBeInTheDocument();
    expect(screen.getByText(/Step-free route:/)).toBeInTheDocument();
    // Both facts are UNKNOWN in the demo ledger, so "Unknown" renders for each.
    expect(screen.getAllByText('Unknown').length).toBeGreaterThanOrEqual(2);
  });
});

describe('Plan B accept', () => {
  it('clicking the primary action records an ACCEPTED decision and points at /plan/results', () => {
    renderActiveSheet();

    const link = screen.getByRole('link', { name: 'Compare safe options' });
    expect(link).toHaveAttribute('href', '/plan/results');

    fireEvent.click(link);

    const decisionsHeading = screen.getByRole('heading', { name: 'Decision history' });
    const decisionsSection = decisionsHeading.closest('section');
    if (!decisionsSection) throw new Error('Expected Decision history to render inside a <section>');
    expect(within(decisionsSection).getByText('ACCEPTED')).toBeInTheDocument();
    expect(decisionsSection.textContent).toMatch(/Opened comparison for: Compare a later Dehradun connection/);
  });
});

describe('Plan B decline preserves the original plan', () => {
  it('shows "No change was made", records a DECLINED decision, and keeps the original plan intact', () => {
    renderActiveSheet();

    fireEvent.click(screen.getByRole('button', { name: 'Keep my original plan' }));

    expect(
      screen.getByText('No change was made. Your original plan is unchanged and this option stays available.'),
    ).toBeInTheDocument();

    const decisionsHeading = screen.getByRole('heading', { name: 'Decision history' });
    const decisionsSection = decisionsHeading.closest('section');
    if (!decisionsSection) throw new Error('Expected Decision history to render inside a <section>');
    expect(within(decisionsSection).getByText('DECLINED')).toBeInTheDocument();
    expect(decisionsSection.textContent).toMatch(/Declined: Compare a later Dehradun connection/);

    fireEvent.click(screen.getByRole('button', { name: 'Your original plan' }));
    expect(
      screen.getByText(
        'Mumbai Central 16:35 → New Delhi 10:10, then New Delhi 11:00 → Dehradun 17:20, with a planned 50-minute self-transfer at New Delhi.',
      ),
    ).toBeInTheDocument();
  });
});

describe('Original plan retained and inspectable', () => {
  it('expanding "Your original plan" shows the original itinerary summary', () => {
    renderActiveSheet();

    fireEvent.click(screen.getByRole('button', { name: 'Your original plan' }));

    expect(
      screen.getByText(
        'Mumbai Central 16:35 → New Delhi 10:10, then New Delhi 11:00 → Dehradun 17:20, with a planned 50-minute self-transfer at New Delhi.',
      ),
    ).toBeInTheDocument();
  });
});

describe('Closed navigation allowlist', () => {
  it('every anchor rendered inside the assistant has a same-origin, root-relative href', () => {
    renderActiveSheet();

    // Open the original-plan disclosure; every assistant action remains a
    // same-origin closed route regardless of other case detail.
    fireEvent.click(screen.getByRole('button', { name: 'Your original plan' }));

    const anchors = screen.getAllByRole('link');
    expect(anchors.length).toBeGreaterThan(0);
    for (const anchor of anchors) {
      const href = anchor.getAttribute('href') ?? '';
      expect(href.startsWith('/')).toBe(true);
      expect(href).not.toMatch(/^https?:/i);
      expect(href).not.toMatch(/^javascript:/i);
    }

    // Same allowlist check across each of the five prepared-question responses.
    const questions = [
      'RAC ka matlab kya hai?',
      'Mera train late hai kya?',
      'Khana order kar sakta hoon?',
      'Payment kat gaya ticket nahi bana.',
      'Mera refund kahan hai?',
    ];
    for (const question of questions) {
      fireEvent.click(screen.getByRole('button', { name: question }));
      for (const anchor of screen.getAllByRole('link')) {
        const href = anchor.getAttribute('href') ?? '';
        expect(href.startsWith('/')).toBe(true);
        expect(href).not.toMatch(/^https?:/i);
        expect(href).not.toMatch(/^javascript:/i);
      }
    }
  });

  it('routeForIntent returns null when the required id is missing, and the module exposes no raw-URL function', () => {
    expect(routeForIntent('food', {})).toBeNull();
    expect(routeForIntent('live', {})).toBeNull();
    expect(routeForIntent('service', {})).toBeNull();
    expect(routeForIntent('refund', {})).toBeNull();
    expect(routeForIntent('recovery', {})).toBeNull();
    // "compare" and "ticket" (via "live") do not require an id, or are
    // already covered above — this is the negative case for id-bearing kinds.

    const functionExports = Object.entries(journeyCaseModule)
      .filter(([, value]) => typeof value === 'function')
      .map(([name]) => name)
      .sort();
    // The only functions this module exports: a fact constructor and the
    // closed intent → route mapper. Neither accepts a raw URL.
    expect(functionExports).toEqual(['evidenced', 'routeForIntent']);
  });
});

describe('No high-consequence assistant write', () => {
  it('exposes no control that would complete a payment, cancellation, refund, or identity action', () => {
    render(
      <JourneyControl
        journeyCase={DEMO_JOURNEY_CASE}
        journeyId={null}
        draftId={null}
        decisions={[]}
        onDecision={() => {}}
      />,
    );

    fireEvent.click(screen.getByRole('button', { name: 'Your original plan' }));

    const controls = [...screen.getAllByRole('button'), ...screen.getAllByRole('link')];
    for (const control of controls) {
      const name = control.getAttribute('aria-label') ?? control.textContent ?? '';
      expect(name).not.toMatch(/pay|cancel ticket|refund now|verify identity|kyc/i);
    }

    expect(
      screen.getByText(
        /Payment, ticket change, cancellation, refund, identity and urgent escalation are never\s*completed here\./,
      ),
    ).toBeInTheDocument();
  });
});

describe('Return linkage', () => {
  it('renders the linked return as "Not assessed yet", never "not affected"', () => {
    renderActiveSheet();

    expect(screen.getByText('Not assessed yet')).toBeInTheDocument();
    expect(screen.queryByText(/not affected/i)).not.toBeInTheDocument();
  });
});

describe('Offline', () => {
  it('shows the Plan B action as unavailable offline instead of an active link', () => {
    render(
      <JourneyControl
        journeyCase={DEMO_JOURNEY_CASE}
        journeyId={null}
        draftId={null}
        decisions={[]}
        onDecision={() => {}}
        offline
      />,
    );

    expect(screen.getByText('Compare safe options — unavailable offline')).toBeInTheDocument();
    expect(screen.queryByRole('link', { name: /Compare safe options/ })).not.toBeInTheDocument();
  });
});

describe('Hindi/Hinglish', () => {
  it('with locale set to hi, the prepared-question fallback still renders and answers in Devanagari', () => {
    useSessionStore.setState({ ...baseline(), locale: 'hi' });
    renderActiveSheet();

    fireEvent.click(screen.getByRole('button', { name: 'RAC ka matlab kya hai?' }));

    expect(
      screen.getByText('आप ट्रेन में यात्रा कर सकते हैं। चार्ट बनने तक सीट या बर्थ बदल सकती है।'),
    ).toBeInTheDocument();
  });
});

describe('Prepared questions remain the fallback', () => {
  it('renders exactly five prepared questions, each producing a deterministic, Simulated-sourced answer', () => {
    renderActiveSheet();

    const group = screen.getByRole('group', { name: 'Prepared questions' });
    expect(within(group).getAllByRole('button')).toHaveLength(5);

    fireEvent.click(screen.getByRole('button', { name: 'RAC ka matlab kya hai?' }));
    expect(screen.getByText(/Source: simulated local journey state/)).toBeInTheDocument();
  });
});

describe('Simulated labelling', () => {
  it('shows "Simulated for prototype" on the case header', () => {
    renderActiveSheet();
    expect(screen.getByText('Simulated for prototype')).toBeInTheDocument();
  });
});

describe('Keyboard and screen reader affordances', () => {
  it('renders a labelled modal dialog, aria-expanded disclosures that toggle, and 44px targets', () => {
    renderActiveSheet();

    const dialog = screen.getByRole('dialog', { name: 'Journey Control' });
    expect(dialog).toHaveAttribute('aria-modal', 'true');

    const disclosureButtons = screen.getAllByRole('button').filter((button) => button.hasAttribute('aria-expanded'));
    // Two leg toggles + the original-plan disclosure.
    expect(disclosureButtons.length).toBeGreaterThanOrEqual(3);

    for (const button of disclosureButtons) {
      const before = button.getAttribute('aria-expanded');
      fireEvent.click(button);
      const after = button.getAttribute('aria-expanded');
      expect(after).not.toBe(before);
    }

    const originalPlanButton = screen.getByRole('button', { name: 'Your original plan' });
    expect(originalPlanButton).toHaveClass('min-h-11');
  });
});

describe('No microphone or voice affordance', () => {
  it('has no mic/voice control, no file input, and no media element', () => {
    const { container } = renderActiveSheet();

    fireEvent.click(screen.getByRole('button', { name: 'Your original plan' }));

    const controls = [...screen.getAllByRole('button'), ...screen.getAllByRole('link')];
    for (const control of controls) {
      const name = control.getAttribute('aria-label') ?? control.textContent ?? '';
      expect(name).not.toMatch(/microphone|voice|listen|speak|record/i);
    }

    expect(container.querySelectorAll('input[type="file"]').length).toBe(0);
    expect(container.querySelectorAll('audio, video').length).toBe(0);
  });
});
