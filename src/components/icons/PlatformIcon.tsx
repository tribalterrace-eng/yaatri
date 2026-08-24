import type { SVGProps } from 'react';

export function PlatformIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M5 20V6h14v14"/>
  <path d="M3 20h18"/>
  <path d="M7 9h10"/>
  <rect x="9" y="11" width="6" height="5" rx="1"/>
  <text x="12" y="15" textAnchor="middle" fontSize="4" fill="var(--icon-accent, #F26A2E)" stroke="none" fontFamily="Arial, sans-serif">1</text>
    </svg>
  );
}
