import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

vi.mock('next/navigation', () => ({
  usePathname: () => '/home',
}));

import { AssistantLauncher } from '@/components/shell';

// This suite has no vitest `globals: true`, so testing-library's automatic
// afterEach cleanup never registers — do it explicitly (see tests/unit/screens.test.tsx).
afterEach(cleanup);

/**
 * jsdom does not implement IntersectionObserver at all, which is exactly the
 * condition AssistantLauncher's `typeof IntersectionObserver === 'undefined'`
 * guard exists for — so the footer-proximity behavior has no coverage unless
 * a real (if minimal) IntersectionObserver is installed for the duration of
 * a test. This fake implements the full DOM interface so it can stand in for
 * the global constructor, and exposes `fireIntersection` so a test can drive
 * intersection changes synchronously, exactly as the browser would invoke
 * the callback it was constructed with.
 */
class FakeIntersectionObserver implements IntersectionObserver {
  static instances: FakeIntersectionObserver[] = [];

  readonly root: Element | Document | null;
  readonly rootMargin: string;
  readonly thresholds: ReadonlyArray<number>;
  observedTargets: Element[] = [];

  constructor(
    private readonly onChange: IntersectionObserverCallback,
    options: IntersectionObserverInit = {},
  ) {
    this.root = options.root ?? null;
    this.rootMargin = options.rootMargin ?? '';
    this.thresholds = Array.isArray(options.threshold) ? options.threshold : [options.threshold ?? 0];
    FakeIntersectionObserver.instances.push(this);
  }

  observe(target: Element): void {
    this.observedTargets.push(target);
  }

  unobserve(target: Element): void {
    this.observedTargets = this.observedTargets.filter((node) => node !== target);
  }

  disconnect(): void {
    this.observedTargets = [];
  }

  takeRecords(): IntersectionObserverEntry[] {
    return [];
  }

  /** Synchronously invokes the real callback, as the browser would on an intersection change. */
  fireIntersection(isIntersecting: boolean): void {
    const [target] = this.observedTargets;
    if (!target) throw new Error('FakeIntersectionObserver.fireIntersection: observe() was never called');
    const entry: IntersectionObserverEntry = {
      isIntersecting,
      target,
      boundingClientRect: target.getBoundingClientRect(),
      intersectionRatio: isIntersecting ? 1 : 0,
      intersectionRect: target.getBoundingClientRect(),
      rootBounds: null,
      time: 0,
    };
    this.onChange([entry], this);
  }
}

/** Installs the fake as `globalThis.IntersectionObserver`. Must run before render() — the component reads it during mount. */
function installFakeIntersectionObserver(): void {
  FakeIntersectionObserver.instances = [];
  globalThis.IntersectionObserver = FakeIntersectionObserver;
}

// Restores jsdom's real (absent) default after every test in this file, so
// the stub can never leak into another test file.
afterEach(() => {
  Reflect.deleteProperty(globalThis, 'IntersectionObserver');
});

/**
 * Reads the bottom inset out of a CSS `margin`-shorthand-style string like
 * IntersectionObserver's `rootMargin`, without assuming any particular pixel
 * value. Shorthand order is always top/right/bottom/left, with 1-3 values
 * reusing earlier ones for the sides left unspecified.
 */
function bottomInset(rootMargin: string): number {
  const parts = rootMargin.trim().split(/\s+/).map((token) => parseFloat(token));
  if (parts.length === 0 || parts.some((value) => Number.isNaN(value))) {
    throw new Error(`Unparseable rootMargin: "${rootMargin}"`);
  }
  switch (parts.length) {
    case 1:
    case 2:
      return parts[0]!;
    default:
      return parts[2]!;
  }
}

function renderLauncher() {
  render(
    <>
      <AssistantLauncher />
      <footer />
    </>,
  );
  const fab = screen.getByRole('button', { name: 'Ask Yaatri assistant' });
  const footer = document.querySelector('footer');
  if (!footer) throw new Error('Expected a <footer> element in the rendered tree');
  return { fab, footer };
}

function expectUsable(fab: HTMLElement) {
  expect(fab).not.toHaveClass('opacity-0');
  expect(fab).toHaveClass('opacity-100');
  expect(fab).not.toHaveClass('pointer-events-none');
  expect(fab).not.toHaveAttribute('aria-hidden');
  // The component only ever sets tabIndex={-1} or leaves the prop undefined
  // (never 0), so "reachable in tab order" means the attribute is absent —
  // a native <button> is tab-reachable by default.
  expect(fab).not.toHaveAttribute('tabindex');
}

function expectInert(fab: HTMLElement) {
  expect(fab).toHaveClass('opacity-0');
  expect(fab).not.toHaveClass('opacity-100');
  expect(fab).toHaveClass('pointer-events-none');
  expect(fab).toHaveAttribute('aria-hidden', 'true');
  expect(fab).toHaveAttribute('tabindex', '-1');
}

describe('AssistantLauncher — footer proximity', () => {
  it('is usable by default, before the footer intersects', () => {
    installFakeIntersectionObserver();
    const { fab } = renderLauncher();

    expectUsable(fab);
  });

  it('goes fully inert — hidden, non-interactive, aria-hidden, and out of tab order — the moment the footer intersects', () => {
    installFakeIntersectionObserver();
    const { fab } = renderLauncher();
    const [observer] = FakeIntersectionObserver.instances;
    if (!observer) throw new Error('Expected AssistantLauncher to construct an IntersectionObserver');

    act(() => observer.fireIntersection(true));

    expectInert(fab);
  });

  it('returns to fully usable once the footer moves back out of range — not a one-way latch', () => {
    installFakeIntersectionObserver();
    const { fab } = renderLauncher();
    const [observer] = FakeIntersectionObserver.instances;
    if (!observer) throw new Error('Expected AssistantLauncher to construct an IntersectionObserver');

    act(() => observer.fireIntersection(true));
    expectInert(fab);

    act(() => observer.fireIntersection(false));
    expectUsable(fab);
  });

  it('observes the real <footer> element, with a rootMargin carrying a positive bottom inset', () => {
    installFakeIntersectionObserver();
    const { footer } = renderLauncher();
    const [observer] = FakeIntersectionObserver.instances;
    if (!observer) throw new Error('Expected AssistantLauncher to construct an IntersectionObserver');

    expect(observer.observedTargets).toContain(footer);
    expect(bottomInset(observer.rootMargin)).toBeGreaterThan(0);
  });

  it('the assistant sheet still opens when the FAB is not hidden', () => {
    installFakeIntersectionObserver();
    const { fab } = renderLauncher();

    fireEvent.click(fab);

    expect(screen.getByRole('dialog', { name: 'Ask Yaatri' })).toBeInTheDocument();
  });

  it('renders a working, visible FAB — never hidden — when IntersectionObserver does not exist at all', () => {
    Reflect.deleteProperty(globalThis, 'IntersectionObserver');
    expect('IntersectionObserver' in globalThis).toBe(false);

    const { fab } = renderLauncher();

    expectUsable(fab);
    fireEvent.click(fab);
    expect(screen.getByRole('dialog', { name: 'Ask Yaatri' })).toBeInTheDocument();
  });
});
