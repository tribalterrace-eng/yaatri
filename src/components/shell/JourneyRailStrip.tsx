'use client';

import type { JourneyPhase } from '@/domain/journey/machine';
import { useOnlineStatus } from '@/lib/use-online-status';
import type { MessageKey } from '@/lib/i18n';
import { useT, useLocale } from '@/lib/use-t';
import { phaseAt } from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { useShallow } from 'zustand/react/shallow';
import { useSessionStore } from '@/store/session';

type OrderedPhase = Exclude<JourneyPhase, 'CANCELLED'>;

/** The six passenger-facing journey phases, in travel order. */
const ORDERED_PHASES: readonly { readonly value: OrderedPhase; readonly labelKey: MessageKey }[] = [
  { value: 'UPCOMING', labelKey: 'journeyPhase.planned' },
  { value: 'PREPARING', labelKey: 'journeyPhase.beforeDeparture' },
  { value: 'AT_STATION', labelKey: 'journeyPhase.atStation' },
  { value: 'ONBOARD', labelKey: 'journeyPhase.onboard' },
  { value: 'ARRIVING', labelKey: 'journeyPhase.arriving' },
  { value: 'COMPLETED', labelKey: 'journeyPhase.completed' },
];

/**
 * A read-only progress rail for the active booking, always visible in the
 * shell header. Every value here is real: the phase comes from the same
 * `phaseAt(scenario, clockMin)` derivation every other surface reads, the
 * booking reference is the actual `bookingId`/`draftId`, and the offline
 * banner reflects the browser's real connectivity plus the scenario's own
 * declared network state. There is no control here that changes anything —
 * a passenger cannot click their way to a different phase, only get there
 * by booking, waiting, and travelling.
 */
export function JourneyRailStrip() {
  const t = useT();
  const [locale] = useLocale();
  const isHi = locale === 'hi';
  const { demoJourneyActive, session } = useSessionStore(
    useShallow((s) => ({
      demoJourneyActive: s.demoJourneyActive,
      session: s.session,
    })),
  );
  const browserOnline = useOnlineStatus();

  if (!demoJourneyActive) return null;

  const scenario = SCENARIOS[session.scenarioId];
  const currentPhase = phaseAt(scenario, session.clockMin);
  const bookingRef = session.bookingId ?? session.draftId;
  const offline = !browserOnline || scenario.forceOffline === true;
  const activeIdx = ORDERED_PHASES.findIndex((p) => p.value === currentPhase);

  return (
    <>
      {offline && (
        <div className="border-b border-navy/30 bg-navy px-4 py-2 text-white">
          <div className="mx-auto flex max-w-[var(--layout-max-width)] items-center justify-between gap-3 text-xs font-medium">
            <p>
              {isHi
                ? 'कोई नेटवर्क नहीं। टिकट, कोच, बर्थ और आपकी दर्ज जानकारी उपलब्ध है। लाइव तथ्य अंतिम ज्ञात पर रुके हैं।'
                : 'No network. Ticket, coach, berth and your entered data are available. Live facts are held at last known.'}
            </p>
            <span className="shrink-0 rounded-full bg-amber-500/20 px-2 py-0.5 text-[10px] font-bold text-amber-300">
              {isHi ? 'ऑफ़लाइन' : 'OFFLINE'}
            </span>
          </div>
        </div>
      )}

      <div className="border-t border-b border-divider bg-warm-context">
        <div className="mx-auto flex max-w-[var(--layout-max-width)] items-center gap-3 overflow-x-auto px-4 py-2 sm:px-6">
          {bookingRef ? (
            <>
              <span className="shrink-0 font-mono text-[10px] font-bold uppercase tracking-wider text-[#8A6A3A]">
                {isHi ? 'बुकिंग' : 'Booking'} {bookingRef}
              </span>
              <span className="h-3 w-px bg-[#E3E1DA]" aria-hidden="true" />
            </>
          ) : null}

          {currentPhase === 'CANCELLED' ? (
            <span className="shrink-0 rounded-md bg-cancelled-bg px-2 py-1 text-xs font-semibold text-cancelled">
              {t('services.phaseLabel.cancelled')}
            </span>
          ) : (
            <ol className="flex items-center gap-1 sm:gap-2">
              {ORDERED_PHASES.map((p, idx) => {
                const isDone = idx < activeIdx;
                const isActive = idx === activeIdx;

                return (
                  <li
                    key={p.value}
                    aria-current={isActive ? 'step' : undefined}
                    className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold ${
                      isActive ? 'bg-navy text-white shadow-xs' : isDone ? 'text-navy' : 'text-slate'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`block h-2 w-2 rounded-full ${
                        isActive
                          ? 'bg-action-saffron ring-2 ring-white'
                          : isDone
                            ? 'bg-cnf'
                            : 'border border-slate bg-transparent'
                      }`}
                    />
                    <span className="whitespace-nowrap">{t(p.labelKey)}</span>
                  </li>
                );
              })}
            </ol>
          )}
        </div>
      </div>
    </>
  );
}
