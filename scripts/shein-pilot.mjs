import {priceForCostV21} from '../src/features/tech/techPricingV21.ts'

// Only call after approval, digest, freshness and variant checks in stageFeed.
export function pilot47(snapshot,policy){
 const groups=new Map()
 for(const row of snapshot.rows){
  if(!groups.has(row.id))groups.set(row.id,[])
  groups.get(row.id).push(row)
 }
 const candidates=[]
 for(const [id,rows] of groups){
  if(policy.resaleRegion!==snapshot.region||!policy.resaleApproval?.trim()||
    !rows.every(r=>{
     const a=policy.confirmations?.[r.sku]
     return !r.missing&&r.available===true&&r.stock>0&&r.weightGrams>0&&
       a?.listing===id&&a?.asOf===snapshot.asOf&&a?.evidence===r.evidence&&
       a?.priceConfirmed===true&&a?.stockConfirmed===true&&a?.optionsConfirmed===true&&
       Number.isFinite(a.shippingMRU)&&a.shippingMRU>=0&&a.shippingMRU<=r.extraMRU&&
       a.shippingIncludedInExtra===true&&r.estimatedMRU===priceForCostV21(r.costMRU)
    }))continue
  candidates.push({id,options:rows.map(r=>({sku:r.supplierSKU,color_ar:r.color_ar,color_fr:r.color_fr,
    size:r.size,stock:r.stock,weightGrams:r.weightGrams,shippingMRU:policy.confirmations[r.sku].shippingMRU,
    costMRU:r.costMRU,priceMRU:r.estimatedMRU,photos:r.photos})),saleEnabled:false})
  if(candidates.length===10)break
 }
 return {asOf:snapshot.asOf,candidates,reviewOnly:true}
}
