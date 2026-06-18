/**
 * Sovereign observability + product analytics.
 *
 * One factory every Laetoli app calls with its own Supabase client. Errors and
 * product events persist to a `telemetry_events` table (anon INSERT-only via
 * RLS — the browser reports but never reads the stream), with an optional
 * external drain. Fire-and-forget; never blocks or throws into the app.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

export type Level = 'error' | 'warn' | 'info' | 'event'

export interface ObservabilityOptions {
  /** The app's Supabase client (or null in demo/offline mode → safe no-op). */
  supabase: SupabaseClient | null
  /** Release tag, e.g. 'thos@1.2.0'. */
  release?: string
  /** Optional external drain (OpenTelemetry/Sentry-style ingest). */
  endpoint?: string
}

export interface Observability {
  capture(level: Level, message: string, context?: Record<string, unknown>): void
  captureError(e: unknown, context?: Record<string, unknown>): void
  /** Named product-analytics event (e.g. 'play', 'read', 'lesson_complete'). */
  track(name: string, props?: Record<string, unknown>): void
  /** Install global error + unhandledrejection handlers (idempotent). */
  initTelemetry(): void
}

interface Event { level: Level; message: string; context?: Record<string, unknown>; at: string; release: string; url: string }

export function createObservability(opts: ObservabilityOptions): Observability {
  const { supabase } = opts
  const release = opts.release ?? 'app@dev'
  const endpoint = opts.endpoint?.trim()
  let started = false

  const drain = (ev: Event) => {
    if (!endpoint || typeof navigator === 'undefined') return
    try { navigator.sendBeacon(endpoint, JSON.stringify(ev)) } catch { /* best-effort */ }
  }
  const persist = (ev: Event) => {
    if (!supabase) return
    void supabase.from('telemetry_events').insert({
      level: ev.level, message: ev.message.slice(0, 2000),
      context: ev.context ?? null, release: ev.release, url: ev.url, at: ev.at,
    }).then(() => {}, () => {})
  }

  const capture: Observability['capture'] = (level, message, context) => {
    const url = typeof location !== 'undefined' ? location.pathname : ''
    const ev: Event = { level, message, context, at: new Date().toISOString(), release, url }
    if (level === 'error') console.error('[telemetry]', message, context ?? '')
    drain(ev)
    persist(ev)
  }

  return {
    capture,
    captureError: (e, context) =>
      capture('error', e instanceof Error ? `${e.name}: ${e.message}` : String(e), { ...context, stack: e instanceof Error ? e.stack : undefined }),
    track: (name, props) => capture('event', name, props),
    initTelemetry() {
      if (started || typeof window === 'undefined') return
      started = true
      window.addEventListener('error', e => this.captureError((e as ErrorEvent).error ?? (e as ErrorEvent).message))
      window.addEventListener('unhandledrejection', e => this.captureError((e as PromiseRejectionEvent).reason, { kind: 'unhandledrejection' }))
    },
  }
}
