'use client';

import { useState } from 'react';

import { Button, Input, Select } from '@/components/ui';
import type { GrievanceCategory, GrievanceRecord } from '@/domain/grievance/types';
import { demoId, type IsoInstant } from '@/domain/shared/primitives';
import { useT } from '@/lib/use-t';

export interface GrievanceFormProps {
  readonly activeTrainNumber?: string;
  readonly activePnr?: string;
  readonly now: IsoInstant;
  readonly onSubmit: (grievance: GrievanceRecord) => void;
  readonly onCancel?: () => void;
}

const CATEGORY_IDS: readonly GrievanceCategory[] = ['cleanliness', 'electrical', 'catering', 'punctuality', 'staff_behaviour', 'security', 'medical', 'refund', 'other'];

export function GrievanceForm({
  activeTrainNumber,
  activePnr,
  now,
  onSubmit,
  onCancel,
}: GrievanceFormProps) {
  const t = useT();
  const [category, setCategory] = useState<GrievanceCategory>('cleanliness');
  const [description, setDescription] = useState('');
  const [trainNumber, setTrainNumber] = useState(activeTrainNumber ?? '');
  const [pnr, setPnr] = useState(activePnr ?? '');
  const [error, setError] = useState('');

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!description.trim()) {
      setError(t('grievance.describeError'));
      return;
    }

    const refNum = `demo_support_${now.slice(11, 16).replace(':', '')}_${description.trim().length}`;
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
          message: t('grievance.savedMessage'),
          by: t('grievance.savedBy'),
        },
      ],
    };

    onSubmit(record);
  }

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-4">
      <Select
        label={t('grievance.category')}
        value={category}
        onChange={(e) => setCategory(e.target.value as GrievanceCategory)}
      >
        {CATEGORY_IDS.map((id) => (
          <option key={id} value={id}>
            {t(`grievance.category.${id}` as Parameters<typeof t>[0])}
          </option>
        ))}
      </Select>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <Input
          label={t('grievance.trainNumber')}
          value={trainNumber}
          onChange={(e) => setTrainNumber(e.target.value)}
          placeholder="e.g. 12951"
        />
        <Input
          label={t('grievance.pnr')}
          value={pnr}
          onChange={(e) => setPnr(e.target.value)}
          placeholder="e.g. 3573882181"
        />
      </div>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="grievance-desc" className="text-sm font-medium text-ink">
          {t('grievance.description')}
        </label>
        <textarea
          id="grievance-desc"
          rows={4}
          value={description}
          onChange={(e) => {
            setDescription(e.target.value);
            setError('');
          }}
          placeholder={t('grievance.descriptionPlaceholder')}
          className="w-full rounded-lg border border-divider bg-canvas p-3 text-sm text-ink focus:border-action focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
        />
        {error ? <p className="text-xs font-semibold text-emergency">{error}</p> : null}
      </div>

      <div className="mt-2 flex gap-3">
        <Button variant="primary" type="submit" fullWidth>
          {t('grievance.save')}
        </Button>
        {onCancel ? (
          <Button variant="secondary" type="button" onClick={onCancel}>
            {t('grievance.cancel')}
          </Button>
        ) : null}
      </div>
    </form>
  );
}
