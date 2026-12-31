// TEO TECH V27 • reserve 30 MRU per sales unit, no weight multiplier
export function unitCostV27(usd:number,rate:number,extra:number):number{
 if(![usd,rate,extra].every(Number.isFinite)||usd<=0||rate<=0||extra<0)return 0
 const amount=Math.round(usd*10000)/10000*rate+Math.round(extra*100)/100
 return Math.ceil(amount*100-1e-7)/100
}
function cents27(cost:number):number{
 return Number.isFinite(cost)&&cost>0?Math.round(cost*100):0
}
export function maxManualPriceV27(cost:number):number{
 const c=cents27(cost)
 return c?Math.min(100000000,Math.floor((c+33000)/100)):0
}
export function minManualPriceV21(cost:number):number{
 const c=cents27(cost)
 if(!c)return 0
 const limit=maxManualPriceV27(cost)
 const price=Math.min(limit,5*Math.ceil((5*c+15000+Math.min(150000,Math.max(25000,c)))/2500))
 return price*100>=c+8000&&price*2000>=21*c?price:0
}
export function priceForCostV21(cost:number,_discounted=false,manual?:number|null):number{
 const floor=minManualPriceV21(cost)
 if(!floor)return 0
 return manual==null?floor:Number.isInteger(manual)&&manual>=floor&&manual<=maxManualPriceV27(cost)?manual:0
}
