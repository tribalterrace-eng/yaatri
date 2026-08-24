import type { SVGProps } from 'react';

export function CoachIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <rect x="3" y="5" width="18" height="12" rx="2.5"/>
  <path d="M6 8h3M11 8h3M16 8h2M6 12h12"/>
  <circle cx="7" cy="18.5" r="1.2"/>
  <circle cx="17" cy="18.5" r="1.2"/>
  <path d="M5.5 17v1.5M18.5 17v1.5"/>
    </svg>
  );
}
