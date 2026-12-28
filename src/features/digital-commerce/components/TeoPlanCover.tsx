// TEO_REGION_EMBLEM_V2
import GiftRegionFlag from './GiftRegionFlag'
import { giftCardRegion } from '../utils/giftCardRegion'
import FavoritePlanButton from '../../home/favorites/FavoritePlanButton'
import type { PublicServiceCatalogItem, PublicServiceGroup, PublicServicePlan } from '../data/supabaseServiceCatalog'
import { getLocalizedGroupName, getLocalizedPlanLabel, getLocalizedServiceName, getLocalizedFulfillmentLabel } from '../data/serviceCatalogTranslations'
import { Link } from 'react-router-dom'
import ServiceLogo from './ServiceLogo'
import { useState, type CSSProperties } from 'react'
import './plan-logo-theme.css'
import { palette } from './coverPalette'
import { coverDuration, isDurationLabel, westernDigits } from '../utils/planDuration'
export { coverDuration } from '../utils/planDuration'
import { displayPlanDetail, noDurationBadge } from '../utils/planBadge'
import { useLanguage } from '../../../i18n/LanguageContext'

type Lang = 'ar' | 'fr'
export type DigitalPlanItem = {service:PublicServiceCatalogItem;group:PublicServiceGroup;plan:PublicServicePlan}
export function flattenDigitalPlans(catalog:readonly PublicServiceCatalogItem[]):DigitalPlanItem[]{
 return catalog.filter(s=>s.slug!=='esim').flatMap(service=>service.groups.flatMap(group=>group.plans.filter(plan=>Number.isFinite(plan.price)&&plan.price>0).map(plan=>({service,group,plan}))))
}
export function planHref({service,group,plan}:DigitalPlanItem){return `/services-numeriques/${encodeURIComponent(service.slug)}/offre/${encodeURIComponent(group.id)}?plan=${encodeURIComponent(plan.databaseId??plan.id)}`}
function coverName(item:DigitalPlanItem,lang:Lang){
 const {service,group,plan}=item;const name=westernDigits(getLocalizedGroupName(group,lang));
 const account=lang==='ar'?/حساب خاص|حساب شخصي|حساب مشترك|دعوة إلى فريق|دعوة فريق|تفعيل/:/compte priv[ée]|compte personnel|compte partag[ée]|invitation (?:à une |en )?équipe|activation/i;
 const match=name.match(account);
 const stripDuration=(v:string)=>v.replace(/(?:\b\d+\s*(?:jours?|mois|ans?|années?|days?|months?|years?|weeks?|semaines?|hours?|heures?|minutes?)\b|\d+\s*(?:يومًا|يوماً|يوم|أيام|ايام|شهرًا|شهراً|شهر|أشهر|اشهر|سنوات|سنة|أسبوع|أسابيع|ساعة|ساعات|دقيقة|دقائق))/giu,'');
 const clean=stripDuration(name).replace(account,'').replace(/^[–—|·\s-]+|[–—|·\s-]+$/g,'').trim();
 const label=westernDigits(getLocalizedPlanLabel(plan,lang).trim());
 const detail=label&&!isDurationLabel(label)&&!/^(standard|عادي|قياسي)$/i.test(label)?stripDuration(label).replace(/^[–—|·\s-]+|[–—|·\s-]+$/g,'').trim():'';
 return {name:clean||stripDuration(getLocalizedServiceName(service,lang)).trim()||service.slug,type:[...new Set([match?.[0],detail].filter(Boolean))].join(' · ')||getLocalizedFulfillmentLabel(group.fulfillment.type,lang)};
}
export default function TeoPlanCover({item,language}:{item:DigitalPlanItem;language:Lang}){
 const [failedImage,setFailedImage]=useState<string|null>(null)
 const custom=item.plan.image_url
 if(custom&&custom!==failedImage&&/^https:\/\//i.test(custom))return <img key={custom} src={custom} alt="" loading="lazy" decoding="async" onError={()=>setFailedImage(custom)} className="h-full w-full object-contain bg-slate-100 dark:bg-slate-900"/>
 const [start,end]=palette(item.service.slug,item.service.databaseId??item.service.slug);const d=coverDuration(item.plan,language);const title=coverName(item,language);
 return <div aria-hidden="true" dir={language==='ar'?'rtl':'ltr'} className="teo-plan-cover relative h-full w-full overflow-hidden" style={{'--teo-plan-start':start,'--teo-plan-end':end,containerType:'inline-size'} as CSSProperties}>
  <div data-teo-plan-decoration className="pointer-events-none absolute rounded-[12cqw] border" style={{width:'65%',height:'64%',insetInlineEnd:'-32%',top:'-16%'}}/><div data-teo-plan-decoration className="pointer-events-none absolute rounded-[12cqw] border" style={{width:'65%',height:'64%',insetInlineEnd:'-27%',top:'-11%'}}/>
  {d.number?<div className="absolute inset-x-[6%] top-[8%] flex items-center gap-[3cqw] font-black leading-none"><bdi data-teo-plan-badge className="inline-flex items-center justify-center rounded-[3cqw] px-[3cqw] py-[2cqw]" style={{minWidth:'13cqw',minHeight:'13cqw',fontSize:'8cqw',background:d.unit==='MOIS'||d.unit.includes('شهر')?'#713ee5':'#315ff5'}}>{d.number}</bdi><span style={{fontSize:'5.5cqw'}}>{d.unit}</span></div>:<div className="absolute inset-x-[6%] top-[8%] flex items-center font-black leading-none"><bdi data-teo-plan-badge className="inline-flex items-center justify-center rounded-[3cqw] px-[3cqw] py-[2cqw]" style={{minHeight:'13cqw',fontSize:'6.5cqw',background:'#087c57'}}>{noDurationBadge(item)}</bdi></div>}
  <div className="absolute inset-x-[7%] top-[26%] bottom-[6%] flex flex-col items-start justify-center gap-[2cqw]">
   <div className="shrink-0 overflow-hidden rounded-[4cqw] teo-gift-region-cover-logo" style={{width:'24cqw',height:'24cqw',fontSize:'10cqw'}}><ServiceLogo serviceSlug={item.service.slug} fallback={item.service.name.slice(0,2).toUpperCase()} coverMode adaptiveTone/><GiftRegionFlag region={giftCardRegion(item.service,item.group,item.plan)}/></div>
   <div className="max-w-full line-clamp-2 break-words font-black leading-tight [overflow-wrap:anywhere]" style={{fontSize:title.name.length>36?'6.5cqw':title.name.length>24?'8cqw':'10cqw'}}>{title.name}</div>
   <div className="max-w-full line-clamp-2 break-words leading-tight opacity-90 [overflow-wrap:anywhere]" style={{fontSize:'5.5cqw'}}>{title.type}</div>
  </div>
 </div>
}
export function DigitalPlanCard({item,price,oldPrice,className=''}:{item:DigitalPlanItem;price?:number;oldPrice?:number|null;className?:string}){
 const {language,currencyLabel}=useLanguage();const ar=language==='ar';const {service,group,plan}=item;const available=service.availability==='available'&&group.availability==='available'&&plan.availability==='available';const current=price??plan.price;const old=oldPrice??plan.old_price;
 return <div className="teo-plan-favorite-wrap" dir={ar?'rtl':'ltr'}><Link to={planHref(item)} state={{teoOfferBack:true}} dir={ar?'rtl':'ltr'} className={`teo-store-card teo-offer-card group flex min-w-0 flex-col overflow-hidden rounded-2xl border border-[#2a3c58] bg-[#131f33] text-slate-100 transition-colors hover:border-blue-400 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-300 ${className}`}><div className="teo-store-media aspect-[5/4] w-full overflow-hidden"><TeoPlanCover item={item} language={language}/></div><div className="teo-offer-body flex flex-1 flex-col gap-1.5 p-2.5 sm:p-3"><h3 className="teo-offer-name break-words text-sm font-bold leading-snug text-slate-100">{getLocalizedGroupName(group,language)}{displayPlanDetail(plan,language,true)?` · ${displayPlanDetail(plan,language,true)}`:''}</h3><p className="teo-offer-muted text-xs">{getLocalizedFulfillmentLabel(group.fulfillment.type,language)}</p><p className="teo-offer-status text-xs font-bold" data-available={available}>{available?(ar?'متوفر':'Disponible'):(ar?'غير متوفر':'Indisponible')}</p><p className="teo-offer-price font-black text-blue-200">{old!=null&&old>current&&<del className="me-2 text-xs font-normal text-slate-400">{old} {currencyLabel}</del>}<bdi>{current} {currencyLabel}</bdi></p><span className="teo-card-action mt-auto flex items-center justify-between border-t border-white/10 pt-2 text-xs font-bold text-blue-200">{ar?'عرض المنتج':'Voir le produit'}<span>{ar?'←':'→'}</span></span></div></Link><FavoritePlanButton item={item}/></div>
}
