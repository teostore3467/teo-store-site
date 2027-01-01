export function normalizeSearch(value:string){
 return value.normalize('NFKD').replace(/\p{M}|ـ/gu,'').toLowerCase()
  .replace(/ى/g,'ي').replace(/ة/g,'ه').replace(/œ/g,'oe')
  .replace(/[٠-٩۰-۹]/g,n=>String(n.charCodeAt(0)&15))
  .replace(/[^\p{L}\p{N}]+/gu,' ').trim()
}

type SearchFields = Partial<Record<'name_ar'|'name_fr'|'description_ar'|'description_fr'|'variant'|'size_v9'|'size_v7'|'color_ar'|'color_fr'|'color_ar_v7'|'color_fr_v7'|'department_v16'|'subcategory_v16',string|null>>
const index=new WeakMap<SearchFields,string>()
export function catalogMatcher(query:string){
 const terms=normalizeSearch(query).split(' ').filter(Boolean)
 return (p:SearchFields)=>{
  if(!terms.length)return true
  let key=index.get(p)
  if(key===undefined){
   key=normalizeSearch([p.name_ar,p.name_fr,p.variant,p.size_v7,p.size_v9,p.color_ar,p.color_fr,
    p.color_ar_v7,p.color_fr_v7,p.department_v16,p.subcategory_v16,p.description_ar,p.description_fr].join(' '))
   index.set(p,key)
  }
  return terms.every(term=>key.includes(term))
 }
}

export function distinctOptions<T>(rows:T[],key:(row:T)=>string|null|undefined){
 const seen=new Set<string>()
 return rows.filter(row=>{
  const value=key(row)
  if(!value)return true
  if(seen.has(value))return false
  seen.add(value)
  return true
 })
}

type Choice={key:string;variant_group_v9?:string|null;size_v9?:string|null;color_ar?:string|null;color_fr?:string|null}
export function previewChoices<T extends Choice>(p:T,rows:T[]){
 const color=(v:T)=>(v.color_fr||v.color_ar||'').trim().toLowerCase()
 const linked=p.variant_group_v9?rows.filter(v=>v.variant_group_v9===p.variant_group_v9&&v.key!==p.key):[]
 const colors=distinctOptions([p,...linked.filter(v=>v.size_v9===p.size_v9),...linked].filter(color),color)
 const sizes=distinctOptions([p,...linked].filter(v=>color(v)===color(p)&&v.size_v9),v=>v.size_v9)
 return {colors,sizes}
}
