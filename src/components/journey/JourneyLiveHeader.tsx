import type { ReactElement } from 'react';
import type { DemoJourneyViewModel } from '@/lib/demo-view-models';
import { TRAINS } from '@/mocks/fixtures/trains';

export interface JourneyLiveHeaderProps {
  readonly journey: DemoJourneyViewModel;
}

const PHASE_LABEL: Record<DemoJourneyViewModel['snapshot']['phase'], string> = {
  UPCOMING: 'UPCOMING',
  PREPARING: 'PREPARING',
  AT_STATION: 'AT STATION',
  ONBOARD: 'ONBOARD',
  ARRIVING: 'ARRIVING',
  COMPLETED: 'COMPLETED',
  CANCELLED: 'CANCELLED',
};

const PHASE_DOT: Record<DemoJourneyViewModel['snapshot']['phase'], string> = {
  UPCOMING: 'bg-[#2F6BFF]',
  PREPARING: 'bg-[#F59E0B]',
  AT_STATION: 'bg-[#F26A2E]',
  ONBOARD: 'bg-[#4ADE80]',
  ARRIVING: 'bg-[#4ADE80]',
  COMPLETED: 'bg-[#16A34A]',
  CANCELLED: 'bg-[#DC2626]',
};

export function JourneyLiveHeader({ journey }: JourneyLiveHeaderProps): ReactElement {
  const phase = journey.snapshot.phase;
  const train = TRAINS.find((t) => t.number === journey.trainNumber);
  const departureTime = train?.departsAt ?? '16:55';
  // Compute arrival from last stop's arrival offset
  const lastStop = train?.stops[train.stops.length - 1];
  const arrivalOffsetMin = lastStop?.arrivalOffsetMin ?? null;
  let arrivalTime = '08:30';
  if (train && arrivalOffsetMin !== null) {
    const [h, m] = train.departsAt.split(':').map(Number);
    const total = h * 60 + m + arrivalOffsetMin;
    arrivalTime = `${String(Math.floor((total % 1440) / 60)).padStart(2, '0')}:${String(total % 60).padStart(2, '0')}`;
  }

  return (
    <div className="flex flex-col gap-3.5 rounded-xl bg-navy p-4 text-white sm:p-5">
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-0.5">
          <h2 className="text-base font-semibold text-white sm:text-lg">Live Status</h2>
          <p className="tabular text-xs text-[#9DB2C9]">
            {journey.trainNumber} · {journey.trainName}
          </p>
        </div>

        <div className="flex items-center gap-1.5 rounded-full bg-white/12 px-2.5 py-1">
          <span className={`h-1.5 w-1.5 rounded-full ${PHASE_DOT[phase] ?? 'bg-[#4ADE80]'}`} aria-hidden="true" />
          <span className="text-[11px] font-semibold tracking-wider text-white uppercase">
            {PHASE_LABEL[phase] ?? phase}
          </span>
        </div>
      </div>

      {/* Origin -> Destination Track Graphic */}
      <div className="flex items-center gap-3 pt-1">
        <div className="flex flex-col">
          <span className="tabular text-sm font-semibold text-white sm:text-base">{journey.from}</span>
          <span className="tabular text-[11px] text-[#9DB2C9]">{departureTime}</span>
        </div>

        <div className="flex flex-1 items-center gap-1">
          <div className="h-0.5 w-[34%] bg-orange" />
          <svg
            width="17"
            height="17"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#F26A2E"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            className="shrink-0"
            aria-hidden="true"
          >
            <rect x="5" y="3.5" width="14" height="14" rx="3" />
            <path d="M8 17.5l-2 2M16 17.5l2 2" />
          </svg>
          <div className="h-0.5 flex-1 bg-white/20" />
        </div>

        <div className="flex flex-col items-end">
          <span className="tabular text-sm font-semibold text-white sm:text-base">{journey.to}</span>
          <span className="tabular text-[11px] text-[#9DB2C9]">{arrivalTime}</span>
        </div>
      </div>
    </div>
  );
}
