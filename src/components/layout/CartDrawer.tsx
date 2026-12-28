import { Link, useLocation } from 'react-router-dom'
import { ShoppingCart, Trash2, ArrowRight, ArrowLeft } from 'lucide-react'
import { useLanguage } from '../../i18n/LanguageContext'
import { useCart, removeCartLine } from '../../features/digital-commerce/utils/cartStore'
import { useLiveCatalog } from '../../features/digital-commerce/utils/useLiveCatalog'
import { getLocalizedServiceName, getLocalizedGroupShortName, getLocalizedPlanLabel } from '../../features/digital-commerce/data/serviceCatalogTranslations'

export default function CartDrawer({ uid, onClose }: { uid?: string; onClose: () => void }) {
  const { language, formatCurrencyText } = useLanguage()
  const arabic = language === 'ar'
  const t = (a: string, f: string) => arabic ? a : f
  const lines = useCart()
  const { catalog, loading } = useLiveCatalog()
  const { pathname } = useLocation()
  let pending = false
  try { pending = !!uid && !!sessionStorage.getItem('teo_cart_pending_v1:' + uid) } catch { /* storage unavailable */ }
  const rows = lines.map(line => {
    const service = catalog.find(s => s.slug === line.slug)
    const group = service?.groups.find(g => g.databaseId === line.groupId)
    const plan = group?.plans.find(p => p.databaseId === line.planId)
    return { line, service, group, plan }
  })
  const valid = rows.every(r => r.service?.availability === 'available' && r.group?.availability === 'available' && r.plan?.availability === 'available' && Number.isFinite(r.plan.price) && r.plan.price > 0)
  const money = (n: number) => formatCurrencyText(n.toLocaleString(arabic ? 'ar-MR-u-nu-latn' : 'fr-FR', { maximumFractionDigits: 2 }) + ' MRU')
  const Arrow = arabic ? ArrowLeft : ArrowRight
  return <div className="teo-mini-cart">
    {pending && <p className="teo-drawer-warning">{t('توجد عملية دفع قيد التحقق. لا تدفع مرة أخرى.','Un paiement est en cours de vérification. Ne repayez pas.')}</p>}
    {!lines.length && !pending ? <div className="teo-mini-empty"><ShoppingCart size={34}/><strong>{t('سلتك فارغة','Votre panier est vide')}</strong><button className="teo-drawer-primary" onClick={onClose}>{t('متابعة التسوق','Continuer mes achats')}</button></div> : <>
      <p className="teo-drawer-muted">{lines.length} {t('باقات','offres')}</p>
      {loading && <p className="teo-drawer-muted">{t('جار التحميل…','Chargement…')}</p>}
      {rows.map(({line,service,group,plan}) => <article className="teo-mini-item" key={line.id}>
        <span className="teo-mini-cover">{service?.image_url ? <img src={service.image_url} alt="" loading="lazy"/> : <ShoppingCart size={19}/>}</span>
        <div className="teo-mini-description"><strong>{service ? getLocalizedServiceName(service, language) : line.slug}</strong>
          {group && plan ? <><span>{getLocalizedGroupShortName(group, language)} · {getLocalizedPlanLabel(plan, language)}</span>{plan.availability==='available' && service?.availability==='available' && group.availability==='available' && Number.isFinite(plan.price) ? <b>{money(plan.price)}</b> : <span className="teo-drawer-warning">{t('غير متاحة','Indisponible')}</span>}</> : !loading && <span>{t('تحقق من الباقة عند الدفع','Vérifiez cette offre avant paiement')}</span>}
        </div>
        {!pending && pathname !== '/panier' && <button type="button" className="teo-mini-remove" aria-label={t('حذف الباقة','Retirer l’offre')} onClick={()=>removeCartLine(line.id)}><Trash2 size={16}/></button>}
      </article>)}
      {lines.length > 0 && valid && !loading && <div className="teo-mini-total"><span>{t('المجموع قبل الخصومات','Sous-total catalogue')}</span><b>{money(rows.reduce((sum,r)=>sum+(r.plan?.price??0),0))}</b></div>}
      <Link to="/panier" onClick={onClose} className="teo-drawer-primary">{pending?t('التحقق من الدفع','Vérifier le paiement'):t('متابعة الدفع','Passer au paiement')}<Arrow size={17}/></Link>
    </>}
  </div>
}
