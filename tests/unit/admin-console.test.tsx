import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { AdminDashboard } from '@/app/admin/AdminDashboard';
import { NAV_ITEMS, ACCOUNT_SUB_NAV_ITEMS } from '@/components/shell/nav-items';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature C7 — Admin Console', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
    });
  });

  it('renders admin console with scenario switcher and clock controls', () => {
    render(<AdminDashboard />);

    expect(screen.getByText(/yaatri admin & state inspector/i)).toBeInTheDocument();
    expect(screen.getByText(/deterministic clock stepper/i)).toBeInTheDocument();
    expect(screen.getAllByText(/happy_path_confirmed/i).length).toBeGreaterThan(0);
  });

  it('advances simulated clock when stepper button is clicked', () => {
    render(<AdminDashboard />);

    const stepBtn = screen.getByRole('button', { name: /\+15 minutes/i });
    fireEvent.click(stepBtn);

    expect(useSessionStore.getState().session.clockMin).toBe(15);
  });

  it('enforces that admin route is isolated and NEVER included in passenger nav', () => {
    const allNavHrefs = [...NAV_ITEMS, ...ACCOUNT_SUB_NAV_ITEMS].map((item) => item.href);

    expect(allNavHrefs).not.toContain('/admin');
  });
});
