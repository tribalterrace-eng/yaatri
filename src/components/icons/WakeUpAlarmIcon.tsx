import type { SVGProps } from 'react';

export function WakeUpAlarmIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <circle cx="12" cy="13" r="6"/>
  <path d="M12 10v4l3 2"/>
  <path d="M7 4L4.5 6.5M17 4l2.5 2.5"/>
  <path d="M9 20l-1 2M15 20l1 2"/>
  <path d="M12 13h.01" stroke="var(--icon-accent, #F26A2E)"/>
    </svg>
  );
}
