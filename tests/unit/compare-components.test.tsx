import { afterEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen } from '@testing-library/react';

import { ClassQuotaSwitch, DateStrip, TrainRow } from '@/components/rail';
import type { Train, TrainSearchResult } from '@/domain/rail/types';
import { DAYS } from '@/domain/rail/types';
import { demoId, iso, minutesBetween, observed, rupees } from '@/domain/shared/primitives';

// vitest.config.mts does not enable `test.globals`, so @testing-library/react's
// auto-cleanup never registers on its own — every `it` below renders, so
// without this later `screen.getByText` calls would collide with DOM left
// over from earlier tests (same pattern as tests/unit/rail-primitives.test.tsx).
afterEach(() => {
  cleanup();
});

// ─────────────────────────────────────────────────────────────
// TrainRow
// ─────────────────────────────────────────────────────────────

function buildTrain(overrides: Partial<Train> = {}): Train {
  return {
    id: demoId('train', '12951'),
    number: '12951',
    name: 'Mumbai Rajdhani',
    runsOn: DAYS,
    departsAt: '16:55',
    classes: ['3A'],
    stops: [
      {
        stationCode: 'NDLS',
        arrivalOffsetMin: null,
        departureOffsetMin: 0,
        haltMin: 0,
        distanceKm: 0,
        foodDelivery: true,
      },
      {
        stationCode: 'BCT',
        arrivalOffsetMin: 935,
        departureOffsetMin: null,
        haltMin: 0,
        distanceKm: 1384,
        foodDelivery: false,
      },
    ],
    ...overrides,
  };
}

function buildResult(overrides: Partial<TrainSearchResult> = {}): TrainSearchResult {
  const departure = overrides.departure ?? iso('2026-08-25T16:55:00+05:30');
  const arrival = overrides.arrival ?? iso('2026-08-26T08:30:00+05:30');
  return {
    train: buildTrain(),
    departure,
    arrival,
    durationMin: minutesBetween(departure, arrival),
    availability: observed({ kind: 'AVAILABLE', count: 7 } as const, iso('2026-08-25T14:32:00+05:30')),
    farePerPassenger: rupees(2545),
    ...overrides,
  };
}

const now = iso('2026-08-25T14:35:00+05:30');

describe('TrainRow', () => {
  it('renders number, name, both times, duration and fare', () => {
    const result = buildResult();
    render(<TrainRow result={result} quota="GN" meaning="Confirmed on booking." now={now} />);

    expect(screen.getByText('12951')).toBeInTheDocument();
    expect(screen.getByText('Mumbai Rajdhani')).toBeInTheDocument();
    expect(screen.getByText('16:55')).toBeInTheDocument();
    expect(screen.getByText('08:30')).toBeInTheDocument();
    expect(screen.getByText('15h 35m')).toBeInTheDocument();
    expect(screen.getByText('₹2,545')).toBeInTheDocument();
  });

  it('renders the +1 marker for an overnight result', () => {
    const result = buildResult({
      departure: iso('2026-08-25T16:55:00+05:30'),
      arrival: iso('2026-08-26T08:30:00+05:30'),
    });
    render(<TrainRow result={result} quota="GN" meaning="Confirmed on booking." now={now} />);
    expect(screen.getByText('+1')).toBeInTheDocument();
  });

  it('does not render a +N marker for a same-day result', () => {
    const result = buildResult({
      departure: iso('2026-08-25T06:00:00+05:30'),
      arrival: iso('2026-08-25T14:00:00+05:30'),
    });
    render(<TrainRow result={result} quota="GN" meaning="Confirmed on booking." now={now} />);
    expect(screen.getByText('06:00')).toBeInTheDocument();
    expect(screen.getByText('14:00')).toBeInTheDocument();
    expect(screen.queryByText(/^\+\d/)).not.toBeInTheDocument();
  });

  it('shows the Tatkal chip only for quota TQ', () => {
    const result = buildResult();
    const { rerender } = render(<TrainRow result={result} quota="TQ" meaning="Confirmed on booking." now={now} />);
    expect(screen.getByText('Tatkal')).toBeInTheDocument();

    rerender(<TrainRow result={result} quota="GN" meaning="Confirmed on booking." now={now} />);
    expect(screen.queryByText('Tatkal')).not.toBeInTheDocument();
  });

  it('renders StatusExplained content — meaning text and the availability code', () => {
    const result = buildResult({
      availability: observed({ kind: 'RAC', position: 8 } as const, iso('2026-08-25T14:32:00+05:30')),
    });
    render(
      <TrainRow result={result} quota="GN" meaning="You can board. Your final berth may change." now={now} />,
    );
    expect(screen.getByText('You can board. Your final berth may change.')).toBeInTheDocument();
    expect(screen.getByText('RAC 8')).toBeInTheDocument();
  });

  it('passes confidence through to StatusExplained when the Observed carries confidence and basis', () => {
    const result = buildResult({
      availability: observed(
        { kind: 'WL', position: 12 } as const,
        iso('2026-08-25T14:32:00+05:30'),
        { confidence: 'likely', basis: "Based on this train's last 30 days at this quota." },
      ),
    });
    render(<TrainRow result={result} quota="GN" meaning="Not confirmed yet. See why." now={now} />);
    expect(screen.getByText("Based on this train's last 30 days at this quota.")).toBeInTheDocument();
    expect(screen.getByText('Not a guarantee. Simulated.')).toBeInTheDocument();
  });

  it('wraps the card in a next/link anchor when href is given', () => {
    const result = buildResult();
    const { container } = render(
      <TrainRow result={result} quota="GN" meaning="Confirmed on booking." href="/train/demo_train_12951" now={now} />,
    );
    const anchor = container.querySelector('a');
    expect(anchor).toBeInTheDocument();
    expect(anchor).toHaveAttribute('href', '/train/demo_train_12951');
  });

  it('does not use aria-current to communicate a selected train row', () => {
    const result = buildResult();
    const { container } = render(
      <TrainRow result={result} quota="GN" meaning="Confirmed on booking." href="/train/demo_train_12951" now={now} selected />,
    );

    expect(container.querySelector('a')).not.toHaveAttribute('aria-current');
  });
});

// ─────────────────────────────────────────────────────────────
// DateStrip
// ─────────────────────────────────────────────────────────────

describe('DateStrip', () => {
  const dates = ['2026-08-24', '2026-08-25', '2026-08-26', '2026-08-27', '2026-08-28'];

  it('renders a cell for every date', () => {
    render(<DateStrip dates={dates} selected="2026-08-25" onSelect={vi.fn()} tone="light" />);
    expect(screen.getAllByRole('button')).toHaveLength(dates.length);
  });

  it('marks the selected date with aria-pressed=true and others false', () => {
    render(<DateStrip dates={dates} selected="2026-08-25" onSelect={vi.fn()} tone="navy" />);
    const buttons = screen.getAllByRole('button');
    const pressed = buttons.filter((button) => button.getAttribute('aria-pressed') === 'true');
    expect(pressed).toHaveLength(1);
    expect(pressed[0]).toHaveAttribute('aria-pressed', 'true');

    const unpressed = buttons.filter((button) => button !== pressed[0]);
    for (const button of unpressed) {
      expect(button).toHaveAttribute('aria-pressed', 'false');
    }
  });

  it('calls onSelect with the clicked date, not the currently selected one', () => {
    const onSelect = vi.fn();
    render(<DateStrip dates={dates} selected="2026-08-25" onSelect={onSelect} tone="light" />);
    const buttons = screen.getAllByRole('button');
    fireEvent.click(buttons[3]); // 2026-08-27
    expect(onSelect).toHaveBeenCalledTimes(1);
    expect(onSelect).toHaveBeenCalledWith('2026-08-27');
  });
});

// ─────────────────────────────────────────────────────────────
// ClassQuotaSwitch
// ─────────────────────────────────────────────────────────────

describe('ClassQuotaSwitch', () => {
  it('calls onClassChange without touching onQuotaChange when a class chip is clicked', () => {
    const onClassChange = vi.fn();
    const onQuotaChange = vi.fn();
    render(
      <ClassQuotaSwitch
        classes={['SL', '3A', '2A', '1A']}
        selectedClass="3A"
        onClassChange={onClassChange}
        selectedQuota="GN"
        onQuotaChange={onQuotaChange}
      />,
    );

    fireEvent.click(screen.getByText('SL'));

    expect(onClassChange).toHaveBeenCalledTimes(1);
    expect(onClassChange).toHaveBeenCalledWith('SL');
    expect(onQuotaChange).not.toHaveBeenCalled();
  });

  it('calls onQuotaChange without touching onClassChange when a quota chip is clicked, and labels TQ as Tatkal', () => {
    const onClassChange = vi.fn();
    const onQuotaChange = vi.fn();
    render(
      <ClassQuotaSwitch
        classes={['SL', '3A']}
        selectedClass="3A"
        onClassChange={onClassChange}
        selectedQuota="GN"
        onQuotaChange={onQuotaChange}
      />,
    );

    const tatkalChip = screen.getByText('Tatkal');
    fireEvent.click(tatkalChip);

    expect(onQuotaChange).toHaveBeenCalledTimes(1);
    expect(onQuotaChange).toHaveBeenCalledWith('TQ');
    expect(onClassChange).not.toHaveBeenCalled();
  });

  it('offers the supported Foreign Tourist quota', () => {
    const onQuotaChange = vi.fn();
    render(
      <ClassQuotaSwitch
        classes={['SL', '3A']}
        selectedClass="3A"
        onClassChange={vi.fn()}
        selectedQuota="GN"
        onQuotaChange={onQuotaChange}
      />,
    );

    fireEvent.click(screen.getByText('Foreign Tourist'));
    expect(onQuotaChange).toHaveBeenCalledWith('FT');
  });

  it('reflects the selected class and quota via the underlying Chip selected state', () => {
    render(
      <ClassQuotaSwitch
        classes={['SL', '3A']}
        selectedClass="3A"
        onClassChange={vi.fn()}
        selectedQuota="TQ"
        onQuotaChange={vi.fn()}
      />,
    );
    expect(screen.getByText('3A').closest('button')).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByText('SL').closest('button')).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByText('Tatkal').closest('button')).toHaveAttribute('aria-pressed', 'true');
  });
});
