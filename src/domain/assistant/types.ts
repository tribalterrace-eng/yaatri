/**
 * Yaatri — assistant domain.
 *
 * The boundary, as types:
 *   the model receives `AssistantContext` (read-only), and returns text plus
 *   `NavigationIntent`s chosen from a CLOSED set of kinds. It never emits a
 *   URL, never triggers a write. The client maps `kind` → route, so the
 *   assistant can open the interface but can never BE the interface.
 */

import type { DemoId } from '../shared/primitives';

export const ASSISTANT_LOCALES = ['en', 'hi', 'hinglish'] as const;
export type AssistantLocale = (typeof ASSISTANT_LOCALES)[number];

/** The closed set. Adding a kind is a deliberate, reviewed act. */
export const INTENT_KINDS = ['food', 'live', 'recovery', 'refund', 'compare', 'service', 'ticket'] as const;
export type IntentKind = (typeof INTENT_KINDS)[number];

export interface NavigationIntent {
  readonly kind: IntentKind;
  /** Rendered as the native button — "See food options". */
  readonly label: string;
  readonly journeyId?: DemoId<'journey'>;
  readonly draftId?: DemoId<'draft'>;
  /** Prefill hints — the target screen opens already filled in. */
  readonly params?: Readonly<Record<string, string>>;
}

/** What the server route assembles for the model. Sanitised before send. */
export interface AssistantContext {
  readonly locale: AssistantLocale;
  readonly route: string;
  readonly journeyId: DemoId<'journey'> | null;
  readonly draftId: DemoId<'draft'> | null;
  /** Tool names allowed on THIS page — the allowlist travels with the request. */
  readonly allowedTools: readonly string[];
}

export interface AssistantResponse {
  /** Plain text only. Rendered as a text node — never HTML, never markdown links. */
  readonly text: string;
  readonly actions: readonly NavigationIntent[];
  /** True when the deterministic matcher answered — the Trust panel can say so. */
  readonly fallback: boolean;
}
