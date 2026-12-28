import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'
import { useLanguage } from '../../i18n/LanguageContext'
type Customer = { user_id:string; display_name:string; email:string }
export default function AdminStartConversation({disabled,onCreated}:{disabled:boolean;onCreated:(id:string,customer:Customer)=>void}){
  const {language}=useLanguage(); const t=(a:string,f:string)=>language==='ar'?a:f
  const [open,setOpen]=useState(false),[query,setQuery]=useState(''),[customers,setCustomers]=useState<Customer[]>([]),[selected,setSelected]=useState<Customer|null>(null),[subject,setSubject]=useState(''),[message,setMessage]=useState(''),[busy,setBusy]=useState(false),[searched,setSearched]=useState(false),[error,setError]=useState('')
  const lock=useRef(false), request=useRef(''), sequence=useRef(0)
  useEffect(()=>()=>{sequence.current++},[])
  async function search(){
    if(lock.current||query.trim().length<2)return
    const id=++sequence.current;setBusy(true);setError('');setSelected(null);setCustomers([]);setSearched(false)
    try{
      const r=await supabase.rpc('teo_admin_chat_find_customers_v1',{p_query:query.trim()})
      if(id!==sequence.current)return
      if(r.error)throw r.error
      setCustomers((r.data??[]) as Customer[]);setSearched(true)
    }catch{if(id===sequence.current)setError(t('تعذر البحث عن الزبون','Recherche impossible'))}
    finally{if(id===sequence.current)setBusy(false)}
  }
  async function send(){
    if(lock.current||disabled||!selected||!subject.trim()||!message.trim())return
    lock.current=true;setBusy(true);setError('')
    if(!request.current)request.current=crypto.randomUUID()
    try{
      const r=await supabase.rpc('teo_admin_chat_start_v1',{p_customer_id:selected.user_id,p_subject:subject.trim(),p_message:message.trim(),p_request_id:request.current})
      if(r.error||typeof r.data!=='string')throw r.error??new Error('CHAT_NOT_CREATED')
      onCreated(r.data,selected);setOpen(false);setQuery('');setCustomers([]);setSelected(null);setSubject('');setMessage('');request.current='';setSearched(false)
    }catch{setError(t('تعذر بدء المحادثة. أعد المحاولة بنفس البيانات لتجنب التكرار.','Impossible de démarrer la conversation. Réessayez avec les mêmes données pour éviter un doublon.'))}
    finally{lock.current=false;setBusy(false)}
  }
  const field='teo-msg-field w-full rounded-xl border p-2 text-sm'
  const btn='rounded-xl bg-blue-600 px-3 py-2 text-sm font-bold text-white disabled:opacity-50'
  return <div className="space-y-3">
    <button type="button" disabled={disabled||busy} className={btn+' w-full'} onClick={()=>setOpen(v=>!v)}>{open?t('إغلاق','Fermer'):t('بدء محادثة مع زبون','Contacter un client')}</button>
    {open&&<div className="space-y-2 rounded-xl border border-slate-400/30 p-3">
      <label className="block text-sm font-bold">{t('ابحث بالاسم أو البريد','Rechercher par nom ou e-mail')}</label>
      <form className="flex gap-1" onSubmit={e=>{e.preventDefault();void search()}}><input disabled={busy||!!request.current} value={query} onChange={e=>setQuery(e.target.value)} className={field+' min-w-0'} maxLength={160} placeholder="E-mail / Nom"/><button className={btn} disabled={busy||!!request.current||query.trim().length<2}>{t('بحث','Chercher')}</button></form>
      {!selected&&customers.length>0&&<div className="max-h-52 overflow-y-auto space-y-1">{customers.map(c=><button type="button" key={c.user_id} disabled={busy||!!request.current} onClick={()=>setSelected(c)} className="msg-item block w-full rounded-lg border border-slate-400/30 p-2 text-start"><b className="block truncate text-sm">{c.display_name}</b><span dir="ltr" className="block break-all text-xs opacity-80">{c.email}</span></button>)}</div>}
      {!selected&&searched&&customers.length===0&&<p className="text-sm opacity-70">{t('لم يتم العثور على زبون','Aucun client trouvé')}</p>}
      {selected&&<><div className="rounded-xl bg-blue-600/15 p-2"><b className="block text-sm">{selected.display_name}</b><span dir="ltr" className="block break-all text-xs">{selected.email}</span></div>
      <form className="space-y-2" onSubmit={e=>{e.preventDefault();void send()}}>
        <input required disabled={busy||!!request.current} maxLength={200} value={subject} onChange={e=>setSubject(e.target.value)} className={field} placeholder={t('موضوع المحادثة','Objet')}/>
        <textarea required disabled={busy||!!request.current} maxLength={4000} rows={4} value={message} onChange={e=>setMessage(e.target.value)} className={field} placeholder={t('الرسالة الأولى','Premier message')}/>
        <button className={btn+' w-full'} disabled={busy||disabled||!subject.trim()||!message.trim()}>{busy?t('جار الإرسال…','Envoi…'):t('إرسال وفتح المحادثة','Envoyer et ouvrir')}</button>
        {request.current&&!busy&&<button type="button" className="text-xs text-blue-300" onClick={()=>{if(window.confirm(t('تحقق أولًا من قائمة المحادثات قبل بدء طلب جديد.','Vérifiez la liste des conversations avant une nouvelle demande.'))){request.current='';setError('');setSelected(null)}}}>{t('إلغاء المحاولة','Abandonner la tentative')}</button>}
      </form></>}
      {error&&<p role="alert" className="text-xs text-rose-400">{error}</p>}
    </div>}
  </div>
}
