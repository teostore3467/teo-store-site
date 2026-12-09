import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { diagnosticSnapshot } from '../../../lib/teoDiagnostics'

type Probe = 'idle' | 'busy' | 'ok' | 'missing' | 'failed'
export default function TeoSystemHealth({ar}:{ar:boolean}) {
  const t = (a:string,f:string) => ar?a:f
  const [online,setOnline] = useState(navigator.onLine)
  const [probe,setProbe] = useState<Probe>('idle')
  const [checked,setChecked] = useState<Date|null>(null)
  const [counts,setCounts] = useState(diagnosticSnapshot)
  const active = useRef<AbortController|null>(null)
  useEffect(()=>{
    const update=()=>setOnline(navigator.onLine)
    window.addEventListener('online',update)
    window.addEventListener('offline',update)
    const timer=window.setInterval(()=>setCounts(diagnosticSnapshot()),3000)
    return ()=>{window.removeEventListener('online',update);window.removeEventListener('offline',update);window.clearInterval(timer);active.current?.abort();active.current=null}
  },[])
  async function check(){
    if(active.current)return
    const controller=new AbortController()
    active.current=controller;setProbe('busy')
    const timer=window.setTimeout(()=>controller.abort(),10000)
    try{
      const {data,error}=await supabase.from('app_settings').select('setting_key').eq('setting_key','store').limit(1).abortSignal(controller.signal)
      if(active.current!==controller)return
      setProbe(error?'failed':data?.length?'ok':'missing')
    }catch{if(active.current===controller)setProbe('failed')}
    finally{window.clearTimeout(timer);if(active.current===controller){active.current=null;setChecked(new Date())}}
  }
  const status={idle:t('لم يُفحص','Non vérifié'),busy:t('جارٍ الفحص','Vérification…'),ok:t('نجحت قراءة إعداد المتجر','Lecture du paramètre réussie'),missing:t('لم يظهر إعداد المتجر','Paramètre absent ou non visible'),failed:t('تعذرت القراءة','Lecture impossible')}
  return <section className="rounded-2xl border p-4 sm:p-6 space-y-4" style={{background:'var(--color-surface)',color:'var(--color-text)',borderColor:'var(--color-border)'}}>
    <div className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-bold">{t('حالة النظام TEO','État du système TEO')}</h2><p className="text-xs opacity-75">{t('تشخيص محلي وفحص قراءة فقط','Diagnostic local et contrôle en lecture seule')}</p></div><button type="button" disabled={probe==='busy'||!online} onClick={()=>void check()} className="rounded-lg border px-3 py-2 text-sm disabled:opacity-50">{t('فحص الاتصال','Tester la connexion')}</button></div>
    <div className="grid gap-2 sm:grid-cols-2"><div className="rounded-xl border p-3"><p className="text-xs opacity-75">{t('حالة اتصال المتصفح','Connexion du navigateur')}</p><strong>{online?t('متصل بحسب المتصفح','En ligne selon le navigateur'):t('غير متصل','Hors ligne')}</strong></div><div className="rounded-xl border p-3"><p className="text-xs opacity-75">Supabase — app_settings</p><strong role="status">{status[probe]}</strong>{checked&&<p className="text-xs opacity-75" dir="ltr">{checked.toISOString()}</p>}</div></div>
    <p className="text-sm font-semibold">{t('عدادات هذه الصفحة منذ تحميل التطبيق','Compteurs de cet onglet depuis le chargement')}</p>
    <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">{[[t('عرض الصفحات','Affichage'),counts.route],[t('أخطاء التشغيل','Erreurs runtime'),counts.runtime],[t('وعود غير معالجة','Promesses rejetées'),counts.rejection],[t('أخطاء الإشعارات','Notifications'),counts.notifications]].map(([label,value])=><div key={label} className="rounded-xl border p-3"><p className="text-xs opacity-75">{label}</p><strong className="text-xl" dir="ltr">{value}</strong></div>)}</div>
    <p className="text-xs opacity-75">{t('العدادات لا تُرسل إلى الخادم وتُصفّر عند إعادة تحميل التطبيق. قد تتداخل بعض الفئات. نجاح القراءة لا يثبت سلامة الدفع أو بقية الخدمات.','Compteurs non transmis, remis à zéro au rechargement. Certaines catégories peuvent se recouper. Une lecture réussie ne valide ni les paiements ni les autres services.')}</p>
  </section>
}
