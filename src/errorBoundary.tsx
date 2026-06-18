/**
 * App-wide error boundary factory — recoverable fallback + observability hook.
 * Each app passes its own captureError + brand accent.
 */
import { Component, type ComponentType, type ReactNode } from 'react'

export interface ErrorBoundaryOptions {
  /** Report the error (usually the app's observability.captureError). */
  onError?: (error: Error, info: unknown) => void
  /** Brand accent for the reload button. */
  accent?: string
  /** Bilingual fallback copy. */
  title?: string
  body?: string
  reloadLabel?: string
}

interface Props { children: ReactNode }
interface State { error: Error | null }

/** Build a configured ErrorBoundary component class. */
export function createErrorBoundary(opts: ErrorBoundaryOptions = {}): ComponentType<Props> {
  const accent = opts.accent ?? '#0E7C7B'
  const title = opts.title ?? 'Hitilafu imetokea / Something went wrong'
  const body = opts.body ?? 'Samahani — pakia upya kuendelea. — Sorry; reload to continue.'
  const reloadLabel = opts.reloadLabel ?? 'Pakia upya / Reload'

  return class ErrorBoundary extends Component<Props, State> {
    state: State = { error: null }
    static getDerivedStateFromError(error: Error): State { return { error } }
    componentDidCatch(error: Error, info: unknown) { opts.onError?.(error, info) }
    render() {
      if (!this.state.error) return this.props.children
      return (
        <div style={{ minHeight: '100vh', display: 'grid', placeItems: 'center', padding: 24, textAlign: 'center', fontFamily: 'system-ui, sans-serif' }}>
          <div style={{ maxWidth: 460 }}>
            <div style={{ width: 56, height: 56, borderRadius: 14, background: '#FBE9E9', color: '#B0202B', display: 'grid', placeItems: 'center', margin: '0 auto 14px', fontSize: 26 }}>!</div>
            <h1 style={{ fontSize: 22, margin: '0 0 8px' }}>{title}</h1>
            <p style={{ color: '#586577', fontSize: 14, lineHeight: 1.55 }}>{body}</p>
            <button onClick={() => location.reload()} style={{ marginTop: 16, padding: '10px 18px', borderRadius: 8, border: 'none', background: accent, color: '#fff', fontWeight: 600, cursor: 'pointer' }}>{reloadLabel}</button>
          </div>
        </div>
      )
    }
  }
}
