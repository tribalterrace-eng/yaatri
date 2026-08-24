import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { DiscoverFeed } from '@/app/discover/DiscoverFeed';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature C1 — Discover Destinations', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      savedPlaces: [],
    });
  });

  it('renders destination attractions and category filters', () => {
    render(<DiscoverFeed />);

    expect(screen.getByRole('heading', { name: /discover destinations/i })).toBeInTheDocument();
    expect(screen.getByText('Gateway of India & Colaba')).toBeInTheDocument();
    expect(screen.getByText('Red Fort & Chandni Chowk')).toBeInTheDocument();
  });

  it('bookmarks place into session.savedPlaces when clicked', () => {
    render(<DiscoverFeed />);

    const saveBtn = screen.getAllByRole('button', { name: /save place/i })[0];
    fireEvent.click(saveBtn);

    const saved = useSessionStore.getState().savedPlaces;
    expect(saved).toHaveLength(1);
    expect(saved[0].id).toBe('attr_gate_of_india');
  });

  it('filters attractions by category tab', () => {
    render(<DiscoverFeed />);

    fireEvent.click(screen.getByRole('button', { name: /nature & views/i }));
    expect(screen.getByText('Marine Drive & Chowpatty')).toBeInTheDocument();
    expect(screen.queryByText('Red Fort & Chandni Chowk')).not.toBeInTheDocument();
  });
});
