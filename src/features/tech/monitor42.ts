import {priceForCostV21} from './techPricingV21.ts'
export function watch42(products:{id:string;stock:number;price_mru:number;images:string[]}[],
 costs:{product_id:string;unit_cost_mru:number;verified?:boolean;preview_enabled?:boolean}[]){
 const byId=new Map(costs.map(c=>[c.product_id,c]))
 const stats={missing:0,empty:0,photos:0,errors:0,matched:0,shown:0}
 for(const p of products){
  const c=byId.get(p.id),cost=Number(c?.unit_cost_mru),price=Number(p.price_mru)
  const alt=priceForCostV21(cost)
  if(!c?.verified)stats.missing++
  if(!(p.stock>0))stats.empty++
  if(new Set(p.images).size<5)stats.photos++
  if(!alt||!Number.isFinite(price)||price!==alt)stats.errors++
  if(c?.preview_enabled){
   stats.shown++
   if(alt&&price===alt)stats.matched++
  }
 }
 return stats
}
