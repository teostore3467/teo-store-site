export function unitCostV27(usd:number,rate:number,extra:number):number{
 if(![usd,rate,extra].every(Number.isFinite)||usd<=0||rate<=0||extra<0)return 0
 const amount=Math.round(usd*10000)/10000*rate+Math.round(extra*100)/100
 return Math.ceil(amount*100-1e-7)/100
}
// V42.1: round the margin to the nearest cent, half up, like PostgreSQL numeric.
export function priceForCostV21(cost:number):number{
 if(!Number.isFinite(cost)||cost<=0||cost>=100000000)return 0
 const cents=Math.round(cost*100)
 if(!cents)return 0
 const margin=Math.min(10000,Math.max(2000,Math.round(cents*15/100)))
 return (cents+margin)/100
}
