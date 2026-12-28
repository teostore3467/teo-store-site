import { useLayoutEffect, useRef } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'
import { createScrollJournal, restoreTarget, routeToken, trackScroll } from './scrollContinuity'

const journal = createScrollJournal((() => {
  try { return typeof window !== 'undefined' ? window.sessionStorage : undefined }
  catch { return undefined }
})())
if (typeof window !== 'undefined' && 'scrollRestoration' in window.history) window.history.scrollRestoration = 'manual'

export default function ScrollToTop() {
  const location = useLocation()
  const action = useNavigationType()
  const route = routeToken(location.pathname + location.search + location.hash)
  const entry = location.key
  const previous = useRef<{route:string;entry:string} | null>(null)
  useLayoutEffect(() => {
    const nav = window.performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined
    const resumed = nav?.type === 'reload' || nav?.type === 'back_forward'
    const initial = restoreTarget(journal, route, entry, action, previous.current, resumed)
    previous.current = { route, entry }
    return trackScroll(window, document, initial, (y, persist) => journal.save(route, entry, y, persist))
  }, [route, entry, action])
  return null
}
