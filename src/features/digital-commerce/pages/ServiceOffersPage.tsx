// TEO_SERVICE_HEADER_LOGO_V5
import OfferHeadingLogo from '../components/OfferHeadingLogo'
// TEO_INDEPENDENT_REGIONS_V3
import GiftRegionFlag from '../components/GiftRegionFlag'
import { regionalServiceName, serviceGiftRegion } from '../utils/giftCardRegion'
import { flattenDigitalPlans } from '../components/TeoPlanCover'
import CompactPlanCard from '../components/CompactPlanCard'
import { useFlashOffers } from '../utils/useFlashOffers'
import { useMemo, useState } from 'react'
import { Link, useParams, useNavigate, useLocation } from 'react-router-dom'
import ServiceLogo from '../components/ServiceLogo'
import '../../home/pages/premium.css'
import { publicServices, serviceFamilyKey, serviceArt } from '../../home/pages/premiumCatalog'
import Container from '../../../components/layout/Container'
import { useLanguage } from '../../../i18n/LanguageContext'
import type { PublicServiceCatalogItem } from '../data/supabaseServiceCatalog'
import {useLiveCatalog} from '../utils/useLiveCatalog'
import {getLocalizedServiceName,getLocalizedCategory,getLocalizedGroupName,getLocalizedPlanLabel} from '../data/serviceCatalogTranslations'

type Filters={query:string;sort:string;variant:string}
const initial:Filters={query:'',sort:'default',variant:'all'}
const filtersByEntry=new Map<string,Filters>()
function readFilters(key:string):Filters{
 const cached=filtersByEntry.get(key)
 if(cached)return cached
 try{
  const value=JSON.parse(sessionStorage.getItem('teo-offer-filters:'+key)||'null')
  if(value&&typeof value.query==='string'&&['default','asc','desc'].includes(value.sort)&&typeof value.variant==='string')return value
 }catch{}
 return initial
}
function saveFilters(key:string,value:Filters){
 filtersByEntry.delete(key);filtersByEntry.set(key,value)
 if(filtersByEntry.size>40){const first=filtersByEntry.keys().next().value;if(first!==undefined)filtersByEntry.delete(first)}
 try{
  const index='teo-offer-filter-index'
  const old:unknown=JSON.parse(sessionStorage.getItem(index)||'[]')
  const keys=Array.isArray(old)?old.filter((v):v is string=>typeof v==='string'&&v!==key):[]
  keys.push(key)
  while(keys.length>40)sessionStorage.removeItem('teo-offer-filters:'+keys.shift())
  sessionStorage.setItem('teo-offer-filters:'+key,JSON.stringify(value))
  sessionStorage.setItem(index,JSON.stringify(keys))
 }catch{}
}
export default function ServiceOffersPage(){
 const location=useLocation()
 return <ServiceOffersContent key={location.key}/>
}
function ServiceOffersContent() {
  const {productSlug} = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const {language} = useLanguage()
  const ar=language==='ar'
  const tr=(fr:string,a:string)=>ar?a:fr
  const {catalog,loading,failed,retry}=useLiveCatalog()
  const grouped=new URLSearchParams(location.search).get('famille')==='1'
  const service=useMemo(()=>catalog.find(s=>s.slug.toLowerCase()===(productSlug??'').trim().toLowerCase())??null,[catalog,productSlug])
  const members=useMemo(()=>service?(grouped?publicServices(catalog).filter(s=>serviceFamilyKey(s)===serviceFamilyKey(service)):[service]):[],[catalog,service,grouped])
  const [filters,setFilters]=useState(()=>readFilters(location.key))
  const {query,sort}=filters
  const variant=members.some(s=>s.slug===filters.variant)?filters.variant:'all'
  const updateFilters=(update:Partial<Filters>)=>{const next={...filters,...update};setFilters(next);saveFilters(location.key,next)}
  const setVariant=(value:string)=>updateFilters({variant:value})
  const setQuery=(value:string)=>updateFilters({query:value})
  const setSort=(value:string)=>updateFilters({sort:value})
  const normalize=(v:string)=>v.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f\u064b-\u065f]/g,'').replace(/[أإآ]/g,'ا').trim()
  const {offers:flashOffers}=useFlashOffers(members.flatMap(s=>s.groups.flatMap(g=>g.plans.map(p=>p.databaseId))))
  const effective=(p:PublicServiceCatalogItem['groups'][number]['plans'][number])=> p.databaseId && flashOffers[p.databaseId]?.original_price===p.price ? flashOffers[p.databaseId].flash_price : p.price
  const visible=flattenDigitalPlans(members.filter(s=>variant==='all'||s.slug===variant)).filter(({service,group,plan})=>normalize([service.name,service.name_ar,service.name_fr,group.name,group.name_ar,group.name_fr,plan.label,plan.label_ar,plan.label_fr,getLocalizedGroupName(group,language),getLocalizedPlanLabel(plan,language)].filter(Boolean).join(' ')).includes(normalize(query))).sort((a,b)=>sort==='asc'?effective(a.plan)-effective(b.plan):sort==='desc'?effective(b.plan)-effective(a.plan):0)

  return <main dir={ar?'rtl':'ltr'} className="teo-offers-page"><Container>
    <Link to="/services-numeriques" onClick={e=>{if(location.state?.teoCatalogBack&&!e.metaKey&&!e.ctrlKey&&!e.shiftKey&&!e.altKey){e.preventDefault();navigate(-1)}}} className="text-sm font-bold text-blue-600">{tr('← Tous les services','جميع الخدمات →')}</Link>
    {loading?<p className="py-12 text-slate-500">{tr('Chargement…','جارٍ التحميل…')}</p>:!service?<div className="py-12 text-slate-500">{failed?tr('Impossible de charger le service.','تعذر تحميل الخدمة.'):tr('Service indisponible','الخدمة غير متوفرة')}{failed&&<button type="button" onClick={()=>void retry()} className="ms-3 text-blue-600 font-bold">{tr('Réessayer','إعادة المحاولة')}</button>}</div>:<>
      <header className="teo-offers-heading my-5 flex items-center gap-4 p-5"><OfferHeadingLogo service={service}><div className="flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-xl bg-[#192638] text-2xl font-bold text-white teo-gift-region-heading"><ServiceLogo serviceSlug={service.slug} fallbackUrl={service.image_url} fallback={service.name.slice(0,1)} coverMode adaptiveTone headingTone/><GiftRegionFlag region={serviceGiftRegion(service)}/></div></OfferHeadingLogo><div><p className="text-xs font-bold text-blue-600">{getLocalizedCategory(service.category,language,service)}</p><h1 className="text-2xl font-black text-slate-950 dark:text-white">{regionalServiceName(service,grouped?serviceArt(service)?.[2]??getLocalizedServiceName(service,language):getLocalizedServiceName(service,language),language)}</h1><p className="text-sm text-slate-500">{tr('Choisissez votre produit','اختر المنتج المناسب')}</p></div></header>
      {members.length>1&&<div className="teo-offers-variant-tabs" aria-label={tr('Versions disponibles','النسخ المتوفرة')}><button type="button" aria-pressed={variant==='all'} onClick={()=>setVariant('all')}>{tr('Toutes les versions','كل النسخ')}</button>{members.map(s=><button type="button" key={s.slug} aria-pressed={variant===s.slug} onClick={()=>setVariant(s.slug)}>{getLocalizedServiceName(s,language)}</button>)}</div>}
      <p className="teo-offers-count">{visible.length} {ar?'منتج':visible.length===1?'produit':'produits'}</p>
      <div className="teo-offers-toolbar mb-5 flex flex-wrap gap-3"><input className="teo-offers-field min-w-0 flex-1" type="search" aria-label={tr('Rechercher un produit','البحث عن منتج')} value={query} onChange={e=>setQuery(e.target.value)} placeholder={tr('Rechercher un produit…','ابحث عن منتج…')}/><select className="teo-offers-field" aria-label={tr('Trier les produits','ترتيب المنتجات')} value={sort} onChange={e=>setSort(e.target.value)}><option value="default">{tr('Ordre par défaut','الترتيب الافتراضي')}</option><option value="asc">{tr('Prix croissant','السعر تصاعديًا')}</option><option value="desc">{tr('Prix décroissant','السعر تنازليًا')}</option></select></div>
      {visible.length===0?<p className="py-10 text-slate-500">{tr('Aucun produit disponible actuellement.','لا توجد منتجات حاليًا.')}</p>:<>{members.length>1&&variant==='all'?members.map(s=>{const items=visible.filter(item=>item.service.slug===s.slug);return items.length>0&&<section key={s.slug}><h2 className="teo-offers-variant-title">{getLocalizedServiceName(s,language)}</h2><div className="teo-compact-plan-grid">{items.map(item=><CompactPlanCard key={item.plan.databaseId??`${item.group.id}:${item.plan.id}`} item={item} price={effective(item.plan)} oldPrice={effective(item.plan)<item.plan.price?item.plan.price:item.plan.old_price}/>)}</div></section>}):<div className="teo-compact-plan-grid">{visible.map(item=><CompactPlanCard key={item.plan.databaseId??`${item.group.id}:${item.plan.id}`} item={item} price={effective(item.plan)} oldPrice={effective(item.plan)<item.plan.price?item.plan.price:item.plan.old_price}/>)}</div>}</>}
    </>}
  </Container></main>
}
