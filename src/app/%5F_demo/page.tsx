'use client';

import { Button } from '@/components/ui/Button';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import { SCENARIO_IDS } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

export default function DemoControlsPage() {
  const session = useSessionStore((state) => state.session);
  const setScenario = useSessionStore((state) => state.setScenario);
  const advanceClock = useSessionStore((state) => state.advanceClock);
  const reset = useSessionStore((state) => state.reset);

  return <div className="mx-auto flex w-full max-w-3xl flex-col gap-6 px-4 py-6 sm:px-6"><div><h1 className="text-[28px] font-bold leading-9 tracking-[-0.03em] text-navy">Demo controls</h1><p className="mt-1 text-sm text-slate">Scenario controls for the submission demo. All data is simulated.</p></div><section className="rounded-xl border border-divider bg-white p-4"><h2 className="text-lg font-semibold text-navy">Current session</h2><dl className="mt-3 grid grid-cols-2 gap-3 text-sm"><div><dt className="text-slate">Scenario</dt><dd className="mt-1 font-medium text-navy">{session.scenarioId}</dd></div><div><dt className="text-slate">Demo clock</dt><dd className="mt-1 tabular-nums font-medium text-navy">{session.clockMin} min</dd></div></dl><div className="mt-4 flex flex-wrap gap-3"><Button variant="secondary" size="compact" onClick={reset}>Reset</Button><Button variant="secondary" size="compact" onClick={() => advanceClock(30)}>Advance +30 min</Button></div></section><section aria-labelledby="scenario-list"><h2 id="scenario-list" className="text-lg font-semibold text-navy">Scenarios</h2><div className="mt-3 flex flex-col gap-2">{SCENARIO_IDS.map((id) => <button key={id} type="button" aria-pressed={id === session.scenarioId} onClick={() => setScenario(id)} className={`min-h-11 rounded-xl border p-4 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)] ${id === session.scenarioId ? 'border-action bg-canvas' : 'border-divider bg-white'}`}><span className="block text-sm font-semibold text-navy">{SCENARIOS[id].title}</span><span className="mt-1 block text-xs text-slate">{id}</span></button>)}</div></section></div>;
}
