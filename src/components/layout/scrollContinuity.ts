// Tab-local navigation metadata only: never stores credentials, payment details,
// customer data, form values or catalog prices.
type Store = Pick<Storage, 'getItem' | 'setItem'>
type Position = { route: string; entry: string; y: number }
const storageKey = 'teo-scroll-journal-v3'
const valid = (y: unknown): y is number => typeof y === 'number' && Number.isFinite(y) && y >= 0
const capacity = 60

// Match the full route without storing its raw query string.
export function routeToken(url: string) {
  let a = 2166136261, b = 5381
  for (let i = 0; i < url.length; i++) {
    a = Math.imul(a ^ url.charCodeAt(i), 16777619)
    b = Math.imul(b, 33) ^ url.charCodeAt(i)
  }
  return (a >>> 0).toString(36) + '-' + (b >>> 0).toString(36)
}
export function createScrollJournal(storage?: Store) {
  let records: Position[] = []
  try {
    const parsed: unknown = JSON.parse(storage?.getItem(storageKey) || '[]')
    if (Array.isArray(parsed)) records = parsed.filter((p): p is Position =>
      p && typeof p.route === 'string' && typeof p.entry === 'string' && valid(p.y)).slice(-capacity)
  } catch { /* Storage unavailable: keep the in-memory journal. */ }
  return {
    read(route: string, entry: string) {
      for (let i = records.length - 1; i >= 0; i--) {
        const p = records[i]
        if (p.route === route && p.entry === entry) return p.y
      }
      return undefined
    },
    last(route: string) {
      const p = records[records.length - 1]
      return p?.route === route ? p.y : undefined
    },
    save(route: string, entry: string, y: number, persist = false) {
      if (!valid(y)) return
      records = records.filter(p => p.route !== route || p.entry !== entry)
      records.push({ route, entry, y })
      if (records.length > capacity) records.shift()
      if (persist) try { storage?.setItem(storageKey, JSON.stringify(records)) } catch { /* Quota/private mode. */ }
    },
  }
}
export function restoreTarget(
  journal: ReturnType<typeof createScrollJournal>,
  route: string,
  entry: string,
  action: string,
  previous: {route:string; entry:string} | null,
  resumedDocument: boolean,
) {
  if (action === 'POP') return journal.read(route, entry) ??
    (!previous && resumedDocument ? journal.last(route) : undefined) ?? 0
  if (action === 'REPLACE' && previous?.route === route) return journal.read(route, previous.entry) ?? 0
  return 0
}

export function trackScroll(
  win: Window,
  doc: Document,
  initial: number,
  save: (y: number, persist: boolean) => void,
) {
  let saved = initial
  let suspended = doc.visibilityState === 'hidden'
  let restoring = false
  let frame = 0
  let timer = 0
  let lastWrite = -Infinity
  let deadline = 0
  let stableSince = -1
  const now = () => win.performance.now()
  const persist = () => {
    win.clearTimeout(timer)
    timer = 0
    lastWrite = now()
    save(saved, true)
  }
  const record = () => {
    if (suspended || restoring || doc.visibilityState === 'hidden') return
    const y = Math.max(win.scrollY, 0)
    if (!valid(y)) return
    saved = y
    save(saved, false)
    if (now() - lastWrite >= 250) persist()
    else if (!timer) timer = win.setTimeout(persist, 250)
  }
  const stopRestore = () => {
    restoring = false
    win.cancelAnimationFrame(frame)
    frame = 0
  }
  const restore = () => {
    if (!restoring || suspended) return
    const close = Math.abs(win.scrollY - saved) < 2
    if (close) {
      if (stableSince < 0) stableSince = now()
      // Give asynchronous catalog/layout rendering time to settle.
      if (saved === 0 || now() - stableSince >= 1200) {
        stopRestore()
        return
      }
    } else {
      stableSince = -1
      win.scrollTo({ top: saved, left: 0, behavior: 'instant' })
    }
    if (now() < deadline) frame = win.requestAnimationFrame(restore)
    else stopRestore() // Do not replace the saved value with a temporary clamped position.
  }
  const startRestore = () => {
    stopRestore()
    if (suspended) return
    restoring = true
    stableSince = -1
    deadline = now() + 15000
    restore()
  }
  const interrupt = () => {
    if (suspended || !restoring) return
    stopRestore()
    // A user's deliberate scroll takes precedence over restoration.
    record()
  }
  const key = (event: KeyboardEvent) => {
    const target = event.target as HTMLElement | null
    if (['ArrowDown','ArrowUp','PageDown','PageUp','Home','End',' '].includes(event.key) &&
      !target?.isContentEditable && !['INPUT','SELECT','TEXTAREA','BUTTON'].includes(target?.tagName || '')) interrupt()
  }
  const hide = () => {
    if (suspended) return
    suspended = true
    stopRestore()
    // Never sample a potentially collapsed background layout here.
    persist()
  }
  const show = () => {
    if (!suspended || doc.visibilityState === 'hidden') return
    suspended = false
    startRestore()
  }
  const visibility = () => { if (doc.visibilityState === 'hidden') hide(); else show() }
  const pageShow = (event: PageTransitionEvent) => { if (event.persisted) show() }
  win.addEventListener('scroll', record, { passive: true })
  win.addEventListener('touchmove', interrupt, { passive: true })
  win.addEventListener('pointerdown', interrupt, { passive: true })
  win.addEventListener('wheel', interrupt, { passive: true })
  win.addEventListener('keydown', key)
  win.addEventListener('pagehide', hide)
  win.addEventListener('pageshow', pageShow)
  doc.addEventListener('visibilitychange', visibility)
  persist()
  startRestore()
  return () => {
    stopRestore()
    persist()
    win.removeEventListener('scroll', record)
    win.removeEventListener('touchmove', interrupt)
    win.removeEventListener('pointerdown', interrupt)
    win.removeEventListener('wheel', interrupt)
    win.removeEventListener('keydown', key)
    win.removeEventListener('pagehide', hide)
    win.removeEventListener('pageshow', pageShow)
    doc.removeEventListener('visibilitychange', visibility)
  }
}
