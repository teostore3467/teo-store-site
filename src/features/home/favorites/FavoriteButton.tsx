import { Heart } from 'lucide-react'
import { useLanguage } from '../../../i18n/LanguageContext'
import { useFavorites } from './FavoritesContext'

export default function FavoriteButton({favoriteKey,name,variant='overlay'}:{favoriteKey:string;name:string;variant?:'overlay'|'header'}){
 const {language}=useLanguage(),ar=language==='ar'
 const {scope,keys,toggle}=useFavorites()
 const saved=keys.includes(favoriteKey)
 const label=(ar?(saved?'إزالة من المفضلة':'إضافة إلى المفضلة'):(saved?'Retirer des favoris':'Ajouter aux favoris'))+' : '+name
 return <button type="button" className={'teo-favorite-button teo-favorite-'+variant} disabled={!scope} aria-pressed={saved} aria-label={label} title={label} onClick={()=>toggle(favoriteKey)}><Heart size={17} fill={saved?'currentColor':'none'} aria-hidden="true"/></button>
}
