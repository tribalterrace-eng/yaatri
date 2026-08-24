'use client';

import { useState } from 'react';

import { Button, Input, Select } from '@/components/ui';
import type { GrievanceCategory, GrievanceRecord } from '@/domain/grievance/types';
import { demoId, type IsoInstant } from '@/domain/shared/primitives';

export interface GrievanceFormProps {
  readonly activeTrainNumber?: string;
  readonly activePnr?: string;
  readonly now: IsoInstant;
  readonly onSubmit: (grievance: GrievanceRecord) => void;
  readonly onCancel?: () => void;
}

const CATEGORIES: readonly { readonly id: GrievanceCategory; readonly label: string }[] = [
  { id: 'cleanliness', label: 'Coach / Berth Cleanliness' },
  { id: 'electrical', label: 'AC / Fan / Charging Point Issue' },
  { id: 'catering', label: 'Food Quality / Overcharging' },
  { id: 'punctuality', label: 'Train Delay / Punctuality' },
  { id: 'staff_behaviour', label: 'Staff Assistance / Behaviour' },
  { id: 'security', label: 'Security / Theft / Harassment' },
  { id: 'medical', label: 'Medical Assistance' },
  { id: 'refund', label: 'Refund / Fare Deduction' },
  { id: 'other', label: 'Other Concern' },
];

export function GrievanceForm({
  activeTrainNumber,
  activePnr,
  now,
  onSubmit,
  onCancel,
}: GrievanceFormProps) {
  const [category, setCategory] = useState<GrievanceCategory>('cleanliness');
  const [description, setDescription] = useState('');
  const [trainNumber, setTrainNumber] = useState(activeTrainNumber ?? '');
  const [pnr, setPnr] = useState(activePnr ?? '');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) {
      setError('Please describe your concern or incident.');
      return;
    }

    const refNum = `RM-${Math.floor(100000 + Math.random() * 900000)}`;
    const record: GrievanceRecord = {
      id: demoId('grievance', refNum.toLowerCase()),
      referenceNumber: refNum,
      category,
      description: description.trim(),
      trainNumber: trainNumber.trim() || undefined,
      pnr: pnr.trim() || undefined,
      status: 'REGISTERED',
      registeredAt: now,
      updates: [
        {
          at: now,
          message: 'Grievance registered. Transmitted to division control room.',
          by: 'Rail Madad Automated Desk',
        },
      ],
    };

    onSubmit(record);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Select
        label="Incident category"
        value={category}
        onChange={(e) => setCategory(e.target.value as GrievanceCategory)}
      >
        {CATEGORIES.map((c) => (
          <option key={c.id} value={c.id}>
            {c.label}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-2 gap-3">
        <Input
          label="Train number (optional)"
          value={trainNumber}
          onChange={(e) => setTrainNumber(e.target.value)}
          placeholder="e.g. 12951"
        />
        <Input
          label="PNR (optional)"
          value={pnr}
          onChange={(e) => setPnr(e.target.value)}
          placeholder="e.g. 3573882181"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="grievance-desc" className="text-[13px] font-medium text-ink">
          Description
        </label>
        <textarea
          id="grievance-desc"
          rows={4}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setError('');
          }}
          placeholder="Provide specific details (coach number, berth, time of incident)..."
          className="w-full rounded-lg border border-divider bg-canvas p-3 text-sm text-ink focus:border-action focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
        />
        {error ? <p className="text-xs font-semibold text-emergency">{error}</p> : null}
      </div>

      <div className="mt-2 flex gap-3">
        <Button variant="primary" type="submit" fullWidth>
          Submit grievance
        </Button>
        {onCancel ? (
          <Button variant="secondary" type="button" onClick={onCancel}>
            Cancel
          </Button>
        ) : null}
      </div>
    </form>
  );
}
