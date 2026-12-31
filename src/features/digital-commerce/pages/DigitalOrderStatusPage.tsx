// TEO_ORDER_REPAIR_V1
import '../components/compactOrderDelivery.css'
// TEO_FINAL_EXPERIENCE_V1
import '../../../styles/finalDelivery.css'
import SocialTargetDetails from '../components/SocialTargetDetails'
import { copyText } from '../../../lib/copyText'
import { ExternalLink } from 'lucide-react'
import OrderCompletionContact from '../components/OrderCompletionContact'
import { deliveryMethod, needsOrderContact, safeDeliveryLink, hasDirectSocialTarget } from '../utils/orderDelivery'
import { TeoPrintableOrder } from '../components/TeoPrintableOrder'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ChangeEvent,
} from 'react'

import {
  Link,
  useLocation,
  useNavigate,
  useParams,
} from 'react-router-dom'

import Container from '../../../components/layout/Container'
import { useLanguage } from '../../../i18n/LanguageContext'
import { supabase } from '../../../lib/supabase'

type EsimDeliveryDetails = {
  smdp: string
  iccid: string
  confirmation: string
  instructionsAr: string
  instructionsFr: string
  activationUrl: string
}

const ESIM_DELIVERY_PREFIX = 'TEO_ESIM_V1:'

function emptyEsimDelivery(): EsimDeliveryDetails {
  return {
    smdp:'',
    iccid:'',
    confirmation:'',
    instructionsAr:'',
    instructionsFr:'',
    activationUrl:''
  }
}

function decodeEsimDelivery(
  note: string | null | undefined
): EsimDeliveryDetails | null {
  if (!note?.startsWith(ESIM_DELIVERY_PREFIX)) {
    return null
  }

  try {
    const raw = JSON.parse(
      note.slice(ESIM_DELIVERY_PREFIX.length)
    )

    if (!raw || typeof raw !== 'object') {
      return null
    }

    const result = emptyEsimDelivery()

    for (
      const key of Object.keys(result) as
        (keyof EsimDeliveryDetails)[]
    ) {
      result[key] =
        typeof raw[key] === 'string'
          ? raw[key]
          : ''
    }

    return result

  } catch {
    return null
  }
}

function EsimDeliveryPanel({
  details,
  code,
  ar
}:{
  details:EsimDeliveryDetails
  code:string|null
  ar:boolean
}) {
  const [copied,setCopied] = useState('')
  const [copyError,setCopyError] = useState(false)

  const t = (a:string,f:string) =>
    ar ? a : f

  const rows = [
    {
      key:'smdp',
      label:'Adresse SM-DP+',
      value:details.smdp
    },
    {
      key:'code',
      label:t(
        'رمز التفعيل اليدوي',
        'Code d’activation'
      ),
      value:code ?? ''
    },
    {
      key:'iccid',
      label:'ICCID',
      value:details.iccid
    },
    {
      key:'confirmation',
      label:t(
        'رمز التأكيد',
        'Code de confirmation'
      ),
      value:details.confirmation
    }
  ].filter(row=>row.value.trim()!=='')

  const instruction =
    ar
      ? details.instructionsAr
      : details.instructionsFr

  const otherInstruction =
    ar
      ? details.instructionsFr
      : details.instructionsAr

  const copyValue = async(
    key:string,
    value:string
  )=>{
    try {
      await navigator.clipboard.writeText(value)
      setCopied(key)
      setCopyError(false)
    } catch {
      setCopyError(true)
    }
  }

  return (
    <section className="space-y-4">

      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-4">
        <h3 className="text-lg font-black text-emerald-800">
          {t(
            'باقتك eSIM جاهزة!',
            'Votre eSIM est prête !'
          )}
        </h3>

        <p className="mt-2 text-sm text-emerald-700">
          {t(
            'احتفظ بمعلومات التفعيل ولا تشاركها مع الآخرين.',
            'Conservez vos données d’activation en sécurité.'
          )}
        </p>
      </div>

      {rows.length>0&&
        <div className="space-y-3">

          <h3 className="font-black">
            {t(
              'التثبيت اليدوي',
              'Installation manuelle'
            )}
          </h3>

          {rows.map(row=>
            <div
              key={row.key}
              className="rounded-xl border border-slate-200 bg-slate-50 p-4"
            >
              <p className="text-xs font-bold text-slate-500">
                {row.label}
              </p>

              <div className="mt-2 flex items-center gap-3">

                <p
                  dir="ltr"
                  className="min-w-0 flex-1 select-all break-all text-left text-sm font-bold text-slate-950"
                >
                  {row.value}
                </p>

                <button
                  type="button"
                  onClick={()=>void copyValue(
                    row.key,
                    row.value
                  )}
                  className="rounded-lg bg-blue-600 px-3 py-2 text-xs font-bold text-white"
                >
                  {copied===row.key
                    ?t('تم النسخ','Copié')
                    :t('نسخ','Copier')}
                </button>

              </div>
            </div>
          )}

          {copyError&&
            <p className="text-xs text-red-600">
              {t(
                'تعذر النسخ تلقائياً. حدد النص وانسخه يدوياً.',
                'Sélectionnez le texte pour le copier.'
              )}
            </p>
          }

        </div>
      }

      {/^https:\/\//i.test(details.activationUrl)&&
        <a
          href={details.activationUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="block rounded-xl bg-blue-600 p-4 text-center font-bold text-white"
        >
          {t(
            'فتح رابط التفعيل',
            'Ouvrir le lien d’activation'
          )}
        </a>
      }

      {(instruction||otherInstruction)&&
        <div className="rounded-xl border p-4">

          <h3 className="font-black">
            {t(
              'تعليمات التثبيت',
              'Instructions d’installation'
            )}
          </h3>

          {!instruction&&otherInstruction&&
            <p className="mt-2 text-xs opacity-75">
              {t(
                'التعليمات متوفرة بالفرنسية.',
                'Instructions disponibles en arabe.'
              )}
            </p>
          }

          <p
            dir={instruction
              ?ar?'rtl':'ltr'
              :ar?'ltr':'rtl'}
            className="mt-3 whitespace-pre-wrap break-words text-sm leading-7"
          >
            {instruction||otherInstruction}
          </p>

        </div>
      }

      <div className="rounded-xl border p-4">

        <h3 className="font-black">
          {t('دليل التثبيت','Guide d’installation')}
        </h3>

        <details className="mt-3">
          <summary className="cursor-pointer font-bold">
            iPhone / iOS
          </summary>

          <p className="mt-2 text-sm leading-7">
            {t(
              'افتح الإعدادات، ثم البيانات الخلوية، ثم إضافة eSIM. اختر رمز QR أو إدخال التفاصيل يدوياً.',
              'Ouvrez Réglages, Données cellulaires, puis Ajouter une eSIM. Scannez le QR Code ou saisissez les informations manuellement.'
            )}
          </p>
        </details>

        <details className="mt-3">
          <summary className="cursor-pointer font-bold">
            Android
          </summary>

          <p className="mt-2 text-sm leading-7">
            {t(
              'افتح الإعدادات ثم الشبكة أو إدارة شرائح SIM، واختر إضافة eSIM. تختلف أسماء القوائم حسب الجهاز.',
              'Ouvrez les paramètres réseau ou le gestionnaire SIM, puis choisissez Ajouter une eSIM. Les menus varient selon le téléphone.'
            )}
          </p>
        </details>

        <p className="mt-4 text-xs leading-6">
          {t(
            'راجع سياسة تفعيل باقتك قبل تثبيتها. لا تحذف eSIM بعد التثبيت دون التواصل مع الدعم.',
            'Vérifiez les conditions d’activation avant installation. Ne supprimez pas votre eSIM sans consulter le support.'
          )}
        </p>

      </div>

    </section>
  )
}

function PrivateEsimQr({
  path,
  ar
}:{
  path:string
  ar:boolean
}) {
  const [visible,setVisible] = useState(false)
  const [url,setUrl] = useState('')
  const [loading,setLoading] = useState(false)
  const [error,setError] = useState('')
  const [retry,setRetry] = useState(0)

  useEffect(()=>{
    if(!visible) return

    let active = true
    let objectUrl = ''

    setUrl('')
    setError('')
    setLoading(true)

    const load = async()=>{
      try {
        const {data,error} =
          await supabase.storage
            .from('teo-esim-qr')
            .download(path)

        if(error) throw error

        if(!data || !active) return

        objectUrl = URL.createObjectURL(data)
        setUrl(objectUrl)

      } catch {
        if(active) {
          setError(
            ar
              ? 'تعذر فتح رمز التفعيل.'
              : 'Impossible de charger le QR Code.'
          )
        }
      } finally {
        if(active) setLoading(false)
      }
    }

    void load()

    return ()=>{
      active=false
      if(objectUrl) URL.revokeObjectURL(objectUrl)
    }

  },[visible,path,ar,retry])

  return (
    <section className="rounded-2xl border border-blue-200 bg-white p-4 text-center dark:border-slate-700 dark:bg-slate-900">

      <h3 className="font-black">
        {ar?'رمز تفعيل eSIM':'QR Code eSIM'}
      </h3>

      <p className="mt-2 text-xs leading-6 text-slate-500 dark:text-slate-300">
        {ar
          ?'هذا الرمز خاص بطلبك. لا تشاركه مع أي شخص.'
          :'Ce QR Code est personnel. Ne le partagez pas.'}
      </p>

      <button
        type="button"
        onClick={()=>setVisible(v=>!v)}
        className="mt-3 rounded-xl bg-blue-600 px-5 py-3 text-sm font-bold text-white"
      >
        {visible
          ?(ar?'إخفاء الرمز':'Masquer')
          :(ar?'إظهار رمز التفعيل':'Afficher le QR Code')}
      </button>

      {visible&&loading&&
        <p className="mt-3 text-sm">
          {ar?'جارٍ التحميل...':'Chargement...'}
        </p>
      }

      {visible&&error&&
        <div className="mt-3 space-y-2">
          <p role="alert" className="text-sm text-red-600">
            {error}
          </p>
          <button
            type="button"
            className="text-blue-600"
            onClick={()=>setRetry(n=>n+1)}
          >
            {ar?'إعادة المحاولة':'Réessayer'}
          </button>
        </div>
      }

      {visible&&url&&!loading&&
        <div className="mt-4 space-y-3">
          <img
            src={url}
            alt="eSIM QR Code"
            className="mx-auto aspect-square w-full max-w-[280px] rounded-xl bg-white object-contain p-3"
          />

          <a
            href={url}
            download="TEO-eSIM-QR"
            className="inline-block rounded-xl border px-4 py-2 text-sm font-bold"
          >
            {ar?'حفظ الصورة':'Enregistrer le QR Code'}
          </a>
        </div>
      }

    </section>
  )
}

type LocalizedText = {
  fr: string
  ar: string
}

type OrderStatus =
  | 'payment_review'
  | 'payment_partial'
  | 'payment_confirmed'
  | 'processing'
  | 'fulfillment_sent'
  | 'disputed'
  | 'completed'
  | 'cancelled'
  | 'refunded'

type OrderState = {
  orderNumber?: string
  serviceName?: string
  status?: OrderStatus

  orderType?: 'esim'

  countryName?: LocalizedText
  countryFlag?: string

  planData?: LocalizedText
  planDuration?: LocalizedText
  planPrice?: string

  paymentMethod?: string
  senderNumber?: string
}

function CustomerServiceLogo({slug,name}:{slug:string;name:string}) {
  const [logos,setLogos]=useState({light:'',dark:''})
  useEffect(()=>{let active=true;setLogos({light:'',dark:''});const load=async()=>{
    const result=await supabase.from('service_logos').select('logo_path,logo_light_path,logo_dark_path').eq('service_slug',slug).maybeSingle()
    const legacy=result.error?await supabase.from('service_logos').select('logo_path').eq('service_slug',slug).maybeSingle():null
    const general=result.data?.logo_path||legacy?.data?.logo_path
    const light=result.data?.logo_light_path||general||result.data?.logo_dark_path
    const dark=result.data?.logo_dark_path||general||result.data?.logo_light_path
    const url=(path:string|undefined|null)=>path?supabase.storage.from('service-logos').getPublicUrl(path).data.publicUrl:''
    const fallback=await supabase.from('digital_services').select('image_url').eq('slug',slug).maybeSingle()
    if(active)setLogos({light:url(light)||fallback.data?.image_url||'',dark:url(dark)||fallback.data?.image_url||''})
  };void load().catch(()=>{});return()=>{active=false}},[slug])
  const logo=(src:string,mode:string)=><img key={src+mode} src={src||undefined} alt={name} className={'teo-delivery-logo-'+mode+' h-full w-full object-contain p-2'} onError={e=>{e.currentTarget.style.display='none'}}/>
  return <div className="teo-delivery-logo relative flex h-16 w-16 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-slate-800 bg-slate-900 shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:border-slate-200 dark:bg-slate-100"><bdi className="absolute text-sm font-bold text-white/80 dark:text-slate-600">{name.trim().slice(0,2).toUpperCase()}</bdi>{logos.light&&logo(logos.light,'light')}{logos.dark&&logo(logos.dark,'dark')}</div>
}
function CustomerRefundReceipt({orderId,ar}:{orderId:string;ar:boolean}) {
  const [receipt,setReceipt]=useState<{amount:number;currency:string;reason:string;proof_path:string;created_at:string}|null>(null)
  const [error,setError]=useState(false)
  const [busy,setBusy]=useState(false)
  useEffect(()=>{let active=true;setReceipt(null);setError(false);void supabase.from('teo_order_refunds').select('amount,currency,reason,proof_path,created_at').eq('order_id',orderId).maybeSingle().then(({data,error})=>{if(active){setReceipt(data);setError(!!error)}});return()=>{active=false}},[orderId])
  async function openProof(){if(!receipt||busy)return;setBusy(true);setError(false);try{const {data,error}=await supabase.storage.from('teo-refund-proofs').createSignedUrl(receipt.proof_path,120);if(error||!data?.signedUrl)throw error||new Error('proof');window.location.assign(data.signedUrl)}catch{setError(true)}finally{setBusy(false)}}
  return <div className="mt-3 space-y-2">{receipt&&<><p className="text-xl font-bold"><bdi>{receipt.amount} {receipt.currency}</bdi></p><p className="whitespace-pre-wrap break-words" dir="auto">{receipt.reason}</p><p className="text-xs"><bdi>{new Date(receipt.created_at).toLocaleString('fr-FR',{timeZone:'Africa/Nouakchott'})}</bdi></p><button type="button" disabled={busy} onClick={()=>void openProof()} className="rounded-xl bg-blue-600 px-4 py-3 text-sm font-bold text-white">{ar?'عرض إثبات الاسترداد':'Voir la preuve de remboursement'}</button></>}{error&&<p className="text-sm" role="alert">{ar?'تعذر تحميل الإثبات. أعد المحاولة.':'Preuve inaccessible. Réessayez.'}</p>}</div>
}

type DigitalOrderRow = {
  id: string
  order_number: string
  user_id: string

  service_slug: string | null
  service_name: string

  group_id: string | null
  group_name: string | null

  plan_id: string | null
  plan_label: string
  teo_order_details?: Record<string, unknown> | null

  quantity: number | null
  unit_price: number | null
  total_amount: number

  currency: string

  customer_name: string
  customer_email: string | null
  customer_phone: string

  customer_values:
    | Record<string, unknown>
    | null

  payment_method: string | null
  payment_method_name: string | null
  payment_sender_number: string | null
  payment_proof_path: string | null

  amount_received: number | null
  amount_remaining: number | null

  payment_issue_code: string | null
  payment_issue_reason: string | null
  payment_issue_at: string | null

  payment_completion_requested_at: string | null

  payment_completion_sender_number: string | null
  payment_completion_proof_path: string | null
  payment_completion_submitted_at: string | null
  payment_completion_amount: number | null
  payment_completion_note: string | null

  fulfillment_type: string | null
  preparation_locked?: boolean
  fulfillment_status: string | null

  fulfillment_email: string | null
  fulfillment_password: string | null
  fulfillment_code: string | null
  fulfillment_link: string | null
  fulfillment_note: string | null

  fulfillment_sent_at: string | null
  customer_confirmed_at: string | null

  dispute_status: string | null
  dispute_reason_code: string | null
  dispute_reason: string | null
  dispute_opened_at: string | null
  dispute_resolved_at: string | null
  dispute_resolution: string | null

  status: string

  rejection_code: string | null
  rejection_reason: string | null
  rejected_at: string | null

  created_at: string
  updated_at: string
}

type DigitalOrderReviewRow = {
  id: string
  order_id: string
  order_number: string
  user_id: string
  rating: number
  comment: string | null
  created_at: string
  updated_at: string
}

type DisputeReason = {
  code: string
  fr: string
  ar: string
}

type ToastState = {
  type:
    | 'success'
    | 'error'
    | 'info'

  message: string
}

const PAYMENT_PROOFS_BUCKET =
  'payment-proofs'

const disputeReasons: DisputeReason[] = [
  {
    code:
      'service_not_received',

    fr:
      "Je n'ai pas reçu le service",

    ar:
      'لم أستلم الخدمة',
  },
  {
    code:
      'credentials_not_working',

    fr:
      'Les identifiants ne fonctionnent pas',

    ar:
      'بيانات الدخول لا تعمل',
  },
  {
    code:
      'invalid_code_or_link',

    fr:
      "Le code ou le lien d'activation ne fonctionne pas",

    ar:
      'الكود أو رابط التفعيل لا يعمل',
  },
  {
    code:
      'wrong_service',

    fr:
      'Le service reçu ne correspond pas à ma commande',

    ar:
      'الخدمة المستلمة مختلفة عن طلبي',
  },
  {
    code:
      'wrong_duration',

    fr:
      "La durée ou l'abonnement est incorrect",

    ar:
      'مدة الاشتراك أو الخطة غير صحيحة',
  },
  {
    code:
      'other',

    fr:
      'Autre problème',

    ar:
      'مشكلة أخرى',
  },
]

function normalizeStatus(
  status?: string | null,
): OrderStatus {
  if (
    status === 'payment_partial' ||
    status === 'payment_confirmed' ||
    status === 'processing' ||
    status === 'fulfillment_sent' ||
    status === 'disputed' ||
    status === 'completed' ||
    status === 'cancelled' ||
    status === 'refunded'
  ) {
    return status
  }

  return 'payment_review'
}

function readString(
  value: unknown,
  fallback = '',
) {
  return typeof value ===
    'string'
    ? value
    : fallback
}

function getFileExtension(
  file: File,
) {
  const extension =
    file.name
      .split('.')
      .pop()
      ?.toLowerCase()
      .replace(
        /[^a-z0-9]/g,
        '',
      )
      .slice(
        0,
        8,
      )

  if (extension) {
    return extension
  }

  if (
    file.type ===
    'image/png'
  ) {
    return 'png'
  }

  if (
    file.type ===
    'image/webp'
  ) {
    return 'webp'
  }

  if (
    file.type ===
    'application/pdf'
  ) {
    return 'pdf'
  }

  return 'jpg'
}

function OrderSupportButton({orderId,orderNumber,ar}:{orderId:string;orderNumber:string;ar:boolean}) {
  const navigate = useNavigate()
  const [busy,setBusy] = useState(false)
  const [error,setError] = useState(false)
  const lock = useRef(false)
  async function openChat() {
    if (lock.current) return
    lock.current = true; setBusy(true); setError(false)
    try {
      const {data,error} = await supabase.rpc('teo_order_conversation_v7', {
        p_subject: `TEO · ${orderNumber}`, p_order_id: orderId,
      })
      if (error || typeof data !== 'string' || !data) throw error || new Error('CHAT_UNAVAILABLE')
      navigate(`/assistance?conversation=${encodeURIComponent(data)}`)
    } catch { setError(true) } finally { lock.current = false; setBusy(false) }
  }
  return <div className="space-y-2"><button type="button" disabled={busy} onClick={()=>void openChat()} className="flex min-h-[46px] w-full items-center justify-center rounded-xl bg-blue-600 px-4 text-sm font-bold text-white disabled:opacity-50">{busy ? (ar?'جاري فتح المحادثة…':'Ouverture…') : (ar?'محادثة مباشرة حول الطلب':'Discuter de cette commande')}</button>{error&&<p role="alert" className="text-sm text-rose-600">{ar?'تعذر فتح المحادثة. أعد المحاولة.':'Conversation inaccessible. Réessayez.'}</p>}</div>
}

import { CartOrderNotice } from './CartOrderPage'

function DigitalOrderStatusPage() {
  const {
    orderNumber,
  } =
    useParams()

  const location =
    useLocation()

  const navigate =
    useNavigate()

  const {
    language,
    formatCurrencyText,
  } =
    useLanguage()

  const isArabic =
    language ===
    'ar'

  const state =
    (
      location.state as
        | OrderState
        | null
    ) ??
    null

  const resolvedOrderNumber =
    orderNumber ??
    state?.orderNumber ??
    ''

  const [
    digitalOrder,
    setDigitalOrder,
  ] =
    useState<
      DigitalOrderRow | null
    >(null)

  const [
    isLoading,
    setIsLoading,
  ] =
    useState(true)

  const [
    isRefreshing,
    setIsRefreshing,
  ] =
    useState(false)

  const [
    errorMessage,
    setErrorMessage,
  ] =
    useState<
      string | null
    >(null)

  const [
    isConfirmingReceipt,
    setIsConfirmingReceipt,
  ] =
    useState(false)

  const [
    disputeOpen,
    setDisputeOpen,
  ] =
    useState(false)

  const [
    selectedDisputeCode,
    setSelectedDisputeCode,
  ] =
    useState('')

  const [
    disputeDescription,
    setDisputeDescription,
  ] =
    useState('')

  const [
    isSubmittingDispute,
    setIsSubmittingDispute,
  ] =
    useState(false)

  const [
    showPassword,
    setShowPassword,
  ] =
    useState(false)

  const [
    toast,
    setToast,
  ] =
    useState<
      ToastState | null
    >(null)

  const [
    paymentCompletionOpen,
    setPaymentCompletionOpen,
  ] =
    useState(false)

  const [
    completionSenderNumber,
    setCompletionSenderNumber,
  ] =
    useState('')

  const [
    completionProofFile,
    setCompletionProofFile,
  ] =
    useState<
      File | null
    >(null)

  const [
    isSubmittingCompletion,
    setIsSubmittingCompletion,
  ] =
    useState(false)

  const [
    paymentReceiverNumber,
    setPaymentReceiverNumber,
  ] =
    useState('')

  const [
    isLoadingPaymentReceiver,
    setIsLoadingPaymentReceiver,
  ] =
    useState(false)

  const [
    copiedPaymentNumber,
    setCopiedPaymentNumber,
  ] =
    useState(false)

  const [
    review,
    setReview,
  ] =
    useState<
      DigitalOrderReviewRow | null
    >(null)

  const [
    reviewLoading,
    setReviewLoading,
  ] =
    useState(false)

  const [
    selectedRating,
    setSelectedRating,
  ] =
    useState(0)

  const [
    hoveredRating,
    setHoveredRating,
  ] =
    useState(0)

  const [
    reviewComment,
    setReviewComment,
  ] =
    useState('')

  const [
    isSubmittingReview,
    setIsSubmittingReview,
  ] =
    useState(false)

  const showToast =
    useCallback(
      (
        nextToast:
          ToastState,
      ) => {
        setToast(
          nextToast,
        )

        window.setTimeout(
          () => {
            setToast(
              null,
            )
          },
          4200,
        )
      },
      [],
    )

  const orderRequest = useRef(0)
  const loadDigitalOrder =
    useCallback(
      async (
        showRefresh =
          false,
      ) => {
        const request = ++orderRequest.current
        if (
          !resolvedOrderNumber
        ) {
          setIsLoading(false)
          return
        }

        if (
          showRefresh
        ) {
          setIsRefreshing(
            true,
          )
        }

        setErrorMessage(
          null,
        )

        try {
        const {
          data:
            userData,
          error:
            userError,
        } =
          await supabase.auth
            .getUser()

        if (request !== orderRequest.current) return
        if (
          userError ||
          !userData.user
        ) {
          navigate(
            `/connexion?redirect=${encodeURIComponent(
              `/commande/${resolvedOrderNumber}`,
            )}`,
            {
              replace:
                true,
            },
          )

          return
        }

        const {
          data,
          error,
        } =
          await supabase
            .from(
              'digital_orders',
            )
            .select(
              `
                id,
                order_number,
                user_id,
                service_slug,
                service_name,
                group_id,
                group_name,
                plan_id,
                plan_label,
                quantity,
                unit_price,
                total_amount,
                currency,
                customer_name,
                customer_email,
                customer_phone,
                customer_values,
                payment_method,
                payment_method_name,
                payment_sender_number,
                payment_proof_path,
                amount_received,
                amount_remaining,
                payment_issue_code,
                payment_issue_reason,
                payment_issue_at,
                payment_completion_requested_at,
                payment_completion_sender_number,
                payment_completion_proof_path,
                payment_completion_submitted_at,
                payment_completion_amount,
                payment_completion_note,
                fulfillment_type,
                preparation_locked,
                fulfillment_status,
                fulfillment_email,
                fulfillment_password,
                fulfillment_code,
                fulfillment_link,
                fulfillment_note,
                fulfillment_sent_at,
                customer_confirmed_at,
                dispute_status,
                dispute_reason_code,
                dispute_reason,
                dispute_opened_at,
                dispute_resolved_at,
                dispute_resolution,
                status,
                rejection_code,
                rejection_reason,
                rejected_at,
                created_at,
                updated_at
              `,
            )
            .eq(
              'order_number',
              resolvedOrderNumber,
            )
            .eq(
              'user_id',
              userData.user.id,
            )
            .maybeSingle()

        if (request !== orderRequest.current) return
        if (
          error
        ) {
          console.error(
            'Unable to load digital order:',
            error,
          )

          setErrorMessage(
            error.message,
          )

          setDigitalOrder(
            null,
          )

          setIsLoading(
            false,
          )

          setIsRefreshing(
            false,
          )

          return
        }

        const order = data as DigitalOrderRow | null
        if (order && order.service_slug !== 'esim' && (['fulfillment_sent', 'completed', 'disputed'].includes(order.status) || needsOrderContact(order.fulfillment_type,order.status,order.service_slug,order.customer_values))) {
          try {
            const { data: snapshot, error: snapshotError } = await supabase
              .from('digital_orders')
              .select('teo_order_details')
              .eq('id', order.id)
              .eq('user_id', userData.user.id)
              .maybeSingle()
            if (!snapshotError && snapshot?.teo_order_details && typeof snapshot.teo_order_details === 'object' && !Array.isArray(snapshot.teo_order_details)) {
              order.teo_order_details = snapshot.teo_order_details as Record<string, unknown>
            }
          } catch { /* Keep the original order available if the optional snapshot is inaccessible. */ }
        }
        if (request !== orderRequest.current) return
        setDigitalOrder(order)

        setIsLoading(
          false,
        )

        setIsRefreshing(
          false,
        )
        } catch {
          if (request === orderRequest.current) {
            setDigitalOrder(null)
            setErrorMessage('NETWORK_ERROR')
          }
        } finally {
          if (request === orderRequest.current) {
            setIsLoading(false)
            setIsRefreshing(false)
          }
        }
      },
      [
        navigate,
        resolvedOrderNumber,
      ],
    )

  const loadReview =
    useCallback(
      async (
        order:
          DigitalOrderRow,
      ) => {
        setReviewLoading(
          true,
        )

        const {
          data,
          error,
        } =
          await supabase
            .from(
              'digital_order_reviews',
            )
            .select(
              `
                id,
                order_id,
                order_number,
                user_id,
                rating,
                comment,
                created_at,
                updated_at
              `,
            )
            .eq(
              'order_id',
              order.id,
            )
            .eq(
              'user_id',
              order.user_id,
            )
            .maybeSingle()

        if (
          error
        ) {
          console.error(
            'Unable to load review:',
            error,
          )

          setReview(
            null,
          )

          setReviewLoading(
            false,
          )

          return
        }

        setReview(
          data as
            | DigitalOrderReviewRow
            | null,
        )

        setReviewLoading(
          false,
        )
      },
      [],
    )

  const loadPaymentReceiverNumber =
    useCallback(
      async (
        order:
          DigitalOrderRow,
      ) => {
        setPaymentReceiverNumber('')
        setIsLoadingPaymentReceiver(true)

        try {
          if (
            order.payment_method
          ) {
            const {
              data,
              error,
            } =
              await supabase
                .from(
                  'teo_checkout_payment_methods_v1',
                )
                .select(
                  'payment_number',
                )
                .eq(
                  'code',
                  order.payment_method,
                )
                .maybeSingle()

            if (
              !error &&
              data
            ) {
              const currentNumber =
                readString(
                  data.payment_number,
                ).trim()

              if (
                currentNumber.length >
                0
              ) {
                setPaymentReceiverNumber(
                  currentNumber,
                )

                return
              }
            }

            if (
              error
            ) {
              console.warn(
                'Unable to load payment receiver number:',
                error,
              )
            }
          }

          setPaymentReceiverNumber('')
        } finally {
          setIsLoadingPaymentReceiver(
            false,
          )
        }
      },
      [],
    )

  useEffect(() => {
    setDigitalOrder(null)
    setShowPassword(false)
    setIsLoading(true)
    setShowPassword(false)
    setReview(null)
    setDisputeOpen(false)
    setPaymentCompletionOpen(false)
    setCompletionProofFile(null)
    setPaymentReceiverNumber('')
    let mounted =
      true

    void loadDigitalOrder()

    const channel =
      supabase
        .channel(
          `customer-order-${resolvedOrderNumber}-${Date.now()}`,
        )
        .on(
          'postgres_changes',
          {
            event:
              '*',

            schema:
              'public',

            table:
              'digital_orders',

            filter:
              `order_number=eq.${resolvedOrderNumber}`,
          },
          () => {
            if (
              mounted
            ) {
              void loadDigitalOrder()
            }
          },
        )
        .subscribe()

    const handleFocus =
      () => {
        if (
          mounted
        ) {
          void loadDigitalOrder()
        }
      }

    const handleVisibility =
      () => {
        if (
          mounted &&
          document.visibilityState ===
            'visible'
        ) {
          void loadDigitalOrder()
        }
      }

    window.addEventListener(
      'focus',
      handleFocus,
    )

    document.addEventListener(
      'visibilitychange',
      handleVisibility,
    )

    return () => {
      mounted =
        false
      ++orderRequest.current

      window.removeEventListener(
        'focus',
        handleFocus,
      )

      document.removeEventListener(
        'visibilitychange',
        handleVisibility,
      )

      void supabase
        .removeChannel(
          channel,
        )
    }
  }, [
    loadDigitalOrder,
    resolvedOrderNumber,
  ])

  useEffect(() => {
    if (
      !digitalOrder
    ) {
      setReview(
        null,
      )

      return
    }

    void loadReview(
      digitalOrder,
    )

    if (
      normalizeStatus(
        digitalOrder.status,
      ) ===
      'payment_partial'
    ) {
      void loadPaymentReceiverNumber(
        digitalOrder,
      )
    }

    const reviewChannel =
      supabase
        .channel(
          `customer-review-${digitalOrder.id}-${Date.now()}`,
        )
        .on(
          'postgres_changes',
          {
            event:
              '*',

            schema:
              'public',

            table:
              'digital_order_reviews',

            filter:
              `order_id=eq.${digitalOrder.id}`,
          },
          () => {
            void loadReview(
              digitalOrder,
            )
          },
        )
        .subscribe()

    return () => {
      void supabase
        .removeChannel(
          reviewChannel,
        )
    }
  }, [
    digitalOrder?.id,
    digitalOrder?.status,
    digitalOrder?.user_id,
    loadPaymentReceiverNumber,
    loadReview,
  ])

  const status =
    normalizeStatus(
      digitalOrder?.status ??
        state?.status,
    )

  const disputeResolved =
    Boolean(
      digitalOrder &&
        (
          digitalOrder.dispute_status ===
            'resolved' ||
          digitalOrder.dispute_resolution ||
          digitalOrder.dispute_resolved_at
        ),
    )

  const paymentCompletionSubmitted =
    Boolean(
      digitalOrder
        ?.payment_completion_submitted_at &&
        digitalOrder
          ?.payment_completion_proof_path,
    )

  const pipelineRank =
    useMemo(() => {
      if (
        status ===
          'payment_review' ||
        status ===
          'payment_partial'
      ) {
        return 1
      }

      if (
        status ===
        'payment_confirmed'
      ) {
        return 2
      }

      if (
        status ===
        'processing'
      ) {
        return 3
      }

      if (
        status ===
          'fulfillment_sent' ||
        status ===
          'disputed'
      ) {
        return 4
      }

      if (
        status ===
        'completed'
      ) {
        return 7
      }

      return -1
    }, [
      status,
    ])

  const pipelineSteps = [
    {
      fr:
        'Paiement',

      ar:
        'الدفع',
    },
    {
      fr:
        'Vérification',

      ar:
        'التحقق',
    },
    {
      fr:
        'Confirmé',

      ar:
        'التأكيد',
    },
    {
      fr:
        'Préparation',

      ar:
        'التجهيز',
    },
    {
      fr:
        'Livraison',

      ar:
        'التسليم',
    },
    {
      fr:
        'Réception',

      ar:
        'الاستلام',
    },
    {
      fr:
        'Terminée',

      ar:
        'مكتمل',
    },
    {
      fr:
        'Évaluation',

      ar:
        'التقييم',
    },
  ]

  const formatNumber =
    useCallback(
      (
        value:
          number,
      ) =>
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
          Number(
            value,
          ),
        ),
      [
        isArabic,
      ],
    )

  const formatAmount =
    useCallback(
      (
        amount:
          number,

        currency =
          'MRU',
      ) =>
        formatCurrencyText(
          `${formatNumber(
            amount ||
              0,
          )} ${currency}`,
        ),
      [
        formatCurrencyText,
        formatNumber,
      ],
    )

  const formatDate =
    useCallback(
      (
        value:
          | string
          | null
          | undefined,
      ) => {
        if (
          !value
        ) {
          return '—'
        }

        try {
          return new Intl.DateTimeFormat(
            isArabic
              ? 'ar-MR-u-nu-latn'
              : 'fr-FR-u-nu-latn',
            {
              dateStyle:
                'medium',

              timeStyle:
                'short',

              numberingSystem:
                'latn',
            },
          ).format(
            new Date(
              value,
            ),
          )
        } catch {
          return value
        }
      },
      [
        isArabic,
      ],
    )

  const handleRefresh =
    () => {
      void loadDigitalOrder(
        true,
      )
    }

  const handleCopy =
    async (
      value:
        string,
    ) => {
      try {
        await copyText(value)

        showToast({
          type:
            'success',

          message:
            isArabic
              ? 'تم النسخ.'
              : 'Copié.',
        })
      } catch {
        showToast({
          type:
            'error',

          message:
            isArabic
              ? 'تعذر النسخ.'
              : 'Impossible de copier.',
        })
      }
    }

  const handleCopyPaymentNumber =
    async () => {
      if (
        !paymentReceiverNumber
      ) {
        return
      }

      try {
        await copyText(paymentReceiverNumber)

        setCopiedPaymentNumber(
          true,
        )

        window.setTimeout(
          () => {
            setCopiedPaymentNumber(
              false,
            )
          },
          1800,
        )
      } catch {
        showToast({
          type:
            'error',

          message:
            isArabic
              ? 'تعذر نسخ رقم الدفع.'
              : 'Impossible de copier le numéro de paiement.',
        })
      }
    }

  const handleConfirmReceipt =
    async () => {
      if (
        !digitalOrder ||
        digitalOrder.status !== 'fulfillment_sent' ||
        selectedRating < 1 || selectedRating > 5 ||
        isConfirmingReceipt
      ) {
        return
      }

      if (!window.confirm(isArabic ? 'هل تأكدت من استلام الخدمة وعملها؟' : 'Confirmez-vous avoir reçu et vérifié le service ?')) return
      setIsConfirmingReceipt(true)

      const {
        error,
      } =
        await supabase.rpc(
          'teo_confirm_and_review_v1',
          {
            p_order_number: digitalOrder.order_number,
            p_rating: selectedRating,
            p_comment: reviewComment.trim() || null,
          },
        )

      if (
        error
      ) {
        console.error(
          'Unable to confirm receipt:',
          error,
        )

        showToast({
          type:
            'error',

          message:
            isArabic
              ? 'تعذر تأكيد الاستلام.'
              : 'Impossible de confirmer la réception.',
        })

        setIsConfirmingReceipt(
          false,
        )

        return
      }

      showToast({
        type:
          'success',

        message:
          isArabic
            ? 'تم تأكيد الاستلام وحفظ تقييمك.'
            : 'Réception confirmée et avis enregistré.',
      })

      await loadDigitalOrder()
      await loadReview(digitalOrder)

      setIsConfirmingReceipt(
        false,
      )
    }

  const handleSubmitDispute =
    async () => {
      if (
        !digitalOrder ||
        digitalOrder.status !== 'fulfillment_sent' ||
        !selectedDisputeCode ||
        isSubmittingDispute
      ) {
        return
      }

      const selectedReason =
        disputeReasons.find(
          (
            reason,
          ) =>
            reason.code ===
            selectedDisputeCode,
        )

      if (
        !selectedReason
      ) {
        return
      }

      const reasonText =
        selectedDisputeCode ===
        'other'
          ? disputeDescription
              .trim()
          : isArabic
            ? selectedReason.ar
            : selectedReason.fr

      if (
        !reasonText
      ) {
        return
      }

      setIsSubmittingDispute(
        true,
      )

      const {
        error,
      } =
        await supabase.rpc(
          'customer_open_digital_order_dispute',
          {
            p_order_number:
              digitalOrder.order_number,

            p_reason_code:
              selectedDisputeCode,

            p_reason:
              reasonText,
          },
        )

      if (
        error
      ) {
        console.error(
          'Unable to open dispute:',
          error,
        )

        showToast({
          type:
            'error',

          message:
            isArabic
              ? 'تعذر إرسال الشكوى.'
              : 'Impossible d’envoyer la réclamation.',
        })

        setIsSubmittingDispute(
          false,
        )

        return
      }

      setDisputeOpen(
        false,
      )

      setSelectedDisputeCode(
        '',
      )

      setDisputeDescription(
        '',
      )

      showToast({
        type:
          'success',

        message:
          isArabic
            ? 'تم إرسال الشكوى.'
            : 'Réclamation envoyée.',
      })

      await loadDigitalOrder()

      setIsSubmittingDispute(
        false,
      )
    }

  const handleCompletionProofChange =
    (
      event:
        ChangeEvent<HTMLInputElement>,
    ) => {
      const file =
        event.target
          .files?.[0]

      if (
        !file
      ) {
        setCompletionProofFile(
          null,
        )

        return
      }

      const allowedTypes = [
        'image/jpeg',
        'image/jpg',
        'image/png',
        'image/webp',
        'application/pdf',
      ]

      if (
        !allowedTypes.includes(
          file.type,
        )
      ) {
        setCompletionProofFile(
          null,
        )

        event.target.value =
          ''

        showToast({
          type:
            'error',

          message:
            isArabic
              ? 'استخدم JPG أو PNG أو WEBP أو PDF.'
              : 'Utilisez JPG, PNG, WEBP ou PDF.',
        })

        return
      }

      if (
        file.size >
        10 *
          1024 *
          1024
      ) {
        setCompletionProofFile(
          null,
        )

        event.target.value =
          ''

        showToast({
          type:
            'error',

          message:
            isArabic
              ? 'حجم الملف يجب ألا يتجاوز 10 MB.'
              : 'Le fichier ne doit pas dépasser 10 MB.',
        })

        return
      }

      setCompletionProofFile(
        file,
      )
    }

  const handleSubmitPaymentCompletion =
    async () => {
      if (
        !digitalOrder ||
        digitalOrder.status !== 'payment_partial' ||
        paymentCompletionSubmitted ||
        !paymentReceiverNumber ||
        !completionSenderNumber
          .trim() ||
        !completionProofFile ||
        isSubmittingCompletion
      ) {
        return
      }

      setIsSubmittingCompletion(
        true,
      )

      let uploadedPath:
        string | null =
        null

      try {
        const {
          data:
            authData,

          error:
            authError,
        } =
          await supabase.auth
            .getUser()

        if (
          authError ||
          !authData.user
        ) {
          navigate(
            `/connexion?redirect=${encodeURIComponent(
              `/commande/${digitalOrder.order_number}`,
            )}`,
            {
              replace:
                true,
            },
          )

          return
        }

        const extension =
          getFileExtension(
            completionProofFile,
          )

        const proofPath =
          `${authData.user.id}/completion-${digitalOrder.order_number}-${Date.now()}.${extension}`

        const {
          error:
            uploadError,
        } =
          await supabase.storage
            .from(
              PAYMENT_PROOFS_BUCKET,
            )
            .upload(
              proofPath,
              completionProofFile,
              {
                upsert:
                  false,

                cacheControl:
                  '3600',

                contentType:
                  completionProofFile.type,
              },
            )

        if (
          uploadError
        ) {
          throw uploadError
        }

        uploadedPath =
          proofPath

        uploadedPath = null
        const {
          status: completionStatus,
          error:
            completionError,
        } =
          await supabase.rpc(
            'customer_submit_payment_completion',
            {
              p_order_number:
                digitalOrder.order_number,

              p_sender_number:
                completionSenderNumber.trim(),

              p_proof_path:
                proofPath,
            },
          )

        if (
          completionError
        ) {
          if (completionStatus >= 400 && completionStatus < 500 && completionStatus !== 408) uploadedPath = proofPath
          throw completionError
        }

        uploadedPath =
          null

        setPaymentCompletionOpen(
          false,
        )

        setCompletionSenderNumber(
          '',
        )

        setCompletionProofFile(
          null,
        )

        showToast({
          type:
            'success',

          message:
            isArabic
              ? 'تم إرسال إثبات المبلغ المتبقي.'
              : 'La preuve du complément a été envoyée.',
        })

        await loadDigitalOrder()
      } catch (
        error
      ) {
        console.error(
          'Unable to submit payment completion:',
          error,
        )

        if (
          uploadedPath
        ) {
          const {
            error:
              removeError,
          } =
            await supabase.storage
              .from(
                PAYMENT_PROOFS_BUCKET,
              )
              .remove([
                uploadedPath,
              ])

          if (
            removeError
          ) {
            console.warn(
              'Unable to remove failed completion proof:',
              removeError,
            )
          }
        }

        showToast({
          type:
            'error',

          message:
            error instanceof
            Error
              ? error.message
              : isArabic
                ? 'تعذر إرسال إثبات الدفع.'
                : 'Impossible d’envoyer la preuve de paiement.',
        })
      } finally {
        setIsSubmittingCompletion(
          false,
        )
      }
    }

  const handleSubmitReview =
    async () => {
      if (
        !digitalOrder ||
        digitalOrder.status !== 'completed' ||
        Boolean(review) ||
        selectedRating <
          1 ||
        selectedRating >
          5 ||
        isSubmittingReview
      ) {
        return
      }

      setIsSubmittingReview(
        true,
      )

      const {
        error,
      } =
        await supabase
          .from(
            'digital_order_reviews',
          )
          .insert({
            order_id:
              digitalOrder.id,

            order_number:
              digitalOrder.order_number,

            user_id:
              digitalOrder.user_id,

            rating:
              selectedRating,

            comment:
              reviewComment
                .trim() ||
              null,
          })

      if (
        error
      ) {
        console.error(
          'Unable to submit review:',
          error,
        )

        showToast({
          type:
            'error',

          message:
            isArabic
              ? 'تعذر إرسال التقييم.'
              : 'Impossible d’envoyer l’évaluation.',
        })

        setIsSubmittingReview(
          false,
        )

        return
      }

      showToast({
        type:
          'success',

        message:
          isArabic
            ? 'شكراً على تقييمك.'
            : 'Merci pour votre avis.',
      })

      setSelectedRating(
        0,
      )

      setHoveredRating(
        0,
      )

      setReviewComment(
        '',
      )

      await loadReview(
        digitalOrder,
      )

      setIsSubmittingReview(
        false,
      )
    }

  if (
    isLoading
  ) {
    return (
      <main className="teo-order-status min-h-screen bg-[#f7f9fc]">
<style>{`
html[data-teo-theme="dark"] .teo-order-status {background:#0b1220;color:#e2e8f0;color-scheme:dark}
html[data-teo-theme="dark"] .teo-order-status .bg-white {background-color:#111c2e}
html[data-teo-theme="dark"] .teo-order-status .bg-slate-50,html[data-teo-theme="dark"] .teo-order-status .bg-slate-100 {background-color:#1e293b}
html[data-teo-theme="dark"] .teo-order-status .border-slate-200 {border-color:#334155}
html[data-teo-theme="dark"] .teo-order-status :is(.text-slate-950,.text-slate-800,.text-slate-700,.text-slate-600) {color:#e2e8f0}
html[data-teo-theme="dark"] .teo-order-status :is(.text-slate-400,.text-slate-500,.text-slate-300) {color:#a8b8ce}
html[data-teo-theme="dark"] .teo-order-status :is(.bg-blue-50,.bg-violet-50,.bg-emerald-50,.bg-amber-50,.bg-orange-50,.bg-rose-50) {background-color:#1e293b}
html[data-teo-theme="dark"] .teo-order-status :is(.text-blue-950,.text-blue-700,.text-blue-800,.text-violet-700) {color:#bfdbfe}
html[data-teo-theme="dark"] .teo-order-status :is(.text-emerald-950,.text-emerald-900,.text-emerald-800,.text-emerald-700) {color:#a7f3d0}
html[data-teo-theme="dark"] .teo-order-status :is(.text-amber-950,.text-amber-800,.text-orange-950,.text-orange-800,.text-orange-700) {color:#fde68a}
html[data-teo-theme="dark"] .teo-order-status :is(.text-rose-950,.text-rose-800,.text-rose-600) {color:#fda4af}
html[data-teo-theme="dark"] .teo-order-status :is(.text-blue-600,.text-blue-500) {color:#93c5fd}
`}</style>
        <Container className="flex min-h-[70vh] items-center justify-center py-10">
          <div className="text-center">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

            <p className="mt-4 text-sm font-black text-slate-500">
              {isArabic
                ? 'جاري تحميل الطلب...'
                : 'Chargement de la commande...'}
            </p>
          </div>
        </Container>
      </main>
    )
  }

  if (
    errorMessage ||
    !digitalOrder
  ) {
    return (
      <main className="teo-order-status min-h-screen bg-[#f7f9fc] py-10">
<style>{`
html[data-teo-theme="dark"] .teo-order-status {background:#0b1220;color:#e2e8f0;color-scheme:dark}
html[data-teo-theme="dark"] .teo-order-status .bg-white {background-color:#111c2e}
html[data-teo-theme="dark"] .teo-order-status .bg-slate-50,html[data-teo-theme="dark"] .teo-order-status .bg-slate-100 {background-color:#1e293b}
html[data-teo-theme="dark"] .teo-order-status .border-slate-200 {border-color:#334155}
html[data-teo-theme="dark"] .teo-order-status :is(.text-slate-950,.text-slate-800,.text-slate-700,.text-slate-600) {color:#e2e8f0}
html[data-teo-theme="dark"] .teo-order-status :is(.text-slate-400,.text-slate-500,.text-slate-300) {color:#a8b8ce}
html[data-teo-theme="dark"] .teo-order-status :is(.bg-blue-50,.bg-violet-50,.bg-emerald-50,.bg-amber-50,.bg-orange-50,.bg-rose-50) {background-color:#1e293b}
html[data-teo-theme="dark"] .teo-order-status :is(.text-blue-950,.text-blue-700,.text-blue-800,.text-violet-700) {color:#bfdbfe}
html[data-teo-theme="dark"] .teo-order-status :is(.text-emerald-950,.text-emerald-900,.text-emerald-800,.text-emerald-700) {color:#a7f3d0}
html[data-teo-theme="dark"] .teo-order-status :is(.text-amber-950,.text-amber-800,.text-orange-950,.text-orange-800,.text-orange-700) {color:#fde68a}
html[data-teo-theme="dark"] .teo-order-status :is(.text-rose-950,.text-rose-800,.text-rose-600) {color:#fda4af}
html[data-teo-theme="dark"] .teo-order-status :is(.text-blue-600,.text-blue-500) {color:#93c5fd}
`}</style>
        <Container>
          <div className="mx-auto max-w-xl rounded-[24px] border border-slate-200 bg-white p-8 text-center shadow-sm">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-[16px] bg-rose-50 text-lg font-black text-rose-600">
              !
            </div>

            <h1 className="mt-4 text-xl font-black text-slate-950">
              {isArabic
                ? 'تعذر العثور على الطلب'
                : 'Commande introuvable'}
            </h1>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {errorMessage ? (isArabic ? 'تعذر تحميل بيانات الطلب. أعد المحاولة.' : 'Impossible de charger la commande. Réessayez.') :
                (
                  isArabic
                    ? 'هذا الطلب غير موجود أو لا يمكنك الوصول إليه.'
                    : 'Cette commande est introuvable ou vous ne pouvez pas y accéder.'
                )}
            </p>

            <button type="button" disabled={isRefreshing} onClick={() => void loadDigitalOrder(true)} className="mt-5 block w-full rounded-xl border border-blue-500 px-4 py-3 text-sm font-bold text-blue-500 disabled:opacity-50">{isRefreshing ? (isArabic ? 'جاري التحديث…' : 'Actualisation…') : (isArabic ? 'إعادة المحاولة' : 'Réessayer')}</button>
            <Link
              to="/profil"
              className="mt-5 inline-flex h-11 items-center justify-center rounded-[13px] bg-blue-600 px-5 text-sm font-black text-white"
            >
              {isArabic
                ? 'العودة إلى حسابي'
                : 'Retour à mon compte'}
            </Link>
          </div>
        </Container>
      </main>
    )
  }

  const serviceName =
    digitalOrder.service_name ||
    state?.serviceName ||
    'TEO STORE'

  const totalAmount =
    Number(
      digitalOrder.total_amount ??
        0,
    )

  const amountReceived =
    Number(
      digitalOrder.amount_received ??
        0,
    )

  const amountRemaining =
    Number(
      digitalOrder.amount_remaining ??
        totalAmount,
    )

  const paymentMethodName =
    digitalOrder.payment_method_name ||
    state?.paymentMethod ||
    '—'

  const senderNumber =
    digitalOrder.payment_sender_number ||
    state?.senderNumber ||
    '—'

  const esimDelivery =
    digitalOrder.service_slug === 'esim'
      ? decodeEsimDelivery(
          digitalOrder.fulfillment_note
        )
      : null

  const fulfillmentAvailable =
    Boolean(
      digitalOrder.fulfillment_email ||
        digitalOrder.fulfillment_password ||
        digitalOrder.fulfillment_code ||
        digitalOrder.fulfillment_link ||
        digitalOrder.fulfillment_note,
    )

  const showCustomerDelivery = digitalOrder.service_slug !== 'esim' && !esimDelivery &&
    (status === 'fulfillment_sent' || status === 'completed' || (status === 'disputed' && fulfillmentAvailable))
  const compactDelivered = showCustomerDelivery && status !== 'disputed'
  const deliveryText = (ar: string, fr: string) => isArabic ? ar : fr
  const directRecharge = digitalOrder.fulfillment_type === 'player_id_verification'
  const targetId = ['player-id','teo-supplier-id','player_id','playerId','uid','UID','Player ID'].map(k => digitalOrder.customer_values?.[k]).find(v => (typeof v === 'string' && v.trim()) || (typeof v === 'number' && Number.isSafeInteger(v)))
  const zoneId = digitalOrder.customer_values?.['zone-id'] ?? digitalOrder.customer_values?.['teo-supplier-zone']
  const snapshot = digitalOrder.teo_order_details ?? {}
  const recordedText = (value: unknown) => typeof value === 'string' ? value.trim().replace(/[٠-٩۰-۹]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.includes(digit) ? '٠١٢٣٤٥٦٧٨٩'.indexOf(digit) : '۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))) : typeof value === 'number' && Number.isFinite(value) ? String(value) : ''
  const recordedLocalized = (key: string) => recordedText(snapshot[`${key}_${isArabic ? 'ar' : 'fr'}`])
  const fixFrenchDuration = (value: string) => isArabic ? value : value.replace(/^(mois|jours?|heures?|minutes?|semaines?|ans?|années?)\s+(\d+(?:[.,]\d+)?)$/i, '$2 $1')
  const durationUnits: Record<string, [string, string, string]> = { minutes: ['دقيقة','minute','minutes'], hours: ['ساعة','heure','heures'], days: ['يوم','jour','jours'], weeks: ['أسبوع','semaine','semaines'], months: ['شهر','mois','mois'], years: ['سنة','an','ans'] }
  const formatRecordedDuration = (value: unknown, unit: string) => {
    const n = recordedText(value)
    const labels = durationUnits[unit]
    return n && labels && Number.isFinite(Number(n)) && Number(n) >= 0 ? `${n} ${isArabic ? labels[0] : Number(n) === 1 ? labels[1] : labels[2]}` : ''
  }
  const deliveryDuration = formatRecordedDuration(snapshot.duration_value, recordedText(snapshot.duration_unit)) || fixFrenchDuration(recordedLocalized('duration')) || formatRecordedDuration(snapshot.validity_days, 'days')
  const deliveryWarranty = snapshot.warranty_full_subscription === true ? deliveryText('طيلة مدة الاشتراك','Toute la durée de l’abonnement') : fixFrenchDuration(recordedLocalized('warranty')) || (recordedText(snapshot.warranty_days) === '0' ? deliveryText('بدون ضمان','Sans garantie') : formatRecordedDuration(snapshot.warranty_days, 'days'))
  const deliveryGroup = recordedLocalized('group') || recordedText(digitalOrder.group_name)
  const deliveryPlan = fixFrenchDuration(recordedLocalized('plan') || recordedText(digitalOrder.plan_label))
  const hasCredentials = Boolean(digitalOrder.fulfillment_email || digitalOrder.fulfillment_password)
  const method = digitalOrder.fulfillment_type==='automatic_chat'&&hasDirectSocialTarget(digitalOrder.customer_values,digitalOrder.service_slug)?{title:deliveryText('تنفيذ على الهدف المسجل','Traitement de la cible enregistrée'),waiting:deliveryText('سيتم تنفيذ الخدمة على الحساب أو المنشور الذي سجلته. تابع حالة الطلب هنا.','Le traitement se fera sur le compte ou la publication indiquée. Suivez votre commande ici.')}:deliveryMethod(digitalOrder.fulfillment_type,isArabic)
  const activationHref = safeDeliveryLink(digitalOrder.fulfillment_link)
  const requiresOrderContact = needsOrderContact(digitalOrder.fulfillment_type,status,digitalOrder.service_slug,digitalOrder.customer_values)
  const deliveryCopy = (value: string) => <button type="button" aria-label={deliveryText('نسخ','Copier')} title={deliveryText('نسخ','Copier')} onClick={() => void handleCopy(value)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-slate-200 text-slate-600 hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="8" y="8" width="12" height="12" rx="3"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/></svg></button>

  return (
    <main
      dir={
        isArabic
          ? 'rtl'
          : 'ltr'
      }
      className="teo-order-status min-h-screen bg-[#f7f9fc] py-5 sm:py-8"
    >
<style>{`
html[data-teo-theme="dark"] .teo-order-status {background:#0b1220;color:#e2e8f0;color-scheme:dark}
html[data-teo-theme="dark"] .teo-order-status .bg-white {background-color:#111c2e}
html[data-teo-theme="dark"] .teo-order-status .bg-slate-50,html[data-teo-theme="dark"] .teo-order-status .bg-slate-100 {background-color:#1e293b}
html[data-teo-theme="dark"] .teo-order-status .border-slate-200 {border-color:#334155}
html[data-teo-theme="dark"] .teo-order-status :is(.text-slate-950,.text-slate-800,.text-slate-700,.text-slate-600) {color:#e2e8f0}
html[data-teo-theme="dark"] .teo-order-status :is(.text-slate-400,.text-slate-500,.text-slate-300) {color:#a8b8ce}
html[data-teo-theme="dark"] .teo-order-status :is(.bg-blue-50,.bg-violet-50,.bg-emerald-50,.bg-amber-50,.bg-orange-50,.bg-rose-50) {background-color:#1e293b}
html[data-teo-theme="dark"] .teo-order-status :is(.text-blue-950,.text-blue-700,.text-blue-800,.text-violet-700) {color:#bfdbfe}
html[data-teo-theme="dark"] .teo-order-status :is(.text-emerald-950,.text-emerald-900,.text-emerald-800,.text-emerald-700) {color:#a7f3d0}
html[data-teo-theme="dark"] .teo-order-status :is(.text-amber-950,.text-amber-800,.text-orange-950,.text-orange-800,.text-orange-700) {color:#fde68a}
html[data-teo-theme="dark"] .teo-order-status :is(.text-rose-950,.text-rose-800,.text-rose-600) {color:#fda4af}
html[data-teo-theme="dark"] .teo-order-status :is(.text-blue-600,.text-blue-500) {color:#93c5fd}
html[data-teo-theme="dark"] .teo-order-status .teo-customer-delivery .bg-emerald-50 {background-color:#17352f;color:#9ae6c5}

.teo-customer-delivery {background:#fff;border-color:#d7e2f1;box-shadow:0 16px 45px #172e5714;}
.teo-customer-delivery > .bg-emerald-50 {background:linear-gradient(135deg,#e0f8ec,#f1fbf6);border:1px solid #b3e5cd;color:#075e41;}
.teo-customer-delivery .bg-slate-50 {background:#f1f5fb;border:1px solid #d9e3f0;}
.teo-customer-delivery .text-slate-500 {color:#52647b;}
.teo-customer-delivery .teo-delivery-logo {background:#f0f4fa;}
.teo-delivery-logo img {position:absolute;inset:0;background:#f0f4fa;}
html[data-teo-theme="dark"] .teo-delivery-logo img {background:#15243d;}
.teo-delivery-logo-dark {display:none;}
html[data-teo-theme="dark"] .teo-delivery-logo-light {display:none;}
html[data-teo-theme="dark"] .teo-delivery-logo-dark {display:block;}
html[data-teo-theme="dark"] .teo-customer-delivery {border-color:#334155;box-shadow:none;}
html[data-teo-theme="dark"] .teo-customer-delivery > .bg-emerald-50 {background:#17352f;border-color:#285549;color:#9ae6c5;}
html[data-teo-theme="dark"] .teo-customer-delivery .bg-slate-50 {border-color:#334155;}
html[data-teo-theme="dark"] .teo-customer-delivery .text-slate-500 {color:#a8b8ce;}
html[data-teo-theme="dark"] .teo-order-status .teo-customer-delivery .teo-delivery-note {background-color:#332b1c;border-color:#806b36;color:#f4d68c}
`}</style>
      <CartOrderNotice orderNumber={digitalOrder.order_number}/>
      {toast && (
        <div className="fixed inset-x-3 top-3 z-[250] sm:left-auto sm:right-4 sm:w-full sm:max-w-sm">
          <div
            className={[
              'rounded-[18px] border bg-white p-4 shadow-[0_22px_60px_rgba(15,23,42,0.20)]',

              toast.type ===
              'success'
                ? 'border-emerald-100'
                : toast.type ===
                    'error'
                  ? 'border-rose-100'
                  : 'border-blue-100',
            ].join(
              ' ',
            )}
          >
            <p className="text-sm font-black text-slate-950">
              {
                toast.message
              }
            </p>
          </div>
        </div>
      )}

      <Container>
        <div className="mx-auto max-w-5xl">
          {showCustomerDelivery && (
            <section dir={isArabic ? 'rtl' : 'ltr'} className="teo-customer-delivery mx-auto mb-3 max-w-xl space-y-3 rounded-[26px] border border-slate-200 bg-white p-3 shadow-sm sm:p-5">
              <div className="teo-delivery-hero rounded-[20px] bg-emerald-50"><span className="teo-delivery-hero-icon"><svg aria-hidden="true" width="29" height="29" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><circle cx="12" cy="12" r="9"/><path d="m8 12 3 3 5-6" strokeLinecap="round" strokeLinejoin="round"/></svg></span><div className="min-w-0"><h2>{status === 'completed' ? deliveryText('تم تأكيد الاستلام','Réception confirmée') : status === 'disputed' ? deliveryText('الخدمة المرسلة','Service envoyé') : deliveryText('خدمتك جاهزة!','Votre service est prêt !')}</h2><p>{deliveryText('الطلب','Commande')} <bdi>{digitalOrder.order_number}</bdi></p></div></div>
              <div className="teo-delivery-provider flex items-center gap-3 px-1 py-2">
                <CustomerServiceLogo key={digitalOrder.service_slug} slug={digitalOrder.service_slug ?? ""} name={serviceName}/>
                <div className="min-w-0 flex-1"><h3 className="break-words text-xl font-bold text-slate-950"><bdi>{serviceName}</bdi></h3><p className="mt-1 break-words text-sm text-slate-500">{[deliveryPlan || deliveryGroup].filter(Boolean).map((part,index)=><span key={index}>{index > 0 && ' · '}<bdi>{part}</bdi></span>)}</p></div>
              </div>
              {(deliveryDuration||deliveryWarranty)&&<dl className="teo-delivery-meta">{deliveryDuration&&<div><dt>{deliveryText('الصلاحية','Validité')}</dt><dd>{deliveryDuration}</dd></div>}{deliveryWarranty&&<div><dt>{deliveryText('الضمان','Garantie')}</dt><dd>{deliveryWarranty}</dd></div>}</dl>}
              {directRecharge&&<div className="teo-delivery-target"><p className="font-bold">{deliveryText('شحن بمعرف اللاعب','Recharge par ID joueur')}</p>{targetId!=null&&<p className="mt-1 text-sm">ID : <bdi>{String(targetId)}</bdi></p>}{(typeof zoneId==='string'||typeof zoneId==='number')&&<p className="mt-1 text-sm">Zone ID : <bdi>{String(zoneId)}</bdi></p>}<p className="mt-1 text-sm">{deliveryText('تحقق من رصيدك داخل اللعبة.','Vérifiez votre solde dans le jeu.')}</p></div>}
              {!directRecharge&&!hasCredentials&&!digitalOrder.fulfillment_code&&!digitalOrder.fulfillment_link&&<p className="text-sm font-semibold text-slate-700">{method.title}</p>}
              {(hasCredentials || digitalOrder.fulfillment_code || digitalOrder.fulfillment_link) && <div className="teo-delivery-fields rounded-[20px] bg-slate-50 p-4 text-slate-950">
                <h3 className="flex items-center gap-2 text-base font-bold"><svg aria-hidden="true" className="shrink-0" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><rect x="4" y="10" width="16" height="11" rx="3"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/></svg>{hasCredentials ? deliveryText('بيانات الدخول إلى الحساب','Identifiants du compte') : deliveryText('بيانات التفعيل','Informations d’activation')}</h3>
                {digitalOrder.fulfillment_email && <div className="mt-4"><p className="text-sm text-slate-500">{deliveryText('البريد الإلكتروني','Adresse e-mail')}</p><div className="mt-2 flex items-center gap-2"><bdi dir="ltr" className="min-w-0 flex-1 break-all text-start text-sm font-medium">{digitalOrder.fulfillment_email}</bdi>{deliveryCopy(digitalOrder.fulfillment_email)}</div></div>}
                {digitalOrder.fulfillment_password && <div className="mt-3 border-t border-slate-200 pt-3"><p className="text-sm text-slate-500">{deliveryText('كلمة المرور','Mot de passe')}</p><div className="mt-2 flex items-center gap-2"><bdi dir="ltr" className="min-w-0 flex-1 break-all text-start text-sm font-medium">{showPassword ? digitalOrder.fulfillment_password : '••••••••'}</bdi><button type="button" aria-label={showPassword ? deliveryText('إخفاء كلمة المرور','Masquer le mot de passe') : deliveryText('إظهار كلمة المرور','Afficher le mot de passe')} aria-pressed={showPassword} onClick={()=>setShowPassword(current=>!current)} className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-slate-600 focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z"/><circle cx="12" cy="12" r="3"/>{showPassword && <path d="m3 3 18 18"/>}</svg></button>{deliveryCopy(digitalOrder.fulfillment_password)}</div></div>}
                {digitalOrder.fulfillment_code && <div className="mt-3 border-t border-slate-200 pt-3"><p className="text-sm text-slate-500">{deliveryText('رمز / مفتاح التفعيل','Clé / code d’activation')}</p><div className="mt-2 flex items-center gap-2"><bdi dir="ltr" className="min-w-0 flex-1 select-all break-all text-start font-mono text-base font-semibold">{digitalOrder.fulfillment_code}</bdi>{deliveryCopy(digitalOrder.fulfillment_code)}</div></div>}
                {digitalOrder.fulfillment_link && !digitalOrder.fulfillment_link.startsWith('teo-esim-qr:') && <div className="mt-3 border-t border-slate-200 pt-3"><p className="text-sm font-semibold text-slate-500">{deliveryText('رابط التفعيل','Lien d’activation')}</p><div className="mt-2 flex items-center gap-2"><bdi dir="ltr" className="min-w-0 flex-1 break-all text-start text-sm text-slate-950">{digitalOrder.fulfillment_link}</bdi>{deliveryCopy(digitalOrder.fulfillment_link)}</div>{activationHref&&<a href={activationHref} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" className="mt-2 flex min-h-11 items-center justify-center gap-2 rounded-xl bg-blue-600 px-3 py-2.5 text-center text-sm font-bold text-white"><ExternalLink size={17}/>{deliveryText('فتح رابط التفعيل','Ouvrir le lien d’activation')}</a>}</div>}
              </div>}
              {digitalOrder.fulfillment_note?.trim() && <div className="teo-delivery-note rounded-[20px] border border-amber-200 bg-amber-50 p-4 text-amber-950"><h3 className="flex items-center gap-2 text-base font-bold"><svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8"><path d="M14 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v9Z"/><path d="M14 21v-5a2 2 0 0 1 2-2h5"/></svg>{deliveryText('رسالة المتجر','Message de la boutique')}</h3><p className="mt-2 whitespace-pre-wrap break-words text-sm leading-6" dir="auto">{digitalOrder.fulfillment_note}</p></div>}
              {status === 'fulfillment_sent' && !digitalOrder.customer_confirmed_at && <section className="rounded-[20px] border border-slate-200 p-4 text-center">
                <h3 className="text-base font-bold text-slate-950">{deliveryText('تأكيد الاستلام','Confirmer la réception')}</h3><p className="mt-1 text-xs text-slate-500">{deliveryText('بعد تجربة الخدمة، اختر تقييمك.','Après avoir testé le service, choisissez votre note.')}</p>
                <div dir="ltr" role="group" aria-label={deliveryText('التقييم','Note')} className="mt-2 flex justify-center gap-1">{[1,2,3,4,5].map(rating=><button key={rating} type="button" aria-label={`${rating}/5`} aria-pressed={selectedRating === rating} disabled={isConfirmingReceipt} onClick={()=>setSelectedRating(rating)} className={`h-11 w-11 rounded-lg text-3xl focus-visible:outline focus-visible:outline-2 focus-visible:outline-blue-500 ${rating <= selectedRating ? 'text-amber-500' : 'text-slate-300'}`}>★</button>)}</div>
                <details className="mt-1 text-start"><summary className="cursor-pointer text-xs text-blue-600 py-2">{deliveryText('إضافة تعليق (اختياري)','Ajouter un commentaire (facultatif)')}</summary><textarea rows={3} maxLength={2000} value={reviewComment} disabled={isConfirmingReceipt} onChange={event=>setReviewComment(event.target.value)} aria-label={deliveryText('تعليق اختياري','Commentaire facultatif')} placeholder={deliveryText('تعليقك (اختياري)','Votre commentaire (facultatif)')} className="mt-2 w-full rounded-xl border border-slate-200 bg-white p-3 text-start text-sm text-slate-950"/></details>
                <button type="button" onClick={()=>void handleConfirmReceipt()} disabled={isConfirmingReceipt || selectedRating < 1 || selectedRating > 5} className="mt-3 min-h-[48px] w-full rounded-xl bg-emerald-600 px-3 text-sm font-bold text-white disabled:opacity-50">{isConfirmingReceipt ? deliveryText('جاري التأكيد...','Confirmation...') : deliveryText('تأكيد الاستلام','Confirmer la réception')}</button>
                <button type="button" onClick={()=>setDisputeOpen(true)} className="mt-2 min-h-[44px] w-full rounded-xl px-3 text-sm font-bold text-rose-600">{deliveryText('الإبلاغ عن مشكلة','Signaler un problème')}</button>
              </section>}
              {compactDelivered&&<div className="teo-delivery-mini"><span>{deliveryText('الإجمالي','Total')}</span><strong><bdi>{formatAmount(totalAmount,digitalOrder.currency)}</bdi></strong></div>}
              {digitalOrder.fulfillment_sent_at && <p className="text-center text-xs text-slate-500">{deliveryText('تاريخ التسليم','Livré le')} <bdi>{formatDate(digitalOrder.fulfillment_sent_at)}</bdi></p>}
            </section>
          )}
          {!compactDelivered&&<section
            className="relative overflow-hidden rounded-[26px] border border-slate-800/30 p-5 text-white shadow-[0_20px_60px_rgba(15,23,42,0.16)] sm:p-7"
            style={{
              background:
                'linear-gradient(135deg,#020617 0%,#10265b 55%,#312e81 100%)',
            }}
          >
            <div className="relative">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-start sm:justify-between">
                <div className="min-w-0">
                  <p className="text-xs font-black uppercase tracking-[0.16em] text-blue-300">
                    TEO STORE
                  </p>

                  <h1 className="mt-2 break-words text-2xl font-black sm:text-3xl">
                    {
                      serviceName
                    }
                  </h1>

                  <p
                    dir="ltr"
                    className="mt-2 text-left text-sm font-black text-white/60"
                  >
                    {
                      digitalOrder.order_number
                    }
                  </p>
                </div>

                <button
                  type="button"
                  onClick={
                    handleRefresh
                  }
                  disabled={
                    isRefreshing
                  }
                  className="flex min-h-[44px] shrink-0 items-center justify-center rounded-[13px] border border-white/10 bg-white/[0.08] px-4 text-xs font-black text-white disabled:opacity-50"
                >
                  {isRefreshing
                    ? isArabic
                      ? 'تحديث...'
                      : 'Actualisation...'
                    : isArabic
                      ? 'تحديث'
                      : 'Actualiser'}
                </button>
              </div>

              <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-white/80"><span>{formatDate(digitalOrder.created_at)}</span><button type="button" className="rounded-lg border border-white/20 px-3 py-2" onClick={() => void handleCopy(digitalOrder.order_number)}>{isArabic ? 'نسخ رقم الطلب' : 'Copier le numéro'}</button></div>
              <div className="mt-6 rounded-[18px] border border-white/10 bg-white/[0.05] p-4">
                <div className="flex items-center justify-between gap-4">
                  <span className="text-xs font-black uppercase tracking-wide text-white/40">
                    {isArabic
                      ? 'الحالة'
                      : 'Statut'}
                  </span>

                  <span className="rounded-full bg-white/10 px-3 py-1.5 text-xs font-black">
                    {status ===
                    'payment_review'
                      ? isArabic
                        ? 'جاري التحقق من الدفع'
                        : 'Paiement en vérification'
                      : status ===
                          'payment_partial'
                        ? isArabic
                          ? 'المبلغ غير مكتمل'
                          : 'Paiement incomplet'
                        : status ===
                            'payment_confirmed'
                          ? isArabic
                            ? 'تم تأكيد الدفع'
                            : 'Paiement confirmé'
                          : status ===
                              'processing'
                            ? isArabic
                              ? 'قيد التجهيز'
                              : 'En préparation'
                            : status ===
                                'fulfillment_sent'
                              ? isArabic
                                ? 'تم الإرسال'
                                : 'Service envoyé'
                              : status ===
                                  'disputed'
                                ? isArabic
                                  ? 'شكوى قيد المراجعة'
                                  : 'Réclamation en cours'
                                : status ===
                                    'completed'
                                  ? isArabic
                                    ? 'مكتمل'
                                    : 'Terminée'
                                  : status ===
                                      'refunded'
                                    ? isArabic
                                      ? 'تم الاسترجاع'
                                      : 'Remboursée'
                                    : isArabic
                                      ? 'ملغى'
                                      : 'Annulée'}
                  </span>
                </div>
              </div>
            </div>
          </section>}

          {digitalOrder.service_slug!=='esim'&&<SocialTargetDetails values={digitalOrder.customer_values} ar={isArabic}/>}
          {requiresOrderContact && (status==='payment_confirmed'||status==='processing') && <OrderCompletionContact key={digitalOrder.id} ar={isArabic} type={digitalOrder.fulfillment_type} summary={{reference:digitalOrder.order_number,service:serviceName,group:deliveryGroup,plan:deliveryPlan,duration:deliveryDuration,quantity:digitalOrder.quantity,status}}/>}
          <details className="teo-delivery-extras mt-3 rounded-[20px] border border-slate-200 bg-white px-4 py-2 shadow-sm" open={status==='payment_review' || undefined}>
            <summary>{deliveryText('متابعة الطلب','Suivi de commande')}</summary>
            {pipelineRank < 0 ? <p className="mt-3 text-sm text-slate-500">{isArabic ? 'توقفت معالجة الطلب.' : 'Le traitement de la commande est arrêté.'}</p> : (
              <ol className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-4 lg:grid-cols-8">
                {pipelineSteps.map((step, index) => {
                  const done = index < pipelineRank || (status === 'completed' && index <= 6) || (index === 7 && Boolean(review)) || (index === 4 && pipelineRank === 4)
                  const current = (index === pipelineRank || (status === 'fulfillment_sent' && index === 5)) && !done
                  return <li key={step.fr} aria-current={current ? 'step' : undefined} className={`flex min-w-0 items-center gap-2 rounded-xl border p-2 lg:flex-col lg:text-center ${done ? 'border-emerald-200 bg-emerald-50 text-emerald-800' : current ? 'border-blue-500 bg-blue-50 text-blue-700' : 'border-slate-200 bg-slate-50 text-slate-500'}`}>
                    <span className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-xs font-black ${done ? 'bg-emerald-600 text-white' : current ? 'bg-blue-600 text-white' : 'bg-slate-200 text-slate-600'}`}>{done ? '✓' : index + 1}</span>
                    <span className="text-xs font-bold break-words">{step[language]}</span>
                  </li>
                })}
              </ol>
            )}
          </details>

          <div className={compactDelivered?"teo-compact-delivered mt-3 grid gap-3":"mt-4 grid gap-4 lg:grid-cols-[1fr_320px]"}>
            <div className="min-w-0 space-y-4">
              <section id="teo-order-support" className="scroll-mt-24 space-y-3 rounded-[20px] border border-blue-200 bg-white p-4 shadow-sm">
                <TeoPrintableOrder key={digitalOrder.id} order={digitalOrder} ar={isArabic} />
                <OrderSupportButton key={digitalOrder.id} orderId={digitalOrder.id} orderNumber={digitalOrder.order_number} ar={isArabic}/>
                {!compactDelivered&&<p className="text-sm text-slate-600">{isArabic?'المحادثة مرتبطة بهذا الطلب مباشرة، ويمكنك الرجوع إليها من مركز الدعم.':'Cette conversation est liée à votre commande et reste disponible dans le centre d’assistance.'}</p>}
                <details className="teo-delivery-extras" open={!compactDelivered || undefined}><summary>{deliveryText('الضمان والإلغاء','Garantie et annulation')}</summary>{(digitalOrder.preparation_locked || ['processing','fulfillment_sent','completed','disputed'].includes(status) || ['preparing','sent','confirmed'].includes(digitalOrder.fulfillment_status??'') || Boolean(digitalOrder.fulfillment_sent_at)) ? <p className="rounded-xl bg-amber-50 p-3 text-sm font-semibold text-amber-900">{isArabic?'بعد بدء التجهيز لا يمكن إلغاء الطلب أو استرداد المبلغ لمجرد تغيير الرأي. تبقى حقوق الضمان وعدم التسليم محفوظة.':'Après le début de la préparation, aucune annulation ni remboursement pour changement d’avis. Les droits liés à la garantie et à la non-livraison restent préservés.'}</p> : <p className="text-sm text-slate-600">{isArabic?'يمكنك التواصل مع الدعم بخصوص الإلغاء قبل بدء التجهيز.':'Contactez le support pour toute demande d’annulation avant le début de la préparation.'}</p>}</details>
                {compactDelivered&&<div className="flex flex-wrap items-center justify-between gap-2 text-xs"><Link className="rounded-lg border border-slate-200 px-3 py-3 font-bold" to="/profil">{deliveryText('طلباتي','Mes commandes')}</Link><button type="button" className="rounded-lg border border-slate-200 px-3 py-3 font-bold" disabled={isRefreshing} onClick={handleRefresh}>{deliveryText('تحديث','Actualiser')}</button></div>}
              </section>
              {status === 'payment_confirmed' && !requiresOrderContact && <section className="rounded-[20px] border border-emerald-200 bg-emerald-50 p-5"><h2 className="text-lg font-black text-emerald-950">{isArabic ? 'تم تأكيد الدفع' : 'Paiement confirmé'}</h2><p className="mt-2 text-sm text-emerald-800">{method.waiting}</p></section>}
              {(status === 'cancelled' || status === 'refunded') && <section className="rounded-[20px] border border-rose-200 bg-rose-50 p-5"><h2 className="text-lg font-black text-rose-950">{status === 'refunded' ? (isArabic ? 'تم استرجاع المبلغ' : 'Commande remboursée') : (isArabic ? 'الطلب ملغى' : 'Commande annulée')}</h2>{digitalOrder.rejection_reason && <p className="mt-2 whitespace-pre-line text-sm text-rose-800">{digitalOrder.rejection_reason}</p>}{status==='refunded'&&<CustomerRefundReceipt key={digitalOrder.id} orderId={digitalOrder.id} ar={isArabic}/>}</section>}
              {status ===
                'payment_review' && (
                <section className="rounded-[20px] border border-amber-200 bg-amber-50 p-5">
                  <h2 className="text-lg font-black text-amber-950">
                    {isArabic
                      ? 'جاري التحقق من الدفع'
                      : 'Paiement en cours de vérification'}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-amber-800">
                    {isArabic
                      ? 'استلمنا طلبك وإثبات الدفع. سيقوم فريق TEO STORE بالتحقق منه قبل بدء تجهيز الخدمة.'
                      : 'Nous avons reçu votre commande et votre preuve de paiement. TEO STORE va vérifier le paiement avant de commencer le traitement.'}
                  </p>
                </section>
              )}

              {status ===
                'payment_partial' && (
                <section className="rounded-[20px] border border-orange-200 bg-orange-50 p-5">
                  <h2 className="text-lg font-black text-orange-950">
                    {isArabic
                      ? 'الدفع غير مكتمل'
                      : 'Paiement incomplet'}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-orange-800">
                    {digitalOrder.payment_issue_reason ||
                      (
                        isArabic
                          ? 'المبلغ المستلم أقل من مبلغ الطلب.'
                          : 'Le montant reçu est inférieur au montant de la commande.'
                      )}
                  </p>

                  <div className="mt-4 grid grid-cols-2 gap-3">
                    <div className="rounded-[15px] bg-white p-4">
                      <p className="text-xs font-black uppercase text-slate-400">
                        {isArabic
                          ? 'تم الاستلام'
                          : 'Reçu'}
                      </p>

                      <p
                        dir="ltr"
                        className="mt-2 text-left text-base font-black text-emerald-700"
                      >
                        {formatAmount(
                          amountReceived,
                          digitalOrder.currency,
                        )}
                      </p>
                    </div>

                    <div className="rounded-[15px] bg-white p-4">
                      <p className="text-xs font-black uppercase text-slate-400">
                        {isArabic
                          ? 'المتبقي'
                          : 'Restant'}
                      </p>

                      <p
                        dir="ltr"
                        className="mt-2 text-left text-base font-black text-orange-700"
                      >
                        {formatAmount(
                          amountRemaining,
                          digitalOrder.currency,
                        )}
                      </p>
                    </div>
                  </div>

                  {paymentCompletionSubmitted ? (
                    <div className="mt-4 rounded-[16px] border border-blue-200 bg-blue-50 p-4">
                      <div className="flex items-start gap-3">
                        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-blue-600 font-black text-white">
                          ✓
                        </div>

                        <div>
                          <p className="text-sm font-black text-blue-950">
                            {isArabic
                              ? 'تم إرسال إثبات التكملة'
                              : 'Complément envoyé'}
                          </p>

                          <p className="mt-1 text-xs leading-5 text-blue-700">
                            {isArabic
                              ? 'انتظر تحقق TEO STORE من المبلغ الإضافي.'
                              : 'Attendez la vérification de TEO STORE.'}
                          </p>

                          {digitalOrder.payment_completion_submitted_at && (
                            <p className="mt-2 text-xs font-semibold text-blue-500">
                              {formatDate(
                                digitalOrder.payment_completion_submitted_at,
                              )}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setCompletionSenderNumber(
                          '',
                        )

                        setCompletionProofFile(
                          null,
                        )

                        setPaymentCompletionOpen(
                          true,
                        )

                        void loadPaymentReceiverNumber(
                          digitalOrder,
                        )
                      }}
                      className="mt-4 min-h-[50px] w-full rounded-[14px] bg-orange-600 px-5 text-sm font-black text-white transition hover:bg-orange-500"
                    >
                      {isArabic
                        ? 'دفع المبلغ المتبقي'
                        : 'Régler le reste'}
                    </button>
                  )}
                </section>
              )}

              {status ===
                'disputed' && (
                <section className="rounded-[18px] border border-rose-200 bg-rose-50 p-5">
                  <h2 className="text-lg font-black text-rose-950">
                    {isArabic
                      ? 'الشكوى قيد المراجعة'
                      : 'Réclamation en cours'}
                  </h2>

                  {digitalOrder.dispute_reason && (
                    <p className="mt-3 whitespace-pre-line text-sm leading-6 text-rose-800">
                      {
                        digitalOrder.dispute_reason
                      }
                    </p>
                  )}

                  {digitalOrder.dispute_opened_at && (
                    <p className="mt-3 text-xs text-rose-600">
                      {formatDate(
                        digitalOrder.dispute_opened_at,
                      )}
                    </p>
                  )}
                </section>
              )}

              {disputeResolved && (
                <section className="overflow-hidden rounded-[18px] border border-emerald-200 bg-white shadow-sm">
                  <div className="bg-emerald-50 p-4">
                    <div className="flex items-start gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-600 font-black text-white">
                        ✓
                      </div>

                      <div>
                        <h2 className="text-lg font-black text-emerald-950">
                          {isArabic
                            ? 'تم حل الشكوى'
                            : 'Réclamation résolue'}
                        </h2>

                        {digitalOrder.dispute_resolved_at && (
                          <p className="mt-1 text-xs text-emerald-700">
                            {formatDate(
                              digitalOrder.dispute_resolved_at,
                            )}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="p-4">
                    <div className="rounded-[15px] border border-emerald-200 bg-emerald-50 p-4">
                      <p className="text-sm font-black text-emerald-950">
                        {isArabic
                          ? 'رد TEO STORE'
                          : 'Réponse de TEO STORE'}
                      </p>

                      <p className="mt-2 whitespace-pre-line text-sm font-semibold leading-6 text-emerald-900">
                        {digitalOrder.dispute_resolution ??
                          (
                            isArabic
                              ? 'تم حل المشكلة من قبل إدارة TEO STORE.'
                              : 'La réclamation a été résolue par TEO STORE.'
                          )}
                      </p>
                    </div>
                  </div>
                </section>
              )}

              {status ===
                'processing' && !requiresOrderContact && (
                <section className="rounded-[20px] border border-blue-200 bg-blue-50 p-5">
                  <h2 className="text-lg font-black text-blue-950">
                    {isArabic
                      ? 'طلبك قيد التجهيز'
                      : 'Votre commande est en préparation'}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-blue-800">
                    {method.waiting}
                  </p>
                </section>
              )}

              {!showCustomerDelivery && (status ===
                'fulfillment_sent' ||
                status ===
                  'completed' ||
                status ===
                  'disputed') &&
                fulfillmentAvailable && (
                  <section className="overflow-hidden rounded-[20px] border border-emerald-200 bg-white shadow-sm">
                    <div className="bg-emerald-50 p-5">
                      <h2 className="text-lg font-black text-emerald-950">
                        {isArabic
                          ? 'معلومات الخدمة'
                          : 'Informations de votre service'}
                      </h2>

                      <p className="mt-1 text-xs text-emerald-700">
                        {isArabic
                          ? 'احتفظ بهذه المعلومات في مكان آمن.'
                          : 'Conservez ces informations dans un endroit sûr.'}
                      </p>
                    </div>

                    <div className="space-y-3 p-5">

                      {esimDelivery&&
                        <EsimDeliveryPanel
                          details={esimDelivery}
                          code={digitalOrder.fulfillment_code}
                          ar={isArabic}
                        />
                      }

                      {!esimDelivery&&digitalOrder.fulfillment_email && (
                        <div className="rounded-[14px] border border-slate-200 bg-slate-50 p-4">
                          <p className="text-xs font-black uppercase text-slate-400">
                            E-mail
                          </p>

                          <div className="mt-2 flex items-center justify-between gap-3">
                            <p
                              dir="ltr"
                              className="min-w-0 break-all text-left text-sm font-black text-slate-950"
                            >
                              {
                                digitalOrder.fulfillment_email
                              }
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(
                                  digitalOrder.fulfillment_email ??
                                    '',
                                )
                              }
                              className="shrink-0 rounded-[10px] bg-white px-3 py-2 text-xs font-black text-blue-600"
                            >
                              {isArabic
                                ? 'نسخ'
                                : 'Copier'}
                            </button>
                          </div>
                        </div>
                      )}

                      {!esimDelivery&&digitalOrder.fulfillment_password && (
                        <div className="rounded-[14px] border border-slate-200 bg-slate-50 p-4">
                          <p className="text-xs font-black uppercase text-slate-400">
                            {isArabic
                              ? 'كلمة المرور'
                              : 'Mot de passe'}
                          </p>

                          <div className="mt-2 flex items-center gap-2">
                            <p
                              dir="ltr"
                              className="min-w-0 flex-1 break-all text-left text-sm font-black text-slate-950"
                            >
                              {showPassword
                                ? digitalOrder.fulfillment_password
                                : '••••••••'}
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                setShowPassword(
                                  (
                                    current,
                                  ) =>
                                    !current,
                                )
                              }
                              className="shrink-0 rounded-[10px] bg-white px-3 py-2 text-xs font-black text-slate-600"
                            >
                              {showPassword
                                ? isArabic
                                  ? 'إخفاء'
                                  : 'Masquer'
                                : isArabic
                                  ? 'إظهار'
                                  : 'Afficher'}
                            </button>

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(
                                  digitalOrder.fulfillment_password ??
                                    '',
                                )
                              }
                              className="shrink-0 rounded-[10px] bg-white px-3 py-2 text-xs font-black text-blue-600"
                            >
                              {isArabic
                                ? 'نسخ'
                                : 'Copier'}
                            </button>
                          </div>
                        </div>
                      )}

                      {!esimDelivery&&digitalOrder.fulfillment_code && (
                        <div className="rounded-[14px] border border-blue-100 bg-blue-50 p-4">
                          <p className="text-xs font-black uppercase text-blue-500">
                            {digitalOrder.service_slug === 'esim'
                              ? (isArabic
                                  ? 'رمز التفعيل اليدوي'
                                  : 'Code d’activation manuelle')
                              : (isArabic?'الكود':'Code')}
                          </p>

                          <div className="mt-2 flex items-center justify-between gap-3">
                            <p
                              dir="ltr"
                              className="min-w-0 break-all text-left text-lg font-black text-blue-950"
                            >
                              {
                                digitalOrder.fulfillment_code
                              }
                            </p>

                            <button
                              type="button"
                              onClick={() =>
                                void handleCopy(
                                  digitalOrder.fulfillment_code ??
                                    '',
                                )
                              }
                              className="shrink-0 rounded-[10px] bg-white px-3 py-2 text-xs font-black text-blue-600"
                            >
                              {isArabic
                                ? 'نسخ'
                                : 'Copier'}
                            </button>
                          </div>
                        </div>
                      )}

                      {digitalOrder.service_slug === 'esim' &&
                       digitalOrder.fulfillment_link?.startsWith('teo-esim-qr:') &&
                        <PrivateEsimQr
                          key={digitalOrder.fulfillment_link}
                          path={
                            digitalOrder.fulfillment_link.slice(
                              'teo-esim-qr:'.length
                            )
                          }
                          ar={isArabic}
                        />
                      }

                      {!esimDelivery&&digitalOrder.fulfillment_link &&
                       !digitalOrder.fulfillment_link.startsWith('teo-esim-qr:') && (
                        <div className="rounded-[14px] border border-violet-100 bg-violet-50 p-4">
                          <p className="text-xs font-black uppercase text-violet-500">
                            {isArabic
                              ? 'الرابط'
                              : 'Lien'}
                          </p>

                          <a
                            href={/^https?:\/\//i.test(digitalOrder.fulfillment_link) ? digitalOrder.fulfillment_link : undefined}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-2 block break-all text-sm font-black text-violet-700 underline"
                          >
                            {
                              digitalOrder.fulfillment_link
                            }
                          </a>
                        </div>
                      )}

                      {!esimDelivery&&digitalOrder.fulfillment_note && (
                        <div className="rounded-[14px] border border-slate-200 bg-slate-50 p-4">
                          <p className="text-xs font-black uppercase text-slate-400">
                            {isArabic
                              ? 'ملاحظة'
                              : 'Note'}
                          </p>

                          <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-700">
                            {
                              digitalOrder.fulfillment_note
                            }
                          </p>
                        </div>
                      )}
                    </div>
                  </section>
                )}

              {!showCustomerDelivery && status ===
                'fulfillment_sent' &&
                !digitalOrder.customer_confirmed_at && (
                  <section className="rounded-[20px] border border-blue-200 bg-blue-50 p-5">
                    <h2 className="text-lg font-black text-blue-950">
                      {isArabic
                        ? 'هل استلمت الخدمة؟'
                        : 'Avez-vous reçu le service ?'}
                    </h2>

                    <p className="mt-2 text-sm leading-6 text-blue-700">
                      {isArabic
                        ? 'تحقق من المعلومات أعلاه قبل تأكيد الاستلام.'
                        : 'Vérifiez les informations ci-dessus avant de confirmer la réception.'}
                    </p>

                    <div className="mt-3 rounded-xl border border-blue-200 bg-white p-3">
                      <p className="text-sm font-bold text-slate-900">{isArabic ? 'قيّم الخدمة قبل تأكيد الاستلام *' : 'Évaluez le service avant de confirmer *'}</p>
                      <p className="mt-1 text-xs text-slate-600">{isArabic ? 'اختر تقييمك الحقيقي من 1 إلى 5. التعليق اختياري.' : 'Choisissez votre avis réel de 1 à 5. Commentaire facultatif.'}</p>
                      <div dir="ltr" className="mt-2 flex flex-wrap gap-2" role="group" aria-label={isArabic ? 'التقييم' : 'Note'}>
                        {[1,2,3,4,5].map(rating => <button key={rating} type="button" aria-label={`${rating}/5`} aria-pressed={selectedRating===rating} disabled={isConfirmingReceipt} onClick={()=>setSelectedRating(rating)} className={`min-h-[44px] min-w-[44px] rounded-lg text-3xl ${rating<=selectedRating?'text-amber-500':'text-slate-300'}`}>★</button>)}
                      </div>
                      <textarea rows={2} maxLength={2000} value={reviewComment} disabled={isConfirmingReceipt} onChange={event=>setReviewComment(event.target.value)} placeholder={isArabic?'تعليق اختياري':'Commentaire facultatif'} className="mt-2 w-full rounded-lg border border-slate-200 p-2 text-sm text-slate-900" />
                    </div>
                    <div className="mt-4 grid gap-2 sm:grid-cols-2">
                      <button
                        type="button"
                        onClick={() =>
                          void handleConfirmReceipt()
                        }
                        disabled={
                          isConfirmingReceipt || selectedRating < 1 || selectedRating > 5
                        }
                        className="min-h-[48px] rounded-[14px] bg-emerald-600 px-4 text-sm font-black text-white disabled:opacity-50"
                      >
                        {isConfirmingReceipt
                          ? isArabic
                            ? 'جاري التأكيد...'
                            : 'Confirmation...'
                          : isArabic
                            ? 'تأكيد الاستلام وإرسال التقييم'
                            : 'Confirmer et envoyer mon avis'}
                      </button>

                      <button
                        type="button"
                        onClick={() =>
                          setDisputeOpen(
                            true,
                          )
                        }
                        className="min-h-[48px] rounded-[14px] border border-rose-200 bg-white px-4 text-sm font-black text-rose-600"
                      >
                        {isArabic
                          ? 'لدي مشكلة'
                          : 'J’ai un problème'}
                      </button>
                    </div>
                  </section>
                )}

              {!compactDelivered && status ===
                'completed' && (
                <section className="rounded-[20px] border border-emerald-200 bg-emerald-50 p-5">
                  <h2 className="text-lg font-black text-emerald-950">
                    {isArabic
                      ? 'الطلب مكتمل'
                      : 'Commande terminée'}
                  </h2>

                  <p className="mt-2 text-sm leading-6 text-emerald-800">
                    {isArabic
                      ? 'شكرًا لاستخدامك TEO STORE.'
                      : 'Merci d’avoir utilisé TEO STORE.'}
                  </p>
                </section>
              )}

              {status ===
                'completed' && (
                <section className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm">
                  <h2 className="text-lg font-black text-slate-950">
                    {isArabic
                      ? 'تقييم الخدمة'
                      : 'Évaluer le service'}
                  </h2>

                  {reviewLoading ? (
                    <div className="mt-4 h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />
                  ) : review ? (
                    <div className="mt-4 rounded-[16px] border border-amber-100 bg-amber-50 p-4">
                      <div
                        dir="ltr"
                        className="flex gap-1"
                      >
                        {Array.from({
                          length:
                            5,
                        }).map(
                          (
                            _,
                            index,
                          ) => (
                            <span
                              key={
                                index
                              }
                              className={
                                index <
                                review.rating
                                  ? 'text-xl text-amber-500'
                                  : 'text-xl text-slate-200'
                              }
                            >
                              ★
                            </span>
                          ),
                        )}
                      </div>

                      {review.comment && (
                        <p className="mt-3 whitespace-pre-line text-sm leading-6 text-slate-700">
                          {
                            review.comment
                          }
                        </p>
                      )}
                    </div>
                  ) : (
                    <>
                      <div
                        dir="ltr"
                        className="mt-4 flex gap-2"
                      >
                        {Array.from({
                          length:
                            5,
                        }).map(
                          (
                            _,
                            index,
                          ) => {
                            const rating =
                              index +
                              1

                            const active =
                              rating <=
                              (
                                hoveredRating ||
                                selectedRating
                              )

                            return (
                              <button
                                key={
                                  rating
                                }
                                type="button"
                                onMouseEnter={() =>
                                  setHoveredRating(
                                    rating,
                                  )
                                }
                                onMouseLeave={() =>
                                  setHoveredRating(
                                    0,
                                  )
                                }
                                onClick={() =>
                                  setSelectedRating(
                                    rating,
                                  )
                                }
                                className={[
                                  'text-3xl transition',

                                  active
                                    ? 'text-amber-500'
                                    : 'text-slate-200',
                                ].join(
                                  ' ',
                                )}
                              >
                                ★
                              </button>
                            )
                          },
                        )}
                      </div>

                      <textarea
                        rows={
                          4
                        }
                        value={
                          reviewComment
                        }
                        onChange={(
                          event,
                        ) =>
                          setReviewComment(
                            event.target.value,
                          )
                        }
                        placeholder={
                          isArabic
                            ? 'اكتب رأيك...'
                            : 'Votre commentaire...'
                        }
                        className="mt-4 w-full resize-none rounded-[14px] border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-blue-500 focus:bg-white"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          void handleSubmitReview()
                        }
                        disabled={
                          selectedRating <
                            1 ||
                          isSubmittingReview
                        }
                        className="mt-3 min-h-[46px] rounded-[13px] bg-blue-600 px-5 text-sm font-black text-white disabled:bg-slate-200 disabled:text-slate-400"
                      >
                        {isSubmittingReview
                          ? isArabic
                            ? 'جاري الإرسال...'
                            : 'Envoi...'
                          : isArabic
                            ? 'إرسال التقييم'
                            : 'Envoyer l’avis'}
                      </button>
                    </>
                  )}
                </section>
              )}
            </div>

            {!compactDelivered&&<aside className="min-w-0">
              <section className="rounded-[20px] border border-slate-200 bg-white p-5 shadow-sm lg:sticky lg:top-6">
                <p className="text-xs font-black uppercase tracking-[0.14em] text-blue-600">
                  {isArabic
                    ? 'ملخص الطلب'
                    : 'RÉCAPITULATIF'}
                </p>

                <div className="mt-4 space-y-3">
                  <div className="rounded-[14px] bg-slate-50 p-3">
                    <p className="text-xs font-black text-slate-400">
                      {isArabic
                        ? 'الخدمة'
                        : 'Service'}
                    </p>

                    <p className="mt-1 break-words text-sm font-black text-slate-800">
                      {
                        serviceName
                      }
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-slate-50 p-3">
                    <p className="text-xs font-black text-slate-400">
                      {isArabic
                        ? 'الخطة'
                        : 'Formule'}
                    </p>

                    <p className="mt-1 break-words text-sm font-black text-slate-800">
                      {
                        digitalOrder.plan_label
                      }
                    </p>
                  </div>

                  {digitalOrder.fulfillment_type === 'player_id_verification' && <div className="rounded-[14px] bg-slate-50 p-3"><p className="text-xs font-black text-slate-400">{isArabic?'معرّف اللاعب':'Player ID'}</p><bdi className="break-all text-sm font-bold">{String(targetId ?? (isArabic?'غير مسجل':'Non enregistré'))}</bdi>{Boolean(digitalOrder.customer_values?.['zone-id'] ?? digitalOrder.customer_values?.['teo-supplier-zone'])&&<p className="text-xs">{isArabic?'المنطقة':'Zone ID'} : <bdi>{String(digitalOrder.customer_values?.['zone-id'] ?? digitalOrder.customer_values?.['teo-supplier-zone'])}</bdi></p>}</div>}
                  <div className="rounded-[14px] bg-slate-950 p-4 text-white">
                    <p className="text-xs font-black uppercase text-white/40">
                      {isArabic
                        ? 'الإجمالي'
                        : 'Total'}
                    </p>

                    <p
                      dir="ltr"
                      className="mt-2 text-left text-lg font-black"
                    >
                      {formatAmount(
                        totalAmount,
                        digitalOrder.currency,
                      )}
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-slate-50 p-3">
                    <p className="text-xs font-black text-slate-400">
                      {isArabic
                        ? 'طريقة الدفع'
                        : 'Paiement'}
                    </p>

                    <p className="mt-1 text-sm font-black text-slate-800">
                      {
                        paymentMethodName
                      }
                    </p>

                    <p
                      dir="ltr"
                      className="mt-1 text-left text-xs font-semibold text-slate-400"
                    >
                      {
                        senderNumber
                      }
                    </p>
                  </div>

                  <div className="rounded-[14px] bg-slate-50 p-3">
                    <p className="text-xs font-black text-slate-400">
                      {isArabic
                        ? 'التاريخ'
                        : 'Date'}
                    </p>

                    <p className="mt-1 text-xs font-semibold text-slate-600">
                      {formatDate(
                        digitalOrder.created_at,
                      )}
                    </p>
                  </div>
                </div>

                <Link
                  to="/profil"
                  className="mt-4 flex min-h-[46px] items-center justify-center rounded-[13px] border border-slate-200 bg-white px-4 text-sm font-black text-slate-700"
                >
                  {isArabic
                    ? 'طلباتي'
                    : 'Mes commandes'}
                </Link>

              </section>
            </aside>}
          </div>
        </div>
      </Container>

      {paymentCompletionOpen && (
        <div className="fixed inset-0 z-[220] flex items-end justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[94dvh] w-full overflow-y-auto rounded-t-[26px] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-[26px] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-orange-600">
                  {isArabic
                    ? 'تكملة الدفع'
                    : 'COMPLÉMENT DE PAIEMENT'}
                </p>

                <h3 className="mt-2 text-xl font-black text-slate-950">
                  {isArabic
                    ? 'دفع المبلغ المتبقي'
                    : 'Régler le montant restant'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  setPaymentCompletionOpen(
                    false,
                  )
                }
                disabled={
                  isSubmittingCompletion
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl font-black text-slate-500 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <div className="mt-5 rounded-[18px] bg-slate-950 p-4 text-white">
              <p className="text-xs font-black uppercase text-white/40">
                {isArabic
                  ? 'المبلغ المتبقي'
                  : 'Montant restant'}
              </p>

              <p
                dir="ltr"
                className="mt-2 text-left text-xl font-black text-orange-300"
              >
                {formatAmount(
                  amountRemaining,
                  digitalOrder.currency,
                )}
              </p>
            </div>

            <div className="mt-4 rounded-[18px] border border-blue-100 bg-blue-50 p-4">
              <p className="text-xs font-black uppercase text-blue-500">
                {isArabic
                  ? 'رقم المستفيد'
                  : 'Numéro bénéficiaire'}
              </p>

              {isLoadingPaymentReceiver ? (
                <div className="mt-3 h-6 w-6 animate-spin rounded-full border-2 border-blue-200 border-t-blue-600" />
              ) : paymentReceiverNumber ? (
                <div className="mt-2 flex items-center justify-between gap-3">
                  <p
                    dir="ltr"
                    className="break-all text-left text-lg font-black text-blue-950"
                  >
                    {
                      paymentReceiverNumber
                    }
                  </p>

                  <button
                    type="button"
                    onClick={() =>
                      void handleCopyPaymentNumber()
                    }
                    className="shrink-0 rounded-[10px] bg-white px-3 py-2 text-xs font-black text-blue-600"
                  >
                    {copiedPaymentNumber
                      ? isArabic
                        ? 'تم النسخ ✓'
                        : 'Copié ✓'
                      : isArabic
                        ? 'نسخ'
                        : 'Copier'}
                  </button>
                </div>
              ) : (
                <p className="mt-2 text-xs font-semibold leading-5 text-rose-600">
                  {isArabic
                    ? 'تعذر العثور على رقم وسيلة الدفع. تواصل مع TEO STORE قبل إرسال أي مبلغ.'
                    : 'Numéro de paiement indisponible. Contactez TEO STORE avant tout transfert.'}
                </p>
              )}
            </div>

            <label className="mt-4 block">
              <span className="text-sm font-black text-slate-700">
                {isArabic
                  ? 'الرقم الذي دفعت منه'
                  : 'Numéro utilisé pour payer'}
              </span>

              <input
                dir="ltr"
                type="tel"
                value={
                  completionSenderNumber
                }
                onChange={(
                  event,
                ) =>
                  setCompletionSenderNumber(
                    event.target.value,
                  )
                }
                className="mt-2 h-12 w-full rounded-[14px] border border-slate-200 bg-slate-50 px-4 text-left text-sm outline-none focus:border-blue-500 focus:bg-white"
              />
            </label>

            <label className="mt-4 block">
              <span className="text-sm font-black text-slate-700">
                {isArabic
                  ? 'إثبات الدفع الجديد'
                  : 'Nouvelle preuve'}
              </span>

              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,application/pdf"
                onChange={
                  handleCompletionProofChange
                }
                className="mt-2 block w-full rounded-[14px] border border-slate-200 bg-slate-50 p-3 text-xs"
              />

              {completionProofFile && (
                <p className="mt-2 break-all text-xs font-black text-emerald-700">
                  ✓{' '}
                  {
                    completionProofFile.name
                  }
                </p>
              )}
            </label>

            <button
              type="button"
              onClick={() =>
                void handleSubmitPaymentCompletion()
              }
              disabled={
                isSubmittingCompletion ||
                !completionSenderNumber
                  .trim() ||
                !completionProofFile ||
                !paymentReceiverNumber
              }
              className="mt-5 min-h-[50px] w-full rounded-[14px] bg-orange-600 px-5 text-sm font-black text-white disabled:bg-slate-200 disabled:text-slate-400"
            >
              {isSubmittingCompletion
                ? isArabic
                  ? 'جاري الإرسال...'
                  : 'Envoi...'
                : isArabic
                  ? 'إرسال إثبات التكملة'
                  : 'Envoyer le complément'}
            </button>
          </div>
        </div>
      )}

      {disputeOpen && (
        <div className="fixed inset-0 z-[220] flex items-end justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[94dvh] w-full overflow-y-auto rounded-t-[26px] bg-white p-5 shadow-2xl sm:max-w-lg sm:rounded-[26px] sm:p-6">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase tracking-[0.14em] text-rose-600">
                  TEO STORE
                </p>

                <h3 className="mt-2 text-xl font-black text-slate-950">
                  {isArabic
                    ? 'الإبلاغ عن مشكلة'
                    : 'Signaler un problème'}
                </h3>
              </div>

              <button
                type="button"
                onClick={() =>
                  setDisputeOpen(
                    false,
                  )
                }
                disabled={
                  isSubmittingDispute
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl font-black text-slate-500 disabled:opacity-50"
              >
                ×
              </button>
            </div>

            <div className="mt-5 space-y-2">
              {disputeReasons.map(
                (
                  reason,
                ) => {
                  const selected =
                    selectedDisputeCode ===
                    reason.code

                  return (
                    <button
                      key={
                        reason.code
                      }
                      type="button"
                      onClick={() =>
                        setSelectedDisputeCode(
                          reason.code,
                        )
                      }
                      className={[
                        'w-full rounded-[15px] border p-4 text-start text-sm font-black transition',

                        selected
                          ? 'border-rose-300 bg-rose-50 text-rose-800'
                          : 'border-slate-200 bg-white text-slate-700',
                      ].join(
                        ' ',
                      )}
                    >
                      {
                        reason[
                          language
                        ]
                      }
                    </button>
                  )
                },
              )}
            </div>

            {selectedDisputeCode ===
              'other' && (
              <textarea
                rows={
                  4
                }
                value={
                  disputeDescription
                }
                onChange={(
                  event,
                ) =>
                  setDisputeDescription(
                    event.target.value,
                  )
                }
                placeholder={
                  isArabic
                    ? 'اشرح المشكلة...'
                    : 'Expliquez le problème...'
                }
                className="mt-4 w-full resize-none rounded-[14px] border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-rose-400 focus:bg-white"
              />
            )}

            <button
              type="button"
              onClick={() =>
                void handleSubmitDispute()
              }
              disabled={
                !selectedDisputeCode ||
                isSubmittingDispute ||
                (
                  selectedDisputeCode ===
                    'other' &&
                  !disputeDescription
                    .trim()
                )
              }
              className="mt-5 min-h-[50px] w-full rounded-[14px] bg-rose-600 px-5 text-sm font-black text-white disabled:bg-slate-200 disabled:text-slate-400"
            >
              {isSubmittingDispute
                ? isArabic
                  ? 'جاري الإرسال...'
                  : 'Envoi...'
                : isArabic
                  ? 'إرسال الشكوى'
                  : 'Envoyer la réclamation'}
            </button>
          </div>
        </div>
      )}
    </main>
  )
}

export default DigitalOrderStatusPage
// TEO DIGITAL REPAIR V7
