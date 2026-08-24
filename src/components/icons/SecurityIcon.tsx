import type { SVGProps } from 'react';

export function SecurityIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <circle cx="12" cy="6" r="2"/>
  <path d="M8 20v-5a4 4 0 0 1 8 0v5"/>
  <path d="M9 10h6"/>
  <path d="M10 20v-3h4v3"/>
    </svg>
  );
}
