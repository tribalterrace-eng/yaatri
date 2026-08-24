import type { SVGProps } from 'react';

export function SafetyIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M12 3l7 3v5c0 5-3 8-7 10-4-2-7-5-7-10V6z"/>
  <path d="M9 12l2 2 4-5" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
