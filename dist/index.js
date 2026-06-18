// src/observability.ts
function createObservability(opts) {
  const { supabase } = opts;
  const release = opts.release ?? "app@dev";
  const endpoint = opts.endpoint?.trim();
  let started = false;
  const drain = (ev) => {
    if (!endpoint || typeof navigator === "undefined") return;
    try {
      navigator.sendBeacon(endpoint, JSON.stringify(ev));
    } catch {
    }
  };
  const persist = (ev) => {
    if (!supabase) return;
    void supabase.from("telemetry_events").insert({
      level: ev.level,
      message: ev.message.slice(0, 2e3),
      context: ev.context ?? null,
      release: ev.release,
      url: ev.url,
      at: ev.at
    }).then(() => {
    }, () => {
    });
  };
  const capture = (level, message, context) => {
    const url = typeof location !== "undefined" ? location.pathname : "";
    const ev = { level, message, context, at: (/* @__PURE__ */ new Date()).toISOString(), release, url };
    if (level === "error") console.error("[telemetry]", message, context ?? "");
    drain(ev);
    persist(ev);
  };
  return {
    capture,
    captureError: (e, context) => capture("error", e instanceof Error ? `${e.name}: ${e.message}` : String(e), { ...context, stack: e instanceof Error ? e.stack : void 0 }),
    track: (name, props) => capture("event", name, props),
    initTelemetry() {
      if (started || typeof window === "undefined") return;
      started = true;
      window.addEventListener("error", (e) => this.captureError(e.error ?? e.message));
      window.addEventListener("unhandledrejection", (e) => this.captureError(e.reason, { kind: "unhandledrejection" }));
    }
  };
}

// src/errorBoundary.tsx
import { Component } from "react";
import { jsx, jsxs } from "react/jsx-runtime";
function createErrorBoundary(opts = {}) {
  const accent = opts.accent ?? "#0E7C7B";
  const title = opts.title ?? "Hitilafu imetokea / Something went wrong";
  const body = opts.body ?? "Samahani \u2014 pakia upya kuendelea. \u2014 Sorry; reload to continue.";
  const reloadLabel = opts.reloadLabel ?? "Pakia upya / Reload";
  return class ErrorBoundary extends Component {
    constructor() {
      super(...arguments);
      this.state = { error: null };
    }
    static getDerivedStateFromError(error) {
      return { error };
    }
    componentDidCatch(error, info) {
      opts.onError?.(error, info);
    }
    render() {
      if (!this.state.error) return this.props.children;
      return /* @__PURE__ */ jsx("div", { style: { minHeight: "100vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center", fontFamily: "system-ui, sans-serif" }, children: /* @__PURE__ */ jsxs("div", { style: { maxWidth: 460 }, children: [
        /* @__PURE__ */ jsx("div", { style: { width: 56, height: 56, borderRadius: 14, background: "#FBE9E9", color: "#B0202B", display: "grid", placeItems: "center", margin: "0 auto 14px", fontSize: 26 }, children: "!" }),
        /* @__PURE__ */ jsx("h1", { style: { fontSize: 22, margin: "0 0 8px" }, children: title }),
        /* @__PURE__ */ jsx("p", { style: { color: "#586577", fontSize: 14, lineHeight: 1.55 }, children: body }),
        /* @__PURE__ */ jsx("button", { onClick: () => location.reload(), style: { marginTop: 16, padding: "10px 18px", borderRadius: 8, border: "none", background: accent, color: "#fff", fontWeight: 600, cursor: "pointer" }, children: reloadLabel })
      ] }) });
    }
  };
}

// src/config.ts
function createConfigLoader(opts) {
  const table = opts.table ?? "platform_config";
  let cached = null;
  return {
    async loadConfig() {
      if (cached) return cached;
      let result = opts.defaults;
      if (opts.supabase) {
        try {
          const { data } = await opts.supabase.from(table).select("key,value");
          if (data?.length) {
            const overrides = Object.fromEntries(data.map((r) => [r.key, r.value]));
            result = { ...opts.defaults, ...overrides };
          }
        } catch {
        }
      }
      cached = result;
      return result;
    },
    getConfig: () => cached ?? opts.defaults
  };
}

// src/sql.ts
var TELEMETRY_SQL = `
create table if not exists public.telemetry_events (
  id         bigint generated always as identity primary key,
  level      text not null check (level in ('error','warn','info','event')),
  message    text not null,
  context    jsonb,
  release    text,
  url        text,
  at         timestamptz not null default now(),
  created_at timestamptz not null default now()
);
create index if not exists telemetry_events_at_idx    on public.telemetry_events (at desc);
create index if not exists telemetry_events_level_idx on public.telemetry_events (level);
alter table public.telemetry_events enable row level security;
drop policy if exists telemetry_insert on public.telemetry_events;
create policy telemetry_insert on public.telemetry_events
  for insert to anon, authenticated with check (true);
`.trim();
var PLATFORM_CONFIG_SQL = `
create table if not exists public.platform_config (
  key        text primary key,
  value      jsonb not null,
  updated_at timestamptz not null default now()
);
alter table public.platform_config enable row level security;
drop policy if exists platform_config_read on public.platform_config;
create policy platform_config_read on public.platform_config
  for select to anon, authenticated using (true);
`.trim();

// src/index.ts
var CORE_VERSION = "0.1.0";
export {
  CORE_VERSION,
  PLATFORM_CONFIG_SQL,
  TELEMETRY_SQL,
  createConfigLoader,
  createErrorBoundary,
  createObservability
};
