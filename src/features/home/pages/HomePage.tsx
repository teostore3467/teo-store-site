// TEO_DESKTOP_CATALOG_V1
import DesktopCatalog, { useDesktopStore } from './DesktopCatalog'
// TEO_TECH_V1
import { TechEntry } from '../../tech/tech'
import { useMemo, useLayoutEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { LayoutGrid, Brain, Gamepad2, Gift, Play, Palette, Cloud, Code, BookOpen, Shield, Users, BriefcaseBusiness, Monitor, Ellipsis, ChevronLeft, ChevronRight } from 'lucide-react'
import { useLanguage } from '../../../i18n/LanguageContext'
import { useLiveCatalog } from '../../digital-commerce/utils/useLiveCatalog'
import { categories, publicServices, serviceCategory, groupServices, familyMatches, popularFamilies, type ServiceFamily } from './premiumCatalog'
import FavoriteServiceCard from '../favorites/FavoriteServiceCard'
import ContinuousServiceRow from './ContinuousServiceRow'
import './premium.css'
import './categoryPresentation.css'
import {categoryAlias,subcategories,normalizeCategoryText,type Category} from './categoryTaxonomy'
const icons={ai:Brain,gaming:Gamepad2,'gift-cards':Gift,streaming:Play,social:Users,creative:Palette,productivity:BriefcaseBusiness,cloud:Cloud,development:Code,education:BookOpen,security:Shield,software:Monitor,other:Ellipsis}
const priority=['chatgpt','claude','gemini','capcut','kling','grok','pubg','free-fire','efootball','apple','playstation','steam','netflix','spotify','shahid']
const categoryOrder=['gaming','gift-cards','streaming','social','ai','creative','productivity','cloud','development','education','security','software','other']
const byPriority=(a:ServiceFamily,b:ServiceFamily)=>{const rank=(f:ServiceFamily)=>{const i=priority.indexOf(f.key.split(':')[1]);return i<0?99:i};return rank(a)-rank(b)}
export default function HomePage({browse=false}:{browse?:boolean}) {
 const teoDesktop=useDesktopStore()

 const {language}=useLanguage(), ar=language==='ar'
 const {catalog,loading,failed,retry}=useLiveCatalog()
 const [params,setParams]=useSearchParams()
 const query=params.get('q')?.trim()??''
 const raw=params.get('category')??'all'
 const category=categoryAlias(raw)
 const selected=category==='popular'||categories.some(c=>c[0]===category)?category:'all'
 const families=useMemo(()=>groupServices(publicServices(catalog)),[catalog])
 const filtered=useMemo(()=>families.filter(f=>familyMatches(f,query)),[families,query])
 const popular=useMemo(()=>popularFamilies(filtered),[filtered])
 const setCategory=(key:string)=>{if(key===selected&&!params.get('sub'))return;const next=new URLSearchParams(params);next.delete('sub');if(key==='all')next.delete('category');else next.set('category',key);setParams(next);window.scrollTo({top:0,behavior:'instant'})}
 const navRef=useRef<HTMLElement>(null)
 useLayoutEffect(()=>{const nav=navRef.current,active=nav?.querySelector<HTMLElement>('[aria-pressed="true"]');if(!nav||!active)return;const n=nav.getBoundingClientRect(),a=active.getBoundingClientRect();if(a.left<n.left||a.right>n.right)nav.scrollBy({left:a.left-n.left-(n.width-a.width)/2,behavior:'instant'})},[selected,families.length,ar])
 const setSub=(id:string)=>{const next=new URLSearchParams(params);if(id==='all')next.delete('sub');else next.set('sub',id);setParams(next)}

 const card=(f:ServiceFamily,i:number)=><FavoriteServiceCard key={f.key} family={f} eager={i<6}/>
 let loopRowIndex=0
 const section=(id:string,title:string,items:ServiceFamily[],limit:number)=>items.length>0&&<section className={'teo-premium-section '+(id==='popular'?'teo-premium-featured':'')} key={id} data-section={id}>{!browse&&selected==='all'&&!query?<ContinuousServiceRow items={items} renderCard={card} itemKey={f=>f.key} reverse={items.length>=3?loopRowIndex++%2===0:false} rtl={ar} label={title} action={selected==='all'&&!query&&<button type="button" onClick={()=>setCategory(id)} aria-label={(ar?'عرض الكل: ':'Voir tout : ')+title}>{ar?'عرض الكل':'Voir tout'}{ar?<ChevronLeft size={15}/>:<ChevronRight size={15}/>}</button>}/>:<><div className="teo-premium-section-title"><h2>{title}</h2>{selected==='all'&&!query&&<button type="button" onClick={()=>setCategory(id)} aria-label={(ar?'عرض الكل: ':'Voir tout : ')+title}>{ar?'عرض الكل':'Voir tout'}{ar?<ChevronLeft size={15}/>:<ChevronRight size={15}/>}</button>}</div><div className="teo-premium-grid">{items.slice(0,limit).map(card)}</div></>}</section>
 const popTitle=popular.marked?(ar?'الأكثر طلبًا':'Les plus demandés'):(ar?'الخدمات المميزة':'À découvrir')
 const ordered=[...categories].sort((a,b)=>categoryOrder.indexOf(a[0])-categoryOrder.indexOf(b[0]))
 const selectedCategory=categories.find(c=>c[0]===selected)
 const inCategory=(id:string)=>filtered.filter(f=>serviceCategory(f.primary)===id).sort(byPriority)
 const present=new Set(families.map(f=>serviceCategory(f.primary)))
 const selectedItems=selectedCategory?inCategory(selected):[]
 const subOptions=(subcategories[selected as Category]??[]).map(sub=>({
   ...sub,items:selectedItems.filter(f=>f.members.some(s=>sub.rx.test(normalizeCategoryText([s.slug,s.name,s.name_ar,s.name_fr,...s.groups.flatMap(g=>[g.name,g.name_ar,g.name_fr,...g.plans.flatMap(p=>[p.label,p.label_ar,p.label_fr])])].filter(Boolean).join(' ')))))
 })).filter(s=>s.items.length>0)
 const activeSub=subOptions.find(t=>t.id===params.get('sub'))
 const visibleCategory=activeSub?.items??selectedItems
 const showSub=subOptions.length>1||subOptions.some(t=>t.items.length<selectedItems.length)

 return <main dir={ar?'rtl':'ltr'} className={'teo-premium-home'+(browse?' teo-premium-browse':'')} aria-label={ar?'الخدمات الرقمية':'Services numériques'}>
 <nav ref={navRef} className="teo-premium-categories teo-category-nav-v2" aria-label={ar?'التصنيفات':'Catégories'}>
 <button type="button" aria-pressed={selected==='all'} onClick={()=>setCategory('all')}><LayoutGrid size={22}/><span>{ar?'الكل':'Tout'}</span></button>
 {categories.filter(([id])=>present.has(id)||selected===id||loading).map(([id,a,f,sa,sf])=>{const Icon=icons[id];return <button type="button" key={id} aria-pressed={selected===id} title={ar?a:f} onClick={()=>setCategory(id)}><Icon size={22}/><span>{ar?sa:sf}</span></button>})}
 </nav>
 {!browse&&!query&&selected==='all'&&<TechEntry/>}
 {query&&<div className="teo-premium-query"><strong>{ar?'نتائج البحث':'Résultats'} : <bdi>{query}</bdi></strong><button type="button" onClick={()=>{const next=new URLSearchParams(params);next.delete('q');setParams(next)}}>{ar?'مسح':'Effacer'}</button></div>}
 {teoDesktop&&!browse?<DesktopCatalog catalog={catalog} selected={selected} query={query} loading={loading} failed={failed} retry={retry} onCategory={setCategory}/>:failed&&families.length===0?<div className="teo-premium-empty" role="alert"><p>{ar?'تعذر تحميل الخدمات':'Impossible de charger les services'}</p><button type="button" onClick={()=>void retry()}>{ar?'إعادة المحاولة':'Réessayer'}</button></div>:loading&&families.length===0?<div className="teo-premium-grid teo-premium-skeletons" role="status" aria-label={ar?'جار التحميل':'Chargement'}>{Array.from({length:9},(_,i)=><div key={i}><div/><span/></div>)}</div>:<>
 {selected==='popular'?section('popular',popTitle,popular.items,Infinity):selectedCategory?<section className="teo-premium-section" data-section={selected} key={selected}>
 <div className="teo-category-heading"><h2>{ar?selectedCategory[1]:selectedCategory[2]}</h2><span>{visibleCategory.length} {ar?'خدمة':visibleCategory.length===1?'service':'services'}</span></div>
 {showSub&&<div className="teo-category-subfilters" role="group" aria-label={ar?'التصنيفات الفرعية':'Sous-catégories'}><button type="button" aria-pressed={!activeSub} onClick={()=>setSub('all')}>{ar?'الكل':'Tout'}</button>{subOptions.map(t=><button key={t.id} type="button" aria-pressed={activeSub?.id===t.id} onClick={()=>setSub(t.id)}>{ar?t.ar:t.fr}</button>)}</div>}
 <div key={activeSub?.id??'all'} className="teo-premium-grid teo-category-grid">{visibleCategory.map(card)}</div>
 </section>:<>
 {!browse&&!query&&section('popular',popTitle,popular.items,6)}
 <div className={'teo-premium-section-pairs'+(query?' teo-premium-search-sections':'')}>
 {ordered.map(([id,a,f])=>section(id,ar?a:f,inCategory(id),query||browse?Infinity:3))}
 </div>
 </>}
 {(!filtered.length||(selected==='popular'&&!popular.items.length)||(selectedCategory&&!inCategory(selected).length))&&<div className="teo-premium-empty"><LayoutGrid size={30}/><p>{ar?'لا توجد خدمات مطابقة حاليًا':'Aucun service disponible pour le moment'}</p>{query&&<Link to={'/demande-service?name='+encodeURIComponent(query.slice(0,100))}>{ar?'اطلب توفير الخدمة':'Demander ce service'}</Link>}{selected!=='all'&&<button type="button" onClick={()=>setCategory('all')}>{ar?'عرض كل الخدمات':'Voir tous les services'}</button>}</div>}
 </>}
 {browse&&!query&&selected==='all'&&<div className="teo-premium-empty"><Link to="/demande-service">{ar?'لم تجد الخدمة؟ اطلبها':'Un service introuvable ? Demandez-le'}</Link></div>}
 </main>
}
