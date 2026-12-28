import { Heart } from 'lucide-react'
import { useLanguage } from '../../../i18n/LanguageContext'
import type { DigitalPlanItem } from '../../digital-commerce/components/TeoPlanCover'
import { getLocalizedGroupName, getLocalizedPlanLabel } from '../../digital-commerce/data/serviceCatalogTranslations'
import { favoritePlanKey } from './favoritePlanKey'
import { useFavorites } from './FavoritesContext'

export default function FavoritePlanButton({item}:{item:DigitalPlanItem}){
 const {language}=useLanguage(),ar=language==='ar'
 const {scope,keys,toggle}=useFavorites()
 const key=favoritePlanKey(item),saved=keys.includes(key)
 const name=[getLocalizedGroupName(item.group,language),getLocalizedPlanLabel(item.plan,language)].filter(Boolean).join(' · ')
 const label=(ar?(saved?'إزالة الباقة من المفضلة':'إضافة الباقة إلى المفضلة'):(saved?'Retirer le forfait des favoris':'Ajouter le forfait aux favoris'))+' : '+name
 return <button className="teo-plan-favorite-button" type="button" aria-pressed={saved} aria-label={label} title={label} disabled={!scope} onClick={()=>toggle(key)}><Heart size={17} strokeWidth={1.8} fill={saved?'currentColor':'none'} aria-hidden="true"/></button>
}
