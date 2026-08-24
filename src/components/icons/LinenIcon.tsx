import type { SVGProps } from 'react';

export function LinenIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <rect x="5" y="4" width="12" height="15" rx="1.5"/>
  <path d="M8 7h6M8 10h6M8 13h6"/>
  <path d="M17 6h2v13H8" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
