/**
 * Config-without-code — the multi-tenant seam.
 *
 * Defaults ship in the bundle; a deployment overrides any subset via a Supabase
 * `platform_config` row (key/value) WITHOUT a rebuild. One codebase, many
 * configured tenants.
 */
import type { SupabaseClient } from '@supabase/supabase-js'

export interface ConfigLoaderOptions<T extends Record<string, unknown>> {
  supabase: SupabaseClient | null
  defaults: T
  /** Override table name (default 'platform_config'). */
  table?: string
}

export interface ConfigLoader<T> {
  /** Load tenant config (Supabase override merged over defaults). Cached. */
  loadConfig(): Promise<T>
  /** Last-loaded config (defaults until loadConfig resolves). */
  getConfig(): T
}

export function createConfigLoader<T extends Record<string, unknown>>(opts: ConfigLoaderOptions<T>): ConfigLoader<T> {
  const table = opts.table ?? 'platform_config'
  let cached: T | null = null

  return {
    async loadConfig() {
      if (cached) return cached
      let result: T = opts.defaults
      if (opts.supabase) {
        try {
          const { data } = await opts.supabase.from(table).select('key,value')
          if (data?.length) {
            const overrides = Object.fromEntries(data.map((r: { key: string; value: unknown }) => [r.key, r.value]))
            result = { ...opts.defaults, ...overrides }
          }
        } catch { /* defaults stand */ }
      }
      cached = result
      return result
    },
    getConfig: () => cached ?? opts.defaults,
  }
}
