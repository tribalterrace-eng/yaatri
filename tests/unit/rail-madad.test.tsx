import { fireEvent, render, screen } from '@testing-library/react';
import { beforeEach, describe, expect, it } from 'vitest';

import { GrievancesClient } from '@/app/account/grievances/GrievancesClient';
import { freshSession } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

describe('Feature B5 — Rail Madad Grievance Management', () => {
  beforeEach(() => {
    useSessionStore.setState({
      session: freshSession('happy_path_confirmed'),
      demoJourneyActive: true,
      grievances: [],
    });
  });

  it('renders Rail Madad portal header and empty state initially', () => {
    render(<GrievancesClient />);

    expect(screen.getByRole('heading', { name: /rail madad grievances/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /file grievance/i })).toBeInTheDocument();
    expect(screen.getByText(/no grievances filed/i)).toBeInTheDocument();
  });

  it('opens grievance form, auto-attaches train/pnr, and submits grievance', () => {
    render(<GrievancesClient />);

    fireEvent.click(screen.getByRole('button', { name: /file grievance/i }));

    expect(screen.getByRole('heading', { name: /file a new grievance/i })).toBeInTheDocument();

    const descInput = screen.getByLabelText(/description/i);
    fireEvent.change(descInput, { target: { value: 'AC cooling is insufficient in coach B1.' } });

    fireEvent.click(screen.getByRole('button', { name: /submit grievance/i }));

    const grievances = useSessionStore.getState().grievances;
    expect(grievances).toHaveLength(1);
    expect(grievances[0].description).toBe('AC cooling is insufficient in coach B1.');
    expect(grievances[0].status).toBe('REGISTERED');
    expect(grievances[0].trainNumber).toBe('12951');

    // Grievance card renders in list with reference number
    expect(screen.getByText(grievances[0].referenceNumber)).toBeInTheDocument();
  });
});
