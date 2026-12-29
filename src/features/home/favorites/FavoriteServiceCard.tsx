// TEO_BRAND_PRICE_V3
// TEO_SUPPLIER_DISPLAY_V2
// TEO_INDEPENDENT_REGIONS_V3
import { regionalServiceName } from '../../digital-commerce/utils/giftCardRegion'
import { Link } from 'react-router-dom'
import { useLanguage } from '../../../i18n/LanguageContext'
import { getLocalizedServiceName } from '../../digital-commerce/data/serviceCatalogTranslations'
import { familyHref, type ServiceFamily } from '../pages/premiumCatalog'
import PremiumServiceArt from '../pages/PremiumServiceArt'
export default function FavoriteServiceCard({family,eager=false}:{family:ServiceFamily;eager?:boolean}){
 const {language,currencyLabel}=useLanguage()
 const name=regionalServiceName(family.primary,family.brand??getLocalizedServiceName(family.primary,language),language)
 const offers=family.members.flatMap(service=>service.groups.flatMap(group=>group.plans.map(plan=>({price:plan.price,available:service.availability==='available'&&group.availability==='available'&&plan.availability==='available'})))).filter(p=>Number.isFinite(p.price)&&p.price>0)
 const available=offers.filter(p=>p.available)
 const minimum=Math.min(...(available.length?available:offers).map(p=>p.price))
 const shown=Number.isFinite(minimum)?(language==='ar'?'\u0627\u0628\u062a\u062f\u0627\u0621\u064b \u0645\u0646 ':'D\u00e8s ')+minimum.toLocaleString(language==='ar'?'ar':'fr')+' '+currencyLabel:''
 return <div className="teo-favorite-card"><Link className="teo-premium-card" to={familyHref(family)} title={name} state={{teoCatalogBack:true}}><PremiumServiceArt service={family.primary} eager={eager}/><span dir="auto">{name}</span>{shown&&<small className="teo-supplier-home-price">{shown}{!available.length?(language==='ar'?' \u00b7 \u063a\u064a\u0631 \u0645\u062a\u0648\u0641\u0631':' \u00b7 Indisponible'):''}</small>}</Link></div>
}
