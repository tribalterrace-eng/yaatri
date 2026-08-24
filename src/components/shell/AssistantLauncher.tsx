'use client';

import { useEffect, useRef, useState, type CSSProperties } from 'react';
import { usePathname } from 'next/navigation';

import { AssistantSheet } from '@/components/assistant';
import { AssistantIcon } from '@/components/icons';

/**
 * Floating entry point for the assistant. Sits above BottomNav on mobile,
 * lower on desktop where there is no bottom bar to clear.
 *
 * A fixed-position control cannot know every page's layout, so it protects
 * itself from two different kinds of collision, each handled by its own
 * IntersectionObserver:
 *
 * 1. The footer. Every route ends the same way — one primary action, then
 *    the footer (which carries the independence disclaimer, compliance-
 *    critical and never modifiable by this component), then the bottom
 *    nav. Rather than guess a bottom offset that happens to clear both on
 *    every page and viewport, this launcher watches the footer with a
 *    generous lead margin and goes inert well before it is actually on
 *    screen — early enough to also cover the primary action that
 *    conventionally sits just above it.
 *
 * 2. Real content elsewhere on the page. The footer margin only protects
 *    the tail of a route; a page can still scroll a status pill (fare
 *    class, PNR status, availability — anything carrying `data-tone`, see
 *    `src/components/ui/Pill.tsx`) directly under the fixed button anywhere
 *    in the middle of the page. The second observer's root is shrunk, via
 *    a negative `rootMargin` computed from the button's own
 *    `getBoundingClientRect()`, down to exactly the button's on-screen
 *    rectangle — so it reports `isIntersecting` only on a real pixel
 *    overlap with a pill, not mere proximity. Recomputed on resize (the
 *    button's rect changes at the `md:` breakpoint) and on route change,
 *    since this component lives in the root layout and is never remounted
 *    by client-side navigation, so the pills on the page change under it
 *    without it changing itself.
 *
 * Either condition makes the launcher invisible and non-interactive; it
 * reappears the instant neither is true. The sheet itself is unaffected:
 * opening it locks page scroll, so this can only matter while the sheet is
 * closed.
 *
 * Known gap: content that changes without a route change (e.g. switching
 * demo scenarios on the same page) is not re-scanned. Only footer avoidance
 * is pinned by `tests/unit/assistant-launcher.test.tsx`; the pill-overlap
 * observer runs in that suite too, but its DOM has no `[data-tone]`
 * elements to find, so it is exercised only in the browser.
 */
export function AssistantLauncher() {
  const [open, setOpen] = useState(false);
  const [nearFooter, setNearFooter] = useState(false);
  const [overContent, setOverContent] = useState(false);
  const fabRef = useRef<HTMLButtonElement | null>(null);
  const pathname = usePathname();

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const footer = document.querySelector('footer');
    if (!footer) return;

    const observer = new IntersectionObserver(([entry]) => setNearFooter(entry.isIntersecting), {
      // Extends the effective viewport 260px past its real bottom edge, so
      // this fires well before the footer is actually on screen — early
      // enough to also cover the primary action that conventionally sits
      // just above it.
      rootMargin: '0px 0px 260px 0px',
      threshold: 0,
    });
    observer.observe(footer);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return;
    const fab = fabRef.current;
    if (!fab) return;

    const overlapping = new Set<Element>();

    // Shrinks the intersection root down to the launcher's own current
    // on-screen rectangle, so a target only ever reports `isIntersecting`
    // when it visually overlaps the button — not merely when it is near
    // the viewport edge.
    function buildObserver(): IntersectionObserver {
      const rect = fab!.getBoundingClientRect();
      const rootMargin = [
        -Math.round(rect.top),
        -Math.round(window.innerWidth - rect.right),
        -Math.round(window.innerHeight - rect.bottom),
        -Math.round(rect.left),
      ]
        .map((value) => `${value}px`)
        .join(' ');

      return new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) overlapping.add(entry.target);
            else overlapping.delete(entry.target);
          }
          setOverContent(overlapping.size > 0);
        },
        { rootMargin, threshold: 0 },
      );
    }

    function observeCurrentPills(observer: IntersectionObserver): void {
      // Pills (src/components/ui/Pill.tsx) carry `data-tone` on every
      // instance — the generic marker for real status content, never
      // decoration only.
      document.querySelectorAll('[data-tone]').forEach((el) => observer.observe(el));
    }

    let observer = buildObserver();
    observeCurrentPills(observer);

    function handleResize(): void {
      observer.disconnect();
      overlapping.clear();
      setOverContent(false);
      observer = buildObserver();
      observeCurrentPills(observer);
    }

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      observer.disconnect();
    };
  }, [pathname]);

  const hidden = (nearFooter || overContent) && !open;

  return (
    <>
      <button
        ref={fabRef}
        type="button"
        aria-label="Ask Yaatri assistant"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-hidden={hidden || undefined}
        tabIndex={hidden ? -1 : undefined}
        onClick={() => setOpen(true)}
        className={`fixed right-4 bottom-24 z-40 flex min-h-11 items-center gap-2 rounded-full bg-navy px-4 py-2.5 text-white shadow-md transition-opacity duration-150 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] md:bottom-8 ${
          hidden ? 'pointer-events-none opacity-0' : 'opacity-100'
        }`}
      >
        <AssistantIcon
          width={19}
          height={19}
          aria-hidden="true"
          style={{ '--icon-accent': '#F26A2E' } as CSSProperties}
        />
        <span className="text-sm font-medium">Ask</span>
      </button>
      <AssistantSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
