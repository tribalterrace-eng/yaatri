'use client';

import { useState } from 'react';

import { PnrIcon } from '@/components/icons';
import { PnrStatusCard } from '@/components/rail/PnrStatusCard';
import { Button, EmptyState } from '@/components/ui';
import { derivePnr } from '@/mocks/scenarios/derive';
import { getDemoFrontendState } from '@/lib/demo-view-models';
import { useSessionStore } from '@/store/session';

export function PnrLookupClient() {
  const store = useSessionStore();
  const [pnrInput, setPnrInput] = useState('');
  const [queriedPnr, setQueriedPnr] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(false);

  const frontend = getDemoFrontendState({
    session: store.session,
    draft: store.draft,
    savedPassengers: store.savedPassengers,
    foodCart: store.foodCart,
    serviceRequests: store.serviceRequests,
    assistant: store.assistant,
  });

  const demoTicket = frontend.kind === 'ready' && frontend.ticket.kind === 'available' ? frontend.ticket.value : null;
  const canonicalDemoPnr = derivePnr('demo_pay_12951');

  function handleSearch(targetPnr?: string) {
    const raw = targetPnr ?? pnrInput;
    const clean = raw.trim().replace(/\D/g, '');
    if (!clean) return;

    setQueriedPnr(clean);
    setHasSearched(true);

    const isMatch = (demoTicket && clean === demoTicket.pnr) || clean === canonicalDemoPnr;
    store.addPnrLookup({
      pnr: clean,
      lookedUpAt: frontend.now,
      found: Boolean(isMatch),
      summary: isMatch ? `${demoTicket?.trainNumber ?? '12951'} · ${demoTicket?.from ?? 'BCT'} → ${demoTicket?.to ?? 'NDLS'}` : undefined,
    });
  }

  const isMatched = queriedPnr && ((demoTicket && queriedPnr === demoTicket.pnr) || queriedPnr === canonicalDemoPnr);
  const resolvedTicket = isMatched ? demoTicket : null;

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-6 sm:px-6">
      <div>
        <h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">PNR Status</h1>
        <p className="mt-1 text-sm text-slate">
          Check live berth confirmation, coach position and chart preparation status.
        </p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column (8 cols): PNR Form & Live Result */}
        <div className="flex flex-col gap-6 lg:col-span-8">
          <div className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSearch();
              }}
              className="flex flex-col gap-3 sm:flex-row sm:items-center"
            >
              <div className="relative flex-1">
                <label htmlFor="pnr-input" className="sr-only">
                  10-digit PNR number
                </label>
                <input
                  id="pnr-input"
                  type="text"
                  inputMode="numeric"
                  maxLength={10}
                  placeholder="Enter 10-digit PNR"
                  value={pnrInput}
                  onChange={(e) => setPnrInput(e.target.value)}
                  className="w-full rounded-lg border border-divider bg-canvas px-4 py-3 font-mono text-base font-semibold tracking-wider text-ink focus:border-action focus:bg-white focus:outline-none focus:ring-2 focus:ring-[var(--focus-ring)]"
                />
              </div>
              <Button variant="primary" onClick={() => handleSearch()}>
                Check status
              </Button>
            </form>

            {demoTicket ? (
              <div className="mt-3 flex items-center gap-2 text-xs text-slate">
                <span>Demo active PNR:</span>
                <button
                  type="button"
                  onClick={() => {
                    setPnrInput(demoTicket.pnr);
                    handleSearch(demoTicket.pnr);
                  }}
                  className="font-mono font-semibold text-action hover:underline"
                >
                  {demoTicket.pnr}
                </button>
              </div>
            ) : null}

            {store.pnrLookups.length > 0 ? (
              <div className="mt-4 border-t border-divider pt-3">
                <span className="text-xs font-medium text-slate">Recent searches:</span>
                <div className="mt-1.5 flex flex-wrap gap-2">
                  {store.pnrLookups.slice(0, 5).map((rec) => (
                    <button
                      key={rec.pnr}
                      type="button"
                      onClick={() => {
                        setPnrInput(rec.pnr);
                        handleSearch(rec.pnr);
                      }}
                      className="rounded-full bg-canvas px-3 py-1 font-mono text-xs text-slate hover:bg-slate/10 hover:text-ink"
                    >
                      {rec.pnr} {rec.found ? '✓' : '✗'}
                    </button>
                  ))}
                </div>
              </div>
            ) : null}
          </div>

          {hasSearched ? (
            resolvedTicket ? (
              <PnrStatusCard ticket={resolvedTicket} now={frontend.now} />
            ) : (
              <EmptyState
                title="PNR not found in this demo"
                body={`PNR ${queriedPnr} is not in this simulated session. Only active demo bookings and seeded PNRs can be resolved. Live Indian Railways PNRs cannot be queried in this prototype.`}
                action={{
                  label: 'Search trains instead',
                  href: '/plan',
                }}
              />
            )
          ) : (
            <div className="rounded-xl border border-dashed border-divider p-8 text-center bg-white">
              <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-canvas text-slate">
                <PnrIcon className="h-6 w-6" />
              </div>
              <h2 className="mt-3 text-base font-semibold text-navy">Enter a PNR to check status</h2>
              <p className="mt-1 text-sm text-slate">
                Your 10-digit PNR is printed on the top-left of your paper ticket or in your booking SMS.
              </p>
            </div>
          )}

          <p className="text-xs leading-4 text-slate">
            Yaatri is an independent prototype. All PNR resolutions are simulated deterministically from the current demo session.
          </p>
        </div>

        {/* Right Column (4 cols): Charting & Status Explanations */}
        <aside className="flex flex-col gap-5 lg:col-span-4" aria-label="PNR Status Rules">
          <div className="rounded-xl border border-divider bg-white p-5 shadow-xs">
            <h3 className="text-sm font-bold text-navy">Understanding PNR Status</h3>
            <div className="mt-3 flex flex-col gap-3 text-xs text-slate">
              <div className="flex items-start gap-2.5">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-cnf" />
                <div>
                  <p className="font-semibold text-navy">CNF (Confirmed)</p>
                  <p className="text-[11px]">Berth and coach allocated. Safe to travel.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-rac" />
                <div>
                  <p className="font-semibold text-navy">RAC (Reservation Against Cancellation)</p>
                  <p className="text-[11px]">Boarding allowed with shared side-lower seating.</p>
                </div>
              </div>
              <div className="flex items-start gap-2.5">
                <span className="mt-1 h-2.5 w-2.5 shrink-0 rounded-full bg-wl" />
                <div>
                  <p className="font-semibold text-navy">WL (Waitlist)</p>
                  <p className="text-[11px]">Boarding not permitted unless charted to CNF/RAC.</p>
                </div>
              </div>
            </div>
          </div>

          <div className="rounded-xl border border-divider bg-canvas p-4 text-xs text-slate">
            <h4 className="font-semibold text-navy">Chart Preparation Time</h4>
            <p className="mt-1">Initial charts are generated <strong>4 hours before scheduled departure</strong> from the train originating station.</p>
          </div>
        </aside>
      </div>
    </div>
  );
}
