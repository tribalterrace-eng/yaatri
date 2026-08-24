import type { SVGProps } from 'react';

export function BellAlertIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M6 16h12l-2-3V9a4 4 0 0 0-8 0v4z"/>
  <path d="M10 18a2 2 0 0 0 4 0"/>
  <circle cx="17.5" cy="6.5" r="1.2" fill="var(--icon-accent, #F26A2E)" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
