'use client';

import { useState, type ReactElement } from 'react';

import type { JourneyPhase } from '@/domain/journey/machine';
import type { MessageKey } from '@/lib/i18n';
import { phaseAt } from '@/mocks/scenarios/derive';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { useT } from '@/lib/use-t';
import { useSessionStore } from '@/store/session';

type GuidedPhase = Exclude<JourneyPhase, 'CANCELLED'>;

interface PhaseDefinition {
  readonly value: GuidedPhase;
  readonly label: MessageKey;
  readonly meaning: MessageKey;
  readonly action: MessageKey;
}

const PHASES: readonly PhaseDefinition[] = [
  {
    value: 'UPCOMING',
    label: 'journeyPhase.planned',
    meaning: 'journeyPhase.plannedMeaning',
    action: 'journeyPhase.plannedAction',
  },
  {
    value: 'PREPARING',
    label: 'journeyPhase.beforeDeparture',
    meaning: 'journeyPhase.beforeDepartureMeaning',
    action: 'journeyPhase.beforeDepartureAction',
  },
  {
    value: 'AT_STATION',
    label: 'journeyPhase.atStation',
    meaning: 'journeyPhase.atStationMeaning',
    action: 'journeyPhase.atStationAction',
  },
  {
    value: 'ONBOARD',
    label: 'journeyPhase.onboard',
    meaning: 'journeyPhase.onboardMeaning',
    action: 'journeyPhase.onboardAction',
  },
  {
    value: 'ARRIVING',
    label: 'journeyPhase.arriving',
    meaning: 'journeyPhase.arrivingMeaning',
    action: 'journeyPhase.arrivingAction',
  },
  {
    value: 'COMPLETED',
    label: 'journeyPhase.completed',
    meaning: 'journeyPhase.completedMeaning',
    action: 'journeyPhase.completedAction',
  },
];

function definitionFor(phase: GuidedPhase): PhaseDefinition {
  const definition = PHASES.find((candidate) => candidate.value === phase);
  if (!definition) throw new Error(`Unsupported passenger journey phase: ${phase}`);
  return definition;
}

/**
 * A read-only passenger preview of the journey-state machine.
 *
 * Selecting a phase only changes this guide's explanatory copy. The separate
 * Competition demo control is the sole mutation: it advances the existing
 * deterministic scenario clock to the selected, future phase boundary. It
 * never changes the scenario, booking, passenger data, or any KYC state.
 */
export function JourneyPhaseGuide(): ReactElement {
  const t = useT();
  const session = useSessionStore((state) => state.session);
  const advanceClock = useSessionStore((state) => state.advanceClock);
  const scenario = SCENARIOS[session.scenarioId];
  const currentPhase = phaseAt(scenario, session.clockMin);
  const initialInspectable = currentPhase === 'CANCELLED' ? 'UPCOMING' : currentPhase;
  const [inspectedPhase, setInspectedPhase] = useState<GuidedPhase>(initialInspectable);
  const inspected = definitionFor(inspectedPhase);
  const boundary = scenario.journey.phaseAtMin.find(([, phase]) => phase === inspectedPhase)?.[0] ?? null;
  const canAdvance = boundary !== null && boundary > session.clockMin;

  return (
    <section id="journey-phase-demo" className="rounded-xl border border-divider bg-white p-4 sm:p-5" aria-labelledby="journey-phase-heading">
      <h2 id="journey-phase-heading" className="text-lg font-semibold text-navy">{t('journeyPhase.heading')}</h2>
      <p className="mt-1 text-sm leading-5 text-slate">{t('journeyPhase.inspectHint')}</p>

      <ol className="mt-4 flex flex-wrap gap-2" aria-label={t('journeyPhase.heading')}>
        {PHASES.map((phase) => {
          const isCurrent = currentPhase === phase.value;
          const isInspected = inspectedPhase === phase.value;
          return (
            <li key={phase.value} className="shrink-0">
              <button
                type="button"
                aria-current={isCurrent ? 'step' : undefined}
                aria-pressed={isInspected}
                onClick={() => setInspectedPhase(phase.value)}
                className={`min-h-10 rounded-lg border px-3 text-xs font-semibold transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 ${
                  isCurrent
                    ? 'border-action bg-warm-context text-navy ring-1 ring-action/40'
                    : isInspected
                      ? 'border-navy bg-canvas text-navy'
                      : 'border-divider bg-white text-slate hover:bg-canvas'
                }`}
              >
                {t(phase.label)}
              </button>
            </li>
          );
        })}
      </ol>

      <div className="mt-4 border-t border-divider pt-4" aria-live="polite">
        <p className="font-semibold text-navy">{t(inspected.label)}</p>
        <p className="mt-1 text-sm leading-5 text-slate">{t(inspected.meaning)}</p>
        <p className="mt-2 text-sm font-medium leading-5 text-ink">{t(inspected.action)}</p>
      </div>

      <div className="mt-4 flex flex-col gap-2 border-t border-divider pt-4">
        <p className="text-xs font-bold uppercase tracking-wider text-slate">Demo Simulation Controller</p>
        <button
          type="button"
          disabled={!canAdvance}
          onClick={() => {
            if (boundary !== null && boundary > session.clockMin) advanceClock(boundary - session.clockMin);
          }}
          className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg border border-action bg-white px-4 text-xs font-bold text-action shadow-xs transition hover:bg-action hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:border-divider disabled:bg-canvas disabled:text-slate disabled:shadow-none"
        >
          <span>{t('journeyPhase.competitionDemo')}: {t('journeyPhase.moveTo')} {t(inspected.label)}</span>
        </button>
        <p className="text-xs text-slate">
          {boundary === null
            ? t('journeyPhase.notInScenario')
            : canAdvance
              ? t('journeyPhase.advanceBoundary')
              : t('journeyPhase.alreadyAtOrPast')}
        </p>
      </div>

    </section>
  );
}
