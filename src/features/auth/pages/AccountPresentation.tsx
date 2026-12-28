import { useState, type ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ArrowLeft, Bell, ChevronDown, ChevronRight, CircleHelp, ClipboardList, Globe2, Heart, House, LockKeyhole, LogOut, Pencil, RefreshCw, Settings2, Sparkles, Star, UserRound } from 'lucide-react'
import Container from '../../../components/layout/Container'
import { ThemePreference } from '../../../components/layout/ThemeSwitch'
import { useLanguage } from '../../../i18n/LanguageContext'
import './accountPresentation.css'

type Section = 'home'|'orders'|'notifications'|'account'|'support'|'loyalty'|'wallet'|'referral'|'subscriptions'
type Open = (section: Section) => void
type Identity = {fullName:string; email:string; phone:string}

export function AccountTitle({title,arabic,home,refreshing,onBack,onRefresh}:{title?:string;arabic:boolean;home:boolean;refreshing:boolean;onBack:()=>void;onRefresh:()=>void}) {
  return <div className="teo-ap-titlebar"><Container><div className="teo-ap-title-inner">
    <div className="teo-ap-title-start">{!home && <button type="button" className="teo-ap-icon-button teo-ap-back" onClick={onBack} aria-label={arabic?'العودة إلى حسابي':'Retour à mon compte'}><ArrowLeft size={19}/></button>}<h1>{title}</h1></div>
    <button type="button" className="teo-ap-icon-button" onClick={onRefresh} disabled={refreshing} aria-label={arabic?'تحديث الحساب':'Actualiser le compte'}><RefreshCw size={17} className={refreshing?'animate-spin':''}/></button>
  </div></Container></div>
}

type Entry = {section:Section; icon:typeof House; ar:string; fr:string}
const purchases:Entry[]=[{section:'orders',icon:ClipboardList,ar:'طلباتي',fr:'Mes commandes'}]
const benefits:Entry[]=[{section:'loyalty',icon:Star,ar:'النقاط والإحالات',fr:'Points et parrainage'}]
const account:Entry[]=[{section:'account',icon:UserRound,ar:'ملفي الشخصي',fr:'Mon profil'},{section:'notifications',icon:Bell,ar:'الإشعارات',fr:'Notifications'},{section:'support',icon:CircleHelp,ar:'المساعدة',fr:'Assistance'}]
function EntryContent({icon:Icon,children,count}:{icon:typeof House;children:ReactNode;count?:number}) {
  return <><span className="teo-ap-nav-icon"><Icon size={19} strokeWidth={1.8}/></span><span className="teo-ap-nav-label">{children}</span>{count!==undefined && count>0 && <span className="teo-ap-count" dir="ltr">{count>99?'99+':count}</span>}<ChevronRight size={16} className="teo-ap-chevron" aria-hidden="true"/></>
}
export function AccountNavigation({activeSection,arabic,unreadCount,onOpen,onSignOut}:{activeSection:Section;arabic:boolean;unreadCount:number;onOpen:Open;onSignOut:()=>void|Promise<void>}) {
  const active = activeSection==='wallet'||activeSection==='referral'?'loyalty':activeSection==='subscriptions'?'orders':activeSection
  const row = (entry:Entry) => <button key={entry.section} type="button" className="teo-ap-nav-row" aria-current={active===entry.section?'page':undefined} onClick={()=>{if(activeSection!==entry.section)onOpen(entry.section)}}><EntryContent icon={entry.icon} count={entry.section==='notifications'?unreadCount:undefined}>{arabic?entry.ar:entry.fr}</EntryContent></button>
  return <nav aria-label={arabic?'أقسام الحساب':'Navigation du compte'} className={'teo-ap-nav '+(activeSection==='home'?'teo-ap-nav-home':'teo-ap-nav-inner')}>
    <div className="teo-ap-desktop-home teo-ap-group">{row({section:'home',icon:House,ar:'حسابي',fr:'Mon compte'})}</div>
    <div className="teo-ap-nav-group"><h2>{arabic?'مشترياتي':'Mes achats'}</h2><div className="teo-ap-group">{purchases.map(row)}<Link to="/favoris" className="teo-ap-nav-row"><EntryContent icon={Heart}>{arabic?'المفضلة':'Mes favoris'}</EntryContent></Link></div></div>
    <div className="teo-ap-nav-group"><h2>{arabic?'مزاياي':'Mes avantages'}</h2><div className="teo-ap-group">{benefits.map(row)}</div></div>
    <div className="teo-ap-nav-group"><h2>{arabic?'الحساب والمساعدة':'Compte et assistance'}</h2><div className="teo-ap-group">{account.map(row)}</div></div>
    <button type="button" className="teo-ap-logout" onClick={()=>void onSignOut()}><LogOut size={18}/>{arabic?'تسجيل الخروج':'Déconnexion'}</button>
  </nav>
}
function IdentityCard({user,firstLetter,arabic,onEdit,children}:{user:Identity;firstLetter:string;arabic:boolean;onEdit?:()=>void;children?:ReactNode}) {
  return <section className="teo-ap-identity">
    <div className="teo-ap-person"><span className="teo-ap-avatar">{firstLetter}</span><div className="teo-ap-person-name"><h2>{user.fullName || (arabic?'حسابي':'Mon compte')}</h2><p dir="ltr" title={user.email}>{user.email}</p></div>{onEdit&&<button className="teo-ap-edit teo-ap-icon-button" type="button" onClick={onEdit} aria-label={arabic?'تعديل الملف الشخصي':'Modifier mon profil'}><Pencil size={17}/></button>}</div>{children}
  </section>
}
type Latest = {orderNumber:string;service:string;plan:string;status:string;amount:string}
export function AccountOverview({user,firstLetter,arabic,ordersCount,completedCount,unreadCount,onOpen,points,latest}:{user:Identity;firstLetter:string;arabic:boolean;ordersCount:number;completedCount:number;unreadCount:number;onOpen:Open;points:ReactNode;latest?:Latest}) {
  return <div className="teo-ap-overview">
    <IdentityCard user={user} firstLetter={firstLetter} arabic={arabic} onEdit={()=>onOpen('account')}><div className="teo-ap-stats">
      <button type="button" onClick={()=>onOpen('orders')}><strong>{ordersCount}</strong><span>{arabic?'طلباتي':'Commandes'}</span></button>
      <div><strong>{completedCount}</strong><span>{arabic?'مكتملة':'Terminées'}</span></div>
      <button type="button" onClick={()=>onOpen('notifications')}><strong>{unreadCount}</strong><span>{arabic?'غير مقروءة':'Non lues'}</span></button>
    </div></IdentityCard>
    <div className="teo-ap-points">{points}</div>
    {latest&&<section className="teo-ap-latest"><div className="teo-ap-latest-heading"><h2>{arabic?'آخر طلب':'Dernière commande'}</h2><button type="button" onClick={()=>onOpen('orders')}>{arabic?'الكل':'Voir tout'}<ChevronRight size={15} className="teo-ap-chevron"/></button></div><Link className="teo-ap-latest-link" to={`/commande/${latest.orderNumber}`}><span className="teo-ap-nav-icon"><ClipboardList size={20}/></span><div className="teo-ap-latest-name"><strong>{latest.service}</strong><span>{latest.plan}</span><span dir="ltr">{latest.orderNumber}</span></div><div className="teo-ap-latest-value"><strong>{latest.amount}</strong><span>{latest.status}</span></div><ChevronRight size={16} className="teo-ap-chevron"/></Link></section>}
  </div>
}
function Disclosure({icon:Icon,title,subtitle,children,lazy=false}:{icon:typeof House;title:string;subtitle?:string;children:ReactNode;lazy?:boolean}) {
  const [loaded,setLoaded] = useState(!lazy)
  return <details className="teo-ap-disclosure" onToggle={event=>{if(event.currentTarget.open)setLoaded(true)}}>
    <summary><span className="teo-ap-nav-icon"><Icon size={20} strokeWidth={1.8}/></span><span className="teo-ap-summary-label"><strong>{title}</strong>{subtitle&&<small>{subtitle}</small>}</span><ChevronDown size={18} className="teo-ap-caret"/></summary>
    {loaded&&<div className="teo-ap-disclosure-body">{children}</div>}
  </details>
}
export function AccountSettings({user,firstLetter,arabic,onOpenNotifications,personalForm,passwordPanel,clubPanel}:{user:Identity;firstLetter:string;arabic:boolean;onOpenNotifications:()=>void;personalForm:ReactNode;passwordPanel:ReactNode;clubPanel:ReactNode}) {
  const {language,setLanguage}=useLanguage()
  return <div className="teo-ap-settings">
    <IdentityCard user={user} firstLetter={firstLetter} arabic={arabic}/>
    <div className="teo-ap-settings-group">
      <Disclosure icon={UserRound} title={arabic?'المعلومات الشخصية':'Informations personnelles'} subtitle={arabic?'الاسم، البريد الإلكتروني والهاتف':'Nom, e-mail et téléphone'}>{personalForm}</Disclosure>
      {passwordPanel}
      <Disclosure icon={Settings2} title={arabic?'التفضيلات':'Préférences'} subtitle={arabic?'اللغة والمظهر والإشعارات':'Langue, apparence et notifications'}>
        <div className="teo-ap-preference"><h3><Globe2 size={18}/>{arabic?'اللغة':'Langue'}</h3><div className="teo-ap-choice" role="group" aria-label={arabic?'اللغة':'Langue'}><button type="button" aria-pressed={language==='fr'} onClick={()=>setLanguage('fr')}>Français</button><button type="button" aria-pressed={language==='ar'} onClick={()=>setLanguage('ar')}>العربية</button></div></div>
        <ThemePreference arabic={arabic}/>
        <button type="button" className="teo-ap-nav-row teo-ap-notification-link" onClick={onOpenNotifications}><EntryContent icon={Bell}>{arabic?'إعدادات الإشعارات':'Préférences de notification'}</EntryContent></button>
      </Disclosure>
      <Disclosure icon={Sparkles} title="TEO Club" subtitle={arabic?'معلومات وموافقات اختيارية':'Informations et consentements facultatifs'} lazy><div className="teo-ap-club-body">{clubPanel}</div></Disclosure>
    </div>
  </div>
}

export function AccountPasswordLabel({arabic,open}:{arabic:boolean;open:boolean}) {
  return <><span className="teo-ap-nav-icon"><LockKeyhole size={20} strokeWidth={1.8}/></span><span className="teo-ap-summary-label"><strong>{arabic?'الأمان':'Sécurité'}</strong><small>{arabic?'تغيير كلمة المرور':'Modifier le mot de passe'}</small></span><ChevronDown size={18} className={'teo-ap-caret '+(open?'teo-ap-caret-open':'')}/></>
}
