'use client';

import { StateInspectorCard } from '@/components/admin/StateInspectorCard';
import { Button, Chip } from '@/components/ui';
import { SCENARIOS } from '@/mocks/scenarios/scenarios';
import type { ScenarioId } from '@/mocks/scenarios/types';
import { useSessionStore } from '@/store/session';

export function AdminDashboard() {
  const session = useSessionStore((state) => state.session);
  const wallet = useSessionStore((state) => state.wallet);
  const loyalty = useSessionStore((state) => state.loyalty);
  const grievances = useSessionStore((state) => state.grievances);
  const tdrRequests = useSessionStore((state) => state.tdrRequests);
  const serviceRequests = useSessionStore((state) => state.serviceRequests);
  const wakeUpAlerts = useSessionStore((state) => state.wakeUpAlerts);

  const setScenario = useSessionStore((state) => state.setScenario);
  const advanceClock = useSessionStore((state) => state.advanceClock);
  const reset = useSessionStore((state) => state.reset);

  const scenarioIds = Object.keys(SCENARIOS) as ScenarioId[];

  return (
    <div className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-4 py-8 sm:px-6">
      <div className="flex flex-col gap-1 border-b border-divider pb-4">
        <div className="flex items-center gap-2">
          <span className="rounded bg-action px-2 py-0.5 text-xs font-bold uppercase tracking-wider text-white">
            Internal Console
          </span>
          <h1 className="text-2xl font-bold text-navy">Yaatri Admin & State Inspector</h1>
        </div>
        <p className="text-xs text-slate">
          Inspect deterministic mock engines, switch scenarios, advance simulated clocks, and debug active session slices.
        </p>
      </div>

      {/* Clock Controls */}
      <section aria-labelledby="clock-heading" className="rounded-xl border border-divider bg-white p-5">
        <h2 id="clock-heading" className="text-sm font-bold uppercase tracking-wider text-navy">
          Deterministic Clock Stepper
        </h2>
        <p className="mt-1 text-xs text-slate">
          Current simulated clock minute: <strong className="font-mono text-ink">{session.clockMin}m</strong> (Scenario: <code className="text-action">{session.scenarioId}</code>)
        </p>

        <div className="mt-4 flex flex-wrap gap-2">
          <Button variant="secondary" onClick={() => advanceClock(5)}>
            +5 Minutes
          </Button>
          <Button variant="secondary" onClick={() => advanceClock(15)}>
            +15 Minutes
          </Button>
          <Button variant="secondary" onClick={() => advanceClock(60)}>
            +1 Hour
          </Button>
          <Button variant="secondary" onClick={() => reset()}>
            Reset to Fresh Session
          </Button>
        </div>
      </section>

      {/* Scenario Switcher */}
      <section aria-labelledby="scenario-heading" className="rounded-xl border border-divider bg-white p-5">
        <h2 id="scenario-heading" className="text-sm font-bold uppercase tracking-wider text-navy">
          Active Scenario Switcher ({scenarioIds.length} Seeded Paths)
        </h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {scenarioIds.map((id) => (
            <Chip
              key={id}
              selected={session.scenarioId === id}
              onClick={() => setScenario(id)}
            >
              {id}
            </Chip>
          ))}
        </div>
      </section>

      {/* State Inspectors Grid */}
      <section aria-labelledby="inspectors-heading" className="flex flex-col gap-4">
        <h2 id="inspectors-heading" className="text-sm font-bold uppercase tracking-wider text-navy">
          Domain Session State Slices
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <StateInspectorCard title="Active Session & Flags" data={session} />
          <StateInspectorCard title="Wallet Ledger (B6)" data={wallet} />
          <StateInspectorCard title="Loyalty & Rewards (B7)" data={loyalty} />
          <StateInspectorCard title="Rail Madad Grievances (B5)" data={grievances} />
          <StateInspectorCard title="TDR Requests (C5)" data={tdrRequests} />
          <StateInspectorCard title="Service Requests (A1)" data={serviceRequests} />
          <StateInspectorCard title="Wake-up Alerts (A2)" data={wakeUpAlerts} />
        </div>
      </section>
    </div>
  );
}
