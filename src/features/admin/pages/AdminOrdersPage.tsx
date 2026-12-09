import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  useLocation,
  useSearchParams,
} from 'react-router-dom'

import {
  supabase,
} from '../../../lib/supabase'

import { useLanguage } from '../../../i18n/LanguageContext'
import OrderDetailsSummary from '../components/OrderDetailsSummary'
import { TeoPrintableOrder } from '../../digital-commerce/components/TeoPrintableOrder'
import { TeoSnapchatGiftDetails } from '../components/TeoSnapchatGiftDetails'
import { TeoDeliveryReceipt, TeoPlayerDetails } from '../components/TeoDeliveryReceipt'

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

type DigitalOrderRow = {
  id: string
  order_number: string
  user_id: string

  service_slug: string
  service_name: string

  group_id: string
  group_name: string

  plan_id: string
  plan_label: string
  teo_order_details: Record<string, unknown> | null

  quantity: number
  unit_price: number
  total_amount: number
  currency: string

  customer_name: string
  customer_email: string | null
  customer_phone: string
  customer_values: Record<string, unknown> | null

  payment_method: string
  payment_method_name: string | null
  payment_sender_number: string | null
  payment_proof_path: string | null

  amount_received: number | null
  amount_remaining: number | null

  payment_issue_code: string | null
  payment_issue_reason: string | null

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

  admin_note: string | null

  created_at: string
  updated_at: string
}

type FulfillmentForm = {
  email: string
  password: string
  code: string
  link: string
  note: string
}

type ToastState = {
  type:
    | 'success'
    | 'error'
    | 'info'

  title: string
  message?: string
}

type RejectionReason = {
  code: string
  label: string
  description: string
}

type ConfirmationState =
  | {
      type: 'fulfillment'
      order: DigitalOrderRow
    }
  | null

type NavigationState = {
  orderNumber?: string
  autoOpen?: boolean
  source?: string
}

const PAYMENT_PROOFS_BUCKET =
  'payment-proofs'

const rejectionReasons: RejectionReason[] = [
  {
    code: 'proof_unreadable',
    label: 'Preuve illisible',
    description:
      'La capture ou la photo du paiement ne permet pas de vérifier la transaction.',
  },
  {
    code: 'wrong_sender_number',
    label: 'Numéro expéditeur incorrect',
    description:
      'Le numéro indiqué ne correspond pas au numéro utilisé pour le paiement.',
  },
  {
    code: 'payment_not_found',
    label: 'Paiement introuvable',
    description:
      'Aucun paiement correspondant n’a été retrouvé.',
  },
  {
    code: 'proof_already_used',
    label: 'Preuve déjà utilisée',
    description:
      'Cette preuve de paiement semble avoir déjà été utilisée.',
  },
  {
    code: 'invalid_customer_information',
    label: 'Informations incorrectes',
    description:
      'Certaines informations nécessaires à la commande sont incorrectes ou incomplètes.',
  },
  {
    code: 'fraud_suspicion',
    label: 'Suspicion de fraude',
    description:
      'La transaction nécessite une vérification supplémentaire.',
  },
  {
    code: 'service_unavailable',
    label: 'Service indisponible',
    description:
      'Le service sélectionné ne peut pas être traité actuellement.',
  },
  {
    code: 'other',
    label: 'Autre raison',
    description:
      'Saisissez une raison personnalisée.',
  },
]

function normalizeStatus(
  status: string,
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

function isPreparationLocked(order:DigitalOrderRow) {
 return Boolean(order.preparation_locked || ['processing','fulfillment_sent','completed','disputed'].includes(order.status) || ['preparing','sent','confirmed'].includes(order.fulfillment_status??'') || order.fulfillment_sent_at)
}
function ManualRefund({order,ar,onDone,exceptional=false}:{order:DigitalOrderRow;ar:boolean;onDone:()=>Promise<void>;exceptional?:boolean}) {
 const t=(a:string,f:string)=>ar?a:f
 const [open,setOpen]=useState(false),[proof,setProof]=useState<File|null>(null),[reason,setReason]=useState(''),[confirmed,setConfirmed]=useState(false),[busy,setBusy]=useState(false),[error,setError]=useState('')
 const [kind,setKind]=useState('')
 const lock=useRef(false)
 const amount=Number(order.amount_received??0)
 const locked=isPreparationLocked(order)
 const eligible=(exceptional ? locked&&['processing','fulfillment_sent','completed','disputed'].includes(order.status) : !locked&&['payment_confirmed','payment_partial'].includes(order.status))&&amount>0&&Number.isFinite(amount)
 if(!eligible)return null
 async function verifyCurrent(){
  const r=await supabase.from('digital_orders').select('status,preparation_locked,fulfillment_status,fulfillment_sent_at,amount_received,updated_at').eq('id',order.id).single()
  if(r.error||!r.data)throw r.error||new Error('ORDER_NOT_FOUND')
  if(r.data.status!==order.status||r.data.updated_at!==order.updated_at||Number(r.data.amount_received)!==amount||(!exceptional&&(r.data.preparation_locked||['preparing','sent','confirmed'].includes(r.data.fulfillment_status??'')||r.data.fulfillment_sent_at)))throw new Error(t('تغير الطلب. حدّث القائمة قبل أي تحويل.','Commande modifiée. Actualisez avant tout virement.'))
 }
 async function submit(){
  if(lock.current||!proof||!confirmed||!reason.trim()||(exceptional&&!kind))return
  const ext:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}
  if(!ext[proof.type]||proof.size<1||proof.size>5*1024*1024){setError(t('صورة PNG/JPEG/WebP حتى 5 MB','Image PNG/JPEG/WebP de 5 Mo maximum'));return}
  lock.current=true;setBusy(true);setError('')
  const path=`${order.id}/${crypto.randomUUID()}.${ext[proof.type]}`
  try{
   await verifyCurrent()
   const upload=await supabase.storage.from('teo-refund-proofs').upload(path,proof,{upsert:false,contentType:proof.type,cacheControl:'0'});if(upload.error)throw upload.error
   const args={p_order_id:order.id,p_expected_amount:amount,p_reason:reason.trim(),p_proof_path:path}
   const r=exceptional?await supabase.rpc('teo_admin_record_exceptional_refund_v1',{...args,p_exception_kind:kind}):await supabase.rpc('teo_admin_record_refund',args)
   if(r.error)throw r.error;setOpen(false);await onDone()
  }catch(e){setError(t('تعذر تسجيل الاسترداد. تحقق من الطلب ولا تحول المال مرة أخرى.','Enregistrement impossible. Vérifiez la commande avant tout nouveau virement.')+' '+(e instanceof Error?e.message:typeof e==='object'&&e&&'message' in e?String(e.message):''))}finally{setBusy(false);lock.current=false}
 }
 return <div className="mt-3"><button type="button" disabled={busy} onClick={()=>{if(open){setOpen(false);return}void (async()=>{if(lock.current)return;lock.current=true;setBusy(true);setError('');try{await verifyCurrent();setOpen(true)}catch(e){setError(String((e as {message?:string})?.message||e))}finally{lock.current=false;setBusy(false)}})()}} className="min-h-[44px] w-full rounded-xl border border-rose-300 px-4 text-sm font-bold text-rose-700">{exceptional?t('استرداد استثنائي — ضمان أو عدم تسليم','Remboursement exceptionnel — garantie ou non-livraison'):t('استرداد المبلغ','Rembourser le client')}</button>{error&&<p role="alert" className="mt-2 text-sm text-rose-700">{error}</p>}{open&&<div className="mt-3 space-y-3 rounded-xl border border-rose-200 p-4"><p className="font-bold">{t('المبلغ المستلم فعليًا','Montant encaissé enregistré')} : <bdi>{amount} {order.currency}</bdi></p>{exceptional&&<><p className="text-xs text-amber-800">{t('ليس للإلغاء العادي. تحقق من حق العميل في الاسترداد قبل أي تحويل.','Pas pour un changement d’avis. Vérifiez le droit au remboursement avant tout virement.')}</p><select disabled={busy} value={kind} onChange={e=>setKind(e.target.value)} className="w-full rounded-lg border p-2 bg-transparent"><option value="">{t('اختر السبب الاستثنائي','Motif exceptionnel')}</option><option value="non_delivery">{t('عدم التسليم','Non-livraison')}</option><option value="defective_service">{t('خلل في الخدمة أو الضمان','Service défectueux ou garantie')}</option><option value="legal_obligation">{t('التزام قانوني','Obligation légale')}</option></select></>}<p className="text-xs">{t('تحقق من الحالة قبل التحويل، ثم أرفق إثبات التحويل الفعلي. الموقع لا يحول الأموال.','Vérifiez l’état avant le virement, puis joignez sa preuve. Le site ne transfère pas l’argent.')}</p><textarea disabled={busy} value={reason} onChange={e=>setReason(e.target.value)} maxLength={1000} className="w-full rounded-lg border p-2 bg-transparent" placeholder={t('سبب الاسترداد بالتفصيل','Motif détaillé')}/><label className="block text-sm">{t('صورة إثبات التحويل','Capture de la preuve du remboursement')}<input type="file" accept="image/png,image/jpeg,image/webp" disabled={busy} onChange={e=>setProof(e.target.files?.[0]??null)} className="mt-2 block w-full text-sm"/></label><label className="flex gap-2 text-sm"><input type="checkbox" checked={confirmed} disabled={busy} onChange={e=>setConfirmed(e.target.checked)}/>{t('أؤكد أنني حولت المبلغ للزبون بالفعل','Je confirme avoir effectivement remboursé le client')}</label><button type="button" disabled={busy||!proof||!confirmed||!reason.trim()||(exceptional&&!kind)} onClick={()=>void submit()} className="w-full rounded-xl bg-rose-700 p-3 font-bold text-white disabled:opacity-50">{busy?t('جاري التسجيل…','Enregistrement…'):t('تسجيل الاسترداد وإشعار الزبون','Enregistrer et notifier le client')}</button></div>}</div>
}

function AdminOrdersPage() {
  const [esimQrFile,setEsimQrFile] = useState<File|null>(null)
  const [esimQrError,setEsimQrError] = useState('')
  const deliveryLock = useRef(false)

  const {language} = useLanguage()
  const esimArabic = language === 'ar'

  const et = (a:string,f:string) =>
    esimArabic ? a : f

  const [esimDetails,setEsimDetails] =
    useState<EsimDeliveryDetails>(
      emptyEsimDelivery
    )

  const updateEsimDetails = (
    key:keyof EsimDeliveryDetails,
    value:string
  ) => {
    setEsimDetails(current=>({
      ...current,
      [key]:value
    }))
  }

  const locale =
    'fr-FR-u-nu-latn'

  const location =
    useLocation()

  const [
    searchParams,
  ] =
    useSearchParams()

  const navigationState =
    (
      location.state as
        | NavigationState
        | null
    ) ?? null

  const requestedOrderNumber =
    searchParams.get(
      'order',
    ) ??
    navigationState
      ?.orderNumber ??
    ''

  const autoOpenHandledRef =
    useRef<string | null>(
      null,
    )

  const [
    orders,
    setOrders,
  ] =
    useState<
      DigitalOrderRow[]
    >([])

  const [methodFilter, setMethodFilter] = useState('')
  const [proofFilter, setProofFilter] = useState<'all' | 'with' | 'without'>('all')
  const [visibleCount, setVisibleCount] = useState(20)
  const loadSequence = useRef(0)

  const [
    searchQuery,
    setSearchQuery,
  ] =
    useState('')

  const [
    statusFilter,
    setStatusFilter,
  ] =
    useState<
      'all' | OrderStatus
    >('all')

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
    loadError,
    setLoadError,
  ] =
    useState<string | null>(
      null,
    )

  const [
    updatingOrderId,
    setUpdatingOrderId,
  ] =
    useState<string | null>(
      null,
    )

  const [
    highlightedOrderNumber,
    setHighlightedOrderNumber,
  ] =
    useState<string | null>(
      null,
    )

  const [
    proofLoadingOrderId,
    setProofLoadingOrderId,
  ] =
    useState<string | null>(
      null,
    )

  const [
    proofPreviewUrl,
    setProofPreviewUrl,
  ] =
    useState<string | null>(
      null,
    )

  const [
    proofPreviewOrder,
    setProofPreviewOrder,
  ] =
    useState<DigitalOrderRow | null>(
      null,
    )

  const [
    rejectionOrder,
    setRejectionOrder,
  ] =
    useState<DigitalOrderRow | null>(
      null,
    )

  const [
    rejectionCode,
    setRejectionCode,
  ] =
    useState('')

  const [
    customRejectionReason,
    setCustomRejectionReason,
  ] =
    useState('')

  const [
    isRejecting,
    setIsRejecting,
  ] =
    useState(false)

  const [
    noteOrder,
    setNoteOrder,
  ] =
    useState<DigitalOrderRow | null>(
      null,
    )

  const [
    adminNote,
    setAdminNote,
  ] =
    useState('')

  const [
    isSavingNote,
    setIsSavingNote,
  ] =
    useState(false)

  const [
    fulfillmentOrder,
    setFulfillmentOrder,
  ] =
    useState<DigitalOrderRow | null>(
      null,
    )

  const [
    fulfillmentForm,
    setFulfillmentForm,
  ] =
    useState<FulfillmentForm>({
      email: '',
      password: '',
      code: '',
      link: '',
      note: '',
    })

  const [
    isSendingFulfillment,
    setIsSendingFulfillment,
  ] =
    useState(false)

  const [
    disputeOrder,
    setDisputeOrder,
  ] =
    useState<DigitalOrderRow | null>(
      null,
    )

  const [
    disputeResolution,
    setDisputeResolution,
  ] =
    useState('')

  const [
    isResolvingDispute,
    setIsResolvingDispute,
  ] =
    useState(false)

  const [
    confirmation,
    setConfirmation,
  ] =
    useState<ConfirmationState>(
      null,
    )

  const [
    toast,
    setToast,
  ] =
    useState<ToastState | null>(
      null,
    )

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

  /**
   * showLoading:
   * true = chargement initial.
   *
   * showRefresh:
   * true = bouton Actualiser.
   *
   * false/false =
   * actualisation silencieuse
   * utilisée par Realtime.
   */
  const loadOrders =
    useCallback(
      async (
        showLoading = true,
        showRefresh = false,
      ) => {
        const sequence = ++loadSequence.current
        if (showLoading) {
          setIsLoading(
            true,
          )
        }

        if (showRefresh) {
          setIsRefreshing(
            true,
          )
        }

        setLoadError(
          null,
        )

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
                teo_order_details,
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
                admin_note,
                created_at,
                updated_at
              `,
            )
            .order(
              'created_at',
              {
                ascending:
                  false,
              },
            )

        if (sequence !== loadSequence.current) return

        if (error) {
          console.error(
            'Unable to load orders:',
            error,
          )

          setLoadError(
            `Impossible de charger les commandes. ${error.message}`,
          )

          if (showLoading) {
            setOrders(
              [],
            )
          }

          setIsLoading(
            false,
          )

          setIsRefreshing(
            false,
          )

          return
        }

        setOrders(
          (data ??
            []) as DigitalOrderRow[],
        )

        setIsLoading(
          false,
        )

        setIsRefreshing(
          false,
        )
      },
      [],
    )

  /**
   * Realtime uniquement.
   *
   * Aucun polling toutes
   * les 3 secondes.
   */
  useEffect(() => {
    let active = true

    void loadOrders()

    const channel =
      supabase
        .channel(
          `admin-orders-${Date.now()}`,
        )
        .on(
          'postgres_changes',
          {
            event: '*',
            schema:
              'public',
            table:
              'digital_orders',
          },
          () => {
            if (!active) {
              return
            }

            void loadOrders(
              false,
              false,
            )
          },
        )
        .subscribe()

    const handleFocus =
      () => {
        if (!active) {
          return
        }

        void loadOrders(
          false,
          false,
        )
      }

    const handleVisibility =
      () => {
        if (
          !active ||
          document.visibilityState !==
            'visible'
        ) {
          return
        }

        void loadOrders(
          false,
          false,
        )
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
      active = false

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
    loadOrders,
  ])

  /**
   * Arrivée depuis:
   *
   * /admin/orders?order=TEO-XXXXXX
   *
   * Affiche directement
   * la commande concernée.
   */
  useEffect(() => {
    if (
      isLoading ||
      !requestedOrderNumber ||
      autoOpenHandledRef.current ===
        requestedOrderNumber
    ) {
      return
    }

    const targetOrder =
      orders.find(
        (order) =>
          order.order_number ===
          requestedOrderNumber,
      )

    if (!targetOrder) {
      return
    }

    autoOpenHandledRef.current =
      requestedOrderNumber

    setSearchQuery(
      requestedOrderNumber,
    )

    setStatusFilter(
      'all',
    )

    setMethodFilter('')
    setProofFilter('all')
    setHighlightedOrderNumber(
      requestedOrderNumber,
    )

    window.setTimeout(
      () => {
        document
          .getElementById(
            `admin-order-${targetOrder.id}`,
          )
          ?.scrollIntoView({
            behavior:
              'smooth',
            block:
              'center',
          })
      },
      120,
    )

    const timer =
      window.setTimeout(
        () => {
          setHighlightedOrderNumber(
            (current) =>
              current ===
              requestedOrderNumber
                ? null
                : current,
          )
        },
        6000,
      )

    return () => {
      window.clearTimeout(
        timer,
      )
    }
  }, [
    isLoading,
    orders,
    requestedOrderNumber,
  ])

  const methodOptions = useMemo(() => [...new Set(orders.map(o => o.payment_method).filter(Boolean))].sort(), [orders])
  useEffect(() => { setVisibleCount(20) }, [searchQuery, statusFilter, methodFilter, proofFilter])

  const filteredOrders =
    useMemo(() => {
      const query =
        searchQuery
          .trim()
          .toLowerCase()

      return orders.filter(
        (
          order,
        ) => {
          const status =
            normalizeStatus(
              order.status,
            )

          const matchesStatus =
            statusFilter ===
              'all' ||
            status ===
              statusFilter

          const values =
            [
              order.order_number,
              order.service_name,
              order.plan_label,
              order.group_name,
              order.customer_name,
              order.customer_email,
              order.customer_phone,
              order.payment_sender_number,
              order.payment_method,
              order.payment_method_name,
            ]

          const matchesSearch =
            query.length ===
              0 ||
            values.some(
              (
                value,
              ) =>
                value
                  ?.toLowerCase()
                  .includes(
                    query,
                  ),
            )

          return (
            matchesStatus &&
            matchesSearch &&
            (!methodFilter || order.payment_method === methodFilter) &&
            (proofFilter === 'all' || Boolean(order.payment_proof_path) === (proofFilter === 'with'))
          )
        },
      )
    }, [
      orders,
      searchQuery,
      statusFilter, methodFilter, proofFilter,
    ])

  const paymentReviewCount =
    orders.filter(
      (order) =>
        normalizeStatus(
          order.status,
        ) ===
        'payment_review',
    ).length

  const paymentPartialCount =
    orders.filter(
      (order) =>
        normalizeStatus(
          order.status,
        ) ===
        'payment_partial',
    ).length

  const processingCount =
    orders.filter(
      (order) =>
        [
          'payment_confirmed',
          'processing',
        ].includes(
          normalizeStatus(
            order.status,
          ),
        ),
    ).length

  const awaitingCustomerCount =
    orders.filter(
      (order) =>
        normalizeStatus(
          order.status,
        ) ===
        'fulfillment_sent',
    ).length

  const disputeCount =
    orders.filter(
      (order) =>
        normalizeStatus(
          order.status,
        ) ===
        'disputed',
    ).length

  const completedCount =
    orders.filter(
      (order) =>
        normalizeStatus(
          order.status,
        ) ===
        'completed',
    ).length

  const exportFilteredOrdersCsv = () => {
    if (filteredOrders.length === 0) {
      return
    }

    // Prevent spreadsheet formula execution when opening user-entered text.
    const safeCell = (value: unknown): string => {
      const raw = String(value ?? '')
      const escaped = /^[\s]*[=+@-]/.test(raw)
        ? `\'${raw}`
        : raw

      return `"${escaped.replace(/"/g, '""')}"`
    }

    const columns = [
      'Numéro',
      'Date',
      'Statut',
      'Service',
      'Groupe',
      'Forfait',
      'Client',
      'Téléphone',
      'Montant',
      'Devise',
      'Paiement',
    ]

    const lines = [
      columns.map(safeCell).join(';'),
      ...filteredOrders.map((order) =>
        [
          order.order_number,
          order.created_at,
          normalizeStatus(order.status),
          order.service_name,
          order.group_name,
          order.plan_label,
          order.customer_name,
          order.customer_phone,
          order.total_amount,
          order.currency,
          order.payment_method_name ?? order.payment_method,
        ].map(safeCell).join(';'),
      ),
    ]

    const blob = new Blob(
      ['\uFEFF', lines.join('\r\n')],
      { type: 'text/csv;charset=utf-8;' },
    )
    const url = URL.createObjectURL(blob)
    const anchor = document.createElement('a')
    anchor.href = url
    anchor.download = `TEO-commandes-${new Date().toISOString().slice(0, 10)}.csv`
    document.body.appendChild(anchor)
    anchor.click()
    anchor.remove()
    window.setTimeout(() => URL.revokeObjectURL(url), 1000)
  }

  const activeFilters =
    searchQuery
      .trim()
      .length >
      0 ||
    statusFilter !==
      'all' || Boolean(methodFilter) || proofFilter !== 'all'

  const clearFilters =
    () => {
      setSearchQuery(
        '',
      )

      setStatusFilter(
        'all',
      )

      setMethodFilter('')
      setProofFilter('all')
      setHighlightedOrderNumber(
        null,
      )
    }

  const formatNumber =
    (
      value: number,
      maximumFractionDigits =
        0,
    ) =>
      new Intl.NumberFormat(
        locale,
        {
          numberingSystem:
            'latn',
          maximumFractionDigits,
        },
      ).format(
        Number(
          value,
        ),
      )

  const formatCurrencyLabel =
    (
      currency: string,
    ) => {
      if (
        currency
          .trim()
          .toUpperCase() ===
        'MRU'
      ) {
        return 'MRU'
      }

      return currency
    }

  const formatAmount =
    (
      amount: number,
      currency: string,
    ) =>
      `${formatNumber(
        amount,
        2,
      )} ${formatCurrencyLabel(
        currency,
      )}`

  const formatDate =
    (
      value:
        | string
        | null,
    ) => {
      if (!value) {
        return '—'
      }

      try {
        return new Intl.DateTimeFormat(
          locale,
          {
            dateStyle:
              'short',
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
    }

  const getStatusLabel =
    (
      status:
        OrderStatus,
    ) => {
      const labels:
        Record<
          OrderStatus,
          string
        > = {
        payment_review:
          'Paiement à vérifier',

        payment_partial:
          'Complément requis',

        payment_confirmed:
          'Paiement confirmé',

        processing:
          'En traitement',

        fulfillment_sent:
          'Envoyée au client',

        disputed:
          'Litige ouvert',

        completed:
          'Terminée',

        cancelled:
          'Annulée',

        refunded:
          'Remboursée',
      }

      return labels[
        status
      ]
    }

  const getStatusClasses =
    (
      status:
        OrderStatus,
    ) => {
      const classes:
        Record<
          OrderStatus,
          string
        > = {
        payment_review:
          'border-amber-100 bg-amber-50 text-amber-700',

        payment_partial:
          'border-orange-100 bg-orange-50 text-orange-700',

        payment_confirmed:
          'border-blue-100 bg-blue-50 text-blue-700',

        processing:
          'border-indigo-100 bg-indigo-50 text-indigo-700',

        fulfillment_sent:
          'border-violet-100 bg-violet-50 text-violet-700',

        disputed:
          'border-rose-100 bg-rose-50 text-rose-700',

        completed:
          'border-emerald-100 bg-emerald-50 text-emerald-700',

        cancelled:
          'border-slate-200 bg-slate-100 text-slate-600',

        refunded:
          'border-slate-200 bg-slate-100 text-slate-600',
      }

      return classes[
        status
      ]
    }

  const getFulfillmentTitle =
    (
      type:
        | string
        | null,
    ) => {
      const labels:
        Record<
          string,
          string
        > = {
        account_credentials:
          'Identifiants du compte',

        activation_code:
          'Code d’activation',

        activation_link:
          'Lien d’activation',

        activation_code_or_link:
          'Code ou lien d’activation',

        customer_email:
          'Activation sur le compte du client',

        player_id_verification:
          'Livraison sur Player ID',

        automatic_chat:
          'Livraison via discussion',
      }

      if (
        !type ||
        !labels[
          type
        ]
      ) {
        return 'Livraison du service'
      }

      return labels[
        type
      ]
    }

  const updateOrderStatus =
    async (
      order:
        DigitalOrderRow,
      nextStatus:
        OrderStatus,
      extraValues:
        Record<
          string,
          unknown
        > = {},
    ) => {
      setUpdatingOrderId(
        order.id,
      )

      const updatedAt =
        new Date().toISOString()

      const { data: updated, error } =
        await supabase.from('digital_orders').update({
            status:
              nextStatus,

            updated_at:
              updatedAt,

            ...extraValues,
          })
          .eq('id', order.id)
          .eq('status', order.status)
          .eq('updated_at', order.updated_at)
          .select('id, updated_at').maybeSingle()

      if (error || !updated) {
        console.error(
          'Unable to update order:',
          error,
        )

        showToast({
          type:
            'error',

          title:
            'Modification impossible',

          message:
            error?.message ?? et('تغير الطلب منذ فتحه. حدّث القائمة وأعد فتح الطلب.','La commande a changé. Actualisez puis rouvrez-la.'),
        })

        setUpdatingOrderId(
          null,
        )

        return false
      }

      await loadOrders(
        false,
        false,
      )

      setUpdatingOrderId(
        null,
      )

      return true
    }

  const handlePrimaryAction =
    async (
      order:
        DigitalOrderRow,
    ) => {
      const status =
        normalizeStatus(
          order.status,
        )

      if (
        status ===
        'payment_review'
      ) {
        const success =
          await updateOrderStatus(
            order,
            'payment_confirmed',
            {
              amount_received:
                order.total_amount,

              amount_remaining:
                0,

              payment_issue_code:
                null,

              payment_issue_reason:
                null,
            },
          )

        if (success) {
          showToast({
            type:
              'success',

            title:
              'Paiement confirmé',

            message:
              `${order.order_number} peut maintenant être traitée.`,
          })
        }

        return
      }

      if (
        status ===
        'payment_confirmed'
      ) {
        if (!window.confirm(et('بدء التجهيز يقفل الإلغاء والاسترجاع العادي نهائيًا. هل تريد المتابعة؟','Le début de la préparation verrouille définitivement l’annulation et le remboursement ordinaire. Continuer ?'))) return
        const success =
          await updateOrderStatus(
            order,
            'processing',
            {
              fulfillment_status:
                'preparing',
            },
          )

        if (success) {
          showToast({
            type:
              'success',

            title:
              'Traitement démarré',

            message:
              `${order.order_number} est maintenant en préparation.`,
          })
        }
      }
    }

  const handleViewProof =
    async (
      order:
        DigitalOrderRow,
    ) => {
      if (
        !order.payment_proof_path
      ) {
        return
      }

      setProofLoadingOrderId(
        order.id,
      )

      const {
        data,
        error,
      } =
        await supabase.storage
          .from(
            PAYMENT_PROOFS_BUCKET,
          )
          .createSignedUrl(
            order.payment_proof_path,
            60 * 5,
          )

      setProofLoadingOrderId(
        null,
      )

      if (
        error ||
        !data?.signedUrl
      ) {
        showToast({
          type:
            'error',

          title:
            'Preuve inaccessible',

          message:
            error?.message ??
            "Impossible d'ouvrir la preuve.",
        })

        return
      }

      setProofPreviewOrder(
        order,
      )

      setProofPreviewUrl(
        data.signedUrl,
      )
    }

  const noteSaveLock = useRef(false)
  const [noteSaveWarning,setNoteSaveWarning]=useState(false)

  const openNoteModal =
    (
      order:
        DigitalOrderRow,
    ) => {
      setNoteSaveWarning(false)
      setNoteOrder(
        order,
      )

      setAdminNote(
        order.admin_note ??
          '',
      )
    }

  const closeNoteModal =
    () => {
      if (
        isSavingNote
      ) {
        return
      }

      setNoteOrder(
        null,
      )

      setAdminNote(
        '',
      )
    }

  const handleSaveNote = async () => {
    if (!noteOrder || noteSaveLock.current) return
    noteSaveLock.current=true
    setIsSavingNote(true)
    setNoteSaveWarning(false)
    let acknowledged=false
    try {
      const { data: updated, error } = await supabase.from('digital_orders').update({admin_note:adminNote.trim()||null,updated_at:new Date().toISOString()}).eq('id',noteOrder.id).eq('status',noteOrder.status).eq('updated_at',noteOrder.updated_at).select('id, updated_at, admin_note').maybeSingle()
      if(error||!updated||updated.id!==noteOrder.id||updated.admin_note!==(adminNote.trim()||null)) throw error??new Error(et('لم يتم تأكيد حفظ الملاحظة. حدّث الطلب قبل المحاولة.','Note non confirmée. Actualisez la commande avant de réessayer.'))
      acknowledged=true
      setNoteOrder(null)
      setAdminNote('')
      await loadOrders(false,false)
      showToast({type:'success',title:et('تم حفظ الملاحظة','Note enregistrée')})
    } catch(e) {
      setNoteSaveWarning(true)
      showToast({type:'error',title:acknowledged?et('تم الحفظ لكن تعذر تحديث القائمة','Note enregistrée, actualisation impossible'):et('لم يتأكد حفظ الملاحظة','Note non confirmée'),message:e instanceof Error?e.message:String((e as {message?:string})?.message??e)})
    } finally {
      noteSaveLock.current=false
      setIsSavingNote(false)
    }
  }

  const openRejectionModal =
    (
      order:
        DigitalOrderRow,
    ) => {
      setRejectionOrder(
        order,
      )

      setRejectionCode(
        '',
      )

      setCustomRejectionReason(
        '',
      )
    }

  const closeRejectionModal =
    () => {
      if (
        isRejecting
      ) {
        return
      }

      setRejectionOrder(
        null,
      )

      setRejectionCode(
        '',
      )

      setCustomRejectionReason(
        '',
      )
    }

  const selectedRejection =
    rejectionReasons.find(
      (
        reason,
      ) =>
        reason.code ===
        rejectionCode,
    )

  const resolvedRejectionReason =
    rejectionCode ===
    'other'
      ? customRejectionReason.trim()
      : selectedRejection
        ?.description ??
        ''

  const canReject =
    Boolean(
      rejectionOrder,
    ) &&
    rejectionCode.length >
      0 &&
    resolvedRejectionReason.length >
      0 &&
    !isRejecting

  const handleRejectOrder =
    async () => {
      if (
        !rejectionOrder ||
        !canReject
      ) {
        return
      }

      setIsRejecting(
        true,
      )

      const now =
        new Date().toISOString()

      const orderNumber =
        rejectionOrder.order_number

      const { data: updated, error } =
        await supabase.from('digital_orders').update({
            status:
              'cancelled',

            rejection_code:
              rejectionCode,

            rejection_reason:
              resolvedRejectionReason,

            rejected_at:
              now,

            updated_at:
              now,
          })
          .eq('id', rejectionOrder.id)
          .eq('status', rejectionOrder.status)
          .eq('updated_at', rejectionOrder.updated_at)
          .select('id, updated_at').maybeSingle()

      if (error || !updated) {
        showToast({
          type:
            'error',

          title:
            'Refus impossible',

          message:
            error?.message ?? et('تغير الطلب منذ فتحه. حدّث القائمة وأعد فتح الطلب.','La commande a changé. Actualisez puis rouvrez-la.'),
        })

        setIsRejecting(
          false,
        )

        return
      }

      setIsRejecting(
        false,
      )

      setRejectionOrder(
        null,
      )

      setRejectionCode(
        '',
      )

      setCustomRejectionReason(
        '',
      )

      await loadOrders(
        false,
        false,
      )

      showToast({
        type:
          'success',

        title:
          'Paiement refusé',

        message:
          `${orderNumber} a été annulée.`,
      })
    }

  const openFulfillmentModal =
    (
      order:
        DigitalOrderRow,
    ) => {
      setEsimQrFile(null)
      setEsimQrError('')

      setEsimDetails(
        order.service_slug === 'esim'
          ? decodeEsimDelivery(order.fulfillment_note)
            ?? {
              ...emptyEsimDelivery(),
              instructionsAr:order.fulfillment_note ?? '',
              instructionsFr:order.fulfillment_note ?? ''
            }
          : emptyEsimDelivery()
      )

      setFulfillmentOrder(
        order,
      )

      setFulfillmentForm({
        email:
          order.fulfillment_email ??
          '',

        password:
          order.fulfillment_password ??
          '',

        code:
          order.fulfillment_code ??
          '',

        link:
          order.fulfillment_link ??
          '',

        note:
          order.fulfillment_note ??
          '',
      })
    }

  const closeFulfillmentModal =
    () => {
      if (
        isSendingFulfillment
      ) {
        return
      }

      setFulfillmentOrder(
        null,
      )

      setFulfillmentForm({
        email: '',
        password: '',
        code: '',
        link: '',
        note: '',
      })
    }

  const canSendFulfillment =
    useMemo(() => {
      if (
        !fulfillmentOrder
      ) {
        return false
      }

      if (fulfillmentOrder.status !== 'processing') {
        return false
      }

      if (fulfillmentOrder?.service_slug === 'esim') {
        if(esimQrError) return false

        const smdp = esimDetails.smdp.trim()
        const code = fulfillmentForm.code.trim()
        const link = fulfillmentForm.link.trim()

        if(smdp && !code) return false

        if(link && !/^https:\/\//i.test(link)) {
          return false
        }

        const manualReady =
          Boolean(smdp && code) ||
          /^LPA:1\$[^$\s]+\$[^$\s]+/i.test(code)

        return Boolean(
          esimQrFile ||
          manualReady ||
          /^https:\/\//i.test(link)
        )
      }

      const type =
        fulfillmentOrder.fulfillment_type

      if (
        type ===
        'account_credentials'
      ) {
        return (
          fulfillmentForm.email
            .trim()
            .length >
            0 &&
          fulfillmentForm.password
            .trim()
            .length >
            0
        )
      }

      if (
        type ===
        'activation_code'
      ) {
        return (
          fulfillmentForm.code
            .trim()
            .length >
          0
        )
      }

      if (
        type ===
        'activation_link'
      ) {
        return (
          fulfillmentForm.link
            .trim()
            .length >
          0
        )
      }

      if (
        type ===
        'activation_code_or_link'
      ) {
        return (
          fulfillmentForm.code
            .trim()
            .length >
            0 ||
          fulfillmentForm.link
            .trim()
            .length >
            0
        )
      }

      return (
        fulfillmentForm.note
          .trim()
          .length >
        0
      )
    }, [
      fulfillmentForm,
      fulfillmentOrder,
      esimQrFile,
      esimQrError,
      esimDetails,
    ])

  const requestSendFulfillment =
    () => {
      if (
        !fulfillmentOrder ||
        !canSendFulfillment
      ) {
        return
      }

      setConfirmation({
        type:
          'fulfillment',

        order:
          fulfillmentOrder,
      })
    }

  const handleSendFulfillment = async () => {
    if (
      !fulfillmentOrder ||
      !canSendFulfillment ||
      deliveryLock.current
    ) {
      return
    }

    deliveryLock.current = true
    setConfirmation(null)
    setIsSendingFulfillment(true)

    try {
      const order = fulfillmentOrder
      const isEsim = order.service_slug === 'esim'

      const {data: current,error: readError} =
        await supabase
          .from('digital_orders')
          .select('id,status')
          .eq('id',order.id)
          .single()

      if (readError) throw readError

      if (current?.status !== 'processing') {
        throw new Error(
          'Cette commande ne peut pas être livrée.'
        )
      }

      let deliveryLink =
        fulfillmentForm.link.trim() || null

      if (isEsim && esimQrFile) {
        const file = esimQrFile

        const extensions: Record<string,string> = {
          'image/png':'png',
          'image/jpeg':'jpg',
          'image/webp':'webp'
        }

        const extension = extensions[file.type]

        if (
          !extension ||
          file.size <= 0 ||
          file.size > 5*1024*1024
        ) {
          throw new Error('Image QR invalide')
        }

        const path =
          `${order.id}/${crypto.randomUUID()}.${extension}`

        const {error: uploadError} =
          await supabase.storage
            .from('teo-esim-qr')
            .upload(path,file,{
              upsert:false,
              contentType:file.type,
              cacheControl:'0'
            })

        if (uploadError) {
          throw uploadError
        }

        deliveryLink = `teo-esim-qr:${path}`
      }

      const now = new Date().toISOString()

      const {data: updated,error} =
        await supabase
          .from('digital_orders')
          .update({
            status:'fulfillment_sent',
            fulfillment_status:'sent',

            fulfillment_email:
              isEsim
                ? null
                : fulfillmentForm.email.trim() || null,

            fulfillment_password:
              isEsim
                ? null
                : fulfillmentForm.password.trim() || null,

            fulfillment_code:
              fulfillmentForm.code.trim() || null,

            fulfillment_link:
              deliveryLink,

            fulfillment_note:
              isEsim
                ? ESIM_DELIVERY_PREFIX +
                  JSON.stringify({
                    smdp:esimDetails.smdp.trim(),
                    iccid:esimDetails.iccid.trim(),
                    confirmation:esimDetails.confirmation.trim(),
                    instructionsAr:esimDetails.instructionsAr.trim(),
                    instructionsFr:esimDetails.instructionsFr.trim(),
                    activationUrl:fulfillmentForm.link.trim()
                  })
                : fulfillmentForm.note.trim() || null,

            fulfillment_sent_at:now,
            customer_confirmed_at:null,
            updated_at:now
          })
          .eq('id',order.id)
          .eq('status','processing')
          .eq('updated_at',order.updated_at)
          .select('id')
          .maybeSingle()

      if (error) throw error

      if (!updated) {
        throw new Error(
          'Livraison non confirmée. Vérifiez la commande.'
        )
      }

      setFulfillmentOrder(null)
      setEsimQrFile(null)
      setEsimQrError('')

      setFulfillmentForm({
        email:'',
        password:'',
        code:'',
        link:'',
        note:''
      })

      await loadOrders(false,false)

      showToast({
        type:'success',
        title:'Commande envoyée',
        message:
          `${order.order_number} est en attente de confirmation du client.`
      })

    } catch(e) {

      showToast({
        type:'error',
        title:'Envoi impossible',
        message:
          e instanceof Error
            ? e.message
            : typeof e === 'object' &&
              e !== null &&
              'message' in e
                ? String(e.message)
                : 'Vérifiez la commande avant de réessayer.'
      })

    } finally {
      deliveryLock.current = false
      setIsSendingFulfillment(false)
    }
  }

  const openDisputeModal =
    (
      order:
        DigitalOrderRow,
    ) => {
      setDisputeOrder(
        order,
      )

      setDisputeResolution(
        order.dispute_resolution ??
          '',
      )
    }

  const closeDisputeModal =
    () => {
      if (
        isResolvingDispute
      ) {
        return
      }

      setDisputeOrder(
        null,
      )

      setDisputeResolution(
        '',
      )
    }

  const handleStartDisputeReview =
    async () => {
      if (!disputeOrder) {
        return
      }

      setIsResolvingDispute(
        true,
      )

      const now =
        new Date().toISOString()

      const { data: updated, error } =
        await supabase.from('digital_orders').update({
            dispute_status:
              'reviewing',

            updated_at:
              now,
          })
          .eq('id', disputeOrder.id)
          .eq('status', disputeOrder.status)
          .eq('updated_at', disputeOrder.updated_at)
          .select('id, updated_at').maybeSingle()

      if (error || !updated) {
        showToast({
          type:
            'error',

          title:
            'Litige non modifié',

          message:
            error?.message ?? et('تغير الطلب منذ فتحه. حدّث القائمة وأعد فتح الطلب.','La commande a changé. Actualisez puis rouvrez-la.'),
        })

        setIsResolvingDispute(
          false,
        )

        return
      }

      setDisputeOrder(
        (
          current,
        ) =>
          current
            ? {
                ...current,

                dispute_status:
                  'reviewing',
                updated_at: updated.updated_at,
              }
            : current,
      )

      setIsResolvingDispute(
        false,
      )

      await loadOrders(
        false,
        false,
      )

      showToast({
        type:
          'success',

        title:
          'Litige pris en charge',
      })
    }

  const handleResolveAndResend =
    async () => {
      if (
        !disputeOrder ||
        disputeResolution
          .trim()
          .length ===
          0
      ) {
        return
      }

      setIsResolvingDispute(
        true,
      )

      const now =
        new Date().toISOString()

      const orderNumber =
        disputeOrder.order_number

      const { data: updated, error } =
        await supabase.from('digital_orders').update({
            status:
              'fulfillment_sent',

            fulfillment_status:
              'sent',

            dispute_status:
              'resolved',

            dispute_resolution:
              disputeResolution.trim(),

            dispute_resolved_at:
              now,

            customer_confirmed_at:
              null,

            updated_at:
              now,
          })
          .eq('id', disputeOrder.id)
          .eq('status', disputeOrder.status)
          .eq('updated_at', disputeOrder.updated_at)
          .select('id, updated_at').maybeSingle()

      if (error || !updated) {
        showToast({
          type:
            'error',

          title:
            'Résolution impossible',

          message:
            error?.message ?? et('تغير الطلب منذ فتحه. حدّث القائمة وأعد فتح الطلب.','La commande a changé. Actualisez puis rouvrez-la.'),
        })

        setIsResolvingDispute(
          false,
        )

        return
      }

      setIsResolvingDispute(
        false,
      )

      setDisputeOrder(
        null,
      )

      setDisputeResolution(
        '',
      )

      await loadOrders(
        false,
        false,
      )

      showToast({
        type:
          'success',

        title:
          'Litige résolu',

        message:
          `${orderNumber} a été renvoyée au client.`,
      })
    }

  const renderTimeline =
    (
      order:
        DigitalOrderRow,
    ) => {
      const status =
        normalizeStatus(
          order.status,
        )

      if (
        status ===
          'cancelled' ||
        status ===
          'refunded'
      ) {
        return (
          <div
            className={[
              'rounded-[16px] border p-4',

              status ===
              'cancelled'
                ? 'border-rose-100 bg-rose-50'
                : 'border-slate-200 bg-slate-50',
            ].join(
              ' ',
            )}
          >
            <p className="text-sm font-black text-slate-950">
              {status ===
              'cancelled'
                ? 'Commande annulée'
                : 'Commande remboursée'}
            </p>

            {order.rejection_reason && (
              <p className="mt-2 text-xs leading-5 text-slate-500">
                {
                  order.rejection_reason
                }
              </p>
            )}
          </div>
        )
      }

      if (
        status ===
        'disputed'
      ) {
        return (
          <div className="rounded-[16px] border border-rose-200 bg-rose-50 p-4">
            <p className="text-sm font-black text-rose-700">
              Progression suspendue — litige ouvert
            </p>

            <p className="mt-2 text-xs leading-5 text-rose-600">
              Le workflow reste bloqué jusqu'à la résolution du dossier.
            </p>
          </div>
        )
      }

      const rank =
        status ===
          'payment_review' ||
        status ===
          'payment_partial'
          ? 0
          : status ===
              'payment_confirmed'
            ? 1
            : status ===
                'processing'
              ? 2
              : status ===
                  'fulfillment_sent'
                ? 3
                : status ===
                    'completed'
                  ? 4
                  : 0

      const steps = [
        et('الدفع','Reçu'),
        et('مؤكد','Validé'),
        et('تجهيز','Préparation'),
        et('أُرسل','Envoyée'),
        et('مكتمل','Confirmée'),
      ]

      return (
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {steps.map(
            (
              label,
              index,
            ) => {
              const completed =
                index <=
                rank

              const current =
                index ===
                rank

              return (
                <div
                  key={
                    label
                  }
                  className="min-w-0"
                >
                  <div
                    className={[
                      'h-1.5 rounded-full',

                      completed
                        ? 'bg-gradient-to-r from-blue-600 to-indigo-500'
                        : 'bg-slate-200',
                    ].join(
                      ' ',
                    )}
                  />

                  <p
                    className={[
                      'mt-1 break-words text-[10px] font-bold leading-tight sm:text-xs',

                      current
                        ? 'text-blue-600'
                        : completed
                          ? 'text-slate-700'
                          : 'text-slate-400',
                    ].join(
                      ' ',
                    )}
                  >
                    {
                      label
                    }
                  </p>
                </div>
              )
            },
          )}
        </div>
      )
    }

  return (
    <div
      dir="ltr"
      className="min-w-0 overflow-x-hidden pb-10"
    >
      {toast && (
        <div className="fixed right-4 top-4 z-[250] w-[calc(100%-2rem)] max-w-sm">
          <div
            className={[
              'rounded-[18px] border bg-white p-4 shadow-[0_22px_60px_rgba(15,23,42,0.18)]',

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
            <div className="flex items-start gap-3">
              <div
                className={[
                  'flex h-9 w-9 shrink-0 items-center justify-center rounded-[12px] font-black',

                  toast.type ===
                  'success'
                    ? 'bg-emerald-50 text-emerald-600'
                    : toast.type ===
                        'error'
                      ? 'bg-rose-50 text-rose-600'
                      : 'bg-blue-50 text-blue-600',
                ].join(
                  ' ',
                )}
              >
                {toast.type ===
                'success'
                  ? '✓'
                  : toast.type ===
                      'error'
                    ? '!'
                    : 'i'}
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-black text-slate-950">
                  {
                    toast.title
                  }
                </p>

                {toast.message && (
                  <p className="mt-1 text-xs leading-5 text-slate-500">
                    {
                      toast.message
                    }
                  </p>
                )}
              </div>

              <button
                type="button"
                onClick={() =>
                  setToast(
                    null,
                  )
                }
                className="text-lg font-black text-slate-300"
              >
                ×
              </button>
            </div>
          </div>
        </div>
      )}

      <section className="rounded-2xl border border-slate-200 bg-white px-5 py-5 shadow-sm sm:px-7 sm:py-6">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <div className="mb-3 flex items-center gap-2 text-xs font-bold uppercase tracking-[0.12em] text-blue-600">
              <span className="h-2 w-2 rounded-full bg-blue-600" />
              TEO STORE / ADMINISTRATION
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight text-slate-950 sm:text-[30px]">
              Gestion des commandes
            </h1>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-500">
              Suivez les paiements, les livraisons, les confirmations clients et les litiges depuis un seul espace.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <div className="min-w-[120px] rounded-xl border border-slate-200 bg-slate-50 px-4 py-2.5">
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">Total commandes</p>
              <p dir="ltr" className="mt-0.5 text-xl font-extrabold text-slate-950">{formatNumber(orders.length)}</p>
            </div>
            <button type="button" onClick={() => void loadOrders(false, true)}
              disabled={isRefreshing || isLoading}
              className="min-h-[46px] rounded-xl bg-blue-600 px-5 text-sm font-bold text-white shadow-sm transition hover:bg-blue-700 disabled:opacity-50">
              {isRefreshing ? 'Actualisation...' : '↻ Actualiser'}
            </button>
          </div>
        </div>
      </section>

      <section className="mt-5 grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        {[
          {
            label:
              'À vérifier',
            value:
              paymentReviewCount,
            className:
              'border-amber-100 bg-amber-50 text-amber-700',
          },
          {
            label:
              'Paiements partiels',
            value:
              paymentPartialCount,
            className:
              'border-orange-100 bg-orange-50 text-orange-700',
          },
          {
            label:
              'À traiter',
            value:
              processingCount,
            className:
              'border-indigo-100 bg-indigo-50 text-indigo-700',
          },
          {
            label:
              'Chez client',
            value:
              awaitingCustomerCount,
            className:
              'border-violet-100 bg-violet-50 text-violet-700',
          },
          {
            label:
              'Litiges',
            value:
              disputeCount,
            className:
              'border-rose-100 bg-rose-50 text-rose-700',
          },
          {
            label:
              'Terminées',
            value:
              completedCount,
            className:
              'border-emerald-100 bg-emerald-50 text-emerald-700',
          },
        ].map(
          (
            item,
          ) => (
            <div
              key={
                item.label
              }
              className={[
                'rounded-[20px] border p-4',

                item.className,
              ].join(
                ' ',
              )}
            >
              <p className="text-xs font-black uppercase">
                {
                  item.label
                }
              </p>

              <p
                dir="ltr"
                className="mt-2 text-3xl font-black"
              >
                {formatNumber(
                  item.value,
                )}
              </p>
            </div>
          ),
        )}
      </section>

      {requestedOrderNumber &&
        searchQuery ===
          requestedOrderNumber && (
          <section className="mt-5 rounded-[18px] border border-blue-200 bg-blue-50 px-4 py-3">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="text-sm font-black text-blue-900">
                  Commande ouverte automatiquement
                </p>

                <p
                  dir="ltr"
                  className="mt-1 text-left text-xs font-black text-blue-600"
                >
                  {
                    requestedOrderNumber
                  }
                </p>
              </div>

              <button
                type="button"
                onClick={
                  clearFilters
                }
                className="rounded-[11px] bg-white px-3 py-2 text-xs font-black text-blue-700"
              >
                Voir toutes les commandes
              </button>
            </div>
          </section>
        )}

      <section className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[1fr_250px_auto]">
          <input
            type="search"
            value={
              searchQuery
            }
            onChange={(
              event,
            ) =>
              setSearchQuery(
                event.target.value,
              )
            }
            placeholder="Commande, client, service..."
            className="h-12 rounded-[14px] border border-slate-200 bg-slate-50 px-4 text-sm outline-none focus:border-blue-500"
          />

          <select
            value={
              statusFilter
            }
            onChange={(
              event,
            ) =>
              setStatusFilter(
                event.target
                  .value as
                  | 'all'
                  | OrderStatus,
              )
            }
            className="h-12 rounded-[14px] border border-slate-200 bg-slate-50 px-3 text-sm font-black"
          >
            <option value="all">
              Toutes les commandes
            </option>

            <option value="payment_review">
              Paiement à vérifier
            </option>

            <option value="payment_partial">
              Complément requis
            </option>

            <option value="payment_confirmed">
              Paiement confirmé
            </option>

            <option value="processing">
              En traitement
            </option>

            <option value="fulfillment_sent">
              Envoyée au client
            </option>

            <option value="disputed">
              Litige ouvert
            </option>

            <option value="completed">
              Terminée
            </option>

            <option value="cancelled">
              Annulée
            </option>

            <option value="refunded">
              Remboursée
            </option>
          </select>

          <button
            type="button"
            onClick={
              clearFilters
            }
            disabled={
              !activeFilters
            }
            className="h-12 rounded-[14px] border border-slate-200 px-4 text-sm font-black text-slate-600 disabled:opacity-30"
          >
            Réinitialiser
          </button>
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
          <label className="min-w-0 text-xs font-bold text-slate-500">{et('طريقة الدفع','Moyen de paiement')}
            <select className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm" value={methodFilter} onChange={e=>setMethodFilter(e.target.value)}><option value="">{et('الكل','Tous')}</option>{methodOptions.map(m=><option key={m} value={m}>{orders.find(o=>o.payment_method===m)?.payment_method_name || m}</option>)}</select>
          </label>
          <label className="min-w-0 text-xs font-bold text-slate-500">{et('إثبات الدفع','Justificatif')}
            <select className="mt-1 h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-sm" value={proofFilter} onChange={e=>setProofFilter(e.target.value as 'all'|'with'|'without')}><option value="all">{et('الكل','Tous')}</option><option value="with">{et('مع إثبات','Avec justificatif')}</option><option value="without">{et('دون إثبات','Sans justificatif')}</option></select>
          </label>
        </div>
      </section>

      <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
        <p className="text-xs font-bold text-slate-500">
          {Math.min(visibleCount, filteredOrders.length)} / {filteredOrders.length} · {et('من الطلبات المحملة','commandes chargées filtrées')}
        </p>
        <button
          type="button"
          onClick={exportFilteredOrdersCsv}
          disabled={isLoading || filteredOrders.length === 0}
          className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-black text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          {et('تصدير النتائج المحملة CSV','Exporter les résultats chargés CSV')}
        </button>
      </div>

      {loadError && (
        <div className="mt-5 rounded-[18px] border border-rose-100 bg-rose-50 p-4 text-sm font-bold text-rose-700">
          {
            loadError
          }
        </div>
      )}

      {isLoading ? (
        <div className="mt-6 rounded-[24px] border border-slate-200 bg-white p-12 text-center">
          <div className="mx-auto h-8 w-8 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

          <p className="mt-4 text-sm font-bold text-slate-400">
            Chargement des commandes...
          </p>
        </div>
      ) : filteredOrders.length >
        0 ? (
        <div className="mt-6 space-y-4">
          {filteredOrders.slice(0, visibleCount).map(
            (
              order,
            ) => {
              const status =
                normalizeStatus(
                  order.status,
                )

              const isUpdating =
                updatingOrderId ===
                order.id

              return (
                <article
                  id={`admin-order-${order.id}`}
                  key={
                    order.id
                  }
                  className={[
                    'overflow-hidden rounded-2xl border bg-white shadow-sm transition-all duration-300 hover:shadow-md',

                    status ===
                    'disputed'
                      ? 'border-rose-200'
                      : status ===
                          'payment_partial'
                        ? 'border-orange-200'
                        : 'border-slate-200',

                    highlightedOrderNumber ===
                    order.order_number
                      ? 'ring-4 ring-blue-200 shadow-[0_18px_60px_rgba(37,99,235,0.20)]'
                      : '',
                  ].join(
                    ' ',
                  )}
                >
                  <div className="border-b border-slate-100 p-3 sm:p-4">
                    <div className="flex flex-col gap-2 xl:flex-row xl:items-start xl:justify-between">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <p
                            dir="ltr"
                            className="text-left text-sm font-black text-blue-600"
                          >
                            {
                              order.order_number
                            }
                          </p>

                          <span
                            className={[
                              'rounded-full border px-3 py-1.5 text-xs font-black',

                              getStatusClasses(
                                status,
                              ),
                            ].join(
                              ' ',
                            )}
                          >
                            {getStatusLabel(
                              status,
                            )}
                          </span>
                        </div>

                        <p className="mt-2 text-xs text-slate-400">
                          Créée le{' '}

                          <span dir="ltr">
                            {formatDate(
                              order.created_at,
                            )}
                          </span>
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {order.payment_proof_path && (
                          <button
                            type="button"
                            onClick={() =>
                              void handleViewProof(
                                order,
                              )
                            }
                            disabled={
                              proofLoadingOrderId ===
                              order.id
                            }
                            className="rounded-[12px] border border-blue-100 bg-blue-50 px-3 py-2 text-xs font-black text-blue-700"
                          >
                            {proofLoadingOrderId ===
                            order.id
                              ? 'Ouverture...'
                              : 'Voir la preuve'}
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() =>
                            openNoteModal(
                              order,
                            )
                          }
                          className="rounded-[12px] border border-slate-200 px-3 py-2 text-xs font-black text-slate-700"
                        >
                          {order.admin_note
                            ? 'Modifier la note'
                            : 'Note interne'}
                        </button>
                      </div>
                    </div>

                    <div className="mt-3">
                      {renderTimeline(
                        order,
                      )}
                    </div>
                  </div>

                  <div className="p-3 sm:p-4">
                    <div className="grid grid-cols-2 gap-2" style={{gridTemplateColumns:'repeat(2,minmax(0,1fr))'}}>
                      <div className="col-span-2 min-w-0 rounded-xl border border-slate-200 p-2.5 dark:border-slate-700">
                        <div className="flex items-start justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold text-slate-500">{et('الخدمة','Service')}</p>
                            <p className="mt-0.5 break-words text-sm font-bold">{order.service_name}</p>
                            <p className="mt-0.5 break-words text-xs opacity-75">{[order.group_name, order.plan_label].filter(Boolean).join(' · ')}</p>
                          </div>
                          <div className="shrink-0 rounded-lg bg-slate-950 px-2.5 py-2 text-white">
                            <p className="text-[10px] opacity-75">{et('الإجمالي','Total')}</p>
                            <p dir="ltr" className="text-sm font-black">{formatAmount(order.total_amount,order.currency)}</p>
                          </div>
                        </div>
                        <p className="mt-1 text-xs opacity-75">{getFulfillmentTitle(order.fulfillment_type)}</p>
                      </div>
                      <div className="min-w-0 rounded-xl border border-slate-200 p-2.5 dark:border-slate-700">
                        <p className="text-xs font-semibold text-slate-500">{et('الزبون','Client')}</p>
                        <p className="mt-0.5 break-words text-sm font-bold">{order.customer_name}</p>
                        <p dir="ltr" className="mt-0.5 break-all text-xs opacity-75">{order.customer_phone}</p>
                      </div>
                      <div className="min-w-0 rounded-xl border border-slate-200 p-2.5 dark:border-slate-700">
                        <p className="text-xs font-semibold text-slate-500">{et('الدفع','Paiement')}</p>
                        <p className="mt-0.5 break-words text-sm font-bold">{order.payment_method_name || order.payment_method}</p>
                        {order.payment_sender_number && <p dir="ltr" className="mt-0.5 break-all text-xs opacity-75">{order.payment_sender_number}</p>}
                      </div>
                    </div>
                    <TeoPrintableOrder key={order.id} order={order} ar={esimArabic} />
                    <TeoPlayerDetails order={order} ar={esimArabic} />
                    <TeoSnapchatGiftDetails key={order.id} order={order} ar={esimArabic}/>
                    <details className="mt-2 rounded-xl border border-slate-200 px-2.5 py-2 dark:border-slate-700">
                      <summary className="cursor-pointer text-xs font-bold">{et('تفاصيل الطلب والباقة','Détails de la commande et de l’offre')}</summary>
                      <OrderDetailsSummary order={order} ar={esimArabic} />
                    </details>
                    {(status === 'fulfillment_sent' || status === 'completed') && Boolean(order.fulfillment_sent_at) && (
                      <TeoDeliveryReceipt key={order.id} order={order} ar={esimArabic} />
                    )}

                    {status ===
                      'payment_partial' && (
                      <div className="mt-4 rounded-[18px] border border-orange-100 bg-orange-50 p-4">
                        <p className="text-sm font-black text-orange-700">
                          Paiement partiel
                        </p>

                        <p className="mt-2 text-sm text-orange-700">
                          {order.payment_issue_reason ||
                            'Le client doit compléter le paiement.'}
                        </p>
                      </div>
                    )}

                    {status ===
                      'disputed' && (
                      <div className="mt-4 rounded-[18px] border border-rose-200 bg-rose-50 p-4">
                        <p className="text-sm font-black text-rose-700">
                          Litige client
                        </p>

                        <p className="mt-2 text-sm font-black text-slate-950">
                          {order.dispute_reason_code ||
                            'Problème signalé'}
                        </p>

                        <p className="mt-2 text-sm leading-6 text-slate-600">
                          {order.dispute_reason ||
                            'Aucune description.'}
                        </p>

                        <button
                          type="button"
                          onClick={() =>
                            openDisputeModal(
                              order,
                            )
                          }
                          className="mt-4 rounded-[13px] bg-rose-600 px-4 py-3 text-sm font-black text-white"
                        >
                          Gérer le litige
                        </button>
                      </div>
                    )}

                    {order.admin_note && (
                      <div className="mt-4 rounded-[16px] border border-slate-200 bg-slate-50 p-4">
                        <p className="text-xs font-black uppercase text-slate-400">
                          Note interne
                        </p>

                        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
                          {
                            order.admin_note
                          }
                        </p>
                      </div>
                    )}

                    {status ===
                      'payment_review' && (
                      <div className="mt-3 grid gap-2 border-t border-slate-100 pt-3 sm:grid-cols-2">
                        <button
                          type="button"
                          onClick={() =>
                            void handlePrimaryAction(
                              order,
                            )
                          }
                          disabled={
                            isUpdating
                          }
                          className="min-h-[48px] rounded-[14px] bg-blue-600 px-5 text-sm font-black text-white disabled:opacity-50"
                        >
                          {isUpdating
                            ? 'Validation...'
                            : 'Confirmer le paiement'}
                        </button>

                        <button
                          type="button"
                          onClick={() =>
                            openRejectionModal(
                              order,
                            )
                          }
                          disabled={
                            isUpdating
                          }
                          className="min-h-[48px] rounded-[14px] border border-rose-200 text-sm font-black text-rose-600"
                        >
                          Refuser le paiement
                        </button>
                      </div>
                    )}

                    {status ===
                      'payment_confirmed' && (
                      <div className="mt-3 border-t border-slate-100 pt-3">
                        <div className="rounded-xl border border-indigo-100 bg-indigo-50 p-3">
                          <p className="text-sm font-black text-indigo-900">
                            Paiement validé — commande prête à traiter
                          </p>

                          <p className="mt-1 text-xs leading-5 text-indigo-600">
                            Démarrez maintenant la préparation du service.
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              void handlePrimaryAction(
                                order,
                              )
                            }
                            disabled={
                              isUpdating
                            }
                            className="mt-4 min-h-[48px] rounded-[14px] bg-indigo-600 px-5 text-sm font-black text-white disabled:opacity-50"
                          >
                            {isUpdating
                              ? 'Mise à jour...'
                              : 'Démarrer le traitement'}
                          </button>
                        </div>
                      </div>
                    )}

                    {status ===
                      'processing' && (
                      <div className="mt-3 border-t border-slate-100 pt-3">
                        <div className="rounded-xl border border-blue-100 bg-blue-50 p-3">
                          <p className="text-sm font-black text-blue-800">
                            Livraison obligatoire
                          </p>

                          <p className="mt-1 text-xs leading-5 text-blue-600">
                            Envoyez le service au client pour poursuivre la commande.
                          </p>

                          <button
                            type="button"
                            onClick={() =>
                              openFulfillmentModal(
                                order,
                              )
                            }
                            className="mt-4 min-h-[46px] rounded-[13px] bg-blue-600 px-5 text-sm font-black text-white"
                          >
                            {order.service_slug === 'esim'
                  ? et(
                      'تسليم باقة eSIM',
                      'Livrer le forfait eSIM'
                    )
                  : 'Envoyer au client'}
                          </button>
                        </div>
                      </div>
                    )}
                    {isPreparationLocked(order)&&!['cancelled','refunded'].includes(status)&&<p className="mt-3 rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs font-bold text-amber-900">{et('التجهيز بدأ — الإلغاء والاسترجاع العادي مقفلان.','Préparation démarrée — annulation et remboursement ordinaire verrouillés.')}</p>}
                    <ManualRefund key={order.id} order={order} ar={esimArabic} onDone={async()=>{await loadOrders(false,false)}}/>
                    {['processing','fulfillment_sent','completed'].includes(status)&&<details className="mt-3 rounded-xl border border-slate-200 p-3"><summary className="cursor-pointer text-xs font-bold">{et('معالجة حالة ضمان أو عدم تسليم','Traitement garantie / non-livraison')}</summary><ManualRefund key={`exception-${order.id}`} order={order} ar={esimArabic} exceptional onDone={async()=>{await loadOrders(false,false)}}/></details>}
                  </div>
                </article>
              )
            },
          )}
          {filteredOrders.length > visibleCount && <button type="button" className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm font-bold" onClick={()=>setVisibleCount(n=>n+20)}>{et('عرض 20 طلبًا إضافيًا','Afficher 20 commandes de plus')}</button>}
        </div>
      ) : (
        <div className="mt-6 rounded-[24px] border border-dashed border-slate-300 bg-white p-10 text-center">
          <p className="text-sm font-black text-slate-700">
            Aucune commande trouvée
          </p>

          <button
            type="button"
            onClick={
              clearFilters
            }
            className="mt-4 rounded-[12px] bg-slate-950 px-4 py-2.5 text-sm font-black text-white"
          >
            Réinitialiser les filtres
          </button>
        </div>
      )}

      {proofPreviewUrl &&
        proofPreviewOrder && (
          <div
            className="fixed inset-0 z-[160] flex items-center justify-center bg-slate-950/80 p-4"
            onClick={() => {
              setProofPreviewUrl(
                null,
              )

              setProofPreviewOrder(
                null,
              )
            }}
          >
            <div
              className="w-full max-w-2xl overflow-hidden rounded-[26px] bg-white"
              onClick={(
                event,
              ) =>
                event.stopPropagation()
              }
            >
              <div className="flex items-center justify-between border-b border-slate-100 p-5">
                <div>
                  <p className="text-sm font-black">
                    Preuve de paiement
                  </p>

                  <p
                    dir="ltr"
                    className="mt-1 text-left text-xs font-black text-blue-600"
                  >
                    {
                      proofPreviewOrder.order_number
                    }
                  </p>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    setProofPreviewUrl(
                      null,
                    )

                    setProofPreviewOrder(
                      null,
                    )
                  }}
                  className="h-10 w-10 rounded-xl bg-slate-100 text-lg font-black"
                >
                  ×
                </button>
              </div>

              <div className="bg-slate-100 p-4">
                <img
                  src={
                    proofPreviewUrl
                  }
                  alt="Preuve de paiement"
                  className="mx-auto max-h-[70vh] max-w-full rounded-[18px] object-contain"
                />
              </div>
            </div>
          </div>
        )}

      {noteOrder && (
        <div className="fixed inset-0 z-[170] flex items-center justify-center bg-slate-950/70 p-4">
          <div className="w-full max-w-lg rounded-[26px] bg-white p-6">
            <h3 className="text-xl font-black">
              Note interne
            </h3>

            <p
              dir="ltr"
              className="mt-1 text-left text-xs font-black text-blue-600"
            >
              {
                noteOrder.order_number
              }
            </p>

            <textarea
              rows={6}
              value={
                adminNote
              }
              onChange={(
                event,
              ) =>
                {setNoteSaveWarning(false);setAdminNote(event.target.value)}
              }
              className="mt-5 w-full resize-none rounded-[16px] border border-slate-200 bg-slate-50 p-4 text-sm"
              disabled={isSavingNote}
              placeholder="Ajoutez une note visible uniquement par l'administration..."
            />

            <div className="mt-4 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={
                  closeNoteModal
                }
                className="h-12 rounded-[14px] border border-slate-200 font-black"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={() =>
                  void handleSaveNote()
                }
                disabled={
                  isSavingNote
                }
                className="h-12 rounded-[14px] bg-blue-600 font-black text-white disabled:opacity-40"
                aria-busy={isSavingNote}
                style={{backgroundColor:isSavingNote?'#64748b':noteSaveWarning?'#b45309':undefined}}
              >
                {isSavingNote?et('جارٍ الحفظ…','Enregistrement…'):noteSaveWarning?et('لم يتأكد الحفظ','Non confirmé'):et('حفظ','Enregistrer')}
              </button>
            </div>
          </div>
        </div>
      )}

      {rejectionOrder && (
        <div className="fixed inset-0 z-[170] flex items-center justify-center bg-slate-950/70 p-4">
          <div className="max-h-[92vh] w-full max-w-xl overflow-y-auto rounded-[26px] bg-white p-6">
            <h3 className="text-xl font-black">
              Refuser le paiement
            </h3>

            <p
              dir="ltr"
              className="mt-1 text-left text-xs font-black text-blue-600"
            >
              {
                rejectionOrder.order_number
              }
            </p>

            <div className="mt-5 space-y-2">
              {rejectionReasons.map(
                (
                  reason,
                ) => (
                  <button
                    key={
                      reason.code
                    }
                    type="button"
                    onClick={() =>
                      setRejectionCode(
                        reason.code,
                      )
                    }
                    className={[
                      'w-full rounded-[16px] border p-4 text-left',

                      rejectionCode ===
                      reason.code
                        ? 'border-rose-300 bg-rose-50'
                        : 'border-slate-200',
                    ].join(
                      ' ',
                    )}
                  >
                    <p className="text-sm font-black">
                      {
                        reason.label
                      }
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {
                        reason.description
                      }
                    </p>
                  </button>
                ),
              )}
            </div>

            {rejectionCode ===
              'other' && (
              <textarea
                rows={4}
                value={
                  customRejectionReason
                }
                onChange={(
                  event,
                ) =>
                  setCustomRejectionReason(
                    event.target.value,
                  )
                }
                className="mt-4 w-full rounded-[14px] border border-slate-200 p-3 text-sm"
                placeholder="Décrivez précisément la raison..."
              />
            )}

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={
                  closeRejectionModal
                }
                className="h-12 rounded-[14px] border border-slate-200 font-black"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={() =>
                  void handleRejectOrder()
                }
                disabled={
                  !canReject
                }
                className="h-12 rounded-[14px] bg-rose-600 font-black text-white disabled:opacity-40"
              >
                {isRejecting
                  ? 'Refus...'
                  : 'Confirmer le refus'}
              </button>
            </div>
          </div>
        </div>
      )}

      {fulfillmentOrder && (
        <div className="fixed inset-0 z-[180] flex items-end justify-center bg-slate-950/70 sm:items-center sm:p-4">
          <div className="max-h-[94vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 sm:max-w-xl sm:rounded-[28px] sm:p-6">
            <h3 className="text-xl font-black">
              {getFulfillmentTitle(
                fulfillmentOrder.fulfillment_type,
              )}
            </h3>

            <p
              dir="ltr"
              className="mt-1 text-left text-sm font-black text-blue-600"
            >
              {
                fulfillmentOrder.order_number
              }
            </p>

            {fulfillmentOrder?.service_slug === 'esim' && (
              <section className="mt-5 space-y-3 rounded-2xl border border-blue-200 bg-blue-50 p-4 dark:border-blue-900 dark:bg-slate-800">
                <h3 className="text-lg font-black">
                  TEO eSIM DELIVERY PRO
                </h3>

                <p className="text-sm opacity-75">
                  {et(
                    'تسليم آمن لباقة eSIM',
                    'Livraison sécurisée du forfait eSIM'
                  )}
                </p>

                <label className="block text-sm font-bold">
                  QR Code eSIM

                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    disabled={isSendingFulfillment}
                    className="mt-2 block w-full text-sm"
                    onChange={event=>{
                      const file = event.target.files?.[0]

                      setEsimQrError('')
                      setEsimQrFile(null)

                      if (!file) return

                      if (
                        ![
                          'image/png',
                          'image/jpeg',
                          'image/webp'
                        ].includes(file.type) ||
                        file.size <= 0 ||
                        file.size > 5*1024*1024
                      ) {
                        setEsimQrError(
                          'Image PNG, JPG ou WEBP — maximum 5 MB'
                        )
                        event.target.value=''
                        return
                      }

                      setEsimQrFile(file)
                    }}
                  />
                </label>

                {esimQrFile &&
                  <p className="break-all text-sm font-bold text-emerald-600">
                    {esimQrFile.name}
                  </p>
                }

                {esimQrError &&
                  <p role="alert" className="text-sm text-red-600">
                    {esimQrError}
                  </p>
                }

                <p className="text-xs leading-6">
                  {et(
                    'يتم حفظ رمز QR في مساحة تخزين خاصة.',
                    'Le QR Code est stocké en privé.'
                  )}
                </p>

                <div className="border-t pt-4">
                  <h4 className="font-black">
                    {et(
                      'التثبيت اليدوي',
                      'Installation manuelle'
                    )}
                  </h4>
                </div>

                <label className="block space-y-2 text-sm">
                  <span className="font-bold">
                    Adresse SM-DP+
                  </span>

                  <input
                    type="text"
                    dir="ltr"
                    autoComplete="off"
                    spellCheck={false}
                    value={esimDetails.smdp}
                    disabled={isSendingFulfillment}
                    onChange={e=>
                      updateEsimDetails(
                        'smdp',
                        e.target.value
                      )
                    }
                    placeholder="SM-DP+"
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <label className="block space-y-2 text-sm">
                  <span className="font-bold">
                    {et(
                      'رمز التفعيل',
                      'Code d’activation'
                    )}
                  </span>

                  <input
                    type="text"
                    dir="ltr"
                    autoComplete="off"
                    spellCheck={false}
                    disabled={isSendingFulfillment}
                    value={fulfillmentForm.code}
                    onChange={e=>
                      setFulfillmentForm(current=>({
                        ...current,
                        code:e.target.value
                      }))
                    }
                    placeholder="Code / LPA:1$..."
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <label className="block space-y-2 text-sm">
                  <span className="font-bold">
                    ICCID — {et('اختياري','Facultatif')}
                  </span>

                  <input
                    type="text"
                    dir="ltr"
                    autoComplete="off"
                    disabled={isSendingFulfillment}
                    value={esimDetails.iccid}
                    onChange={e=>
                      updateEsimDetails(
                        'iccid',
                        e.target.value
                      )
                    }
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <label className="block space-y-2 text-sm">
                  <span className="font-bold">
                    {et(
                      'رمز التأكيد — اختياري',
                      'Code de confirmation — Facultatif'
                    )}
                  </span>

                  <input
                    type="text"
                    dir="ltr"
                    autoComplete="off"
                    disabled={isSendingFulfillment}
                    value={esimDetails.confirmation}
                    onChange={e=>
                      updateEsimDetails(
                        'confirmation',
                        e.target.value
                      )
                    }
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <label className="block space-y-2 text-sm">
                  <span className="font-bold">
                    {et(
                      'رابط التفعيل — اختياري',
                      'Lien d’activation — Facultatif'
                    )}
                  </span>

                  <input
                    type="url"
                    dir="ltr"
                    disabled={isSendingFulfillment}
                    value={fulfillmentForm.link}
                    onChange={e=>
                      setFulfillmentForm(current=>({
                        ...current,
                        link:e.target.value
                      }))
                    }
                    placeholder="https://"
                    className="h-12 w-full rounded-xl border border-slate-300 bg-white px-3 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <label className="block space-y-2 text-sm">
                  <span className="font-bold">
                    Instructions en français
                  </span>

                  <textarea
                    rows={4}
                    dir="ltr"
                    disabled={isSendingFulfillment}
                    value={esimDetails.instructionsFr}
                    onChange={e=>
                      updateEsimDetails(
                        'instructionsFr',
                        e.target.value
                      )
                    }
                    placeholder="Instructions d’installation..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <label className="block space-y-2 text-sm">
                  <span className="font-bold">
                    التعليمات بالعربية
                  </span>

                  <textarea
                    rows={4}
                    dir="rtl"
                    disabled={isSendingFulfillment}
                    value={esimDetails.instructionsAr}
                    onChange={e=>
                      updateEsimDetails(
                        'instructionsAr',
                        e.target.value
                      )
                    }
                    placeholder="تعليمات التثبيت والتفعيل..."
                    className="w-full rounded-xl border border-slate-300 bg-white p-3 text-slate-900 dark:border-slate-600 dark:bg-slate-900 dark:text-white"
                  />
                </label>

                <div className="rounded-xl border p-3 text-sm">
                  {et(
                    'أضف QR Code أو عنوان SM-DP+ مع رمز التفعيل أو رابط HTTPS صالح. يمكنك الجمع بينها.',
                    'Ajoutez un QR Code, une adresse SM-DP+ avec code, ou un lien HTTPS valide.'
                  )}
                </div>
              </section>
            )}

            {fulfillmentOrder.service_slug !== 'esim' && <>
            <div className="mt-3 rounded-xl border border-blue-200 bg-blue-50 p-3 text-blue-900 dark:border-blue-800 dark:bg-slate-800 dark:text-blue-100">
              <p className="text-sm font-black">TEO SMART DELIVERY</p>
              <p className="mt-1 text-xs">{fulfillmentOrder.service_name} · {fulfillmentOrder.plan_label} · ×{fulfillmentOrder.quantity}</p>
              <p className="mt-1 text-xs">{et('بعد الإرسال يمكنك حفظ بطاقة تسليم آمنة بدون أكواد أو كلمات مرور.','Après envoi, exportez un reçu PNG sans code ni mot de passe.')}</p>
            </div>
            <TeoPlayerDetails order={fulfillmentOrder} ar={esimArabic} />
            <TeoSnapchatGiftDetails key={fulfillmentOrder.id} order={fulfillmentOrder} ar={esimArabic}/>
            {fulfillmentOrder.fulfillment_type === 'player_id_verification' && (
              <button type="button" className="mt-2 w-full rounded-lg border border-blue-200 p-2 text-xs font-bold text-blue-700 dark:text-blue-300" onClick={()=>setFulfillmentForm(current=>({...current,note:current.note.trim() || 'Recharge effectuée. Veuillez vérifier votre solde dans le jeu. / تم الشحن، يرجى التحقق من الرصيد داخل اللعبة.'}))}>
                {et('تم الشحن فعليًا — إعداد رسالة التأكيد','Recharge effectuée — préparer la confirmation')}
              </button>
            )}
{fulfillmentOrder.fulfillment_type ===
              'account_credentials' && (
              <div className="mt-5 space-y-3">
                <input
                  type="text"
                  value={
                    fulfillmentForm.email
                  }
                  onChange={(
                    event,
                  ) =>
                    setFulfillmentForm(
                      (
                        current,
                      ) => ({
                        ...current,

                        email:
                          event.target.value,
                      }),
                    )
                  }
                  placeholder="E-mail / Identifiant"
                  className="h-12 w-full rounded-[14px] border border-slate-200 px-4"
                />

                <input
                  type="text"
                  value={
                    fulfillmentForm.password
                  }
                  onChange={(
                    event,
                  ) =>
                    setFulfillmentForm(
                      (
                        current,
                      ) => ({
                        ...current,

                        password:
                          event.target.value,
                      }),
                    )
                  }
                  placeholder="Mot de passe"
                  className="h-12 w-full rounded-[14px] border border-slate-200 px-4"
                />
              </div>
            )}

            {[
              'activation_code',
              'activation_code_or_link',
            ].includes(
              fulfillmentOrder.fulfillment_type ??
                '',
            ) && (
              <input
                type="text"
                value={
                  fulfillmentForm.code
                }
                onChange={(
                  event,
                ) =>
                  setFulfillmentForm(
                    (
                      current,
                    ) => ({
                      ...current,

                      code:
                        event.target.value,
                    }),
                  )
                }
                placeholder="Code d'activation"
                className="mt-5 h-12 w-full rounded-[14px] border border-slate-200 px-4"
              />
            )}

            {[
              'activation_link',
              'activation_code_or_link',
            ].includes(
              fulfillmentOrder.fulfillment_type ??
                '',
            ) && (
              <input
                type="url"
                value={
                  fulfillmentForm.link
                }
                onChange={(
                  event,
                ) =>
                  setFulfillmentForm(
                    (
                      current,
                    ) => ({
                      ...current,

                      link:
                        event.target.value,
                    }),
                  )
                }
                placeholder="Lien d'activation"
                className="mt-5 h-12 w-full rounded-[14px] border border-slate-200 px-4"
              />
            )}

            <textarea
              rows={4}
              value={
                fulfillmentForm.note
              }
              onChange={(
                event,
              ) =>
                setFulfillmentForm(
                  (
                    current,
                  ) => ({
                    ...current,

                    note:
                      event.target.value,
                  }),
                )
              }
              placeholder="Message au client..."
              className="mt-5 w-full rounded-[16px] border border-slate-200 p-4"
            />

            
</>}
<div className="mt-6 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={
                  closeFulfillmentModal
                }
                className="h-12 rounded-[14px] border border-slate-200 font-black"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={
                  requestSendFulfillment
                }
                disabled={
                  !canSendFulfillment ||
                  isSendingFulfillment
                }
                className="h-12 rounded-[14px] bg-blue-600 font-black text-white disabled:opacity-40"
              >
                {fulfillmentOrder?.service_slug === 'esim'
                  ? et(
                      'تسليم باقة eSIM',
                      'Livrer le forfait eSIM'
                    )
                  : 'Envoyer au client'}
              </button>
            </div>
          </div>
        </div>
      )}

      {disputeOrder && (
        <div className="fixed inset-0 z-[180] flex items-end justify-center bg-slate-950/70 sm:items-center sm:p-4">
          <div className="max-h-[94vh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 sm:max-w-xl sm:rounded-[28px]">
            <p className="text-xs font-black uppercase text-rose-600">
              Litige Digital
            </p>

            <h3 className="mt-2 text-xl font-black">
              Gérer le problème client
            </h3>

            <p
              dir="ltr"
              className="mt-1 text-left text-sm font-black text-blue-600"
            >
              {
                disputeOrder.order_number
              }
            </p>

            <div className="mt-5 rounded-[18px] border border-rose-100 bg-rose-50 p-4">
              <p className="text-sm font-black">
                {disputeOrder.dispute_reason_code ||
                  'Problème signalé'}
              </p>

              <p className="mt-2 text-sm leading-6 text-slate-600">
                {disputeOrder.dispute_reason ||
                  'Aucun détail supplémentaire.'}
              </p>
            </div>

            <button
              type="button"
              onClick={() =>
                void handleStartDisputeReview()
              }
              disabled={
                disputeOrder.dispute_status ===
                  'reviewing' ||
                isResolvingDispute
              }
              className="mt-4 h-11 w-full rounded-[14px] border border-blue-100 bg-blue-50 text-sm font-black text-blue-700 disabled:opacity-50"
            >
              {disputeOrder.dispute_status ===
              'reviewing'
                ? 'Litige en cours de traitement'
                : 'Prendre le litige en charge'}
            </button>

            <textarea
              rows={5}
              value={
                disputeResolution
              }
              onChange={(
                event,
              ) =>
                setDisputeResolution(
                  event.target.value,
                )
              }
              placeholder="Expliquez au client comment le problème a été résolu..."
              className="mt-5 w-full rounded-[16px] border border-slate-200 p-4 text-sm"
            />

            <div className="mt-6 grid gap-2 sm:grid-cols-2">
              <p className="rounded-xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">{et('الاسترداد الاستثنائي يتطلب سببًا مشروعًا وإثبات التحويل. استخدم النموذج أدناه.','Un remboursement exceptionnel exige un motif légitime et une preuve de virement. Utilisez le formulaire ci-dessous.')}</p>
              <button
                type="button"
                onClick={() =>
                  void handleResolveAndResend()
                }
                disabled={
                  disputeResolution
                    .trim()
                    .length ===
                    0 ||
                  isResolvingDispute
                }
                className="h-12 rounded-[14px] bg-blue-600 text-sm font-black text-white disabled:opacity-40"
              >
                Résoudre et renvoyer
              </button>
            </div>
            <ManualRefund key={disputeOrder.id} order={disputeOrder} ar={esimArabic} exceptional onDone={async()=>{setDisputeOrder(null);setDisputeResolution('');await loadOrders(false,false)}}/>

            <button
              type="button"
              onClick={
                closeDisputeModal
              }
              className="mt-3 h-11 w-full rounded-[14px] border border-slate-200 font-black text-slate-600"
            >
              Fermer
            </button>
          </div>
        </div>
      )}

      {confirmation && (
        <div className="fixed inset-0 z-[220] flex items-center justify-center bg-slate-950/75 p-4">
          <div className="w-full max-w-md rounded-[26px] bg-white p-6">
            <h3 className="text-xl font-black">
              Envoyer la commande
            </h3>

            <p className="mt-2 text-sm leading-6 text-slate-500">
              {`Les informations de livraison de ${confirmation.order.order_number} seront envoyées au client.`}
            </p>

            <div className="mt-6 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() =>
                  setConfirmation(
                    null,
                  )
                }
                className="h-12 rounded-[14px] border border-slate-200 font-black"
              >
                Annuler
              </button>

              <button
                type="button"
                onClick={() => {
                  void handleSendFulfillment()
                }}
                className={[
                  'h-12 rounded-[14px] font-black text-white',

                  'bg-blue-600',
                ].join(
                  ' ',
                )}
              >
                Confirmer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminOrdersPage