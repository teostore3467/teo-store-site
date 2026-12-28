// Stable round-robin: one offer from each service family before the next round.
export function interleavePlanFamilies<T>(items:readonly T[],key:(item:T)=>string):T[]{
 const families=new Map<string,T[]>()
 for(const item of items){
  const id=key(item),group=families.get(id)
  if(group)group.push(item)
  else families.set(id,[item])
 }
 const result:T[]=[]
 let queues=[...families.entries()].map(([id,items])=>({id,items,next:0}))
 let last=''
 while(queues.length){
  // Avoid repeating a family across rounds when another remains.
  if(queues.length>1&&queues[0].id===last)queues.push(queues.shift()!)
  const remaining:typeof queues=[]
  for(const q of queues){
   result.push(q.items[q.next++])
   last=q.id
   if(q.next<q.items.length)remaining.push(q)
  }
  queues=remaining
 }
 return result
}
