import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';

import { ConfidenceNote, Freshness, RailProgress, StatusExplained } from '@/components/rail';
import type { RailStep } from '@/components/rail';
import type { AvailabilityBand } from '@/domain/rail/types';
import { iso, observed } from '@/domain/shared/primitives';

// vitest.config.mts does not enable `test.globals`, so @testing-library/react's
// auto-cleanup (which only registers when it finds a global `afterEach`) never
// fires on its own here. Several tests below call `render` more than once
// across the file's `it` blocks, so without this every later `screen.getByText`
// would collide with DOM left over from earlier tests.
afterEach(() => {
  cleanup();
});

// ─────────────────────────────────────────────────────────────
// RailProgress — genericity is the whole point of this component.
// ─────────────────────────────────────────────────────────────

describe('RailProgress', () => {
  // The exact same RailStep[] shape drives booking steps in the design
  // (Train ━ Passengers ━ Review ━ Pay) — proving one component, one prop
  // contract, both orientations.
  const bookingSteps: RailStep[] = [
    { key: 'train', label: 'Train', state: 'done' },
    { key: 'passengers', label: 'Passengers', state: 'done' },
    { key: 'review', label: 'Review', state: 'current' },
    { key: 'pay', label: 'Pay', state: 'todo' },
  ];

  it('renders horizontal and vertical orientations from the same props shape', () => {
    const { container: horizontal } = render(<RailProgress steps={bookingSteps} orientation="horizontal" />);
    const { container: vertical } = render(<RailProgress steps={bookingSteps} orientation="vertical" />);

    for (const step of bookingSteps) {
      expect(horizontal).toHaveTextContent(step.label);
      expect(vertical).toHaveTextContent(step.label);
    }

    // Both are the same semantic list structure — <ol><li>... — regardless of layout.
    expect(horizontal.querySelector('ol')).toBeInTheDocument();
    expect(vertical.querySelector('ol')).toBeInTheDocument();
    expect(horizontal.querySelectorAll('li')).toHaveLength(bookingSteps.length);
    expect(vertical.querySelectorAll('li')).toHaveLength(bookingSteps.length);
  });

  it('puts aria-current="step" on exactly the current step, in both orientations', () => {
    const { container: horizontal } = render(<RailProgress steps={bookingSteps} orientation="horizontal" />);
    const { container: vertical } = render(<RailProgress steps={bookingSteps} orientation="vertical" />);

    for (const container of [horizontal, vertical]) {
      const current = container.querySelectorAll('[aria-current="step"]');
      expect(current).toHaveLength(1);
      expect(current[0]).toHaveTextContent('Review');
    }
  });

  it('drives a completely different domain — refund progress — from the identical component and prop shape', () => {
    // Requested ━ Approved ━ Bank ━ Refunded (BUILD/03_DESIGN.md §5).
    const refundSteps: RailStep[] = [
      { key: 'requested', label: 'Requested', sublabel: '14:28:04', state: 'done' },
      { key: 'approved', label: 'Approved', sublabel: '14:28:11', state: 'done' },
      { key: 'bank', label: 'Bank', sublabel: 'Usually under 2 minutes', state: 'current' },
      { key: 'refunded', label: 'Refunded', state: 'todo' },
    ];

    render(<RailProgress steps={refundSteps} orientation="vertical" />);

    // Same rendering rules as booking: current step carries aria-current,
    // done steps read as done, todo steps read as todo — no refund-specific
    // branch anywhere in the component.
    const current = screen.getByText('Bank').closest('li');
    expect(current).toHaveAttribute('aria-current', 'step');
    expect(screen.getByText('Usually under 2 minutes')).toBeInTheDocument();

    const doneItem = screen.getByText('Requested').closest('li');
    expect(doneItem).not.toHaveAttribute('aria-current');

    const todoItem = screen.getByText('Refunded').closest('li');
    expect(todoItem).not.toHaveAttribute('aria-current');
  });

  it('never mixes state with colour alone — done/current/todo each carry distinct classes', () => {
    const { container } = render(<RailProgress steps={bookingSteps} orientation="horizontal" />);
    const items = container.querySelectorAll('li');

    const doneDot = items[0].querySelector('span.rounded-full');
    const currentDot = items[2].querySelector('span.rounded-full');
    const todoDot = items[3].querySelector('span.rounded-full');

    expect(doneDot?.className).toContain('bg-cnf');
    expect(currentDot?.className).toContain('border-action');
    expect(todoDot?.className).toContain('border-divider');
  });
});

// ─────────────────────────────────────────────────────────────
// StatusExplained — the code + meaning + action grammar.
// ─────────────────────────────────────────────────────────────

describe('StatusExplained', () => {
  const cases: Array<{ band: AvailabilityBand; codeContains: string; meaning: string }> = [
    { band: { kind: 'AVAILABLE', count: 7 }, codeContains: 'AVAILABLE 7', meaning: 'Confirmed. You have a berth.' },
    { band: { kind: 'RAC', position: 8 }, codeContains: 'RAC 8', meaning: 'You can board. Your final berth may change.' },
    { band: { kind: 'WL', position: 12 }, codeContains: 'WL 12', meaning: 'Not confirmed yet. See why.' },
    { band: { kind: 'GNWL', position: 45 }, codeContains: 'GNWL 45', meaning: 'Unlikely on this date. See alternatives.' },
    { band: { kind: 'NOT_AVAILABLE' }, codeContains: 'NOT AVAILABLE', meaning: 'No berths left in this class.' },
  ];

  it.each(cases)('renders code, meaning and the next action for $band.kind', ({ band, codeContains, meaning }) => {
    const onAction = vi.fn();
    const { container } = render(
      <StatusExplained band={band} meaning={meaning} actionLabel="See details" onAction={onAction} />,
    );

    expect(container).toHaveTextContent(codeContains);
    expect(container).toHaveTextContent(meaning);
    const action = screen.getByText('See details');
    expect(action.tagName).toBe('BUTTON');
  });

  it('gives each band kind a structurally distinct marker, not just a different colour', () => {
    const markers = cases.map(({ band }) => {
      const { container } = render(<StatusExplained band={band} meaning="x" />);
      return container.querySelector(`[data-marker="${band.kind}"]`);
    });

    // NOT_AVAILABLE is a cross, drawn as an <svg> — fundamentally different
    // from the circular <span> markers used by every other kind.
    const [available, rac, wl, gnwl, notAvailable] = markers;
    expect(available?.tagName).toBe('SPAN');
    expect(rac?.tagName).toBe('SPAN');
    expect(wl?.tagName).toBe('SPAN');
    expect(gnwl?.tagName).toBe('SPAN');
    expect(notAvailable?.tagName).toBe('svg'); // SVG elements report lowercase tagName in jsdom

    // RAC is the sanctioned gradient half-dot — the only marker with an inline gradient.
    expect(rac?.getAttribute('style')).toContain('linear-gradient');
    expect(available?.getAttribute('style')).toBeFalsy();

    // WL is a solid open ring; GNWL is the same ring, dashed. Structurally distinct border styles.
    expect(wl?.className).toContain('border-2');
    expect(wl?.className).not.toContain('dashed');
    expect(gnwl?.className).toContain('border-dashed');
  });

  it('always renders the basis AND the "Not a guarantee" caption whenever confidence is given', () => {
    render(
      <StatusExplained
        band={{ kind: 'WL', position: 12 }}
        meaning="Not confirmed yet. See why."
        confidence={{ level: 'likely', basis: "Based on this train's last 30 days at this quota." }}
      />,
    );

    expect(screen.getByText("Based on this train's last 30 days at this quota.")).toBeInTheDocument();
    expect(screen.getByText('Not a guarantee. Simulated.')).toBeInTheDocument();
  });

  it('renders neither the basis nor the caption when no confidence is given', () => {
    render(<StatusExplained band={{ kind: 'RAC', position: 8 }} meaning="You can board." />);
    expect(screen.queryByText('Not a guarantee. Simulated.')).not.toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────
// Freshness — never omits "Simulated", flips to stale honestly.
// ─────────────────────────────────────────────────────────────

describe('Freshness', () => {
  const updatedAt = iso('2026-08-24T10:00:00+05:30');
  const value = observed('demo-value', updatedAt);

  it('always contains the word "Simulated" when fresh', () => {
    const now = iso('2026-08-24T10:02:00+05:30'); // 2 minutes old, under the 5-minute default
    render(<Freshness observed={value} now={now} />);
    expect(screen.getByText(/Simulated/)).toBeInTheDocument();
    expect(screen.getByText(/Updated 10:00/)).toBeInTheDocument();
  });

  it('flips to the stale message past staleAfterMin, and still says "Simulated"', () => {
    const now = iso('2026-08-24T10:12:00+05:30'); // 12 minutes old, over the 5-minute default
    const { container } = render(<Freshness observed={value} now={now} />);

    expect(screen.getByText(/12 min ago/)).toBeInTheDocument();
    expect(screen.getByText(/may have changed/)).toBeInTheDocument();
    expect(container).toHaveTextContent('Simulated');
    expect(container.querySelector('span')?.className).toContain('text-warning');
  });

  it('honours a custom staleAfterMin threshold', () => {
    const now = iso('2026-08-24T10:12:00+05:30'); // 12 minutes old
    render(<Freshness observed={value} now={now} staleAfterMin={30} />);
    // Still under the raised threshold — reads as fresh, not stale.
    expect(screen.getByText(/Updated 10:00/)).toBeInTheDocument();
    expect(screen.queryByText(/may have changed/)).not.toBeInTheDocument();
  });
});

// ─────────────────────────────────────────────────────────────
// ConfidenceNote — basis is required, never a default.
// ─────────────────────────────────────────────────────────────

describe('ConfidenceNote', () => {
  it('renders the level word, the basis, and the "Not a guarantee" caption', () => {
    render(<ConfidenceNote level="likely" basis="Based on this train's last 30 days at this quota." />);
    expect(screen.getByText('Likely to confirm')).toBeInTheDocument();
    expect(screen.getByText("Based on this train's last 30 days at this quota.")).toBeInTheDocument();
    expect(screen.getByText('Not a guarantee. Simulated.')).toBeInTheDocument();
  });

  it('renders the other two confidence levels with their own wording', () => {
    render(<ConfidenceNote level="uncertain" basis="Charting is not open yet." />);
    expect(screen.getByText('Uncertain')).toBeInTheDocument();

    render(<ConfidenceNote level="unlikely" basis="This quota rarely clears on this route." />);
    expect(screen.getByText('Unlikely')).toBeInTheDocument();
  });

  it('requires a basis at the type level — omitting it is a compile error, not a runtime default', () => {
    // @ts-expect-error basis is required — there is no honest default for "why".
    const missingBasis = <ConfidenceNote level="likely" />;
    expect(missingBasis).toBeTruthy();
  });
});
