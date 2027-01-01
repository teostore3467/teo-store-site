// Private review queue. No supplier records or credentials enter the web bundle.
export function reviewFeed(next,previous,registry) {
  const prior=new Map(previous?.rows.map(r=>[r.sku,r]))
  const registered=new Set(registry.filter(r=>!r[2]).map(r=>r[0]))
  const queue=[]
  const listings=new Set()
  for(const row of next.rows){
    const old=prior.get(row.sku)
    if(!row.missing) listings.add(row.id)
    const reasons=[]
    if(row.missing) reasons.push('MISSING')
    else if(!row.available||row.stock===0) reasons.push('UNAVAILABLE')
    if(!old)reasons.push(registered.has(row.id)?'LINK_REVIEW':'NEW')
    if(old&&!row.missing){
      if(old.regularUSD!==row.regularUSD||old.estimatedMRU!==row.estimatedMRU||old.costMRU!==row.costMRU) reasons.push('PRICE')
      if(old.stock!==row.stock||old.available!==row.available||old.missing) reasons.push('SUPPLY')
      if(old.size!==row.size||old.color_ar!==row.color_ar||old.color_fr!==row.color_fr||
        JSON.stringify(old.photos)!==JSON.stringify(row.photos))reasons.push('VARIANT')
      if(!reasons.length&&JSON.stringify(old)!==JSON.stringify(row))reasons.push('DETAILS')
    }
    if(reasons.length)queue.push({id:row.id,sku:row.sku,reasons,previousPrice:old?.estimatedMRU??null,
      proposedPrice:row.missing?null:row.estimatedMRU,stock:row.stock,automaticSale:false})
  }
  const newListings=[...listings].filter(id=>!registered.has(id)).length
  return {asOf:next.asOf,registered:registered.size,newListings,
    remainingAfterReview:Math.max(0,10000-registered.size-newListings),queue}
}
