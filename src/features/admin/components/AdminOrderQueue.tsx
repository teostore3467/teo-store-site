import { AlertCircle, ChevronDown, CreditCard, PackageCheck } from 'lucide-react'

export type OrderQueue = 'work' | 'review' | 'prepare' | 'disputes' | 'waiting' | 'history' | 'all'
const queues:OrderQueue[] = ['work','review','prepare','disputes','waiting','history','all']
export const orderStatuses = ['payment_review','payment_partial','payment_confirmed','processing','fulfillment_sent','disputed','completed','cancelled','refunded'] as const
export function matchesOrderQueue(queue:OrderQueue,status:string) {
  switch(queue) {
    case 'review': return status==='payment_review'
    case 'prepare': return status==='payment_confirmed'||status==='processing'
    case 'disputes': return status==='disputed'
    case 'waiting': return status==='payment_partial'||status==='fulfillment_sent'
    case 'history': return ['completed','cancelled','refunded'].includes(status)
    case 'work': return ['payment_review','payment_confirmed','processing','disputed'].includes(status)
    case 'all': return true
  }
}
export function countOrderQueues<T>(orders:T[],statusOf:(order:T)=>string):Record<OrderQueue,number> {
  const result:Record<OrderQueue,number> = {work:0,review:0,prepare:0,disputes:0,waiting:0,history:0,all:0}
  for(const order of orders) for(const queue of queues) if(matchesOrderQueue(queue,statusOf(order))) result[queue]++
  return result
}
export function sortOrderQueue<T extends {created_at:string;order_number:string}>(orders:T[],queue:OrderQueue):T[] {
  const newest=queue==='history'||queue==='all'
  return [...orders].sort((a,b)=>{
    const x=Date.parse(a.created_at),y=Date.parse(b.created_at)
    if(Number.isFinite(x)!==Number.isFinite(y)) return Number.isFinite(x)?-1:1
    return (Number.isFinite(x)&&Number.isFinite(y)?(newest?y-x:x-y):0)||a.order_number.localeCompare(b.order_number)
  })
}
export function AdminOrderQueueTabs({counts,queue,ar,onChange}:{counts:Record<OrderQueue,number>;queue:OrderQueue;ar:boolean;onChange:(queue:OrderQueue)=>void}) {
  const t=(a:string,f:string)=>ar?a:f
  const priorities = [
    {key:'review' as const,label:t('التحقق من الدفع','À vérifier'),icon:CreditCard},
    {key:'prepare' as const,label:t('التجهيز والتسليم','À traiter'),icon:PackageCheck},
    {key:'disputes' as const,label:t('النزاعات','Litiges'),icon:AlertCircle},
  ]
  const tabs = [
    {key:'work' as const,label:t('مهامي','À faire')},
    {key:'waiting' as const,label:t('الانتظار','En attente')},
    {key:'history' as const,label:t('السجل','Historique')},
    {key:'all' as const,label:t('الكل','Tout')},
  ]
  return <>
    <div className="teo-admin-priorities" aria-label={t('المهام','Priorités')}>
      {priorities.map(({key,label,icon:Icon})=><button key={key} type="button" className="teo-admin-priority" data-kind={key} aria-pressed={queue===key} onClick={()=>onChange(key)}><span className="teo-admin-priority-icon"><Icon size={19}/></span><span className="teo-admin-priority-number" dir="ltr">{counts[key]}</span><span className="teo-admin-priority-label">{label}</span></button>)}
    </div>
    <div role="group" aria-label={t('قوائم الطلبات','Listes de commandes')} className="teo-admin-queue-tabs">
      {tabs.map(({key,label})=><button type="button" key={key} aria-pressed={queue===key} onClick={()=>onChange(key)}>{label}<span>{counts[key]}</span></button>)}
    </div>
  </>
}

export function AdminOrderRowHeader({orderNumber,serviceName,plan,customerName,amount,date,status,statusLabel,statusClasses,ar,open,onToggle,detailsId,grouped,quantity}:{orderNumber:string;serviceName:string;plan:string;customerName:string;amount:string;date:string;status:string;statusLabel:string;statusClasses:string;ar:boolean;open:boolean;onToggle:()=>void;detailsId:string;grouped:boolean;quantity:number}) {
  const t=(a:string,f:string)=>ar?a:f
  const action = status==='payment_review'?t('التحقق','Vérifier'):status==='payment_confirmed'?t('التجهيز','Préparer'):status==='processing'?t('التسليم','Livrer'):status==='disputed'?t('معالجة','Résoudre'):status==='payment_partial'?t('المتابعة','Suivre'):t('التفاصيل','Voir')
  return <button type="button" className="teo-admin-order-row" aria-expanded={open} aria-controls={open?detailsId:undefined} onClick={onToggle}>
    <span className="teo-admin-order-identity"><span className="teo-admin-order-number" dir="ltr">{orderNumber}</span><span className="teo-admin-order-date" dir="ltr">{date}</span></span>
    <span className="teo-admin-order-product"><strong>{serviceName}</strong><span>{plan}{quantity>1?' × '+quantity:''}</span></span>
    <span className="teo-admin-order-customer">{customerName||'—'}</span>
    <span className="teo-admin-order-state"><strong dir="ltr">{amount}</strong><span className={'teo-admin-order-status '+statusClasses} data-status={status}>{statusLabel}</span>{grouped&&<span className="teo-admin-order-grouped">{t('دفعة جماعية','Paiement groupé')}</span>}</span>
    <span className="teo-admin-order-action" data-action={['payment_review','payment_confirmed','processing','disputed'].includes(status)?'todo':'secondary'}>{open?t('إغلاق','Fermer'):action}<ChevronDown size={17} aria-hidden="true"/></span>
  </button>
}
