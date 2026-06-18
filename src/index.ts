/**
 * @laetoli/core — the shared platform spine for Laetoli (T) Limited products.
 *
 * Sovereign observability, a configurable error boundary, and config-without-code,
 * plus the canonical telemetry/config SQL. Every Laetoli app inherits the same
 * production bar from one place instead of copy-paste.
 */
export const CORE_VERSION = '0.1.0'

export { createObservability } from './observability'
export type { Observability, ObservabilityOptions, Level } from './observability'

export { createErrorBoundary } from './errorBoundary'
export type { ErrorBoundaryOptions } from './errorBoundary'

export { createConfigLoader } from './config'
export type { ConfigLoader, ConfigLoaderOptions } from './config'

export { TELEMETRY_SQL, PLATFORM_CONFIG_SQL } from './sql'
