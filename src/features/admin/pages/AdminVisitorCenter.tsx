import {useCallback,useEffect,useState} from 'react'
import {supabase} from '../../../lib/supabase'
import {useLanguage} from '../../../i18n/LanguageContext'

type Visit = {visit_id:string;started_at:string;last_seen_at:string;device_type:string;operating_system:string;browser:string;country:string|null;region:string|null;city:string|null;is_registered:boolean;last_page:string;page_views:number}
const TABLE='teo_visitor_sessions_v1'
const FIELDS='visit_id,started_at,last_seen_at,device_type,operating_system,browser,country,region,city,is_registered,last_page,page_views'
export default function AdminVisitorCenter(){
  const {language}=useLanguage();const ar=language==='ar';const t=(a:string,f:string)=>ar?a:f
  const [rows,setRows]=useState<Visit[]>([]);const [counts,setCounts]=useState({today:0,active:0,registered:0,guests:0});const [busy,setBusy]=useState(true);const [error,setError]=useState(false)
  const load=useCallback(async()=>{
    setBusy(true);setError(false)
    try{
      const today=new Date().toISOString().slice(0,10)+'T00:00:00Z';const active=new Date(Date.now()-5*60000).toISOString()
      const base=()=>supabase.from(TABLE).select('visit_id',{count:'exact',head:true})
      const results=await Promise.all([base().gte('started_at',today),base().gte('last_seen_at',active),base().gte('started_at',today).eq('is_registered',true),base().gte('started_at',today).eq('is_registered',false),supabase.from(TABLE).select(FIELDS).order('last_seen_at',{ascending:false}).limit(200)])
      const [a,b,c,d,e]=results
      if(results.some(r=>r.error))throw Error('read')
      setCounts({today:a.count??0,active:b.count??0,registered:c.count??0,guests:d.count??0});setRows((e.data??[]) as Visit[])
    }catch{setError(true);setRows([]);setCounts({today:0,active:0,registered:0,guests:0})}finally{setBusy(false)}
  },[])
  useEffect(()=>{void load()},[load])
  const date=(v:string)=>new Date(v).toLocaleString(ar?'ar':'fr-FR',{timeZone:'UTC'})
  const deviceName=(v:string)=>v==='mobile'?t('هاتف','Téléphone'):v==='tablet'?t('لوحي','Tablette'):v==='desktop'?t('حاسوب','Ordinateur'):t('غير معروف','Inconnu')
  const devices=Object.entries(rows.reduce<Record<string,number>>((a,r)=>{a[r.device_type]=(a[r.device_type]??0)+1;return a},{})).sort((a,b)=>b[1]-a[1])
  const pages=Object.entries(rows.reduce<Record<string,number>>((a,r)=>{a[r.last_page]=(a[r.last_page]??0)+1;return a},{})).sort((a,b)=>b[1]-a[1]).slice(0,8)
  return <section dir={ar?'rtl':'ltr'} className="space-y-4" style={{color:'var(--color-text)'}}>
    <header className="flex flex-wrap items-center justify-between gap-3"><div><h2 className="text-xl font-black">TEO VISITOR CENTER</h2><p className="mt-1 text-sm opacity-70">{t('جلسات التصفح الاختيارية، لا تمثل أشخاصًا فريدين','Sessions consenties, pas des personnes uniques')}</p></div><button type="button" onClick={()=>void load()} disabled={busy} className="rounded-xl bg-blue-600 px-4 py-2 text-sm font-bold text-white disabled:opacity-50">{t('تحديث','Actualiser')}</button></header>
    {error?<p role="alert" className="rounded-xl border border-red-500/40 p-4 text-red-500">{t('تعذر تحميل الإحصائيات. تحقق من الصلاحيات والاتصال.','Impossible de charger les statistiques. Vérifiez les droits et la connexion.')}</p>:busy?<p role="status">{t('جارٍ التحميل…','Chargement…')}</p>:<><div className="grid grid-cols-2 gap-3 lg:grid-cols-4">{[[t('جلسات بدأت اليوم','Sessions ouvertes aujourd’hui'),counts.today],[t('نشط آخر 5 دقائق','Actives sur 5 min'),counts.active],[t('مسجلة اليوم','Connectées aujourd’hui'),counts.registered],[t('مجهولة اليوم','Anonymes aujourd’hui'),counts.guests]].map(([label,n])=><div key={label} className="rounded-xl border border-slate-500/30 p-4"><p className="text-xs opacity-70">{label}</p><p className="mt-2 text-2xl font-black">{n}</p></div>)}</div>
    <p className="text-xs opacity-70">{t('التوقيت UTC؛ حالة التسجيل حسب آخر نشاط. المنطقة تقريبية.','Heure UTC ; statut de connexion au dernier signal. Localisation approximative.')}</p>
    <div className="grid gap-3 lg:grid-cols-2"><div className="rounded-xl border border-slate-500/30 p-4"><h3 className="font-bold">{t('الأجهزة في أحدث الجلسات','Appareils des sessions récentes')}</h3>{devices.map(([k,n])=><div key={k} className="mt-2 flex justify-between text-sm"><span>{deviceName(k)}</span><strong>{n}</strong></div>)}</div><div className="rounded-xl border border-slate-500/30 p-4"><h3 className="font-bold">{t('آخر الأقسام في أحدث الجلسات','Dernières rubriques des sessions récentes')}</h3>{pages.map(([k,n])=><div key={k} className="mt-2 flex justify-between gap-2 text-sm"><span dir="ltr" className="break-all">{k}</span><strong>{n}</strong></div>)}</div></div>
    <div className="rounded-xl border border-slate-500/30 p-3"><h3 className="mb-3 font-bold">{t('أحدث 200 جلسة','200 dernières sessions')}</h3>{!rows.length?<p className="py-5 text-sm opacity-70">{t('لا توجد زيارات موافق عليها بعد.','Aucune session consentie pour le moment.')}</p>:<div className="overflow-x-auto"><table className="w-full min-w-[760px] text-start text-xs"><thead><tr className="border-b border-slate-500/30">{[t('الجلسة','Session'),t('الجهاز','Appareil'),t('المنطقة','Région'),t('آخر قسم','Dernière rubrique'),t('الصفحات','Pages'),t('آخر نشاط','Dernière activité')].map(v=><th key={v} className="p-2 text-start">{v}</th>)}</tr></thead><tbody>{rows.map(r=><tr key={r.visit_id} className="border-b border-slate-500/20"><td className="p-2"><span dir="ltr">#{r.visit_id.slice(0,8)}</span><div className="opacity-70">{r.is_registered?t('مسجل','Connecté'):t('مجهول','Anonyme')}</div></td><td className="p-2">{deviceName(r.device_type)} · {r.operating_system} · {r.browser}</td><td className="p-2">{[r.country,r.region,r.city].filter(Boolean).join(' · ')||'—'}</td><td dir="ltr" className="p-2 break-all">{r.last_page}</td><td className="p-2">{r.page_views}</td><td className="p-2">{date(r.last_seen_at)}</td></tr>)}</tbody></table></div>}</div></>}
  </section>
}
