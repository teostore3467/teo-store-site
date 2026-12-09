import { Component, Suspense, type ReactNode } from 'react'
import { useLocation, Link } from 'react-router-dom'
import { recordDiagnostic } from '../../lib/teoDiagnostics'
import { useLanguage } from '../../i18n/LanguageContext'

type Props = { children: ReactNode; ar: boolean; path: string }
class RouteErrorBoundary extends Component<Props, { failed: boolean }> {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch() { recordDiagnostic('route') }
  componentDidUpdate(previous: Props) {
    if (this.state.failed && previous.path !== this.props.path) this.setState({ failed: false })
  }
  render() {
    if (!this.state.failed) return this.props.children
    const { ar } = this.props
    return <section dir={ar ? 'rtl' : 'ltr'} className="mx-auto my-10 max-w-lg rounded-2xl border border-slate-700 bg-slate-900 p-5 text-slate-100 sm:p-8" role="alert">
      <h1 className="text-xl font-bold">{ar ? 'تعذر عرض الصفحة' : 'Impossible d’afficher la page'}</h1>
      <p className="mt-3 text-sm leading-relaxed text-slate-300">{ar ? 'قد يكون السبب انقطاع الاتصال أو تحديث الموقع. أعد تحميل الصفحة، أو ارجع إلى المتجر. إذا كنت قد بدأت عملية دفع، تحقق من طلباتك قبل المحاولة مجددًا.' : 'La connexion ou une mise à jour peut être en cause. Rechargez la page ou revenez à la boutique. Si vous avez commencé un paiement, vérifiez vos commandes avant de réessayer.'}</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" className="rounded-xl bg-blue-600 px-4 py-3 font-semibold text-white" onClick={() => window.location.reload()}>{ar ? 'إعادة تحميل الصفحة' : 'Recharger'}</button>
        <Link className="rounded-xl border border-slate-600 px-4 py-3 font-semibold" to="/">{ar ? 'الصفحة الرئيسية' : 'Accueil'}</Link>
      </div>
    </section>
  }
}
export default function PageLoadBoundary({ children }: { children: ReactNode }) {
  const { language } = useLanguage()
  const { pathname } = useLocation()
  const ar = language === 'ar'
  return <RouteErrorBoundary ar={ar} path={pathname}>
    <Suspense fallback={<div role="status" aria-live="polite" className="flex min-h-[45vh] items-center justify-center gap-3 text-slate-300"><span aria-hidden="true" className="h-6 w-6 animate-spin rounded-full border-2 border-slate-600 border-t-blue-400" />{ar ? 'جارٍ تحميل الصفحة…' : 'Chargement de la page…'}</div>}>
      {children}
    </Suspense>
  </RouteErrorBoundary>
}
