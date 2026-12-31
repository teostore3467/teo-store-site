// One algorithm shared with Supabase; recorded costs are never reduced by inference.
const ceil=(v:number)=>Math.ceil(v-1e-8)
export function minManualPriceV21(cost:number):number{return Number.isFinite(cost)&&cost>0?ceil(cost+Math.max(10,cost*.05)):0}
export function priceForCostV21(cost:number,discounted=false,manual?:number|null):number{
 if(!Number.isFinite(cost)||cost<=0)return 0
 if(manual!=null)return Number.isInteger(manual)&&manual>=minManualPriceV21(cost)&&manual<=100000000?manual:0
 const margin=discounted?Math.min(150,Math.max(15,ceil(cost*.07/5)*5)):Math.min(200,Math.max(20,ceil(cost*.10/5)*5))
 return ceil(cost+margin)
}
