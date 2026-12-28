// TEO_TECH_V1
import '../../tech/tech.css'
import { loadTechNotices, markTechNotices } from '../../tech/techNotices'
// TEO_FINAL_EXPERIENCE_V1
import NotificationCenter from '../../../components/customer/NotificationCenter'
// TEO_ACCOUNT_PRESENTATION_V1
import { AccountTitle, AccountNavigation, AccountOverview, AccountSettings, AccountPasswordLabel } from './AccountPresentation'
import CustomerPoints from './CustomerPoints'
import CustomerWallet from './CustomerWallet'
import TeoClubProfile from './TeoClubProfile'
import CustomerServices from "./CustomerServices"
import CustomerReferral from './CustomerReferral'
import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react'

import {
  Link,
  useNavigate,
  useLocation,
} from 'react-router-dom'

import Container from '../../../components/layout/Container'

import { useLanguage } from '../../../i18n/LanguageContext'
import { supabase } from '../../../lib/supabase'

type DigitalOrderStatus =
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
  service_name: string
  plan_label: string
  total_amount: number
  currency: string
  amount_received: number | null
  amount_remaining: number | null
  payment_method_name: string | null
  fulfillment_sent_at: string | null
  customer_confirmed_at: string | null
  payment_issue_reason: string | null
  dispute_status: string | null
  dispute_reason_code: string | null
  dispute_reason: string | null
  status: string
  rejection_code: string | null
  rejection_reason: string | null
  rejected_at: string | null
  created_at: string
  updated_at: string
}

type CustomerNotificationRow = {
  tech_title_ar?:string
  tech_message_ar?:string
  id: string
  user_id: string
  order_id: string | null
  order_number: string | null
  type: string
  title: string
  message: string
  action_url: string | null
  is_read: boolean
  created_at: string
  read_at: string | null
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

type StoreReviewRow = {
  id: string
  user_id: string
  milestone: number
  completed_orders_count: number
  rating: number
  comment: string | null
  created_at: string
  updated_at: string
}

type ProfileUser = {
  id: string
  email: string
  phone: string
  fullName: string
}


type LoyaltySummary = {
  points_balance: number
  usable_points: number
  usable_value_mru: number
  progress_points: number
  points_to_next_reward: number
  lifetime_earned_points: number
}

type ProfileSection =
  | 'wallet'
  | 'referral'
  | 'subscriptions'
  | 'loyalty'
  | 'home'
  | 'orders'
  | 'notifications'
  | 'account'
  | 'support'

type IconName =
  | 'orders'
  | 'bell'
  | 'star'
  | 'user'
  | 'support'
  | 'whatsapp'
  | 'store'
  | 'logout'
  | 'refresh'
  | 'home'
  | 'arrow'
  | 'globe'

function Icon({
  name,
  className = 'h-5 w-5',
}: {
  name: IconName
  className?: string
}) {
  const props = {
    className,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.8,
    strokeLinecap: 'round' as const,
    strokeLinejoin: 'round' as const,
    'aria-hidden': true,
  }

  if (name === 'orders') {
    return (
      <svg {...props}>
        <path d="M6 4h12l1 16H5L6 4Z" />
        <path d="M9 8a3 3 0 0 0 6 0" />
      </svg>
    )
  }

  if (name === 'bell') {
    return (
      <svg {...props}>
        <path d="M18 8a6 6 0 1 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9" />
        <path d="M10 21h4" />
      </svg>
    )
  }

  if (name === 'star') {
    return (
      <svg {...props}>
        <path d="m12 3 2.7 5.5 6.1.9-4.4 4.3 1 6.1-5.4-2.9-5.4 2.9 1-6.1-4.4-4.3 6.1-.9L12 3Z" />
      </svg>
    )
  }

  if (name === 'user') {
    return (
      <svg {...props}>
        <circle cx="12" cy="8" r="4" />
        <path d="M4.5 21a7.5 7.5 0 0 1 15 0" />
      </svg>
    )
  }

  if (name === 'support') {
    return (
      <svg {...props}>
        <path d="M4 13a8 8 0 0 1 16 0" />
        <path d="M4 13v4a2 2 0 0 0 2 2h1v-6H4Z" />
        <path d="M20 13v4a2 2 0 0 1-2 2h-1v-6h3Z" />
      </svg>
    )
  }

  if (name === 'whatsapp') {
    return (
      <svg {...props}>
        <path d="M20.5 11.6a8.5 8.5 0 0 1-12.6 7.5L3 20.5l1.4-4.7A8.5 8.5 0 1 1 20.5 11.6Z" />
        <path d="M8.5 8.3c.2-.5.4-.5.7-.5h.6c.2 0 .4.1.5.4l.8 1.8c.1.3.1.5-.1.7l-.6.8c-.2.2-.2.4 0 .7.7 1.2 1.7 2.2 3 2.9.3.2.5.1.7-.1l.8-1c.2-.3.5-.3.8-.2l1.8.8c.3.1.4.3.4.5 0 .3-.2 1.5-.8 2.1-.6.6-1.5.9-2.4.7-1-.2-2.3-.7-3.8-2-1.2-1-2.1-2.1-2.8-3.2-.7-1.2-1.2-2.5-.9-3.4.2-.5.8-1.5 1.3-2Z" />
      </svg>
    )
  }

  if (name === 'store') {
    return (
      <svg {...props}>
        <path d="M4 10h16" />
        <path d="M5 10v10h14V10" />
        <path d="M3 10 5 4h14l2 6" />
        <path d="M9 20v-6h6v6" />
      </svg>
    )
  }

  if (name === 'logout') {
    return (
      <svg {...props}>
        <path d="M10 5H5v14h5" />
        <path d="M14 8l4 4-4 4" />
        <path d="M18 12H9" />
      </svg>
    )
  }

  if (name === 'refresh') {
    return (
      <svg {...props}>
        <path d="M20 7v5h-5" />
        <path d="M4 17v-5h5" />
        <path d="M6.1 8A7 7 0 0 1 18 6l2 6" />
        <path d="M17.9 16A7 7 0 0 1 6 18l-2-6" />
      </svg>
    )
  }

  if (name === 'home') {
    return (
      <svg {...props}>
        <path d="M3 11.5 12 4l9 7.5" />
        <path d="M5.5 10v10h13V10" />
        <path d="M9.5 20v-6h5v6" />
      </svg>
    )
  }

  if (name === 'globe') {
    return (
      <svg {...props}>
        <circle cx="12" cy="12" r="9" />
        <path d="M3 12h18" />
        <path d="M12 3c2.5 2.6 3.8 5.6 3.8 9S14.5 18.4 12 21" />
        <path d="M12 3C9.5 5.6 8.2 8.6 8.2 12S9.5 18.4 12 21" />
      </svg>
    )
  }

  return (
    <svg {...props}>
      <path d="m9 6 6 6-6 6" />
    </svg>
  )
}

function normalizeDigitalStatus(
  status: string,
): DigitalOrderStatus {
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

function ProfilePage() {
  const location = useLocation()
  const profileDestination=useRef(location.pathname+location.search)
  profileDestination.current=location.pathname+location.search
  const [profileAttempt,setProfileAttempt]=useState(0)
  const navigate =
    useNavigate()

  const {
    language,
    formatCurrencyText,
  } =
    useLanguage()

  const isArabic =
    language === 'ar'

  const [
    user,
    setUser,
  ] =
    useState<ProfileUser | null>(
      null,
    )

  const [
    orders,
    setOrders,
  ] =
    useState<DigitalOrderRow[]>(
      [],
    )

  const [
    notifications,
    setNotifications,
  ] =
    useState<CustomerNotificationRow[]>(
      [],
    )

  const [
    reviews,
    setReviews,
  ] =
    useState<DigitalOrderReviewRow[]>(
      [],
    )

  const [
    storeReviews,
    setStoreReviews,
  ] =
    useState<StoreReviewRow[]>(
      [],
    )


  const [
    loyaltySummary,
    setLoyaltySummary,
  ] =
    useState<LoyaltySummary | null>(
      null,
    )

  const [
    activeSection,
    setActiveSection,
  ] =
    useState<ProfileSection>(
      'home',
    )

  const [notificationSyncError,setNotificationSyncError]=useState(false)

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
    useState<string | null>(
      null,
    )

  const [
    reviewOrder,
    setReviewOrder,
  ] =
    useState<DigitalOrderRow | null>(
      null,
    )

  const [
    reviewRating,
    setReviewRating,
  ] =
    useState(5)

  const [
    reviewComment,
    setReviewComment,
  ] =
    useState('')

  const [
    reviewError,
    setReviewError,
  ] =
    useState<string | null>(
      null,
    )

  const [
    isSubmittingReview,
    setIsSubmittingReview,
  ] =
    useState(false)

  const [
    storeReviewOpen,
    setStoreReviewOpen,
  ] =
    useState(false)

  const [
    storeReviewRating,
    setStoreReviewRating,
  ] =
    useState(5)

  const [
    storeReviewComment,
    setStoreReviewComment,
  ] =
    useState('')

  const [
    storeReviewError,
    setStoreReviewError,
  ] =
    useState<string | null>(
      null,
    )

  const [
    isSubmittingStoreReview,
    setIsSubmittingStoreReview,
  ] =
    useState(false)

  const [orderSearch,setOrderSearch] = useState('')
  const [orderFilter,setOrderFilter] = useState('')
  const [editName, setEditName] = useState('')
  const [editPhone, setEditPhone] = useState('')
  const [profileSaving, setProfileSaving] = useState(false)
  const [profileNotice, setProfileNotice] = useState<{ok: boolean; text: string} | null>(null)
  const [passwordOpen, setPasswordOpen] = useState(false)
  const savePersonalInfo = async () => {
    if (!user || profileSaving || saving) return
    const fullName = editName.trim()
    let phone = editPhone.trim().replace(/[٠-٩]/g, digit => String('٠١٢٣٤٥٦٧٨٩'.indexOf(digit))).replace(/[۰-۹]/g, digit => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(digit))).replace(/[\s().-]/g, '')
    if (phone.startsWith('00222')) phone = '+' + phone.slice(2)
    if (/^\d{8}$/.test(phone)) phone = '+222' + phone
    if (!fullName || fullName.length > 100 || (phone && !(/^\+[1-9]\d{7,14}$/.test(phone) && (!phone.startsWith('+222') || /^\+222\d{8}$/.test(phone))))) {
      setProfileNotice({ok:false,text:isArabic ? 'أدخل اسمًا صالحًا ورقم هاتف صحيحًا (8 أرقام لموريتانيا أو رقم دولي يبدأ بـ +).' : 'Saisissez un nom valide et un téléphone correct (8 chiffres en Mauritanie ou numéro international avec +).'}); return
    }
    setProfileSaving(true); setProfileNotice(null)
    try {
      const {error} = await supabase.auth.updateUser({data:{full_name:fullName,phone}})
      if (error) throw error
      setUser(current => current ? {...current, fullName, phone} : current)
      setEditName(fullName); setEditPhone(phone)
      setProfileNotice({ok:true,text:isArabic ? 'تم حفظ معلوماتك بنجاح.' : 'Vos informations ont été enregistrées.'})
    } catch {
      setProfileNotice({ok:false,text:isArabic ? 'تعذر حفظ المعلومات. حاول مرة أخرى.' : 'Impossible d’enregistrer vos informations. Réessayez.'})
    } finally {setProfileSaving(false)}
  }
  const [password,setPassword] = useState('')
  const [passwordConfirm,setPasswordConfirm] = useState('')
  const [saving,setSaving] = useState(false)
  const [accountNotice,setAccountNotice] = useState('')
  const changePassword = async () => {
    if (saving || profileSaving || !user) return
    if (password.length < 12 || password !== passwordConfirm) {setAccountNotice(isArabic ? 'تحقق من تطابق كلمة المرور (12 حرفًا على الأقل).' : 'Vérifiez les mots de passe (12 caractères minimum).'); return}
    setSaving(true); setAccountNotice('')
    try {const {error} = await supabase.auth.updateUser({password}); if(error) throw error; setPassword(''); setPasswordConfirm(''); setPasswordOpen(false); setAccountNotice(isArabic ? 'تم تغيير كلمة المرور.' : 'Mot de passe modifié.')}
    catch {setAccountNotice(isArabic ? 'تعذر التغيير. قد تحتاج إلى تسجيل الدخول مجددًا.' : 'Modification impossible. Une nouvelle connexion peut être nécessaire.')}
    finally {setSaving(false)}
  }
  const loadOrders =
    useCallback(
      async (
        userId: string,
      ) => {
        const {
          data,
          error,
        } =
          await supabase
            .from(
              'digital_orders',
            )
            .select(`
              id,
              order_number,
              user_id,
              service_name,
              plan_label,
              total_amount,
              currency,
              amount_received,
              amount_remaining,
              payment_method_name,
              fulfillment_sent_at,
              customer_confirmed_at,
              payment_issue_reason,
              dispute_status,
              dispute_reason_code,
              dispute_reason,
              status,
              rejection_code,
              rejection_reason,
              rejected_at,
              created_at,
              updated_at
            `)
            .eq(
              'user_id',
              userId,
            )
            .order(
              'created_at',
              {
                ascending:
                  false,
              },
            )

        if (error) {
          console.error(
            'Unable to load customer orders:',
            error,
          )

          throw error
        }

        setOrders(
          (data ??
            []) as DigitalOrderRow[],
        )
      },
      [],
    )

  const loadNotifications =
    useCallback(
      async (
        userId: string,
      ) => {
        const {
          data,
          error,
        } =
          await supabase
            .from(
              'customer_notifications',
            )
            .select(`
              id,
              user_id,
              order_id,
              order_number,
              type,
              title,
              message,
              action_url,
              is_read,
              created_at,
              read_at
            `)
            .eq(
              'user_id',
              userId,
            )
            .order(
              'created_at',
              {
                ascending:
                  false,
              },
            )
            .limit(
              60,
            )

        if (error) {
          console.error(
            'Unable to load notifications:',
            error,
          )

          setNotificationSyncError(true)
          throw error
        }

        const tech = await loadTechNotices(userId)
        const session = await supabase.auth.getSession()
        if(session.data.session?.user.id!==userId)return
        setNotificationSyncError(false)
        setNotifications([...((data??[]) as CustomerNotificationRow[]),...tech].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at)))
      },
      [],
    )

  useEffect(() => {
    // TEO_PROFILE_SECTION_LINKS_V1
    const requested = /* TEO_SUBSCRIPTIONS_ALIAS_V2 */ ((section: string | null) => section === 'subscriptions' ? 'orders' : section)(new URLSearchParams(location.search).get('section'))
    const sections: ProfileSection[] = ['home','orders','referral','wallet','subscriptions','loyalty','notifications','support','account']
    setActiveSection(requested && sections.includes(requested as ProfileSection) ? (requested === 'referral' ? 'loyalty' : requested as ProfileSection) : 'home')
  }, [location.search, location.key])
  useEffect(() => {
    if (!user?.id) return
    const id = user.id
    const timer = window.setInterval(() => {
      if (document.visibilityState === 'visible') void loadNotifications(id).catch(console.error)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [user?.id, loadNotifications])

  const loadReviews =
    useCallback(
      async (
        userId: string,
      ) => {
        const {
          data,
          error,
        } =
          await supabase
            .from(
              'digital_order_reviews',
            )
            .select(`
              id,
              order_id,
              order_number,
              user_id,
              rating,
              comment,
              created_at,
              updated_at
            `)
            .eq(
              'user_id',
              userId,
            )
            .order(
              'created_at',
              {
                ascending:
                  false,
              },
            )

        if (error) {
          console.error(
            'Unable to load reviews:',
            error,
          )

          throw error
        }

        setReviews(
          (data ??
            []) as DigitalOrderReviewRow[],
        )
      },
      [],
    )

  const loadStoreReviews =
    useCallback(
      async (
        userId: string,
      ) => {
        const {
          data,
          error,
        } =
          await supabase
            .from(
              'store_reviews',
            )
            .select(`
              id,
              user_id,
              milestone,
              completed_orders_count,
              rating,
              comment,
              created_at,
              updated_at
            `)
            .eq(
              'user_id',
              userId,
            )
            .order(
              'milestone',
              {
                ascending:
                  true,
              },
            )

        if (error) {
          console.error(
            'Unable to load store reviews:',
            error,
          )

          throw error
        }

        setStoreReviews(
          (data ??
            []) as StoreReviewRow[],
        )
      },
      [],
    )

  const loadLoyaltySummary =
    useCallback(
      async () => {
        const {
          data,
          error,
        } =
          await supabase
            .rpc(
              'customer_get_loyalty_summary',
            )

        if (error) {
          console.error(
            'Unable to load loyalty summary:',
            error,
          )

          throw error
        }

        const row =
          Array.isArray(
            data,
          )
            ? data[0]
            : data

        if (
          !row ||
          typeof row !==
            'object'
        ) {
          setLoyaltySummary({
            points_balance: 0,
            usable_points: 0,
            usable_value_mru: 0,
            progress_points: 0,
            points_to_next_reward: 100,
            lifetime_earned_points: 0,
          })

          return
        }

        const value =
          row as Record<
            string,
            unknown
          >

        const toNumber =
          (
            input: unknown,
            fallback = 0,
          ) => {
            const parsed =
              Number(
                input,
              )

            return Number.isFinite(
              parsed,
            )
              ? parsed
              : fallback
          }

        setLoyaltySummary({
          points_balance:
            Math.max(
              0,
              Math.floor(
                toNumber(
                  value.points_balance,
                ),
              ),
            ),

          usable_points:
            Math.max(
              0,
              Math.floor(
                toNumber(
                  value.usable_points,
                ),
              ),
            ),

          usable_value_mru:
            Math.max(
              0,
              toNumber(
                value.usable_value_mru,
              ),
            ),

          progress_points:
            Math.min(
              99,
              Math.max(
                0,
                Math.floor(
                  toNumber(
                    value.progress_points,
                  ),
                ),
              ),
            ),

          points_to_next_reward:
            Math.min(
              100,
              Math.max(
                1,
                Math.floor(
                  toNumber(
                    value.points_to_next_reward,
                    100,
                  ),
                ),
              ),
            ),

          lifetime_earned_points:
            Math.max(
              0,
              Math.floor(
                toNumber(
                  value.lifetime_earned_points,
                ),
              ),
            ),
        })
      },
      [],
    )

  const loadAllCustomerData =
    useCallback(
      async (
        userId: string,
        showRefresh = false,
      ) => {
        if (
          showRefresh
        ) {
          setIsRefreshing(
            true,
          )
        }

        try {
          await Promise.all([
            loadOrders(
              userId,
            ),

            loadNotifications(
              userId,
            ),

            loadReviews(
              userId,
            ),

            loadStoreReviews(
              userId,
            ),

            loadLoyaltySummary(),


          ])

          setErrorMessage(
            null,
          )
        } catch {
          setErrorMessage(
            isArabic
              ? 'تعذر تحديث بعض بيانات حسابك.'
              : 'Impossible de mettre à jour certaines données de votre compte.',
          )
        } finally {
          if (
            showRefresh
          ) {
            setIsRefreshing(
              false,
            )
          }
        }
      },
      [
        isArabic,
        loadNotifications,
        loadLoyaltySummary,
        loadOrders,
        loadReviews,
        loadStoreReviews,

      ],
    )

  useEffect(
    () => {
      let mounted =
        true

      let currentUserId:
        string | null =
        null

      const loadProfile =
        async () => {
          setIsLoading(
            true,
          )

          setErrorMessage(
            null,
          )

          const {
            data:
              userData,
            error:
              userError,
          } =
            await supabase.auth
              .getUser()

          if (
            !mounted
          ) {
            return
          }

          if (userError || !userData.user) {
            if (!userError || userError.status===401 || userError.status===403 || userError.name==='AuthSessionMissingError') {
              navigate('/connexion?redirect='+encodeURIComponent(profileDestination.current), {replace:true})
            } else {
              // A temporary network error is not a sign-out.
              setErrorMessage(isArabic?'تعذر الاتصال. حاول مرة أخرى.':'Connexion indisponible. Réessayez.')
              setIsLoading(false)
            }
            return
          }

          const authUser =
            userData.user

          currentUserId =
            authUser.id

          const metadataName =
            authUser.user_metadata
              ?.full_name

          const metadataPhone =
            authUser.user_metadata
              ?.phone

          const loadedUser: ProfileUser = {
            id:
              authUser.id,

            email:
              authUser.email ??
              '',

            phone: typeof metadataPhone === 'string'
              ? metadataPhone.trim()
              : authUser.phone?.trim() || '',

            fullName:
              typeof metadataName ===
                'string' &&
              metadataName.trim()
                ? metadataName.trim()
                : authUser.email
                    ?.split(
                      '@',
                    )[0] ??
                  (
                    isArabic
                      ? 'حسابي'
                      : 'Mon compte'
                  ),
          }
          setUser(loadedUser)
          setEditName(loadedUser.fullName)
          setEditPhone(loadedUser.phone)

          await loadAllCustomerData(
            authUser.id,
          )

          if (
            mounted
          ) {
            setIsLoading(
              false,
            )
          }
        }

      void loadProfile().catch(()=>{if(mounted){setErrorMessage(isArabic?'تعذر الاتصال. حاول مرة أخرى.':'Connexion indisponible. Réessayez.');setIsLoading(false)}})

      const {
        data:
          authListener,
      } =
        supabase.auth
          .onAuthStateChange(
            (
              _event,
              session,
            ) => {
              if (
                !mounted
              ) {
                return
              }

              if (
                !session?.user
              ) {
                navigate(
                  '/connexion?redirect='+encodeURIComponent(profileDestination.current),
                  {
                    replace:
                      true,
                  },
                )
              }
            },
          )

      const ordersChannel =
        supabase
          .channel(
            `customer-profile-orders-${Date.now()}`,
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
            },
            (
              payload,
            ) => {
              if (
                !mounted ||
                !currentUserId
              ) {
                return
              }

              const newRow =
                payload.new as
                  | Partial<DigitalOrderRow>
                  | undefined

              const oldRow =
                payload.old as
                  | Partial<DigitalOrderRow>
                  | undefined

              const affectedUserId =
                newRow?.user_id ??
                oldRow?.user_id

              if (
                affectedUserId ===
                currentUserId
              ) {
                void Promise.all([
                  loadOrders(
                    currentUserId,
                  ),

                  loadLoyaltySummary(),
                ])
              }
            },
          )
          .subscribe()

      const notificationsChannel =
        supabase
          .channel(
            `customer-profile-notifications-${Date.now()}`,
          )
          .on(
            'postgres_changes',
            {
              event:
                '*',

              schema:
                'public',

              table:
                'customer_notifications',
            },
            (
              payload,
            ) => {
              if (
                !mounted ||
                !currentUserId
              ) {
                return
              }

              const newRow =
                payload.new as
                  | Partial<CustomerNotificationRow>
                  | undefined

              const oldRow =
                payload.old as
                  | Partial<CustomerNotificationRow>
                  | undefined

              const affectedUserId =
                newRow?.user_id ??
                oldRow?.user_id

              if (
                affectedUserId ===
                currentUserId
              ) {
                void loadNotifications(
                  currentUserId,
                )
              }
            },
          )
          .subscribe()

      const reviewsChannel =
        supabase
          .channel(
            `customer-profile-reviews-${Date.now()}`,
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
            },
            (
              payload,
            ) => {
              if (
                !mounted ||
                !currentUserId
              ) {
                return
              }

              const newRow =
                payload.new as
                  | Partial<DigitalOrderReviewRow>
                  | undefined

              const oldRow =
                payload.old as
                  | Partial<DigitalOrderReviewRow>
                  | undefined

              const affectedUserId =
                newRow?.user_id ??
                oldRow?.user_id

              if (
                affectedUserId ===
                currentUserId
              ) {
                void loadReviews(
                  currentUserId,
                )
              }
            },
          )
          .subscribe()

      const storeReviewsChannel =
        supabase
          .channel(
            `customer-profile-store-reviews-${Date.now()}`,
          )
          .on(
            'postgres_changes',
            {
              event:
                '*',

              schema:
                'public',

              table:
                'store_reviews',
            },
            (
              payload,
            ) => {
              if (
                !mounted ||
                !currentUserId
              ) {
                return
              }

              const newRow =
                payload.new as
                  | Partial<StoreReviewRow>
                  | undefined

              const oldRow =
                payload.old as
                  | Partial<StoreReviewRow>
                  | undefined

              const affectedUserId =
                newRow?.user_id ??
                oldRow?.user_id

              if (
                affectedUserId ===
                currentUserId
              ) {
                void loadStoreReviews(
                  currentUserId,
                )
              }
            },
          )
          .subscribe()

      let lastFocusRefresh=Date.now()
      let focusRefreshRunning=false
      const handleWindowFocus=()=>{
        if(!currentUserId||document.visibilityState!=='visible'||focusRefreshRunning||Date.now()-lastFocusRefresh<15000)return
        lastFocusRefresh=Date.now();focusRefreshRunning=true
        void loadAllCustomerData(currentUserId).finally(()=>{focusRefreshRunning=false})
      }
      const handleVisibilityChange=handleWindowFocus

      window.addEventListener(
        'focus',
        handleWindowFocus,
      )

      document.addEventListener(
        'visibilitychange',
        handleVisibilityChange,
      )

      return () => {
        mounted =
          false

        authListener
          .subscription
          .unsubscribe()

        void supabase
          .removeChannel(
            ordersChannel,
          )

        void supabase
          .removeChannel(
            notificationsChannel,
          )

        void supabase
          .removeChannel(
            reviewsChannel,
          )

        void supabase
          .removeChannel(
            storeReviewsChannel,
          )

        window.removeEventListener(
          'focus',
          handleWindowFocus,
        )

        document.removeEventListener(
          'visibilitychange',
          handleVisibilityChange,
        )
      }
    },
    [
      isArabic,
      loadAllCustomerData,
      loadLoyaltySummary,
      loadNotifications,
      loadOrders,
      loadReviews,
      loadStoreReviews,
      navigate,
      profileAttempt,
    ],
  )

  useEffect(
    () => {
      const handleEscape =
        (
          event:
            KeyboardEvent,
        ) => {
          if (
            event.key !==
            'Escape'
          ) {
            return
          }

          if (
            !isSubmittingReview
          ) {
            setReviewOrder(
              null,
            )

            setReviewError(
              null,
            )
          }

          if (
            !isSubmittingStoreReview
          ) {
            setStoreReviewOpen(
              false,
            )

            setStoreReviewError(
              null,
            )
          }
        }

      document.addEventListener(
        'keydown',
        handleEscape,
      )

      return () =>
        document.removeEventListener(
          'keydown',
          handleEscape,
        )
    },
    [
      isSubmittingReview,
      isSubmittingStoreReview,
    ],
  )

  const unreadNotifications =
    useMemo(
      () =>
        notifications.filter(
          (
            notification,
          ) =>
            !notification.is_read,
        ),
      [
        notifications,
      ],
    )

  const reviewOrderIds =
    useMemo(
      () =>
        new Set(
          reviews.map(
            (
              review,
            ) =>
              review.order_id,
          ),
        ),
      [
        reviews,
      ],
    )


  const completedOrdersCount =
    useMemo(
      () =>
        orders.filter(
          (
            order,
          ) =>
            normalizeDigitalStatus(
              order.status,
            ) ===
            'completed',
        ).length,
      [
        orders,
      ],
    )

  const reviewedStoreMilestones =
    useMemo(
      () =>
        new Set(
          storeReviews.map(
            (
              review,
            ) =>
              review.milestone,
          ),
        ),
      [
        storeReviews,
      ],
    )

  const pendingStoreReviewMilestone =
    useMemo(
      () => {
        if (
          completedOrdersCount <
          5
        ) {
          return null
        }

        const maxMilestone =
          Math.floor(
            completedOrdersCount /
              5,
          ) * 5

        for (
          let milestone =
            5;
          milestone <=
          maxMilestone;
          milestone +=
            5
        ) {
          if (
            !reviewedStoreMilestones.has(
              milestone,
            )
          ) {
            return milestone
          }
        }

        return null
      },
      [
        completedOrdersCount,
        reviewedStoreMilestones,
      ],
    )

  const markNotificationRead =
    async (
      notification:
        CustomerNotificationRow,
    ) => {
      if (
        notification.is_read
      ) {
        return
      }

      const now =
        new Date()
          .toISOString()

      const {
        error,
      } = notification.id.startsWith('tech:') ? await markTechNotices(notification.user_id,notification.id) :
        await supabase
          .from(
            'customer_notifications',
          )
          .update({
            is_read:
              true,

            read_at:
              now,
          })
          .eq(
            'id',
            notification.id,
          )
          .eq(
            'user_id',
            notification.user_id,
          )

      if (error) {
        console.error(
          'Unable to mark notification as read:',
          error,
        )

        return
      }

      setNotifications(
        (
          current,
        ) =>
          current.map(
            (
              item,
            ) =>
              item.id ===
              notification.id
                ? {
                    ...item,

                    is_read:
                      true,

                    read_at:
                      now,
                  }
                : item,
          ),
      )
    }

  const markAllNotificationsRead =
    async () => {
      if (
        !user ||
        unreadNotifications.length ===
          0
      ) {
        return
      }

      const now =
        new Date()
          .toISOString()

      const {
        error,
      } =
        await supabase
          .from(
            'customer_notifications',
          )
          .update({
            is_read:
              true,

            read_at:
              now,
          })
          .eq(
            'user_id',
            user.id,
          )
          .eq(
            'is_read',
            false,
          )

      const techError = (await markTechNotices(user.id)).error
      if (error||techError) {
        console.error(
          'Unable to mark notifications as read:',
          error,
        )

        setNotificationSyncError(true)
        return
      }

      setNotifications(
        (
          current,
        ) =>
          current.map(
            (
              item,
            ) => ({
              ...item,

              is_read:
                true,

              read_at:
                item.read_at ??
                now,
            }),
          ),
      )
    }

  const handleNotificationClick =
    async (
      notification:
        CustomerNotificationRow,
    ) => {
      await markNotificationRead(
        notification,
      )

      if (
        notification.order_number
      ) {
        navigate(
          `/commande/${notification.order_number}`,
        )

        return
      }

      if (
        notification.action_url && /^\/(?![\/\\])/.test(notification.action_url)
      ) {
        navigate(
          notification.action_url,
        )
      }
    }

  const openReviewModal =
    (
      order:
        DigitalOrderRow,
    ) => {
      setReviewOrder(
        order,
      )

      setReviewRating(
        5,
      )

      setReviewComment(
        '',
      )

      setReviewError(
        null,
      )
    }

  const closeReviewModal =
    () => {
      if (
        isSubmittingReview
      ) {
        return
      }

      setReviewOrder(
        null,
      )

      setReviewRating(
        5,
      )

      setReviewComment(
        '',
      )

      setReviewError(
        null,
      )
    }

  const handleSubmitReview =
    async () => {
      if (
        !user ||
        !reviewOrder ||
        isSubmittingReview
      ) {
        return
      }

      setIsSubmittingReview(
        true,
      )

      setReviewError(
        null,
      )

      const now =
        new Date()
          .toISOString()

      const {
        error,
      } =
        await supabase
          .from(
            'digital_order_reviews',
          )
          .insert({
            order_id:
              reviewOrder.id,

            order_number:
              reviewOrder.order_number,

            user_id:
              user.id,

            rating:
              reviewRating,

            comment:
              reviewComment
                .trim() ||
              null,

            created_at:
              now,

            updated_at:
              now,
          })

      if (error) {
        console.error(
          'Unable to submit review:',
          error,
        )

        setReviewError(
          isArabic
            ? 'تعذر إرسال تقييمك. حاول مرة أخرى.'
            : "Impossible d'envoyer votre avis. Veuillez réessayer.",
        )

        setIsSubmittingReview(
          false,
        )

        return
      }

      const relatedNotifications =
        notifications.filter(
          (
            notification,
          ) =>
            notification.order_id ===
              reviewOrder.id &&
            notification.type ===
              'review_request' &&
            !notification.is_read,
        )

      if (
        relatedNotifications.length >
        0
      ) {
        await supabase
          .from(
            'customer_notifications',
          )
          .update({
            is_read:
              true,

            read_at:
              now,
          })
          .in(
            'id',
            relatedNotifications.map(
              (
                notification,
              ) =>
                notification.id,
            ),
          )
      }

      await Promise.all([
        loadReviews(
          user.id,
        ),

        loadNotifications(
          user.id,
        ),
      ])

      setIsSubmittingReview(
        false,
      )

      setReviewOrder(
        null,
      )

      setReviewRating(
        5,
      )

      setReviewComment(
        '',
      )

      setReviewError(
        null,
      )
    }

  const openStoreReviewModal =
    () => {
      if (
        pendingStoreReviewMilestone ===
        null
      ) {
        return
      }

      setStoreReviewRating(
        5,
      )

      setStoreReviewComment(
        '',
      )

      setStoreReviewError(
        null,
      )

      setStoreReviewOpen(
        true,
      )
    }

  const closeStoreReviewModal =
    () => {
      if (
        isSubmittingStoreReview
      ) {
        return
      }

      setStoreReviewOpen(
        false,
      )

      setStoreReviewRating(
        5,
      )

      setStoreReviewComment(
        '',
      )

      setStoreReviewError(
        null,
      )
    }

  const handleSubmitStoreReview =
    async () => {
      if (
        !user ||
        pendingStoreReviewMilestone ===
          null ||
        storeReviewRating <
          1 ||
        storeReviewRating >
          5 ||
        isSubmittingStoreReview
      ) {
        return
      }

      setIsSubmittingStoreReview(
        true,
      )

      setStoreReviewError(
        null,
      )

      const now =
        new Date()
          .toISOString()

      const {
        error,
      } =
        await supabase
          .from(
            'store_reviews',
          )
          .insert({
            user_id:
              user.id,

            milestone:
              pendingStoreReviewMilestone,

            completed_orders_count:
              completedOrdersCount,

            rating:
              storeReviewRating,

            comment:
              storeReviewComment
                .trim() ||
              null,

            created_at:
              now,

            updated_at:
              now,
          })

      if (error) {
        if (
          error.code ===
          '23505'
        ) {
          await loadStoreReviews(
            user.id,
          )

          setStoreReviewOpen(
            false,
          )

          setIsSubmittingStoreReview(
            false,
          )

          return
        }

        console.error(
          'Unable to submit store review:',
          error,
        )

        setStoreReviewError(
          isArabic
            ? 'تعذر إرسال تقييم المتجر. حاول مرة أخرى.'
            : "Impossible d'envoyer votre avis sur TEO STORE.",
        )

        setIsSubmittingStoreReview(
          false,
        )

        return
      }

      await loadStoreReviews(
        user.id,
      )

      setStoreReviewOpen(
        false,
      )

      setStoreReviewRating(
        5,
      )

      setStoreReviewComment(
        '',
      )

      setStoreReviewError(
        null,
      )

      setIsSubmittingStoreReview(
        false,
      )
    }

  const getStatusLabel =
    (
      value:
        string,
    ) => {
      const status =
        normalizeDigitalStatus(
          value,
        )

      const ar:
        Record<
          DigitalOrderStatus,
          string
        > = {
          payment_review:
            'جارٍ التحقق من الدفع',

          payment_partial:
            'مطلوب إكمال الدفع',

          payment_confirmed:
            'تم تأكيد الدفع',

          processing:
            'قيد التجهيز',

          fulfillment_sent:
            'تم إرسال الخدمة',

          disputed:
            'نزاع مفتوح',

          completed:
            'تم تأكيد الاستلام',

          cancelled:
            'تم إلغاء الطلب',

          refunded:
            'تم الاسترجاع',
        }

      const fr:
        Record<
          DigitalOrderStatus,
          string
        > = {
          payment_review:
            'Vérification du paiement',

          payment_partial:
            'Complément requis',

          payment_confirmed:
            'Paiement confirmé',

          processing:
            'En traitement',

          fulfillment_sent:
            'Service envoyé',

          disputed:
            'Litige ouvert',

          completed:
            'Commande terminée',

          cancelled:
            'Commande annulée',

          refunded:
            'Remboursée',
        }

      return isArabic
        ? ar[
            status
          ]
        : fr[
            status
          ]
    }

  const getStatusClasses =
    (
      value:
        string,
    ) => {
      const status =
        normalizeDigitalStatus(
          value,
        )

      if (
        status ===
        'payment_review'
      ) {
        return 'border-amber-100 bg-amber-50 text-amber-700'
      }

      if (
        status ===
        'payment_partial'
      ) {
        return 'border-orange-100 bg-orange-50 text-orange-700'
      }

      if (
        status ===
        'payment_confirmed'
      ) {
        return 'border-blue-100 bg-blue-50 text-blue-700'
      }

      if (
        status ===
        'processing'
      ) {
        return 'border-indigo-100 bg-indigo-50 text-indigo-700'
      }

      if (
        status ===
        'fulfillment_sent'
      ) {
        return 'border-violet-100 bg-violet-50 text-violet-700'
      }

      if (
        status ===
        'disputed'
      ) {
        return 'border-rose-200 bg-rose-50 text-rose-700'
      }

      if (
        status ===
        'completed'
      ) {
        return 'border-emerald-100 bg-emerald-50 text-emerald-700'
      }

      if (
        status ===
        'cancelled'
      ) {
        return 'border-rose-100 bg-rose-50 text-rose-700'
      }

      return 'border-slate-200 bg-slate-100 text-slate-600'
    }

  const getNotificationTitle =
    (
      notification:
        CustomerNotificationRow,
    ) => {
      if(notification.type==='tech_order')return isArabic?notification.tech_title_ar??notification.title:notification.title
      if (
        !isArabic
      ) {
        return notification.title
      }

      const translations:
        Record<
          string,
          string
        > = {
          payment_partial:
            'مطلوب إكمال الدفع',

          payment_confirmed:
            'تم تأكيد الدفع',

          processing:
            'طلبك قيد التجهيز',

          fulfillment_sent:
            'خدمتك جاهزة',

          dispute_open:
            'تم فتح النزاع',

          refunded:
            'تم استرجاع الطلب',

          review_request:
            'قيّم خدمتك',

          cancelled:
            'تم إلغاء الطلب',
        }

      return (
        translations[
          notification.type
        ] ??
        notification.title
      )
    }

  const getNotificationMessage =
    (
      notification:
        CustomerNotificationRow,
    ) => {
      if(notification.type==='tech_order')return isArabic?notification.tech_message_ar??notification.message:notification.message
      if (
        !isArabic
      ) {
        return notification.message
      }

      const translations:
        Record<
          string,
          string
        > = {
          payment_partial:
            'يحتاج طلبك إلى إكمال المبلغ المتبقي.',

          payment_confirmed:
            'تم التحقق من دفعتك بنجاح.',

          processing:
            'TEO STORE يقوم الآن بتجهيز خدمتك.',

          fulfillment_sent:
            'تم إرسال خدمتك. افتح الطلب لمراجعتها وتأكيد الاستلام.',

          dispute_open:
            'تم تسجيل النزاع وسيقوم TEO STORE بمراجعة المشكلة.',

          refunded:
            'تم تسجيل استرجاع طلبك.',

          review_request:
            'اكتمل طلبك. شاركنا تقييمك للخدمة.',

          cancelled:
            'تم إلغاء طلبك.',
        }

      return (
        translations[
          notification.type
        ] ??
        notification.message
      )
    }

  const formatDate =
    (
      value:
        string,
    ) => {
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
    }

  const formatAmount =
    (
      amount:
        number,

      currency:
        string,
    ) => {
      const normalized =
        new Intl.NumberFormat(
          'fr-FR-u-nu-latn',
          {
            numberingSystem:
              'latn',

            maximumFractionDigits:
              2,
          },
        ).format(
          Number(
            amount,
          ),
        )

      return formatCurrencyText(
        `${normalized} ${currency}`,
      )
    }

  const openSection =
    (
      section:
        ProfileSection,
    ) => {
      setActiveSection(section)
      const nextParams=new URLSearchParams(location.search)
      if(section==='home')nextParams.delete('section');else nextParams.set('section',section)
      if(nextParams.toString()!==new URLSearchParams(location.search).toString())navigate({pathname:location.pathname,search:nextParams.toString()},{replace:true})
      setPassword('')
      setPasswordConfirm('')
      setAccountNotice('')
      setPasswordOpen(false)
      setProfileNotice(null)
      setEditName(user?.fullName || '')
      setEditPhone(user?.phone || '')

      window.scrollTo({
        top:
          0,

        left:
          0,

        behavior:
          'smooth',
      })
    }

  const handleSignOut =
    async () => {
      const {
        error,
      } =
        await supabase.auth
          .signOut()

      if (error) {
        console.error(
          'Unable to sign out:',
          error,
        )

        return
      }

      navigate(
        '/connexion',
        {
          replace:
            true,
        },
      )
    }

  const handleRefresh =
    () => {
      if (
        !user ||
        isRefreshing
      ) {
        return
      }

      void loadAllCustomerData(
        user.id,
        true,
      )
    }

  if (
    isLoading
  ) {
    return (
      <main className="min-h-[60vh] bg-[#0b1220]">
        <Container>
          <div className="flex min-h-[60vh] items-center justify-center">
            <div className="text-center">
              <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-slate-200 border-t-blue-600" />

              <p className="mt-4 text-sm font-bold text-slate-500">
                {isArabic
                  ? 'جارٍ تحميل حسابك...'
                  : 'Chargement de votre compte...'}
              </p>
            </div>
          </div>
        </Container>
      </main>
    )
  }

  if (!user) {
    return <main className="mx-auto min-h-[45vh] max-w-md p-6" dir={isArabic?'rtl':'ltr'}><p role="alert">{errorMessage||(isArabic?'تعذر تحميل حسابك.':'Impossible de charger votre compte.')}</p><button type="button" className="mt-4 rounded-xl bg-blue-600 px-5 py-3 font-bold text-white" onClick={()=>setProfileAttempt(n=>n+1)}>{isArabic?'إعادة المحاولة':'Réessayer'}</button></main>
  }

  const firstLetter =
    user.fullName
      .trim()
      .charAt(
        0,
      )
      .toUpperCase() ||
    'T'

  const menu: {id: ProfileSection; icon: IconName; ar: string; fr: string}[] = [
    {id:'home',icon:'home',ar:'حسابي',fr:'Mon compte'},
    {id:'orders',icon:'orders',ar:'طلباتي',fr:'Mes commandes'},
    
    {id:'loyalty',icon:'star',ar:'نقاطي والإحالات',fr:'Points et parrainage'},
    {id:'notifications',icon:'bell',ar:'الإشعارات',fr:'Notifications'},
    {id:'support',icon:'support',ar:'مركز الدعم',fr:'Assistance'},
    {id:'account',icon:'user',ar:'معلوماتي الشخصية',fr:'Mon profil'},
  ]
  const sectionTitle = activeSection==='wallet'?(isArabic?'الأرصدة السابقة':'Anciens soldes'):menu.find(item => item.id === activeSection)?.[isArabic ? 'ar' : 'fr']

  const visibleOrders = orders.filter(order => (!orderFilter || order.status === orderFilter) && `${order.order_number} ${order.service_name} ${order.plan_label}`.toLowerCase().includes(orderSearch.trim().toLowerCase()))
  return (
    <main
      dir={
        isArabic
          ? 'rtl'
          : 'ltr'
      }
      className="teo-profile bg-[var(--color-bg)] pb-4 sm:pb-8"
    >
      <style>{`html[data-teo-theme="dark"] .teo-profile {background:#0b1220;color:#e2e8f0} html[data-teo-theme="dark"] .teo-profile .bg-white {background:#111c2e} html[data-teo-theme="dark"] .teo-profile .bg-slate-50,html[data-teo-theme="dark"] .teo-profile .bg-slate-100 {background:#1e293b} html[data-teo-theme="dark"] .teo-profile :is(.text-slate-950,.text-slate-900,.text-slate-800,.text-slate-700,.text-slate-600){color:#e2e8f0} html[data-teo-theme="dark"] .teo-profile :is(.text-slate-500,.text-slate-500){color:#aab8ca} html[data-teo-theme="dark"] .teo-profile :is(.border-slate-100,.border-slate-200,.border-slate-300){border-color:#334155} html[data-teo-theme="dark"] .teo-profile :is(.bg-blue-50,.bg-amber-50,.bg-rose-50,.bg-orange-50,.bg-emerald-50,.bg-violet-50,.bg-indigo-50,.bg-cyan-50,.bg-sky-50){background:#243247} html[data-teo-theme="dark"] .teo-profile :is(.text-blue-950,.text-blue-900,.text-blue-700,.text-amber-950,.text-amber-900,.text-amber-700,.text-rose-700,.text-orange-700,.text-emerald-700,.text-indigo-700,.text-violet-700){color:#dbeafe}`}</style>
      <AccountTitle title={sectionTitle} arabic={isArabic} home={activeSection==="home"} refreshing={isRefreshing} onBack={()=>openSection("home")} onRefresh={handleRefresh}/>

      <Container className="py-4 sm:py-6">
        <div className="teo-account-v2-layout">
          <AccountNavigation activeSection={activeSection} arabic={isArabic} unreadCount={unreadNotifications.length} onOpen={openSection} onSignOut={handleSignOut}/><div className="teo-account-v2-content min-w-0">
          {errorMessage && (
            <div className="mb-4 rounded-[18px] border border-rose-100 bg-rose-50 p-4">
              <p className="text-sm font-bold text-rose-700">
                {
                  errorMessage
                }
              </p>
            </div>
          )}

          {activeSection === 'home' && <AccountOverview user={user} firstLetter={firstLetter} arabic={isArabic} ordersCount={orders.length} completedCount={completedOrdersCount} unreadCount={unreadNotifications.length} onOpen={openSection} points={<CustomerPoints key={user.id} userId={user.id} compact onOpen={()=>openSection('loyalty')}/>} latest={orders[0] ? {orderNumber:orders[0].order_number,service:orders[0].service_name,plan:orders[0].plan_label,status:getStatusLabel(normalizeDigitalStatus(orders[0].status)),amount:formatAmount(orders[0].total_amount,orders[0].currency)} : undefined}/>}

          {activeSection ===
            'orders' && (
            <section className="teo-ap-compact-orders">
              <div className="mb-4 flex items-end justify-between gap-4">
                <div>
                  <p className="text-sm font-black text-slate-950">
                    {isArabic
                      ? 'جميع طلباتك'
                      : 'Toutes vos commandes'}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {isArabic
                      ? 'تابع الدفع والتجهيز والتسليم من هنا.'
                      : 'Suivez le paiement, la préparation et la livraison numérique de vos commandes.'}
                  </p>
                </div>

                <span
                  dir="ltr"
                  className="rounded-full bg-blue-50 px-3 py-1.5 text-sm font-black text-blue-700"
                >
                  {
                    orders.length
                  }
                </span>
              </div>

              {pendingStoreReviewMilestone !== null && <button type="button" onClick={openStoreReviewModal} className="mb-3 rounded-xl border border-blue-200 px-4 py-2 text-sm font-bold text-blue-600">{isArabic ? 'شارك رأيك في المتجر' : 'Donner mon avis sur TEO STORE'}</button>}
              <div className="mb-4 grid gap-2 sm:grid-cols-2"><input aria-label={isArabic ? 'بحث الطلبات' : 'Rechercher'} placeholder={isArabic ? 'بحث برقم الطلب أو الخدمة' : 'Rechercher une commande'} className="rounded-xl border border-slate-200 bg-white p-3 text-sm" value={orderSearch} onChange={e => setOrderSearch(e.target.value)}/><select aria-label={isArabic ? 'الحالة' : 'Statut'} className="rounded-xl border border-slate-200 bg-white p-3 text-sm" value={orderFilter} onChange={e => setOrderFilter(e.target.value)}><option value="">{isArabic ? 'كل الحالات' : 'Tous les statuts'}</option>{['payment_review','payment_partial','payment_confirmed','processing','fulfillment_sent','completed','disputed','cancelled','refunded'].map(status => <option key={status} value={status}>{getStatusLabel(status)}</option>)}</select></div>
              {visibleOrders.length > 0 ? (
                <div className="space-y-3">
                  {visibleOrders.map(
                    (
                      order,
                    ) => {
                      const status =
                        normalizeDigitalStatus(
                          order.status,
                        )

                      const needsReview =
                        status ===
                          'completed' &&
                        !reviewOrderIds.has(
                          order.id,
                        )

                      return (
                        <article
                          key={
                            order.id
                          }
                          className="overflow-hidden rounded-[22px] border border-slate-200 bg-white shadow-sm"
                        >
                          <div className="p-4 sm:p-5">
                            <div className="flex items-start justify-between gap-3">
                              <div className="min-w-0">
                                <p
                                  dir="ltr"
                                  className="text-left text-[11px] font-black text-blue-600"
                                >
                                  {
                                    order.order_number
                                  }
                                </p>

                                <h2 className="mt-2 truncate text-base font-black text-slate-950">
                                  {
                                    order.service_name
                                  }
                                </h2>

                                <p className="mt-1 text-xs text-slate-500">
                                  {
                                    order.plan_label
                                  }
                                </p>
                              </div>

                              <span
                                className={[
                                  'max-w-[48%] rounded-full border px-2.5 py-1.5 text-center text-[9px] font-black leading-4 sm:text-xs',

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

                            <div className="mt-4 grid grid-cols-2 gap-2 sm:grid-cols-3">
                              <div className="rounded-[14px] bg-slate-50 p-3">
                                <p className="text-[9px] font-black uppercase tracking-wide text-slate-500">
                                  {isArabic
                                    ? 'المبلغ'
                                    : 'Montant'}
                                </p>

                                <p
                                  dir="ltr"
                                  className="mt-1 text-left text-sm font-black text-slate-900"
                                >
                                  {formatAmount(
                                    order.total_amount,
                                    order.currency,
                                  )}
                                </p>
                              </div>

                              <div className="rounded-[14px] bg-slate-50 p-3">
                                <p className="text-[9px] font-black uppercase tracking-wide text-slate-500">
                                  {isArabic
                                    ? 'الدفع'
                                    : 'Paiement'}
                                </p>

                                <p className="mt-1 truncate text-sm font-black text-slate-900">
                                  {order.payment_method_name ??
                                    '—'}
                                </p>
                              </div>

                              <div className="col-span-2 rounded-[14px] bg-slate-50 p-3 sm:col-span-1">
                                <p className="text-[9px] font-black uppercase tracking-wide text-slate-500">
                                  {isArabic
                                    ? 'التاريخ'
                                    : 'Date'}
                                </p>

                                <p
                                  dir="ltr"
                                  className="mt-1 text-left text-xs font-bold text-slate-700"
                                >
                                  {formatDate(
                                    order.created_at,
                                  )}
                                </p>
                              </div>
                            </div>

                            {status ===
                              'payment_partial' &&
                              order.payment_issue_reason && (
                                <div className="mt-3 rounded-[14px] border border-orange-200 bg-orange-50 p-3 text-xs font-bold leading-5 text-orange-700">
                                  {
                                    order.payment_issue_reason
                                  }
                                </div>
                              )}

                            {needsReview && (
                              <button
                                type="button"
                                onClick={() =>
                                  openReviewModal(
                                    order,
                                  )
                                }
                                className="mt-3 flex h-10 w-full items-center justify-center rounded-xl border border-amber-200 bg-amber-50 text-xs font-black text-amber-700"
                              >
                                {isArabic
                                  ? 'قيّم هذه الخدمة'
                                  : 'Évaluer ce service'}
                              </button>
                            )}

                            <Link
                              to={`/commande/${order.order_number}`}
                              className="mt-3 flex h-11 w-full items-center justify-center rounded-[13px] bg-slate-950 px-4 text-sm font-black text-white"
                            >
                              {isArabic
                                ? 'فتح الطلب'
                                : 'Ouvrir la commande'}
                            </Link>
                          </div>
                        </article>
                      )
                    },
                  )}
                </div>
              ) : (
                <div className="rounded-[22px] border border-dashed border-slate-300 bg-white p-8 text-center">
                  <Icon
                    name="orders"
                    className="mx-auto h-8 w-8 text-slate-300"
                  />

                  <p className="mt-4 font-black text-slate-700">
                    {isArabic
                      ? 'لا توجد طلبات مطابقة'
                      : 'Aucune commande correspondante'}
                  </p>

                  <Link
                    to="/services-numeriques"
                    className="mt-5 inline-flex h-11 items-center justify-center rounded-xl bg-blue-600 px-5 text-sm font-black text-white"
                  >
                    {isArabic
                      ? 'استكشاف الخدمات'
                      : 'Explorer les services'}
                  </Link>
                </div>
              )}
            </section>
          )}

          {activeSection === 'notifications' && <NotificationCenter arabic={isArabic} notices={notifications} title={getNotificationTitle} message={getNotificationMessage} date={formatDate} onSelect={handleNotificationClick} onReadAll={markAllNotificationsRead} error={notificationSyncError} onRetry={()=>loadNotifications(user.id).catch(()=>{})}/>}

          {activeSection === 'account' && <AccountSettings key={user.id} user={user} firstLetter={firstLetter} arabic={isArabic} onOpenNotifications={()=>openSection('notifications')} personalForm={<form className="teo-ap-form" onSubmit={event => {event.preventDefault(); void savePersonalInfo()}}>
                  <label className="block text-sm font-semibold text-slate-700">{isArabic ? 'الاسم الكامل' : 'Nom complet'}<input autoComplete="name" maxLength={100} required value={editName} onChange={e => setEditName(e.target.value)} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"/></label>
                  <label className="block text-sm font-semibold text-slate-700">{isArabic ? 'البريد الإلكتروني' : 'Adresse e-mail'}<input dir="ltr" type="email" readOnly value={user.email} className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-100 px-3 py-2.5 text-sm text-slate-500"/></label>
                  <label className="block text-sm font-semibold text-slate-700">{isArabic ? 'رقم الهاتف للتواصل' : 'Téléphone de contact'}<input dir="ltr" type="tel" autoComplete="tel" maxLength={30} value={editPhone} onChange={e => setEditPhone(e.target.value)} placeholder="+222 XXXXXXXX" className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-sm text-slate-900"/></label>
                  <p className="text-xs text-slate-500">{isArabic ? 'رقم اختياري للتواصل والطلبات، وليس لتسجيل الدخول.' : 'Numéro facultatif pour vos commandes et le contact, pas pour la connexion.'}</p>
                  <button type="submit" disabled={profileSaving || saving || (editName === user.fullName && editPhone === user.phone)} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{profileSaving ? (isArabic ? 'جارٍ الحفظ…' : 'Enregistrement…') : (isArabic ? 'حفظ المعلومات' : 'Enregistrer les modifications')}</button>
                  {profileNotice && <p role="status" className={`text-sm ${profileNotice.ok ? 'text-emerald-700' : 'text-rose-700'}`}>{profileNotice.text}</p>}
                </form>} passwordPanel={<section className="teo-ap-security">
            <button type="button" aria-expanded={passwordOpen} aria-controls="teo-password-form" onClick={() => {setPasswordOpen(value => !value); setPassword(''); setPasswordConfirm(''); setAccountNotice('')}} disabled={saving} className="teo-ap-security-toggle"><AccountPasswordLabel arabic={isArabic} open={passwordOpen}/></button>
            {passwordOpen && <form id="teo-password-form" className="mt-4 space-y-3 border-t border-slate-100 pt-4" onSubmit={event => {event.preventDefault(); void changePassword()}}><label className="block text-sm">{isArabic ? 'كلمة المرور الجديدة' : 'Nouveau mot de passe'}<input className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3" type="password" autoComplete="new-password" minLength={12} required value={password} onChange={e => setPassword(e.target.value)}/></label><label className="block text-sm">{isArabic ? 'تأكيد كلمة المرور' : 'Confirmer le mot de passe'}<input className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 p-3" type="password" autoComplete="new-password" required value={passwordConfirm} onChange={e => setPasswordConfirm(e.target.value)}/></label><div className="flex flex-wrap gap-2"><button type="submit" disabled={saving || profileSaving} className="rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-bold text-white disabled:opacity-50">{isArabic ? 'حفظ كلمة المرور' : 'Enregistrer'}</button><button type="button" disabled={saving} onClick={() => {setPasswordOpen(false);setPassword('');setPasswordConfirm('');setAccountNotice('')}} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold">{isArabic ? 'إلغاء' : 'Annuler'}</button></div></form>}
            {accountNotice && <p role="status" className="mt-3 text-sm">{accountNotice}</p>}
          </section>} clubPanel={<TeoClubProfile key={user.id} arabic={isArabic} />}/>}

          {activeSection === 'wallet' && <CustomerWallet key={user.id}/>}
          {activeSection === 'orders' && <><Link to="/tech/commandes" className="tech-entry"><strong>TEO TECH</strong><span className="tech-entry-action">{isArabic?'طلبات الإلكترونيات':'Commandes électroniques'}</span></Link><CustomerServices key={'history-'+user.id} userId={user.id} mode="history"/></>}
          {activeSection === 'notifications' && <CustomerServices key={'prefs-'+user.id} userId={user.id} mode="preferences"/>}
          {activeSection === 'support' && <section className="rounded-2xl border border-slate-200 bg-white p-5"><h2 className="text-lg font-black">{isArabic ? 'مركز المساعدة والمحادثات' : 'Centre d’assistance et conversations'}</h2><p className="my-3 text-sm text-slate-500">{isArabic ? 'تواصل مع فريق الدعم داخل الموقع وتابع محادثاتك.' : 'Contactez notre équipe et suivez vos conversations sur le site.'}</p><Link className="inline-flex rounded-xl bg-blue-600 px-5 py-3 font-bold text-white" to="/assistance">{isArabic ? 'فتح مركز الدعم' : 'Ouvrir l’assistance'}</Link></section>}
          {(activeSection === 'loyalty' || activeSection === 'referral') && <div className="teo-loyalty-layout"><CustomerPoints key={user.id} userId={user.id}/><CustomerReferral key={user.id} userId={user.id}/><details className="teo-loyalty-card teo-legacy-card"><summary>{isArabic?'الأرصدة والمكافآت السابقة':'Anciens soldes et récompenses'}</summary>{(!loyaltySummary || Number(loyaltySummary.points_balance)>0) && <p className="teo-loyalty-muted">{loyaltySummary?(isArabic?'الرصيد السابق محفوظ: ':'Solde précédent conservé : ')+loyaltySummary.points_balance:(isArabic?'تعذر تحميل الرصيد السابق.':'Ancien solde indisponible.')}</p>}<button type="button" className="teo-legacy-link" onClick={()=>openSection('wallet')}>{isArabic?'عرض الأرصدة والمكافآت':'Consulter mes anciens soldes'}</button></details></div>}
          
        </div></div>
      </Container>

      {reviewOrder && (
        <div className="fixed inset-0 z-[150] flex items-end justify-center bg-slate-950/65 backdrop-blur-sm sm:items-center sm:p-4">
          <div className="max-h-[94dvh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 sm:max-w-lg sm:rounded-[28px]">
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="text-xs font-black uppercase text-amber-600">
                  TEO STORE
                </p>

                <h2 className="mt-2 text-xl font-black text-slate-950">
                  {isArabic
                    ? 'قيّم خدمتك'
                    : 'Évaluez votre service'}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {
                    reviewOrder.service_name
                  }
                  {' · '}
                  {
                    reviewOrder.plan_label
                  }
                </p>
              </div>

              <button
                type="button"
                onClick={
                  closeReviewModal
                }
                disabled={
                  isSubmittingReview
                }
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl font-black"
              >
                ×
              </button>
            </div>

            <div className="mt-6 rounded-[18px] bg-slate-50 p-5 text-center">
              <p className="text-sm font-black text-slate-700">
                {isArabic
                  ? 'اختر عدد النجوم'
                  : 'Choisissez votre note'}
              </p>

              <div
                dir="ltr"
                className="mt-4 flex justify-center gap-2"
              >
                {[
                  1,
                  2,
                  3,
                  4,
                  5,
                ].map(
                  (
                    star,
                  ) => (
                    <button
                      key={
                        star
                      }
                      type="button"
                      disabled={
                        isSubmittingReview
                      }
                      onClick={() =>
                        setReviewRating(
                          star,
                        )
                      }
                      className={
                        star <=
                        reviewRating
                          ? 'text-3xl text-amber-400'
                          : 'text-3xl text-slate-200'
                      }
                    >
                      ★
                    </button>
                  ),
                )}
              </div>

              <p
                dir="ltr"
                className="mt-3 font-black text-amber-600"
              >
                {
                  reviewRating
                }{' '}
                / 5
              </p>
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
              disabled={
                isSubmittingReview
              }
              placeholder={
                isArabic
                  ? 'شارك تجربتك مع هذه الخدمة...'
                  : 'Partagez votre expérience...'
              }
              className="mt-5 w-full resize-none rounded-[16px] border border-slate-200 bg-slate-50 p-4 text-sm outline-none"
            />

            {reviewError && (
              <p className="mt-3 text-sm font-bold text-rose-600">
                {
                  reviewError
                }
              </p>
            )}

            <div className="mt-5 grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={
                  closeReviewModal
                }
                disabled={
                  isSubmittingReview
                }
                className="h-12 rounded-xl border border-slate-200 font-black"
              >
                {isArabic
                  ? 'لاحقًا'
                  : 'Plus tard'}
              </button>

              <button
                type="button"
                onClick={() =>
                  void handleSubmitReview()
                }
                disabled={
                  isSubmittingReview
                }
                className="h-12 rounded-xl bg-amber-500 font-black text-white disabled:opacity-50"
              >
                {isSubmittingReview
                  ? isArabic
                    ? 'جارٍ الإرسال...'
                    : 'Envoi...'
                  : isArabic
                    ? 'إرسال التقييم'
                    : 'Envoyer'}
              </button>
            </div>
          </div>
        </div>
      )}

      {storeReviewOpen &&
        pendingStoreReviewMilestone !==
          null && (
          <div className="fixed inset-0 z-[160] flex items-end justify-center bg-slate-950/70 backdrop-blur-sm sm:items-center sm:p-4">
            <div className="max-h-[94dvh] w-full overflow-y-auto rounded-t-[28px] bg-white p-5 sm:max-w-lg sm:rounded-[28px]">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs font-black uppercase text-blue-600">
                    TEO STORE
                  </p>

                  <h2 className="mt-2 text-xl font-black text-slate-950">
                    {isArabic
                      ? 'قيّم تجربتك مع المتجر'
                      : 'Évaluez votre expérience'}
                  </h2>

                  <p className="mt-1 text-sm leading-6 text-slate-500">
                    {isArabic
                      ? `وصلت إلى ${pendingStoreReviewMilestone} طلبات مكتملة.`
                      : `Vous avez atteint ${pendingStoreReviewMilestone} commandes terminées.`}
                  </p>
                </div>

                <button
                  type="button"
                  onClick={
                    closeStoreReviewModal
                  }
                  disabled={
                    isSubmittingStoreReview
                  }
                  className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-xl font-black"
                >
                  ×
                </button>
              </div>

              <div className="mt-6 rounded-[18px] bg-blue-50 p-5 text-center">
                <p className="text-sm font-black text-slate-700">
                  {isArabic
                    ? 'كيف تقيّم TEO STORE؟'
                    : 'Comment évaluez-vous TEO STORE ?'}
                </p>

                <div
                  dir="ltr"
                  className="mt-4 flex justify-center gap-2"
                >
                  {[
                    1,
                    2,
                    3,
                    4,
                    5,
                  ].map(
                    (
                      star,
                    ) => (
                      <button
                        key={
                          star
                        }
                        type="button"
                        disabled={
                          isSubmittingStoreReview
                        }
                        onClick={() =>
                          setStoreReviewRating(
                            star,
                          )
                        }
                        className={
                          star <=
                          storeReviewRating
                            ? 'text-3xl text-amber-400'
                            : 'text-3xl text-slate-200'
                        }
                      >
                        ★
                      </button>
                    ),
                  )}
                </div>

                <p
                  dir="ltr"
                  className="mt-3 font-black text-blue-700"
                >
                  {
                    storeReviewRating
                  }{' '}
                  / 5
                </p>
              </div>

              <label className="mt-5 block">
                <span className="text-sm font-black text-slate-700">
                  {isArabic
                    ? 'تعليقك عن المتجر'
                    : 'Votre commentaire sur TEO STORE'}
                </span>

                <textarea
                  rows={
                    4
                  }
                  value={
                    storeReviewComment
                  }
                  onChange={(
                    event,
                  ) =>
                    setStoreReviewComment(
                      event.target.value,
                    )
                  }
                  disabled={
                    isSubmittingStoreReview
                  }
                  placeholder={
                    isArabic
                      ? 'ما رأيك في الخدمة والدفع والتسليم والدعم؟'
                      : 'Que pensez-vous du service, du paiement, de la livraison numérique et du support ?'
                  }
                  className="mt-2 w-full resize-none rounded-[16px] border border-slate-200 bg-slate-50 p-4 text-sm outline-none focus:border-blue-400 focus:bg-white"
                />
              </label>

              {storeReviewError && (
                <div className="mt-4 rounded-[14px] border border-rose-100 bg-rose-50 p-3">
                  <p className="text-sm font-bold text-rose-700">
                    {
                      storeReviewError
                    }
                  </p>
                </div>
              )}

              <div className="mt-6 grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={
                    closeStoreReviewModal
                  }
                  disabled={
                    isSubmittingStoreReview
                  }
                  className="h-12 rounded-[14px] border border-slate-200 text-sm font-black text-slate-700"
                >
                  {isArabic
                    ? 'لاحقًا'
                    : 'Plus tard'}
                </button>

                <button
                  type="button"
                  onClick={() =>
                    void handleSubmitStoreReview()
                  }
                  disabled={
                    isSubmittingStoreReview
                  }
                  className="h-12 rounded-[14px] bg-blue-600 text-sm font-black text-white disabled:opacity-50"
                >
                  {isSubmittingStoreReview
                    ? isArabic
                      ? 'جارٍ الإرسال...'
                      : 'Envoi...'
                    : isArabic
                      ? 'إرسال التقييم'
                      : 'Envoyer mon avis'}
                </button>
              </div>
            </div>
          </div>
        )}
    </main>
  )
}

export default ProfilePage