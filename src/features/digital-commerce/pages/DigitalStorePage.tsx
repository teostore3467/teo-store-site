// TEO_MIXED_CATALOG_V1
import { useMemo } from 'react'
import { interleavePlanFamilies } from '../utils/interleavePlanFamilies'
import { Link, useSearchParams } from 'react-router-dom'
import { useLanguage } from '../../../i18n/LanguageContext'
import Container from '../../../components/layout/Container'
import { categories, publicServices, popularServices, serviceFamilyKey } from '../../home/pages/premiumCatalog'
import { favoritePlanKey } from '../../home/favorites/favoritePlanKey'
import { useLiveCatalog } from '../utils/useLiveCatalog'
import { useFlashOffers } from '../utils/useFlashOffers'
import { flattenDigitalPlans } from '../components/TeoPlanCover'
import CompactPlanCard from '../components/CompactPlanCard'
import { effectivePlanPrice, indexedPlan, normalizePlanSearch } from '../utils/compactPlanFilter'

import {categoryAlias} from '../../home/pages/categoryTaxonomy'

export default function DigitalStorePage(){
 const {language}=useLanguage(),ar=language==='ar',tr=(fr:string,a:string)=>ar?a:fr
 const [params,setParams]=useSearchParams()
 const {catalog,loading,failed,retry}=useLiveCatalog()
 const services=useMemo(()=>publicServices(catalog),[catalog])
 const items=useMemo(()=>flattenDigitalPlans(services),[services])
 const index=useMemo(()=>items.map(indexedPlan),[items])
 const popular=useMemo(()=>popularServices(services),[services])
 const popularSlugs=useMemo(()=>new Set(popular.items.map(s=>s.slug)),[popular])
 const raw=params.get('category')??'all'
 const requested=categoryAlias(raw)
 const category=requested==='popular'||categories.some(c=>c[0]===requested)?requested:'all'
 const q=params.get('q')??''
 const rawSort=params.get('sort')
 const sort=rawSort==='asc'||rawSort==='desc'?rawSort:'default'
 const words=useMemo(()=>normalizePlanSearch(q).split(' ').filter(Boolean),[q])
 const matched=useMemo(()=>index.filter(row=>
  (category==='all'||(category==='popular'?(popular.marked?!!row.item.plan.popular:popularSlugs.has(row.item.service.slug)):row.category===category))
  &&words.every(word=>row.text.includes(word))
 ).map(row=>row.item),[index,category,popular.marked,popularSlugs,words])
 // Use the existing purchasing-approved flash offer feed, never a preview price.
 const {offers}=useFlashOffers(items.map(item=>item.plan.databaseId))
 const mixed=useMemo(()=>category==='all'&&!q.trim()?interleavePlanFamilies(matched,item=>serviceFamilyKey(item.service)):matched,[matched,category,q])
 const visible=sort==='default'?mixed:[...matched].sort((a,b)=>(sort==='asc'?1:-1)*(effectivePlanPrice(a,offers)-effectivePlanPrice(b,offers)))
 const update=(key:string,value:string,defaultValue:string)=>{
  const next=new URLSearchParams(params)
  if(value===defaultValue)next.delete(key);else next.set(key,value)
  setParams(next)
  window.scrollTo({top:0,behavior:'instant'})
 }
 const filters=[['all','Tout','الكل'],['popular','Populaires','الأكثر طلبًا'],...categories.filter(([id])=>index.some(row=>row.category===id)||category===id||loading).map(([id,a,fr])=>[id,fr,a])]
 return <main dir={ar?'rtl':'ltr'} className="teo-compact-catalog">
  <Container>
   <header className="teo-compact-catalog-heading"><h1>{tr('Tous les forfaits','جميع الباقات')}</h1></header>
   <nav className="teo-compact-catalog-filters" aria-label={tr('Catégories','الفئات')}>
    {filters.map(([id,fr,a])=><button key={id} type="button" aria-pressed={category===id} onClick={()=>update('category',id,'all')}>{tr(fr,a)}</button>)}
   </nav>
   {q&&<div className="teo-compact-catalog-query"><span>{tr('Recherche : ','البحث: ')}<bdi>{q}</bdi></span><button type="button" onClick={()=>update('q','','')}>{tr('Effacer','مسح')}</button></div>}
   <div className="teo-compact-catalog-toolbar">
    <p role="status" aria-live="polite">{loading?tr('Chargement…','جارٍ التحميل…'):failed&&!items.length?tr('Catalogue indisponible','الكتالوج غير متاح'):`${visible.length} ${tr(visible.length===1?'forfait':'forfaits','باقة')}`}</p>
    <select aria-label={tr('Trier les forfaits','ترتيب الباقات')} value={sort} onChange={e=>update('sort',e.target.value,'default')}>
     <option value="default">{tr('Ordre par défaut','الترتيب الافتراضي')}</option>
     <option value="asc">{tr('Prix croissant','السعر تصاعديًا')}</option>
     <option value="desc">{tr('Prix décroissant','السعر تنازليًا')}</option>
    </select>
   </div>
   {failed&&<div role="alert" className="teo-compact-catalog-feedback">{tr('Impossible de mettre à jour le catalogue.','تعذر تحديث الكتالوج.')} <button type="button" onClick={()=>void retry()}>{tr('Réessayer','إعادة المحاولة')}</button></div>}
   {loading&&!items.length?<div className="teo-compact-plan-grid" aria-hidden="true">{Array.from({length:8},(_,i)=><div key={i} className="teo-compact-skeleton"><span/><div/><div/></div>)}</div>:
    visible.length>0?<div className="teo-compact-plan-grid">{visible.map(item=>{
      const price=effectivePlanPrice(item,offers)
      return <CompactPlanCard key={favoritePlanKey(item)} item={item} price={price} oldPrice={price<item.plan.price?item.plan.price:item.plan.old_price}/>
    })}</div>:!failed?<div className="teo-compact-catalog-feedback teo-compact-catalog-empty">
     <p>{tr('Aucun forfait trouvé.','لا توجد باقات مطابقة.')}</p>
     {(category!=='all'||q)&&<button type="button" onClick={()=>setParams(new URLSearchParams())}>{tr('Voir tous les forfaits','عرض جميع الباقات')}</button>}
     {q&&<Link to={'/demande-service?name='+encodeURIComponent(q.slice(0,100))}>{tr('Demander ce service','اطلب توفير الخدمة')}</Link>}
    </div>:null}
   {!loading&&!failed&&visible.length>0&&category==='all'&&!q&&<div className="teo-compact-catalog-request"><Link to="/demande-service">{tr('Un service introuvable ? Demandez-le','لم تجد الخدمة؟ اطلبها')}</Link></div>}
  </Container>
 </main>
}
