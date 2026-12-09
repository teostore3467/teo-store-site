import { useState } from 'react'

type Order = {
  order_number: string; service_name: string; group_name: string | null; plan_label: string;
  customer_name: string; customer_email: string | null; customer_phone: string;
  quantity: number | null; unit_price: number | null; total_amount: number; currency: string;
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
function scalar(v: unknown): string {
  return typeof v === 'string' ? v.trim() : typeof v === 'number' && Number.isFinite(v) ? String(v) : ''
}
export function TeoPrintableOrder({order, ar}: {order:Order; ar:boolean}) {
  const [error,setError] = useState(false)
  const t = (a:string,f:string) => ar?a:f
  function open() {
    setError(false)
    let w:Window|null=null
    try {
      w=window.open('about:blank','_blank')
      if(!w) throw new Error('POPUP_BLOCKED')
      w.opener=null
      const d=w.document
      d.documentElement.lang=ar?'ar':'fr'
      d.documentElement.dir=ar?'rtl':'ltr'
      d.title='TEO STORE - '+order.order_number
      const style=d.createElement('style')
      style.textContent='@page{size:A4;margin:16mm}*{box-sizing:border-box}body{font:14px/1.55 Arial,sans-serif;color:#17243b;background:#fff;margin:0;padding:24px}main{max-width:760px;margin:auto}h1{font-size:24px;margin:6px 0}header{border-bottom:3px solid #2563eb;padding-bottom:14px;margin-bottom:16px}header strong{font-size:25px;color:#173b70}table{border-collapse:collapse;width:100%;table-layout:fixed}th,td{padding:9px;border-bottom:1px solid #dbe2ec;text-align:start;overflow-wrap:anywhere;vertical-align:top}th{width:40%;color:#52647b;font-weight:normal}tr.total td,tr.total th{font-weight:bold;color:#173b70;background:#eef4ff}p{overflow-wrap:anywhere}button{font:inherit;background:#173b70;color:white;border:0;border-radius:8px;padding:10px 18px;cursor:pointer;margin-block:12px}footer{font-size:12px;color:#52647b;margin-top:18px;border-top:1px solid #dbe2ec;padding-top:10px}tr{break-inside:avoid}@media print{body{padding:0}button{display:none}}'
      d.head.append(style)
      const main=d.createElement('main');d.body.replaceChildren(main)
      const add=(parent:HTMLElement,tag:string,value:string)=>{const e=d.createElement(tag);e.textContent=value;parent.append(e);return e}
      const header=d.createElement('header');main.append(header)
      add(header,'strong','TEO STORE');add(header,'h1',t('ملخص الطلب','Récapitulatif de commande'))
      add(header,'p',order.order_number+' · teostore.com')
      const button=d.createElement('button');button.type='button';button.textContent=t('طباعة / حفظ PDF','Imprimer / Enregistrer en PDF');button.addEventListener('click',()=>w?.print());main.append(button)
      const fmt=new Intl.NumberFormat(ar?'ar-MR-u-nu-latn':'fr-FR',{maximumFractionDigits:2})
      const money=(v:number|null)=>v==null||!Number.isFinite(Number(v))?'—':fmt.format(Number(v))+' '+order.currency
      const date=(v:string)=>Number.isNaN(Date.parse(v))?'—':new Intl.DateTimeFormat(ar?'ar-MR-u-nu-latn':'fr-FR',{dateStyle:'medium',timeStyle:'short',timeZone:'UTC'}).format(new Date(v))+' UTC'
      const snapshot=order.teo_order_details??{}
      const localized=(k:string)=>scalar(snapshot[k+'_'+(ar?'ar':'fr')])||scalar(snapshot[k+'_'+(ar?'fr':'ar')])
      const units:Record<string,[string,string]>={minutes:['دقيقة','min'],hours:['ساعة','h'],days:['يوم','jours'],weeks:['أسبوع','sem.'],months:['شهر','mois'],years:['سنة','an(s)']}
      const unit=units[scalar(snapshot.duration_unit)]
      const duration=unit&&scalar(snapshot.duration_value)?scalar(snapshot.duration_value)+' '+unit[ar?0:1]:localized('duration')||(scalar(snapshot.validity_days)?scalar(snapshot.validity_days)+' '+t('يوم','jours'):'')
      const warranty=snapshot.warranty_full_subscription===true?t('طيلة مدة الاشتراك','Toute la durée de l’abonnement'):localized('warranty')||(scalar(snapshot.warranty_days)?scalar(snapshot.warranty_days)+' '+t('يوم','jours'):'')
      const rows:[string,string,boolean?][]=[
        [t('تاريخ الطلب','Date de commande'),date(order.created_at)],
        [t('الزبون','Client'),order.customer_name], [t('البريد الإلكتروني','E-mail'),order.customer_email||'—'], [t('الهاتف','Téléphone'),order.customer_phone||'—'],
        [t('الخدمة','Service'),order.service_name], [t('المجموعة','Groupe'),localized('group')||order.group_name||'—'], [t('الباقة','Offre'),localized('plan')||order.plan_label||'—'],
        [t('المدة المسجلة','Durée enregistrée'),duration||'—'], [t('الضمان المسجل','Garantie enregistrée'),warranty||'—'],
        [t('الكمية','Quantité'),scalar(order.quantity)||'—'], [t('سعر الوحدة المسجل','Prix unitaire enregistré'),money(order.unit_price)],
        [t('الإجمالي المسجل','Total enregistré'),money(order.total_amount),true],
        [t('المبلغ المستلم المسجل','Montant reçu enregistré'),money(order.amount_received)], [t('المبلغ المتبقي المسجل','Reste enregistré'),money(order.amount_remaining)],
        [t('وسيلة الدفع','Mode de paiement'),order.payment_method_name||order.payment_method||'—'],
        [t('حالة الطلب','État de commande'),statuses[order.status]?.[ar?0:1]||order.status],
        [t('آخر تحديث مسجل','Dernière mise à jour'),date(order.updated_at)],
      ]
      const table=d.createElement('table');main.append(table)
      for(const [label,value,total] of rows){const tr=d.createElement('tr');if(total)tr.className='total';const th=add(tr,'th',label);th.setAttribute('scope','row');const td=add(tr,'td',value||'—');td.dir='auto';table.append(tr)}
      const foot=d.createElement('footer');main.append(foot)
      add(foot,'p',t('هذا ملخص للحالة المسجلة وقت الطباعة، وليس فاتورة نهائية أو إثباتًا مستقلًا لتسوية الدفع أو الاسترجاع.','Ce document reflète l’état enregistré à l’impression ; ce n’est ni une facture définitive ni une preuve indépendante de règlement ou de remboursement.'))
      if(!order.teo_order_details)add(foot,'p',t('المعلومات غير المسجلة لا تُستنتج من الكتالوج الحالي.','Les informations manquantes ne sont pas déduites du catalogue actuel.'))
      add(foot,'p',t('خاص بالزبون — لا تنشر هذا المستند علنًا.','Privé — ne publiez pas ce document publiquement.'))
    } catch { try {w?.close()} catch { /* no action */ } setError(true) }
  }
  return <div className="mt-2"><button type="button" className="rounded-xl border border-blue-500 px-3 py-2 text-xs font-bold text-blue-600 dark:text-blue-300" onClick={open}>{t('ملخص الطلب — طباعة / PDF','Récapitulatif — impression / PDF')}</button>{error&&<p role="alert" className="mt-2 text-sm text-rose-600">{t('تعذر فتح المستند. اسمح بالنوافذ المنبثقة ثم أعد المحاولة.','Impossible d’ouvrir le document. Autorisez les fenêtres contextuelles puis réessayez.')}</p>}</div>
}
