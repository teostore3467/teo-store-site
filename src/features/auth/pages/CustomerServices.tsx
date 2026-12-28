import { useEffect, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { useLanguage } from '../../../i18n/LanguageContext'

type Subscription = {id:string; title_ar:string; title_fr:string; starts_at:string; expires_at:string; status:string}
type Prefs = {subscription_reminders:boolean;stock_notifications:boolean;promotional_notifications:boolean}
const defaults:Prefs={subscription_reminders:true,stock_notifications:true,promotional_notifications:false}
const panel = {background:'var(--color-surface)',color:'var(--color-text)',borderColor:'var(--color-border)'}
type Mode = 'history' | 'preferences'

// Read existing data only; no subscription creation, migration or deletion.
export default function CustomerServices({userId,mode}:{userId:string;mode:Mode}) {
 const {language}=useLanguage(); const ar=language==='ar'; const tr=(a:string,f:string)=>ar?a:f
 const [opened,setOpened]=useState(mode==='history')
 const [subs,setSubs]=useState<Subscription[]>([])
 const [prefs,setPrefs]=useState<Prefs>(defaults)
 const [loading,setLoading]=useState(false)
 const [saving,setSaving]=useState(false)
 const [error,setError]=useState(false)
 const [notice,setNotice]=useState('')
 const [attempt,setAttempt]=useState(0)
 useEffect(()=>{
   if(!opened)return
   let live=true;setLoading(true);setError(false);setNotice('')
   if(mode==='history'){
     void supabase.from('teo_customer_subscriptions').select('id,title_ar,title_fr,starts_at,expires_at,status').eq('user_id',userId).order('expires_at').then(({data,error})=>{
       if(!live)return
       if(error)setError(true);else setSubs((data||[]) as Subscription[])
       setLoading(false)
     },()=>{if(live){setError(true);setLoading(false)}})
   }else{
     void supabase.from('teo_customer_preferences').select('subscription_reminders,stock_notifications,promotional_notifications').eq('user_id',userId).maybeSingle().then(({data,error})=>{
       if(!live)return
       if(error)setError(true);else setPrefs({...defaults,...data})
       setLoading(false)
     },()=>{if(live){setError(true);setLoading(false)}})
   }
   return()=>{live=false}
 },[userId,mode,opened,attempt])
 async function save(){
   if(loading||saving||error)return
   setSaving(true);setNotice('')
   try{
     const result=await supabase.rpc('teo_v5_save_customer_preferences',{p_language:ar?'ar':'fr',p_subscription_reminders:prefs.subscription_reminders,p_stock_notifications:prefs.stock_notifications,p_promotional_notifications:prefs.promotional_notifications})
     if(result.error||result.data!==true)throw new Error('SAVE_FAILED')
     setNotice(tr('تم الحفظ','Préférences enregistrées'))
   }catch{setNotice(tr('تعذر الحفظ، حاول مجددًا.','Échec de l’enregistrement. Réessayez.'))}finally{setSaving(false)}
 }
 const date=(s:string)=>new Date(s).toLocaleDateString(ar?'ar-MR':'fr-FR',{numberingSystem:'latn',timeZone:'Africa/Nouakchott'})
 const status=(s:string)=>s==='active'?tr('نشط','Actif'):s==='expired'?tr('منتهٍ','Expiré'):s==='cancelled'?tr('ملغى','Annulé'):s
 const retry=<p role="alert" className="mt-3 text-sm">{tr('تعذر تحميل البيانات.','Données indisponibles.')} <button type="button" className="font-bold text-blue-600 underline" onClick={()=>setAttempt(v=>v+1)}>{tr('إعادة المحاولة','Réessayer')}</button></p>
 if(mode==='history'){
   if(loading||(!error&&subs.length===0))return null
   return <details className="mt-4 rounded-2xl border p-4" style={panel}><summary className="cursor-pointer font-bold">{tr('سجل الاشتراكات','Historique des abonnements')}{subs.length>0?' ('+subs.length+')':''}</summary>{error?retry:subs.map(s=><div key={s.id} className="mt-3 rounded-xl border p-3" style={{borderColor:'var(--color-border)'}}><div className="flex justify-between gap-2"><strong>{ar?s.title_ar:s.title_fr}</strong><span className="text-xs">{status(s.status==='active'&&Date.parse(s.expires_at)<=Date.now()?'expired':s.status)}</span></div><p className="mt-1 text-sm">{tr('البداية','Début')}: {date(s.starts_at)} · {tr('النهاية','Fin')}: {date(s.expires_at)}</p></div>)}</details>
 }
 return <details className="mt-4 rounded-2xl border p-4" style={panel} onToggle={e=>{if(e.currentTarget.open)setOpened(true)}}><summary className="cursor-pointer text-sm font-semibold">{tr('تفضيلات الإشعارات','Préférences de notification')}</summary>{opened&&<div className="mt-4 space-y-3">{loading?<p className="text-sm">{tr('جاري التحميل…','Chargement…')}</p>:error?retry:<>{([{key:'subscription_reminders',a:'تذكيرات الاشتراكات',f:'Rappels d’abonnement'},{key:'stock_notifications',a:'تنبيهات المخزون',f:'Alertes de stock'},{key:'promotional_notifications',a:'العروض',f:'Promotions'}] as const).map(i=><label key={i.key} className="flex items-center justify-between gap-3 text-sm"><span>{tr(i.a,i.f)}</span><input type="checkbox" disabled={saving} checked={prefs[i.key]} onChange={e=>{setNotice('');setPrefs(old=>({...old,[i.key]:e.target.checked}))}}/></label>)}<button type="button" disabled={saving} onClick={()=>void save()} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white disabled:opacity-50">{saving?tr('جاري الحفظ…','Enregistrement…'):tr('حفظ','Enregistrer')}</button>{notice&&<p role="status" className="text-sm">{notice}</p>}</>}</div>}</details>
}
