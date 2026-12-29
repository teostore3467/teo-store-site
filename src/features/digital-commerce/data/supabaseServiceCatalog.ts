import { isRetiredService } from '../../home/pages/premiumCatalog'
import { supabase } from '../../../lib/supabase'

import {
  type ServiceCatalogItem,
  type ServiceGroup,
  type ServicePlan,
} from './serviceCatalog'

import type {
  ServiceFulfillmentConfig,
} from '../types/serviceFulfillment'

export type PublicServicePlan = ServicePlan & {
  image_url?: string | null
  databaseId?: string
  description_ar?: string | null
  description_fr?: string | null
  instructions_ar?: string | null
  instructions_fr?: string | null
  delivery_minutes?: number | null
  warranty_days?: number | null
  warranty_full_subscription?: boolean | null
  validity_days?: number | null
}

export type PublicServiceGroup = Omit<ServiceGroup, 'plans'> & {
  databaseId?: string
  plans: PublicServicePlan[]
}

export type PublicServiceCatalogItem = Omit<ServiceCatalogItem, 'groups'> & {
  databaseId?: string
  groups: PublicServiceGroup[]
  instructions_ar?: string | null
  instructions_fr?: string | null
  description_ar?: string | null
  description_fr?: string | null
  delivery_minutes?: number | null
  warranty_days?: number | null
  warranty_full_subscription?: boolean | null
  validity_days?: number | null
}

type ServiceRow = {
  instructions_ar: string | null
  instructions_fr: string | null
  id: string
  slug: string
  name_ar: string | null
  name_fr: string | null
  image_url: string | null
  name: string
  category: string
  availability: ServiceCatalogItem['availability']
  description: string | null
  description_ar: string | null
  description_fr: string | null
  delivery_minutes: number | null
  warranty_days: number | null
  warranty_full_subscription: boolean | null
  validity_days: number | null
  sort_order: number
}

type GroupRow = {
  id: string
  service_id: string
  group_key: string
  name_ar: string | null
  name_fr: string | null
  short_name_ar: string | null
  short_name_fr: string | null
  image_url: string | null
  description_ar: string | null
  description_fr: string | null
  instructions_ar: string | null
  instructions_fr: string | null
  description_enabled: boolean | null
  instructions_enabled: boolean | null
  delivery_minutes: number | null
  warranty_days: number | null
  warranty_full_subscription: boolean | null
  validity_days: number | null
  name: string
  short_name: string
  availability: ServiceGroup['availability']
  description: string | null
  fulfillment: ServiceFulfillmentConfig
  sort_order: number
}

type PlanRow = {
  image_url?: string | null
  description_ar?: string | null
  description_fr?: string | null
  instructions_ar?: string | null
  instructions_fr?: string | null
  id: string
  group_id: string
  plan_key: string
  label_ar: string | null
  label_fr: string | null
  old_price: number | string | null
  duration_value: number | null
  duration_unit: string | null
  label: string
  price: number | string
  currency: string
  availability: ServicePlan['availability']
  popular: boolean
  delivery_minutes: number | null
  warranty_days: number | null
  warranty_full_subscription: boolean | null
  validity_days: number | null
  sort_order: number
}

type PublicServiceReviewRpcRow = {
  id: string
  rating: number
  comment: string | null
  created_at: string
}

function mapCatalog(
  services: ServiceRow[],
  groups: GroupRow[],
  plans: PlanRow[],
): PublicServiceCatalogItem[] {
  const plansByGroup = new Map<string, PublicServicePlan[]>()

  for (const plan of plans) {
    const parsedPrice = Number(plan.price)

    if (!Number.isFinite(parsedPrice) || parsedPrice <= 0 || plan.currency !== 'MRU') {
      console.warn('Invalid service plan price:', plan.id)
      continue
    }

    const current = plansByGroup.get(plan.group_id) ?? []

    current.push({
      id: plan.plan_key,
      databaseId: plan.id,
      image_url: plan.image_url,
      description_ar: plan.description_ar,
      description_fr: plan.description_fr,
      instructions_ar: plan.instructions_ar,
      instructions_fr: plan.instructions_fr,

      label: plan.label,
      price: parsedPrice,
      old_price: plan.old_price == null ? null : Number(plan.old_price),
      label_ar: plan.label_ar, label_fr: plan.label_fr,
      duration_value: plan.duration_value, duration_unit: plan.duration_unit,
      currency: 'MRU',
      availability: plan.availability,
      popular: plan.popular,
      delivery_minutes: plan.delivery_minutes,
      warranty_days: plan.warranty_days,
      warranty_full_subscription: plan.warranty_full_subscription,
      validity_days: plan.validity_days,
    })

    plansByGroup.set(plan.group_id, current)
  }

  const groupsByService = new Map<string, PublicServiceGroup[]>()

  for (const group of groups) {
    if (!plansByGroup.get(group.id)?.length) continue
    const current = groupsByService.get(group.service_id) ?? []

    current.push({
      id: group.group_key,
      databaseId: group.id,
      name: group.name,
      shortName: group.short_name,
      name_ar: group.name_ar, name_fr: group.name_fr,
      short_name_ar: group.short_name_ar, short_name_fr: group.short_name_fr,
      image_url: group.image_url, description_ar: group.description_ar, description_fr: group.description_fr,
      instructions_ar: group.instructions_ar, instructions_fr: group.instructions_fr,
      description_enabled: group.description_enabled, instructions_enabled: group.instructions_enabled,
      delivery_minutes: group.delivery_minutes, warranty_days: group.warranty_days,
      warranty_full_subscription: group.warranty_full_subscription, validity_days: group.validity_days,
      availability: group.availability,
      fulfillment: group.fulfillment,
      plans: plansByGroup.get(group.id) ?? [],
      description: group.description ?? undefined,
    })

    groupsByService.set(group.service_id, current)
  }

  return services.filter(service=>groupsByService.get(service.id)?.length).map((service) => ({
    databaseId: service.id,
    slug: service.slug,
    name_ar: service.name_ar, name_fr: service.name_fr, image_url: service.image_url,
    name: service.name,
    category: service.category,
    availability: service.availability,
    description: service.description ?? undefined,
    instructions_ar: service.instructions_ar, instructions_fr: service.instructions_fr,
    description_ar: service.description_ar,
    description_fr: service.description_fr,
    delivery_minutes: service.delivery_minutes,
    warranty_days: service.warranty_days,
    warranty_full_subscription: service.warranty_full_subscription,
    validity_days: service.validity_days,
    groups: groupsByService.get(service.id) ?? [],
  }))
}

let catalogInFlight: Promise<PublicServiceCatalogItem[]> | null = null

export function fetchPublicCatalogStrict(): Promise<PublicServiceCatalogItem[]> {
  if (!catalogInFlight) {
    catalogInFlight = loadPublicServiceCatalog().finally(() => { catalogInFlight = null })
  }
  return catalogInFlight
}

// Preserve the existing contract for the cart and checkout. Browsing uses the
// strict request to distinguish a legitimate empty catalog from a failed fetch.
export function fetchPublicServiceCatalog(): Promise<PublicServiceCatalogItem[]> {
  return fetchPublicCatalogStrict().catch(()=>[])
}

// TEO_SUPPLIER_DISPLAY_V2: deterministic pagination. Never silently truncate a catalogue at 1000 rows.
type CatalogPageResult={data: unknown[] | null; error: {code:string; message:string} | null}
async function readCatalogPages(fetch:(start:number,end:number)=>PromiseLike<CatalogPageResult>):Promise<CatalogPageResult>{
  const data:unknown[]=[]
  const size=200
  for(let start=0;;start+=size){
    const page=await fetch(start,start+size-1)
    if(page.error)return {data:null,error:page.error}
    const batch=page.data??[]
    data.push(...batch)
    if(batch.length<size)return {data,error:null}
  }
}
async function readCatalogChunks(ids:string[],fetch:(ids:string[],start:number,end:number)=>PromiseLike<CatalogPageResult>):Promise<CatalogPageResult>{
  const data:unknown[]=[]
  const unique=[...new Set(ids)]
  const chunks:Array<string[]>=[]
  for(let i=0;i<unique.length;i+=60)chunks.push(unique.slice(i,i+60))
  // Bound the number of simultaneous requests, retaining the existing sort order.
  for(let i=0;i<chunks.length;i+=3){
    const pages=await Promise.all(chunks.slice(i,i+3).map(chunk=>readCatalogPages((start,end)=>fetch(chunk,start,end))))
    for(const page of pages){if(page.error)return {data:null,error:page.error};data.push(...(page.data??[]))}
  }
  data.sort((a,b)=>Number((a as {sort_order?:number}).sort_order??0)-Number((b as {sort_order?:number}).sort_order??0)||String((a as {id?:string}).id??'').localeCompare(String((b as {id?:string}).id??'')))
  return {data,error:null}
}
async function loadPublicServiceCatalog(detailSlug?:string): Promise<PublicServiceCatalogItem[]> {
  try {
    const servicesQuery = () => supabase
      .from('digital_services')
      .select(`
        id,
        slug,
        name_ar, name_fr, image_url,
        name,
        category,
        availability,
        description,
        description_ar,
        description_fr,
        instructions_ar, instructions_fr,
        delivery_minutes,
        warranty_days,
        warranty_full_subscription,
        validity_days,
        sort_order
      `)
      .eq('active', true)
      .is('deleted_at', null)
    const servicesResult = await readCatalogPages((start,end)=>(detailSlug?servicesQuery().eq('slug',detailSlug):servicesQuery()).order('sort_order',{ascending:true}).order('id',{ascending:true}).range(start,end))

    if (servicesResult.error) {
      console.error('Unable to load digital_services:', servicesResult.error)
      throw servicesResult.error
    }

    const services = ((servicesResult.data ?? []) as ServiceRow[]).filter(s=>!isRetiredService(s))

    if (services.length === 0) {
      return []
    }

    const serviceIds = services.map((service) => service.id)

    const groupsResult = await readCatalogChunks(serviceIds,(ids,start,end)=>supabase
      .from('digital_service_groups')
      .select(`
        id,
        service_id,
        group_key,
        name_ar, name_fr, short_name_ar, short_name_fr, image_url,
        description_ar, description_fr, instructions_ar, instructions_fr,
        description_enabled, instructions_enabled, delivery_minutes, warranty_days, warranty_full_subscription, validity_days,
        name,
        short_name,
        availability,
        description,
        fulfillment,
        sort_order
      `)
      .in('service_id', ids)
      .eq('active', true)
      .order('sort_order', { ascending: true }).order('id',{ascending:true}).range(start,end))

    if (groupsResult.error) {
      console.error(
        'Unable to load digital_service_groups:',
        groupsResult.error,
      )
      throw groupsResult.error
    }

    const groups = (groupsResult.data ?? []) as GroupRow[]

    if (groups.length === 0) {
      return mapCatalog(services, [], [])
    }

    const groupIds = groups.map((group) => group.id)

    const queryPlans = (includeImage: boolean) => readCatalogChunks(groupIds,(ids,start,end)=>supabase
      .from('digital_service_plans')
      .select<string>(`
        id,
        group_id,
        plan_key,
        ${includeImage ? "image_url," : ""}
        label_ar, label_fr, old_price, duration_value, duration_unit,
        description_ar, description_fr, instructions_ar, instructions_fr,
        label,
        price,
        currency,
        availability,
        popular,
        delivery_minutes,
        warranty_days,
        warranty_full_subscription,
        validity_days,
        sort_order
      `)
      .in('group_id', ids)
      .eq('active', true)
      .order('sort_order', { ascending: true }).order('id',{ascending:true}).range(start,end))

    let plansResult = await queryPlans(true)
    if (plansResult.error && ["42703","PGRST204"].includes(plansResult.error.code) && plansResult.error.message.includes("image_url")) plansResult = await queryPlans(false)
    if (plansResult.error) {
      console.error(
        'Unable to load digital_service_plans:',
        plansResult.error,
      )
      throw plansResult.error
    }

    const plans = (plansResult.data ?? []) as unknown as PlanRow[]

    return mapCatalog(services, groups, plans)
  } catch (error) {
    console.error('Unable to load public service catalog:', error)
    throw error
  }
}

export async function fetchPublicServiceBySlug(
  slug: string,
): Promise<PublicServiceCatalogItem | null> {
  const normalizedSlug = slug.trim().toLowerCase()

  if (!normalizedSlug) {
    return null
  }

  const catalog = await fetchPublicServiceCatalog()

  return (
    catalog.find(
      (service) => service.slug.trim().toLowerCase() === normalizedSlug,
    ) ?? null
  )
}

export type DigitalServiceReview = {
  id: string
  rating: number
  comment: string | null
  created_at: string
}

export async function fetchPublicServiceReviews(
  serviceSlug: string,
): Promise<DigitalServiceReview[]> {
  try {
    const normalizedSlug = serviceSlug.trim().toLowerCase()

    if (!normalizedSlug) {
      return []
    }

    const { data, error } = await supabase.rpc(
      'get_public_service_reviews',
      {
        p_service_slug: normalizedSlug,
        p_limit: 50,
      },
    )

    if (error) {
      console.error('Unable to load digital service reviews:', error)
      return []
    }

    const rows = (data ?? []) as PublicServiceReviewRpcRow[]

    return rows
      .map(
        (review): DigitalServiceReview => ({
          id: review.id,
          rating: Number(review.rating),
          comment: review.comment ?? null,
          created_at: review.created_at,
        }),
      )
      .filter(
        (review) =>
          Number.isFinite(review.rating) &&
          review.rating >= 1 &&
          review.rating <= 5,
      )
  } catch (error) {
    console.error('Unable to load digital service reviews:', error)
    return []
  }
}
// TEO_DETAIL_SCOPED_V3 — fresh request scoped to one service; deduplicates concurrent detail mounts.
const detailRequests=new Map<string,Promise<PublicServiceCatalogItem|null>>()
export function fetchPublicServiceForDetails(slug:string):Promise<PublicServiceCatalogItem|null>{
 const exact=slug.trim()
 if(!exact)return Promise.resolve(null)
 const running=detailRequests.get(exact)
 if(running)return running
 const existing=catalogInFlight
 const pending=(existing??loadPublicServiceCatalog(exact)).then(items=>items.find(s=>s.slug.trim().toLowerCase()===exact.toLowerCase())??(existing?null:fetchPublicServiceBySlug(exact))).finally(()=>{detailRequests.delete(exact)})
 detailRequests.set(exact,pending)
 return pending
}
