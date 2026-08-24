import type { SVGProps } from 'react';

export function TrainIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <rect x="5" y="3.5" width="14" height="14" rx="3"/>
  <path d="M8 7h8M8 11h8M8 17.5l-2 2M16 17.5l2 2"/>
  <circle cx="9" cy="14.5" r="1"/>
  <circle cx="15" cy="14.5" r="1"/>
  <path d="M7.5 21h9"/>
    </svg>
  );
}
