import type { DigitalPlanItem } from '../../digital-commerce/components/TeoPlanCover'

export const isPlanFavoriteKey = (key: string) => key.startsWith('plan:v1:')
export function favoritePlanKey({service,group,plan}: DigitalPlanItem): string {
 return 'plan:v1:'+(plan.databaseId?'db:'+encodeURIComponent(plan.databaseId):'catalog:'+JSON.stringify([service.slug,group.id,plan.id]))
}
