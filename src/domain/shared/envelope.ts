/**
 * Yaatri — the API envelope.
 *
 * Every BFF route returns this shape. Two fields carry weight:
 *
 *   meta.source / meta.updatedAt — so a screen can always render freshness,
 *   even for a payload that forgot to wrap its own values in `Observed`.
 *
 *   error.recoverable — so an error state can offer the right next action
 *   instead of dead-ending. "Something went wrong" with no way forward is
 *   the failure this field exists to prevent.
 */

import type { DataSource, IsoInstant } from './primitives';

export interface ResponseMeta {
  readonly source: DataSource;
  readonly updatedAt: IsoInstant;
  /** Echoed back on idempotent mutations so a retry is visibly the same call. */
  readonly idempotencyKey?: string;
}

export interface ApiError {
  readonly code: ApiErrorCode;
  /** User-facing, plain language, already translated. Not a developer string. */
  readonly message: string;
  /** Does the UI offer "Try again", or a different path entirely? */
  readonly recoverable: boolean;
  /** Named so the screen can say what survived — "your passengers are saved". */
  readonly preserved?: readonly string[];
}

export type ApiErrorCode =
  | 'VALIDATION_FAILED'
  | 'NOT_FOUND'
  | 'INVENTORY_LOST'
  | 'QUOTE_EXPIRED'
  | 'DUPLICATE_BLOCKED'
  | 'SESSION_EXPIRED'
  | 'INVALID_TRANSITION'
  | 'UPSTREAM_UNAVAILABLE'
  | 'INTERNAL';

export type ApiEnvelope<T> =
  | { readonly ok: true; readonly data: T; readonly meta: ResponseMeta }
  | { readonly ok: false; readonly error: ApiError; readonly meta: ResponseMeta };

export const apiOk = <T>(data: T, meta: ResponseMeta): ApiEnvelope<T> => ({ ok: true, data, meta });

export const apiFail = <T = never>(error: ApiError, meta: ResponseMeta): ApiEnvelope<T> => ({
  ok: false,
  error,
  meta,
});

/**
 * Idempotency, as a type.
 *
 * 04_ENGINEERING §6: a repeat key returns the stored result and never performs
 * the operation twice. This is what makes "do not pay again" structurally true
 * rather than a warning label — and it is the sentence to say in minute two
 * of the demo video.
 */
export interface IdempotentRequest {
  readonly idempotencyKey: string;
}

export interface IdempotencyStore<T = unknown> {
  get(key: string): T | undefined;
  set(key: string, value: T): void;
  has(key: string): boolean;
}

export function createIdempotencyStore<T>(): IdempotencyStore<T> {
  const entries = new Map<string, T>();
  return {
    get: (key) => entries.get(key),
    set: (key, value) => void entries.set(key, value),
    has: (key) => entries.has(key),
  };
}

/**
 * Run `operation` at most once per key.
 *
 * The second call with the same key does not re-run anything — it returns what
 * the first call produced. One ticket, one charge, however many times the
 * passenger taps.
 *
 * ⚠ IN-PROCESS ONLY. Serverless instances share no memory — a Map in module
 * scope works on localhost and silently fails in production. API routes must
 * NOT rely on this across requests: they derive results deterministically from
 * the idempotency key instead (04_ENGINEERING §6). This helper is for the
 * client-side store and for tests.
 */
export function once<T>(store: IdempotencyStore<T>, key: string, operation: () => T): T {
  const existing = store.get(key);
  if (existing !== undefined) return existing;
  const result = operation();
  store.set(key, result);
  return result;
}
