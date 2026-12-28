import { categories, categoryTitle, explicitCategory } from './categoryTaxonomy'
import { serviceCategory } from './premiumCatalog'
type Identity={slug:string;name:string;name_ar?:string|null;name_fr?:string|null;category:string}
export default function CategoryPicker({service,value,onChange,arabic,className}:{service:Identity;value:string;onChange:(s:string)=>void;arabic:boolean;className?:string}){
 const explicit=explicitCategory(value)
 const inferred=serviceCategory({...service,category:value})
 return <select className={className} value={explicit?'teo:'+explicit:value} onChange={e=>onChange(e.target.value)} aria-label={arabic?'التصنيف':'Catégorie'}>
  {!explicit&&<option value={value}>{value? (arabic?'التصنيف الحالي: ':'Catégorie actuelle : ')+categoryTitle(inferred,arabic):(arabic?'اختر التصنيف':'Choisir la catégorie')}</option>}
  {categories.map(([id,a,fr])=><option key={id} value={'teo:'+id}>{arabic?a:fr}</option>)}
 </select>
}
