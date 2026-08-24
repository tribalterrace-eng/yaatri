import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

import { EnquiryClient } from '@/app/account/enquiry/EnquiryClient';

describe('Feature C6 — Railway Rules & Enquiry', () => {
  it('renders categorized railway rules and official citations', () => {
    render(<EnquiryClient />);

    expect(screen.getByRole('heading', { name: /railway rules & enquiry/i })).toBeInTheDocument();
    expect(screen.getByText('When do Tatkal ticket bookings open each day?')).toBeInTheDocument();
    expect(screen.getByText(/Indian Railways Commercial Circular No. 23\/2013/)).toBeInTheDocument();
  });

  it('filters rules by search query and category chips', () => {
    render(<EnquiryClient />);

    fireEvent.click(screen.getByRole('button', { name: /luggage limits/i }));
    expect(screen.getByText('How much luggage can a passenger carry without extra charges?')).toBeInTheDocument();
    expect(screen.queryByText('When do Tatkal ticket bookings open each day?')).not.toBeInTheDocument();

    const searchInput = screen.getByLabelText(/search rules or policy/i);
    fireEvent.change(searchInput, { target: { value: 'AC First' } });
    expect(screen.getByText('How much luggage can a passenger carry without extra charges?')).toBeInTheDocument();
  });
});
