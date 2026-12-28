import { useEffect, useState } from 'react'
import { RefreshCw, Wallet } from 'lucide-react'
import { supabase } from '../../../lib/supabase'

type Period='day'|'month'|'year'
type Summary=Record<string,unknown>
export function financeBounds(period:Period,now=new Date()){
  // Mauritania uses UTC. The end is exclusive, and covers the entire selected day/month/year.
  const y=now.getUTCFullYear(),m=now.getUTCMonth(),d=now.getUTCDate()
  const start=period==='day'?Date.UTC(y,m,d):period==='month'?Date.UTC(y,m,1):Date.UTC(y,0,1)
  const end=period==='day'?Date.UTC(y,m,d+1):period==='month'?Date.UTC(y,m+1,1):Date.UTC(y+1,0,1)
  return {p_from:new Date(start).toISOString(),p_to:new Date(end).toISOString()}
}
const numeric=(v:unknown):number|null=>(typeof v==='number'||typeof v==='string'&&v.trim()!=='')&&Number.isFinite(Number(v))?Number(v):null
// Use the order's saved purchase-cost snapshot (estimated or actual), not
// today's catalog price. The RPC already subtracts the recorded cost from
// the final sale amount including discounts and only includes completed MRU orders.
export function profitMetrics(data:Summary|null){
 const completed=numeric(data?.completed_mru_orders)
 const missing=numeric(data?.missing_cost_orders)
 const covered=completed!==null&&missing!==null&&Number.isInteger(completed)&&Number.isInteger(missing)&&completed>=0&&missing>=0&&missing<=completed?completed-missing:null
 const sales=numeric(data?.sales_with_cost_mru)
 const recorded=numeric(data?.covered_gross_profit_mru)
 const profit=completed===0&&covered===0?0:covered!==null&&covered>0&&sales!==null&&sales>=0?recorded:null
 const margin=profit!==null&&sales!==null&&sales>0?profit/sales*100:null
 return {completed,missing,covered,profit,margin}
}
export default function AdminFinanceOverview({ar,refreshToken}:{ar:boolean;refreshToken?:string}){
 const t=(a:string,f:string)=>ar?a:f
 const [period,setPeriod]=useState<Period>('day')
 const [nonce,setNonce]=useState(0)
 const [report,setReport]=useState<{period:Period;data:Summary}|null>(null)
 const [busy,setBusy]=useState(true)
 const [error,setError]=useState(false)
 useEffect(()=>{
  let live=true
  setBusy(true);setError(false)
  const fetch=async()=>{
   try{
    const result=await supabase.rpc('teo_v5_admin_finance_summary',financeBounds(period))
    if(result.error||!result.data||typeof result.data!=='object'||Array.isArray(result.data))throw result.error??new Error('Invalid response')
    if(live)setReport({period,data:result.data as Summary})
   }catch{if(live){setError(true);setReport(null)}}
   finally{if(live)setBusy(false)}
  }
  void fetch()
  return()=>{live=false}
 },[period,nonce,refreshToken])
 const data=report?.period===period?report.data:null
 const fmt=new Intl.NumberFormat(ar?'ar-MR':'fr-FR',{maximumFractionDigits:2})
 const {completed,missing,covered,profit,margin}=profitMetrics(data)
 const money=(value:number|null)=>value===null?'—':fmt.format(value)+' MRU'
 const count=(value:number|null)=>value===null?'—':fmt.format(value)
 const percentage=margin===null?'—':fmt.format(margin)+' %'
 return <section className="teo-finance" aria-label={t('التقرير المالي','Rapport financier')} aria-busy={busy}>
  <header className="teo-finance-head"><h2><Wallet size={19}/>{t('أرباح المبيعات','Bénéfice commercial')}</h2><button className="teo-daily-refresh" type="button" disabled={busy} onClick={()=>setNonce(n=>n+1)} aria-label={t('تحديث التقرير','Actualiser le rapport')}><RefreshCw size={17} className={busy?'animate-spin':''}/></button></header>
  <div className="teo-finance-tabs" role="group" aria-label={t('الفترة','Période')}>{(['day','month','year'] as const).map(p=><button key={p} type="button" aria-pressed={p===period} onClick={()=>setPeriod(p)}>{p==='day'?t('اليوم','Aujourd’hui'):p==='month'?t('هذا الشهر','Ce mois'):t('هذه السنة','Cette année')}</button>)}</div>
  {error?<p role="alert" className="teo-daily-error">{t('تعذر تحميل الأرباح. أعد المحاولة.','Bénéfice indisponible. Réessayez.')}</p>:<>
   <div className="teo-finance-grid" style={{gridTemplateColumns:"repeat(2,minmax(0,1fr))"}}>
    <div className="col-span-full" data-metric="gross_profit_mru"><span>{t('الربح بعد تكلفة الشراء','Bénéfice après coût d’achat')}</span><strong dir="ltr" style={{fontSize:'clamp(25px,6cqw,34px)',color:profit===null?'var(--d-muted)':profit<0?'var(--d-bad)':'var(--d-good)'}}>{money(profit)}</strong></div>
    <div><span>{t('هامش الربح','Marge sur les ventes')}</span><strong dir="ltr">{percentage}</strong></div>
    <div><span>{t('الطلبات المكتملة','Commandes terminées')}</span><strong dir="ltr">{count(completed)}</strong></div>
   </div>
   {missing!==null&&missing>0&&<p role="status" className="teo-finance-note" style={{color:'var(--d-warn)'}}>{covered===0?t('لا توجد تكلفة شراء محفوظة لهذه الطلبات.','Aucun coût d’achat enregistré pour ces commandes.'):t('الربح المعروض جزئي.','Bénéfice partiel.')} {' '}{t('طلبات دون تكلفة محفوظة:','Commandes sans coût enregistré :')} <bdi>{count(missing)}</bdi>.</p>}
   <p className="teo-finance-note">{t('الربح حسب تكلفة الباقة المحفوظة في الطلب، قبل المصاريف والعمولات والاستردادات. الفترة حسب تاريخ إنشاء الطلب.','Bénéfice selon le coût mémorisé à la commande, avant charges, commissions et remboursements. Période selon la date de commande.')}</p>
  </>}
 </section>
}
