import Link from 'next/link';

/**
 * Independence disclaimer, present on every page per AGENTS.md. Mobile bottom
 * padding keeps it visible above the fixed BottomNav.
 */
export function Footer() {
  return (
    <footer className="border-t border-divider bg-canvas px-4 pt-4 pb-[calc(5.75rem+env(safe-area-inset-bottom))] text-xs text-slate md:py-4">
      <div className="mx-auto flex max-w-3xl flex-col items-center gap-1.5 text-center leading-relaxed">
        <p>
          Yaatri is an independent hackathon prototype and a companion for Indian Railways
          passengers. Not affiliated with, endorsed by, or connected to Indian Railways or IRCTC.
          All data is simulated.
        </p>
        <Link
          href="/trust"
          className="rounded font-medium text-action underline-offset-2 hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)]"
        >
          What is real, what is mocked
        </Link>
      </div>
    </footer>
  );
}
