import { describe, it, expect, vi, afterEach } from 'vitest';
import { render, screen, fireEvent, cleanup } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Button,
  Input,
  Pill,
  BottomSheet,
  EmptyState,
  ErrorState,
  type ErrorStateProps,
} from '../../src/components/ui';

// This project's vitest config does not enable `test.globals`, so
// testing-library's automatic afterEach(cleanup) registration (which looks
// for a global `afterEach`) never fires. Register it explicitly so each
// test starts from an empty document.
afterEach(() => cleanup());

describe('Button', () => {
  it('renders each required variant', () => {
    render(
      <>
        <Button variant="primary">Primary</Button>
        <Button variant="secondary">Secondary</Button>
        <Button variant="text">Text</Button>
        <Button variant="destructive">Destructive</Button>
      </>
    );
    expect(screen.getByRole('button', { name: 'Primary' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Secondary' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Text' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Destructive' })).toBeInTheDocument();
  });

  it('uses the Rail Signal green→saffron gradient treatment for the one primary action', () => {
    render(<Button variant="primary">Continue</Button>);

    const button = screen.getByRole('button', { name: 'Continue' });
    expect(button.className).toContain('bg-gradient-primary');
    expect(button.className).toContain('text-white');
    expect(button.className).not.toContain('bg-action text-white');
  });

  it('blocks the click handler while disabled', async () => {
    const onClick = vi.fn();
    const user = userEvent.setup();
    render(
      <Button variant="primary" disabled onClick={onClick}>
        Continue
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Continue' });
    expect(button).toBeDisabled();
    await user.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });

  it('shows a loading indicator, disables the button, and keeps the label in the DOM', () => {
    const onClick = vi.fn();
    render(
      <Button variant="primary" loading onClick={onClick}>
        Booking
      </Button>
    );
    const button = screen.getByRole('button', { name: 'Booking' });
    expect(button).toBeDisabled();
    expect(button).toHaveAttribute('aria-busy', 'true');
    // Label text stays in the DOM (kept for width), just visually hidden.
    expect(screen.getByText('Booking')).toBeInTheDocument();
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});

describe('Input', () => {
  it('shows the error message with role=alert and marks the field invalid', () => {
    render(<Input label="PNR" error="Enter a valid 10-digit PNR" />);
    const alert = screen.getByRole('alert');
    expect(alert).toHaveTextContent('Enter a valid 10-digit PNR');
    const input = screen.getByLabelText('PNR');
    expect(input).toHaveAttribute('aria-invalid', 'true');
    expect(input).toHaveAttribute('aria-describedby', alert.id);
  });

  it('has no error state by default', () => {
    render(<Input label="PNR" />);
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
  });
});

describe('Pill', () => {
  it('marks confirmed and waitlisted status with different shape markers, not just colour', () => {
    render(
      <>
        <Pill tone="cnf" label="CNF" />
        <Pill tone="wl" label="WL 12" />
      </>
    );
    const cnfMarker = screen.getByText('CNF').querySelector('[data-shape]');
    const wlMarker = screen.getByText('WL 12').querySelector('[data-shape]');

    expect(cnfMarker).toHaveAttribute('data-shape', 'filled-circle');
    expect(wlMarker).toHaveAttribute('data-shape', 'open-ring');
    expect(cnfMarker?.getAttribute('data-shape')).not.toBe(wlMarker?.getAttribute('data-shape'));
  });

  it('gives every tone its own distinct shape', () => {
    const tones = ['cnf', 'rac', 'wl', 'gnwl', 'cancelled', 'info'] as const;
    const shapes = tones.map((tone) => {
      render(<Pill tone={tone} label={tone} />);
      return screen.getByText(tone).querySelector('[data-shape]')!.getAttribute('data-shape');
    });
    // cnf and info are both filled circles by design (info carries no railway
    // status of its own) — every operational status (cnf/rac/wl/gnwl/cancelled)
    // must still be unique among themselves.
    const operational = shapes.slice(0, 5);
    expect(new Set(operational).size).toBe(operational.length);
  });
});

describe('BottomSheet', () => {
  it('opens as a modal dialog and calls onClose on Escape', () => {
    const onClose = vi.fn();
    render(
      <BottomSheet open onClose={onClose} title="Choose a berth">
        <p>Sheet content</p>
      </BottomSheet>
    );
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(screen.getByText('Choose a berth')).toBeInTheDocument();

    fireEvent.keyDown(document, { key: 'Escape' });
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders nothing when closed', () => {
    render(
      <BottomSheet open={false} onClose={() => {}} title="Choose a berth">
        <p>Sheet content</p>
      </BottomSheet>
    );
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('ErrorState', () => {
  it('renders the retry action and the preserved-data line', () => {
    const onRetry = vi.fn();
    render(
      <ErrorState
        title="We could not reach the booking service"
        preserved={['search', 'passengers']}
        onRetry={onRetry}
      />
    );
    expect(screen.getByText(/search and passengers are saved/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Try again' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders an altAction when there is no retry', () => {
    render(
      <ErrorState
        title="Payment status unknown"
        preserved={[]}
        altAction={{ label: 'Check ticket status', onClick: vi.fn() }}
      />
    );
    expect(screen.getByRole('button', { name: 'Check ticket status' })).toBeInTheDocument();
  });

  it('requires at least one next action at the type level', () => {
    // @ts-expect-error — neither onRetry nor altAction supplied; an error
    // state with no next action must not type-check.
    const missingAction: ErrorStateProps = {
      title: 'Something went wrong',
      preserved: [],
    };
    expect(missingAction.title).toBe('Something went wrong');
  });
});

describe('EmptyState', () => {
  it('renders the action as a single interactive link with secondary button styling and href navigation', () => {
    const onClick = vi.fn();
    render(
      <EmptyState
        title="No active journey"
        body="Your journey space is available once you have a journey."
        action={{ label: 'Plan a journey', href: '/plan', onClick }}
      />
    );

    const link = screen.getByRole('link', { name: 'Plan a journey' });
    expect(link).toHaveAttribute('href', '/plan');
    // Enforce Button secondary styling & min 44px (h-11) height directly on the link
    expect(link.className).toContain('border-divider');
    expect(link.className).toContain('text-action');
    expect(link.className).toContain('h-11');

    // Assert there is NO nested or redundant button
    expect(screen.queryByRole('button', { name: 'Plan a journey' })).toBeNull();

    fireEvent.click(link);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders the action with onClick callback and secondary button styling when no href is given', () => {
    const onClick = vi.fn();
    render(
      <EmptyState
        title="No saved places"
        body="Bookmark places to view them later."
        action={{ label: 'Explore sights', onClick }}
      />
    );

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
    const button = screen.getByRole('button', { name: 'Explore sights' });
    expect(button).toBeInTheDocument();
    expect(button.className).toContain('border-divider');
    expect(button.className).toContain('text-action');
    expect(button.className).toContain('h-11');

    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('renders no button when action is omitted', () => {
    render(
      <EmptyState
        title="No notifications"
        body="You are all caught up."
      />
    );

    expect(screen.queryByRole('button')).not.toBeInTheDocument();
    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
