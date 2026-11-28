import type { PublicServiceCatalogItem, PublicServiceGroup, PublicServicePlan } from '../data/supabaseServiceCatalog'
import { getLocalizedPlanLabel } from '../data/serviceCatalogTranslations'
import { coverDuration, isDurationLabel } from './planDuration'

type Item = {service:PublicServiceCatalogItem;group:PublicServiceGroup;plan:PublicServicePlan}
const standard = /^(standard|عادي|قياسي|sans dur[ée]e|بدون مدة)$/iu
export function displayPlanDetail(plan:PublicServicePlan, language:'ar'|'fr', omitDuration=false){
  const label = getLocalizedPlanLabel(plan,language).trim()
  return !label || standard.test(label) || (omitDuration && isDurationLabel(label)) ? '' : label
}
export function noDurationBadge({service,group,plan}:Item):string {
  const title=[group.name,group.name_ar,group.name_fr,group.shortName,group.short_name_ar,group.short_name_fr,group.id,plan.label,plan.label_ar,plan.label_fr].filter(Boolean).join(' ')
  const serviceName=[service.slug,service.name,service.name_ar,service.name_fr].filter(Boolean).join(' ')
  const type=group.fulfillment?.type
  if(/\bCDK\b/i.test(title)) return 'CDK'
  if(type==='player_id_verification') return 'TOP-UP'
  if(/pubg|free[-_ ]?fire|ببجي|فري فاير/i.test(serviceName) && /\bUC\b|diamond|جواهر|جوهرة|recharge/i.test(title)) return 'TOP-UP'
  if(type==='activation_link') return 'LINK'
  if(/\b(?:windows|office)\b/i.test(serviceName) && ['activation_code','activation_code_or_link'].includes(type)) return 'KEY'
  if(/gift[-_ ]?card|carte cadeau|بطاقة هدية|playstation|google[-_ ]?play/i.test(serviceName+' '+title) && ['activation_code','activation_code_or_link'].includes(type)) return 'CODE'
  if(type==='activation_code') return 'CODE'
  if(type==='activation_code_or_link') return 'CODE/LINK'
  if(/\bAPI\b/i.test(title)) return 'API'
  if(/\bcredits?\b|اعتمادات|رصيد/i.test(title)) return 'CREDITS'
  if(type==='account_credentials') return 'ACCOUNT'
  if(type==='customer_email') return 'ACTIVATION'
  if(type==='automatic_chat') return 'SERVICE'
  return 'SERVICE'
}
export function marketingBadge(item:Item, language:'ar'|'fr'){
  const d=coverDuration(item.plan,language)
  return d.number?`${d.number} ${d.unit}`:noDurationBadge(item)
}
