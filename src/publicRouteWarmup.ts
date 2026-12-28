import { useEffect } from 'react'
import { useLocation } from 'react-router-dom'

type Connection = { saveData?: boolean; effectiveType?: string }
const warmed = new Set<string>()
const loaders = [
  ['store', () => import('./features/digital-commerce/pages/DigitalStorePage')],
  ['offers', () => import('./features/digital-commerce/pages/ServiceOffersPage')],
  ['details', () => import('./features/digital-commerce/pages/DigitalProductDetailsPage')],
] as const

// Fetch only public route code, never customer records, prices or payment data.
// Keep lazy imports intact and avoid taking bandwidth from the first render.
export function usePublicRouteWarmup() {
  const { pathname } = useLocation()
  useEffect(() => {
    if (pathname !== '/' && pathname !== '/services-numeriques' && !/^\/services-numeriques\/[^/]+\/?$/.test(pathname)) return
    const connection = (navigator as Navigator & { connection?: Connection }).connection
    if (connection?.saveData || /^(slow-2g|2g)$/.test(connection?.effectiveType ?? '')) return
    if (warmed.size === loaders.length) return
    let stopped = false
    let timer = 0
    let idle = 0
    const schedule = () => {
      if (stopped || document.hidden) return
      const next = loaders.find(([name]) => !warmed.has(name))
      if (!next) return
      const load = () => {
        idle = 0
        if (stopped || document.hidden) return
        const [name, loader] = next
        warmed.add(name)
        void loader().then(() => {
          if (!stopped) timer = window.setTimeout(schedule, 500)
        }).catch(() => {
          // A failed speculative request must not block normal navigation.
          warmed.delete(name)
        })
      }
      if (typeof window.requestIdleCallback === 'function') {
        idle = window.requestIdleCallback(load)
      } else {
        timer = window.setTimeout(load, 300)
      }
    }
    timer = window.setTimeout(schedule, 1200)
    const onVisible = () => {
      if (!document.hidden && !stopped) {
        window.clearTimeout(timer)
        if (idle && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle)
        idle = 0
        timer = window.setTimeout(schedule, 1200)
      }
    }
    document.addEventListener('visibilitychange', onVisible)
    return () => {
      stopped = true
      window.clearTimeout(timer)
      if (idle && typeof window.cancelIdleCallback === 'function') window.cancelIdleCallback(idle)
      document.removeEventListener('visibilitychange', onVisible)
    }
  }, [pathname])
}
