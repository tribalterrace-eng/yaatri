export interface EnquiryTopic {
  readonly id: string;
  readonly category: 'tatkal' | 'refund' | 'charting' | 'luggage' | 'concessions';
  readonly question: string;
  readonly answer: string;
  readonly citation: string;
  readonly actionHref?: string;
  readonly actionLabel?: string;
}

export const SEEDED_ENQUIRIES: readonly EnquiryTopic[] = [
  {
    id: 'enq_tatkal_timings',
    category: 'tatkal',
    question: 'When do Tatkal ticket bookings open each day?',
    answer: 'AC classes (1A, 2A, 3A, CC, EC) open at 10:00 AM IST one day before journey date. Non-AC classes (Sleeper, 2S) open at 11:00 AM IST. Prepare your passenger profiles in advance to book with 1 tap.',
    citation: 'Indian Railways Commercial Circular No. 23/2013',
    actionHref: '/tatkal',
    actionLabel: 'Tatkal readiness guide →',
  },
  {
    id: 'enq_chart_prep',
    category: 'charting',
    question: 'When is the final train chart prepared before departure?',
    answer: 'The first reservation chart is prepared at least 4 hours before scheduled departure. A final chart is prepared 30 minutes before departure for current bookings and RAC/WL upgrades.',
    citation: 'Railway Board Notification on Charting Protocol 2021',
    actionHref: '/pnr',
    actionLabel: 'Check PNR & chart status →',
  },
  {
    id: 'enq_refund_cancel',
    category: 'refund',
    question: 'What are the refund rules if I cancel a confirmed ticket?',
    answer: 'Cancellations >48 hours before departure incur standard clerkage fee (₹240 for 1A/EC, ₹180 for 2A, ₹120 for 3A, ₹60 for SL). Between 48h and 12h, 25% fare is deducted. Between 12h and 4h (charting), 50% fare is deducted. No refund after charting except via TDR.',
    citation: 'Indian Railways (Railway Passengers Refund Rules) 2015',
    actionHref: '/account/history',
    actionLabel: 'View refund timeline →',
  },
  {
    id: 'enq_luggage_allowance',
    category: 'luggage',
    question: 'How much luggage can a passenger carry without extra charges?',
    answer: 'Free luggage allowances per passenger: AC First (1A) 70 kg, AC 2-Tier (2A) 50 kg, AC 3-Tier (3A) / Chair Car 40 kg, Sleeper (SL) 40 kg, Second Class 35 kg. Marginal extra allowance is permitted up to 10-15 kg.',
    citation: 'Indian Railways Coaching Tariff No. 26',
  },
];
