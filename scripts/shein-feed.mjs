import { priceForCostV21, unitCostV27 } from '../src/features/tech/techPricingV21.ts'
import { matchesTaxonomy } from '../src/features/tech/techTaxonomyV16.ts'
import { isPhoneModelV21, needsSizeV21 } from '../src/features/tech/techSizingV21.ts'

const text = x => typeof x === 'string' && !!x.trim()
const norm = x => x.trim().normalize('NFKC').toLowerCase()
const validDate = (date, now) => text(date) && Number.isFinite(Date.parse(date)) && Date.parse(date) <= now
function requireField(ok, reason) {
  if (!ok) throw Error(reason)
}

// Input is a full snapshot. A missing SKU is held, never removed or assumed out of stock.
export function stageFeed(feed, approval, registry, previous = null, now = Date.now()) {
  requireField(feed.supplier === 'SHEIN' && approval.supplier === 'SHEIN' &&
    text(approval.authorization) && approval.source === feed.source && text(feed.source) &&
    approval.region === feed.region && text(feed.region) && Date.parse(approval.expires) > now,
    'Missing or expired source approval')
  requireField(validDate(feed.asOf, now) && Number.isFinite(approval.maxAgeHours) && approval.maxAgeHours > 0 &&
    now - Date.parse(feed.asOf) <= approval.maxAgeHours * 3600000, 'Stale snapshot')
  requireField(!previous || (previous.source === feed.source && previous.region === feed.region &&
    Date.parse(previous.asOf) <= Date.parse(feed.asOf)), 'Source drift or older snapshot')
  requireField(Array.isArray(feed.products) && feed.products.length > 0 && feed.products.length <= 10000,
    'Expected 1–10000 distinct SHEIN listings')
  requireField(Number.isFinite(approval.usdMRU) && approval.usdMRU > 0, 'Missing approved rate')
  const archived = new Set(), existing = new Map(), refs = new Map()
  for (const [id, sku, retired, localId] of registry) {
    requireField(text(id) && text(localId) && typeof retired === 'boolean', 'Incomplete registry')
    if (retired) archived.add(id)
    else {
      requireField(!existing.has(id), 'Ambiguous existing listing')
      existing.set(id, localId)
    }
    if (text(sku)) {
      const key=norm(sku)
      // Never let a later active record shadow a retired or conflicting SKU.
      refs.set(key, retired || (refs.has(key) && refs.get(key)!==id) ? null : id)
    }
  }
  const prior = new Map(previous?.rows.map(row => [row.sku, row]))
  const rows = [], seen = new Set(), skus = new Set(), changes = []
  for (const p of feed.products) {
    const match = /^https:\/\/(?:[a-z0-9-]+\.)*shein\.com\/[^?#]+-p-([1-9]\d*)\.html(?:\?.*)?$/i.exec(p.url)
    requireField(match && !p.url.includes('\\'), 'Invalid SHEIN product URL')
    const id = match[1]
    requireField(!archived.has(id) && !seen.has(id), 'Archived or duplicate listing')
    seen.add(id)
    requireField(matchesTaxonomy(p, 'all') && [p.name_ar,p.name_fr,p.description_ar,p.description_fr].every(text),
      'Incomplete taxonomy or translations')
    const phone = isPhoneModelV21(p.department_v16, p.subcategory_v16)
    const required = needsSizeV21(p.department_v16, p.subcategory_v16) || p.sizeRequired === true
    requireField(Array.isArray(p.options) && p.options.length, 'Missing variants')
    const combinations = new Set()
    for (const v of p.options) {
      requireField(text(v.sku), 'Missing SKU')
      const sku = norm(v.sku)
      requireField(!skus.has(sku) && (!refs.has(sku) || refs.get(sku) === id) &&
        (!prior.has(sku) || prior.get(sku).id === id), 'Duplicate or reassigned SKU')
      skus.add(sku)
      const size = phone ? v.phoneModel : v.size
      requireField((!required || text(size)) && (size == null || text(size)), 'Missing size or phone model')
      requireField((text(v.color_ar) && text(v.color_fr)) ||
        (v.noColor === true && !v.color_ar && !v.color_fr), 'Missing color labels')
      for (const lang of ['ar','fr']) {
        const key = JSON.stringify([lang,norm(v['color_'+lang] || ''),norm(size || '')])
        requireField(!combinations.has(key), 'Duplicate color and size')
        combinations.add(key)
      }
      requireField(v.imageRights === true && Array.isArray(v.photos) && v.photos.length >= 5 && v.photos.length <= 8 &&
        v.photos.every(url => text(url) && URL.canParse(url) && new URL(url).protocol === 'https:') &&
        new Set(v.photos).size === v.photos.length, 'Missing licensed variant photos')
      requireField(v.currency === 'USD' && Number.isSafeInteger(v.stock) && v.stock >= 0 &&
        typeof v.available === 'boolean' && (!v.available || v.stock > 0) &&
        Number.isFinite(v.weightGrams) && v.weightGrams > 0 && text(v.evidence), 'Missing supplier evidence')
      const cost = unitCostV27(v.regularPrice, approval.usdMRU, v.extraMRU)
      const price = priceForCostV21(cost, false, v.manualMRU)
      requireField(price > 0, 'Invalid V27 price')
      const row = {id, sku, supplierSKU:v.sku.trim(), localId:existing.get(id) ?? null,
        listing:p.url.split('?')[0], department_v16:p.department_v16, subcategory_v16:p.subcategory_v16,
        name_ar:p.name_ar, name_fr:p.name_fr, description_ar:p.description_ar, description_fr:p.description_fr,
        color_ar:v.color_ar, color_fr:v.color_fr, size:size || null, photos:v.photos,
        weightGrams:v.weightGrams, evidence:v.evidence, regularUSD:v.regularPrice, extraMRU:v.extraMRU,
        costMRU:cost, estimatedMRU:price, stock:v.stock, available:v.available,
        active:false, preview_enabled:false, verified:false}
      const old = prior.get(sku)
      if (JSON.stringify(old) !== JSON.stringify(row)) changes.push({sku,action:old?'UPDATE_REVIEW':'NEW_REVIEW'})
      rows.push(row)
    }
  }
  for (const [sku, old] of prior) if (!skus.has(sku)) {
    rows.push({...old, available:false, stock:null, missing:true})
    if (!old.missing) changes.push({sku,action:'HOLD_MISSING'})
  }
  return {source:feed.source,region:feed.region,asOf:feed.asOf,products:seen.size,rows,changes}
}
