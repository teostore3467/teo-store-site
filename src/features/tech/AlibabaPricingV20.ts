// Wholesale quotation only; not an online checkout price.
export function wholesaleQuoteV20(usd:number,rate:number,grams:number,extraPerUnit:number,qty:number,minimum=10,step=1){
 if(![usd,rate,grams,extraPerUnit,qty,minimum,step].every(Number.isFinite)||usd<=0||rate<=0||grams<=0||extraPerUnit<0||!Number.isInteger(qty)||!Number.isInteger(minimum)||!Number.isInteger(step)||minimum<10||step<1||qty<minimum||qty>100000||(qty-minimum)%step!==0)return null
 const freight=grams/1000*550
 const cost=Math.ceil((usd*rate+freight+extraPerUnit)*100-1e-8)/100
 const roundedCost=Math.ceil(cost)
 const margin=qty>50?20:Math.max(30,Math.ceil(cost*0.15/5)*5)
 const price=roundedCost+margin
 return {freight,cost,roundedCost,margin,price,total:price*qty,estimatedProfit:(price-cost)*qty}
}
