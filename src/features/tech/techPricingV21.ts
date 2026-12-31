// V26: cost includes other expenses but excludes the 30 MRU reserve.
export function minManualPriceV21(cost:number):number{
 if(!Number.isFinite(cost)||cost<=0)return 0
 const cents=Math.round(cost*100)
 const margin=Math.min(200,Math.max(20,Math.ceil(cents/5000)*5))
 return Math.ceil((cents+100*(30+margin))/500)*5
}
export function priceForCostV21(cost:number,_discounted=false,manual?:number|null):number{
 const floor=minManualPriceV21(cost)
 if(!floor)return 0
 return manual==null?floor:Number.isInteger(manual)&&manual>=floor&&manual<=100000000?manual:0
}
