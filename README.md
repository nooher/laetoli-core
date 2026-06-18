# @laetoli/core

The shared platform spine for **Laetoli (T) Limited** products (THOS, TISEZA,
TANROADS, IRMP, Kasuku, and the Tiba family). One source of truth for the
production-hardening every Laetoli app inherits — instead of copy-pasting it
into each repo.

## What's inside

| Export | Purpose |
|---|---|
| `createObservability({ supabase, release, endpoint })` | Sovereign error + product-analytics capture → Supabase `telemetry_events` (anon INSERT-only RLS) + optional drain. Returns `{ capture, captureError, track, initTelemetry }`. |
| `createErrorBoundary({ onError, accent, title, body })` | Configurable React error boundary wired to your `captureError`. |
| `createConfigLoader({ supabase, defaults, table })` | Config-without-code: defaults overridden by a Supabase `platform_config` row — the multi-tenant seam. |
| `TELEMETRY_SQL`, `PLATFORM_CONFIG_SQL` | Canonical migration SQL. |
| `templates/` | `ci.yml`, `Dockerfile`, `nginx.conf`, `SECURITY.md`, `probe.mjs` — drop-in hardening templates. |

## Install (GitHub, no registry needed)

```bash
npm i github:nooher/laetoli-core
```

## Use

```ts
// src/lib/observability.ts
import { createObservability } from '@laetoli/core'
import { supabase } from './supabase'

export const { initTelemetry, capture, captureError, track } =
  createObservability({ supabase, release: 'thos@1.0.0' })
```

```tsx
// src/main.tsx
import { createErrorBoundary } from '@laetoli/core'
import { captureError, initTelemetry } from './lib/observability'

initTelemetry()
const ErrorBoundary = createErrorBoundary({ onError: captureError, accent: '#0E7C7B' })
// …wrap <App/> in <ErrorBoundary>
```

Migrations: copy `sql/telemetry.sql` (and `PLATFORM_CONFIG_SQL`) into the app's
`supabase/migrations/`.

---
*Laetoli (T) Limited — sovereign software for Tanzania.*
