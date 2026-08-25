import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
  useRouter: () => ({ push: vi.fn() }),
}));

import { AssistantSheet } from '@/components/assistant';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

afterEach(() => {
  cleanup();
  vi.unstubAllGlobals();
});

beforeEach(() => {
  useSessionStore.setState({
    session: freshSession(),
    demoJourneyActive: true,
    draft: null,
    savedPassengers: [],
    foodCart: null,
    serviceRequests: [],
    assistant: null,
    locale: 'en',
  });
});

describe('AssistantSheet free-text helping chat', () => {
  it('submits a typed question with Enter and renders only the endpoint’s closed native action', async () => {
    const user = userEvent.setup();
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        ok: true,
        data: {
          text: '12951 is running 47 minutes late.',
          actions: [{ kind: 'live', label: 'View live status', journeyId: 'demo_journey_assistant' }],
          fallback: true,
        },
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(<AssistantSheet open onClose={() => {}} />);
    const input = screen.getByRole('textbox', { name: 'Ask about your journey' });
    await user.type(input, 'Is my train late?');
    await user.keyboard('{Enter}');

    await waitFor(() => expect(screen.getByText('12951 is running 47 minutes late.')).toBeInTheDocument());
    expect(fetchMock).toHaveBeenCalledWith(
      '/api/assistant',
      expect.objectContaining({ method: 'POST' }),
    );
    expect(screen.getByRole('link', { name: 'View live status' })).toHaveAttribute(
      'href',
      '/journey/demo_journey_assistant',
    );
  }, 15_000);

  it('disables the composer while an answer is loading, then restores it on a recoverable error', async () => {
    let rejectFetch: ((reason?: unknown) => void) | undefined;
    const fetchMock = vi.fn().mockImplementation(
      () => new Promise((_, reject) => {
        rejectFetch = reject;
      }),
    );
    vi.stubGlobal('fetch', fetchMock);

    render(<AssistantSheet open onClose={() => {}} />);
    const input = screen.getByRole('textbox', { name: 'Ask about your journey' });
    fireEvent.change(input, { target: { value: 'Can I change my ticket?' } });
    fireEvent.click(screen.getByRole('button', { name: 'Send question' }));

    expect(input).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Sending question' })).toBeDisabled();

    rejectFetch?.(new Error('offline'));

    await waitFor(() => expect(screen.getByRole('alert')).toHaveTextContent('Unable to answer right now. Your question is still here. Try again.'));
    expect(input).not.toBeDisabled();
    expect(input).toHaveValue('Can I change my ticket?');
    expect(screen.getByRole('button', { name: 'Try again' })).toBeInTheDocument();
  });
});
