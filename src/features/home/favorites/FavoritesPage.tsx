import { useMemo } from 'react'
import { Link } from 'react-router-dom'
import { Heart, RefreshCw, X } from 'lucide-react'
import Container from '../../../components/layout/Container'
import { useLanguage } from '../../../i18n/LanguageContext'
import { useLiveCatalog } from '../../digital-commerce/utils/useLiveCatalog'
import { useFlashOffers } from '../../digital-commerce/utils/useFlashOffers'
import { flattenDigitalPlans } from '../../digital-commerce/components/TeoPlanCover'
import CompactPlanCard from '../../digital-commerce/components/CompactPlanCard'
import { getLocalizedServiceName } from '../../digital-commerce/data/serviceCatalogTranslations'
import { familyHref, groupServices, publicServices } from '../pages/premiumCatalog'
import { useFavorites } from './FavoritesContext'
import { favoritePlanKey, isPlanFavoriteKey } from './favoritePlanKey'
import '../pages/premium.css'

export default function FavoritesPage(){
 const {language}=useLanguage(),ar=language==='ar',t=(a:string,f:string)=>ar?a:f
 const {scope,keys,persistent,remove}=useFavorites()
 const {catalog,loading,failed,retry,refreshing}=useLiveCatalog()
 const services=useMemo(()=>publicServices(catalog),[catalog])
 const plans=useMemo(()=>new Map(flattenDigitalPlans(services).map(item=>[favoritePlanKey(item),item])),[services])
 const families=useMemo(()=>new Map(groupServices(services).map(f=>[f.key,f])),[services])
 const planKeys=keys.filter(isPlanFavoriteKey)
 const selected=planKeys.flatMap(key=>{const item=plans.get(key);return item?[item]:[]})
 const legacy=keys.filter(key=>!isPlanFavoriteKey(key)).flatMap(key=>{const family=families.get(key);return family?[family]:[]})
 const unavailable=scope&&!loading&&!refreshing&&!failed?keys.filter(key=>isPlanFavoriteKey(key)?!plans.has(key):!families.has(key)):[]
 const {offers}=useFlashOffers(selected.map(item=>item.plan.databaseId))
 return <main dir={ar?'rtl':'ltr'} className="teo-favorites-page"><Container>
  <header className="teo-favorites-heading"><div><h1>{t('المفضلة','Favoris')}</h1>{scope&&<p>{planKeys.length} {t('باقة محفوظة',planKeys.length===1?'forfait enregistré':'forfaits enregistrés')}</p>}</div><Heart size={25} aria-hidden="true"/></header>
  {!scope?<p role="status" className="teo-favorites-feedback">{t('جارٍ تحميل المفضلة…','Chargement des favoris…')}</p>:<>
   {!persistent&&<p role="status" className="teo-favorites-feedback">{t('التخزين المحلي غير متاح. قد لا تبقى المفضلة بعد إغلاق الصفحة.','Stockage indisponible : vos favoris peuvent être perdus en fermant cette page.')}</p>}
   {planKeys.length===0?<div className="teo-favorites-empty"><span><Heart size={28}/></span><h2>{t('لا توجد باقات مفضلة','Aucun forfait favori')}</h2><p>{t('اضغط على القلب في أي باقة لحفظها هنا.','Touchez le cœur d’un forfait pour le retrouver ici.')}</p><Link to="/services-numeriques">{t('تصفح الخدمات','Explorer les services')}</Link></div>:null}
   {keys.length>0&&loading&&selected.length===0?<p className="teo-favorites-feedback" role="status">{t('جارٍ تحميل الباقات…','Chargement des forfaits…')}</p>:null}
   {keys.length>0&&failed&&<p role="alert" className="teo-favorites-feedback">{t('تعذر تحديث الباقات.','Impossible de charger les forfaits.')} <button type="button" onClick={()=>void retry()}><RefreshCw size={14}/>{t('إعادة المحاولة','Réessayer')}</button></p>}
   {selected.length>0&&<div className="teo-compact-plan-grid">{selected.map(item=>{const plan=item.plan;const offer=plan.databaseId?offers[plan.databaseId]:undefined;const price=offer?.original_price===plan.price?offer.flash_price:plan.price;return <CompactPlanCard key={favoritePlanKey(item)} item={item} price={price} oldPrice={price<plan.price?plan.price:plan.old_price}/>})}</div>}
   {legacy.length>0&&<details className="teo-favorites-legacy"><summary>{t('الخدمات المحفوظة سابقًا','Services enregistrés précédemment')} ({legacy.length})</summary><p>{t('يمكنك فتح الخدمة واختيار الباقة التي تريد حفظها.','Ouvrez un service pour enregistrer le forfait de votre choix.')}</p>{legacy.map(f=>{const name=f.brand??getLocalizedServiceName(f.primary,language);return <div className="teo-favorites-legacy-row" key={f.key}><Link to={familyHref(f)}>{name}</Link><button type="button" aria-label={t('إزالة ','Retirer ')+name} onClick={()=>remove([f.key])}><X size={16}/></button></div>})}</details>}
   {unavailable.length>0&&<div className="teo-favorites-feedback"><p>{unavailable.length} {t('عنصر غير متاح حاليًا.','élément(s) actuellement indisponible(s).')}</p><button type="button" onClick={()=>remove(unavailable)}>{t('إزالة غير المتاحة','Retirer les indisponibles')}</button></div>}
   <p className="teo-favorites-note">{t('المفضلة محفوظة على هذا الجهاز.','Favoris enregistrés sur cet appareil.')}</p>
  </>}
 </Container></main>
}
