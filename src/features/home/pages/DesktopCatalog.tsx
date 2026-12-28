import { useMemo, useState, useSyncExternalStore } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useLanguage } from '../../../i18n/LanguageContext'
import { flattenDigitalPlans, type DigitalPlanItem } from '../../digital-commerce/components/TeoPlanCover'
import CompactPlanCard from '../../digital-commerce/components/CompactPlanCard'
import { indexedPlan, effectivePlanPrice, normalizePlanSearch } from '../../digital-commerce/utils/compactPlanFilter'
import { useFlashOffers } from '../../digital-commerce/utils/useFlashOffers'
import { favoritePlanKey } from '../favorites/favoritePlanKey'
import { categories, popularServices, publicServices, type Service } from './premiumCatalog'
import { subcategories, type Category } from './categoryTaxonomy'
import ContinuousServiceRow from './ContinuousServiceRow'
import './desktopCatalog.css'

const desktopMedia = '(min-width: 1024px) and (hover: hover) and (pointer: fine)'
const subscribe = (fn: () => void) => {
 const mq = window.matchMedia(desktopMedia)
 mq.addEventListener('change', fn)
 return () => mq.removeEventListener('change', fn)
}
const snapshot = () => typeof window !== 'undefined' && window.matchMedia(desktopMedia).matches
export function useDesktopStore() { return useSyncExternalStore(subscribe, snapshot, () => false) }

type Props = {
 catalog: readonly Service[]
 selected: string
 query: string
 loading: boolean
 failed: boolean
 retry: () => unknown
 onCategory: (key: string) => void
}
const order = ['gaming','gift-cards','streaming','social','ai','creative','productivity','cloud','development','education','security','software','other']
const ordered = [...categories].sort((a,b)=>order.indexOf(a[0])-order.indexOf(b[0]))

export default function DesktopCatalog({catalog,selected,query,loading,failed,retry,onCategory}: Props) {
 const {language}=useLanguage()
 const ar=language==='ar'
 const tr=(fr:string,a:string)=>ar?a:fr
 const [params,setParams]=useSearchParams()
 const [grid,setGrid]=useState(false)
 const services=useMemo(()=>publicServices(catalog),[catalog])
 const items=useMemo(()=>{
  const unique=new Map<string,DigitalPlanItem>()
  for(const item of flattenDigitalPlans(services)) {
   const key=favoritePlanKey(item)
   if(!unique.has(key)&&Number.isFinite(item.plan.price)&&item.plan.price>0)unique.set(key,item)
  }
  return [...unique.values()]
 },[services])
 const index=useMemo(()=>items.map(indexedPlan),[items])
 const popular=useMemo(()=>popularServices(services),[services])
 const popularSlugs=useMemo(()=>new Set(popular.items.map(s=>s.slug)),[popular])
 const featured=useMemo(()=>index.filter(row=>popular.marked?!!row.item.plan.popular:popularSlugs.has(row.item.service.slug)).map(row=>row.item),[index,popular.marked,popularSlugs])
 const byCategory=useMemo(()=>{
  const map=new Map<string,DigitalPlanItem[]>()
  for(const row of index){const existing=map.get(row.category);if(existing)existing.push(row.item);else map.set(row.category,[row.item])}
  return map
 },[index])
 const ids=useMemo(()=>items.map(item=>item.plan.databaseId),[items])
 const {offers}=useFlashOffers(ids)
 const words=useMemo(()=>normalizePlanSearch(query).split(' ').filter(Boolean),[query])
 const matched=useMemo(()=>index.filter(row=>
  (selected==='all'||(selected==='popular'?(popular.marked?!!row.item.plan.popular:popularSlugs.has(row.item.service.slug)):row.category===selected))&&words.every(word=>row.text.includes(word))
 ),[index,selected,popular.marked,popularSlugs,words])
 const subs=useMemo(()=>(subcategories[selected as Category]??[]).map(sub=>({...sub,matches:matched.filter(row=>sub.rx.test(row.text))})).filter(sub=>sub.matches.length>0),[selected,matched])
 const sub=subs.find(s=>s.id===params.get('sub'))
 const showSub=subs.length>1||subs.some(s=>s.matches.length<matched.length)
 const visible=(sub?.matches??matched).map(row=>row.item)
 const setSub=(id:string)=>{const next=new URLSearchParams(params);if(id==='all')next.delete('sub');else next.set('sub',id);setParams(next)}
 const featuredTitle=popular.marked?tr('Les plus demandés','الأكثر طلبًا'):tr('À découvrir','باقات مختارة')
 const sectionTitle=selected==='popular'?featuredTitle:categories.find(c=>c[0]===selected)?.[ar?1:2]??tr('Tous les forfaits','جميع الباقات')
 const all=selected==='all'&&!query
 const render=(item:DigitalPlanItem)=>{
  const price=effectivePlanPrice(item,offers)
  return <CompactPlanCard key={favoritePlanKey(item)} item={item} price={price} oldPrice={price<item.plan.price?item.plan.price:item.plan.old_price}/>
 }
 const sections=[...(featured.length?[{id:'popular',title:featuredTitle,items:featured}]:[]),...ordered.map(([id,a,f])=>({id,title:ar?a:f,items:byCategory.get(id)??[]})).filter(row=>row.items.length)]
 // Do not hide a public plan if a future category has not yet been added to the UI.
 const known=new Set<string>(ordered.map(([id])=>id))
 const other=index.filter(row=>!known.has(row.category)).map(row=>row.item)
 const rows=other.length?[...sections,{id:'other-unclassified',title:tr('Autres forfaits','باقات أخرى'),items:other}]:sections
 let movingIndex=0
 return <div className="teo-desktop-store" dir={ar?'rtl':'ltr'}>
  <header className="teo-desktop-toolbar">
   <div><h1>{query?tr('Résultats de recherche','نتائج البحث'):all?tr('Tous les forfaits','جميع الباقات'):sectionTitle}</h1><p role="status">{loading&&!items.length?tr('Chargement…','جارٍ التحميل…'):`${all?items.length:visible.length} ${tr('forfaits','باقة')}`}</p></div>
   {all&&items.length>0&&<div className="teo-desktop-views" role="group" aria-label={tr('Mode d’affichage','طريقة العرض')}>
    <button type="button" aria-pressed={!grid} onClick={()=>setGrid(false)}>{tr('Défilement','عرض متحرك')}</button>
    <button type="button" aria-pressed={grid} onClick={()=>setGrid(true)}>{tr('Grille','شبكة')}</button>
   </div>}
  </header>
  {failed&&<div className="teo-desktop-status" role="alert">{tr('Impossible de mettre à jour le catalogue.','تعذر تحديث الكتالوج.')} <button type="button" onClick={()=>void retry()}>{tr('Réessayer','إعادة المحاولة')}</button></div>}
  {loading&&!items.length?<div className="teo-compact-plan-grid" aria-hidden="true">{Array.from({length:6},(_,i)=><div className="teo-compact-skeleton" key={i}><span/><div/><div/></div>)}</div>:
   all&&!grid&&items.length?rows.map(row=><section className="teo-desktop-section" key={row.id}>
    <ContinuousServiceRow items={row.items} itemKey={favoritePlanKey} renderCard={render} rtl={ar} reverse={row.items.length>=3?movingIndex++%2===1:false} label={row.title} action={row.id==='other-unclassified'?undefined:<button type="button" onClick={()=>onCategory(row.id)}>{tr('Voir tout','عرض الكل')} <span aria-hidden="true">{ar?'‹':'›'}</span></button>}/>
   </section>):
   <>
    {!all&&selected!=='popular'&&showSub&&<div className="teo-desktop-views teo-desktop-subfilters" role="group" aria-label={tr('Sous-catégories','التصنيفات الفرعية')}><button type="button" aria-pressed={!sub} onClick={()=>setSub('all')}>{tr('Tout','الكل')}</button>{subs.map(s=><button type="button" key={s.id} aria-pressed={sub?.id===s.id} onClick={()=>setSub(s.id)}>{ar?s.ar:s.fr}</button>)}</div>}
    {visible.length>0?<div className="teo-compact-plan-grid">{visible.map(render)}</div>:!failed&&<div className="teo-desktop-status">{tr('Aucun forfait trouvé.','لا توجد باقات مطابقة.')} {selected!=='all'&&<button type="button" onClick={()=>onCategory('all')}>{tr('Voir tous les forfaits','جميع الباقات')}</button>} {query&&<Link to={'/demande-service?name='+encodeURIComponent(query.slice(0,100))}>{tr('Demander ce service','اطلب توفير الخدمة')}</Link>}</div>}
   </>}
 </div>
}
