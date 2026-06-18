/**
 * Zero-dependency load probe (no k6/install required) — Node 18+ global fetch.
 * Fires N requests at a target URL with a fixed concurrency and reports
 * throughput + latency percentiles. Complements load/k6.js for environments
 * where k6 isn't installed.
 *
 * Usage: node load/probe.mjs <url> [total] [concurrency] [header:value ...]
 */
const [, , url, totalArg, concArg, ...headerArgs] = process.argv
if (!url) { console.error('usage: node load/probe.mjs <url> [total] [concurrency] [Header:value ...]'); process.exit(1) }

const TOTAL = Number(totalArg ?? 200)
const CONCURRENCY = Number(concArg ?? 20)
const headers = Object.fromEntries(headerArgs.map(h => { const i = h.indexOf(':'); return [h.slice(0, i), h.slice(i + 1)] }))

const latencies = []
let done = 0, ok = 0, fail = 0, next = 0

async function worker() {
  while (next < TOTAL) {
    next++
    const t0 = performance.now()
    try {
      const r = await fetch(url, { headers })
      await r.arrayBuffer()
      if (r.ok) ok++; else fail++
    } catch { fail++ }
    latencies.push(performance.now() - t0)
    done++
  }
}

const pct = (arr, p) => { const s = [...arr].sort((a, b) => a - b); return s[Math.min(s.length - 1, Math.floor(p / 100 * s.length))] }

const start = performance.now()
await Promise.all(Array.from({ length: CONCURRENCY }, worker))
const elapsed = (performance.now() - start) / 1000

console.log(`target      ${url}`)
console.log(`requests    ${done} (ok ${ok}, fail ${fail})`)
console.log(`concurrency ${CONCURRENCY}`)
console.log(`duration    ${elapsed.toFixed(2)}s  →  ${(done / elapsed).toFixed(1)} req/s`)
console.log(`latency     p50 ${pct(latencies, 50).toFixed(0)}ms | p95 ${pct(latencies, 95).toFixed(0)}ms | p99 ${pct(latencies, 99).toFixed(0)}ms | max ${Math.max(...latencies).toFixed(0)}ms`)
process.exit(fail > done * 0.05 ? 1 : 0) // fail the probe if >5% errored
