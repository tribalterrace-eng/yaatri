import type { Metadata } from 'next';

import { EnquiryClient } from './EnquiryClient';

export const metadata: Metadata = {
  title: 'Railway Rules & Enquiry — Yaatri',
  description: 'Authoritative plain-language railway rules, Tatkal guides, and refund policies.',
};

export default function EnquiryPage() {
  return <EnquiryClient />;
}
