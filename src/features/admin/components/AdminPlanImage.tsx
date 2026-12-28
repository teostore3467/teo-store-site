import {secureUuid} from '../../../lib/secureUuid'
import {useEffect,useRef,useState} from 'react'
import {supabase} from '../../../lib/supabase'
import {invalidatePublicCatalog} from '../../digital-commerce/utils/useLiveCatalog'

export default function AdminPlanImage({planId,groupId,slug,ar}:{planId:string;groupId:string;slug:string;ar:boolean}){
 const t=(fr:string,arabic:string)=>ar?arabic:fr
 const [url,setUrl]=useState<string|null>(null),[loading,setLoading]=useState(true),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failed,setFailed]=useState(false)
 const lock=useRef(false),fileInput=useRef<HTMLInputElement>(null)
 useEffect(()=>{let alive=true;setLoading(true);setFailed(false);setMessage('')
  void supabase.from('digital_service_plans').select('image_url').eq('id',planId).eq('group_id',groupId).single().then(({data,error})=>{if(!alive)return;if(error){setFailed(true);setMessage(error.message)}else setUrl(data.image_url??null);setLoading(false)})
  return()=>{alive=false}
 },[planId,groupId])
 async function change(file?:File,remove=false){
  if(lock.current||failed||loading||(!file&&!remove))return
  if(file&&(!['image/png','image/jpeg','image/webp'].includes(file.type)||file.size>3*1024*1024||file.size===0)){setMessage(t('PNG, JPG ou WEBP · maximum 3 Mo.','صورة PNG أو JPG أو WEBP حتى 3 ميغابايت.'));return}
  if(remove&&!window.confirm(t('Revenir au visuel automatique ?','العودة إلى التصميم التلقائي؟')))return
  lock.current=true;setBusy(true);setMessage('')
  try{
   let next:string|null=null
   if(file){const ext=file.type==='image/png'?'png':file.type==='image/webp'?'webp':'jpg';const path=`${slug}/offers/${groupId}/plans/${planId}/${secureUuid()}.${ext}`
    const upload=await supabase.storage.from('service-logos').upload(path,file,{contentType:file.type,upsert:false})
    if(upload.error)throw upload.error
    next=supabase.storage.from('service-logos').getPublicUrl(path).data.publicUrl
   }
   let query=supabase.from('digital_service_plans').update({image_url:next}).eq('id',planId).eq('group_id',groupId)
   query=url===null?query.is('image_url',null):query.eq('image_url',url)
   const {data,error}=await query.select('image_url').single()
   if(error||!data)throw error??Error('SAVE_NOT_CONFIRMED')
   setUrl(data.image_url??null);invalidatePublicCatalog();setMessage(t('✓ Image enregistrée','✓ تم حفظ الصورة'))
  }catch(e){setMessage(t('Image non enregistrée : ','لم تُحفظ الصورة: ')+String((e as {message?:string})?.message??e))}
  finally{lock.current=false;setBusy(false);if(fileInput.current)fileInput.current.value=''}
 }
 return <section className="space-y-3 rounded-xl border p-3"><h3 className="font-bold">{t('Image du forfait','صورة الباقة')}</h3><p className="text-xs opacity-75">{t('Facultative. Sans image, le modèle classique avec logo et durée est conservé.','اختيارية. بدون صورة يبقى التصميم القديم بالشعار والمدة.')}</p>
 {url&&<img src={url} alt="" className="max-h-48 w-full rounded-lg bg-slate-100 object-contain dark:bg-slate-900"/>}
 <input ref={fileInput} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={e=>void change(e.target.files?.[0])}/>
 <div className="flex flex-wrap gap-2"><button type="button" disabled={busy||loading||failed} onClick={()=>fileInput.current?.click()} className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busy?t('Enregistrement…','جارٍ الحفظ…'):loading?t('Chargement…','جارٍ التحميل…'):t('Ajouter / remplacer','إضافة / استبدال')}</button>{url&&<button type="button" disabled={busy||failed} onClick={()=>void change(undefined,true)} className="rounded-xl border px-3 py-2 text-sm">{t('Modèle automatique','التصميم التلقائي')}</button>}</div>
 {message&&<p role="status" className="break-words text-sm">{message}</p>}
 </section>
}
