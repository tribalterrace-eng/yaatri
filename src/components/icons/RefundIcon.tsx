import type { SVGProps } from 'react';

export function RefundIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M5 9a7 7 0 1 1 1 8"/>
  <path d="M5 9V5M5 9h4"/>
  <text x="12.5" y="15.5" textAnchor="middle" fontSize="8" fill="var(--icon-accent, #F26A2E)" stroke="none" fontFamily="Arial, sans-serif">₹</text>
    </svg>
  );
}
