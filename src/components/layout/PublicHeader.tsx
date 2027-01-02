// TEO_TECH_V1
import { loadTechNotices, markTechNotices } from '../../features/tech/techNotices'
// TEO_FINAL_EXPERIENCE_V1
import NotificationCenter from '../customer/NotificationCenter'
import { useLiveCatalog } from '../../features/digital-commerce/utils/useLiveCatalog'
import ThemeSwitch, { ThemePreference } from './ThemeSwitch'
import { MessageCircle, UserRound, Package, Star, Heart, Bell, LogOut, Volume2, VolumeX } from 'lucide-react'
import useSupportAlerts, { playNotificationSound } from './useSupportAlerts'
import { ShoppingCart, Search, Home, LayoutGrid, UserPlus, Languages, ChevronLeft, ChevronRight } from 'lucide-react'
import HeaderDrawer from './HeaderDrawer'
import CartDrawer from './CartDrawer'
import './SideHeader.css'
import { useCart } from '../../features/digital-commerce/utils/cartStore'
import './CompactHeader.css'
import {
  lazy,
  Suspense,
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

import { publicServices, groupServices, familyMatches, familyHref } from '../../features/home/pages/premiumCatalog'
import { getLocalizedServiceName } from '../../features/digital-commerce/data/serviceCatalogTranslations'
import './PremiumNavigation.css'

import {
  useLanguage,
} from '../../i18n/LanguageContext'

import {
  supabase,
} from '../../lib/supabase'

import Container from './Container'
import { recordDiagnostic } from '../../lib/teoDiagnostics'

type CustomerUser = {
  id: string
  email?: string
  fullName?: string
}

type OrderNotification = {
  tech_title_ar?:string
  tech_message_ar?:string
  id: string
  order_number: string | null
  type: string
  title: string
  message: string
  action_url: string | null
  is_read: boolean
  created_at: string
}

type DrawerKind = 'menu' | 'account' | 'notifications' | 'chat' | 'cart'
const DrawerSupportCenter = lazy(() => import('../../features/support/SupportCenter'))

function PublicHeader() {
  const navigate = useNavigate()
  const { pathname, search, key: locationKey } = useLocation()
  const techPage = /^\/tech(?:\/|$)/.test(pathname)
  const [techCount,setTechCount]=useState(0)
  useEffect(()=>{const sync=()=>{try{const c=JSON.parse(localStorage.getItem('teo_tech_cart_v6')||'{}');const p=JSON.parse(localStorage.getItem('teo_tech_preview_cart_v7')||'[]');setTechCount(Object.values(c).reduce<number>((n,v)=>n+(typeof v==='number'&&v>0?v:0),0)+(Array.isArray(p)?p.reduce((n,x)=>n+(typeof x?.qty==='number'&&x.qty>0?x.qty:0),0):0))}catch{setTechCount(0)}};sync();window.addEventListener('teo-tech-cart-change',sync);window.addEventListener('storage',sync);return()=>{window.removeEventListener('teo-tech-cart-change',sync);window.removeEventListener('storage',sync)}},[techPage])
  const catalogPage = pathname === '/' || pathname.replace(/\/+$/, '') === '/services-numeriques'
  const favoritePage = pathname.replace(/\/+$/, '') === '/favoris'
  const showBottomNav = !/^\/services-numeriques\/[^/]+\/(?:offre|commande)(?:\/|$)/.test(pathname) && !/^\/(?:commande|panier\/commande)(?:\/|$)/.test(pathname)
  const accountPage = pathname.replace(/\/+$/, '') === '/profil'

  const {
    language,
    toggleLanguage,
  } = useLanguage()

  const isArabic =
    language === 'ar'

const toastTimerRef = useRef<number | null>(null)
  const notificationOwner = useRef<string | null>(null)
  const requestVersion = useRef(0)
  const knownIds = useRef<Set<string> | null>(null)
  const [
    currentUser,
    setCurrentUser,
  ] =
    useState<CustomerUser | null>(
      null,
    )

  const [
    authLoading,
    setAuthLoading,
  ] =
    useState(true)

  const [
    isLoggingOut,
    setIsLoggingOut,
  ] =
    useState(false)

  const [drawer, setDrawer] = useState<DrawerKind | null>(null)

  const [
    searchQuery,
    setSearchQuery,
  ] =
    useState('')

  const [
    isSearchOpen,
    setIsSearchOpen,
  ] =
    useState(false)

  useEffect(() => { setDrawer(null); setIsSearchOpen(false); setSearchQuery(new URLSearchParams(search).get('q') ?? '') }, [locationKey, search])
  useEffect(() => {
    const openCart = () => { setIsSearchOpen(false); if(techPage){setDrawer(null);navigate('/tech?cart=1')}else setDrawer('cart') }
    const openChat = () => { setIsSearchOpen(false); setDrawer('chat') }
    window.addEventListener('teo-open-cart',openCart)
    window.addEventListener('teo-open-chat',openChat)
    return () => { window.removeEventListener('teo-open-cart',openCart); window.removeEventListener('teo-open-chat',openChat) }
  }, [techPage,navigate])

  const [
    notifications,
    setNotifications,
  ] =
    useState<OrderNotification[]>(
      [],
    )

  const [
    notificationsLoading,
    setNotificationsLoading,
  ] =
    useState(false)

  const [liveToast, setLiveToast] = useState<OrderNotification | null>(null)
  const [notificationError, setNotificationError] = useState(false)

  // Public branding is controlled from ADMIN > Paramètres > Boutique.
  const [storeBranding, setStoreBranding] = useState({
    logoUrl: '',
    logoDarkUrl: '',
    storeName: 'TEO STORE',
  })

  useEffect(() => {
    let active = true
    const loadBranding = async () => {
      const { data, error } = await supabase
        .from('app_settings')
        .select('setting_value')
        .eq('setting_key', 'store')
        .maybeSingle()

      if (!active || error) return
      const value = data?.setting_value
      if (!value || typeof value !== 'object' || Array.isArray(value)) return
      const settings = value as Record<string, unknown>
      setStoreBranding({
        logoUrl: typeof settings.logoUrl === 'string' ? settings.logoUrl : '',
        logoDarkUrl: typeof settings.logoDarkUrl === 'string' ? settings.logoDarkUrl : '',
        storeName: typeof settings.storeName === 'string' && settings.storeName.trim()
          ? settings.storeName.trim() : 'TEO STORE',
      })
    }

    void loadBranding()
    const channel = supabase
      .channel('public-header-branding')
      .on('postgres_changes', {
        event: '*', schema: 'public', table: 'app_settings',
        filter: 'setting_key=eq.store',
      }, () => { void loadBranding() })
      .subscribe()

    const onFocus = () => { void loadBranding() }
    window.addEventListener('focus', onFocus)
    return () => {
      active = false
      window.removeEventListener('focus', onFocus)
      void supabase.removeChannel(channel)
    }
  }, [])

  const [darkBranding, setDarkBranding] = useState(() => document.documentElement.dataset.teoTheme === 'dark')
  useEffect(() => {
    const sync = () => setDarkBranding(document.documentElement.dataset.teoTheme === 'dark')
    const observer = new MutationObserver(sync)
    observer.observe(document.documentElement, { attributes: true, attributeFilter: ['data-teo-theme'] })
    sync()
    return () => observer.disconnect()
  }, [])
  const activeLogo = darkBranding ? (storeBranding.logoDarkUrl || storeBranding.logoUrl) : storeBranding.logoUrl
  const [failedLogo, setFailedLogo] = useState('')
  const brandLogo = (size: 'desktop' | 'mobile') => (
    <div className={`flex ${size === 'desktop' ? 'h-10 w-10' : 'h-8 w-8'} shrink-0 items-center justify-center`} style={{ background: 'transparent', border: 0, boxShadow: 'none' }}>
      {activeLogo && failedLogo !== activeLogo ? (
        <img key={activeLogo} src={activeLogo} alt={storeBranding.storeName}
          className="h-full w-full object-contain" loading="eager"
          style={{ background: 'transparent', border: 0, boxShadow: 'none' }}
          onError={() => setFailedLogo(activeLogo)} />
      ) : (
        <span className="text-2xl font-black" style={{ color: darkBranding ? '#ffffff' : '#1d4ed8' }}>T</span>
      )}
    </div>
  )

  const getStatusLabel = (n: OrderNotification) => {
    if(n.type==='tech_order')return isArabic?n.tech_title_ar??n.title:n.title
    const ar: Record<string, string> = {
      payment_partial: 'مطلوب إكمال الدفع', payment_confirmed: 'تم تأكيد الدفع',
      processing: 'طلبك قيد التجهيز', fulfillment_sent: 'خدمتك جاهزة',
      dispute_open: 'تم فتح النزاع', refunded: 'تم استرجاع الطلب',
      review_request: 'قيّم خدمتك', cancelled: 'تم إلغاء الطلب',
    }
    return isArabic ? ar[n.type] ?? n.title : n.title
  }
  const getMessage = (n: OrderNotification) => {
    if(n.type==='tech_order')return isArabic?n.tech_message_ar??n.message:n.message
    const ar: Record<string, string> = {
      payment_partial: 'يحتاج طلبك إلى إكمال المبلغ المتبقي.',
      payment_confirmed: 'تم التحقق من دفعتك بنجاح.', processing: 'طلبك قيد التجهيز.',
      fulfillment_sent: 'تم إرسال خدمتك. افتح الطلب لمراجعتها.',
      dispute_open: 'تم تسجيل النزاع.', refunded: 'تم تسجيل استرجاع طلبك.',
      review_request: 'اكتمل طلبك. شاركنا تقييمك.', cancelled: 'تم إلغاء طلبك.',
    }
    return isArabic ? ar[n.type] ?? n.message : n.message
  }
  const formatNotificationDate = (value: string) => new Date(value).toLocaleString(isArabic ? 'ar-MR-u-nu-latn' : 'fr-FR', {day:'2-digit',month:'2-digit',hour:'2-digit',minute:'2-digit'})
  const loadNotifications = useCallback(async (userId: string, showLoading = false) => {
    if (notificationOwner.current !== userId) return
    const version = ++requestVersion.current
    if (showLoading) setNotificationsLoading(true)
    const controller = new AbortController()
    const timeout = window.setTimeout(() => controller.abort(), 12000)
    let rows: OrderNotification[]
    try {
      const {data,error} = await supabase.from('customer_notifications')
        .select('id,order_number,type,title,message,action_url,is_read,created_at')
        .eq('user_id',userId).order('created_at',{ascending:false}).limit(60).abortSignal(controller.signal)
      if (notificationOwner.current !== userId || version !== requestVersion.current) return
      if (error) throw error
      const tech = await loadTechNotices(userId,controller.signal)
      if (notificationOwner.current !== userId || version !== requestVersion.current) return
      rows = [...((data ?? []) as OrderNotification[]),...tech].sort((a,b)=>Date.parse(b.created_at)-Date.parse(a.created_at))
      setNotificationError(false)
    } catch {
      if (notificationOwner.current === userId && version === requestVersion.current) {
        setNotificationError(true)
        recordDiagnostic('notifications')
      }
      return
    } finally {
      window.clearTimeout(timeout)
      if (notificationOwner.current === userId && version === requestVersion.current) setNotificationsLoading(false)
    }
    const fresh = knownIds.current ? rows.find(n => !n.is_read && !knownIds.current?.has(n.id)) : undefined
    knownIds.current = new Set(rows.map(n => n.id))
    setNotifications(rows)
    if (fresh) {
      playNotificationSound('order')
      setLiveToast(fresh)
      if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current)
      toastTimerRef.current = window.setTimeout(() => setLiveToast(null),5000)
    }
  }, [])

  useEffect(() => {
    let mounted = true

    const applyUser =
      (
        user:
          | {
              id: string
              email?:
                | string
                | null

              user_metadata?: {
                full_name?: unknown
              }
            }
          | null,
      ) => {
        if (!mounted) {
          return
        }

        if (!user) {
          setCurrentUser(
            null,
          )

          return
        }

        const metadataName =
          user.user_metadata
            ?.full_name

        setCurrentUser({
          id: user.id,

          email:
            user.email ??
            undefined,

          fullName:
            typeof metadataName ===
            'string'
              ? metadataName
              : undefined,
        })
      }

    const loadCurrentUser =
      async () => {
        const {
          data,
        } =
          await supabase.auth
            .getUser()

        if (!mounted) {
          return
        }

        applyUser(
          data.user,
        )

        setAuthLoading(
          false,
        )
      }

    void loadCurrentUser()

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
            applyUser(
              session?.user ??
                null,
            )

            setAuthLoading(
              false,
            )
          },
        )

    return () => {
      mounted = false

      authListener
        .subscription
        .unsubscribe()
    }
  }, [])

  const userId = currentUser?.id
  const [admin57,setAdmin57]=useState('')
  useEffect(()=>{
    let live=true
    if(userId)void supabase.rpc('is_admin').then(({data,error})=>{if(live)setAdmin57(!error&&data===true?userId:'')},()=>{})
    return ()=>{live=false}
  },[userId])
  const supportAlerts = useSupportAlerts(userId)
  const cartLines = useCart()
  useEffect(() => {
    notificationOwner.current = userId ?? null
    knownIds.current = null
    setNotifications([])
    setLiveToast(null)
    setNotificationError(false)
    setNotificationsLoading(false)
    if (!userId) return
    void loadNotifications(userId,true)
    let pending = false
    let queued = false
    let stopped = false
    const refresh = async () => {
      if (stopped || !navigator.onLine || document.visibilityState !== 'visible') return
      if (pending) { queued = true; return }
      pending = true
      try { await loadNotifications(userId) }
      finally {
        pending = false
        if (queued && !stopped) { queued = false; void refresh() }
      }
    }
    const onRefresh = () => { void refresh() }
    const channel = supabase.channel(`header-notifications-${userId}-${Date.now()}`)
      .on('postgres_changes',{event:'*',schema:'public',table:'customer_notifications',filter:`user_id=eq.${userId}`},onRefresh).subscribe()
    const timer = window.setInterval(onRefresh,8000)
    window.addEventListener('focus',onRefresh)
    window.addEventListener('online',onRefresh)
    document.addEventListener('visibilitychange',onRefresh)
    return () => {
      stopped = true
      notificationOwner.current = null
      ++requestVersion.current
      window.clearInterval(timer)
      window.removeEventListener('focus',onRefresh)
      window.removeEventListener('online',onRefresh)
      document.removeEventListener('visibilitychange',onRefresh)
      void supabase.removeChannel(channel)
    }
  },[userId,loadNotifications])

  useEffect(() => {
    const outside = (event: MouseEvent) => {
      if (!(event.target instanceof Element && event.target.closest('[data-teo-search]'))) setIsSearchOpen(false)
    }
    const escape = (event: KeyboardEvent) => { if (event.key === 'Escape') setIsSearchOpen(false) }
    document.addEventListener('mousedown',outside)
    document.addEventListener('keydown',escape)
    return () => {
      document.removeEventListener('mousedown',outside)
      document.removeEventListener('keydown',escape)
    }
  }, [])

  useEffect(() => {
    return () => {
      if (
        toastTimerRef.current
      ) {
        window.clearTimeout(
          toastTimerRef.current,
        )
      }
    }
  }, [])

  const unreadCount = notifications.filter(n => !n.is_read).length
  const markRead = async (id?: string) => {
    if (!userId) return
    if(id?.startsWith('tech:')){const {error}=await markTechNotices(userId,id);if(notificationOwner.current!==userId)return;if(error){setNotificationError(true);return}await loadNotifications(userId);return}
    let query = supabase.from('customer_notifications').update({is_read:true,read_at:new Date().toISOString()}).eq('user_id',userId).eq('is_read',false)
    if (id) query = query.eq('id',id)
    const {error} = await query
    const techError = !id?(await markTechNotices(userId)).error:null
    if (notificationOwner.current !== userId) return
    if (error||techError) { setNotificationError(true); return }
    await loadNotifications(userId)
  }
  const handleNotificationSelect = (n: OrderNotification) => {
    void markRead(n.id)
    setDrawer(null)
    setLiveToast(null)
    const url = n.order_number ? `/commande/${encodeURIComponent(n.order_number)}` : n.action_url
    navigate(url && /^\/(?![\/\\])/.test(url) ? url : '/profil?section=notifications')
  }
  const {catalog,loading:catalogLoading} = useLiveCatalog()
  const results = useMemo(() => groupServices(publicServices(catalog)).filter(family=>familyMatches(family,searchQuery)).slice(0,10),[searchQuery,catalog])

  const isAuthenticated =
    Boolean(
      currentUser,
    )

  const profileName =
    currentUser?.fullName
      ?.trim() ||
    currentUser?.email
      ?.split('@')[0] ||
    (isArabic
      ? 'حسابي'
      : 'Mon compte')

  const profileInitial =
    profileName
      .trim()
      .charAt(0)
      .toUpperCase() ||
    'T'

  const handleServiceSelect =
    (
      href: string,
    ) => {
      setSearchQuery(
        '',
      )

      setIsSearchOpen(
        false,
      )

      setDrawer(null)

      navigate(href, {state: catalogPage ? {teoCatalogBack:true}:undefined})
    }

  const handleSearchSubmit = () => {
    const q = searchQuery.trim()
    setIsSearchOpen(false)
    setDrawer(null)
    setSearchQuery('')
    navigate(q?`/services-numeriques?q=${encodeURIComponent(q)}`:'/services-numeriques')
  }

  const handleLogout =
    async () => {
      if (
        isLoggingOut
      ) {
        return
      }

      setIsLoggingOut(
        true,
      )

      setDrawer(null)

      setIsSearchOpen(
        false,
      )

      setDrawer(null)

      try {
        const {
          error,
        } =
          await supabase.auth
            .signOut()

        if (error) {
          console.error(
            'Customer logout failed:',
            error,
          )

          return
        }

        setCurrentUser(
          null,
        )

        navigate(
          '/',
          {
            replace: true,
          },
        )
      } finally {
        setIsLoggingOut(
          false,
        )
      }
    }

  const searchPlaceholder =
    isArabic
      ? 'ابحث عن اشتراك أو لعبة أو بطاقة…'
      : 'Rechercher un abonnement, un jeu, une carte…'

  const renderSearchResults =
    () => {
      const hasQuery =
        searchQuery
          .trim()
          .length > 0

      if (
        !isSearchOpen ||
        !hasQuery
      ) {
        return null
      }

      return (
        <div
          dir={
            isArabic
              ? 'rtl'
              : 'ltr'
          }
          className="absolute left-0 right-0 top-[calc(100%+8px)] z-[120] overflow-hidden rounded-[18px] border border-slate-200 bg-white shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          {(catalogLoading)&&<p className="p-3 text-xs">{isArabic?'جارٍ تحميل النتائج…':'Chargement des résultats…'}</p>}
          <div className="max-h-[50vh] overflow-y-auto p-2">
            {results.map(service=><button key={service.key} type="button" onClick={()=>handleServiceSelect(familyHref(service))} className="teo-premium-search-result"><Search size={15}/><span>{service.brand??getLocalizedServiceName(service.primary,language)}</span></button>)}
            {!results.length&&!catalogLoading&&<p className="p-4 text-sm">{isArabic?'لا توجد نتائج':'Aucun résultat'}</p>}
          </div>
          <button type="button" onClick={handleSearchSubmit} className="w-full border-t p-3 text-sm font-bold text-blue-600">{isArabic ? 'عرض جميع النتائج' : 'Voir tous les résultats'}</button>
        </div>
      )
    }

  const searchBox = (
    <div
      data-teo-search
      className="relative w-full"
    >
      <input
        value={
          searchQuery
        }
        onChange={(
          event,
        ) => {
          setSearchQuery(
            event.target.value,
          )

          setIsSearchOpen(
            true,
          )

          setDrawer(null)
        }}
        onFocus={() => {
          setIsSearchOpen(
            true,
          )

          setDrawer(null)
        }}
        onKeyDown={(
          event,
        ) => {
          if (
            event.key ===
            'Enter'
          ) {
            event.preventDefault()

            handleSearchSubmit()
          }
        }}
        type="search"
        aria-label={searchPlaceholder}
        placeholder={
          searchPlaceholder
        }
        className={[
          'h-12 w-full rounded-[15px] border border-slate-200 bg-slate-50 text-sm font-semibold text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-blue-300 focus:bg-white',
          isArabic
            ? 'pl-14 pr-4'
            : 'pl-4 pr-14',
        ].join(
          ' ',
        )}
      />

      <button
        type="button"
        onClick={
          handleSearchSubmit
        }
        className={[
          'absolute top-1/2 flex h-10 w-11 -translate-y-1/2 items-center justify-center rounded-[12px] bg-slate-950 text-white',
          isArabic
            ? 'left-1'
            : 'right-1',
        ].join(
          ' ',
        )}
        aria-label={
          isArabic
            ? 'بحث'
            : 'Rechercher'
        }
      >
        <svg
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          className="h-[18px] w-[18px]"
        >
          <circle
            cx="11"
            cy="11"
            r="7"
          />

          <path d="m20 20-3.5-3.5" />
        </svg>
      </button>

      {renderSearchResults()}
    </div>
  )

  // TEO_COMPACT_HEADER_V1
  // TEO_CART_CHAT_V1
  // TEO_SIDE_HEADER_V1
  // TEO_INTERFACE_V2
  const openDrawer = (next: DrawerKind) => {
    setIsSearchOpen(false)
    if(next==='cart'&&techPage){setDrawer(null);navigate('/tech?cart=1');return}
    setDrawer(next)
    if (next === 'notifications' && userId) void loadNotifications(userId)
  }
  const closeDrawer = () => setDrawer(null)
  const t = (ar: string, fr: string) => isArabic ? ar : fr
  const badge = (count: number) => count > 0 && <span className="teo-count" aria-hidden="true">{count > 99 ? '99+' : count}</span>
  const pill = (count: number) => count > 0 && <span className="teo-drawer-pill">{count > 99 ? '99+' : count}</span>
  const ChevronEnd = isArabic ? ChevronLeft : ChevronRight
  const menuLink = (Icon: typeof UserRound, href: string, label: string) => (
    <Link key={href} to={href} onClick={closeDrawer} className="teo-drawer-link"><Icon aria-hidden="true"/><span className="teo-drawer-label">{label}</span><ChevronEnd size={15} aria-hidden="true"/></Link>
  )
  const accountItems = [
    {Icon:UserRound,href:'/profil?section=account',ar:'ملفي الشخصي',fr:'Mon profil'},
    {Icon:Package,href:'/profil?section=orders',ar:'طلباتي',fr:'Mes commandes'},
    {Icon:Package,href:'/tech/commandes',ar:'طلبات TEO TECH',fr:'Commandes TEO TECH'},
    {Icon:Package,href:'/tech?devis=1&mine=1',ar:'طلبات التأكيد السابقة',fr:'Anciens devis TEO TECH'},
    // Subscription history is available from orders when records exist.
    {Icon:Star,href:'/profil?section=loyalty',ar:'نقاطي',fr:'Mes points'},
  ]
  const languageButton = <button type="button" className="teo-drawer-link" onClick={toggleLanguage}><Languages aria-hidden="true"/><span className="teo-drawer-label">{t('اللغة','Langue')}</span><strong>{isArabic?'FR':'AR'}</strong></button>
  const soundControls = <>
    <button type="button" className="teo-drawer-link" onClick={supportAlerts.toggleSound} aria-pressed={supportAlerts.soundEnabled}>{supportAlerts.soundEnabled?<Volume2/>:<VolumeX/>}<span className="teo-drawer-label">{t('صوت الإشعارات','Son des notifications')}</span><span className="teo-drawer-muted">{supportAlerts.soundEnabled?t('مفعّل','Activé'):t('متوقف','Désactivé')}</span></button>
    <button type="button" className="teo-drawer-link" disabled={supportAlerts.testResult==='playing'} onClick={()=>void supportAlerts.testSound()}><Volume2/><span className="teo-drawer-label">{t('اختبار الرنة','Tester la sonnerie')}</span></button>
    {supportAlerts.testResult==='ok'&&<p role="status" className="teo-drawer-muted px-3 pb-2">{t('تم تشغيل الرنة. إذا لم تسمعها تحقق من مستوى الصوت.','Sonnerie jouée. Si vous ne l’entendez pas, vérifiez le volume.')}</p>}
    {supportAlerts.testResult==='blocked'&&<p role="status" className="teo-drawer-muted px-3 pb-2">{t('تعذر تشغيل الرنة. اضغط الاختبار مجددًا وتحقق من إعدادات الصوت.','Sonnerie bloquée. Réessayez et vérifiez les réglages audio.')}</p>}
  </>
  const accountContent = <nav className="teo-drawer-list teo-account-list">
    {isAuthenticated?<><div className="teo-drawer-user">
      <span className="teo-user-avatar">{profileInitial}</span>
      <div className="min-w-0 flex-1"><strong>{profileName}</strong>{currentUser?.email&&<p dir="ltr" className="teo-drawer-muted">{currentUser.email}</p>}</div>
    </div>
    {userId&&admin57===userId&&menuLink(LayoutGrid,'/admin/tech',t('لوحة إدارة TEO TECH','Administration TEO TECH'))}
    {accountItems.map(({Icon,href,ar,fr})=>menuLink(Icon,href,t(ar,fr)))}
    <button type="button" className="teo-drawer-link" onClick={()=>openDrawer('notifications')}><Bell/><span className="teo-drawer-label">{t('الإشعارات','Notifications')}</span>{pill(unreadCount)}</button>
    <hr className="teo-drawer-rule"/>
    </>:<>{menuLink(UserRound,'/connexion',t('تسجيل الدخول','Connexion'))}{menuLink(UserPlus,'/inscription',t('إنشاء حساب','Créer un compte'))}<hr className="teo-drawer-rule"/></>}
    {menuLink(Home,'/',t('الرئيسية','Accueil'))}
    {menuLink(LayoutGrid,'/services-numeriques',t('الخدمات الرقمية','Services numériques'))}
    {menuLink(Package,'/tech','TEO TECH')}
    {menuLink(Heart,techPage?'/tech?favorites=1':'/favoris',t('المفضلة','Favoris'))}
    <button type="button" className="teo-drawer-link" onClick={()=>openDrawer('chat')}><MessageCircle/><span className="teo-drawer-label">{t('الدعم والمحادثات','Assistance & messages')}</span>{pill(supportAlerts.count)}</button>
    <hr className="teo-drawer-rule"/>
    {languageButton}
    {isAuthenticated&&soundControls}
    <ThemePreference arabic={isArabic}/>
    {isAuthenticated&&<><hr className="teo-drawer-rule"/><button type="button" className="teo-drawer-link teo-danger" disabled={isLoggingOut} onClick={()=>void handleLogout()}><LogOut/><span>{t('تسجيل الخروج','Déconnexion')}</span></button></>}
  </nav>
  const notificationsContent = <><div className="border-b p-2" style={{borderColor:'var(--color-border)'}}>{soundControls}</div><NotificationCenter compact arabic={isArabic} notices={notifications} title={getStatusLabel} message={getMessage} date={formatNotificationDate} onSelect={handleNotificationSelect} onReadAll={()=>markRead()} loading={notificationsLoading} error={notificationError} onRetry={()=>userId&&loadNotifications(userId)} onViewAll={()=>{closeDrawer();navigate('/profil?section=notifications')}}/></>
  const drawerTitle=drawer==='chat'?t('المحادثات','Messages'):drawer==='cart'?t('سلتي','Mon panier'):drawer==='account'?t('حسابي','Mon compte'):drawer==='notifications'?t('الإشعارات','Notifications'):t('القائمة','Menu')

  return (
    <div dir={isArabic?'rtl':'ltr'} className={accountPage?'relative z-[60] lg:sticky lg:top-0':'sticky top-0 z-[60]'}>
      <style>{`html[data-teo-theme="dark"] .teo-notification-toast{background:#111827;color:#e2e8f0;border-color:#334155}`}</style>
      {liveToast&&<button type="button" onClick={()=>handleNotificationSelect(liveToast)} className="teo-notification-toast fixed end-3 top-3 z-[300] w-[calc(100%-1.5rem)] max-w-[300px] rounded-2xl border border-blue-100 bg-white p-3 text-start shadow-xl"><strong className="text-sm">{getStatusLabel(liveToast)}</strong><p className="mt-1 text-xs">{getMessage(liveToast)}</p></button>}
      
      <header className="teo-themed-header teo-public-header teo-side-header teo-premium-header border-b" style={{backgroundColor:'var(--color-surface)',color:'var(--color-text)',borderColor:'var(--color-border)'}}>
        <Container>
          <div className="teo-header-row">
            <Link to="/" className="teo-brand" onClick={()=>{closeDrawer();setIsSearchOpen(false)}} aria-label={storeBranding.storeName}>
              {brandLogo('mobile')}<span className="teo-brand-label">{storeBranding.storeName}</span>
            </Link>
            <div className="teo-desktop-search">{searchBox}</div>
            <div className="teo-compact-bar">
              <button type="button" data-teo-search className={'teo-compact-control teo-mobile-search-trigger '+(catalogPage?'teo-catalog-search-hidden':'')} aria-label={t('بحث','Rechercher')} aria-expanded={isSearchOpen} onClick={()=>{
                if(isSearchOpen){setIsSearchOpen(false);return}
                setIsSearchOpen(true)
                window.setTimeout(()=>document.querySelector<HTMLInputElement>('.teo-mobile-search input')?.focus(),0)
              }}><Search aria-hidden="true"/></button>
              {isAuthenticated&&<button type="button" className="teo-compact-control teo-notice-header-button" onClick={()=>openDrawer('notifications')} aria-label={t('الإشعارات','Notifications')+': '+unreadCount} title={t('الإشعارات','Notifications')}><Bell aria-hidden="true"/>{badge(unreadCount)}</button>}<button type="button" className="teo-compact-control teo-premium-message" onClick={()=>openDrawer('chat')} aria-label={t('المحادثات','Messages')+': '+supportAlerts.count} title={t('المحادثات','Messages')}><MessageCircle aria-hidden="true"/>{badge(supportAlerts.count)}</button>
              <button type="button" className={'teo-compact-control'+(techPage?' tech-desktop-cart57':'')} onClick={()=>openDrawer('cart')} aria-label={t('السلة','Panier')+' '+(techPage?techCount:cartLines.length)}><ShoppingCart/>{badge(techPage?techCount:cartLines.length)}</button>
              <button type="button" className="teo-compact-control teo-premium-language" onClick={toggleLanguage} aria-label={t('تغيير اللغة','Changer la langue')}>{isArabic?'FR':'AR'}</button>
              <ThemeSwitch arabic={isArabic}/>
              <button type="button" data-teo-account-trigger className={'teo-compact-control '+(isAuthenticated?'teo-avatar':'')} disabled={authLoading} onClick={()=>openDrawer('account')} aria-label={t('القائمة والحساب','Menu et compte')} title={isAuthenticated?profileName:t('القائمة','Menu')}>{isAuthenticated?profileInitial:<UserRound aria-hidden="true"/>}</button>
            </div>
          </div>
          {(catalogPage||isSearchOpen)&&<div className="teo-mobile-search">{searchBox}</div>}
        </Container>
      </header>
      {showBottomNav&&<nav className="teo-premium-bottom-nav" aria-label={t('التنقل الرئيسي','Navigation principale')}>
       <Link to="/" aria-current={pathname==='/'?'page':undefined}><Home/><span>{t('الرئيسية','Accueil')}</span></Link>
       <Link to="/services-numeriques" aria-current={pathname.startsWith('/services-numeriques')?'page':undefined}><LayoutGrid/><span>{t('الخدمات','Services')}</span></Link>
       <button type="button" onClick={()=>openDrawer('cart')} aria-current={pathname==='/panier'||drawer==='cart'||techPage&&new URLSearchParams(search).get('cart')==='1'?'page':undefined}><ShoppingCart/>{badge(techPage?techCount:cartLines.length)}<span>{t('سلتي','Panier')}</span></button>
       <Link to={techPage?'/tech?favorites=1':'/favoris'} aria-current={favoritePage||techPage&&new URLSearchParams(search).get('favorites')==='1'?'page':undefined}><Heart/><span>{t('المفضلة','Favoris')}</span></Link>
       <Link to={isAuthenticated?'/profil':'/connexion'} onClick={closeDrawer} aria-current={accountPage?'page':undefined}><UserRound/><span>{t('حسابي','Compte')}</span></Link>
      </nav>}
      {drawer&&<HeaderDrawer key={drawer} kind={drawer} title={drawerTitle} arabic={isArabic} onClose={closeDrawer}>
        {drawer==='cart'?<CartDrawer uid={userId} onClose={closeDrawer}/>:
        drawer==='chat'?<Suspense fallback={<p className="teo-drawer-muted p-3">{t('جار التحميل…','Chargement…')}</p>}><DrawerSupportCenter embedded/></Suspense>:
        drawer==='notifications'&&isAuthenticated?notificationsContent:accountContent}
      </HeaderDrawer>}
    </div>
  )
}

export default PublicHeader
