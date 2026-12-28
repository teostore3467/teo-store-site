// TEO_DETAILS_FAST_V3
import { peekBrowsingService } from '../utils/useLiveCatalog'
import { durationText as formatPlanDuration } from '../utils/planDuration'
import { useFlashOffers } from '../utils/useFlashOffers'
import FlashOfferInfo from '../components/FlashOfferInfo'
import { addCartLine } from '../utils/cartStore'
import './ProductDetails.css'
import { ShieldCheck, CalendarDays, Zap, KeyRound, FileText, BookOpen, ShoppingCart, ArrowLeft, ArrowRight, ChevronDown, MessageCircle, Check } from 'lucide-react'
import { ProductRatingButton, ProductReviewRow, ProductReviewsDrawer } from '../components/ProductReviewsDrawer'
import {
  useEffect,
  useState,
  type MouseEvent,
} from 'react'

import {
  Link,
  useNavigate,
  useLocation,
  useParams,
  useSearchParams,
} from 'react-router-dom'

import Container from '../../../components/layout/Container'
import { useLanguage } from '../../../i18n/LanguageContext'

import TeoPlanCover from '../components/TeoPlanCover'

import type {
  ServiceGroup,
} from '../data/serviceCatalog'

import {
  fetchPublicServiceForDetails,
  fetchPublicServiceReviews,
  type PublicServiceCatalogItem,
  type DigitalServiceReview,
} from '../data/supabaseServiceCatalog'

import {
  getLocalizedCategory,
  getLocalizedFulfillmentInstructions,
  getLocalizedFulfillmentLabel,
  getLocalizedFulfillmentWarning,
  getLocalizedGroupDescription,
  getLocalizedGroupName,
  getLocalizedGroupShortName,
  getLocalizedPlanLabel,
  getLocalizedServiceDescription,
  getLocalizedServiceName,
} from '../data/serviceCatalogTranslations'

function DigitalProductDetailsPage() {
  const {productSlug,offerKey}=useParams()
  const [params]=useSearchParams()
  return <ProductDetailsContent key={JSON.stringify([productSlug,offerKey,params.get('plan')])}/>
}

function ProductDetailsContent() {
  const { productSlug, offerKey } = useParams()

  const [searchParams] = useSearchParams()
  const requestedPlan = searchParams.get('plan')
  const navigate = useNavigate()
  const location = useLocation()
  const backToOffers=productSlug?'/services-numeriques/'+encodeURIComponent(productSlug):'/services-numeriques'
  const onBackToOffers=(event:MouseEvent<HTMLAnchorElement>)=>{
    if(location.state?.teoOfferBack&&!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey&&event.button===0){event.preventDefault();navigate(-1)}
  }
  const [cartNotice,setCartNotice] = useState('')
  const [reviewsOpen,setReviewsOpen] = useState(false)

  const {
    language,
    formatCurrencyText,
  } = useLanguage()

  const isArabic =
    language === 'ar'

  const [
    service,
    setService,
  ] =
    useState<PublicServiceCatalogItem | null>(() => {
      const cached = peekBrowsingService(productSlug)
      if (!cached) return null
      const scoped = offerKey ? {...cached, groups:cached.groups.filter(g=>g.id===offerKey)} : cached
      if (!scoped.groups.length || (requestedPlan && !scoped.groups.some(g=>g.plans.some(p=>p.databaseId===requestedPlan||p.id===requestedPlan)))) return null
      return scoped
    })

  const [
    isLoadingService,
    setIsLoadingService,
  ] =
    useState(true)

  const [
    selectedGroupId,
    setSelectedGroupId,
  ] =
    useState('')

  const [
    selectedPlanId,
    setSelectedPlanId,
  ] =
    useState('')

  const [
    reviews,
    setReviews,
  ] =
    useState<DigitalServiceReview[]>(
      [],
    )

  const [
    reviewsLoading,
    setReviewsLoading,
  ] =
    useState(true)

  useEffect(() => {
    setCartNotice('')
  }, [productSlug, offerKey])

  useEffect(() => {
    let isMounted = true

    const loadService =
      async () => {
        setIsLoadingService(
          true,
        )

        if (!productSlug) {
          if (isMounted) {
            setService(null)

            setIsLoadingService(
              false,
            )
          }

          return
        }

        try {
          const nextService =
            await fetchPublicServiceForDetails(
              productSlug,
            )

          if (isMounted) {
            setService(nextService && offerKey ? (nextService.groups.some(g => g.id === offerKey) ? {...nextService, groups: nextService.groups.filter(g => g.id === offerKey)} : null) : nextService)
          }
        } catch (error) {
          console.error(
            'Unable to load digital service:',
            error,
          )

          if (isMounted) {
            setService(null)
          }
        } finally {
          if (isMounted) {
            setIsLoadingService(
              false,
            )
          }
        }
      }

    void loadService()

    return () => {
      isMounted = false
    }
  }, [productSlug, offerKey])

  useEffect(() => {
    let isMounted = true

    const loadReviews =
      async () => {
        setReviewsLoading(
          true,
        )

        if (!productSlug) {
          if (isMounted) {
            setReviews([])
            setReviewsLoading(
              false,
            )
          }

          return
        }

        try {
          const nextReviews =
            await fetchPublicServiceReviews(
              productSlug,
            )

          if (isMounted) {
            setReviews(
              nextReviews,
            )
          }
        } catch (error) {
          console.error(
            'Unable to load product reviews:',
            error,
          )

          if (isMounted) {
            setReviews([])
          }
        } finally {
          if (isMounted) {
            setReviewsLoading(
              false,
            )
          }
        }
      }

    void loadReviews()

    return () => {
      isMounted = false
    }
  }, [productSlug])

  useEffect(() => {
    if (!service) {
      setSelectedGroupId('')
      setSelectedPlanId('')

      return
    }

    const firstAvailableGroup =
      service.groups.find(group=>group.plans.some(plan=>plan.databaseId===requestedPlan||plan.id===requestedPlan)) ??
      service.groups.find(
        (group) => group.availability === 'available' && group.plans.some(plan => plan.availability === 'available'),
      ) ??
      service.groups.find(group => group.availability === 'available') ?? service.groups[0]

    if (!firstAvailableGroup) {
      setSelectedGroupId('')
      setSelectedPlanId('')

      return
    }

    const defaultPlan =
      firstAvailableGroup.plans.find(plan => plan.databaseId === requestedPlan || plan.id === requestedPlan) ??
      firstAvailableGroup.plans.find(
        (plan) =>
          plan.availability ===
            'available' &&
          plan.popular,
      ) ??
      firstAvailableGroup.plans.find(
        (plan) =>
          plan.availability ===
          'available',
      ) ??
      firstAvailableGroup.plans[0]

    setSelectedGroupId(
      firstAvailableGroup.id,
    )

    setSelectedPlanId(
      defaultPlan?.id ?? '',
    )
  }, [service, requestedPlan])

  const {offers:flashOffers,now:flashNow}=useFlashOffers(service?.groups.flatMap(g=>g.plans.map(p=>p.databaseId))??[])

  if (isLoadingService && !service) {
    return (
      <main className="min-h-screen bg-[#f7f9fc] py-8 sm:py-12">
        <Container>
          <div className="mx-auto max-w-md rounded-[22px] border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-sm font-black text-slate-700">
              {isArabic
                ? 'جارٍ تحميل الخدمة...'
                : 'Chargement du service...'}
            </p>
          </div>
        </Container>
      </main>
    )
  }

  if (!service || (requestedPlan && !service.groups.some(g=>g.plans.some(p=>p.databaseId===requestedPlan||p.id===requestedPlan)))) {
    return (
      <main className="min-h-screen bg-[#f7f9fc] py-8 sm:py-12">
        <Container>
          <div className="mx-auto max-w-md rounded-[22px] border border-slate-200 bg-white p-6 text-center shadow-sm">
            <div className="mx-auto flex h-11 w-11 items-center justify-center rounded-2xl bg-slate-100 text-lg font-black text-slate-400">
              ?
            </div>

            <h1 className="mt-4 text-xl font-black text-slate-950">
              {isArabic
                ? 'الخدمة غير متوفرة'
                : 'Service indisponible'}
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {isArabic
                ? 'معلومات هذه الخدمة غير متوفرة حاليًا.'
                : 'Les informations de ce service ne sont pas disponibles.'}
            </p>

            <Link
              to={backToOffers} onClick={onBackToOffers}
              className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-black text-white transition hover:bg-blue-500"
            >
              {isArabic
                ? 'العودة إلى الخدمات'
                : 'Retour aux services'}
            </Link>
          </div>
        </Container>
      </main>
    )
  }

  const isComingSoon =
    service.availability ===
    'coming_soon'

  const isServiceOutOfStock =
    service.availability ===
    'out_of_stock'

  const selectedGroup =
    service.groups.find(
      (group) =>
        group.id ===
        selectedGroupId,
    ) ??
    service.groups.find(g=>g.plans.some(p=>p.databaseId===requestedPlan||p.id===requestedPlan)) ??
    service.groups[0]

  const selectedPlan =
    selectedGroup?.plans.find(
      (plan) =>
        plan.id ===
        selectedPlanId,
    ) ??
    selectedGroup?.plans.find(plan=>plan.databaseId===requestedPlan||plan.id===requestedPlan) ??
    selectedGroup?.plans.find(
      (plan) =>
        plan.availability ===
          'available' &&
        plan.popular,
    ) ??
    selectedGroup?.plans.find(
      (plan) =>
        plan.availability ===
        'available',
    ) ??
    selectedGroup?.plans[0]

  const canPurchase=service.availability==='available'&&selectedGroup?.availability==='available'&&selectedPlan?.availability==='available'&&selectedGroup.fulfillment.type!=='coming_soon'&&Number.isFinite(selectedPlan.price)&&selectedPlan.price>0
  const uuid=/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i
  const validIds=Boolean(selectedGroup?.databaseId&&selectedPlan?.databaseId&&uuid.test(selectedGroup.databaseId)&&uuid.test(selectedPlan.databaseId))
  const isSnapGift=selectedGroup?.fulfillment.giftActivation==='snapchat'
  const canAdd=!isLoadingService&&canPurchase&&validIds&&!isSnapGift
  const selectedFlash=selectedPlan?.databaseId && flashOffers[selectedPlan.databaseId]?.original_price===selectedPlan.price?flashOffers[selectedPlan.databaseId]:undefined

  // Read the same plan/service fields configured in ADMIN. Plan values override service defaults.
  const deliveryMinutes = selectedPlan?.delivery_minutes ?? selectedGroup?.delivery_minutes ?? service.delivery_minutes ?? null
  const validityDays = selectedPlan?.validity_days ?? selectedGroup?.validity_days ?? service.validity_days ?? null
  const warrantySource = [selectedPlan,selectedGroup,service].find(source=>source&&(source.warranty_days!=null||source.warranty_full_subscription!=null))
  const warrantyDays = warrantySource?.warranty_days ?? null
  const fullWarranty = warrantySource?.warranty_full_subscription === true
  const durationText = (days: number | null) => {
    if (days === null || !Number.isFinite(days) || days <= 0) return isArabic ? 'غير محددة' : 'Non précisée'
    if (days % 365 === 0) return isArabic ? `${days / 365} سنة` : `${days / 365} an(s)`
    if (days % 30 === 0) return isArabic ? `${days / 30} شهر` : `${days / 30} mois`
    return isArabic ? `${days} يوم` : `${days} jours`
  }
  const deliveryText = deliveryMinutes === null || !Number.isFinite(deliveryMinutes) || deliveryMinutes < 0
    ? (isArabic ? 'يحدد عند الطلب' : 'À confirmer')
    : deliveryMinutes === 0
      ? (isArabic ? 'فوري' : 'Immédiate')
      : deliveryMinutes >= 2880 && deliveryMinutes % 1440 === 0
        ? (isArabic ? (deliveryMinutes === 2880 ? 'يومان' : `${deliveryMinutes / 1440} أيام`) : `${deliveryMinutes / 1440} jours`)
        : deliveryMinutes % 60 === 0
          ? (isArabic ? `${deliveryMinutes / 60} ساعة` : `${deliveryMinutes / 60} h`)
          : (isArabic ? `${deliveryMinutes} دقيقة` : `${deliveryMinutes} minutes`)
  const warrantyText = fullWarranty
    ? (isArabic ? 'طوال مدة الخدمة' : 'Toute la durée du service')
    : warrantyDays === 0 ? (isArabic ? 'بدون ضمان' : 'Sans garantie') : durationText(warrantyDays)

  const localizedServiceName = selectedGroup ? getLocalizedGroupName(selectedGroup, language) :
    getLocalizedServiceName(
      service,
      language,
    )

  const localizedServiceDescription = selectedGroup?.description_enabled === false ? '' : ((isArabic?selectedPlan?.description_ar:selectedPlan?.description_fr)?.trim() || (selectedGroup && getLocalizedGroupDescription(service.slug, selectedGroup, language)) || getLocalizedServiceDescription(service, language))
  const localizedInstructions = selectedGroup?.instructions_enabled===false ? '' :
    ((isArabic?selectedPlan?.instructions_ar:selectedPlan?.instructions_fr)?.trim() ||
      (selectedGroup&&getLocalizedFulfillmentInstructions(service.slug,selectedGroup,language))?.trim() ||
      (isArabic?service.instructions_ar:service.instructions_fr)?.trim() || '')

  const serviceLetter =
    service.name
      .trim()
      .charAt(0)
      .toUpperCase() ||
    'T'

  const validReviews =
    reviews.filter(
      (review) => {
        const rating =
          Number(
            review.rating,
          )

        return (
          Number.isFinite(
            rating,
          ) &&
          rating >= 1 &&
          rating <= 5
        )
      },
    )

  const averageRating =
    validReviews.length > 0
      ? validReviews.reduce(
          (
            total,
            review,
          ) =>
            total +
            Number(
              review.rating,
            ),
          0,
        ) /
        validReviews.length
      : 0

  const showReviews = !isComingSoon && !reviewsLoading && validReviews.length > 0

  const handleGroupChange = (
    group: ServiceGroup,
  ) => {
    if (
      group.availability !==
      'available'
    ) {
      return
    }

    setCartNotice('')
    setSelectedGroupId(
      group.id,
    )

    const nextPlan =
      group.plans.find(
        (plan) =>
          plan.availability ===
            'available' &&
          plan.popular,
      ) ??
      group.plans.find(
        (plan) =>
          plan.availability ===
          'available',
      ) ??
      group.plans[0]

    setSelectedPlanId(
      nextPlan?.id ?? '',
    )
  }

  const handleContinue =
    () => {
      if (
        !selectedGroup ||
        !selectedPlan
      ) {
        return
      }

      if (isLoadingService || !canPurchase || !validIds) {
        return
      }

      const params =
        new URLSearchParams({
          groupId:
            selectedGroup.id,

          planId:
            selectedPlan.id,
        })

      navigate(
        `/services-numeriques/${service.slug}/commande?${params.toString()}`,
      )
    }

  const formatPrice = (
    price: number,
    currency: 'MRU',
  ) => {
    const formattedNumber =
      new Intl.NumberFormat(
        isArabic
          ? 'ar-MR-u-nu-latn'
          : 'fr-FR-u-nu-latn',
        {
          numberingSystem:
            'latn',

          maximumFractionDigits:
            2,
        },
      ).format(
        price,
      )

    return formatCurrencyText(
      `${formattedNumber} ${currency}`,
    )
  }


  const t=(ar:string,fr:string)=>isArabic?ar:fr
  const Back=isArabic?ArrowRight:ArrowLeft
  const warning=selectedGroup&&getLocalizedFulfillmentWarning(service.slug,selectedGroup,language)
  const currentPrice=selectedPlan?selectedFlash?.flash_price??selectedPlan.price:0
  const purchaseDisabled=isLoadingService||!canPurchase||!validIds
  const purchaseLabel=isLoadingService?t('جارٍ التحقق…','Vérification…'):!canPurchase?t('غير متوفر','Indisponible'):t('اشترِ الآن','Acheter maintenant')
  const cartLabel=t('أضف إلى السلة','Ajouter au panier')
  const cartReason=isSnapGift
    ?t('تفعيل هدية Snapchat يتطلب طلبًا منفردًا.','L’activation par cadeau Snapchat se commande séparément.')
    :canPurchase&&!validIds?t('تعذر التحقق من الباقة. أعد تحميل الصفحة قبل الشراء.','Offre non vérifiée. Rechargez la page avant de commander.'):''

  function handleAdd(){
    if(!canAdd||!selectedGroup?.databaseId||!selectedPlan?.databaseId)return
    const ok=addCartLine({slug:service!.slug,groupId:selectedGroup.databaseId,planId:selectedPlan.databaseId})
    setCartNotice(ok?'':t('تعذر الإضافة. تحقق من السلة (10 باقات كحد أقصى).','Ajout impossible. Vérifiez votre panier (10 offres maximum).'))
    if(ok)window.dispatchEvent(new Event('teo-open-cart'))
  }
  function openSupport(event:MouseEvent<HTMLAnchorElement>){
    if(!event.metaKey&&!event.ctrlKey&&!event.shiftKey&&!event.altKey){
      event.preventDefault()
      window.dispatchEvent(new Event('teo-open-chat'))
    }
  }
  const openReviews = () => setReviewsOpen(true)
  const closeReviews = () => setReviewsOpen(false)
  const facts=[
    {label:t('التسليم','Livraison'),value:deliveryMinutes!==null?deliveryText:'',Icon:Zap},
    {label:t('طريقة الاستلام','Réception'),value:selectedGroup&&selectedGroup.fulfillment.type!=='coming_soon'?getLocalizedFulfillmentLabel(selectedGroup.fulfillment.type,language):'',Icon:KeyRound},
    {label:t('الضمان','Garantie'),value:warrantyText,Icon:ShieldCheck},
    {label:t('مدة الاشتراك','Durée'),value:selectedPlan?formatPlanDuration(selectedPlan,language):'',Icon:CalendarDays},
    {label:t('الصلاحية','Validité'),value:!(selectedPlan&&formatPlanDuration(selectedPlan,language))&&validityDays!==null?formatPlanDuration({duration_value:validityDays,duration_unit:'days'},language):'',Icon:CalendarDays},
  ].filter(x=>!!x.value)

  // Both actions are deliberately explicit on every viewport; only unsupported special offers are disabled.
  const purchaseActions=selectedGroup&&selectedPlan&&(
    <div className="teo-pd-actions">
      <button type="button" className="teo-pd-add" onClick={handleAdd} disabled={!canAdd}><ShoppingCart size={17}/><span>{cartLabel}</span></button>
      <button type="button" className="teo-pd-buy" onClick={handleContinue} disabled={purchaseDisabled}>{purchaseLabel}</button>
    </div>
  )
  const selectedTotal=selectedPlan&&<div className="teo-pd-total">
    <span>{getLocalizedPlanLabel(selectedPlan,language)}</span>
    <div dir="ltr" className="teo-pd-amount">
      {!selectedFlash&&Number(selectedPlan.old_price)>selectedPlan.price&&<del>{formatPrice(Number(selectedPlan.old_price),selectedPlan.currency)}</del>}
      <strong>{formatPrice(currentPrice,selectedPlan.currency)}</strong>
    </div>
  </div>

  return <main className="teo-product-detail teo-pd" dir={isArabic?'rtl':'ltr'}>
    <Container className="teo-pd-container">
      <Link className="teo-pd-back" to={backToOffers} onClick={onBackToOffers}><Back size={17}/>{t('الخدمات الرقمية','Services numériques')}</Link>
      <div className="teo-pd-layout">
        <div className="teo-pd-content">
          <section className="teo-pd-card teo-pd-heading">
            <div className="teo-pd-identity">
              <div className="teo-pd-cover">
                {selectedGroup&&selectedPlan?<TeoPlanCover item={{service,group:selectedGroup,plan:selectedPlan}} language={language}/>:serviceLetter}
              </div>
              <div className="teo-pd-name">
                <p>{getLocalizedCategory(service.category,language,service)}</p>
                <h1>{localizedServiceName}</h1>
                {showReviews&&<ProductRatingButton average={averageRating} count={validReviews.length} ar={isArabic} open={reviewsOpen} onOpen={openReviews}/>}
                {isComingSoon&&<span className="teo-pd-status">{t('قريبًا','Bientôt disponible')}</span>}
                {isServiceOutOfStock&&<span className="teo-pd-status">{t('غير متوفر','Rupture de stock')}</span>}
              </div>
            </div>
            {!isComingSoon&&facts.length>0&&<div className="teo-pd-facts">
              {facts.map(({label,value,Icon})=><div key={label} className="teo-pd-fact">
                <Icon size={16} aria-hidden="true"/><div><span>{label}</span><strong>{value}</strong></div>
              </div>)}
            </div>}
          </section>

          {isComingSoon?<section className="teo-pd-card"><h2>{t('الخدمة غير متاحة حاليًا','Service indisponible actuellement')}</h2></section>:<>
            <section aria-label={t('اختيار الباقة','Choisir une offre')} className="teo-pd-card teo-pd-plans" id="teo-formules">
              {service.groups.length>1&&<div className="teo-pd-group-picker">
                <h2>{t('نوع الخدمة','Type de service')}</h2>
                <div className="teo-pd-groups">{service.groups.map(group=>{
                  const disabled=group.availability!=='available'||!group.plans.some(plan=>plan.availability==='available'&&Number.isFinite(plan.price)&&plan.price>0)
                  return <button key={group.id} type="button" aria-pressed={selectedGroup?.id===group.id} disabled={isLoadingService||disabled} onClick={()=>handleGroupChange(group)}>{getLocalizedGroupShortName(group,language)}{disabled&&<span>{group.availability==='coming_soon'?t('قريبًا','Bientôt'):t('غير متوفر','Indisponible')}</span>}</button>
                })}</div>
              </div>}
              <h2>{selectedGroup?.plans.length===1?t('الباقة','Forfait'):t('اختر الباقة','Choisissez votre forfait')}</h2>
              {selectedGroup&&selectedGroup.plans.length>0?<div className="teo-pd-options">
                {selectedGroup.plans.map(plan=>{
                  const available=service.availability==='available'&&selectedGroup.availability==='available'&&plan.availability==='available'&&Number.isFinite(plan.price)&&plan.price>0
                  const checked=selectedPlan?.id===plan.id
                  const flash=plan.databaseId&&flashOffers[plan.databaseId]?.original_price===plan.price?flashOffers[plan.databaseId]:undefined
                  return <button type="button" key={plan.id} className="teo-pd-option" aria-pressed={checked} disabled={isLoadingService||!available} onClick={()=>{setSelectedPlanId(plan.id);setCartNotice('')}}>
                    <span className="teo-pd-option-radio" aria-hidden="true">{checked&&<Check size={13}/>}</span>
                    <span className="teo-pd-option-name"><strong>{getLocalizedPlanLabel(plan,language)}</strong>
                      {!available?<small>{t('غير متوفر','Indisponible')}</small>:plan.popular&&selectedGroup.plans.length>1?<small className="teo-pd-popular">{t('الأكثر طلبًا','Populaire')}</small>:null}
                    </span>
                    <span className="teo-pd-option-price" dir="ltr">{flash?<FlashOfferInfo offer={flash} now={flashNow} ar={isArabic}/>:<>{Number(plan.old_price)>plan.price&&<del>{formatPrice(Number(plan.old_price),plan.currency)}</del>}<strong>{formatPrice(plan.price,plan.currency)}</strong></>}</span>
                  </button>
                })}
              </div>:<p className="teo-pd-muted">{t('لا توجد باقات متاحة.','Aucune offre disponible.')}</p>}
              {warning&&<p className="teo-pd-warning" role="note">{warning}</p>}
              {cartReason&&<p className="teo-pd-muted">{cartReason}</p>}
              {cartNotice&&<p className="teo-pd-notice" role="status">{cartNotice}</p>}
            </section>

            <section className="teo-pd-card teo-pd-information">
              {selectedGroup?.description_enabled!==false&&<details open key={`description-${selectedGroup?.id}-${selectedPlan?.id}`} className="teo-pd-info">
                <summary><FileText size={18}/><h2>{t('الوصف','Description')}</h2><ChevronDown size={17} className="teo-pd-chevron"/></summary>
                <p className="teo-pd-copy">{localizedServiceDescription||t('لم يُضف وصف لهذه الباقة بعد.','Aucune description renseignée pour cette offre.')}</p>
              </details>}
              <details open key={`usage-${selectedGroup?.id}-${selectedPlan?.id}`} className="teo-pd-info">
                <summary><BookOpen size={18}/><h2>{t('طريقة الاستخدام','Mode d’utilisation')}</h2><ChevronDown size={17} className="teo-pd-chevron"/></summary>
                {localizedInstructions?<p className="teo-pd-copy">{localizedInstructions}</p>:<div className="teo-pd-copy">
                  <p>{t('تواصل مع الدعم لمعرفة طريقة استخدام هذه الباقة قبل الشراء.','Contactez notre assistance pour connaître le mode d’utilisation de cette offre avant l’achat.')}</p>
                  <Link to="/assistance" onClick={openSupport} className="teo-pd-support"><MessageCircle size={15}/>{t('اسألنا عن الباقة','Demander à l’assistance')}</Link>
                </div>}
              </details>
            </section>

            {showReviews&&<ProductReviewRow count={validReviews.length} ar={isArabic} open={reviewsOpen} onOpen={openReviews}/>}
            {showReviews&&reviewsOpen&&<ProductReviewsDrawer average={averageRating} reviews={validReviews} ar={isArabic} onClose={closeReviews}/>}
          </>}
        </div>
        {!isComingSoon&&selectedGroup&&selectedPlan&&<aside className="teo-pd-card teo-pd-desktop-purchase">
          {selectedTotal}
          {purchaseActions}
          {cartNotice&&<p className="teo-pd-notice" role="status">{cartNotice}</p>}
        </aside>}
      </div>
    </Container>
    {!isComingSoon&&selectedGroup&&selectedPlan&&<div className="teo-pd-mobile-purchase">
      <div className="teo-pd-mobile-inner">{selectedTotal}{purchaseActions}{cartNotice&&<p className="teo-pd-notice" role="status">{cartNotice}</p>}</div>
    </div>}
  </main>
}

export default DigitalProductDetailsPage
