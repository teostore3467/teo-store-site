import { useState } from 'react'
import './socialTargetDetails.css'
import { Copy, Check } from 'lucide-react'
import { socialPresets } from '../utils/socialOrderFields'
export default function SocialTargetDetails({values,ar}:{values:Record<string,unknown>|null;ar:boolean}){
 const [copied,setCopied]=useState('')
 const [error,setError]=useState(false)
 const labels:Record<string,string>={'social-profile':ar?'الحساب المستهدف':'Profil cible','social-post':ar?'المنشور المستهدف':'Publication cible','social-email':ar?'بريد الحساب المستهدف':'E-mail du compte','social-verification':ar?'الحساب المطلوب توثيقه':'Compte à vérifier'}
 const targets=socialPresets.flatMap(p=>{const value=values?.[p.field.id];return typeof value==='string'&&value.trim()?[{id:p.field.id,value:value.trim()}]:[]})
 if(!targets.length)return null
 return <section dir={ar?'rtl':'ltr'} className="teo-social-target mt-3 rounded-2xl border border-slate-200 bg-white p-3 text-slate-950">
  <h3 className="text-sm font-bold">{ar?'بيانات تنفيذ الطلب':'Informations de traitement'}</h3>
  {targets.map(({id,value})=><div className="mt-2 rounded-xl bg-slate-50 p-3" key={id}><p className="text-xs text-slate-500">{labels[id]}</p><div className="mt-1 flex items-center gap-2"><bdi className="min-w-0 flex-1 break-all text-sm">{value}</bdi><button type="button" aria-label={ar?'نسخ':'Copier'} className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg border border-slate-200" onClick={async()=>{setError(false);setCopied('');try{await navigator.clipboard.writeText(value);setCopied(id)}catch{setError(true)}}}>{copied===id?<Check size={17}/>:<Copy size={17}/>}</button></div></div>)}
  {copied&&<p role="status" className="mt-2 text-xs text-emerald-600">{ar?'تم النسخ':'Copié'}</p>}{error&&<p role="alert" className="mt-2 text-xs text-rose-600">{ar?'تعذر النسخ؛ يمكنك تحديد النص ونسخه.':'Copie indisponible ; sélectionnez le texte manuellement.'}</p>}
 </section>
}
