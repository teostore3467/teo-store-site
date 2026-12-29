import { useEffect, useId, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import './teoOrderReceiptV1.css'

type Order = {
  order_number: string; service_name: string; group_name: string | null; plan_label: string;
  customer_name: string; quantity: number | null; unit_price: number | null; total_amount: number; currency: string;
  payment_method_name: string | null; payment_method: string | null;
  amount_received: number | null; amount_remaining: number | null;
  status: string; created_at: string; updated_at: string;
  teo_order_details?: Record<string, unknown> | null;
}
const statuses: Record<string,[string,string]> = {
  payment_review:['الدفع قيد المراجعة','Paiement en vérification'], payment_partial:['دفع جزئي','Paiement partiel'],
  payment_confirmed:['الدفع مؤكد','Paiement confirmé'], processing:['قيد التجهيز','En préparation'],
  fulfillment_sent:['تم إرسال الخدمة','Service envoyé'], completed:['مكتمل','Terminée'],
  disputed:['نزاع','Litige'], cancelled:['ملغى','Annulée'], refunded:['مسترجع','Remboursée'],
}
const scalar=(v:unknown)=>typeof v==='string'?v.trim():typeof v==='number'&&Number.isFinite(v)?String(v):''
export function TeoPrintableOrder({order,ar}:{order:Order;ar:boolean}) {
  const [open,setOpen]=useState(false)
  const dialog=useRef<HTMLDialogElement>(null)
  const trigger=useRef<HTMLButtonElement>(null)
  const titleId=useId()
  const t=(a:string,f:string)=>ar?a:f
  useEffect(()=>{
    if(!open || !dialog.current) return
    const el=dialog.current
    if(typeof el.showModal==='function') {if(!el.open)el.showModal()} else el.setAttribute('open','')
    document.body.classList.add('teo-receipt-open')
    return ()=>{document.body.classList.remove('teo-receipt-open');if(el.open&&typeof el.close==='function')el.close();trigger.current?.focus()}
  },[open])
  const fmt=new Intl.NumberFormat(ar?'ar-MR-u-nu-latn':'fr-FR',{maximumFractionDigits:2})
  const money=(v:number|null)=>v==null||!Number.isFinite(Number(v))?'—':fmt.format(Number(v))+' '+order.currency
  const date=(v:string)=>!Number.isNaN(Date.parse(v))?new Intl.DateTimeFormat(ar?'ar-MR-u-nu-latn':'fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'Africa/Nouakchott'}).format(new Date(v)):'—'
  const snapshot=order.teo_order_details??{}
  const localized=(k:string)=>scalar(snapshot[k+'_'+(ar?'ar':'fr')])||scalar(snapshot[k+'_'+(ar?'fr':'ar')])
  const units:Record<string,[string,string]>={minutes:['دقيقة','min'],hours:['ساعة','h'],days:['يوم','jours'],weeks:['أسبوع','sem.'],months:['شهر','mois'],years:['سنة','an(s)']}
  const unit=units[scalar(snapshot.duration_unit)]
  const duration=unit&&scalar(snapshot.duration_value)?scalar(snapshot.duration_value)+' '+unit[ar?0:1]:localized('duration')||(scalar(snapshot.validity_days)?scalar(snapshot.validity_days)+' '+t('يوم','jours'):'')
  const warranty=snapshot.warranty_full_subscription===true?t('طيلة الاشتراك','Toute la durée de l’abonnement'):localized('warranty')||(scalar(snapshot.warranty_days)==='0'?t('بدون ضمان','Sans garantie'):scalar(snapshot.warranty_days)?scalar(snapshot.warranty_days)+' '+t('يوم','jours'):'')
  const state=statuses[order.status]?.[ar?0:1]||t('حالة غير محددة','État non précisé')
  return <div className="mt-2">
    <button ref={trigger} type="button" className="teo-receipt-trigger rounded-xl border border-blue-500 px-3 py-2 text-sm font-bold text-blue-600 dark:text-blue-300" onClick={()=>setOpen(true)}>{t('عرض إيصال الطلب','Voir le reçu')}</button>
    {open&&createPortal(<dialog ref={dialog} aria-labelledby={titleId} className="teo-receipt-dialog" dir={ar?'rtl':'ltr'} lang={ar?'ar':'fr'} onCancel={e=>{e.preventDefault();setOpen(false)}} onClose={()=>setOpen(false)}>
      <div className="teo-receipt-actions"><button type="button" onClick={()=>setOpen(false)} aria-label={t('إغلاق','Fermer')}>✕</button><button type="button" onClick={()=>window.print()}>{t('طباعة / حفظ PDF','Imprimer / PDF')}</button></div>
      <article className="teo-receipt-paper">
        <header><div className="teo-receipt-brand"><span aria-hidden="true">T</span><div><strong>TEO STORE</strong><small>teostore.com</small></div></div><h1 id={titleId}>{t('إيصال الطلب','Reçu de commande')}</h1><p><bdi>{order.order_number}</bdi> · {date(order.created_at)}</p></header>
        <div className="teo-receipt-state">{state}</div>
        <div className="teo-receipt-customer"><small>{t('الزبون','Client')}</small><strong dir="auto">{order.customer_name}</strong></div>
        <section className="teo-receipt-line"><div><small>{t('الخدمة','Service')}</small><h2 dir="auto">{order.service_name}</h2><p dir="auto">{localized('plan')||order.plan_label}</p></div><div><small>{t('الكمية','Qté')}</small><strong>{scalar(order.quantity)||'—'}</strong></div></section>
        {(duration||warranty)&&<dl className="teo-receipt-meta">{duration&&<div><dt>{t('المدة','Durée')}</dt><dd>{duration}</dd></div>}{warranty&&<div><dt>{t('الضمان','Garantie')}</dt><dd>{warranty}</dd></div>}</dl>}
        <div className="teo-receipt-total"><span>{t('الإجمالي','Total')}</span><strong><bdi>{money(order.total_amount)}</bdi></strong></div>
        <dl className="teo-receipt-meta">
          {order.unit_price!=null&&order.quantity!=null&&order.quantity>1&&<div><dt>{t('سعر الوحدة','Prix unitaire')}</dt><dd><bdi>{money(order.unit_price)}</bdi></dd></div>}
          <div><dt>{t('طريقة الدفع','Paiement')}</dt><dd>{order.payment_method_name||order.payment_method||'—'}</dd></div>
          {order.amount_received!=null&&<div><dt>{t('المبلغ المسجل عند الاستلام','Montant reçu enregistré')}</dt><dd><bdi>{money(order.amount_received)}</bdi></dd></div>}
          {order.amount_remaining!=null&&<div><dt>{t('المتبقي المسجل','Reste enregistré')}</dt><dd><bdi>{money(order.amount_remaining)}</bdi></dd></div>}
        </dl>
        <footer>{t('ملخص لحالة الطلب المسجلة؛ ليس فاتورة نهائية أو إثباتًا مستقلًا للدفع أو الاسترداد.','Récapitulatif de la commande enregistrée ; ne vaut pas facture définitive ni preuve indépendante de paiement ou remboursement.')}<br/>{t('تم التحديث:','Mis à jour :')} {date(order.updated_at)}</footer>
      </article>
    </dialog>,document.body)}
  </div>
}
