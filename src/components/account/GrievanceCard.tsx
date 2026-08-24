import { RefundIcon, SafetyIcon, SupportIcon } from '@/components/icons';
import { Pill } from '@/components/ui';
import { RailProgress } from '@/components/rail/RailProgress';
import type { GrievanceCategory, GrievanceRecord, GrievanceStatus } from '@/domain/grievance/types';
import { formatTimeIST } from '@/domain/shared/primitives';

export interface GrievanceCardProps {
  readonly grievance: GrievanceRecord;
}

function iconForCategory(cat: GrievanceCategory) {
  if (cat === 'security' || cat === 'medical') return <SafetyIcon className="h-5 w-5 text-navy" />;
  if (cat === 'refund') return <RefundIcon className="h-5 w-5 text-navy" />;
  return <SupportIcon className="h-5 w-5 text-navy" />;
}

function progressSteps(status: GrievanceStatus) {
  const currentIndex =
    status === 'RESOLVED' || status === 'CLOSED'
      ? 3
      : status === 'IN_PROGRESS'
        ? 2
        : status === 'ASSIGNED'
          ? 1
          : 0;

  return [
    { key: 'registered', label: 'Registered', state: currentIndex > 0 ? ('done' as const) : ('current' as const) },
    {
      key: 'assigned',
      label: 'Assigned',
      state: currentIndex > 1 ? ('done' as const) : currentIndex === 1 ? ('current' as const) : ('todo' as const),
    },
    {
      key: 'in_progress',
      label: 'In Progress',
      state: currentIndex > 2 ? ('done' as const) : currentIndex === 2 ? ('current' as const) : ('todo' as const),
    },
    {
      key: 'resolved',
      label: 'Resolved',
      state: currentIndex === 3 ? ('current' as const) : ('todo' as const),
    },
  ];
}

const CATEGORY_NAMES: Record<GrievanceCategory, string> = {
  cleanliness: 'Cleanliness & Sanitation',
  catering: 'Food & Catering',
  punctuality: 'Train Punctuality & Delay',
  staff_behaviour: 'Staff Behaviour',
  electrical: 'Electrical & Air Conditioning',
  security: 'Security Assistance',
  medical: 'Medical Assistance',
  refund: 'Refund & Financial',
  other: 'General Complaint',
};

export function GrievanceCard({ grievance }: GrievanceCardProps) {
  const isResolved = grievance.status === 'RESOLVED' || grievance.status === 'CLOSED';

  return (
    <div
      className="rounded-xl border border-divider bg-white p-5"
      aria-label={`Grievance ${grievance.referenceNumber}`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <span className="flex h-11 w-11 items-center justify-center rounded-lg bg-[var(--bg-info)]">
            {iconForCategory(grievance.category)}
          </span>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-semibold uppercase tracking-wider text-slate">Ref</span>
              <span className="font-mono text-sm font-bold text-navy">{grievance.referenceNumber}</span>
            </div>
            <h3 className="mt-0.5 text-base font-semibold text-navy">
              {CATEGORY_NAMES[grievance.category] ?? grievance.category}
            </h3>
          </div>
        </div>

        <Pill
          tone={isResolved ? 'cnf' : 'info'}
          label={grievance.status.replace('_', ' ')}
        />
      </div>

      <p className="mt-3 text-sm leading-5 text-slate">{grievance.description}</p>

      {grievance.trainNumber || grievance.pnr ? (
        <div className="mt-3 flex flex-wrap gap-3 rounded-lg bg-canvas p-2.5 text-xs text-slate">
          {grievance.trainNumber ? (
            <span>
              Train: <strong className="font-semibold text-ink">{grievance.trainNumber}</strong>
            </span>
          ) : null}
          {grievance.pnr ? (
            <span>
              PNR: <strong className="font-mono font-semibold text-ink">{grievance.pnr}</strong>
            </span>
          ) : null}
          <span>
            Filed: <strong className="font-semibold text-ink">{formatTimeIST(grievance.registeredAt)}</strong>
          </span>
        </div>
      ) : null}

      <RailProgress
        steps={progressSteps(grievance.status)}
        orientation="horizontal"
        className="mt-4"
      />

      {grievance.updates.length > 0 ? (
        <div className="mt-4 border-t border-divider pt-3 text-xs text-slate">
          <p className="font-semibold text-ink">Latest update:</p>
          <p className="mt-0.5">{grievance.updates[grievance.updates.length - 1].message}</p>
        </div>
      ) : null}
    </div>
  );
}
