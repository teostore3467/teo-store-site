import { useLanguage } from '../../../i18n/LanguageContext'
import { getLocalizedServiceName } from '../../digital-commerce/data/serviceCatalogTranslations'
import { serviceArt, serviceFamilyKey, type Service } from '../pages/premiumCatalog'
import FavoriteButton from './FavoriteButton'

/** Reuses the same service identity as the homepage without depending on the offers header's image or label imports. */
export default function FavoriteButtonForService({service}:{service:Service}){
 const {language}=useLanguage()
 return <FavoriteButton variant="header" favoriteKey={serviceFamilyKey(service)} name={serviceArt(service)?.[2]??getLocalizedServiceName(service,language)}/>
}
