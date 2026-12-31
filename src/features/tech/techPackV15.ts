// Names can declare candidate packs, but never supplier stock or a price.
export function declaredPackCounts(name:string):number[]{
 const value=name.replace(/[٠-٩]/g,c=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(c))).replace(/[۰-۹]/g,c=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(c)))
 const match=value.match(/(?:^|[^0-9])((?:[0-9]{1,4}\s*(?:قطعة|قطع|pcs?\b|pièces?\b)?\s*[/／]\s*)+[0-9]{1,4})\s*(?:قطعة|قطع|pcs?\b|pièces?\b)/i)
 if(!match)return []
 const values=Array.from(match[1].matchAll(/[0-9]+/g),m=>Number(m[0])).filter(n=>n>0&&n<=1000)
 return [...new Set(values)].sort((a,b)=>a-b)
}
export const packLabel=(n:number,ar:boolean)=>ar?`${n} ${n===1?'قطعة':'قطع'}`:`${n} ${n===1?'pièce':'pièces'}`
export const hasPackLabel=(size?:string)=>!!size&&/^(?:[0-9]+\s*(?:قطعة|قطع|pcs?|pièces?)\b|[0-9]+\s*(?:قطعة|قطع))/i.test(size.trim())
