import { useState } from 'react';
import Link from 'next/link';

import { Pill } from '@/components/ui';
import type { EnquiryTopic } from '@/mocks/fixtures/enquiry';

export interface EnquiryTopicCardProps {
  readonly topic: EnquiryTopic;
}

const CATEGORY_NAMES: Record<EnquiryTopic['category'], string> = {
  tatkal: 'Tatkal Rules',
  refund: 'Refunds & Cancellation',
  charting: 'Chart Preparation',
  luggage: 'Luggage Limits',
  concessions: 'Concessions',
};

export function EnquiryTopicCard({ topic }: EnquiryTopicCardProps) {
  const [isOpen, setIsOpen] = useState(true);

  return (
    <div
      className="rounded-xl border border-divider bg-white p-5 transition-colors hover:border-slate/40"
      aria-label={topic.question}
    >
      <div className="flex items-start justify-between gap-3">
        <Pill tone="info" label={CATEGORY_NAMES[topic.category]} />
        <button
          type="button"
          onClick={() => setIsOpen(!isOpen)}
          className="inline-flex min-h-11 min-w-11 items-center justify-center px-2 text-xs font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          {isOpen ? 'Collapse' : 'Expand rule'}
        </button>
      </div>

      <h3 className="mt-3 text-base font-bold text-navy">{topic.question}</h3>

      {isOpen ? (
        <div className="mt-3 flex flex-col gap-3">
          <p className="text-sm leading-6 text-slate">{topic.answer}</p>

          <div className="flex flex-wrap items-center justify-between border-t border-divider pt-3 text-xs text-slate">
            <span>Official basis: <strong className="font-semibold text-ink">{topic.citation}</strong></span>
            {topic.actionHref && topic.actionLabel ? (
              <Link
                href={topic.actionHref}
                className="inline-flex min-h-11 items-center px-2 font-semibold text-action hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
              >
                {topic.actionLabel}
              </Link>
            ) : null}
          </div>
        </div>
      ) : null}
    </div>
  );
}
