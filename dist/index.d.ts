import { SupabaseClient } from '@supabase/supabase-js';
import { ComponentType, ReactNode } from 'react';

/**
 * Sovereign observability + product analytics.
 *
 * One factory every Laetoli app calls with its own Supabase client. Errors and
 * product events persist to a `telemetry_events` table (anon INSERT-only via
 * RLS — the browser reports but never reads the stream), with an optional
 * external drain. Fire-and-forget; never blocks or throws into the app.
 */

type Level = 'error' | 'warn' | 'info' | 'event';
interface ObservabilityOptions {
    /** The app's Supabase client (or null in demo/offline mode → safe no-op). */
    supabase: SupabaseClient | null;
    /** Release tag, e.g. 'thos@1.2.0'. */
    release?: string;
    /** Optional external drain (OpenTelemetry/Sentry-style ingest). */
    endpoint?: string;
}
interface Observability {
    capture(level: Level, message: string, context?: Record<string, unknown>): void;
    captureError(e: unknown, context?: Record<string, unknown>): void;
    /** Named product-analytics event (e.g. 'play', 'read', 'lesson_complete'). */
    track(name: string, props?: Record<string, unknown>): void;
    /** Install global error + unhandledrejection handlers (idempotent). */
    initTelemetry(): void;
}
declare function createObservability(opts: ObservabilityOptions): Observability;

/**
 * App-wide error boundary factory — recoverable fallback + observability hook.
 * Each app passes its own captureError + brand accent.
 */

interface ErrorBoundaryOptions {
    /** Report the error (usually the app's observability.captureError). */
    onError?: (error: Error, info: unknown) => void;
    /** Brand accent for the reload button. */
    accent?: string;
    /** Bilingual fallback copy. */
    title?: string;
    body?: string;
    reloadLabel?: string;
}
interface Props {
    children: ReactNode;
}
/** Build a configured ErrorBoundary component class. */
declare function createErrorBoundary(opts?: ErrorBoundaryOptions): ComponentType<Props>;

/**
 * Config-without-code — the multi-tenant seam.
 *
 * Defaults ship in the bundle; a deployment overrides any subset via a Supabase
 * `platform_config` row (key/value) WITHOUT a rebuild. One codebase, many
 * configured tenants.
 */

interface ConfigLoaderOptions<T extends Record<string, unknown>> {
    supabase: SupabaseClient | null;
    defaults: T;
    /** Override table name (default 'platform_config'). */
    table?: string;
}
interface ConfigLoader<T> {
    /** Load tenant config (Supabase override merged over defaults). Cached. */
    loadConfig(): Promise<T>;
    /** Last-loaded config (defaults until loadConfig resolves). */
    getConfig(): T;
}
declare function createConfigLoader<T extends Record<string, unknown>>(opts: ConfigLoaderOptions<T>): ConfigLoader<T>;

/**
 * Canonical SQL for the shared `telemetry_events` table. Apps copy this into a
 * migration (or import the string). RLS: anon/authenticated INSERT only — the
 * browser reports but can never read the stream; only service_role can SELECT.
 */
declare const TELEMETRY_SQL: string;
declare const PLATFORM_CONFIG_SQL: string;

/**
 * @laetoli/core — the shared platform spine for Laetoli (T) Limited products.
 *
 * Sovereign observability, a configurable error boundary, and config-without-code,
 * plus the canonical telemetry/config SQL. Every Laetoli app inherits the same
 * production bar from one place instead of copy-paste.
 */
declare const CORE_VERSION = "0.1.0";

export { CORE_VERSION, type ConfigLoader, type ConfigLoaderOptions, type ErrorBoundaryOptions, type Level, type Observability, type ObservabilityOptions, PLATFORM_CONFIG_SQL, TELEMETRY_SQL, createConfigLoader, createErrorBoundary, createObservability };
