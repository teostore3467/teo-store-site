import type { DigitalPlanItem } from '../components/TeoPlanCover'
import { normalize, serviceArt, serviceCategory } from '../../home/pages/premiumCatalog'
import { getLocalizedGroupName, getLocalizedPlanLabel } from '../data/serviceCatalogTranslations'
import { durationText, westernDigits } from './planDuration'
import type { FlashOffer } from './useFlashOffers'

export const normalizePlanSearch=(value:string)=>normalize(westernDigits(value))
export function indexedPlan(item:DigitalPlanItem){
 const {service,group,plan}=item
 return {item,category:serviceCategory(service),text:normalizePlanSearch([
  service.slug,service.name,service.name_ar,service.name_fr,serviceArt(service)?.[2],
  group.name,group.name_ar,group.name_fr,group.shortName,group.short_name_ar,group.short_name_fr,
  plan.label,plan.label_ar,plan.label_fr,
  getLocalizedGroupName(group,'ar'),getLocalizedGroupName(group,'fr'),
  getLocalizedPlanLabel(plan,'ar'),getLocalizedPlanLabel(plan,'fr'),
  durationText(plan,'ar'),durationText(plan,'fr')
 ].filter(Boolean).join(' '))}
}
export function effectivePlanPrice(item:DigitalPlanItem,offers:Record<string,FlashOffer>){
 const plan=item.plan
 const offer=plan.databaseId?offers[plan.databaseId]:undefined
 return offer?.original_price===plan.price?offer.flash_price:plan.price
}
