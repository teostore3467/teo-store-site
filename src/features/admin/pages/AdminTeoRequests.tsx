import { useEffect, useRef, useState } from 'react'
import { useLanguage } from '../../../i18n/LanguageContext'
import { supabase } from '../../../lib/supabase'

type Demand={request_key:string;service_name:string;pending_count:number;notified_count:number;latest:string}
type Service={id:string;name:string;name_ar:string|null;name_fr:string|null;active:boolean;availability:string}
type Payload={requests:Demand[];services:Service[]}
type Filter='all'|'pending'|'notified'
const PAGE_SIZE=20
export default function AdminTeoRequests(){
 const {language}=useLanguage();const ar=language==='ar';const t=(a:string,f:string)=>ar?a:f
 const [data,setData]=useState<Payload>({requests:[],services:[]})
 const [loading,setLoading]=useState(true);const [busy,setBusy]=useState<string|null>(null)
 const [error,setError]=useState(false);const [stale,setStale]=useState(true);const [sent,setSent]=useState<number|null>(null)
 const [selected,setSelected]=useState<Record<string,string>>({});const [query,setQuery]=useState('')
 const [filter,setFilter]=useState<Filter>('all');const [limit,setLimit]=useState(PAGE_SIZE)
 const version=useRef(0);const lock=useRef(false)
 async function load(){
  const current=++version.current;setLoading(true);setError(false)
  try{
   const {data,error}=await supabase.rpc('teo_request_admin_list_v1');if(error)throw error
   const result=data as Payload
   if(!Array.isArray(result?.requests)||!Array.isArray(result?.services))throw new Error('Invalid request list')
   if(current!==version.current)return
   setData(result);setStale(false)
  }catch{if(current===version.current){setError(true);setStale(true)}}
  finally{if(current===version.current)setLoading(false)}
 }
 useEffect(()=>{void load();return()=>{++version.current}},[])
 useEffect(()=>{setLimit(PAGE_SIZE)},[query,filter])
 async function link(r:Demand){
  const id=selected[r.request_key];const service=data.services.find(s=>s.id===id)
  if(!service||lock.current||loading||stale||r.pending_count<=0)return
  const name=(ar?service.name_ar:service.name_fr)||service.name
  if(!window.confirm(t(`ربط طلب «${r.service_name}» بخدمة «${name}»؟ قد يرسل النظام إشعارات للعملاء عند التوفر.`,`Associer « ${r.service_name} » à « ${name} » ? Des notifications peuvent être envoyées aux clients si disponible.`)))return
  lock.current=true;setBusy(r.request_key);setError(false);setSent(null)
  try{
   const {data,error}=await supabase.rpc('teo_request_admin_link_v1',{p_key:r.request_key,p_service:id});if(error)throw error
   setSent(Number(data)||0);setSelected(prev=>{const next={...prev};delete next[r.request_key];return next});await load()
  }catch{setError(true);setStale(true)}finally{lock.current=false;setBusy(null)}
 }
 const pending=data.requests.reduce((n,r)=>n+Number(r.pending_count),0)
 const notified=data.requests.reduce((n,r)=>n+Number(r.notified_count),0)
 const rows=data.requests.filter(r=>(filter==='all'||(filter==='pending'?r.pending_count>0:r.notified_count>0))&&`${r.service_name} ${r.request_key}`.toLowerCase().includes(query.trim().toLowerCase())).sort((a,b)=>Number(b.pending_count)-Number(a.pending_count)||String(b.latest).localeCompare(String(a.latest)))
 return <section dir={ar?'rtl':'ltr'} className="mx-auto max-w-5xl space-y-4 p-2 sm:p-4">
  <div className="flex flex-wrap items-center justify-between gap-2"><div><p className="text-xs font-bold text-blue-400">TEO REQUEST</p><h1 className="text-xl font-black">{t('طلبات توفير الخدمات','Demandes de services')}</h1></div><button disabled={loading||!!busy} onClick={()=>void load()} className="rounded-lg border px-3 py-2 text-sm font-bold disabled:opacity-50">{t('تحديث','Actualiser')}</button></div>
  <div className="grid grid-cols-2 gap-2">{([{key:'pending',count:pending,label:t('قيد الانتظار','En attente')},{key:'notified',count:notified,label:t('تم إشعارها','Notifiées')}] as const).map(k=><button key={k.key} type="button" aria-pressed={filter===k.key} onClick={()=>setFilter(k.key)} className={`rounded-xl border p-3 text-start ${filter===k.key?'border-blue-500 bg-blue-950':'border-slate-700'}`}><p className="text-xs text-slate-400">{k.label}</p><p className="text-2xl font-black">{k.count}</p></button>)}</div>
  <p className="text-xs text-slate-400">{t('الأعداد تخص البيانات المحملة. يربط النظام الأسماء المتطابقة تلقائيًا. عند اختلاف الاسم اختر الخدمة المناسبة؛ لن يرسل الإشعار إلا عند نشر خدمة وباقة متاحة.','Totaux des données chargées. Les noms identiques sont rapprochés automatiquement. Sinon, choisissez le service ; la notification nécessite un service et une offre disponibles et publiés.')}</p>
  <div className="grid gap-2 sm:grid-cols-[1fr_auto]"><input aria-label={t('بحث','Rechercher')} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('البحث عن خدمة مطلوبة…','Rechercher un service demandé…')} className="w-full min-w-0 rounded-xl border border-slate-700 bg-transparent px-3 py-2 text-sm"/><select aria-label={t('الحالة','Statut')} value={filter} onChange={e=>setFilter(e.target.value as Filter)} className="rounded-xl border border-slate-700 bg-slate-900 p-2 text-sm text-slate-100"><option value="all">{t('الكل','Toutes')}</option><option value="pending">{t('قيد الانتظار','En attente')}</option><option value="notified">{t('تم إشعارها','Notifiées')}</option></select></div>
  {error&&<p role="alert" className="rounded-lg border border-red-800 p-3 text-sm text-red-300">{t('تعذر تأكيد العملية أو تحديث البيانات. اضغط تحديث قبل إعادة المحاولة.','Opération ou actualisation non confirmée. Actualisez avant de réessayer.')}</p>}
  {sent!==null&&<p role="status" className="text-sm text-emerald-400">{sent>0?t('تم إرسال إشعارات: ','Notifications envoyées : ')+sent:t('تم الربط. لم يتم إرسال إشعار الآن؛ تحقق من توفر الخدمة والباقة.','Association enregistrée. Aucun envoi pour le moment ; vérifiez la disponibilité du service et de l’offre.')}</p>}
  {loading?<p>{t('جارٍ التحميل…','Chargement…')}</p>:<><p className="text-xs text-slate-400">{Math.min(rows.length,limit)} / {rows.length}</p>{rows.length===0?<p className="text-sm text-slate-400">{t('لا توجد نتائج مطابقة.','Aucun résultat correspondant.')}</p>:<div className="space-y-2">{rows.slice(0,limit).map(r=><article key={r.request_key} className="rounded-xl border border-slate-700 p-3"><div className="flex flex-wrap items-center justify-between gap-2"><h2 className="min-w-0 break-words font-bold">{r.service_name}</h2><div className="flex flex-wrap gap-2 text-xs"><span>{t('انتظار','Attente')}: {r.pending_count}</span><span className="text-emerald-400">{t('إشعار','Notifié')}: {r.notified_count}</span></div></div>{r.pending_count>0&&<div className="mt-3 grid gap-2 sm:grid-cols-[minmax(0,1fr)_auto]"><select disabled={!!busy||stale} aria-label={t('ربط الخدمة','Associer le service')} className="min-w-0 w-full rounded-lg border border-slate-700 bg-slate-900 p-2 text-sm text-slate-100" value={selected[r.request_key]??''} onChange={e=>setSelected(prev=>({...prev,[r.request_key]:e.target.value}))}><option value="">{t('اختر الخدمة','Choisir le service')}</option>{data.services.map(s=><option key={s.id} value={s.id}>{(ar?s.name_ar:s.name_fr)||s.name}{!s.active||s.availability!=='available'?t(' (غير متاحة)',' (indisponible)'):''}</option>)}</select><button disabled={!!busy||stale||!data.services.some(s=>s.id===selected[r.request_key])} onClick={()=>void link(r)} className="rounded-lg bg-blue-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50">{busy===r.request_key?t('جارٍ الربط…','Association…'):t('ربط وإشعار عند التوفر','Associer et notifier')}</button></div>}</article>)}</div>}{rows.length>limit&&<button onClick={()=>setLimit(n=>n+PAGE_SIZE)} className="w-full rounded-lg border border-slate-700 p-3 text-sm font-bold">{t('عرض المزيد','Afficher plus')}</button>}</>}
 </section>
}
