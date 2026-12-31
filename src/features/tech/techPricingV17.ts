// Price on total recorded unit cost, rounded to the MRU, without exceeding the 500 MRU cap.
export function priceForCostV17(cost:number,discounted=false):number{
 if(!Number.isFinite(cost)||cost<=0)return 0
 const margin=Math.min(500,Math.max(50,Math.ceil(cost/50)*10))
 const applied=Math.max(50,margin-(discounted?50:0))
 return Math.min(Math.floor((cost+500)+1e-8),Math.ceil((cost+applied)-1e-8))
}
