import { useState } from 'react';

export interface StateInspectorCardProps {
  readonly title: string;
  readonly data: unknown;
}

export function StateInspectorCard({ title, data }: StateInspectorCardProps) {
  const [copied, setCopied] = useState(false);

  const jsonString = JSON.stringify(data, null, 2);

  function handleCopy() {
    if (typeof navigator !== 'undefined' && navigator.clipboard) {
      navigator.clipboard.writeText(jsonString);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  return (
    <div className="flex flex-col rounded-xl border border-divider bg-white p-4 font-mono text-xs">
      <div className="flex items-center justify-between border-b border-divider pb-2">
        <span className="font-bold text-navy">{title}</span>
        <button
          type="button"
          onClick={handleCopy}
          className="inline-flex min-h-11 min-w-11 items-center rounded bg-canvas px-3 text-[11px] font-sans text-slate hover:bg-divider focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--focus-ring)]"
        >
          {copied ? 'Copied!' : 'Copy JSON'}
        </button>
      </div>
      <pre className="mt-2 max-h-60 overflow-auto whitespace-pre-wrap text-[11px] text-ink">
        {jsonString}
      </pre>
    </div>
  );
}
