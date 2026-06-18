import { describe, it, expect, vi } from 'vitest'
import { createObservability } from './observability'
import { createConfigLoader } from './config'
import { TELEMETRY_SQL, CORE_VERSION } from './index'

describe('@laetoli/core observability', () => {
  it('no-ops safely with no supabase + no endpoint', () => {
    const o = createObservability({ supabase: null, release: 'test@0' })
    expect(() => o.track('play', { id: 1 })).not.toThrow()
    expect(() => o.captureError(new Error('x'))).not.toThrow()
  })

  it('persists events to the supabase telemetry_events table', () => {
    const insert = vi.fn().mockReturnValue({ then: (a: () => void) => a() })
    const supabase = { from: vi.fn().mockReturnValue({ insert }) } as never
    const o = createObservability({ supabase, release: 'test@1' })
    o.track('read', { book: 'silt' })
    expect((supabase as { from: ReturnType<typeof vi.fn> }).from).toHaveBeenCalledWith('telemetry_events')
    const row = insert.mock.calls[0][0]
    expect(row.level).toBe('event')
    expect(row.message).toBe('read')
    expect(row.release).toBe('test@1')
  })
})

describe('@laetoli/core config-without-code', () => {
  it('returns defaults when no supabase', async () => {
    const loader = createConfigLoader({ supabase: null, defaults: { fee: 5000, locale: 'sw' } })
    expect(await loader.loadConfig()).toEqual({ fee: 5000, locale: 'sw' })
    expect(loader.getConfig().locale).toBe('sw')
  })

  it('merges Supabase overrides over defaults', async () => {
    const supabase = { from: () => ({ select: async () => ({ data: [{ key: 'fee', value: 8000 }] }) }) } as never
    const loader = createConfigLoader({ supabase, defaults: { fee: 5000, locale: 'sw' } })
    const cfg = await loader.loadConfig()
    expect(cfg.fee).toBe(8000)
    expect(cfg.locale).toBe('sw')
  })
})

describe('@laetoli/core exports', () => {
  it('ships the canonical telemetry SQL + version', () => {
    expect(CORE_VERSION).toMatch(/^\d+\.\d+\.\d+$/)
    expect(TELEMETRY_SQL).toContain('telemetry_events')
    expect(TELEMETRY_SQL).toContain('enable row level security')
  })
})
