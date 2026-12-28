// TEO_TECH_V1
import { useLanguage } from '../../../i18n/LanguageContext'
import {
  type CSSProperties,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react'
import {
  Link,
  Outlet,
  useLocation,
  useNavigate,
} from 'react-router-dom'
import {
  LayoutDashboard,
  ShoppingBag,
  CreditCard,
  Star,
  Boxes,
  Layers,
  Settings,
  LogOut,
  Headphones,
  Globe,
  Tag,
  Wallet,
  Truck,
  UserCircle,
  ChevronRight,
  ChevronLeft,
  Users,
} from 'lucide-react'
import { supabase } from '../../../lib/supabase'
import TeoAdminOrderBell from '../components/TeoAdminOrderBell'
import './AdminSimpleShell.css'

type AdminProfile = {
  email: string
  name: string
}

type NavigationItem = {
  label: string
  to: string
  matches?: string[]
  icon: typeof LayoutDashboard
  badge?: number
}

function AdminLayout() {
  const navigate = useNavigate()
  const location = useLocation()

  const { language, toggleLanguage } = useLanguage()
  const ar = language === 'ar'

  const t = (arabic: string, french: string) =>
    ar ? arabic : french

  const profileMenuRef = useRef<HTMLDivElement>(null)

  const [adminProfile, setAdminProfile] =
    useState<AdminProfile | null>(null)

  const [hasSession, setHasSession] = useState(false)
  const [supportUserId, setSupportUserId] = useState('')
  const [supportUnread, setSupportUnread] = useState({owner:'',count:0})
  const supportBadge = supportUnread.owner===supportUserId ? supportUnread.count : 0
  useEffect(()=>{
    if(!supportUserId)return
    let live=true, running=false, pending=false
    async function update(){
      if(!live)return
      if(running){pending=true;return}
      running=true
      try{
        const r=await supabase.from('teo_support_notifications').select('id',{count:'exact',head:true}).eq('user_id',supportUserId).eq('is_read',false)
        if(live&&!r.error)setSupportUnread({owner:supportUserId,count:r.count??0})
      }catch{/* Keep last successful count. */}
      finally{running=false;if(live&&pending){pending=false;void update()}}
    }
    const channel=supabase.channel('teo-admin-support-badge-'+supportUserId).on('postgres_changes',{event:'*',schema:'public',table:'teo_support_notifications',filter:'user_id=eq.'+supportUserId},()=>void update()).subscribe()
    const refresh=()=>void update()
    void update()
    const interval=window.setInterval(refresh,10000)
    window.addEventListener('teo-support-read',refresh)
    window.addEventListener('focus',refresh)
    return()=>{live=false;window.clearInterval(interval);window.removeEventListener('teo-support-read',refresh);window.removeEventListener('focus',refresh);void supabase.removeChannel(channel)}
  },[supportUserId])
  const [isLoggingOut, setIsLoggingOut] = useState(false)
  const [isProfileOpen, setIsProfileOpen] = useState(false)
  const [newReviewsCount, setNewReviewsCount] = useState(0)

  const [isOnline, setIsOnline] = useState(
    () => typeof navigator === 'undefined' || navigator.onLine,
  )

  const [dark, setDark] = useState(
    () => document.documentElement.dataset.teoTheme === 'dark',
  )

  const [branding, setBranding] = useState({
    name: 'TEO STORE',
    logo: '',
    darkLogo: '',
  })

  const [failedLogo, setFailedLogo] = useState('')

  const colors = {
    background: dark ? '#080f1c' : '#f4f7fb',
    surface: dark ? '#101827' : '#ffffff',
    soft: dark ? '#192334' : '#f1f5f9',
    border: dark ? '#293548' : '#e2e8f0',
    text: dark ? '#f1f5f9' : '#0f172a',
    muted: dark ? '#94a3b8' : '#64748b',
    active: dark ? '#172e55' : '#eff6ff',
    blue: dark ? '#93c5fd' : '#2563eb',
  }

  useEffect(() => {
    const sync = () => {
      setDark(
        document.documentElement.dataset.teoTheme === 'dark',
      )
    }

    const observer = new MutationObserver(sync)

    observer.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['data-teo-theme'],
    })

    sync()

    return () => observer.disconnect()
  }, [])

  const loadBranding = useCallback(async () => {
    const { data, error } = await supabase
      .from('app_settings')
      .select('setting_value')
      .eq('setting_key', 'store')
      .maybeSingle()

    if (error) return

    const value = data?.setting_value

    if (!value || typeof value !== 'object' || Array.isArray(value)) {
      return
    }

    const settings = value as Record<string, unknown>

    setBranding({
      name:
        typeof settings.storeName === 'string' &&
        settings.storeName.trim()
          ? settings.storeName.trim()
          : 'TEO STORE',

      logo:
        typeof settings.logoUrl === 'string'
          ? settings.logoUrl
          : '',

      darkLogo:
        typeof settings.logoDarkUrl === 'string'
          ? settings.logoDarkUrl
          : '',
    })
  }, [])

  useEffect(() => {
    void loadBranding()

    const channel = supabase
      .channel('admin-v5-branding')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'app_settings',
          filter: 'setting_key=eq.store',
        },
        () => void loadBranding(),
      )
      .subscribe()

    return () => {
      void supabase.removeChannel(channel)
    }
  }, [loadBranding])

  const loadNewReviewsCount = useCallback(async () => {
    try {
      const [store, digital] = await Promise.all([
        supabase
          .from('store_reviews')
          .select('id', { count: 'exact', head: true })
          .is('reviewed_at', null),

        supabase
          .from('digital_order_reviews')
          .select('id', { count: 'exact', head: true })
          .is('reviewed_at', null),
      ])

      if (store.error) console.error(store.error)
      if (digital.error) console.error(digital.error)

      if (!store.error && !digital.error) {
        setNewReviewsCount(
          (store.count ?? 0) + (digital.count ?? 0),
        )
      }
    } catch (error) {
      console.error('Admin reviews:', error)
    }
  }, [])

  useEffect(() => {
    let mounted = true

    const applyUser = (
      user:
        | {
            id?: string
            email?: string
            user_metadata?: Record<string, unknown>
          }
        | null
        | undefined,
    ) => {
      if (!mounted) return

      setHasSession(Boolean(user))
      setSupportUserId(user?.id||'')

      if (!user) {
        setAdminProfile(null)
        return
      }

      const email = user.email ?? ''
      const name = user.user_metadata?.full_name

      setAdminProfile({
        email,
        name:
          typeof name === 'string' && name.trim()
            ? name.trim()
            : email.split('@')[0] || 'Admin',
      })
    }

    void supabase.auth
      .getUser()
      .then(({ data }) => applyUser(data.user))
      .catch(console.error)

    const { data } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        applyUser(session?.user)
      },
    )

    return () => {
      mounted = false
      data.subscription.unsubscribe()
    }
  }, [])

  useEffect(() => {
    if (!hasSession) {
      setNewReviewsCount(0)
      return
    }

    const refresh = () => {
      void loadNewReviewsCount()
    }

    refresh()

    const channel = supabase
      .channel('admin-v5-reviews')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'store_reviews',
        },
        refresh,
      )
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'digital_order_reviews',
        },
        refresh,
      )
      .subscribe()

    const interval = window.setInterval(() => {
      if (document.visibilityState === 'visible') refresh()
    }, 15000)

    const visibility = () => {
      if (document.visibilityState === 'visible') refresh()
    }

    window.addEventListener('focus', refresh)
    document.addEventListener('visibilitychange', visibility)

    return () => {
      window.clearInterval(interval)
      window.removeEventListener('focus', refresh)
      document.removeEventListener('visibilitychange', visibility)
      void supabase.removeChannel(channel)
    }
  }, [hasSession, loadNewReviewsCount])

  useEffect(() => {
    const online = () => setIsOnline(true)
    const offline = () => setIsOnline(false)

    window.addEventListener('online', online)
    window.addEventListener('offline', offline)

    return () => {
      window.removeEventListener('online', online)
      window.removeEventListener('offline', offline)
    }
  }, [])

  useEffect(() => {
    setIsProfileOpen(false)

    if (hasSession) {
      void loadNewReviewsCount()
    }
  }, [location.pathname, location.search, hasSession, loadNewReviewsCount])

  useEffect(() => {
    const outside = (event: MouseEvent) => {
      if (
        profileMenuRef.current &&
        !profileMenuRef.current.contains(event.target as Node)
      ) {
        setIsProfileOpen(false)
      }
    }

    const escape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
            setIsProfileOpen(false)
      }
    }

    document.addEventListener('mousedown', outside)
    document.addEventListener('keydown', escape)

    return () => {
      document.removeEventListener('mousedown', outside)
      document.removeEventListener('keydown', escape)
    }
  }, [])

  const groups: {id:string;label:string;icon:typeof LayoutDashboard;links:NavigationItem[];badge?:number}[] = [
    {id:'home',label:t('الرئيسية','Accueil'),icon:LayoutDashboard,links:[
      {label:t('الرئيسية','Accueil'),to:'/admin',icon:LayoutDashboard},
    ]},
    {id:'sales',label:t('الطلبات','Commandes'),icon:ShoppingBag,links:[
      {label:t('الطلبات','Commandes'),to:'/admin/orders',icon:ShoppingBag},
      {label:t('المدفوعات','Paiements'),to:'/admin/payments',icon:CreditCard},
    ]},
    {id:'catalogue',label:t('الخدمات','Services'),icon:Layers,links:[
      {label:t('الخدمات','Services'),to:'/admin/services',icon:Layers},
      {label:'TEO TECH',to:'/admin/tech',icon:Boxes},
      {label:t('الباقات والأسعار','Forfaits'),to:'/admin/plans',icon:Tag},
      {label:t('المخزون','Stock'),to:'/admin/stock',icon:Boxes},
      {label:t('الموردون','Fournisseurs'),to:'/admin/suppliers',icon:Truck},
    ]},
    {id:'customers',label:t('الزبائن','Clients'),icon:Users,badge:supportBadge+newReviewsCount,links:[
      {label:t('الزبائن','Clients'),to:'/admin/pro?section=clients',icon:Users},
      {label:t('طلبات الخدمات','Demandes'),to:'/admin/service-requests',icon:Layers},
      {label:t('المحادثات','Messages'),to:'/admin/support',icon:Headphones,badge:supportBadge},
      {label:t('التقييمات','Avis'),to:'/admin/store-reviews',icon:Star,badge:newReviewsCount},
    ]},
    {id:'manage',label:t('الإعدادات','Paramètres'),icon:Settings,links:[
      {label:t('الإعدادات','Paramètres'),to:'/admin/settings',icon:Settings},
      {label:t('الكوبونات','Coupons'),to:'/admin/pro?section=coupons',icon:Tag},
      {label:t('العروض','Promotions'),to:'/admin/pro?section=promotions',icon:Tag},
      {label:t('المالية','Finance'),to:'/admin/pro?section=finance',icon:Wallet},
      {label:t('المحتوى','Contenu'),to:'/admin/footer',icon:Layers},
      {label:t('التحكم','Contrôle'),to:'/admin/pro?section=system',icon:Settings},
    ]},
  ]
  const rawSection=new URLSearchParams(location.search).get('section')
  const section=rawSection==='finance'||rawSection==='system'||rawSection==='clients'||rawSection==='coupons'?rawSection:'promotions'
  const matchesPath=(route:string)=>location.pathname===route||location.pathname.startsWith(route+'/')
  const isSelected=(item:NavigationItem)=>{
    if(item.to==='/admin')return location.pathname==='/admin'
    if(item.to.includes('?'))return location.pathname==='/admin/pro'&&('section='+section)===item.to.split('?')[1]
    return matchesPath(item.to)||Boolean(item.matches?.some(matchesPath))
  }
  const activeGroup=groups.find(group=>group.links.some(isSelected))
  const activeItem=activeGroup?.links.find(isSelected)
  const pageTitle=location.pathname==='/admin/plans'?t('الباقات والأسعار','Forfaits et tarifs'):
    location.pathname==='/admin/footer'?t('المحتوى والسياسات','Contenu et politiques'):
    activeItem?.label??t('لوحة الإدارة','Administration')
  const Arrow=ar?ChevronLeft:ChevronRight
  const badge=(count?:number)=>(count??0)>0?<span className="teo-simple-badge" dir="ltr">{(count??0)>99?'99+':count}</span>:null

  const profileInitial =
    adminProfile?.name.trim().charAt(0).toUpperCase() || 'A'

  const connectionLabel = !hasSession
    ? t('جلسة غير نشطة', 'Session inactive')
    : !isOnline
      ? t('غير متصل بالإنترنت', 'Hors ligne')
      : t('جلسة نشطة', 'Session active')

  const connectionColor = !hasSession
    ? '#ef4444'
    : !isOnline
      ? '#f59e0b'
      : '#22c55e'

  const activeLogo = dark
    ? branding.darkLogo || branding.logo
    : branding.logo

  const handleLogout = async () => {
    if (isLoggingOut) return

    setIsLoggingOut(true)

    try {
      const { error } = await supabase.auth.signOut()

      if (error) throw error

      setIsProfileOpen(false)
  
      navigate('/admin/login', { replace: true })
    } catch (error) {
      console.error('Logout failed:', error)

      window.alert(
        t(
          'تعذر تسجيل الخروج. حاول مجددًا.',
          'Déconnexion impossible. Veuillez réessayer.',
        ),
      )
    } finally {
      setIsLoggingOut(false)
    }
  }

  const identity = (
    <Link to="/admin" className="teo-simple-brand">
      <span className="teo-simple-logo">
        {activeLogo&&failedLogo!==activeLogo?<img src={activeLogo} alt="" onError={()=>setFailedLogo(activeLogo)}/>:<b>T</b>}
      </span>
      <span><strong>{branding.name}</strong><small>{t('لوحة التحكم','Administration')}</small></span>
    </Link>
  )
  const navigation = (mobile=false) => (
    <nav aria-label={t('أقسام الإدارة','Espaces de gestion')} className={mobile?'teo-simple-bottom':'teo-simple-nav'}>
      {groups.map(group=>{
        const Icon=group.icon,active=activeGroup?.id===group.id
        const selected=group.links.find(isSelected)
        return <Link key={group.id} to={selected?location.pathname+location.search:group.links[0].to}
          aria-current={active?'page':undefined} className="teo-simple-nav-link">
          <span className="teo-simple-nav-icon"><Icon size={21} strokeWidth={1.9}/>{mobile&&badge(group.badge)}</span>
          <span>{group.label}</span>{!mobile&&badge(group.badge)}
        </Link>
      })}
    </nav>
  )

  const profileAvatar = (
    <span className="relative flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-blue-600 text-sm font-black text-white">
      {profileInitial}
      <span
        className="absolute bottom-0 end-0 h-3 w-3 rounded-full border-2"
        style={{
          background: connectionColor,
          borderColor: colors.surface,
        }}
      />
    </span>
  )

  return (
    <div dir={ar?'rtl':'ltr'} className="teo-simple-shell" style={{
      '--shell-bg':colors.background,'--shell-surface':colors.surface,
      '--shell-soft':colors.soft,'--shell-line':colors.border,
      '--shell-ink':colors.text,'--shell-muted':colors.muted,
      '--shell-active':colors.active,'--shell-blue':colors.blue,
    } as CSSProperties}>
      <aside className="teo-simple-sidebar">
        {identity}
        {navigation()}
        <div className="teo-simple-sidebar-footer">
          <a href="/" target="_blank" rel="noopener noreferrer"><Globe size={19}/>{t('عرض المتجر','Voir la boutique')}<Arrow size={16}/></a>
        </div>
      </aside>
      <div className="teo-simple-content">
        <header className="teo-simple-header">
          <div className="teo-simple-heading">
            <Link to="/admin" className="teo-simple-mobile-logo" aria-label={t('الرئيسية','Accueil')}>{activeLogo&&failedLogo!==activeLogo?<img src={activeLogo} alt="" onError={()=>setFailedLogo(activeLogo)}/>:<b>T</b>}</Link>
            <h1>{pageTitle}</h1>
          </div>
          <div className="teo-simple-controls">
            {hasSession&&<TeoAdminOrderBell ar={ar} newReviewsCount={newReviewsCount}/>}
            <div ref={profileMenuRef} className="relative">
              <button type="button" className="teo-simple-profile-button" aria-label={t('حساب المدير','Compte administrateur')} aria-expanded={isProfileOpen} onClick={()=>setIsProfileOpen(v=>!v)}>{profileAvatar}</button>
              {isProfileOpen&&<div className="teo-simple-profile-menu">
                <div className="teo-simple-account">
                  {profileAvatar}<div><strong>{adminProfile?.name??t('المدير','Administrateur')}</strong><small dir="ltr">{adminProfile?.email??branding.name}</small><small style={{color:connectionColor}}>{connectionLabel}</small></div>
                </div>
                <button className="teo-simple-menu-row" type="button" onClick={toggleLanguage}><Globe size={19}/>{t('اللغة الفرنسية','Langue arabe')}<b>{ar?'FR':'AR'}</b></button>
                <Link className="teo-simple-menu-row" to="/admin/settings" onClick={()=>setIsProfileOpen(false)}><UserCircle size={19}/>{t('الإعدادات','Paramètres')}</Link>
                <a className="teo-simple-menu-row" href="/" target="_blank" rel="noopener noreferrer"><Globe size={19}/>{t('زيارة المتجر','Voir la boutique')}</a>
                <button type="button" className="teo-simple-menu-row teo-simple-logout" disabled={isLoggingOut} onClick={()=>void handleLogout()}><LogOut size={19}/>{isLoggingOut?t('جارٍ تسجيل الخروج…','Déconnexion…'):t('تسجيل الخروج','Déconnexion')}</button>
              </div>}
            </div>
          </div>
        </header>
        {!isOnline&&<p className="teo-simple-offline" role="alert">{t('انقطع الاتصال بالإنترنت','Connexion Internet interrompue')}</p>}
        <main className="teo-simple-main">
          {activeGroup&&activeGroup.links.length>1&&
            <nav className="teo-simple-subnav" aria-label={activeGroup.label}>
              {activeGroup.links.map(item=>{
                const Icon=item.icon
                return <Link key={item.to} to={item.to} aria-current={isSelected(item)?'page':undefined}><Icon size={17}/><span>{item.label}</span>{badge(item.badge)}</Link>
              })}
            </nav>}
          {!activeGroup&&<Link to="/admin" className="teo-simple-back">{t('العودة إلى الرئيسية','Retour à l’accueil')}</Link>}
          <Outlet/>
        </main>
      </div>
      {navigation(true)}
    </div>
  )
}

export default AdminLayout
