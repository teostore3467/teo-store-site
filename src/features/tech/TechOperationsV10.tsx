import {useEffect,useRef,useState} from 'react'
import {supabase} from '../../lib/supabase'
import {errorText,money,short,useTechLanguage,type Order} from './tech'
import {downloadOrdersWorkbook} from './techDocumentsV5'
import {photoCacheV8} from './techPhotoCacheV8'

async function call<T>(name:string,args:Record<string,unknown>={}):Promise<T>{const {data,error}=await supabase.rpc('teo_tech_'+name+'_v10',args);if(error)throw error;return data as T}
type Ops={received:number;refunded:number;reconciled:boolean;ready:string[];notifications:{channel:string;state:string;count:number}[]}
export function TechOperationsV10({orders,busy,refresh,onDone}:{orders:Order[];busy:boolean;refresh:number;onDone:()=>void}){
 const {ar,t}=useTechLanguage(),[ops,setOps]=useState<Ops|null>(null),[err,setErr]=useState(''),[message,setMessage]=useState(''),[day,setDay]=useState(''),[ref,setRef]=useState(''),[selected,setSelected]=useState<string[]>([]),[working,setWorking]=useState(false),[reload,setReload]=useState(0)
 const lock=useRef(false)
 useEffect(()=>{let live=true;void call<Ops>('operations').then(v=>{if(live){setOps(v);setErr('')}}).catch(e=>{if(live)setErr(errorText(e,ar))});return()=>{live=false}},[refresh,reload,ar])
 const dates=[...new Set(orders.filter(o=>o.status==='preparing'&&o.mode==='preorder'&&o.dispatch_on&&ops?.ready.includes(o.id)).map(o=>o.dispatch_on!))].sort()
 const candidates=orders.filter(o=>o.status==='preparing'&&o.dispatch_on===day&&ops?.ready.includes(o.id))
 const chosen=candidates.filter(o=>selected.includes(o.id))
 const send=async()=>{if(lock.current||busy||!chosen.length||!ref.trim()||!day)return;if(!window.confirm(t('هل تم شحن هذه المنتجات بالفعل؟ العدد: ','Ces produits sont-ils réellement expédiés ? Nombre : ')+chosen.length))return;lock.current=true;setWorking(true);setErr('');setMessage('');try{const count=await call<number>('dispatch_bulk',{p_day:day,p_ids:chosen.map(o=>o.id),p_reference:ref.trim()});setSelected([]);setMessage(t('تم تسجيل الشحن وإدراج تحديثات التتبع للإرسال: ','Expédition enregistrée, notifications mises en file : ')+count);onDone();try{downloadOrdersWorkbook(orders.map(o=>chosen.some(c=>c.id===o.id)?({...o,status:'shipped',tracking_reference:ref.trim()}):o),ar)}catch{setMessage(t('تم تسجيل الشحن. استخدم زر Excel للتنزيل.','Expédition enregistrée. Utilisez le bouton Excel.'))}}catch(e){setErr(errorText(e,ar))}finally{lock.current=false;setWorking(false)}}
 const retry=async()=>{if(lock.current||busy||!window.confirm(t('تأكد من تصحيح إعدادات الإرسال قبل إعادة المحاولة.','Vérifiez la configuration des notifications avant de réessayer.')))return;lock.current=true;setWorking(true);try{const n=await call<number>('retry_failed');setMessage(t('تمت جدولة إعادة المحاولة: ','Envois reprogrammés : ')+n);setReload(v=>v+1)}catch(e){setErr(errorText(e,ar))}finally{lock.current=false;setWorking(false)}}
 const stateLabel=(s:string)=>({pending:t('في الانتظار','En attente'),sending:t('جار الإرسال','En cours'),accepted:t('قبلتها الخدمة','Accepté par le service'),failed:t('تعذر الإرسال','Échec'),uncertain:t('يتطلب المراجعة','À vérifier'),cancelled:t('ملغى','Annulé')} as Record<string,string>)[s]??s
 return <section className="tech-panel tech-form"><div className="tech-row"><h2>{t('الدفعات والشحن الجماعي','Paiements & expéditions groupées')}</h2><button className="tech-secondary" type="button" disabled={working} onClick={()=>setReload(v=>v+1)}>{t('تحديث','Actualiser')}</button></div>
 {err&&<p className="tech-error" role="alert">{err}</p>}{message&&<p role="status">{message}</p>}
 {ops&&<><div className="tech-total"><span>{t('إجمالي الدفعات المؤكدة','Versements confirmés')}</span><b>{money(ops.received)}</b></div><div className="tech-total"><span>{t('المبالغ المسترجعة','Remboursements')}</span><b>{money(ops.refunded)}</b></div><div className="tech-total"><span>{t('صافي المقبوضات','Encaissements nets')}</span><b>{money(Number(ops.received)-Number(ops.refunded))}</b></div><p role="status" className={ops.reconciled?'':'tech-error'}>{ops.reconciled?t('السجل مطابق لدفعات الطلبات.','Registre rapproché des commandes.'):t('توجد فروقات تاريخية تحتاج مراجعة محاسبية.','Écarts historiques à rapprocher.')}</p>
 <details><summary>{t('حالة إشعارات Telegram و WhatsApp','État Telegram & WhatsApp')}</summary>{ops.notifications.length?ops.notifications.map(n=><div key={n.channel+n.state} className="tech-total"><span>{n.channel==='telegram'?'Telegram':'WhatsApp'} · {stateLabel(n.state)}</span><b>{n.count}</b></div>):<p>{t('لا توجد إشعارات مسجلة بعد.','Aucune notification en file.')}</p>}{ops.notifications.some(n=>n.state==='failed')&&<button className="tech-secondary" type="button" disabled={working||busy} onClick={()=>void retry()}>{t('إعادة محاولة الإرسال المرفوض فقط','Réessayer les refus confirmés')}</button>}<small>{t('القبول من الخدمة لا يعني أن الزبون قرأ الرسالة. إذا لم يتم الربط، تبقى الرسالة في الانتظار.','Acceptation du service ≠ lecture. Sans configuration, les messages restent en attente.')}</small></details>
 <label>{t('تاريخ دفعة الشحن','Date du lot')}<select value={day} onChange={e=>{setDay(e.target.value);setSelected([])}}><option value="">{t('اختر التاريخ','Choisir la date')}</option>{dates.map(d=><option key={d}>{d}</option>)}</select></label>
 {!dates.length&&<small>{t('لا توجد طلبات مجهزة ومدفوعة بالمبلغ المطلوب ومرفقة بدفعة توريد.','Aucune commande préparée, avec paiement requis et lot fournisseur.')}</small>}
 {candidates.length>0&&<><button type="button" className="tech-secondary" disabled={working} onClick={()=>setSelected(chosen.length===candidates.length?[]:candidates.map(o=>o.id))}>{chosen.length===candidates.length?t('إلغاء التحديد','Tout désélectionner'):t('تحديد جميع الطلبات الجاهزة','Tout sélectionner')}</button>{candidates.map(o=><label key={o.id} className="tech-check"><input type="checkbox" checked={selected.includes(o.id)} disabled={working} onChange={e=>setSelected(v=>e.target.checked?[...v,o.id]:v.filter(i=>i!==o.id))}/>{short(o.id)} · {ar?o.product_ar:o.product_fr} × {o.qty}</label>)}<label>{t('مرجع الشحن الفعلي','Référence réelle du lot')}<input maxLength={120} value={ref} onChange={e=>setRef(e.target.value)} disabled={working}/></label><button className="tech-primary" type="button" disabled={busy||working||!chosen.length||!ref.trim()} onClick={()=>void send()}>{t('تم إرسال الطلبيات','Expéditions effectuées')} ({chosen.length})</button></>}
 </>}
 </section>
}

type PhotoProduct={id:string;key:string;images:string[];active:boolean;name_fr:string;name_ar:string}
export function TechPhotoImportV10({busy,onDone}:{busy:boolean;onDone:()=>void}){
 const {ar,t}=useTechLanguage(),[files,setFiles]=useState<File[]>([]),[permission,setPermission]=useState(false),[running,setRunning]=useState(false),[report,setReport]=useState(''),[err,setErr]=useState('');const lock=useRef(false)
 const inputRef=useRef<HTMLInputElement>(null)
 useEffect(()=>{inputRef.current?.setAttribute('webkitdirectory','')},[])
 const localFiles=Object.values(photoCacheV8).flat().filter(p=>/^teo-tech-v8\/photos\/[a-f0-9]{32}-[a-f0-9]{24}\.(jpg|png|webp)$/.test(p))
 const importFiles=async(fromCache=false)=>{if(lock.current||busy||!permission||(!fromCache&&!files.length)||(fromCache&&!localFiles.length))return;lock.current=true;setRunning(true);setErr('');setReport('');let uploaded=0,completed=0,skipped=0,failed=0
 try{
  if(!crypto.subtle)throw Error(t('افتح الإدارة من localhost أو HTTPS لاستيراد الصور بأمان.','Ouvrez l’administration sur localhost ou HTTPS pour importer.'))
  const map=await call<PhotoProduct[]>('photo_map'),groups=new Map<string,(File|string)[]>()
  for(const f of (fromCache?localFiles:files)){const filename=typeof f==='string'?f.split('/').pop()!:f.name;const match=filename.match(/^([a-f0-9]{32})-([a-f0-9]{24})\.(jpg|png|webp)$/);if(!match){skipped++;continue}const group=groups.get(match[1])??[];group.push(f);groups.set(match[1],group)}
  for(const [key,batch] of groups){const p=map.find(x=>x.key===key);if(!p||p.active){skipped+=batch.length;continue}
   const paths:string[]=[]
   for(const source of batch){try{
    // Import one verified cached photo at a time, without holding hundreds of files in memory.
    const f=typeof source==='string'?await (async()=>{const response=await fetch('/'+source,{cache:'no-store'});if(!response.ok)throw Error('INVALID_FILE');const blob=await response.blob();if(!blob.type.startsWith('image/'))throw Error('INVALID_FILE');return new File([blob],source.split('/').pop()!,{type:blob.type})})():source;
    const match=f.name.match(/-([a-f0-9]{24})\./)!;if(f.size>5242880||f.size<1000)throw Error('INVALID_FILE')
    const hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',await f.arrayBuffer())),x=>x.toString(16).padStart(2,'0')).join('')
    if(!hash.startsWith(match[1]))throw Error('INVALID_FILE')
    const bitmap=await createImageBitmap(f);const good=Math.min(bitmap.width,bitmap.height)>=600;bitmap.close();if(!good)throw Error('INVALID_FILE')
    const ext=f.name.split('.').pop()!,type=ext==='jpg'?'image/jpeg':'image/'+ext,path='product-v10/'+p.id+'/'+hash+'.'+ext
    if(paths.includes(path))continue
    if(p.images.includes(path)){paths.push(path);if(paths.length>=8)break;continue}
    const {error}=await supabase.storage.from('teo-tech-products').upload(path,f,{upsert:false,contentType:type})
    if(error){const existing=await supabase.storage.from('teo-tech-products').createSignedUrl(path,60);if(existing.error||!existing.data?.signedUrl)throw error}
    paths.push(path);uploaded++;if(paths.length>=8)break
   }catch{failed++}}
   if(paths.length){try{const count=await call<number>('attach_photos',{p_product:p.id,p_paths:paths});if(count>=5)completed++}catch{failed+=paths.length}}
   setReport(t('صور مرفوعة أو مستعادة: ','Photos importées ou retrouvées : ')+uploaded+' · '+t('منتجات بلغت 5 صور: ','Articles avec 5 photos : ')+completed+' · '+t('متجاوزة: ','Ignorées : ')+skipped+' · '+t('تعذر: ','Échecs : ')+failed)
  }
  setReport(t('صور مرفوعة أو مستعادة: ','Photos importées ou retrouvées : ')+uploaded+' · '+t('منتجات بلغت 5 صور: ','Articles avec 5 photos : ')+completed+' · '+t('متجاوزة: ','Ignorées : ')+skipped+' · '+t('تعذر: ','Échecs : ')+failed);onDone()
 }catch(e){setErr(errorText(e,ar))}finally{lock.current=false;setRunning(false)}}
 return <details className="tech-panel tech-form"><summary>{t('استيراد صور المنتجات المطابقة','Importer les photos exactes des produits')}</summary><p>{t('يمكن رفع الصور المحفوظة في المشروع مباشرة، أو اختيار مجلد الصور المستوردة. تُطابق الملفات بمرجع المنتج وتُحفظ في Supabase دون تغيير السعر أو التوفر.','Importez le cache local ou sélectionnez le dossier des photos. Les fichiers sont rattachés à leur article et conservés dans Supabase sans modifier prix ni disponibilité.')}</p><input ref={inputRef} type="file" multiple accept="image/jpeg,image/png,image/webp" disabled={running} onChange={e=>setFiles(Array.from(e.target.files??[]))}/><label className="tech-check"><input type="checkbox" checked={permission} disabled={running} onChange={e=>setPermission(e.target.checked)}/>{t('أؤكد أن الصور مطابقة ومصرّح باستخدامها.','Je confirme que les photos sont exactes et autorisées.')}</label><button type="button" className="tech-primary" disabled={busy||running||!permission||!localFiles.length} onClick={()=>void importFiles(true)}>{running?t('جار الاستيراد…','Importation…'):t('رفع الصور المحفوظة في المشروع','Importer le cache local du projet')} ({localFiles.length})</button><button type="button" className="tech-secondary" disabled={busy||running||!permission||!files.length} onClick={()=>void importFiles()}>{t('رفع المجلد المحدد','Importer le dossier sélectionné')} ({files.length})</button>{report&&<p role="status">{report}</p>}{err&&<p className="tech-error">{err}</p>}</details>
}
