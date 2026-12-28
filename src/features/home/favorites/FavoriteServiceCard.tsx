// TEO_INDEPENDENT_REGIONS_V3
import { regionalServiceName } from '../../digital-commerce/utils/giftCardRegion'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../../i18n/LanguageContext'
import { getLocalizedServiceName } from '../../digital-commerce/data/serviceCatalogTranslations'
import { familyHref, type ServiceFamily } from '../pages/premiumCatalog'
import PremiumServiceArt from '../pages/PremiumServiceArt'
export default function FavoriteServiceCard({family,eager=false}:{family:ServiceFamily;eager?:boolean}){
 const {language}=useLanguage()
 const name=regionalServiceName(family.primary,family.brand??getLocalizedServiceName(family.primary,language),language)
 return <div className="teo-favorite-card"><Link className="teo-premium-card" to={familyHref(family)} title={name} state={{teoCatalogBack:true}}><PremiumServiceArt service={family.primary} eager={eager}/><span dir="auto">{name}</span></Link></div>
}
