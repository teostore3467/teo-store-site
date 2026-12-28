// TEO_REGION_EMBLEM_V2
import GiftRegionFlag from '../../digital-commerce/components/GiftRegionFlag'
import { serviceGiftRegion } from '../../digital-commerce/utils/giftCardRegion'
import type { CSSProperties } from 'react'
import { serviceArt, type Service } from './premiumCatalog'
import ServiceLogo from '../../digital-commerce/components/ServiceLogo'
import { palette } from '../../digital-commerce/components/coverPalette'
import '../../digital-commerce/components/plan-logo-theme.css'
import './PremiumServiceArt.css'

// A service is not a package: use the original visual language without
// any duration, invented price, stock or purchase action on the homepage.
export default function PremiumServiceArt({ service }: { service: Service; eager?: boolean }) {
  const brand = serviceArt(service)
  const name = brand?.[2] ?? service.name_fr ?? service.name
  const [start, end] = palette(brand?.[0] ?? service.slug, brand?.[0] ?? service.databaseId ?? service.slug)
  return <div className="teo-premium-art teo-service-cover" data-brand={brand?.[0]} aria-hidden="true">
    <div className="teo-plan-cover teo-service-cover-inner" style={{ '--teo-plan-start': start, '--teo-plan-end': end } as CSSProperties}>
      <span className="teo-service-cover-curve" data-teo-plan-decoration />
      <span className="teo-service-cover-curve teo-service-cover-curve-inner" data-teo-plan-decoration />
      <span className="teo-service-cover-logo">
        <ServiceLogo serviceSlug={service.slug} fallbackUrl={service.image_url} fallback={name} coverMode adaptiveTone /><GiftRegionFlag region={serviceGiftRegion(service)}/>
      </span>
    </div>
  </div>
}
