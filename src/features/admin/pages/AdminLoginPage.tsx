import AuthBrandLogo from '../../auth/AuthBrandLogo'
import {
  useEffect,
  useState,
  useRef,
  type FormEvent,
} from 'react'

import {
  Navigate,
  useLocation,
  useNavigate,
} from 'react-router-dom'

import { supabase } from '../../../lib/supabase'
import { useLanguage } from '../../../i18n/LanguageContext'
import { safeAuthRedirect } from '../../auth/safeAuthRedirect'

type LocationState = {
  from?: string
}

function AdminLoginPage() {
  const navigate = useNavigate()
  const location = useLocation()
  const { language } = useLanguage()
  const ar = language === 'ar'
  const t = (a: string, f: string) => ar ? a : f
  const submitting = useRef(false)

  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [isCheckingSession, setIsCheckingSession] = useState(true)
  const [alreadyAdmin, setAlreadyAdmin] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')

  useEffect(() => {
    let active = true

    const checkCurrentSession = async () => {
      try {
        const { data, error } = await supabase.auth.getUser()
        if (!active) return
        if (error || !data.user || data.user.is_anonymous === true) return
        const result = await supabase.from('admin_users').select('user_id').eq('user_id', data.user.id).maybeSingle()
        if (active) setAlreadyAdmin(!result.error && Boolean(result.data))
      } catch {
        if (active) setAlreadyAdmin(false)
      } finally {
        if (active) setIsCheckingSession(false)
      }
    }

    void checkCurrentSession()

    return () => {
      active = false
    }
  }, [])

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>,
  ) => {
    event.preventDefault()
    if (submitting.current) return
    if (!email.trim() || !password) {
      setErrorMessage(t('أدخل البريد الإلكتروني وكلمة المرور.', 'Veuillez saisir votre e-mail et votre mot de passe.'))
      return
    }
    submitting.current = true
    setIsSubmitting(true)
    setErrorMessage('')
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
      if (error || !data.user || data.user.is_anonymous === true) {
        setErrorMessage(t('تعذر تسجيل الدخول. تحقق من البيانات والاتصال.', 'Connexion impossible. Vérifiez vos identifiants et votre connexion.'))
        return
      }
      const result = await supabase.from('admin_users').select('user_id').eq('user_id', data.user.id).maybeSingle()
      if (result.error) {
        setErrorMessage(t('تعذر التحقق من صلاحية الإدارة. أعد المحاولة.', 'Impossible de vérifier les droits administrateur. Réessayez.'))
        return
      }
      if (!result.data) {
        await supabase.auth.signOut({ scope: 'local' })
        setErrorMessage(t('هذا الحساب غير مخوّل لدخول الإدارة.', 'Ce compte n’est pas autorisé à accéder au Dashboard TEO STORE.'))
        return
      }
      const state = location.state as LocationState | null
      const safe = safeAuthRedirect(typeof state?.from === 'string' ? state.from : null)
      const path = safe.split(/[?#]/, 1)[0]
      const destination = (path === '/admin' || path.startsWith('/admin/')) && path !== '/admin/login' ? safe : '/admin'
      setPassword('')
      navigate(destination, { replace: true })
    } catch {
      setErrorMessage(t('تعذر تسجيل الدخول أو التحقق من الصلاحية. أعد المحاولة.', 'Connexion ou vérification impossible. Réessayez.'))
    } finally {
      submitting.current = false
      setIsSubmitting(false)
    }
  }

  if (isCheckingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#050b16] px-4">
        <div className="text-center">
          <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-white/20 border-t-blue-500" />

          <p className="mt-4 text-xs font-bold text-white/50">
            TEO STORE
          </p>
        </div>
      </main>
    )
  }

  if (alreadyAdmin) {
    return (
      <Navigate
        to="/admin"
        replace
      />
    )
  }

  return (
    <main dir={ar ? 'rtl' : 'ltr'} className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#050b16] px-4 py-10">
      <div
        className="absolute inset-0 opacity-70"
        style={{
          background:
            'radial-gradient(circle at 20% 20%, rgba(37,99,235,0.20), transparent 35%), radial-gradient(circle at 80% 80%, rgba(79,70,229,0.18), transparent 35%)',
        }}
      />

      <div className="relative w-full max-w-[420px]">
        <div className="mb-6 text-center">
          <AuthBrandLogo dark className="mx-auto h-16 w-16" />

          <p className="mt-4 text-[9px] font-black uppercase tracking-[0.22em] text-blue-400">
            TEO STORE
          </p>

          <h1 className="mt-2 text-2xl font-black tracking-[-0.03em] text-white">
            {t('الإدارة', 'Administration')}
          </h1>

          <p className="mt-2 text-xs leading-5 text-white/45">
            {t('الدخول للمسؤولين المخوّلين فقط.', 'Accès réservé aux administrateurs autorisés.')}
          </p>
        </div>

        <form
          onSubmit={handleSubmit}
          className="rounded-[24px] border border-white/10 bg-white/[0.06] p-5 shadow-[0_30px_80px_rgba(0,0,0,0.30)] backdrop-blur-xl sm:p-6"
        >
          <label className="block">
            <span className="text-[10px] font-black text-white/65">
              {t('البريد الإلكتروني للإدارة', 'E-mail administrateur')}
            </span>

            <input
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) =>
                setEmail(event.target.value)
              }
              placeholder="admin@..."
              className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.07] px-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/20 focus:border-blue-500"
            />
          </label>

          <label className="mt-4 block">
            <span className="text-[10px] font-black text-white/65">
              {t('كلمة المرور', 'Mot de passe')}
            </span>

            <input
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) =>
                setPassword(event.target.value)
              }
              placeholder="••••••••"
              className="mt-2 h-12 w-full rounded-xl border border-white/10 bg-white/[0.07] px-4 text-sm font-semibold text-white outline-none transition placeholder:text-white/20 focus:border-blue-500"
            />
          </label>

          {errorMessage && (
            <div role="alert" className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 p-3">
              <p className="text-[10px] font-bold leading-5 text-red-300">
                {errorMessage}
              </p>
            </div>
          )}

          <button
            type="submit"
            aria-busy={isSubmitting}
            disabled={isSubmitting}
            className={[
              'mt-5 flex h-12 w-full items-center justify-center rounded-xl text-sm font-black text-white  active:scale-[0.97] active:brightness-90 disabled:cursor-wait disabled:opacity-70 gap-2 transition',
              isSubmitting
                ? 'cursor-not-allowed bg-blue-600/40'
                : 'bg-blue-600 hover:bg-blue-500',
            ].join(' ')}
          >
            {isSubmitting && <span aria-hidden="true" className="h-4 w-4 shrink-0 animate-spin rounded-full border-2 border-current border-t-transparent" />}
            {isSubmitting
              ? t('جارٍ تسجيل الدخول…', 'Connexion...')
              : t('تسجيل الدخول', 'Se connecter')}
          </button>

          <p className="mt-4 text-center text-[8px] leading-4 text-white/25">
            TEO STORE · {t('دخول الإدارة', 'Accès administrateur')}
          </p>
        </form>
      </div>
    </main>
  )
}

export default AdminLoginPage
