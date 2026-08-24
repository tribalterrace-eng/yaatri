import type { SVGProps } from 'react';

export function AssistantIcon(props: SVGProps<SVGSVGElement>) {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...props}>

  <path d="M12 3l1.3 3.7L17 8l-3.7 1.3L12 13l-1.3-3.7L7 8l3.7-1.3z"/>
  <path d="M18 13l.8 2.2L21 16l-2.2.8L18 19l-.8-2.2L15 16l2.2-.8z" stroke="var(--icon-accent, #F26A2E)"/>
  <path d="M6 14l.7 1.7L8.5 16.5l-1.8.8L6 19l-.7-1.7-1.8-.8 1.8-.8z"/>
    </svg>
  );
}
