// TEO_REGION_EMBLEM_V2
import GiftRegionFlag from './GiftRegionFlag'
import { giftCardRegion, giftRegionName } from '../utils/giftCardRegion'
import { memo, useState, type CSSProperties } from 'react'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../../i18n/LanguageContext'
import FavoritePlanButton from '../../home/favorites/FavoritePlanButton'
import { getLocalizedGroupName, getLocalizedPlanLabel, getLocalizedServiceName, getLocalizedFulfillmentLabel } from '../data/serviceCatalogTranslations'
import { coverDuration } from '../utils/planDuration'
import { displayPlanDetail } from '../utils/planBadge'
import { planHref, type DigitalPlanItem } from './TeoPlanCover'
import ServiceLogo from './ServiceLogo'
import { palette } from './coverPalette'
import './plan-logo-theme.css'
import '../../home/favorites/favorites.css'
import './compactPlanCatalog.css'

type Props = { item: DigitalPlanItem; price?: number; oldPrice?: number | null }

function CompactPlanCard({item,price,oldPrice}:Props){
 const {language,currencyLabel}=useLanguage(),ar=language==='ar'
 const {service,group,plan}=item
 const region=giftCardRegion(service,group,plan)
 const [failedImage,setFailedImage]=useState<string|null>(null)
 const custom=plan.image_url
 const showImage=!!custom&&custom!==failedImage&&/^https:\/\//i.test(custom)
 const [start,end]=palette(service.slug,service.databaseId??service.slug)
 const d=coverDuration(plan,language)
 const badge=d.number?[d.number,d.unit].join(' '):''
 const title=getLocalizedGroupName(group,language)
 const rawDetail=displayPlanDetail(plan,language,!!badge)
 const detail=rawDetail&&rawDetail.toLowerCase()!==title.toLowerCase()?rawDetail:''
 const method=getLocalizedFulfillmentLabel(group.fulfillment.type,language)
 const available=service.availability==='available'&&group.availability==='available'&&plan.availability==='available'
 const status=available?(ar?'متوفر':'Disponible'):(ar?'غير متوفر':'Indisponible')
 const current=price??plan.price
 const old=oldPrice??plan.old_price
 const fullName=[getLocalizedServiceName(service,language),region?giftRegionName(region,language):'',title,getLocalizedPlanLabel(plan,language),badge,method,status,current+' '+currencyLabel].filter(Boolean).join(' · ')
 return <article className="teo-plan-favorite-wrap teo-compact-plan" dir={ar?'rtl':'ltr'}>
  <Link className="teo-compact-plan-link" to={planHref(item)} state={{teoOfferBack:true}} aria-label={fullName}>
   <div className={'teo-compact-plan-media teo-plan-cover'+(showImage?' teo-compact-custom':'')} style={{'--teo-plan-start':start,'--teo-plan-end':end} as CSSProperties}>
    {showImage?<img key={custom} className="teo-compact-plan-image" src={custom!} alt="" loading="lazy" decoding="async" onError={()=>setFailedImage(custom!)}/>:<>
     <span data-teo-plan-decoration className="teo-compact-plan-decoration"/>
     <span data-teo-plan-decoration className="teo-compact-plan-decoration teo-compact-plan-decoration-inner"/>
     <span className="teo-compact-plan-logo"><ServiceLogo serviceSlug={service.slug} fallback={getLocalizedServiceName(service,language).slice(0,2).toUpperCase()} fallbackUrl={service.image_url} coverMode adaptiveTone/><GiftRegionFlag region={region}/></span>
    </>}
    {showImage&&<GiftRegionFlag region={region}/>}
    {badge&&<bdi className="teo-compact-plan-duration">{badge}</bdi>}
   </div>
   <div className="teo-compact-plan-body">
    <h3 title={title}>{title}</h3>
    {detail&&<p className="teo-compact-plan-detail" title={detail}>{detail}</p>}
    {method&&method!==detail&&<p className="teo-compact-plan-method" title={method}>{method}</p>}
    <div className="teo-compact-plan-bottom">
     <span className="teo-compact-plan-status" data-available={available}><i aria-hidden="true"/>{status}</span>
     <div className="teo-compact-plan-price">
      {old!=null&&old>current&&<del><bdi>{old} {currencyLabel}</bdi></del>}
      <strong><bdi>{current} {currencyLabel}</bdi></strong>
     </div>
    </div>
   </div>
  </Link>
  <FavoritePlanButton item={item}/>
 </article>
}

export default memo(CompactPlanCard)
