// Local, aggregate-only diagnostics. No URLs, messages, stack traces, or user data.
export type DiagnosticKind = 'route' | 'runtime' | 'rejection' | 'notifications'
const counts: Record<DiagnosticKind, number> = { route: 0, runtime: 0, rejection: 0, notifications: 0 }
let installed = false
export function recordDiagnostic(kind: DiagnosticKind) {
  counts[kind] = Math.min(999999, counts[kind] + 1)
}
export function diagnosticSnapshot() { return { ...counts } }
export function installDiagnostics() {
  if (installed) return
  installed = true
  window.addEventListener('error', () => recordDiagnostic('runtime'))
  window.addEventListener('unhandledrejection', () => recordDiagnostic('rejection'))
}
