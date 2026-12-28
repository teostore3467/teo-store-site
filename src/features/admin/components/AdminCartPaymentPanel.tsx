import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { useLanguage } from '../../../i18n/LanguageContext'
type Batch={id:string;total_amount:number;item_count:number;status:string}
type Item={order_number:string;service_name:string;plan_label:string;total_amount:number}
export default function AdminCartPaymentPanel({id,onDone}:{id:string;onDone:()=>void|Promise<void>}){
 const {language,formatCurrencyText}=useLanguage();const t=(a:string,f:string)=>language==='ar'?a:f
 const [batch,setBatch]=useState<Batch|null>(null),[items,setItems]=useState<Item[]>([]),[amount,setAmount]=useState(''),[reason,setReason]=useState(''),[checked,setChecked]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const lock=useRef(false)
 useEffect(()=>{let live=true;async function load(){const [b,d]=await Promise.all([supabase.from('teo_checkout_batches_v1').select('id,total_amount,item_count,status').eq('id',id).single(),supabase.from('digital_orders').select('order_number,service_name,plan_label,total_amount').eq('checkout_batch_id',id)]);if(!live)return;if(b.error||d.error){setError(t('تعذر قراءة الدفعة الجماعية','Paiement groupé indisponible'));return}setBatch(b.data as Batch);setItems((d.data??[]) as Item[])};void load();return()=>{live=false}},[id])
 const money=(n:number)=>formatCurrencyText(n.toLocaleString(language==='ar'?'ar-MR-u-nu-latn':'fr-FR',{maximumFractionDigits:2})+' MRU')
 async function review(action:'confirm'|'cancel'){
  if(lock.current||!batch||!checked||!amount.trim())return
  const actual=Number(amount.replace(',','.'))
  if(!Number.isFinite(actual)||(action==='confirm'&&actual!==Number(batch.total_amount))||(action==='cancel'&&(actual!==0||!reason.trim())))return
  if(!window.confirm(action==='confirm'?t('تأكيد استلام المجموع كاملًا لكل هذه الطلبات؟','Confirmer le montant intégral reçu pour toutes ces commandes ?'):t('هل تحققت من عدم استلام أي مبلغ؟','Avez-vous vérifié qu’aucun montant n’a été reçu ?')))return
  lock.current=true;setBusy(true);setError('')
  try{const r=await supabase.rpc('teo_admin_review_cart_v1',{p_batch_id:id,p_action:action,p_received_amount:actual,p_reason:reason.trim()||null});if(r.error)throw r.error;setBatch(b=>b?{...b,status:action==='confirm'?'payment_confirmed':'cancelled'}:b);await onDone()}
  catch(e){setError(t('تعذر تأكيد حالة السلة. حدّث الطلبات قبل إعادة المحاولة.','Vérification échouée. Actualisez les commandes avant de réessayer.')+' '+String((e as {message?:string})?.message||''))}
  finally{lock.current=false;setBusy(false)}
 }
 return <section className="mt-3 space-y-3 rounded-2xl border border-blue-500/40 bg-blue-600/10 p-4">
  <div className="flex items-center justify-between gap-2"><b>{t('دفعة سلة جماعية','Paiement groupé')}</b>{batch&&<b dir="ltr">{money(Number(batch.total_amount))}</b>}</div>
  <p className="text-xs opacity-80">{t('مرجع السلة','Réf. panier')} · <bdi>{id.slice(0,8).toUpperCase()}</bdi></p>
  {batch&&<><p className="text-sm">{batch.item_count} {t('طلبات بإثبات دفع واحد','commandes · un seul justificatif')}</p>
  <div className="space-y-1 text-xs">{items.map(o=><p key={o.order_number} className="flex justify-between gap-2"><span><b>{o.order_number}</b> · {o.service_name} · {o.plan_label}</span><b className="shrink-0">{money(Number(o.total_amount))}</b></p>)}</div>
  {batch.status==='payment_review'?<div className="space-y-2 border-t border-blue-500/30 pt-3">
    <p className="text-sm font-semibold">{t('راجع الإثبات والتحويل الفعلي، ثم أدخل المبلغ المستلم.','Vérifiez le justificatif et le transfert réel, puis saisissez le montant reçu.')}</p>
    <input aria-label={t('المبلغ المستلم','Montant reçu')} type="number" min="0" step="0.01" value={amount} onChange={e=>{setAmount(e.target.value);setChecked(false)}} className="w-full rounded-xl border border-slate-400/40 bg-transparent p-3" placeholder={t('المبلغ المستلم فعليًا','Montant réellement reçu')}/>
    <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={checked} onChange={e=>setChecked(e.target.checked)}/>{t('تحققت من التحويل الفعلي','J’ai vérifié le transfert réel')}</label>
    <button type="button" disabled={busy||!checked||!amount.trim()||Number(amount)!==Number(batch.total_amount)} onClick={()=>void review('confirm')} className="w-full rounded-xl bg-blue-600 p-3 font-bold text-white disabled:opacity-40">{t('تأكيد كل الطلبات','Confirmer toutes les commandes')}</button>
    {amount.trim()&&Number(amount)===0&&<><input value={reason} onChange={e=>setReason(e.target.value)} maxLength={1000} placeholder={t('سبب الرفض','Motif du refus')} className="w-full rounded-xl border border-slate-400/40 bg-transparent p-3"/><button type="button" disabled={busy||!checked||!reason.trim()} onClick={()=>void review('cancel')} className="w-full rounded-xl border border-rose-500/40 p-3 text-sm font-bold text-rose-400 disabled:opacity-40">{t('رفض الدفعة كاملة (لم يصل مبلغ)','Refuser le paiement groupé (aucun montant reçu)')}</button></>}
    {amount.trim()&&Number(amount)>0&&Number(amount)!==Number(batch.total_amount)&&<p role="alert" className="text-sm text-amber-400">{t('المبلغ غير مطابق. اترك السلة قيد المراجعة وتواصل مع الزبون دون تأكيد أي طلب منفرد.','Montant différent. Laissez le panier en vérification et contactez le client sans valider de commande individuelle.')}</p>}
  </div>:<p className="font-bold">{batch.status==='payment_confirmed'?t('تم تأكيد الدفعة','Paiement confirmé'):t('تم رفض الدفعة','Paiement refusé')}</p>}</>}
  {error&&<p role="alert" className="text-sm text-rose-400">{error}</p>}
 </section>
}
