// TEO_SERVICE_HEADER_LOGO_V5
import type { ReactNode } from 'react'
import type { PublicServiceCatalogItem } from '../data/supabaseServiceCatalog'
import { localBrandPng } from './ServiceBrandFallback'
import GiftRegionFlag from './GiftRegionFlag'
import { serviceGiftRegion } from '../utils/giftCardRegion'
import './offerHeadingLogo.css'

type Props = { service: PublicServiceCatalogItem; children: ReactNode }

// The offer header has its own fixed-size tile. Use the same verified
// monochrome assets as the working plan cards; do not depend on an empty
// service.image_url or on the asynchronous logo lookup for these brands.
export default function OfferHeadingLogo({service,children}:Props) {
  const src=localBrandPng(service.slug,[service.name,service.name_fr,service.name_ar].filter(Boolean).join(' '))
  if(!src)return <>{children}</>
  return <div className="teo-offer-heading-brand" aria-hidden="true">
    <img className="teo-offer-heading-brand-mark" src={src} alt="" width={400} height={400} loading="eager" decoding="async" draggable={false}/>
    <GiftRegionFlag region={serviceGiftRegion(service)}/>
  </div>
}
