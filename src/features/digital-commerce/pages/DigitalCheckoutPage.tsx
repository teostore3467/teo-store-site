// TEO_FINAL_EXPERIENCE_V1
import { validSocialField, socialFieldError, checkoutDeliveryHint } from '../utils/socialOrderFields'
import { MissingCheckoutContact, SimplePaymentPicker, SimpleTransfer, SimpleProof, SimpleConsent, readCheckoutContact, saveMissingCheckoutContact } from '../components/SimpleCheckout'
import { checkoutRequestId } from '../components/checkoutRequestId'
import { useCallback, useEffect, useMemo, useRef, useState, type ChangeEvent } from 'react'
import { Link, useLocation, useNavigate, useParams, useSearchParams } from 'react-router-dom'
import Container from '../../../components/layout/Container'
import { useLanguage } from '../../../i18n/LanguageContext'
import { supabase } from '../../../lib/supabase'
import TeoPlanCover from '../components/TeoPlanCover'
import { fetchPublicServiceBySlug, type PublicServiceCatalogItem } from '../data/supabaseServiceCatalog'
import {
  getLocalizedCustomerField,
  getLocalizedFulfillmentWarning,
  getLocalizedGroupShortName,
  getLocalizedPlanLabel,
  getLocalizedServiceName,
} from '../data/serviceCatalogTranslations'

type PaymentMethod = {
  id: string
  code: string
  name: string
  payment_number: string
  image_path: string | null
  instructions_fr: string | null
  instructions_ar: string | null
  is_active: boolean
  sort_order: number
  name_ar: string | null
  name_fr: string | null
  payment_type: string | null
  beneficiary_name: string | null
  payment_network: string | null
  payment_currency: string | null
  receiver_label_ar: string | null
  receiver_label_fr: string | null
  sender_label_ar: string | null
  sender_label_fr: string | null
  qr_image_path: string | null
}

type CheckoutQuote = { plan_id: string; original_price: number; total_mru: number; discount_mru: number; currency: string; checkout_enabled: boolean; discount_type: string; coupon_code?: string | null }

function isFreeCouponQuote(q: CheckoutQuote | null): boolean {
  return !!q && q.checkout_enabled === true && q.currency === 'MRU' && q.discount_type === 'coupon' &&
    q.total_mru === 0 && q.original_price > 0 && q.discount_mru === q.original_price && Boolean(q.coupon_code?.trim())
}

async function fetchCheckoutQuote(planId: string, coupon: string | null): Promise<CheckoutQuote> {
  const { data, error } = await supabase.rpc('teo_v6_checkout_quote', { p_plan_id: planId, p_coupon_code: coupon })
  if (error) throw new Error(error.message)
  const q = data as CheckoutQuote | null
  if (!q || q.plan_id !== planId || q.currency !== 'MRU' || typeof q.checkout_enabled !== 'boolean' || q.total_mru == null || !Number.isFinite(Number(q.total_mru)) || Number(q.total_mru) < 0 || !Number.isFinite(Number(q.original_price)) || Number(q.original_price) <= 0 || Number(q.total_mru) > Number(q.original_price) || (Number(q.total_mru) === 0 && (!q.coupon_code || q.discount_type !== 'coupon' || q.checkout_enabled !== true || Number(q.discount_mru) !== Number(q.original_price)))) throw new Error('INVALID_QUOTE')
  return { ...q, original_price: Number(q.original_price), total_mru: Number(q.total_mru), discount_mru: Number(q.original_price) - Number(q.total_mru) }
}


function checkoutCouponError(code: string, ar: boolean): string {
  const messages: Record<string, [string,string]> = {
    COUPON_EMPTY: ['أدخل رمز الكوبون أولاً.','Veuillez saisir un code promotionnel.'],
    COUPON_UNKNOWN: ['رمز الكوبون غير موجود. تحقق من الرمز.','Code introuvable. Vérifiez le code saisi.'],
    COUPON_EXPIRED: ['انتهت صلاحية هذا الكوبون.','Ce coupon a expiré.'],
    COUPON_INACTIVE: ['هذا الكوبون معطل حاليًا.','Ce coupon est désactivé.'],
    COUPON_NOT_STARTED: ['لم تبدأ صلاحية هذا الكوبون بعد.','Ce coupon n’est pas encore valable.'],
    INVALID_COUPON: ['الكوبون غير نشط أو غير صالح حاليًا أو انتهت مدته.', 'Code inactif, inconnu ou hors période de validité.'],
    COUPON_NOT_VALID_FOR_PRODUCT: ['الكوبون غير مرتبط بهذه الباقة تحديدًا. تحقق من الباقة مع المتجر.', 'Ce coupon ne correspond pas à cette offre précise. Vérifiez le forfait avec la boutique.'],
    PRODUCT_NOT_ELIGIBLE: ['هذه الباقة لا تسمح بالكوبونات حاليًا.', 'Les coupons ne sont pas autorisés pour cette offre.'],
    COUPON_NOT_ELIGIBLE: ['هذا الكوبون مخصص لزبائن محددين.', 'Ce coupon est réservé à certains clients.'],
    COUPON_LIMIT_REACHED: ['نفدت استعمالات هذا الكوبون.', 'Ce coupon a atteint sa limite totale.'],
    CUSTOMER_COUPON_LIMIT_REACHED: ['استنفدت عدد استعمالاتك لهذا الكوبون.', 'Votre limite personnelle est atteinte.'],
    FLASH_COUPON_STACKING_FORBIDDEN: ['لا يمكن الجمع بين الكوبون وعرض Flash Sale.', 'Le coupon ne peut pas être cumulé avec une Flash Sale.'],
    COUPONS_DISABLED: ['نظام الكوبونات غير مفعل حاليًا.', 'Les coupons sont actuellement désactivés.'],
    CHECKOUT_V5_DISABLED: ['الشراء عبر الموقع غير مفعل حاليًا.', 'Le paiement en ligne est actuellement désactivé.'],
    AUTH_REQUIRED: ['سجل الدخول لتطبيق الكوبون.', 'Connectez-vous pour utiliser le coupon.'],
    PRODUCT_NOT_AVAILABLE: ['الباقة غير متوفرة حاليًا.', 'Cette offre est actuellement indisponible.'],
    PRODUCT_COST_REQUIRED: ['لا يمكن تطبيق الكوبون لهذه الباقة حاليًا. تواصل مع الدعم.', 'Cette offre ne peut pas recevoir ce coupon actuellement. Contactez le support.'],
    DISCOUNT_PROFIT_LIMIT: ['تعذر تطبيق هذا الخصم. تواصل مع المتجر للتحقق.', 'Cette réduction ne peut pas être appliquée. Contactez la boutique.'],
    INVALID_FINAL_PRICE: ['تعذر التحقق من السعر النهائي. تواصل مع الدعم.', 'Impossible de valider le prix final. Contactez le support.'],
    INVALID_QUOTE: ['تعذر التحقق من عرض السعر. تواصل مع الدعم.', 'Impossible de vérifier le devis. Contactez le support.'],
    PRICE_CHANGED: ['تغير السعر. أعد المحاولة قبل الدفع.', 'Le prix a changé. Réessayez avant tout paiement.'],
    SELF_COUPON_FORBIDDEN: ['لا يمكنك استعمال كوبون الشريك الخاص بك.', 'Vous ne pouvez pas utiliser votre propre coupon partenaire.'],
    INVALID_REQUEST: ['تحقق من رمز الكوبون.', 'Vérifiez le format du coupon.'],
    PARTNERS_DISABLED: ['نظام الشركاء معطل.', 'Le système partenaires est désactivé.'],
    PARTNER_PRODUCT_NOT_ELIGIBLE: ['الباقة غير مؤهلة للشركاء.', 'Offre non éligible aux partenaires.'],
    INVALID_FINAL_DISCOUNT: ['قيمة الخصم غير صالحة.', 'Montant de remise invalide.'],
    INVALID_MINIMUM_PROFIT: ['إعداد الربح غير صالح.', 'Paramètre de profit invalide.'],
    INVALID_FREE_COUPON: ['الكوبون المجاني غير صالح لهذا الطلب.', 'Ce coupon gratuit n’est pas valide pour cette commande.'],
  }
  const message = messages[code.trim()]
  return message ? message[ar ? 0 : 1] : (ar ? 'تعذر التحقق من السعر أو الكوبون. أعد المحاولة أو تواصل مع الدعم.' : 'Prix ou code non validé. Réessayez ou contactez le support.')
}

const PAYMENT_PROOFS_BUCKET = 'payment-proofs'
const MAX_PAYMENT_PROOF_SIZE = 5 * 1024 * 1024
const uuidPattern = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i

function isDatabaseId(value: string | undefined): value is string {
  return typeof value === 'string' && uuidPattern.test(value)
}

const panel = 'rounded-xl border border-slate-200 bg-white p-3 shadow-sm sm:p-4'
const inputClass = 'mt-1.5 h-11 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm font-semibold text-slate-950 outline-none focus:border-blue-500'

const checkoutStyles = `html[data-teo-theme="dark"] .teo-checkout { background:#0b1220; color:#e2e8f0; }
html[data-teo-theme="dark"] .teo-checkout :is(.bg-white,.bg-slate-50) { background:#152033; color:#e2e8f0; }
html[data-teo-theme="dark"] .teo-checkout :is(.text-slate-950,.text-slate-900,.text-slate-700,.text-slate-600,.text-slate-500,.text-slate-400) { color:#cbd5e1; }
html[data-teo-theme="dark"] .teo-checkout :is(.border-slate-100,.border-slate-200,.border-slate-300) { border-color:#334155; }
html[data-teo-theme="dark"] .teo-checkout :is(.bg-blue-50,[class~="bg-blue-50/50"],[class~="bg-blue-50/60"]) { background:#172b49; border-color:#34527a; }
html[data-teo-theme="dark"] .teo-checkout .bg-amber-50 { background:#392b16; color:#fde68a; border-color:#785b25; }
html[data-teo-theme="dark"] .teo-checkout .bg-emerald-50 { background:#12372e; color:#a7f3d0; }
html[data-teo-theme="dark"] .teo-checkout .text-emerald-800 { color:#a7f3d0; }
html[data-teo-theme="dark"] .teo-checkout .bg-red-50 { background:#3b2029; color:#fecaca; }
html[data-teo-theme="dark"] .teo-checkout .text-blue-600 { color:#93c5fd; }
html[data-teo-theme="dark"] .teo-checkout .bg-slate-950 .bg-white { background:#fff; color:#0f172a; }
.teo-checkout input:focus-visible,.teo-checkout button:focus-visible,.teo-checkout summary:focus-visible { outline:2px solid #3b82f6; outline-offset:2px; }`

function DigitalCheckoutPage() {
  const { productSlug } = useParams()
  const [searchParams] = useSearchParams()
  const groupId = searchParams.get('groupId')
  const planId = searchParams.get('planId')
  const location = useLocation()
  const navigate = useNavigate()
  const { language, formatCurrencyText } = useLanguage()
  const isArabic = language === 'ar'
  const t = (ar: string, fr: string) => isArabic ? ar : fr
  const [authChecking, setAuthChecking] = useState(true)
  const [authenticatedUserId, setAuthenticatedUserId] = useState<string | null>(null)
  const [acceptedCancellationTerms, setAcceptedCancellationTerms] = useState(false)
  useEffect(() => { setAcceptedCancellationTerms(false) }, [productSlug, groupId, planId, authenticatedUserId, language])
  const [service, setService] = useState<PublicServiceCatalogItem | null>(null)
  const [catalogLoading, setCatalogLoading] = useState(true)
  const [customerName, setCustomerName] = useState('')
  const [customerPhone, setCustomerPhone] = useState('')
  const [customerValues, setCustomerValues] = useState<Record<string, string | boolean>>({})
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([])
  const [paymentMethodsLoading, setPaymentMethodsLoading] = useState(true)
  const [selectedPaymentCode, setSelectedPaymentCode] = useState('')
  const [snapProfileFile, setSnapProfileFile] = useState<File | null>(null)
  const [paymentProofFile, setPaymentProofFile] = useState<File | null>(null)
  const [paymentSenderNumber, setPaymentSenderNumber] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const submittingRef = useRef(false)
  const [uncertainSubmission, setUncertainSubmission] = useState(false)
  const [submissionError, setSubmissionError] = useState<string | null>(null)
  const [paymentLoadError, setPaymentLoadError] = useState(false)
  const [paymentChanged, setPaymentChanged] = useState(false)
  const paymentRequest = useRef(0)
  const paymentSnapshot = useRef<PaymentMethod | null>(null)

  const loadPaymentMethods = useCallback(async () => {
    const request = ++paymentRequest.current
    setPaymentMethodsLoading(true)
    try {
      const { data, error } = await supabase.from('teo_checkout_payment_methods_v1')
        .select('id,code,name,payment_number,image_path,instructions_fr,instructions_ar,is_active,sort_order,name_ar,name_fr,payment_type,beneficiary_name,payment_network,payment_currency,receiver_label_ar,receiver_label_fr,sender_label_ar,sender_label_fr,qr_image_path')
        .eq('is_active', true).eq('payment_currency', 'MRU').order('sort_order', { ascending: true }).order('created_at', { ascending: true })
      if (request !== paymentRequest.current) return
      if (error) throw error
      const methods = (data ?? []) as PaymentMethod[]
      const previous = paymentSnapshot.current
      if (previous) {
        const next = methods.find(method => method.code === previous.code)
        if (!next || next.payment_number !== previous.payment_number || next.beneficiary_name !== previous.beneficiary_name || next.qr_image_path !== previous.qr_image_path || next.payment_network !== previous.payment_network || next.payment_type !== previous.payment_type) {
          setPaymentChanged(true)
          setSelectedPaymentCode('')
          paymentSnapshot.current = null
        }
      }
      setPaymentMethods(methods)
      setPaymentLoadError(false)
    } catch {
      if (request === paymentRequest.current) setPaymentLoadError(true)
    } finally {
      if (request === paymentRequest.current) setPaymentMethodsLoading(false)
    }
  }, [])

  useEffect(() => {
    void loadPaymentMethods()
    const channel = supabase.channel(`digital-checkout-payment-methods-${Date.now()}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'payment_methods' }, () => { void loadPaymentMethods() })
      .subscribe()
    return () => { ++paymentRequest.current; void supabase.removeChannel(channel) }
  }, [loadPaymentMethods])

  useEffect(() => {
    let active = true
    setCatalogLoading(true)
    async function loadService() {
      try {
        const next = productSlug ? await fetchPublicServiceBySlug(productSlug) : null
        if (active) setService(next)
      } catch (error) {
        console.error('Unable to load checkout service:', error)
        if (active) setService(null)
      } finally {
        if (active) setCatalogLoading(false)
      }
    }
    void loadService()
    return () => { active = false }
  }, [productSlug])

  useEffect(() => {
    let active = true
    setAuthChecking(true)
    async function checkAuthentication() {
      const { data, error } = await supabase.auth.getUser()
      if (!active) return
      if (error || !data.user) {
        navigate(`/connexion?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true })
        return
      }
      const user = data.user
      setAuthenticatedUserId(user.id)
      const contact = readCheckoutContact(user)
      setCustomerName(contact.name)
      setCustomerPhone(contact.phone)
      setAuthChecking(false)
    }
    void checkAuthentication()
    return () => { active = false }
  }, [location.pathname, location.search, navigate])

  useEffect(() => {
    // Global scroll continuity handles route entry and reload restoration.
    setCustomerValues({})
    paymentSnapshot.current = null
    setPaymentChanged(false)
    setSnapProfileFile(null)
    setSelectedPaymentCode('')
    setPaymentProofFile(null)
    setPaymentSenderNumber('')
    setSubmissionError(null)
  }, [productSlug, groupId, planId])

  const selectedGroup = useMemo(() => service?.groups.find(group => group.id === groupId), [service, groupId])
  const selectedPlan = useMemo(() => selectedGroup?.plans.find(plan => plan.id === planId), [selectedGroup, planId])
  const selectedPayment = paymentMethods.find(method => method.code === selectedPaymentCode && method.is_active)
  const groupDatabaseId = selectedGroup?.databaseId
  const planDatabaseId = selectedPlan?.databaseId

  const [quote, setQuote] = useState<CheckoutQuote | null>(null)
  const [couponInput, setCouponInput] = useState('')
  const [appliedCoupon, setAppliedCoupon] = useState<string | null>(null)
  const [quoteBusy, setQuoteBusy] = useState(true)
  const [quoteError, setQuoteError] = useState('')
  const quoteRequest = useRef(0)
  useEffect(() => {
    const request = ++quoteRequest.current
    setQuote(null); setCouponInput(''); setAppliedCoupon(null); setQuoteError(''); setQuoteBusy(true)
    if (!authenticatedUserId || !isDatabaseId(planDatabaseId)) return
    void fetchCheckoutQuote(planDatabaseId, null).then(q => { if (request === quoteRequest.current) setQuote(q) }).catch(() => { if (request === quoteRequest.current) setQuoteError('QUOTE_UNAVAILABLE') }).finally(() => { if (request === quoteRequest.current) setQuoteBusy(false) })
    return () => { ++quoteRequest.current }
  }, [authenticatedUserId, planDatabaseId])
  async function applyCoupon(code: string | null) {
    if (!isDatabaseId(planDatabaseId) || selectedPaymentCode || quoteBusy || submittingRef.current) return
    if (code !== null && !code.trim()) { setQuoteError('COUPON_EMPTY'); return }
    const request = ++quoteRequest.current
    setQuoteBusy(true); setQuoteError('')
    try {
      const q = await fetchCheckoutQuote(planDatabaseId, code)
      if (request !== quoteRequest.current) return
      setQuote(q); setAppliedCoupon(q.coupon_code ?? null); setCouponInput(q.coupon_code ?? '')
    } catch (e) { if (request === quoteRequest.current) setQuoteError(e instanceof Error ? e.message : 'QUOTE_UNAVAILABLE') }
    finally { if (request === quoteRequest.current) setQuoteBusy(false) }
  }

  function handlePaymentProofChange(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0]
    setSubmissionError(null)
    setPaymentProofFile(null)
    if (!file) return
    if (!['image/png', 'image/jpeg', 'image/jpg', 'image/webp'].includes(file.type)) {
      setSubmissionError(t('يرجى اختيار صورة بصيغة JPG أو PNG أو WEBP.', 'Veuillez choisir une image JPG, PNG ou WEBP.'))
    } else if (file.size === 0) {
      setSubmissionError(t('الصورة فارغة. اختر صورة أخرى.', 'Le fichier est vide. Choisissez une autre image.'))
    } else if (file.size > MAX_PAYMENT_PROOF_SIZE) {
      setSubmissionError(t('يجب ألا يتجاوز حجم صورة إثبات الدفع 5 MB.', 'La preuve de paiement ne doit pas dépasser 5 MB.'))
    } else {
      setPaymentProofFile(file)
      return
    }
    event.target.value = ''
  }

  if (authChecking || catalogLoading) {
    return <main className="teo-checkout flex min-h-[60vh] items-center justify-center bg-[#f7f9fc] text-center">
      <style>{checkoutStyles}</style><div><div className="mx-auto h-9 w-9 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
        <p className="mt-4 text-xs font-bold text-slate-500">{t('جارٍ التحقق من حسابك...', 'Vérification de votre compte...')}</p></div>
    </main>
  }
  if (!authenticatedUserId) return null
  if (!service || !selectedGroup || !selectedPlan || service.availability !== 'available' ||
      selectedGroup.availability !== 'available' || selectedPlan.availability !== 'available' ||
      !isDatabaseId(groupDatabaseId) || !isDatabaseId(planDatabaseId)) {
    return <main dir={isArabic ? 'rtl' : 'ltr'} className="teo-checkout min-h-screen bg-[#f7f9fc] py-8 sm:py-12"><style>{checkoutStyles}</style><Container>
      <div className={`mx-auto max-w-md text-center ${panel}`}>
        <h1 className="text-xl font-black">{t('تعذّر فتح الطلب', 'Commande indisponible')}</h1>
        <p className="mt-2 text-xs leading-5 text-slate-500">{t('تعذّر التحقق من الخطة المختارة. ارجع إلى الخدمة واختر الخطة مجددًا.', 'Impossible de vérifier la formule sélectionnée. Revenez au service pour la sélectionner à nouveau.')}</p>
        <Link className="mt-5 inline-flex rounded-xl bg-blue-600 px-5 py-3 text-xs font-black text-white" to={productSlug ? `/services-numeriques/${productSlug}` : '/services-numeriques'}>{t('العودة إلى الخدمة', 'Retour au service')}</Link>
      </div></Container></main>
  }

  const serviceName = getLocalizedServiceName(service, language)
  const groupName = getLocalizedGroupShortName(selectedGroup, language)
  const planLabel = getLocalizedPlanLabel(selectedPlan, language)
  const isSnapGift = service.slug === 'snapchat-plus' && selectedGroup.fulfillment.giftActivation === 'snapchat'
  const warning = getLocalizedFulfillmentWarning(service.slug, selectedGroup, language)
  const fields = isSnapGift ? [{id:'snapchat-username',label:t('اسم مستخدم Snapchat','Nom d’utilisateur Snapchat'),type:'text' as const,required:true,placeholder:'username'},{id:'snapchat-no-active',label:t('أؤكد عدم وجود اشتراك Snapchat+ نشط على حسابي','Je confirme que mon compte ne possède aucun abonnement Snapchat+ actif.'),type:'checkbox' as const,required:true}] : selectedGroup.fulfillment.customerFields
  const localizedFields = fields.map(field => getLocalizedCustomerField(service.slug, selectedGroup.id, field, language))
  const deliveryHint = isSnapGift?t('بعد تأكيد الدفع ستصلك دعوة صداقة من حساب المتجر. تحقق من اسم الحساب لدى فريقنا ثم اقبلها. بعد إشعار المتجر، افتح Snapchat+ ثم الهدايا المستلمة للتفعيل إن ظهرت. لا ترسل كلمة مرور أو رمز تحقق.','Après validation du paiement, acceptez la demande d’amitié du compte officiel communiqué par notre assistance. Après notification, ouvrez Snapchat+, puis Cadeaux reçus pour activer le cadeau si disponible. Ne partagez ni mot de passe ni code.'):checkoutDeliveryHint(selectedGroup.fulfillment.type,fields.map(f=>f.id),isArabic)
  const price = new Intl.NumberFormat(isArabic ? 'ar-MR-u-nu-latn' : 'fr-FR-u-nu-latn', {
    numberingSystem: 'latn', maximumFractionDigits: 2,
  }).format(quote?.total_mru ?? Number(selectedPlan.price))
  const totalLabel = quote && quote.plan_id === planDatabaseId && !quoteBusy ? formatCurrencyText(`${price} ${selectedPlan.currency}`) : t('قيد التحقق', 'À vérifier')
  const snapUsername = String(customerValues['snapchat-username'] ?? '').trim().replace(/^@/,'')
  const fieldsComplete = (!isSnapGift || (!!snapProfileFile && /^[A-Za-z0-9][A-Za-z0-9._-]{0,29}$/.test(snapUsername) && customerValues['snapchat-no-active']===true)) && fields.every(field => {
    const value = customerValues[field.id]
    if (!validSocialField(field.id,value,service.slug)) return false
    if ((field.type === 'player_id' || field.id === 'zone-id') && (field.required || (typeof value === 'string' && value.trim()))) { if (typeof value !== 'string' || !(field.id === 'zone-id' ? /^[0-9]{1,12}$/ : /^[0-9]{1,32}$/).test(value.trim())) return false }
    if (field.type === 'email' && typeof value === 'string' && value.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim())) return false
    return !field.required || (field.type === 'checkbox' ? value === true : typeof value === 'string' && value.trim().length > 0)
  })
  const quoteReady = Boolean(quote && quote.checkout_enabled === true && quote.plan_id === planDatabaseId && !quoteBusy && quote.original_price === Number(selectedPlan.price))
  const freeQuote = quoteReady && isFreeCouponQuote(quote) && Boolean(appliedCoupon && appliedCoupon === quote?.coupon_code)
  const canConfirmPayment = Boolean(acceptedCancellationTerms && quoteReady && customerName.trim() && customerPhone.trim() &&
    (freeQuote || (!paymentMethodsLoading && !paymentLoadError && !paymentChanged && selectedPayment && paymentSenderNumber.trim() && paymentProofFile)) && fieldsComplete && !isSubmitting && !uncertainSubmission)

  const handleSubmitOrder = async () => {
    if (!acceptedCancellationTerms || submittingRef.current || !canConfirmPayment) return
    submittingRef.current = true
    setIsSubmitting(true)
    setSubmissionError(null)
    let removableProof: string | null = null
    let rpcStarted = false
    try {
      const { data: auth, error: authError } = await supabase.auth.getUser()
      if (authError) throw authError
      if (!auth.user) {
        navigate(`/connexion?redirect=${encodeURIComponent(location.pathname + location.search)}`, { replace: true })
        return
      }
      if (auth.user.id !== authenticatedUserId) throw new Error(t('تغير الحساب. أعد فتح الطلب قبل المتابعة.', 'Le compte a changé. Rouvrez la commande avant de continuer.'))
      await saveMissingCheckoutContact(auth.user,customerName,customerPhone)
      const valuesForOrder = { ...customerValues }
      for (const field of fields) {
        const value = valuesForOrder[field.id]
        if ((field.id.startsWith('teo-supplier-') || field.id==='teo-assist-username') && typeof value === 'string') valuesForOrder[field.id] = value.trim()
      }
      if (isSnapGift) {
        if (!snapProfileFile) throw new Error(t('صورة الحساب مطلوبة','Capture du profil obligatoire'))
        const ext = snapProfileFile.type==='image/png'?'png':snapProfileFile.type==='image/webp'?'webp':'jpg'
        const profilePath = `${auth.user.id}/${checkoutRequestId()}.${ext}`
        const uploaded = await supabase.storage.from('teo-snapchat-profiles').upload(profilePath,snapProfileFile,{contentType:snapProfileFile.type,upsert:false})
        if (uploaded.error) throw new Error(uploaded.error.message)
        valuesForOrder['snapchat-profile-path'] = profilePath
        valuesForOrder['snapchat-username'] = snapUsername
        valuesForOrder['snapchat-gift'] = true
      }
      if (freeQuote) {
        if (!quote || !appliedCoupon || !isDatabaseId(planDatabaseId) || !isDatabaseId(groupDatabaseId)) throw new Error('INVALID_FREE_COUPON')
        const currentQuote = await fetchCheckoutQuote(planDatabaseId, appliedCoupon)
        if (!isFreeCouponQuote(currentQuote) || currentQuote.coupon_code !== appliedCoupon || currentQuote.original_price !== quote.original_price) {
          throw new Error(t('تغيرت صلاحية الكوبون أو السعر. تحقق من الكوبون مجددًا.', 'La validité du code ou le prix a changé. Vérifiez le coupon.'))
        }
        const emailField = fields.find(field => field.type === 'email')
        const emailValue = emailField ? customerValues[emailField.id] : undefined
        const customerEmail = typeof emailValue === 'string' && emailValue.trim() ? emailValue.trim() : auth.user.email ?? ''
        rpcStarted = true
        const { data, error, status } = await supabase.rpc('teo_customer_redeem_free_coupon_v2', {
          p_terms_accepted: acceptedCancellationTerms,
          p_terms_version: '2026-12-09-v1',
          p_terms_language: isArabic ? 'ar' : 'fr',
          p_service_slug: service.slug,
          p_group_id: groupDatabaseId,
          p_plan_id: planDatabaseId,
          p_customer_name: customerName.trim(),
          p_customer_phone: customerPhone.trim(),
          p_customer_email: customerEmail,
          p_customer_values: valuesForOrder,
          p_coupon_code: appliedCoupon,
          p_expected_original_price: currentQuote.original_price,
        })
        if (error) {
          if (status >= 400 && status < 500 && status !== 408) rpcStarted = false
          throw error
        }
        const order = Array.isArray(data) ? data[0] : data
        if (typeof order?.order_number !== 'string' || !order.order_number.trim() || Number(order.total_amount) !== 0 || order.currency !== 'MRU') {
          throw new Error(t('تعذّر التحقق من الطلب. راجع طلباتك.', 'Commande non vérifiée. Consultez vos commandes.'))
        }
        navigate(`/commande/${order.order_number}`, { replace: true })
        return
      }
      if (!selectedPayment || !paymentProofFile) throw new Error('PAYMENT_PROOF_REQUIRED')
      const { data: method, error: methodError } = await supabase.from('teo_checkout_payment_methods_v1')
        .select('code,payment_number,beneficiary_name,qr_image_path,payment_network,payment_type').eq('code', selectedPayment.code).eq('is_active', true).eq('payment_currency', 'MRU').maybeSingle()
      if (methodError) throw methodError
      if (!method) {
        await loadPaymentMethods()
        throw new Error(t('وسيلة الدفع المختارة لم تعد متاحة. اختر وسيلة أخرى.', 'Ce moyen de paiement n’est plus disponible. Choisissez-en un autre.'))
      }
      if (method.payment_number !== selectedPayment.payment_number || method.beneficiary_name !== selectedPayment.beneficiary_name || method.qr_image_path !== selectedPayment.qr_image_path || method.payment_network !== selectedPayment.payment_network || method.payment_type !== selectedPayment.payment_type) {
        await loadPaymentMethods()
        throw new Error(t('تغير رقم المستفيد. إذا دفعت بالفعل، تواصل مع الدعم ولا تدفع مرة أخرى.', 'Le numéro bénéficiaire a changé. Si vous avez déjà payé, contactez le support sans payer à nouveau.'))
      }
      const latest = await fetchPublicServiceBySlug(service.slug)
      const latestGroup = latest?.groups.find(group => group.databaseId === groupDatabaseId)
      const latestPlan = latestGroup?.plans.find(plan => plan.databaseId === planDatabaseId)
      if (latest?.availability !== 'available' || latestGroup?.availability !== 'available' || latestPlan?.availability !== 'available' || Number(latestPlan.price) !== Number(selectedPlan.price) || latestPlan.currency !== selectedPlan.currency) {
        throw new Error(t('تغير السعر أو توفر الخدمة. تواصل مع الدعم إذا دفعت بالفعل، ولا تكرر الدفع.', 'Le prix ou la disponibilité a changé. Si vous avez déjà payé, contactez le support sans repayer.'))
      }
      if (!quote || quote.checkout_enabled !== true || !isDatabaseId(planDatabaseId)) throw new Error('CHECKOUT_DISABLED')
      const currentQuote = await fetchCheckoutQuote(planDatabaseId, appliedCoupon)
      if (currentQuote.checkout_enabled !== true || currentQuote.total_mru !== quote.total_mru || currentQuote.checkout_enabled !== quote.checkout_enabled || currentQuote.discount_type !== quote.discount_type) throw new Error(t('تغير السعر. إذا دفعت بالفعل تواصل مع الدعم ولا تدفع مرة أخرى.', 'Le prix a changé. Si vous avez déjà payé, contactez le support sans repayer.'))
      const extension = paymentProofFile.type === 'image/png' ? 'png' : paymentProofFile.type === 'image/webp' ? 'webp' : 'jpg'
      const reference = Math.floor(100000 + Math.random() * 900000)
      const path = `${auth.user.id}/TEO-${reference}-${Date.now()}.${extension}`
      const { error: uploadError } = await supabase.storage.from(PAYMENT_PROOFS_BUCKET).upload(path, paymentProofFile, {
        cacheControl: '3600', upsert: false, contentType: paymentProofFile.type,
      })
      if (uploadError) throw uploadError
      const emailField = fields.find(field => field.type === 'email')
      const emailValue = emailField ? customerValues[emailField.id] : undefined
      const customerEmail = typeof emailValue === 'string' && emailValue.trim() ? emailValue.trim() : auth.user.email ?? ''
      rpcStarted = true
      const { data, error, status } = await supabase.rpc('customer_create_digital_order_v7', {
        p_terms_accepted: acceptedCancellationTerms,
        p_terms_version: '2026-12-09-v1',
        p_terms_language: isArabic ? 'ar' : 'fr',
        p_service_slug: service.slug,
        p_group_id: groupDatabaseId,
        p_plan_id: planDatabaseId,
        p_customer_name: customerName.trim(),
        p_customer_phone: customerPhone.trim(),
        p_customer_email: customerEmail,
        p_customer_values: valuesForOrder,
        p_payment_method: method.code,
        p_payment_sender_number: paymentSenderNumber.trim(),
        p_payment_proof_path: path,
        p_expected_total: quote.total_mru, p_coupon_code: appliedCoupon,
      })
      if (error) {
        // A lost response can follow a committed order. Keep its receipt in that case.
        if (status >= 400 && status < 500 && status !== 408) { removableProof = path; rpcStarted = false }
        throw error
      }
      const order = Array.isArray(data) ? data[0] : data
      if (typeof order?.order_number !== 'string' || !order.order_number.trim()) {
        throw new Error(t('تعذّر قراءة رقم الطلب. تحقّق من طلباتك.', 'Numéro de commande indisponible. Vérifiez vos commandes.'))
      }
      navigate(`/commande/${order.order_number}`, { replace: true })
    } catch (error) {
      console.error('Digital order submission failed:', error)
      if (removableProof) {
        try {
          const result = await supabase.storage.from(PAYMENT_PROOFS_BUCKET).remove([removableProof])
          if (result.error) console.warn('Unable to remove payment proof:', result.error)
        } catch (cleanupError) {
          console.warn('Unable to remove payment proof:', cleanupError)
        }
      }
      if (rpcStarted) setUncertainSubmission(true)
      const message = error instanceof Error ? error.message : t('تحقّق من حالة الطلب في حسابك.', 'Vérifiez le statut de la commande dans votre compte.')
      setSubmissionError(t(`تعذّر تأكيد الطلب. ${message}`, `Impossible de confirmer la commande. ${message}`))
    } finally { submittingRef.current = false; setIsSubmitting(false) }
  }

  const updateField = (id: string, value: string | boolean) => {
    const normalized = typeof value==='string' && (id==='player-id'||id==='zone-id') ? value.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)) : value
    setCustomerValues(previous => ({ ...previous, [id]: normalized }))
    setSubmissionError(null)
  }

  const renderField = (field: typeof localizedFields[number]) => {
              const value = customerValues[field.id]
              if (field.type === 'checkbox') return <label key={field.id} className="flex items-start gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3">
                <input type="checkbox" checked={value === true} onChange={e => updateField(field.id, e.target.checked)} />
                <span className="text-xs font-bold text-slate-700">{field.label}{field.helpText && <small className="mt-1 block font-normal">{field.helpText}</small>}</span>
              </label>
              return <label key={field.id} className="block text-xs font-black text-slate-600">{field.label} {field.required && <span className="text-red-500">*</span>}
                <input className={inputClass} type={field.type === 'email' ? 'email' : 'text'} inputMode={field.type === 'player_id' || field.id === 'zone-id' ? 'numeric' : undefined} maxLength={field.id === 'zone-id' ? 12 : field.type === 'player_id' ? 32 : undefined} value={typeof value === 'string' ? value : ''} placeholder={field.placeholder ?? ''} onChange={e => updateField(field.id, e.target.value)} />
                {socialFieldError(field.id,value,isArabic,service.slug)&&<small role="alert" className="mt-1 block text-rose-600">{socialFieldError(field.id,value,isArabic,service.slug)}</small>}
                {field.helpText && <small className="mt-1.5 block font-normal text-slate-400">{field.helpText}</small>}
              </label>
              }
  const contactReady = Boolean(customerName.trim() && customerPhone.trim())
  const transferReady = contactReady && fieldsComplete && acceptedCancellationTerms
  const nextHint = !contactReady ? t('أكمل بيانات التواصل.', 'Complétez vos coordonnées.') : !fieldsComplete ? t('أكمل البيانات المطلوبة للخدمة.', 'Complétez les informations du service.') : !acceptedCancellationTerms ? t('وافق على الشروط للمتابعة.', 'Acceptez les conditions pour continuer.') : !quoteReady ? t('انتظر تأكيد السعر.', 'Attendez la confirmation du prix.') : !selectedPayment ? t('اختر وسيلة الدفع.', 'Choisissez votre moyen de paiement.') : !paymentSenderNumber.trim() ? t('أدخل رقم المرسل.', 'Indiquez le numéro expéditeur.') : t('أضف إثبات الدفع.', 'Ajoutez le justificatif de paiement.')
  return <main dir={isArabic?'rtl':'ltr'} className="teo-checkout min-h-[65vh] bg-[#f7f9fc] py-4 sm:py-7">
    <style>{checkoutStyles}</style><Container><div className="mx-auto max-w-xl space-y-3">
      <div className="flex items-center justify-between gap-3"><h1 className="text-xl font-black">{t('الدفع','Paiement')}</h1><Link to={`/services-numeriques/${service.slug}`} className="text-xs font-bold text-blue-600">{t('العودة للخدمة','Retour au service')}</Link></div>
      <fieldset disabled={isSubmitting||uncertainSubmission} className="min-w-0 space-y-3">
        <section className={panel+' space-y-3'}>
          <div className="flex items-center gap-3"><div className="h-11 w-11 shrink-0 overflow-hidden rounded-xl bg-[#192638]"><TeoPlanCover item={{service,group:selectedGroup,plan:selectedPlan}} language={language}/></div><div className="min-w-0"><h2 className="break-words text-sm font-black">{serviceName}</h2><p className="text-xs opacity-70">{groupName} · {planLabel}</p></div></div>
          <div className="flex items-center justify-between gap-3 border-t border-slate-200 pt-3"><span className="text-sm font-semibold">{t('الإجمالي','Total à payer')}</span><span dir="ltr" className="text-lg font-black text-blue-600">{quoteReady?totalLabel:'—'}</span></div>
          {quoteReady&&quote&&quote.discount_mru>0&&<p className="text-xs text-emerald-600">{t('التخفيض','Réduction')} : {quote.discount_mru} MRU</p>}
          {(quoteBusy||!quoteReady||quoteError||quote?.discount_type!=='flash_sale')&&<div className="space-y-2 border-t border-slate-200 pt-2">
              {quote?.checkout_enabled === false &&
  <p role="alert" className="mb-3 rounded-xl bg-amber-100 p-3 font-bold text-amber-900">
    {t(
      'الشراء والدفع غير متاحين حاليًا. يرجى عدم تحويل أي مبلغ.',
      'Les achats et paiements sont indisponibles. Ne transférez aucun montant.'
    )}
  </p>
}
{quoteBusy && <p role="status">{t('جارٍ التحقق من السعر...', 'Vérification du prix…')}</p>}
              {!quoteBusy && !quoteReady && <><p role="alert">{t('تعذر تأكيد السعر. لا تدفع الآن.', 'Prix non confirmé. Ne payez pas maintenant.')}</p><button type="button" className="mt-2 font-bold text-blue-600" onClick={() => void applyCoupon(null)} disabled={Boolean(selectedPaymentCode)}>{t('إعادة المحاولة', 'Réessayer')}</button></>}
              {quoteReady && quote?.checkout_enabled && quote.discount_type !== 'flash_sale' && <details open={appliedCoupon||quoteError?true:undefined}><summary className="cursor-pointer text-sm font-semibold text-blue-600">{t('لديك كوبون؟', 'Vous avez un code promo ?')}</summary><div className="mt-2 text-xs opacity-70">{t('قبل اختيار طريقة الدفع', 'Avant de choisir le moyen de paiement')}</div><><div className="mt-2 flex gap-2"><input className={inputClass} placeholder={t('رمز التخفيض', 'Code promo')} aria-label={t('رمز التخفيض', 'Code promo')} maxLength={40} value={couponInput} disabled={Boolean(selectedPaymentCode) || quote.discount_type === 'flash_sale'} onChange={e => setCouponInput(e.target.value)} /><button type="button" className="rounded-xl bg-blue-600 px-3 text-white disabled:opacity-50" disabled={Boolean(selectedPaymentCode) || quoteBusy || quote.discount_type === 'flash_sale'} onClick={() => void applyCoupon(couponInput.trim().toUpperCase())}>{t('تطبيق', 'Appliquer')}</button></div>{appliedCoupon && <p className="mt-2 text-sm font-semibold text-emerald-600">{t('الكوبون المطبق', 'Code appliqué')} : {appliedCoupon}</p>}{appliedCoupon && <button type="button" disabled={Boolean(selectedPaymentCode)} className="mt-2 text-blue-600" onClick={() => void applyCoupon(null)}>{t('إزالة الكوبون', 'Retirer le code')}</button>}</></details>}
              {quoteError && <p role="alert" className="mt-2 text-red-600">{checkoutCouponError(quoteError, t('ar','fr') === 'ar')}</p>}
</div>}
        </section>
        <MissingCheckoutContact key={authenticatedUserId} ar={isArabic} name={customerName} phone={customerPhone} onName={setCustomerName} onPhone={setCustomerPhone} disabled={isSubmitting||uncertainSubmission}/>
        {(localizedFields.length>0||isSnapGift||warning||deliveryHint)&&<section className={panel+' space-y-3'}><h2 className="text-sm font-bold">{t('بيانات الخدمة','Informations du service')}</h2>
{deliveryHint&&<p className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-xs leading-5 text-slate-600">{deliveryHint}</p>}{fields.some(field=>field.id==='teo-assist-username')&&<div className="space-y-2"><Link to="/assistance" className="inline-flex rounded-xl border border-blue-500 px-4 py-2 text-sm font-bold text-blue-600">{t('التواصل مع خدمة الزبناء','Contacter le service client')}</Link>{service.slug==='tiktok-coins'&&<a href="https://www.tiktok.com/coin" target="_blank" rel="noopener noreferrer" className="block text-xs font-bold text-blue-600">{t('صفحة شحن TikTok الرسمية (للتحقق من الأهلية)','Page officielle TikTok (vérifier votre éligibilité)')}</a>}{service.slug==='snapchat-plus'&&<p className="text-xs text-slate-500">{t('بعد التفعيل تحقق من الاشتراك وغيّر كلمة مرورك وفعّل المصادقة الثنائية.','Après activation, vérifiez l’abonnement, changez votre mot de passe et activez la double authentification.')}</p>}</div>}{localizedFields.length > 0 && <div className="space-y-3">
              {localizedFields.filter(field=>field.required).map(renderField)}
              {localizedFields.some(field=>!field.required)&&<details><summary className="cursor-pointer text-xs font-semibold text-blue-600">{t('معلومات إضافية (اختيارية)','Informations facultatives')}</summary><div className="mt-2 space-y-3">{localizedFields.filter(field=>!field.required).map(renderField)}</div></details>}
            </div>}
            {isSnapGift && <div className="mt-3 space-y-2 rounded-xl border border-amber-300/50 p-3"><label className="block text-xs font-bold">{t('لقطة شاشة ملف Snapchat *','Capture du profil Snapchat *')}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={isSubmitting||uncertainSubmission} className="mt-2 block w-full text-xs" onChange={e=>{const f=e.currentTarget.files?.[0];setSnapProfileFile(null);if(f&&['image/png','image/jpeg','image/webp'].includes(f.type)&&f.size>0&&f.size<=5*1024*1024){setSnapProfileFile(f);setSubmissionError(null)}else if(f){setSubmissionError(t('صورة JPG أو PNG أو WEBP بحد أقصى 5 MB','Image JPG, PNG ou WEBP, 5 Mo maximum'));e.currentTarget.value=''}}}/></label>{snapProfileFile&&<p role="status" className="break-all text-xs font-bold text-emerald-600">✓ {snapProfileFile.name}</p>}<p className="text-xs">{t('ارفع صورة يظهر فيها اسم المستخدم فقط، دون محادثات أو بيانات حساسة. بعد الدفع اقبل طلب صداقتنا على Snapchat ثم فعّل الهدية. لا كلمة مرور أو رمز تحقق.','Importez une capture montrant votre nom d’utilisateur, sans messages privés ni données sensibles. Après paiement, acceptez notre demande d’ajout Snapchat puis activez le cadeau. Aucun mot de passe ni code de vérification.')}</p></div>}
            {warning && <div className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs leading-5 text-amber-700"><strong>{t('مهم', 'Important')}</strong><p>{warning}</p></div>}
</section>}
<section className={panel+' space-y-3'}><h2 className="text-sm font-bold">{t('وسيلة الدفع','Moyen de paiement')}</h2>
            {freeQuote ? <div role="status" className="rounded-xl border border-emerald-300 bg-emerald-50 p-4 text-sm font-bold text-emerald-800">{t('خصم 100% — إجمالي الطلب 0 MRU. لا تحول أي مبلغ ولا ترفع إثبات دفع.', 'Remise de 100 % — total 0 MRU. Aucun virement ni justificatif requis.')}</div> : paymentMethodsLoading ? <div className="rounded-2xl bg-slate-50 p-5 text-center text-xs">{t('جارٍ تحميل وسائل الدفع...', 'Chargement des moyens de paiement...')}</div>
              : paymentLoadError ? <div role="alert" className="rounded-xl border border-amber-500/40 p-4 text-sm"><p>{t('تعذر التحقق من وسائل الدفع. لا تحول أي مبلغ الآن.', 'Impossible de vérifier les moyens de paiement. Ne faites aucun virement pour le moment.')}</p><button type="button" className="mt-2 font-bold text-blue-500" onClick={() => void loadPaymentMethods()}>{t('إعادة المحاولة','Réessayer')}</button></div>
              : paymentChanged ? <div role="alert" className="mt-4 space-y-3 rounded-xl border border-amber-500/40 p-4 text-sm"><p>{t('تغيرت بيانات الدفع. إذا دفعت بالفعل، تواصل مع الدعم ولا تدفع مرة أخرى.', 'Les coordonnées de paiement ont changé. Si vous avez déjà payé, contactez le support sans repayer.')}</p><Link to="/assistance" className="block font-bold text-blue-500">{t('الدعم','Assistance')}</Link><button type="button" className="rounded-lg border border-slate-500 px-3 py-2 font-bold" onClick={() => { setPaymentChanged(false); setPaymentProofFile(null); setPaymentSenderNumber('') }}>{t('لم أدفع بعد — اختيار وسيلة دفع','Je n’ai pas encore payé — choisir un moyen')}</button></div>
              : paymentMethods.length ? <SimplePaymentPicker ar={isArabic} methods={paymentMethods} selectedCode={selectedPaymentCode} disabled={!quoteReady} onChoose={method=>{
                if(!quoteReady)return
                if(method.code!==selectedPaymentCode){
                  if(selectedPaymentCode&&(transferReady||paymentProofFile||paymentSenderNumber.trim())&&!window.confirm(t('إذا دفعت بالفعل، لا تغير وسيلة الدفع. هل أنت متأكد أنك لم تدفع؟','Si vous avez déjà payé, ne changez pas de moyen. Confirmez-vous ne pas avoir payé ?')))return
                  setPaymentProofFile(null);setPaymentSenderNumber('')
                }
                paymentSnapshot.current=method;setSelectedPaymentCode(method.code);setSubmissionError(null)
              }}/> : <div className="mt-4 rounded-2xl bg-amber-50 p-4 text-center text-xs text-amber-700">{t('لا توجد وسيلة دفع متاحة حاليًا.', 'Aucun moyen de paiement n’est disponible actuellement.')}</div>}
            <SimpleConsent ar={isArabic} accepted={acceptedCancellationTerms} onChange={setAcceptedCancellationTerms} disabled={isSubmitting||uncertainSubmission}/>
            {!freeQuote && quoteReady && !paymentMethodsLoading && !paymentLoadError && !paymentChanged && selectedPayment && transferReady && <div className="teo-simple-stack">
              <SimpleTransfer ar={isArabic} method={selectedPayment} amount={totalLabel} disabled={isSubmitting||uncertainSubmission} onError={setSubmissionError}/>
              <label className="teo-simple-field"><span>{(isArabic?selectedPayment.sender_label_ar:selectedPayment.sender_label_fr)||t('رقم المرسل','Numéro de l’expéditeur')}</span>
                <input dir="ltr" className="teo-simple-input" inputMode={selectedPayment.payment_type==='phone_number'?'tel':'text'} autoComplete="off" type="text" maxLength={100} required value={paymentSenderNumber} onChange={e=>{setPaymentSenderNumber(e.target.value);setSubmissionError(null)}} placeholder={t('رقم الحساب الذي دفعت منه','Compte ayant effectué le transfert')}/>
              </label>
              <SimpleProof ar={isArabic} proof={paymentProofFile} onChange={handlePaymentProofChange} onRemove={()=>setPaymentProofFile(null)} disabled={isSubmitting||uncertainSubmission}/>
            </div>}
{!freeQuote&&selectedPayment&&<button type="button" className="text-xs font-semibold text-blue-600" onClick={()=>{if(!window.confirm(t('تأكد أنك لم تحول أي مبلغ قبل تغيير الطلب. هل تريد المتابعة؟','Vérifiez que vous n’avez effectué aucun transfert avant de modifier la commande. Continuer ?')))return;setSelectedPaymentCode('');paymentSnapshot.current=null;setPaymentSenderNumber('');setPaymentProofFile(null)}}>{t('تغيير الاختيار قبل الدفع','Modifier avant paiement')}</button>}
        </section>
      </fieldset>
      {submissionError&&<p role="alert" className="rounded-xl bg-red-50 p-3 text-xs font-bold text-red-600">{submissionError}</p>}
      {uncertainSubmission&&<p role="alert" className="rounded-xl bg-amber-50 p-3 text-sm">{t('قد يكون الطلب قد سُجل. تحقق من طلباتك أو تواصل مع الدعم قبل إعادة المحاولة. لا تدفع مرة أخرى.', 'La commande a peut-être été enregistrée. Vérifiez vos commandes ou contactez le support avant de réessayer. Ne payez pas à nouveau.')}</p>}
      {!canConfirmPayment&&!isSubmitting&&!uncertainSubmission&&<p className="text-center text-xs opacity-80">{nextHint}</p>}
      <button type="button" disabled={!canConfirmPayment} onClick={()=>void handleSubmitOrder()} className="h-12 w-full rounded-xl bg-blue-600 text-sm font-bold text-white disabled:opacity-40">{isSubmitting?t('جارٍ إرسال الطلب…','Envoi…'):freeQuote?t('تأكيد الطلب المجاني','Confirmer la commande gratuite'):t('إرسال الطلب','Envoyer la commande')}</button>
      <p className="text-center text-xs opacity-75">{freeQuote?t('تابع الطلب من حسابك.','Suivez votre commande depuis votre compte.'):t('بعد تأكيد الدفع، تابع استلام الخدمة من طلباتك.','Après validation du paiement, retrouvez votre service dans Mes commandes.')}</p>
    </div></Container></main>
}
export default DigitalCheckoutPage

// TEO DIGITAL REPAIR V7
