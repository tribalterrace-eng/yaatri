import type { SVGProps } from 'react';

export function PaymentIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <rect x="3.5" y="6" width="17" height="12" rx="2"/>
  <path d="M3.5 10h17"/>
  <text x="12" y="16" textAnchor="middle" fontSize="6.5" fill="var(--icon-accent, #F26A2E)" stroke="none" fontFamily="Arial, sans-serif">₹</text>
    </svg>
  );
}
