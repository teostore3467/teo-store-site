export function model38(cost:number){
 if(!Number.isFinite(cost)||cost<=0)return null
 const cents=Math.round(cost*100)
 const margin=Math.min(2000000,Math.max(500000,cents*15))
 const price=Math.ceil((cents*100+margin+300000)/50000)*5
 return {price,spread:Math.round((price-30-cost)*100)/100}
}
export function watch42(products:{id:string;stock:number;price_mru:number;images:string[]}[],
 costs:{product_id:string;unit_cost_mru:number;verified?:boolean;preview_enabled?:boolean}[]){
 const byId=new Map(costs.map(c=>[c.product_id,c]))
 const stats={missing:0,empty:0,photos:0,errors:0,lower:0,shown:0}
 for(const p of products){
  const c=byId.get(p.id),cost=Number(c?.unit_cost_mru),price=Number(p.price_mru)
  const alt=model38(cost)
  if(!c?.verified)stats.missing++
  if(!(p.stock>0))stats.empty++
  if(new Set(p.images).size<5)stats.photos++
  if(!alt||!Number.isFinite(price)||price<cost+30)stats.errors++
  if(c?.preview_enabled){
   stats.shown++
   if(alt&&price>alt.price)stats.lower++
  }
 }
 return stats
}
