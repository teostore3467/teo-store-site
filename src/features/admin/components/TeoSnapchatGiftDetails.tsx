import { useState } from 'react'
import { supabase } from '../../../lib/supabase'

type GiftOrder = {id:string;service_slug:string;status:string;customer_values:Record<string,unknown>|null}
export function TeoSnapchatGiftDetails({order,ar}:{order:GiftOrder;ar:boolean}) {
  const [busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[url,setUrl]=useState('')
  const t=(a:string,f:string)=>ar?a:f
  const v=order.customer_values
  if(order.service_slug!=='snapchat-plus'||v?.['snapchat-gift']!==true)return null
  const username=typeof v['snapchat-username']==='string'?v['snapchat-username']:''
  const path=typeof v['snapchat-profile-path']==='string'?v['snapchat-profile-path']:''
  const preview=async()=>{if(!path||busy)return;setBusy(true);setNotice('');setUrl('');try{const r=await supabase.storage.from('teo-snapchat-profiles').createSignedUrl(path,60);if(r.error||!r.data?.signedUrl)throw new Error(r.error?.message??'PROFILE_NOT_FOUND');setUrl(r.data.signedUrl)}catch(e){setNotice(e instanceof Error?e.message:t('تعذر عرض الصورة','Capture indisponible'))}finally{setBusy(false)}}
  const notify=async()=>{if(busy||!window.confirm(t('هل أرسلت طلب الصداقة فعليًا من حساب المتجر؟','Avez-vous réellement envoyé la demande d’ajout depuis le compte Snapchat du magasin ?')))return;setBusy(true);setNotice('');try{const r=await supabase.rpc('teo_snap_gift_friend_notice_v1',{p_order_id:order.id});if(r.error)throw new Error(r.error.message);setNotice(r.data?t('تم إرسال إشعار للزبون','Notification envoyée au client'):t('تم إرسال الإشعار سابقًا','Notification déjà envoyée'))}catch(e){setNotice(e instanceof Error?e.message:t('تعذر إرسال الإشعار','Échec de la notification'))}finally{setBusy(false)}}
  return <section dir={ar?'rtl':'ltr'} className="mt-2 space-y-2 rounded-xl border border-amber-400/50 p-3 text-sm">
    <p className="font-bold">🎁 Snapchat+ — {t('تفعيل عن طريق هدية','Activation par cadeau')}</p>
    <div className="flex flex-wrap items-center gap-2"><bdi className="break-all font-bold">@{username}</bdi><button type="button" className="rounded border px-2 py-1" onClick={async()=>{try{await navigator.clipboard.writeText(username);setNotice(t('تم النسخ','Copié'))}catch{setNotice(t('انسخ يدويًا','Copiez manuellement'))}}}>{t('نسخ','Copier')}</button></div>
    <p className="text-xs">✓ {t('الزبون أكد عدم وجود اشتراك نشط','Le client a confirmé l’absence d’abonnement actif')}</p>
    <button type="button" disabled={busy||!path} className="w-full rounded-lg border p-2 font-bold disabled:opacity-50" onClick={()=>void preview()}>{t('عرض لقطة الحساب الخاصة','Voir la capture privée du profil')}</button>
    {url&&<div><img referrerPolicy="no-referrer" className="mx-auto max-h-72 rounded-lg object-contain" src={url} alt={t('لقطة حساب Snapchat','Capture Snapchat')} onError={()=>{setUrl('');setNotice(t('انتهت صلاحية العرض، افتح الصورة مجددًا','Lien expiré, ouvrez de nouveau la capture'))}}/><button type="button" onClick={()=>setUrl('')} className="text-xs underline">{t('إغلاق الصورة','Fermer la capture')}</button></div>}
    {['payment_confirmed','processing'].includes(order.status)&&<button type="button" disabled={busy} className="w-full rounded-lg bg-blue-600 p-2 font-bold text-white disabled:opacity-50" onClick={()=>void notify()}>{t('أرسلت طلب الصداقة — إشعار الزبون','Demande d’ajout envoyée — notifier le client')}</button>}
    <p className="text-xs">{t('بعد قبول الصداقة وإرسال الهدية فعليًا، استخدم التسليم المعتاد مع ملاحظة للزبون.','Après acceptation et envoi réel du cadeau, utilisez la livraison habituelle avec une note au client.')}</p>
    {notice&&<p role="status" className="break-words text-xs font-bold">{notice}</p>}
  </section>
}
