import {useMemo,useRef,useState} from 'react'
import {supabase} from '../../../lib/supabase'
import {categories,libraryMissing,normalize,type Category} from '../../home/pages/premiumCatalog'

type Existing={slug:string;name:string;name_ar?:string|null;name_fr?:string|null;category:string}
export default function AdminServiceLibrary({ar,services,disabled,onCreated}:{ar:boolean;services:Existing[];disabled:boolean;onCreated:()=>Promise<void>}){
 const tr=(fr:string,arabic:string)=>ar?arabic:fr
 const [q,setQ]=useState(''),[category,setCategory]=useState<Category|''>(''),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[added,setAdded]=useState<Existing[]>([])
 const lock=useRef(false)
 const missing=useMemo(()=>libraryMissing([...services,...added]),[services,added])
 const filtered=missing.filter(x=>(!category||x.category===category)&&normalize(x.name+' '+x.slug).includes(normalize(q)))
 async function create(slugs:string[]){
  if(disabled||lock.current||!slugs.length)return
  if(slugs.length>1&&!window.confirm(tr('Ajouter les services manquants sélectionnés en brouillons désactivés, sans forfait ni prix ?','إضافة الخدمات الناقصة المحددة كمسودات معطلة، دون باقات أو أسعار؟')))return
  lock.current=true;setBusy(true);setMessage('')
  try{
   // Recheck ALL rows, including archived and inactive, just before insertion.
   let all:Existing[]=[]
   for(let offset=0;;offset+=500){const res=await supabase.from('digital_services').select('slug,name,name_ar,name_fr,category').order('id').range(offset,offset+499);if(res.error)throw res.error;all=all.concat(res.data??[]);if((res.data??[]).length<500)break}
   const rows=libraryMissing(all).filter(s=>slugs.includes(s.slug)).map(s=>({slug:s.slug,name:s.name,name_fr:s.name,name_ar:s.name,category:categories.find(c=>c[0]===s.category)?.[2]??s.category,availability:'coming_soon',active:false,sort_order:9000}))
   if(!rows.length){setMessage(tr('Ces services existent déjà.','هذه الخدمات موجودة مسبقًا.'));await onCreated();return}
   // One atomic insert. No upsert, and no overwriting an existing service.
   const {data,error}=await supabase.from('digital_services').insert(rows).select('slug,name,name_fr,name_ar,category')
   if(error||!data||data.length!==rows.length)throw error??Error('CREATE_NOT_CONFIRMED')
   setAdded(prev=>[...prev,...data]);setMessage(tr(`✓ ${data.length} brouillon(s) créé(s).`,`✓ تم إنشاء ${data.length} خدمة كمسودة.`));await onCreated()
  }catch(e){setMessage(tr('Création non confirmée : ','لم يتأكد الإنشاء: ')+String((e as {message?:string})?.message??e))}
  finally{lock.current=false;setBusy(false)}
 }
 return <details className="rounded-2xl border border-slate-200 bg-white p-4 dark:bg-slate-900 dark:border-slate-700"><summary className="cursor-pointer font-bold">{tr('Bibliothèque de services','مكتبة الخدمات')} · {missing.length}</summary>
 <p className="mt-2 text-sm text-slate-500">{tr('Services à ajouter. Ils restent invisibles jusqu’à leur activation avec un forfait valide.','الخدمات الجاهزة للإضافة. تبقى مخفية حتى تفعيلها مع باقة صالحة.')}</p>
 <div className="mt-3 grid gap-2 sm:grid-cols-2"><input aria-label={tr('Rechercher','بحث')} value={q} onChange={e=>setQ(e.target.value)} placeholder={tr('Rechercher un service…','ابحث عن خدمة…')} className="w-full rounded-xl border bg-transparent p-3"/><select aria-label={tr('Catégorie','التصنيف')} className="w-full rounded-xl border bg-transparent p-3" value={category} onChange={e=>setCategory(e.target.value as Category|'')}><option value="">{tr('Toutes les catégories','جميع التصنيفات')}</option>{categories.map(c=><option key={c[0]} value={c[0]}>{ar?c[1]:c[2]}</option>)}</select></div>
 <button type="button" disabled={disabled||busy||!filtered.length} onClick={()=>void create(filtered.map(x=>x.slug))} className="mt-3 rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white disabled:opacity-50">{busy?tr('Création…','جارٍ الإنشاء…'):tr('Ajouter les résultats','إضافة النتائج')} ({filtered.length})</button>
 {message&&<p className="mt-2 break-words text-sm" role="status">{message}</p>}
 <div className="mt-3 max-h-72 divide-y overflow-y-auto">{filtered.map(s=><div key={s.slug} className="flex items-center justify-between gap-2 py-2"><span className="text-sm font-semibold">{s.name}</span><button type="button" disabled={disabled||busy} className="rounded-lg border px-3 py-2 text-sm font-bold text-blue-500 disabled:opacity-50" onClick={()=>void create([s.slug])}>{tr('Ajouter','إضافة')}</button></div>)}</div>
 {!filtered.length&&<p className="mt-3 text-sm opacity-70">{tr('Aucun service manquant dans cette sélection.','لا توجد خدمات ناقصة ضمن هذا الاختيار.')}</p>}
 </details>
}
