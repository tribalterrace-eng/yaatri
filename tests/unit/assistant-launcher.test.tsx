import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
}));

import { AssistantLauncher } from '@/components/shell';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

// This suite has no vitest `globals: true`, so testing-library's automatic
// afterEach cleanup never registers — do it explicitly (see tests/unit/screens.test.tsx).
afterEach(cleanup);

beforeEach(() => {
  useSessionStore.setState({ session: freshSession('happy_path_confirmed'), demoJourneyActive: false });
});

describe('AssistantLauncher — Quick Help dock', () => {
  it('uses a labelled shell dock above BottomNav and opens the existing assistant sheet', () => {
    render(<AssistantLauncher />);

    const dock = screen.getByRole('region', { name: 'Quick Help' });
    const trigger = screen.getByRole('button', { name: 'Open Quick Help' });

    // The dock belongs to an in-flow shell row. It is not a floating control
    // that can cover cards, fares, or primary actions while content scrolls.
    expect(dock).toHaveClass('shrink-0');
    expect(dock).not.toHaveClass('fixed');
    expect(trigger).toHaveClass('min-h-11');

    fireEvent.click(trigger);
    expect(screen.getByRole('dialog', { name: 'Journey Control' })).toBeInTheDocument();
  });

  it('names the entry Journey Control only when the canonical case resolves', () => {
    const { rerender } = render(<AssistantLauncher />);
    expect(screen.getByRole('button', { name: 'Open Quick Help' })).toBeInTheDocument();
    expect(screen.queryByText('Journey Control')).not.toBeInTheDocument();

    useSessionStore.setState({
      session: freshSession('mumbai_delhi_dehradun_transfer'),
      demoJourneyActive: true,
    });
    rerender(<AssistantLauncher />);

    expect(screen.getByRole('button', { name: 'Open Journey Control' })).toBeInTheDocument();
    expect(screen.getByText('Journey Control')).toBeInTheDocument();
  });

  it('uses Hindi Quick Help labels when Hindi is selected', () => {
    useSessionStore.setState({ locale: 'hi' });
    render(<AssistantLauncher />);

    expect(screen.getByRole('region', { name: 'त्वरित मदद' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'त्वरित मदद खोलें' })).toBeInTheDocument();
  });
});
