import { useCallback, useEffect, useRef, useState, type ReactNode } from 'react'
import { Navigate, useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useLanguage } from '../../i18n/LanguageContext'

type Access = 'loading' | 'allowed' | 'login' | 'error'

export default function CustomerPackageGuard({ children }: { children: ReactNode }) {
  const { language } = useLanguage()
  const ar = language === 'ar'
  const location = useLocation()
  const [access, setAccess] = useState<Access>('loading')
  const generation = useRef(0)
  const verifiedUser = useRef<string | null>(null)

  const check = useCallback(async () => {
    const current = ++generation.current
    const commit = (next: Access, user: string | null = null) => {
      if (generation.current !== current) return
      verifiedUser.current = user
      setAccess(next)
    }
    try {
      const { data, error } = await supabase.auth.getSession()
      if (generation.current !== current) return
      if (error) { commit('error'); return }
      if (!data.session) { commit('login'); return }
      const result = await supabase.auth.getUser()
      if (generation.current !== current) return
      if (result.error) {
        const status = result.error.status
        commit(status === 401 || status === 403 || result.error.name === 'AuthSessionMissingError' ? 'login' : 'error')
        return
      }
      if (!result.data.user || result.data.user.is_anonymous === true) { commit('login'); return }
      commit('allowed', result.data.user.id)
    } catch { commit('error') }
  }, [])

  useEffect(() => {
    let timer: number | undefined
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'INITIAL_SESSION') return

      // Preserve the current page for an already verified customer.
      if (
        (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED') &&
        session &&
        session.user.is_anonymous !== true &&
        session.user.id === verifiedUser.current
      ) {
        return
      }
      if (!session || session.user.id !== verifiedUser.current) {
        ++generation.current
        verifiedUser.current = null
        setAccess('loading')
      }
      window.clearTimeout(timer)
      timer = window.setTimeout(() => { void check() }, 0)
    })
    void check()
    return () => {
      ++generation.current
      window.clearTimeout(timer)
      data.subscription.unsubscribe()
    }
  }, [check])

  if (access === 'login') {
    const destination = location.pathname + location.search
    return <Navigate replace to={'/connexion?redirect=' + encodeURIComponent(destination)} />
  }
  if (access === 'loading') return <main aria-busy="true" dir={ar ? 'rtl' : 'ltr'} className="flex min-h-[40vh] items-center justify-center gap-3 p-6" style={{ color: 'var(--color-text)' }}><span aria-hidden="true" className="h-6 w-6 animate-spin rounded-full border-2 border-blue-500/30 border-t-blue-600" /><span role="status">{ar ? 'جارٍ التحقق من تسجيل الدخول…' : 'Vérification de votre connexion…'}</span></main>
  if (access === 'error') return <main dir={ar ? 'rtl' : 'ltr'} className="mx-auto min-h-[40vh] max-w-md p-6" style={{ color: 'var(--color-text)' }}><p role="alert">{ar ? 'تعذر التحقق من تسجيل الدخول. تحقق من اتصالك بالإنترنت.' : 'Impossible de vérifier votre connexion. Vérifiez votre accès Internet.'}</p><button type="button" className="mt-4 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white" onClick={() => { setAccess('loading'); void check() }}>{ar ? 'إعادة المحاولة' : 'Réessayer'}</button></main>
  return <>{children}</>
}
