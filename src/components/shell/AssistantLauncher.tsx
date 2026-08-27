'use client';

import { useMemo, useState, type CSSProperties } from 'react';

import { AssistantSheet } from '@/components/assistant';
import { AssistantIcon } from '@/components/icons';
import { resolveJourneyCase } from '@/domain/assistant/journey-case-selector';
import { useT } from '@/lib/use-t';
import { useSessionStore } from '@/store/session';

/**
 * Shell-owned assistant entry. On mobile it occupies the row reserved above
 * BottomNav by the shared safe-area contract; it is deliberately not a
 * collision-prone floating control over page content.
 */
export function AssistantLauncher() {
  const [open, setOpen] = useState(false);
  const scenarioId = useSessionStore((state) => state.session.scenarioId);
  const journeyActive = useSessionStore((state) => state.demoJourneyActive);
  const t = useT();
  const caseResolution = useMemo(
    () => resolveJourneyCase({ scenarioId, journeyActive }),
    [scenarioId, journeyActive],
  );
  const hasJourneyControl = caseResolution.kind === 'CASE';
  const entryLabel = hasJourneyControl ? t('journeyControl.title') : t('shell.quickHelp');

  return (
    <>
      <div
        role="region"
        aria-label={t('shell.quickHelp')}
        className="z-40 flex shrink-0 justify-end border-t border-divider bg-canvas px-4 py-3 md:mx-auto md:w-full md:max-w-[var(--layout-max-width)] md:px-6"
      >
        <button
          type="button"
          aria-label={hasJourneyControl ? t('shell.openJourneyControl') : t('shell.openQuickHelp')}
          aria-haspopup="dialog"
          aria-expanded={open}
          onClick={() => setOpen(true)}
          className="flex min-h-11 w-full items-center justify-center gap-2 rounded-lg border border-divider bg-white px-4 py-3 text-navy transition-colors hover:border-action/40 hover:bg-canvas focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--focus-ring)] md:w-auto"
        >
          <AssistantIcon
            width={20}
            height={20}
            aria-hidden="true"
            style={{ '--icon-accent': '#F26A2E' } as CSSProperties}
          />
          <span className="text-sm font-semibold">{entryLabel}</span>
        </button>
      </div>
      <AssistantSheet open={open} onClose={() => setOpen(false)} />
    </>
  );
}
