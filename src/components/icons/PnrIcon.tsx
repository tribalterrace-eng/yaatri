import type { SVGProps } from 'react';

export function PnrIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M6 3h12v18H6z"/>
  <path d="M9 7h6M9 11h6M9 15h3"/>
  <path d="M14 15h1.5" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
