import { cleanup, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

const mockPush = vi.fn();

vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
  useRouter: () => ({
    push: mockPush,
  }),
}));

import { AppShell, BottomNav, DesktopNav, Footer } from '@/components/shell';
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

    const active = screen.getByRole('link', { name: 'Home' });
    expect(active).toHaveAttribute('aria-current', 'page');
    expect(active).toHaveClass('bg-info', 'text-white');
    expect(screen.getByRole('link', { name: 'Plan' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Journey' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Services' })).not.toHaveAttribute('aria-current');
    expect(screen.getByRole('link', { name: 'Account' })).not.toHaveAttribute('aria-current');
  });
});

describe('DesktopNav', () => {
  it('gives the visible Yaatri home link a 44px minimum hit area', () => {
    render(<DesktopNav />);

    expect(screen.getByRole('link', { name: 'Yaatri' })).toHaveClass('min-h-11');
  });

  it('keeps the independent simulated identity and 44px mobile header controls', () => {
    render(<DesktopNav />);

    expect(screen.queryByText('IRCTC+')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reset demo' })).toHaveClass('min-h-11', 'min-w-11');
    expect(screen.getByRole('button', { name: 'Switch language to Hindi' })).toHaveClass('min-h-11');
    expect(screen.getByRole('link', { name: 'My Account' })).toHaveClass('min-h-11', 'min-w-11');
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
    expect(trustLink.className).toContain('min-h-11');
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

  it('reserves the shared BottomNav safe area for scrollable content', () => {
    render(
      <AppShell>
        <p>page content</p>
      </AppShell>,
    );

    const main = screen.getByRole('main');
    expect(main).toHaveClass('pb-[var(--shell-mobile-nav-height)]');
    expect(main).toHaveClass('scroll-pb-[var(--shell-mobile-nav-height)]');
  });

  it('places the Quick Help row after scrollable content instead of floating over it', () => {
    render(
      <AppShell>
        <p>page content</p>
      </AppShell>,
    );

    expect(screen.getByRole('main').nextElementSibling).toHaveAttribute('aria-label', 'Quick Help');
  });
});
