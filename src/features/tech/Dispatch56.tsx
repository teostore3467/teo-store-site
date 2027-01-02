import {useState,useEffect} from 'react'
import {supabase} from '../../lib/supabase'
import {uid,useTechLanguage} from './tech'
const bucket=supabase.storage.from('teo-tech-dispatch')
export function Dispatch56({id,admin=false}:{id:string;admin?:boolean}){
 const {t}=useTechLanguage(),[pics,set]=useState<string[]>([]),[error,fail]=useState(false),[busy,wait]=useState(false),[seq,refresh]=useState(0)
 useEffect(()=>{
 let live=true
 async function read(){
 const r=await bucket.list(id)
 if(r.error)throw r.error
 const urls=await Promise.all(r.data.map(async f=>{const x=await bucket.createSignedUrl(id+'/'+f.name,900);if(x.error)throw x.error;return x.data.signedUrl}))
 if(live)set(urls)
 }
 const run=()=>void read().catch(()=>{if(live)fail(true)})
 run();const timer=setInterval(run,600000);return()=>{live=false;clearInterval(timer)}
 },[id,seq])
 return <section className="ship56"><strong>{t('صور الإرسال','Photos de l’envoi')}</strong>
 {admin&&<label>{t('للشحن عبر المحطة اتصل بالمستلم وأرفق صورة الطرد دون بيانات الغير. تظهر للزبون فورًا.','Pour un envoi en gare, appelez le destinataire et joignez la photo du colis sans données de tiers. Visible immédiatement par le client.')}<input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={async e=>{
 const file=e.target.files?.[0];e.target.value='';if(!file)return
 wait(true);fail(false)
 try{if(!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>5242880||!file.size)throw Error()
 const r=await bucket.upload(id+'/'+uid()+'.'+file.type.split('/')[1],file)
 if(r.error)throw r.error
 refresh(n=>n+1)
 }catch{fail(true)}finally{wait(false)}
 }}/></label>}
 {busy&&<span>…</span>}{error?<button type="button" onClick={()=>{fail(false);refresh(n=>n+1)}}>{t('تعذر الوصول للصور. أعد المحاولة','Échec. Réessayer')} · PNG/JPEG/WebP ≤ 5 MB</button>:!pics.length&&<small>{t('لم ترفق صور بعد','Aucune photo pour le moment')}</small>}
 <div>{pics.map(src=><a key={src} href={src} target="_blank" rel="noreferrer"><img src={src} width={100} alt={t('الطرد','Colis')}/></a>)}</div></section>
}