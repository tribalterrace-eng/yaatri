import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
  useRouter: () => ({
    push: mockPush,
  }),
}));

import { AppShell, BottomNav, Footer } from '@/components/shell';
import { fireEvent } from '@testing-library/react';

// This suite has no vitest `globals: true`, so testing-library's automatic
// afterEach cleanup never registers — do it explicitly, or DOM from one
// `render` call leaks into the next test and queries like getByRole start
// matching duplicates (BottomNav + DesktopNav both render a "Home" link).
afterEach(() => {
  cleanup();
  mockPush.mockClear();
});

describe('BottomNav', () => {
  it('renders exactly 5 links with the correct hrefs', () => {
    render(<BottomNav />);

    const expected: Array<[string, string]> = [
      ['Home', '/home'],
      ['Plan', '/plan'],
      ['Journey', '/journey'],
      ['Services', '/services'],
      ['Account', '/account'],
    ];

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(5);

    for (const [label, href] of expected) {
      expect(screen.getByRole('link', { name: label })).toHaveAttribute('href', href);
    }
  });

  it('marks the active route with aria-current="page" and leaves the rest unmarked', () => {
    render(<BottomNav />);

    expect(screen.getByRole('link', { name: 'Home' })).toHaveAttribute('aria-current', 'page');
    expect(screen.getByRole('link', { name: 'Plan' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Journey' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Services' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Account' })).not.toHaveAttribute('aria-current');
  });
});

describe('Footer', () => {
  it('carries the independence disclaimer', () => {
    render(<Footer />);
    expect(screen.getByText(/independent hackathon prototype/i)).toBeInTheDocument();
  });

  it('links to /trust', () => {
    render(<Footer />);
    const trustLink = screen.getByRole('link', { name: /what is real, what is mocked/i });
    expect(trustLink).toHaveAttribute('href', '/trust');
  });

  it('navigates to /__demo after 3 taps on the logo', () => {
    render(<Footer />);
    const logoButton = screen.getByRole('button', { name: /yaatri demo controls/i });

    fireEvent.click(logoButton);
    expect(mockPush).not.toHaveBeenCalled();

    fireEvent.click(logoButton);
    expect(mockPush).not.toHaveBeenCalled();

    fireEvent.click(logoButton);
    expect(mockPush).toHaveBeenCalledWith('/__demo');
  });
});

describe('AppShell', () => {
  it('renders a skip-to-content link pointing at #main', () => {
    render(
      <AppShell>
        <p>page content</p>
      </AppShell>,
    );

    const skipLink = screen.getByRole('link', { name: /skip to content/i });
    expect(skipLink).toHaveAttribute('href', '#main');
  });

  it('renders children inside <main id="main">', () => {
    render(
      <AppShell>
        <p>page content</p>
      </AppShell>,
    );

    const main = screen.getByRole('main');
    expect(main).toHaveAttribute('id', 'main');
    expect(main).toHaveTextContent('page content');
  });
});
