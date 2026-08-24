'use client';

import { useState } from 'react';
import Link from 'next/link';

import { EnquiryTopicCard } from '@/components/enquiry/EnquiryTopicCard';
import { Chip, EmptyState, Input } from '@/components/ui';
import { SEEDED_ENQUIRIES, type EnquiryTopic } from '@/mocks/fixtures/enquiry';

type FilterCategory = 'all' | EnquiryTopic['category'];

const CATEGORY_CHIPS: readonly { readonly id: FilterCategory; readonly label: string }[] = [
  { id: 'all', label: 'All Rules' },
  { id: 'tatkal', label: 'Tatkal Timings' },
  { id: 'refund', label: 'Cancellation & Refunds' },
  { id: 'charting', label: 'Charting Protocol' },
  { id: 'luggage', label: 'Luggage Limits' },
];

export function EnquiryClient() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<FilterCategory>('all');

  const filteredTopics = SEEDED_ENQUIRIES.filter((t) => {
    const matchesCategory = category === 'all' || t.category === category;
    const matchesQuery =
      query.trim() === '' ||
      t.question.toLowerCase().includes(query.toLowerCase()) ||
      t.answer.toLowerCase().includes(query.toLowerCase());
    return matchesCategory && matchesQuery;
  });

  return (
    <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">
            Railway Rules & Enquiry
          </h1>
          <p className="mt-1 text-sm text-slate">
            Plain-language explanations of Indian Railways booking rules, cancellation charges, and policies.
          </p>
        </div>
        <Link
          href="/account"
          className="rounded-lg border border-divider bg-white px-3.5 py-2 text-xs font-semibold text-navy hover:bg-canvas"
        >
          Back to Account
        </Link>
      </div>

      <Input
        label="Search rules or policy"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder="e.g. Tatkal opening time, luggage limit, refund fee..."
      />

      {/* Category Chips */}
      <div className="flex flex-wrap gap-2" role="tablist" aria-label="Rule categories">
        {CATEGORY_CHIPS.map((chip) => (
          <Chip
            key={chip.id}
            selected={category === chip.id}
            onClick={() => setCategory(chip.id)}
          >
            {chip.label}
          </Chip>
        ))}
      </div>

      {/* Topics List */}
      {filteredTopics.length > 0 ? (
        <section className="flex flex-col gap-4" aria-labelledby="topics-heading">
          <h2 id="topics-heading" className="sr-only">
            Railway Rule Explanations
          </h2>
          {filteredTopics.map((topic) => (
            <EnquiryTopicCard key={topic.id} topic={topic} />
          ))}
        </section>
      ) : (
        <EmptyState
          title="No rules matched your search"
          body="Try searching for terms like 'tatkal', 'cancellation', 'luggage', or 'charting'."
        />
      )}
    </div>
  );
}
