import { useEffect, useRef, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { useLanguage } from '../../i18n/LanguageContext'
import { supabase } from '../../lib/supabase'

const CHOICE = 'teo_analytics_choice_v1'
const VISIT = 'teo_analytics_session_v1'
type Choice = 'yes' | 'no' | null
function initialChoice(): Choice {
  try { const value = sessionStorage.getItem(CHOICE); return value === 'yes' || value === 'no' ? value : null } catch { return null }
}
function page(path: string) {
  if (['/', '/connexion', '/inscription', '/assistance'].includes(path)) return path
  const match = /^\/(services-numeriques|esim)(?:\/([a-zA-Z0-9_-]{1,80}))?(?:\/|$)/.exec(path)
  return match ? '/' + match[1] + (match[2] ? '/' + match[2] : '') : '/other'
}
export default function VisitorConsent() {
  const {language} = useLanguage()
  const ar = language === 'ar'
  const {pathname} = useLocation()
  const [choice, setChoice] = useState<Choice>(initialChoice)
  const [open, setOpen] = useState(false)
  const last = useRef({path:'', at:0})
  const visit = useRef('')
  const consent = useRef(choice)
  consent.current = choice
  const choose = (next: Choice) => {
    consent.current = next
    setChoice(next); setOpen(false)
    try { if(next) sessionStorage.setItem(CHOICE,next); else sessionStorage.removeItem(CHOICE)
      if(next !== 'yes') sessionStorage.removeItem(VISIT)
    } catch { /* browser storage unavailable */ }
    if(next !== 'yes') {visit.current='';last.current={path:'',at:0}}
  }
  useEffect(() => {
    if(choice !== 'yes' || !window.isSecureContext || location.origin !== 'https://teostore.com') return
    let closed=false; let running=false
    const abort = new AbortController()
    if(!visit.current){
      try{visit.current=sessionStorage.getItem(VISIT)||''}catch{/* unavailable */}
      if(!/^[0-9a-f-]{36}$/i.test(visit.current))visit.current=crypto.randomUUID()
      try{sessionStorage.setItem(VISIT,visit.current)}catch{/* unavailable */}
    }
    const id=visit.current
    const safe=page(pathname)
    const send=async()=>{
      if(closed||running||consent.current!=='yes'||document.visibilityState!=='visible')return
      const changed=last.current.path!==safe
      if(Date.now()-last.current.at < (changed?5000:120000))return
      running=true
      try{
        const {data}=await supabase.auth.getSession()
        if(closed||consent.current!=='yes')return
        const headers:Record<string,string>={'Content-Type':'application/json'}
        if(data.session?.access_token)headers['x-teo-user-token']=data.session.access_token
        const result=await fetch('/api/teo-visitor',{method:'POST',headers,body:JSON.stringify({action:'record',consent:true,visit_id:id,last_page:safe,page_view:changed}),signal:abort.signal,credentials:'same-origin',redirect:'error',cache:'no-store'})
        if(result.ok&&!closed)last.current={path:safe,at:Date.now()}
      }catch{/* analytics must never interrupt checkout */}finally{running=false}
    }
    const timer=window.setInterval(()=>void send(),15000)
    const start=window.setTimeout(()=>void send(),1000)
    const visibility=()=>void send()
    document.addEventListener('visibilitychange',visibility)
    return()=>{closed=true;abort.abort();window.clearInterval(timer);window.clearTimeout(start);document.removeEventListener('visibilitychange',visibility)}
  },[choice,pathname])
  return <div dir={ar ? 'rtl' : 'ltr'}>
    {(choice === null || open) && (
      <section
        aria-label={ar ? 'خصوصية التصفح' : 'Confidentialité'}
        className="fixed left-3 right-3 z-40 max-w-sm rounded-xl border border-slate-600/60 p-3 shadow-xl sm:right-auto sm:w-96"
        style={{
          bottom: 'calc(5rem + env(safe-area-inset-bottom, 0px))',
          backgroundColor: '#111827',
          color: '#f8fafc',
          maxHeight: '45vh',
          overflowY: 'auto'
        }}
      >
        <p className="text-xs font-bold">
          {ar ? 'خصوصية التصفح' : 'Confidentialité'}
        </p>

        <p className="mt-1 text-xs leading-relaxed text-slate-300">
          {ar
            ? 'إحصائيات التصفح اختيارية ولا تؤثر على مشترياتك.'
            : 'Les statistiques de navigation sont facultatives et sans effet sur vos achats.'}
        </p>

        <details className="mt-1 text-xs text-slate-300">
          <summary className="cursor-pointer underline underline-offset-2">
            {ar ? 'معرفة المزيد' : 'En savoir plus'}
          </summary>

          <p className="mt-2 leading-relaxed">
            {ar
              ? 'بموافقتك نسجل معرف جلسة عشوائيًا ونوع الجهاز والمتصفح والمنطقة التقريبية والقسم الذي تزوره وحالة تسجيل الدخول. لا نحتفظ باسمك أو عنوان IP الخام في سجل الزيارات. تحذف البيانات بعد 30 يومًا من آخر نشاط. يمكنك رفض الموافقة أو سحبها في أي وقت دون التأثير على مشترياتك.'
              : 'Avec votre accord, nous enregistrons un identifiant aléatoire de session, le type d’appareil, le navigateur, la région approximative, la rubrique visitée et le statut de connexion. Le journal ne conserve ni votre nom ni votre adresse IP brute. Les données sont supprimées 30 jours après la dernière activité. Vous pouvez refuser ou retirer votre accord sans effet sur vos achats.'}
          </p>
        </details>

        <div className="mt-3 grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => choose('no')}
            className="rounded-lg border border-slate-500 px-3 py-2 text-xs font-semibold hover:bg-slate-700"
          >
            {ar ? 'رفض' : 'Refuser'}
          </button>

          <button
            type="button"
            onClick={() => choose('yes')}
            className="rounded-lg border border-slate-500 px-3 py-2 text-xs font-semibold hover:bg-slate-700"
          >
            {ar ? 'قبول' : 'Accepter'}
          </button>
        </div>
      </section>
    )}

    {choice !== null && !open && (
      <div className="mx-auto w-full max-w-6xl px-4 py-1">
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="text-xs underline underline-offset-2 opacity-70"
          style={{ color: 'var(--color-text)' }}
        >
          {ar
            ? 'إعدادات خصوصية التصفح'
            : 'Préférences de confidentialité'}
        </button>
      </div>
    )}
  </div>
}
