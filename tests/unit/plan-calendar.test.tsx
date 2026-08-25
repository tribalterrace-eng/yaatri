import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ArpCalendarModal } from '@/components/plan/ArpCalendarModal';
import { calculateDateEligibility } from '@/domain/rail/arp';

// Fixed "today" for every test: 2026-08-25 in IST.
const NOW_AFTER_OPEN = new Date('2026-08-25T10:00:00+05:30');
const NOW_BEFORE_0800 = new Date('2026-08-25T07:30:00+05:30');
const NOW_AFTER_0800 = new Date('2026-08-25T08:15:00+05:30');

function renderModal(overrides: Partial<React.ComponentProps<typeof ArpCalendarModal>> = {}) {
  const onClose = vi.fn();
  const onSelectDate = vi.fn();
  const { unmount } = render(
    <ArpCalendarModal
      open
      onClose={onClose}
      selectedDate="2026-08-25"
      onSelectDate={onSelectDate}
      now={NOW_AFTER_OPEN}
      {...overrides}
    />,
  );
  return { onClose, onSelectDate, unmount };
}

describe('ArpCalendarModal', () => {
  it('renders weekday column headers and a labelled grid', () => {
    renderModal();
    const grid = screen.getByRole('grid');
    expect(grid).toHaveAttribute('aria-label', 'August 2026');

    const headers = within(grid).getAllByRole('columnheader');
    expect(headers.map((h) => h.textContent)).toEqual(['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun']);
  });

  it('month navigation: Next month advances the heading, Previous month is disabled in the current month', async () => {
    const user = userEvent.setup();
    renderModal();

    expect(screen.getByRole('heading', { name: 'August 2026' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Next month' }));
    expect(screen.getByRole('heading', { name: 'September 2026' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Previous month' })).toBeEnabled();
  });

  it('shows the exact "Bookable through" label matching calculateDateEligibility', () => {
    renderModal();
    const eligibility = calculateDateEligibility({ now: NOW_AFTER_OPEN });
    expect(eligibility.maxJourneyDate).toBe('2026-10-24');

    expect(screen.getByText('Bookable through')).toBeInTheDocument();
    expect(screen.getByText('24 October 2026')).toBeInTheDocument();
  });

  it('exposes a disabled-date reason in the accessible name, not a tooltip', () => {
    renderModal();
    // 24 August 2026 is in the past relative to "today" (25 August 2026),
    // and is visible in the initial (August) month grid.
    const button = screen.getByRole('button', {
      name: '24 August 2026, unavailable: Past dates cannot be booked',
    });
    expect(button).toBeDisabled();
    expect(button.getAttribute('aria-label')).toMatch(/unavailable/i);
    expect(button.getAttribute('aria-label')).toMatch(/Past dates cannot be booked/);
  });

  it('disables the opening-day quick jump before 08:00 IST and enables it after', () => {
    const { unmount } = renderModal({ now: NOW_BEFORE_0800 });
    const beforeButton = screen.getByRole('button', { name: /Opening day \(60d\).*unavailable.*08:00 IST/ });
    expect(beforeButton).toBeDisabled();
    unmount();

    renderModal({ now: NOW_AFTER_0800 });
    const afterButton = screen.getByRole('button', { name: /^Opening day \(60d\), 24 October 2026$/ });
    expect(afterButton).toBeEnabled();
  });

  it('renders every quick jump, and clicking Today selects today and closes the sheet', async () => {
    const user = userEvent.setup();
    const { onSelectDate, onClose } = renderModal();

    for (const label of ['Today', 'Tomorrow', 'Next weekend', '30 days']) {
      expect(screen.getByRole('button', { name: new RegExp(`^${label}`) })).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: /^Opening day/ })).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /^Today,/ }));
    expect(onSelectDate).toHaveBeenCalledWith('2026-08-25');
    expect(onClose).toHaveBeenCalled();
  });

  it('shows the origin-station caveat text', () => {
    renderModal();
    expect(
      screen.getByText(/Calculated from train origin station departure date.*not individual boarding station\./),
    ).toBeInTheDocument();
  });

  it('reaches the UI with a train-refined shorter window', () => {
    renderModal({ trainNumber: '12015' });
    expect(
      screen.getByText(/Refined for 12015: This train's simulated booking window is shorter \(30 days\)\./),
    ).toBeInTheDocument();
    // The train-specific window is shorter than the standard 60-day window.
    expect(screen.getByText('24 September 2026')).toBeInTheDocument();
  });

  it('reaches the UI with a quota-refined later maxJourneyDate', () => {
    const standard = calculateDateEligibility({ now: NOW_AFTER_OPEN });
    const ft = calculateDateEligibility({ now: NOW_AFTER_OPEN, quota: 'FT' });
    expect(ft.maxJourneyDate > standard.maxJourneyDate).toBe(true);
    expect(ft.maxJourneyDate).toBe('2027-08-25');

    renderModal({ quota: 'FT', trainNumber: '99999' });
    expect(screen.getByText('25 August 2027')).toBeInTheDocument();
  });

  it('is a labelled dialog and Escape closes it', () => {
    const { onClose } = renderModal();
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveAttribute('aria-modal', 'true');
    expect(dialog).toHaveAccessibleName('Select journey date');

    document.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    expect(onClose).toHaveBeenCalled();
  });

  it('uses a centered, height-constrained desktop dialog while retaining the mobile sheet treatment', () => {
    renderModal();

    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveClass(
      'bottom-0',
      'sm:bottom-auto',
      'sm:left-1/2',
      'sm:top-1/2',
      'sm:-translate-x-1/2',
      'sm:-translate-y-1/2',
      'sm:max-h-[calc(100vh-64px)]',
    );
    expect(within(dialog).getByRole('grid')).toBeInTheDocument();
  });

  it('gives every date-cell and quick-jump button a min-height of at least 44px', () => {
    renderModal();
    const todayCell = screen.getByRole('button', { name: /25 August 2026, today/ });
    expect(todayCell.className).toMatch(/\bh-11\b/);

    const todayJump = screen.getByRole('button', { name: /^Today,/ });
    expect(todayJump.className).toMatch(/\bmin-h-11\b/);
  });
});
