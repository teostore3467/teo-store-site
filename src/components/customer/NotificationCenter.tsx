import { useMemo, useState } from 'react'
import { Bell, CheckCheck, CheckCircle2, Clock3, PackageCheck, AlertCircle, RotateCcw, Star, XCircle, ChevronRight, ChevronLeft } from 'lucide-react'
import './notificationCenter.css'

type Notice = { id:string; type:string; is_read:boolean; created_at:string; order_number:string|null }
type Props<T extends Notice> = {
  arabic:boolean; notices:T[]; title:(notice:T)=>string; message:(notice:T)=>string; date:(value:string)=>string
  onSelect:(notice:T)=>unknown; onReadAll:()=>unknown; onViewAll?:()=>void
  loading?:boolean; error?:boolean; onRetry?:()=>unknown; compact?:boolean
}
function meta(type:string){
  switch(type){
    case 'payment_confirmed':return {Icon:CheckCircle2,tone:'green'}
    case 'fulfillment_sent':case 'completed':return {Icon:PackageCheck,tone:'green'}
    case 'processing':return {Icon:Clock3,tone:'blue'}
    case 'payment_partial':case 'dispute_open':return {Icon:AlertCircle,tone:'amber'}
    case 'cancelled':return {Icon:XCircle,tone:'red'}
    case 'refunded':return {Icon:RotateCcw,tone:'blue'}
    case 'review_request':return {Icon:Star,tone:'amber'}
    default:return {Icon:Bell,tone:'blue'}
  }
}
const dayKey=(date:Date)=>Number.isFinite(date.getTime())?date.toLocaleDateString('en-CA'):'unknown'
export default function NotificationCenter<T extends Notice>({arabic,notices,title,message,date,onSelect,onReadAll,onViewAll,loading,error,onRetry,compact}:Props<T>){
 const t=(a:string,f:string)=>arabic?a:f
 const [filter,setFilter]=useState<'all'|'unread'>('all')
 const [limit,setLimit]=useState(compact?8:15)
 const [busy,setBusy]=useState(false)
 const [failed,setFailed]=useState(false)
 const unread=notices.filter(n=>!n.is_read).length
 const filtered=useMemo(()=>notices.filter(n=>filter==='all'||!n.is_read).sort((a,b)=>new Date(b.created_at).getTime()-new Date(a.created_at).getTime()),[notices,filter])
 const groups=new Map<string,T[]>()
 for(const n of filtered.slice(0,limit)){const key=dayKey(new Date(n.created_at));const group=groups.get(key)||[];group.push(n);groups.set(key,group)}
 const now=new Date(), yesterday=new Date(now);yesterday.setDate(now.getDate()-1)
 const groupTitle=(key:string,list:T[])=>key===dayKey(now)?t('اليوم','Aujourd’hui'):key===dayKey(yesterday)?t('أمس','Hier'):key==='unknown'?t('إشعارات سابقة','Notifications précédentes'):new Intl.DateTimeFormat(arabic?'ar-MR':'fr-FR',{day:'numeric',month:'long',year:'numeric'}).format(new Date(list[0].created_at))
 const readAll=async()=>{if(busy)return;setBusy(true);setFailed(false);try{await onReadAll()}catch{setFailed(true)}finally{setBusy(false)}}
 const Arrow=arabic?ChevronLeft:ChevronRight
 return <section className={'teo-notice-center'+(compact?' teo-notice-compact':'')} dir={arabic?'rtl':'ltr'} aria-label={t('الإشعارات','Notifications')}>
  <div className="teo-notice-summary"><span className="teo-notice-summary-icon"><Bell size={22}/></span><div className="teo-notice-summary-text"><strong>{t('إشعاراتك','Vos notifications')}</strong><span>{unread} {t('غير مقروءة','non lues')}</span></div>{unread>0&&<button type="button" disabled={busy} onClick={()=>void readAll()} className="teo-notice-read-all"><CheckCheck size={17}/><span>{t('قراءة الكل','Tout lire')}</span></button>}</div>
  <div className="teo-notice-filters" role="group" aria-label={t('فلترة الإشعارات','Filtrer les notifications')}>{(['all','unread'] as const).map(f=><button type="button" key={f} aria-pressed={filter===f} onClick={()=>{setFilter(f);setLimit(compact?8:15)}}>{f==='all'?t('الكل','Toutes'):t('غير مقروءة','Non lues')}{f==='unread'&&unread>0&&<span>{unread}</span>}</button>)}</div>
  {(error||failed)&&<div className="teo-notice-error" role="alert">{t('تعذر تحديث الإشعارات.','Impossible de synchroniser les notifications.')}{onRetry&&<button type="button" onClick={()=>void onRetry()}>{t('إعادة المحاولة','Réessayer')}</button>}</div>}
  {loading&&notices.length===0?<p role="status" className="teo-notice-empty">{t('جار التحميل…','Chargement…')}</p>:filtered.length===0?<div className="teo-notice-empty"><Bell size={29}/><strong>{filter==='unread'?t('لا توجد إشعارات جديدة','Vous êtes à jour'):t('لا توجد إشعارات','Aucune notification')}</strong></div>:<div className="teo-notice-groups">{Array.from(groups).map(([key,list])=><div key={key}><h3 className="teo-notice-day">{groupTitle(key,list)}</h3><div className="teo-notice-list">{list.map(n=>{const {Icon,tone}=meta(n.type);return <button type="button" className="teo-notice-item" data-unread={!n.is_read} key={n.id} onClick={()=>void onSelect(n)}><span className="teo-notice-type" data-tone={tone}><Icon size={20}/></span><span className="teo-notice-info"><strong>{title(n)}</strong><span className="teo-notice-message" dir="auto">{message(n)}</span><span className="teo-notice-meta"><bdi>{n.order_number}</bdi><bdi>{date(n.created_at)}</bdi></span></span><span className="teo-notice-end">{!n.is_read&&<span className="teo-notice-dot" aria-label={t('غير مقروء','Non lue')}/>}<Arrow size={16}/></span></button>})}</div></div>)}</div>}
  {filtered.length>limit&&<button className="teo-notice-more" type="button" onClick={()=>setLimit(v=>v+(compact?8:15))}>{t('عرض المزيد','Afficher plus')}</button>}
  {onViewAll&&<button type="button" onClick={onViewAll} className="teo-notice-more">{t('جميع الإشعارات','Toutes les notifications')}<Arrow size={16}/></button>}
 </section>
}
