import './CustomerLoyaltyCompact.css'
import { useEffect, useState } from 'react'
import { Star, RefreshCw } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import { useLanguage } from '../../../i18n/LanguageContext'

type Balance = {points_balance:number;purchase_mru:number;referral_mru:number;progress_mru:number;next_mru:number}
export default function CustomerPoints({userId,compact=false,onOpen}:{userId:string;compact?:boolean;onOpen?:()=>void}){
 const {language}=useLanguage(),ar=language==='ar',t=(a:string,f:string)=>ar?a:f
 const [record,setRecord]=useState<{owner:string;balance:Balance}|null>(null),[refreshing,setRefreshing]=useState(true),[error,setError]=useState(false),[revision,setRevision]=useState(0)
 const balance=record?.owner===userId?record.balance:null
 useEffect(()=>{let live=true;setRefreshing(true);setError(false);void Promise.resolve(supabase.rpc('teo_points_v1_my_balance')).then(({data,error})=>{if(!live)return;if(error||!data)setError(true);else setRecord({owner:userId,balance:data as Balance})}).catch(()=>{if(live)setError(true)}).finally(()=>{if(live)setRefreshing(false)});return()=>{live=false}},[userId,revision])
 const format=(value:number)=>Number(value).toLocaleString('en-US',{maximumFractionDigits:2})
 return <section dir={ar?'rtl':'ltr'} className="teo-loyalty-card">
  <div className="teo-points-top">
    <div className="teo-points-top-head"><h2><Star size={18} className="fill-amber-300 text-amber-300"/>{t('نقاطي','Mes points')}</h2>{compact?<button type="button" onClick={onOpen} className="teo-points-refresh">{t('التفاصيل','Détails')}</button>:<button type="button" onClick={()=>setRevision(v=>v+1)} disabled={refreshing} aria-label={t('تحديث النقاط','Actualiser les points')} className="teo-points-refresh"><RefreshCw size={16} className={refreshing?'animate-spin':''}/></button>}</div>
    {error&&<p role="alert" className="mt-2">{t('تعذر تحديث النقاط.','Actualisation impossible.')} <button type="button" className="underline" onClick={()=>setRevision(v=>v+1)}>{t('حاول مجددًا','Réessayer')}</button></p>}
    {balance?<><div className="teo-points-score"><strong dir="ltr">{format(balance.points_balance)}</strong><p>{t('باقي','Encore')} {format(balance.next_mru)} MRU {t('للنقطة التالية','pour le prochain point')}</p></div><div className="teo-points-bar" role="progressbar" aria-valuenow={Math.min(100,Math.max(0,balance.progress_mru))} aria-valuemin={0} aria-valuemax={100} aria-label={t('تقدم النقاط','Progression des points')}><div style={{width:Math.min(100,Math.max(0,balance.progress_mru))+'%'}}/></div></>:<p className="mt-2 text-sm">{error?'—':t('جاري التحميل…','Chargement…')}</p>}
  </div>
  {!compact&&<div className="teo-points-body">
   <div className="teo-points-metrics">
    {[[t('مشترياتي المؤهلة','Achats éligibles'),balance?.purchase_mru],[t('مشتريات الإحالة','Achats parrainés'),balance?.referral_mru]].map(([label,amount])=><div key={String(label)} className="teo-points-metric"><p>{label}</p><strong dir="ltr">{typeof amount==='number'?format(amount)+' MRU':'—'}</strong></div>)}
   </div>
   <p className="teo-points-rule">{t('كل 100 MRU من المشتريات المؤهلة = نقطة واحدة.','100 MRU d’achats éligibles = 1 point.')}</p>
   <p className="teo-loyalty-muted">{t('النقاط للخصومات فقط؛ الاستبدال وقيمة النقطة سيحددان لاحقًا.','Points réservés aux remises. Valeur et utilisation à venir.')}</p>
   <details className="teo-loyalty-details"><summary>{t('كيفية احتساب النقاط','Comment ça marche ?')}</summary><p className="teo-loyalty-muted">{t('كل 100 MRU من مشترياتك المدفوعة والمكتملة تمنحك نقطة، وكل 100 MRU من مشتريات العملاء عبر كود إحالتك تمنحك نقطة إضافية. يُحتفظ بالمبلغ المتبقي للنقطة التالية. تُستبعد الطلبات الملغاة والمستردة والمتنازع عليها.','Chaque tranche de 100 MRU d’achats payés et terminés rapporte 1 point, ainsi que chaque tranche de 100 MRU d’achats effectués via votre code de parrainage. Le reliquat est conservé. Les commandes annulées, remboursées ou litigieuses sont exclues.')}</p></details>
  </div>}
 </section>
}
