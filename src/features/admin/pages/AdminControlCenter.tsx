import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../../lib/supabase'
const controls=[
 ['checkout','الطلبات والدفع','Commandes et paiement'],
 ['coupons','الكوبونات','Coupons'],
 ['flash','العروض المؤقتة','Offres flash'],
 ['display','عرض التخفيضات','Affichage des offres'],
 ['preview','معاينة العروض','Aperçu administratif'],
] as const
type Key=typeof controls[number][0]
type Status=Record<Key,boolean>
const surface={background:'var(--color-surface)',color:'var(--color-text)',borderColor:'var(--color-border)'}
export default function AdminControlCenter({ar}:{ar:boolean}){
 const t=(a:string,f:string)=>ar?a:f
 const [state,setState]=useState<Status|null>(null),[busy,setBusy]=useState(false),[error,setError]=useState(''),[notice,setNotice]=useState('')
 const lock=useRef(false)
 async function read(){
   const [m,f,d]=await Promise.all([supabase.from('teo_marketing_settings').select('checkout_v5_enabled,coupons_enabled').eq('id',true).single(),supabase.rpc('teo_v6_admin_flash_status'),supabase.rpc('teo_v6_get_flash_display_status')])
   for(const r of [m,f,d])if(r.error)throw r.error
   const next={checkout:m.data?.checkout_v5_enabled,coupons:m.data?.coupons_enabled,flash:f.data?.flash_enabled,display:d.data?.display_enabled,preview:f.data?.preview_enabled} as Status
   if(Object.values(next).some(v=>typeof v!=='boolean'))throw Error('CONTROL_STATUS_INCOMPLETE')
   setState(next);return next
 }
 function message(e:unknown){return e instanceof Error?e.message:typeof e==='object'&&e!==null&&'message' in e?String(e.message):String(e)}
 async function refresh(){if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await read()}catch(e){setState(null);setError(message(e))}finally{lock.current=false;setBusy(false)}}
 useEffect(()=>{void refresh()},[])
 async function toggle(key:Key,label:string){
   if(lock.current||!state)return
   const next=!state[key]
   if(next&&(key==='flash'||key==='coupons')&&!state.checkout){setError(t('فعّل الطلبات والدفع أولاً','Activez les commandes et le paiement d’abord'));return}
   if(next&&key==='preview'&&state.flash){setError(t('أوقف العرض الحقيقي أولاً','Désactivez la vente flash d’abord'));return}
   if(!next&&key==='checkout'&&(state.flash||state.coupons)){setError(t('أوقف العروض والكوبونات أولًا','Désactivez Flash et coupons d’abord'));return}
   if(!window.confirm(label+' — '+(next?t('تأكيد التفعيل الحقيقي؟','Confirmer l’activation réelle ?'):t('تأكيد الإيقاف؟','Confirmer la désactivation ?'))))return
   lock.current=true;setBusy(true);setError('');setNotice('')
   try{
    const r=key==='display'?await supabase.rpc('teo_v6_admin_set_flash_display',{p_enabled:next}):await supabase.rpc('teo_v6_admin_set_control',{p_system:key,p_enabled:next})
    if(r.error)throw r.error
    const saved=await read()
    if(saved[key]!==next)throw Error('CONTROL_NOT_SAVED')
    setNotice(label+' — '+t('تم الحفظ والتحقق','Enregistré et vérifié'))
   }catch(e){setError(message(e));try{await read()}catch{setState(null)}}finally{lock.current=false;setBusy(false)}
 }
 return <section className="rounded-2xl border p-4 sm:p-6 space-y-4" style={surface}>
   <div className="flex justify-between items-center gap-3"><h2 className="text-lg font-bold">{t('حالة المتجر','État de la boutique')}</h2><button type="button" onClick={()=>void refresh()} disabled={busy} className="rounded-lg border px-3 py-2 text-sm">{t('تحديث','Actualiser')}</button></div>
   {error&&<p role="alert" className="rounded-lg border border-red-500 p-3 text-sm text-red-500">{error}</p>}
   {notice&&<p role="status" className="text-emerald-600">{notice}</p>}
   {state?<div className="divide-y divide-slate-500/30">{controls.map(([key,a,f])=><div key={key} className="flex items-center justify-between gap-4 py-3"><div><strong className="text-sm">{t(a,f)}</strong><p className="text-xs opacity-70">{state[key]?t('مفعّل','Actif'):t('معطّل','Inactif')}</p></div><button type="button" role="switch" aria-label={t(a,f)} aria-checked={state[key]} disabled={busy} onClick={()=>void toggle(key,t(a,f))} className={'relative h-7 w-12 shrink-0 rounded-full disabled:opacity-40 '+(state[key]?'bg-blue-600':'bg-slate-500')}><span className={'absolute top-1 w-5 h-5 rounded-full bg-white '+(state[key]?'left-6':'left-1')}/></button></div>)}</div>:<p>{busy?t('جارٍ التحميل…','Chargement…'):t('الحالة غير متاحة','État indisponible')}</p>}
 </section>
}
