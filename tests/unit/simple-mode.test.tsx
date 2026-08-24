import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { SimpleModeToggle } from '@/components/shell/SimpleModeToggle';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature B8 — Simple Mode', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      simpleMode: false,
    });
    document.documentElement.removeAttribute('data-simple-mode');
  });

  it('renders Simple Mode toggle and defaults to OFF', () => {
    render(<SimpleModeToggle />);

    expect(screen.getByText('Simple Mode')).toBeInTheDocument();
    const toggle = screen.getByRole('switch');
    expect(toggle).toHaveAttribute('aria-checked', 'false');
    expect(document.documentElement.getAttribute('data-simple-mode')).toBeNull();
  });

  it('toggles Simple Mode ON and applies data-simple-mode attribute to document', () => {
    render(<SimpleModeToggle />);

    const toggle = screen.getByRole('switch');
    fireEvent.click(toggle);

    expect(useSessionStore.getState().simpleMode).toBe(true);
    expect(toggle).toHaveAttribute('aria-checked', 'true');
    expect(document.documentElement.getAttribute('data-simple-mode')).toBe('true');

    // Toggle OFF
    fireEvent.click(toggle);
    expect(useSessionStore.getState().simpleMode).toBe(false);
    expect(document.documentElement.getAttribute('data-simple-mode')).toBeNull();
  });
});
