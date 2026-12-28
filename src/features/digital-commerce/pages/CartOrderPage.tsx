import { useEffect,useState } from 'react'
import { Link,useParams } from 'react-router-dom'
import { CheckCircle2, Clock, Package, ArrowRight, ArrowLeft } from 'lucide-react'
import Container from '../../../components/layout/Container'
import { useLanguage } from '../../../i18n/LanguageContext'
import { supabase } from '../../../lib/supabase'
import './DigitalCartPage.css'
type Batch={id:string;total_amount:number;item_count:number;status:string}
type Order={order_number:string;service_name:string;plan_label:string;total_amount:number;status:string}
export function CartOrderNotice({orderNumber}:{orderNumber:string}){
 const {language}=useLanguage();const [batch,setBatch]=useState<string|null>(null)
 useEffect(()=>{let live=true;setBatch(null);void supabase.from('digital_orders').select('checkout_batch_id').eq('order_number',orderNumber).maybeSingle().then(r=>{if(live&&!r.error)setBatch(r.data?.checkout_batch_id??null)});return()=>{live=false}},[orderNumber])
 if(!batch)return null
 return <div className="mx-auto mb-2 max-w-xl px-4 text-sm"><Link className="inline-flex items-center gap-2 py-2 font-semibold text-blue-400" to={'/panier/commande/'+batch}>{language==='ar'?<ArrowRight size={15}/>:<ArrowLeft size={15}/>} {language==='ar'?'طلبات هذه الدفعة':'Commandes de ce paiement'}</Link></div>
}
export default function CartOrderPage(){
 const {batchId}=useParams(),{language,formatCurrencyText}=useLanguage(),ar=language==='ar',t=(a:string,f:string)=>ar?a:f
 const [batch,setBatch]=useState<Batch|null>(null),[orders,setOrders]=useState<Order[]>([]),[loading,setLoading]=useState(true),[error,setError]=useState(false)
 useEffect(()=>{let live=true;setBatch(null);setOrders([]);setLoading(true);setError(false)
   async function load(){
    if(!batchId)return
    try{
     const auth=await supabase.auth.getUser(),uid=auth.data.user?.id
     if(auth.error||!uid){if(live){setBatch(null);setOrders([]);setError(true)}return}
     const [b,o]=await Promise.all([supabase.from('teo_checkout_batches_v1').select('id,total_amount,item_count,status').eq('id',batchId).eq('user_id',uid).maybeSingle(),supabase.from('digital_orders').select('order_number,service_name,plan_label,total_amount,status').eq('checkout_batch_id',batchId).eq('user_id',uid).order('created_at')])
     if(!live)return
     if(b.error||o.error||!b.data){setBatch(null);setOrders([]);setError(true);return}
     setBatch(b.data as Batch);setOrders((o.data??[])as Order[]);setError(false)
    }catch{if(live){setError(true);setBatch(null);setOrders([])}}finally{if(live)setLoading(false)}
   }
   void load();const timer=window.setInterval(load,8000);return()=>{live=false;clearInterval(timer)}
 },[batchId])
 const money=(n:number)=>formatCurrencyText(n.toLocaleString(ar?'ar-MR-u-nu-latn':'fr-FR',{maximumFractionDigits:2})+' MRU')
 const ready=(status:string)=>status==='fulfillment_sent'||status==='completed'
 const statusLabel=(status:string)=>{
  switch(status){
   case 'fulfillment_sent':return t('جاهزة للاستلام','Prêt à recevoir')
   case 'completed':return t('تم الاستلام','Réception confirmée')
   case 'processing':return t('قيد التجهيز','En préparation')
   case 'payment_confirmed':return t('تم تأكيد الدفع','Paiement confirmé')
   case 'payment_partial':return t('دفع جزئي','Paiement partiel')
   case 'cancelled':return t('ملغى','Annulé')
   case 'refunded':return t('تم الاسترجاع','Remboursé')
   case 'disputed':return t('قيد معالجة المشكلة','Litige en cours')
   case 'payment_review':return t('الدفع قيد المراجعة','Paiement en vérification')
   default:return t('تابع حالة الطلب','Suivre la commande')
  }
 }
 return <main className="teo-cart-page min-h-[65vh] py-5" dir={ar?'rtl':'ltr'}><Container><div className="mx-auto max-w-xl space-y-3">
 <h1 className="text-xl font-black">{t('طلباتي','Mes commandes')}</h1>
 {loading?<p>{t('جار التحميل…','Chargement…')}</p>:error||!batch?<div className="tc-panel space-y-3 p-4"><p>{t('تعذر العثور على السلة. تحقق من حسابك.','Panier introuvable. Vérifiez votre compte.')}</p><Link to="/profil?section=orders" className="text-blue-400 font-bold">{t('طلباتي','Mes commandes')}</Link></div>:<>
  <section className="tc-panel space-y-2 p-4">
   <div className="flex items-center gap-2">{batch.status==='payment_confirmed'?<CheckCircle2 size={22} className="shrink-0 text-emerald-500"/>:<Clock size={22} className="shrink-0 text-blue-400"/>}<p className="font-bold">{batch.status==='payment_confirmed'?t('تم تأكيد الدفع','Paiement confirmé'):batch.status==='cancelled'?t('تم رفض الدفع','Paiement refusé'):t('تم إرسال الإثبات — قيد المراجعة','Justificatif envoyé — En vérification')}</p></div>
   <div className="flex justify-between gap-2 border-t border-slate-500/25 pt-2"><span className="text-sm opacity-80">{t('المجموع','Total')}</span><b><bdi>{money(Number(batch.total_amount))}</bdi></b></div>
   <p className="text-xs opacity-70">{t('مرجع الدفعة','Référence du paiement')} <bdi>{batch.id.slice(0,8).toUpperCase()}</bdi></p>
  </section>
  <div className="space-y-2"><h2 className="font-bold text-sm">{t('خدماتك','Vos services')} ({batch.item_count})</h2>
   {orders.map(o=><section key={o.order_number} className="tc-panel p-3 space-y-3">
    <div className="flex items-start gap-3"><Package size={22} className="shrink-0 mt-1 text-blue-400"/><div className="min-w-0 flex-1"><h3 className="break-words font-bold">{o.service_name}</h3><p className="text-xs opacity-80">{o.plan_label} · <bdi>{money(Number(o.total_amount))}</bdi></p><p className={'mt-1 text-xs font-semibold '+(ready(o.status)?'text-emerald-500':'opacity-80')}>{statusLabel(o.status)}</p></div></div>
    <Link to={'/commande/'+encodeURIComponent(o.order_number)} className={'flex items-center justify-between gap-2 '+(ready(o.status)?'tc-primary':'tc-small')}><span>{ready(o.status)?t('عرض الخدمة','Voir le service'):t('متابعة الطلب','Suivre la commande')}</span>{ar?<ArrowLeft size={16}/>:<ArrowRight size={16}/>}</Link>
   </section>)}
  </div>
  <div className="flex justify-between gap-3"><Link to="/profil?section=orders" className="tc-small">{t('كل طلباتي','Toutes mes commandes')}</Link><Link to="/assistance?inbox=1" className="tc-small">{t('الدعم','Assistance')}</Link></div>
 </>}
 </div></Container></main>
}
