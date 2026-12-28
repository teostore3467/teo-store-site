import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AlertCircle, ArrowLeft, ArrowRight, CalendarDays, CheckCircle2, Clock, CreditCard, Headphones, PackageCheck, RefreshCw } from 'lucide-react'
import { useLanguage } from '../../../i18n/LanguageContext'
import { supabase } from '../../../lib/supabase'
import './AdminDailyDashboard.css'
import AdminFinanceOverview from './AdminFinanceOverview'

type RecentOrder={id:string;order_number:string;customer_name:string;service_name:string;total_amount:number;currency:string;status:string;created_at:string}
type Snapshot={today:number|null;completedToday:number|null;review:number|null;prepare:number|null;disputes:number|null;waiting:number|null;support:number|null;recent:RecentOrder[]|null;updated:string}
export function mauritaniaDayBounds(now:Date){
  const start=new Date(Date.UTC(now.getUTCFullYear(),now.getUTCMonth(),now.getUTCDate()))
  const end=new Date(start.getTime()+86400000)
  return {start:start.toISOString(),end:end.toISOString()}
}
const number=(value:number|null|undefined)=>value==null?'—':new Intl.NumberFormat('fr-FR').format(value)
const statusLabels:Record<string,[string,string]>={payment_review:['بانتظار التحقق','À vérifier'],payment_partial:['دفع جزئي','Paiement partiel'],payment_confirmed:['جاهز للتجهيز','À préparer'],processing:['قيد التجهيز','En préparation'],fulfillment_sent:['تم إرسال الخدمة','Service envoyé'],disputed:['نزاع','Litige'],completed:['مكتمل','Terminée'],cancelled:['ملغى','Annulée'],refunded:['مسترجع','Remboursée']}

async function countStatus(statuses:string[]):Promise<number|null>{
  try{
    const {count,error}=await supabase.from('digital_orders').select('id',{count:'exact',head:true}).in('status',statuses)
    return error?null:count
  }catch{return null}
}
async function countDay(start:string,end:string,completed=false):Promise<number|null>{
  try{
    let query=supabase.from('digital_orders').select('id',{count:'exact',head:true}).gte('created_at',start).lt('created_at',end)
    if(completed)query=query.eq('status','completed')
    const {count,error}=await query
    return error?null:count
  }catch{return null}
}
async function countSupport():Promise<number|null>{
  try{
    const {count,error}=await supabase.from('teo_support_conversations').select('id',{count:'exact',head:true}).in('status',['open','in_progress'])
    return error?null:count
  }catch{return null}
}
async function recentOrders():Promise<RecentOrder[]|null>{
  try{
    const {data,error}=await supabase.from('digital_orders').select('id,order_number,customer_name,service_name,total_amount,currency,status,created_at').order('created_at',{ascending:false}).order('id',{ascending:false}).limit(6)
    return error?null:(data??[]) as RecentOrder[]
  }catch{return null}
}
async function fetchSnapshot():Promise<Snapshot>{
  const {start,end}=mauritaniaDayBounds(new Date())
  const [today,completedToday,review,prepare,disputes,waiting,support,recent]=await Promise.all([
    countDay(start,end),countDay(start,end,true),countStatus(['payment_review']),countStatus(['payment_confirmed','processing']),countStatus(['disputed']),countStatus(['payment_partial','fulfillment_sent']),countSupport(),recentOrders()
  ])
  return {today,completedToday,review,prepare,disputes,waiting,support,recent,updated:new Date().toISOString()}
}
export default function AdminDailyDashboard(){
  const {language}=useLanguage();const ar=language==='ar';const t=(a:string,f:string)=>ar?a:f
  const [data,setData]=useState<Snapshot|null>(null)
  const [busy,setBusy]=useState(true)
  const refreshRef=useRef<()=>void>(()=>{})
  useEffect(()=>{
    let live=true,running=false,pending=false,timer:number|undefined
    const refresh=async()=>{
      if(!live)return
      if(running){pending=true;return}
      running=true;setBusy(true)
      try{const next=await fetchSnapshot();if(live)setData(next)}
      catch{if(live)setData(null)}
      finally{running=false;if(live){setBusy(false);if(pending){pending=false;void refresh()}}}
    }
    const schedule=()=>{window.clearTimeout(timer);timer=window.setTimeout(()=>void refresh(),550)}
    const onVisible=()=>{if(document.visibilityState==='visible')schedule()}
    refreshRef.current=()=>void refresh()
    void refresh()
    const channel=supabase.channel('teo-admin-daily-dashboard').on('postgres_changes',{event:'*',schema:'public',table:'digital_orders'},schedule).on('postgres_changes',{event:'*',schema:'public',table:'teo_support_conversations'},schedule).subscribe()
    const interval=window.setInterval(onVisible,45000)
    window.addEventListener('focus',onVisible);document.addEventListener('visibilitychange',onVisible)
    return()=>{live=false;refreshRef.current=()=>{};window.clearTimeout(timer);window.clearInterval(interval);window.removeEventListener('focus',onVisible);document.removeEventListener('visibilitychange',onVisible);void supabase.removeChannel(channel)}
  },[])
  const unavailable=data?Object.entries(data).some(([key,value])=>key!=='updated'&&value===null):!busy
  const actions=[
    {key:'review',label:t('تحقق من المدفوعات','Vérifier les paiements'),icon:CreditCard,count:data?.review,to:'/admin/orders?queue=review'},
    {key:'prepare',label:t('جهّز وسلّم الطلبات','Préparer les commandes'),icon:PackageCheck,count:data?.prepare,to:'/admin/orders?queue=prepare'},
    {key:'disputes',label:t('عالج النزاعات','Traiter les litiges'),icon:AlertCircle,count:data?.disputes,to:'/admin/orders?queue=disputes'},
    {key:'support',label:t('أجب على الزبائن','Répondre aux clients'),icon:Headphones,count:data?.support,to:'/admin/support'},
    {key:'waiting',label:t('تابع الطلبات المعلقة','Suivre les commandes en attente'),icon:Clock,count:data?.waiting,to:'/admin/orders?queue=waiting'},
  ]
  const priority=actions.filter(a=>a.key!=='waiting')
  const follow=actions.find(a=>a.key==='waiting')!
  const allKnown=priority.every(a=>typeof a.count==='number')
  const workCount=allKnown?priority.reduce((sum,a)=>sum+(a.count??0),0):null
  const Arrow=ar?ArrowLeft:ArrowRight
  const taskRow=({key,label,icon:Icon,count,to}:typeof actions[number])=><Link key={key} to={to} data-kind={key} data-empty={count===0?'true':undefined} className="teo-daily-task">
    <span className="teo-daily-task-icon"><Icon size={20}/></span>
    <span className="teo-daily-task-label">{label}</span>
    <strong className="teo-daily-task-count" dir="ltr">{number(count)}</strong>
    <Arrow className="teo-daily-arrow" size={17}/>
  </Link>
  const date=new Intl.DateTimeFormat(ar?'ar-MR':'fr-FR',{dateStyle:'full',timeZone:'Africa/Nouakchott'}).format(new Date(data?.updated||Date.now()))
    return <section className="teo-daily" dir={ar?'rtl':'ltr'}>
    <header className="teo-daily-heading">
      <div><h2>{t('اليوم','Aujourd’hui')}</h2><p>{date}</p></div>
      <button className="teo-daily-refresh" type="button" onClick={()=>refreshRef.current()} disabled={busy} aria-label={t('تحديث','Actualiser')} title={t('تحديث','Actualiser')}><RefreshCw size={18} className={busy?'animate-spin':''}/></button>
    </header>
    {unavailable&&<p className="teo-daily-error" role="alert"><AlertCircle size={17}/>{t('بعض البيانات غير متاحة. حدّث الصفحة للمحاولة مجددًا.','Certaines données sont indisponibles. Actualisez pour réessayer.')}</p>}
    <div className="teo-daily-work">
      <div className="teo-daily-work-head">
        <div><h2>{t('ما عليك فعله الآن','À faire maintenant')}</h2>
          <span>{workCount===null?busy?t('جاري التحقق من المهام','Vérification des tâches'):t('بعض الأعداد غير متاحة','Certains compteurs sont indisponibles'):workCount===0?t('لا توجد مهام عاجلة','Aucune tâche urgente'):t('مهام تحتاج إلى متابعتك','Actions à traiter')}</span>
        </div>
        {workCount!==null&&<strong dir="ltr">{number(workCount)}</strong>}
      </div>
      <div className="teo-daily-task-list">{priority.map(taskRow)}</div>
      <div className="teo-daily-follow">{taskRow(follow)}</div>
    </div>
    <AdminFinanceOverview ar={ar} refreshToken={data?.updated}/>
    <div className="teo-daily-today" aria-label={t('طلبات اليوم','Commandes du jour')}>
      <div><span className="teo-daily-today-icon"><CalendarDays size={20}/></span><div><span>{t('طلبات اليوم','Commandes du jour')}</span><strong dir="ltr">{number(data?.today)}</strong></div></div>
      <div><span className="teo-daily-today-icon good"><CheckCircle2 size={20}/></span><div><span>{t('المكتملة من طلبات اليوم','Terminées du jour')}</span><strong dir="ltr">{number(data?.completedToday)}</strong></div></div>
    </div>
    <div className="teo-daily-lower">
      <section className="teo-daily-recent">
        <div className="teo-daily-section-heading"><h2>{t('آخر الطلبات','Dernières commandes')}</h2><Link to="/admin/orders?queue=all">{t('عرض الكل','Voir tout')} <Arrow size={14}/></Link></div>
        {data?.recent===null?<p className="teo-daily-empty">{t('تعذر تحميل آخر الطلبات.','Impossible de charger les dernières commandes.')}</p>:!data?<p className="teo-daily-empty">{busy?t('جار التحميل…','Chargement…'):t('البيانات غير متاحة','Données indisponibles')}</p>:data.recent?.length===0?<p className="teo-daily-empty">{t('لا توجد طلبات بعد','Aucune commande pour le moment')}</p>:data.recent?.map(row=><Link className="teo-daily-order" key={row.id} to={'/admin/orders?order='+encodeURIComponent(row.order_number)}>
          <div className="teo-daily-order-info"><strong dir="auto">{row.service_name||row.order_number}</strong><span dir="auto">{row.customer_name||'—'} · <bdi>{row.order_number}</bdi></span></div>
          <div className="teo-daily-order-total"><strong dir="ltr">{row.total_amount!=null&&Number.isFinite(Number(row.total_amount))?new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(Number(row.total_amount))+' '+row.currency:'—'}</strong><span data-status={row.status}>{statusLabels[row.status]?.[ar?0:1]||t('حالة غير معروفة','Statut inconnu')}</span></div>
          <Arrow className="teo-daily-arrow" size={16}/>
        </Link>)}
      </section>
    </div>
  </section>
}
