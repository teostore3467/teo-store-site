// TEO_FINAL_EXPERIENCE_V1
import { useEffect, useState } from 'react'
import { MessageCircle, ExternalLink, CheckCircle2, PackageCheck } from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import { normalizeOrderWhatsAppNumber, orderContactMessage, type OrderContactSummary } from '../utils/orderDelivery'

export default function OrderCompletionContact({ar,summary,type}:{ar:boolean;summary:OrderContactSummary;type:string|null}) {
  const t=(a:string,f:string)=>ar?a:f
  const [contact,setContact]=useState<{state:'loading'|'ready'|'unavailable';number:string}>({state:'loading',number:''})
  const [attempt,setAttempt]=useState(0)
  useEffect(()=>{
    let live=true
    setContact({state:'loading',number:''})
    void supabase.from('app_settings').select('setting_value').eq('setting_key','orders_whatsapp').maybeSingle().then(({data,error})=>{
      if(!live)return
      const settings=data?.setting_value as {number?:unknown}|null|undefined
      const number=error?'':normalizeOrderWhatsAppNumber(settings?.number)
      setContact({state:number?'ready':'unavailable',number})
    },()=>{if(live)setContact({state:'unavailable',number:''})})
    return()=>{live=false}
  },[attempt])
  const href=contact.state==='ready'?'https://wa.me/'+contact.number+'?text='+encodeURIComponent(orderContactMessage(summary,ar)):''
  return <section className="teo-delivery-contact mt-4 space-y-4 rounded-[20px] border border-emerald-200 bg-white p-4 shadow-sm sm:p-5" aria-label={t('إكمال تنفيذ الطلب','Finaliser la commande')}>
    <div className="teo-delivery-contact-banner"><CheckCircle2 size={28}/><div><h2>{t('الدفعة مؤكدة','Paiement confirmé')}</h2><p>{t('أكمل تنفيذ الخدمة مع فريق المتجر','Finalisez avec notre équipe de livraison')}</p></div></div>
    <div className="teo-delivery-steps"><div className="teo-delivery-step" data-done="true"><CheckCircle2 size={20}/>{t('الدفع','Paiement')}</div><div className="teo-delivery-step" data-current="true"><MessageCircle size={20}/>{t('التنفيذ','Traitement')}</div><div className="teo-delivery-step"><PackageCheck size={20}/>{t('الاستلام','Réception')}</div></div>
    <div className="flex items-start gap-3">
      
      <div className="min-w-0"><h2 className="mt-1 text-lg font-black text-slate-950">{type==='customer_email'?t('تفعيل الخدمة على حسابك','Activation sur votre compte'):t('إكمال تنفيذ طلبك','Finaliser votre commande')}</h2><p className="mt-1 text-sm leading-6 text-slate-600">{t('تواصل مع فريق تنفيذ الطلبات لإتمام الخدمة. معلومات الطلب جاهزة في الرسالة.','Contactez notre équipe de livraison pour finaliser le service. Les informations de commande sont déjà préparées dans le message.')}</p></div>
    </div>
    <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm">
      <div className="flex items-center justify-between gap-3"><span className="text-slate-500">{t('رقم الطلب','Commande')}</span><bdi className="font-bold text-slate-950">{summary.reference}</bdi></div>
      <p className="mt-2 break-words font-bold text-slate-950"><bdi>{[summary.service,summary.plan].filter(Boolean).join(' · ')}</bdi></p>
      {summary.duration&&<p className="mt-1 text-xs text-slate-500"><bdi>{summary.duration}</bdi></p>}
    </div>
    {contact.state==='loading'?<p role="status" className="text-sm text-slate-500">{t('جاري تحميل جهة التواصل…','Chargement du contact…')}</p>:href?<a href={href} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-[#087a48] px-4 py-3 text-center text-sm font-bold text-white hover:bg-[#066338]"><MessageCircle size={20} className="shrink-0"/>{t('إكمال الطلب عبر واتساب','Finaliser sur WhatsApp')}<ExternalLink size={16} className="shrink-0"/></a>:<div className="rounded-xl bg-slate-50 p-3 text-sm text-slate-600"><p>{t('رقم تنفيذ الطلبات غير متاح حاليًا. استخدم محادثة الطلب داخل المتجر.','Le WhatsApp de livraison est indisponible. Utilisez la conversation de commande dans la boutique.')}</p><div className="mt-2 flex flex-wrap gap-4"><a href="#teo-order-support" className="font-bold text-blue-600 underline">{t('فتح الدعم','Assistance')}</a><button type="button" onClick={()=>setAttempt(v=>v+1)} className="font-bold text-blue-600 underline">{t('إعادة المحاولة','Réessayer')}</button></div></div>}
    <p className="text-xs leading-5 text-slate-500">{t('لا ترسل كلمة المرور أو رموز التحقق. فتح واتساب لا يغيّر حالة الطلب ولا يتطلب دفعًا جديدًا.','Ne communiquez ni mot de passe ni code de vérification. L’ouverture de WhatsApp ne modifie pas l’état de la commande et ne nécessite pas un nouveau paiement.')}</p>
  </section>
}
