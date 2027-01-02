import './checkout54.css'
import {sizeGroupsV21,isPhoneModelV21} from './techSizingV21'

import {seasonTitle56,SeasonBadgeV21,useSeasonV21,taggedV21} from './TechSeasonV21'
import {RatingSummaryV21,ProductReviewsV21} from './TechReviewsV21'
import './techV21.css'
import {normalizeWhatsApp,WhatsAppField} from './techContactV9'
import {CatalogHelp,SavedCart} from './TechTools37'
import {safeCheckout} from './commerce37'
import {catalogMatcher,distinctOptions} from './catalogV32'
import {useDeferredValue,useEffect,useMemo,useRef,useState} from 'react'
import {Link,useNavigate,useParams,useSearchParams} from 'react-router-dom'
import {ArrowLeft,Package,Search,ShoppingBag,Truck,Shirt,House,Plus,ShoppingCart,Minus,Trash2,ChevronRight,CheckCircle2,Heart,Star,SlidersHorizontal,UserRound,Baby,Smartphone} from 'lucide-react'
import {Asset,errorText,money,unitPrice,rpc,rpc2,TechLogin,uid,useTechLanguage,useTechUser,type Product,type Review} from './tech'
import './techV2.css'
import {TechQuotes} from './TechQuotes'
import {fetchPreviews,photosFor,estimatedPrice,PreviewPrice,PreviewDetail,ProductGallery,Variants,type Preview} from './TechCatalogV5'
import './techV4.css'
import './techV5.css'
import './techV6.css'
import './techV11.css'
import './techV12.css'
import './techV13.css'
import './techV15.css'
import {declaredPackCounts,hasPackLabel,packLabel} from './techPackV15'
import {departmentsV16,departmentOf,departmentLabel,subcategoryLabel,subcategoriesOf,matchesTaxonomy} from './techTaxonomyV16'
import './techV16.css'
import {type ShopV11,CampaignV11} from './TechDayV11'
import {supabase} from '../../lib/supabase'
type Cart=Record<string,number>
type PreviewLine={key:string;qty:number;size:string;color:string;request:string}
const previewKey='teo_tech_preview_cart_v7'
const readPreviewCart=():PreviewLine[]=>{try{const v=JSON.parse(localStorage.getItem(previewKey)||'[]');return Array.isArray(v)?v.filter(x=>x&&typeof x.key==='string'&&Number.isInteger(x.qty)&&x.qty>=1&&x.qty<=100&&typeof x.size==='string'&&typeof x.color==='string'&&typeof x.request==='string').slice(0,10):[]}catch{return []}}

type Schedule={retail:string;wholesale:string}
const key='teo_tech_cart_v6'
const readCart=():Cart=>{try{const s=localStorage.getItem(key);if(s){const c=JSON.parse(s);if(c&&typeof c==='object'&&!Array.isArray(c))return Object.fromEntries(Object.entries(c).filter(([id,q])=>typeof id==='string'&&Number.isInteger(q)&&Number(q)>0)) as Cart}return {}}catch{return {}}}
const categoryIcons={women:Shirt,men:UserRound,kids:Baby,home:House,electronics:Smartphone}
const dayLabel=(d:string,ar:boolean)=>new Intl.DateTimeFormat(ar?'ar-MR':'fr-FR',{day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}).format(new Date(d+'T00:00:00Z'))
const datePlus=(d:string,n:number)=>{const t=new Date(d+'T00:00:00Z');t.setUTCDate(t.getUTCDate()+n);return t.toISOString().slice(0,10)}
function Countdown({date,ar}:{date:string;ar:boolean}){const [now,setNow]=useState(Date.now());useEffect(()=>{const timer=window.setInterval(()=>setNow(Date.now()),1000);return()=>window.clearInterval(timer)},[]);const diff=Math.max(0,Math.floor((Date.parse(date+'T00:00:00Z')-now)/1000));const parts=[Math.floor(diff/86400),Math.floor(diff/3600)%24,Math.floor(diff/60)%60,diff%60];return <bdi className="tech-v4-countdown" aria-label={parts.join(':')} dir="ltr">{parts.map((n,i)=><span key={i}><b>{String(n).padStart(2,'0')}</b><small>{(ar?['يوم','ساعة','دقيقة','ثانية']:['J','H','MIN','SEC'])[i]}</small></span>)}</bdi>}

let cacheItems:Product[]|undefined,cachePreviews:Preview[]|undefined,cacheSchedule:Schedule|null=null,cacheShop:ShopV11|null=null,cacheOpen:boolean|undefined
let cacheAt=0
const timed=<T,>(p:PromiseLike<T>,ms=12000):Promise<T>=>new Promise((resolve,reject)=>{const timer=window.setTimeout(()=>reject(Error('TIMEOUT')),ms);Promise.resolve(p).then(v=>{window.clearTimeout(timer);resolve(v)},e=>{window.clearTimeout(timer);reject(e)})})
// TEO TECH V24
export default function TechStorePage(){
 const {ar,t}=useTechLanguage()
 const [state,setState]=useState<'checking'|'open'|'closed'|'maintenance'|'browse'|'admin'|'error'>('checking')
 const [retry,setRetry]=useState(0)
 useEffect(()=>{
  let live=true,seq=0
  const check=async()=>{
   const current=++seq
   try{
    const mode=await timed(rpc<string>('mode25'))
    const admin=(mode==='maintenance'||mode==='soon')&&await timed(rpc<boolean>('visible25'))
    const open=mode==='open'
    if(!live||current!==seq)return
    if(open!==true){cacheOpen=false;cacheItems=undefined;cachePreviews=undefined;cacheAt=0}
    setState(open?'open':mode==='browse'?'browse':admin?'admin':mode==='maintenance'?'maintenance':'closed')
   }catch{if(live&&current===seq)setState('error')}
  }
  const wake=()=>{if(!document.hidden)void check()}
  void check()
  const timer=window.setInterval(wake,20000)
  document.addEventListener('visibilitychange',wake)
  window.addEventListener('pageshow',wake)
  return()=>{live=false;window.clearInterval(timer);document.removeEventListener('visibilitychange',wake);window.removeEventListener('pageshow',wake)}
 },[retry])
 if(state==='open'||state==='browse'||state==='admin')return <OpenTechStoreV24 key={state} browse={import.meta.env.V27_PREVIEW||state!=='open'} admin={state==='admin'}/>
 return <main className="tech-page tech-v2 tech-v4 teo54" dir={ar?'rtl':'ltr'}>
 <section className="tech-coming" aria-live="polite"><div><Package size={42}/></div><strong>TEO TECH</strong>
 {state==='checking'?<p>{t('جار التحقق…','Vérification…')}</p>:state==='error'?<><p>{t('تعذر التحقق من حالة المتجر','État de la boutique indisponible')}</p><button className="tech-primary" onClick={()=>setRetry(v=>v+1)}>{t('إعادة المحاولة','Réessayer')}</button></>:state==='maintenance'?<h2>{t('القسم قيد الصيانة','Boutique en maintenance')}</h2>:<><h2>{t('قريبًا','Bientôt disponible')}</h2><p>{t('نجهّز القسم لاستقبال طلباتكم.','Nous préparons la boutique pour vos commandes.')}</p></>}
 <Link className="tech-primary" to="/">{t('العودة للرئيسية','Accueil')}</Link>
 <Link className="tech-secondary" to="/tech/commandes">{t('متابعة طلباتي السابقة','Suivre mes commandes')}</Link></section></main>
}
function OpenTechStoreV24({browse,admin}:{browse:boolean;admin:boolean}){
 const {ar,t}=useTechLanguage(),user=useTechUser(),navigate=useNavigate(),{productId}=useParams(),[params]=useSearchParams()
 const [items,setItems]=useState<Product[]>(()=>cacheItems??[]),[previews,setPreviews]=useState<Preview[]>(()=>cachePreviews??[]),[previewFailed,setPreviewFailed]=useState(false),[schedule,setSchedule]=useState<Schedule|null>(cacheSchedule),[enabled,setEnabled]=useState(cacheOpen??false),[loading,setLoading]=useState(cacheOpen===undefined||(!cacheItems&&!cachePreviews)),[failed,setFailed]=useState(false),[refresh,setRefresh]=useState(0)
 const [limit,setLimit]=useState(24)
 const season=useSeasonV21(),[seasonOnly,setSeasonOnly]=useState(false)
 useEffect(()=>{if(season==='off')setSeasonOnly(false)},[season])
 const [collection,setCollection]=useState('all')
 const [shop,setShop]=useState<ShopV11|null>(cacheShop)
 const [sizeFilter,setSizeFilter]=useState(''),[colorFilter,setColorFilter]=useState(''),[maxPrice,setMaxPrice]=useState(''),[filtersOpen,setFiltersOpen]=useState(false),[checkout,setCheckout]=useState(false)
 const [favorites,setFavorites]=useState<string[]>(()=>{try{const value=JSON.parse(localStorage.getItem('teo-tech-favorites-v11')||'[]');return Array.isArray(value)?value.filter((v:unknown)=>typeof v==='string'):[]}catch{return []}})
 const favorite=(id:string)=>setFavorites(v=>v.includes(id)?v.filter(x=>x!==id):[...v,id])
 useEffect(()=>{try{localStorage.setItem('teo-tech-favorites-v11',JSON.stringify(favorites))}catch{/* session only */}},[favorites])
 
 const [previewCart,setPreviewCart]=useState(readPreviewCart)
 const [category,setCategory]=useState('all'),[query,setQuery]=useState(''),[cart,setCart]=useState(readCart),[reviews,setReviews]=useState<Review[]>([]),[qty,setQty]=useState(1),[busy,setBusy]=useState(false),[err,setErr]=useState(''),[toast,setToast]=useState(''),[sort,setSort]=useState('default')
 const ship=useShip56(),{delivery,accepted,setAccepted}=ship
 
 const request=useRef(uid()),lastBody=useRef(''),lock=useRef(false)
 const favoritesOnly=params.get('favorites')==='1',isCart=params.get('cart')==='1',isQuote=params.get('devis')==='1',preview=previews.find(p=>p.key===params.get('article')),product=items.find(p=>p.id===productId),requestedQty=Number(params.get('quantite')??0)
 useEffect(()=>{if(productId||params.get('article'))window.scrollTo({top:0,behavior:'auto'})},[productId,params.get('article')])
 useEffect(()=>{setLimit(24)},[category,collection,query,sort,sizeFilter,colorFilter,maxPrice,favoritesOnly])
 useEffect(()=>{if(!isCart){setCheckout(false);setAccepted(false)}},[isCart])
 useEffect(()=>{if(favoritesOnly){clearFilters();window.scrollTo({top:0,behavior:'auto'})}},[favoritesOnly])
 const min=(p:Product)=>p.minimum_qty??1
 const name=(p:Product)=>ar?p.name_ar:p.name_fr
 const channel=(p:Product)=>p.sales_channel??(p.mode==='stock'?'stock':'retail')
 const channelName=(p:Product)=>p.mode==='preorder'?t('حسب الطلب','À la commande'):t('جاهز','En stock')
 const available=(p:Product)=>p.max_qty>=min(p)
 useEffect(()=>{
  let live=true,openReady=cacheOpen!==undefined,listReady=cachePreviews!==undefined||(!browse&&cacheItems!==undefined),success=0
  const ready=()=>{if(live&&openReady&&listReady)setLoading(false)}
  // On remount use the fresh in-memory result immediately; refresh in background otherwise.
  if(refresh===0&&cacheOpen!==undefined&&cacheItems&&cachePreviews&&Date.now()-cacheAt<30000){setLoading(false);return}
  setFailed(false);setPreviewFailed(false)
  const open=timed(rpc<boolean>('visible25')).then(v=>{if(!live)return;cacheOpen=v;setEnabled(v);openReady=true;ready()}).catch(()=>{if(live&&cacheOpen===undefined){setFailed(true);setLoading(false)}})
  const list=timed(rpc<Product[]>('catalog')).then(v=>{if(!live)return;cacheItems=(v??[]).filter(p=>p.mode==='preorder'&&matchesTaxonomy(p,'all')&&Array.isArray(p.images)&&p.images.length>=5);setItems(cacheItems);success++;if(!browse)listReady=true;ready()})
  const refs=timed(fetchPreviews()).then(v=>{if(!live)return;cachePreviews=(v??[]).filter(p=>matchesTaxonomy(p,'all'));setPreviews(cachePreviews);success++;listReady=true;ready()}).catch(e=>{if(live)setPreviewFailed(true);throw e})
  void Promise.allSettled([open,list,refs]).then(()=>{if(!live)return;if(success===2&&openReady)cacheAt=Date.now();if(!success&&!cacheItems&&!cachePreviews)setFailed(true);setLoading(false)})
  void timed(rpc2<Schedule>('schedule')).then(v=>{if(live){cacheSchedule=v;setSchedule(v)}}).catch(()=>{})
  void timed(supabase.rpc('teo_tech_shop_public_v11')).then(config=>{if(live&&!config.error&&config.data){cacheShop=config.data as ShopV11;setShop(cacheShop)}}).catch(()=>{})
  return()=>{live=false}
 },[refresh,browse])
 useEffect(()=>{const timer=window.setInterval(()=>{if(document.visibilityState==='visible')setRefresh(v=>v+1)},60000);return()=>window.clearInterval(timer)},[])
 useEffect(()=>{setQty(product&&Number.isInteger(requestedQty)&&requestedQty>=(product.minimum_qty??1)&&requestedQty<=product.max_qty?requestedQty:product?.minimum_qty??1);setErr('');setReviews([]);let live=true;if(productId)void rpc<Review[]>('public_reviews',{p_product:productId}).then(v=>{if(live)setReviews(v??[])}).catch(()=>{});return()=>{live=false}},[productId,product?.minimum_qty,product?.max_qty,requestedQty])
 useEffect(()=>{try{localStorage.setItem(key,JSON.stringify(cart));localStorage.setItem(previewKey,JSON.stringify(previewCart));window.dispatchEvent(new Event('teo-tech-cart-change'))}catch{/* session only */}},[cart,previewCart])
 useEffect(()=>{if(!toast)return;const timer=window.setTimeout(()=>setToast(''),2500);return()=>window.clearTimeout(timer)},[toast])
 const update=(id:string,q:number)=>{setCart(c=>{const n={...c};if(q<=0)delete n[id];else n[id]=q;return n});setAccepted(false);setErr('')}
 const add=(p:Product,n=min(p))=>{if(!available(p))return;update(p.id,Math.min(p.max_qty,Math.max(min(p),(cart[p.id]??0)+n)));setToast(t('تمت الإضافة إلى السلة','Ajouté au panier'))}
 const previewLines=previewCart.map(l=>({...l,p:previews.find(p=>p.key===l.key)}))
 const cartCount=Object.values(cart).reduce((a,b)=>a+b,0)+previewCart.reduce((sum,l)=>sum+l.qty,0)
 const editPreview=(id:string)=>setPreviewCart(c=>c.filter(l=>l.key!==id))
 const lines=Object.entries(cart).map(([id,q])=>({id,q,p:items.find(p=>p.id===id)}))

 const subtotal=lines.reduce((s,l)=>s+(l.p?unitPrice(l.p,l.q)*l.q:0),0)+previewLines.reduce((sum,l)=>sum+(l.p?estimatedPrice(l.p)??0:0)*l.qty,0),fee=ship.fee,total=Math.round((subtotal+fee)*100)/100

 // TEO CHECKOUT V23
 const cartSignature=JSON.stringify([user,cart,previewCart,delivery,total,enabled,browse,lines.map(l=>[l.id,l.p?.price_mru,l.p?.max_qty])])
 useEffect(()=>{setAccepted(false)},[cartSignature])
 const invalid=browse||(!lines.length&&!previewLines.length)||(lines.length>0&&!safeCheckout(lines,browse))||previewLines.some(l=>!l.p||!estimatedPrice(l.p)||l.p.size_required&&!l.size.trim()||!l.request||l.size.length>80)||lines.length+previewLines.length>50
 const submit=async(e:React.FormEvent)=>{e.preventDefault();if(browse||!checkout||!user||!enabled||!shop||!Number.isFinite(total)||total<=0||!accepted||!ship.valid||invalid||lock.current)return;const args={p_lines:[...lines.map(l=>({id:l.id,qty:l.q})).sort((a,b)=>a.id.localeCompare(b.id)),...previewLines.map(l=>({source:l.key,qty:l.qty,size:l.size}))],p_expected_total:total,...ship.args};const body=JSON.stringify(args);if(lastBody.current!==body){request.current=uid();lastBody.current=body}lock.current=true;setBusy(true);setErr('');try{
 if(await timed(rpc<boolean>('is_open'))!==true){setErr(t('القسم مغلق مؤقتًا','Boutique temporairement fermée'));return}
 const methodsCheck=await supabase.rpc('teo_tech_payment_options_v1')
 if(methodsCheck.error||!Array.isArray(methodsCheck.data)||!methodsCheck.data.some((m:{code?:string})=>m?.code)){setErr(t('تعذر توفير وسيلة دفع. لم ننشئ الطلب. حاول مجددًا.','Aucun moyen de paiement disponible. Commande non créée. Réessayez.'));return}
 const {data:id,error}=await supabase.rpc('teo_tech_cart_create_v56',{...args,p_request:request.current});if(error)throw error;if(!id)throw Error('ORDER_NOT_CREATED');try{localStorage.removeItem(key)}catch{/* session only */}setCart({});setPreviewCart([]);try{localStorage.removeItem(previewKey)}catch{};navigate('/tech/commande/'+id)}catch(e){setErr(errorText(e,ar));if(String((e as {message?:string})?.message??e).includes('PRICE_CHANGED')){setAccepted(false);setRefresh(v=>v+1)}}finally{lock.current=false;setBusy(false)}}
 const deferredQuery=useDeferredValue(query)
 const matches=useMemo(()=>catalogMatcher(deferredQuery),[deferredQuery])
 const favoriteIds=useMemo(()=>new Set(favorites),[favorites])
 const itemSize=(p:Product|Preview)=>(('id' in p?p.size_v7:p.size_v9)??'').trim()
 const itemColor=(p:Product|Preview)=>{
  const [a,f]='id' in p?[p.color_ar_v7,p.color_fr_v7]:[p.color_ar,p.color_fr]
  return ((ar?a:f)?.trim()||(ar?f:a)?.trim()||'')
 }
 const visibleItems=items,visiblePreviews=useMemo(()=>previews.filter(p=>estimatedPrice(p)!==null),[previews])
 const allOptions=useMemo(()=>[...visibleItems,...visiblePreviews],[visibleItems,visiblePreviews])
 const scopedOptions=useMemo(()=>allOptions.filter(p=>matchesTaxonomy(p,category,collection)),[allOptions,category,collection])
 const sizes=useMemo(()=>[...new Set(scopedOptions.map(itemSize).filter(Boolean))].sort(),[scopedOptions])
 const colors=useMemo(()=>[...new Set(scopedOptions.map(itemColor).filter(Boolean))].sort(),[scopedOptions,ar])
 const sections=useMemo(()=>new Set(allOptions.filter(p=>p.department_v16===category).map(p=>p.subcategory_v16)),[allOptions,category])
 const passes=(p:Product|Preview)=> (!sizeFilter||itemSize(p)===sizeFilter)&&(!colorFilter||itemColor(p)===colorFilter)&&(!maxPrice||('id' in p?Number(p.price_mru)<=Number(maxPrice):(estimatedPrice(p)??Infinity)<=Number(maxPrice)))&&(!favoritesOnly||favoriteIds.has('id' in p?p.id:p.key))
 const shown=useMemo(()=>items.filter(p=>matchesTaxonomy(p,category,collection)&&matches(p)),[items,category,collection,matches])
 const eta=(p:Product)=>{if(channel(p)==='retail')return <span>{t('حسب الطلب فقط · التوصيل من 4 إلى 16 يومًا بعد الشحن','Sur commande uniquement · Livraison de 4 à 16 jours après expédition')}</span>;const d=p.dispatch_on??(channel(p)==='retail'?schedule?.retail:channel(p)==='wholesale'?schedule?.wholesale:null);return d? <><span>{t('الإرسال المتوقع','Expédition prévue')} · {dayLabel(d,ar)}</span><span>{t('الوصول المتوقع','Arrivée estimée')} · {dayLabel(datePlus(d,channel(p)==='wholesale'?20:4),ar)} – {dayLabel(datePlus(d,channel(p)==='wholesale'?25:16),ar)}</span></>:<span>{t('التسليم التقديري','Délai estimé')} {p.delivery_days} {t('يوم','j')}</span>}
 const clearFilters=()=>{setSeasonOnly(false);setSizeFilter('');setColorFilter('');setMaxPrice('');setQuery('');setCategory('all');setCollection('all');setSort('default')}
 const filterCount=Number(!!sizeFilter)+Number(!!colorFilter)+Number(!!maxPrice)
 const goProducts=()=>document.getElementById('tech-products')?.scrollIntoView({behavior:'smooth',block:'start'})
 const featuredPreviews=useMemo(()=>distinctOptions(visiblePreviews,p=>p.variant_group_v9),[visiblePreviews])
 const matchingPreviews=useMemo(()=>visiblePreviews.filter(p=>matchesTaxonomy(p,category,collection)&&matches(p)),[visiblePreviews,category,collection,matches])
 const rankedRows=useMemo(()=>[...shown.filter(passes).map(p=>({kind:'product' as const,p,price:Number(p.price_mru)})),...matchingPreviews.filter(passes).map(p=>({kind:'preview' as const,p,price:estimatedPrice(p)}))].sort((a,b)=>{
  const priority=(x:typeof a)=>x.kind==='product'?(available(x.p)?3:2):1
  const ready=priority(b)-priority(a);if(ready)return ready;
  if(a.price===null)return b.price===null?0:1;if(b.price===null)return -1
  return sort==='price-up'?a.price-b.price:sort==='price-down'?b.price-a.price:sort==='popular'?(b.kind==='product'?b.p.sales_count??0:0)-(a.kind==='product'?a.p.sales_count??0:0):0
 }),[shown,matchingPreviews,sort,sizeFilter,colorFilter,maxPrice,favoritesOnly,favoriteIds,ar])

 const catalogRows=useMemo(()=>distinctOptions(rankedRows.filter(r=>!seasonOnly||taggedV21(r.p,season)),r=>r.p.variant_group_v9?r.kind+':'+r.p.variant_group_v9:null),[rankedRows,seasonOnly,season])
 const seasonRows=useMemo(()=>catalogRows.filter(r=>taggedV21(r.p,season)),[catalogRows,season])
 const onePerGroup=(rows:Product[])=>distinctOptions(rows,p=>p.variant_group_v9)
 const topSellers=onePerGroup(visibleItems.filter(p=>(p.sales_count??0)>0).sort((a,b)=>(b.sales_count??0)-(a.sales_count??0))).slice(0,8)
 const favoriteButton=(id:string)=><button type="button" className="tech11-heart" aria-pressed={favorites.includes(id)} aria-label={favorites.includes(id)?t('إزالة من المفضلة','Retirer des favoris'):t('إضافة للمفضلة','Ajouter aux favoris')} onClick={()=>favorite(id)}><Heart size={18} fill={favorites.includes(id)?'currentColor':'none'}/></button>
 const purchaseInfo=(p:Product)=><div className="tech11-meta"><span>{t('المباع','Vendus')} <b>{p.sales_count??0}</b></span>{!browse&&<span>{t('متاح للطلب','Disponibles')} <b>{p.stock??p.max_qty}</b></span>}{Number(p.review_count)>0&&<span><Star size={13} fill="currentColor"/> {p.rating} ({p.review_count})</span>}</div>
 const previewCard=(p:Preview)=><article key={'ref-'+p.key} className={'tech-card tech-v4-reference tech5-card tech12-preview'+(!photosFor(p).length?' tech12-no-photo':'')}>{favoriteButton(p.key)}<Link to={'/tech?article='+encodeURIComponent(p.key)}><div className="tech-cover"><Asset path={photosFor(p)[0]} fallbackPaths={photosFor(p).slice(1)} alt={ar?p.name_ar:p.name_fr}/><SeasonBadgeV21 product={p} season={season}/></div><div className="tech-card-body"><small className="tech9-order-kind">{t('حسب الطلب فقط · 4 إلى 16 يومًا','Sur commande · 4 à 16 jours')}</small><h3>{ar?p.name_ar:p.name_fr}</h3>{p.variant&&<small>{p.variant}</small>}<PreviewPrice p={p}/></div></Link><Link className="tech-secondary tech7-card-add" to={'/tech?article='+encodeURIComponent(p.key)}>{!browse&&estimatedPrice(p)?t('طلب مسبق','Précommander'):t('عرض المنتج','Voir le produit')}</Link></article>
 const productCard=(p:Product)=><article key={p.id} className={"tech-card"+(!available(p)?" tech15-sold":"")}>{favoriteButton(p.id)}<Link to={'/tech/produit/'+p.id}><div className="tech-cover"><Asset path={p.images[0]} fallbackPaths={p.images.slice(1)} alt={name(p)}/><SeasonBadgeV21 product={p} season={season}/>{!available(p)&&<span className="tech15-stock-badge">{t("نفدت الكمية","Épuisé")}</span>}</div><div className="tech-card-body"><small className="tech9-order-kind">{channelName(p)} · {t('4 إلى 16 يومًا','4 à 16 jours')}</small><h3>{name(p)}</h3><RatingSummaryV21 rating={p.rating} count={p.review_count} sold={p.sales_count}/><small>{p.variant}</small><strong className="tech-price"><bdi>{money(p.price_mru)}</bdi></strong>{p.promo_active&&<span className="tech11-sale">TEO DAY <s>{money(p.regular_price_mru??p.price_mru)}</s></span>}{purchaseInfo(p)}{!p.promo_active&&p.quantity_price_mru!=null&&<small className="tech6-tier">{t('10+ قطع','10+ unités')} · {money(p.quantity_price_mru)}</small>}</div></Link><Link className="tech-primary tech12-buy" to={'/tech/produit/'+p.id}>{browse?t('عرض المنتج','Voir le produit'):available(p)?t('شراء الآن','Acheter'):t('نفدت الكمية · التفاصيل','Épuisé · détails')}</Link></article>
 return <main className="tech-page tech-v2 tech-v4 teo54" dir={ar?'rtl':'ltr'}>
 <header className="tech-heading"><div><Link className="tech-back" to={productId||isCart||isQuote||preview||favoritesOnly?'/tech':'/'}><ArrowLeft size={17}/>{t('رجوع','Retour')}</Link><h1>TEO TECH</h1><p>{t('حسب الطلب فقط · التوصيل من 4 إلى 16 يومًا بعد الشحن','Sur commande uniquement · Livraison de 4 à 16 jours après expédition')}</p></div></header>

 {browse&&<p className="tech-panel" role="status">{admin?t('معاينة الإدارة · القسم مغلق للزوار','Aperçu administrateur · Boutique fermée'):t('تصفح فقط · الشراء والدفع متوقفان مؤقتًا','Consultation · Achats et paiements suspendus')}</p>}
 {!browse&&enabled&&shop?.enabled&&!isCart&&!isQuote&&!favoritesOnly&&<CampaignV11 shop={shop} eligible={items.filter(p=>p.promo_active&&available(p)).length} onBoundary={()=>setRefresh(v=>v+1)}/>}
 {toast&&<div className="tech-toast" role="status"><CheckCircle2 size={18}/>{toast}</div>}
 {loading?<div role="status" aria-label={t('جار التحميل…','Chargement…')} className="tech15-skeleton">{Array.from({length:8},(_,i)=><div key={i}/>)}</div>:failed?<div className="tech-panel tech-empty">{t('تعذر تحميل المتجر','Boutique indisponible')}<button className="tech-primary" onClick={()=>setRefresh(v=>v+1)}>{t('إعادة المحاولة','Réessayer')}</button></div>:browse&&isCart?<SavedCart lines={previewLines} change={(i,qty)=>setPreviewCart(old=>qty===0?old.filter((_,j)=>j!==i):old.map((v,j)=>j===i?{...v,qty}:v))}/>:browse&&isQuote?<Link className="tech-primary" to="/tech">{t('تصفح المنتجات','Voir les articles')}</Link>:isQuote?<TechQuotes user={user} enabled={enabled&&!browse} products={items} previews={[]} />:!enabled?<section className="tech-coming"><div><Package size={42}/></div><h2>{t('قريبًا','Bientôt disponible')}</h2><p>{t('نعمل على تجهيز المنتجات.','Nous préparons les produits.')}</p><Link to="/" className="tech-primary">{t('الخدمات الرقمية','Services numériques')}</Link><Link to="/tech?devis=1&mine=1" className="tech-secondary">{t('متابعة حجوزاتي','Suivre mes réservations')}</Link></section>:preview?<PreviewDetail key={preview.key} p={preview} previews={visiblePreviews} action={browse?<button className="tech-secondary" type="button" disabled={!previewCart.some(v=>v.key===preview.key)&&previewCart.length>=10} onClick={()=>{if(!previewCart.some(v=>v.key===preview.key))setPreviewCart(old=>old.length>=10||old.some(v=>v.key===preview.key)?old:[...old,{key:preview.key,qty:1,size:preview.size_v9??'',color:(ar?preview.color_ar:preview.color_fr)??'',request:''}]);navigate('/tech?cart=1')}}>{previewCart.some(v=>v.key===preview.key)?t('فتح السلة التقديرية','Voir le panier estimatif'):previewCart.length>=10?t('السلة ممتلئة (10)','Panier complet (10)'):t('حفظ في السلة التقديرية','Ajouter au panier estimatif')}</button>:<Preorder53 save={line=>{setPreviewCart(old=>[...old.filter(l=>l.key!==line.key),line]);setCheckout(false);navigate('/tech?cart=1')}} full={previewCart.length>=10&&!previewCart.some(l=>l.key===preview.key)} existing={previewCart.find(l=>l.key===preview.key)} key={preview.key} p={preview} user={user}/>}/>:params.has('article')?<section className="tech-panel tech-empty">{t('المنتج قيد التحميل أو غير متاح','Article en cours de chargement ou indisponible')}</section>:isCart?<section className="tech-cart-layout"><div className="tech-panel"><h2>{t('سلة TEO TECH','Panier TEO TECH')} ({cartCount})</h2>{previewLines.map(l=><article className="tech-cart-line" key={l.key}><div className="tech-mini-image">{l.p&&<Asset path={photosFor(l.p)[0]}/>}</div><div><Link to={'/tech?article='+encodeURIComponent(l.key)}><strong>{l.p?(ar?l.p.name_ar:l.p.name_fr):t('غير متاح','Indisponible')}</strong><small>{t('تعديل الخيارات','Modifier les options')}</small></Link><small>{[l.size,l.color].filter(Boolean).join(' · ')}</small>{l.p&&estimatedPrice(l.p)&&<bdi>{money((estimatedPrice(l.p)??0)*l.qty)}</bdi>}<div className="tech-qty">{[-1,1].map(d=><button type="button" key={d} disabled={busy||l.qty+d<1||l.qty+d>100} onClick={()=>setPreviewCart(old=>old.map(v=>v.key===l.key?{...v,qty:v.qty+d}:v))}>{d===1?'+':'−'}</button>)}<b>{l.qty}</b></div>{!l.request&&<small>{t('افتح المنتج وأكد الخيارات بإضافته مجددًا','Ouvrez la fiche et confirmez vos options en ajoutant à nouveau')}</small>}</div><button type="button" disabled={busy} aria-label={t('حذف','Retirer')} onClick={()=>editPreview(l.key)}><Trash2 size={16}/></button></article>)}{!cartCount?<div className="tech-empty"><ShoppingBag size={40}/><p>{t('سلة القسم فارغة.','Votre panier TEO TECH est vide.')}</p><Link className="tech-secondary" to="/tech?devis=1&mine=1">{t('متابعة الطلبات المسبقة','Suivre mes précommandes')}</Link><Link to="/tech" className="tech-primary">{t('تصفح المتجر','Explorer la boutique')}</Link></div>:lines.map(({id,q,p})=><article key={id} className="tech-cart-line"><div className="tech-mini-image"><Asset path={p?.images[0]}/></div><div><Link to={'/tech/produit/'+id}><strong>{p?name(p):t('منتج غير متاح','Produit indisponible')}</strong></Link>{p&&<><small>{[p.variant,p.size_v7,ar?p.color_ar_v7:p.color_fr_v7,channelName(p)].filter(Boolean).join(' · ')}</small><b>{money(unitPrice(p,q)*q)}</b><div className="tech12-cart-eta"><Truck size={15}/><div>{eta(p)}</div></div><div className="tech-qty"><button type="button" disabled={q<=min(p)} onClick={()=>update(id,q-1)}><Minus size={14}/></button><input aria-label={t('الكمية','Quantité')} type="number" min={min(p)} max={p.max_qty} value={q} onChange={e=>{const v=Number(e.target.value);if(Number.isInteger(v)&&v>0)update(id,v)}}/><button type="button" disabled={q>=p.max_qty} onClick={()=>update(id,q+1)}><Plus size={14}/></button></div>{(q<min(p)||q>p.max_qty)&&<small className="tech-error">{t('صحح الكمية','Ajustez la quantité')} ({min(p)}–{p.max_qty})</small>}</>}</div><button className="tech-secondary" aria-label={t('حذف','Retirer')} onClick={()=>update(id,0)}><Trash2 size={16}/></button></article>)}</div>{cartCount>0&&<form className="tech-panel tech-form" onSubmit={submit}><h2>{checkout?t('إتمام الشراء','Finaliser l’achat'):t('ملخص الشراء','Récapitulatif de l’achat')}</h2><div className="tech-total"><span>{t('المنتجات','Produits')}</span><b>{money(subtotal)}</b></div>{invalid&&<p role="alert">{t('راجع الخيارات أو احذف المنتج غير المتاح.','Vérifiez les options ou retirez les articles indisponibles.')}</p>}{checkout?<>{user===undefined?<p>…</p>:!user?<TechLogin/>:<><Ship56 ship={ship} total={total} disabled={busy}/>{err&&<p className="tech-error" role="alert">{err}</p>}<button className="tech-primary" disabled={busy||invalid||!shop||!enabled||!ship.valid}>{t('المتابعة إلى الدفع','Continuer vers le paiement')}</button><button type="button" className="tech-secondary" disabled={busy} onClick={()=>{setCheckout(false);setAccepted(false)}}>{t('العودة للسلة','Retour au panier')}</button></>}</>:<button type="button" className="tech-primary" disabled={invalid||!shop||busy} onClick={()=>setCheckout(true)}>{t('إتمام الشراء','Finaliser l’achat')}</button>}</form>}</section>:productId&&!product?<section className="tech-panel tech-empty">{t('هذا المنتج غير متاح','Produit indisponible')}<Link to="/tech">{t('جميع المنتجات','Tous les produits')}</Link></section>:product?<><div className="tech-product-detail"><ProductGallery key={product.id} images={product.images} name={name(product)}/><div className="tech-panel tech-product-info"><span className="tech-tag">{channelName(product)}</span><h2>{name(product)}</h2>{favoriteButton(product.id)}{purchaseInfo(product)}{product.promo_active&&<div className="tech11-sale">TEO DAY <s>{money(product.regular_price_mru??product.price_mru)}</s></div>}<Variants product={product} products={items}/><div className="tech7-availability"><span className="tech7-dot"/>{available(product)?t('الكمية المتاحة للطلب','Quantité disponible à la commande')+' : '+(product.stock??product.max_qty):t('نفدت الكمية','Épuisé')}</div><div className="tech7-desc"><h3>{t('الوصف','Description')}</h3><p>{ar?product.description_ar:product.description_fr}</p><p>{ar?product.specs_ar:product.specs_fr}</p></div><strong className="tech-price">{money(unitPrice(product,qty))} <small>{hasPackLabel(product.size_v7)||declaredPackCounts(product.name_ar).length?t('/ الخيار المحدد','/ option choisie'):t('/ قطعة','/ unité')}</small></strong>{!product.promo_active&&product.quantity_price_mru!=null&&<small className="tech6-tier">{t('خصم من 10 وحدات طلب','Remise dès 10 unités commandées')} · {money(product.quantity_price_mru)} / {t('وحدة طلب','unité commandée')}</small>}<div className="tech-eta"><Truck size={20}/><div>{eta(product)}</div></div>{!browse&&product.mode==='preorder'&&<div className="tech7-payment">{t('اختر وسيلة الدفع وأرفق لقطة التحويل.','Choisissez le paiement et joignez une capture du transfert.')}</div>}{browse?null:available(product)?<><label>{t('الكمية','Quantité')}{''}<input type="number" min={min(product)} max={product.max_qty} value={qty} onChange={e=>setQty(Number(e.target.value))}/></label><div className="tech-total"><span>{t('الإجمالي','Total produits')}</span><strong>{money(qty*unitPrice(product,qty))}</strong></div><div className="tech-row"><button className="tech-secondary" disabled={!Number.isInteger(qty)||qty<min(product)||qty>product.max_qty} onClick={()=>add(product,qty)}><ShoppingCart size={16}/>{t('أضف للسلة','Ajouter')}</button><button className="tech-primary" disabled={!Number.isInteger(qty)||qty<min(product)||qty>product.max_qty} onClick={()=>{update(product.id,qty);setCheckout(true);navigate('/tech?cart=1')}}>{t('تأكيد الطلب والدفع','Commander et payer')}</button></div></>:<div className="tech15-sold-notice" role="status"><Package size={24}/><div><strong>{t('نفدت الكمية','Stock épuisé')}</strong><small>{t('هذا الخيار غير متاح للطلب الآن. يمكنك اختيار خيار آخر متوفر.','Cette option est épuisée. Choisissez une autre option disponible.')}</small></div></div>}</div></div><section className="tech-panel"><h2>{t('الضمان','Garantie')}</h2><p className="tech-text">{ar?product.warranty_ar:product.warranty_fr}</p></section><ProductReviewsV21 key={product.id} reviews={reviews} rating={product.rating} count={product.review_count}/>{items.some(p=>p.id!==product.id&&departmentOf(p)===departmentOf(product))&&<section className="tech-panel"><h2>{t('منتجات مشابهة','Articles similaires')}</h2><div className="tech-grid">{items.filter(p=>p.id!==product.id&&departmentOf(p)===departmentOf(product)).slice(0,4).map(productCard)}</div></section>}</>:<>
 {!favoritesOnly&&<section className="tech-hero tech-v4-hero"><div className="tech-v4-hero-copy"><span className="tech-hero-brand">TEO TECH</span><h2>{t('عالم من الاختيارات','Tout un monde de choix')}</h2><p>{t('أزياء، مستلزمات الأطفال، المنزل والإلكترونيات.','Mode, articles pour enfants, maison et électronique.')}</p><button className="tech-primary" onClick={()=>{setCategory('all');setCollection('all');setQuery('');goProducts()}}>{t('تسوّق الآن','Découvrir')} <ChevronRight size={17}/></button></div></section>}
 {!favoritesOnly&&schedule&&items.some(available)&&<section className="tech-v4-dispatch" aria-label={t('مواعيد الشحن','Prochaines expéditions')}><div className="tech-v4-dispatch-title"><Truck size={20}/><strong>{t('الإرسال القادم','Prochaines expéditions')}</strong></div>{([{v:'retail',date:schedule.retail,Icon:ShoppingBag,title:t('موعد الإرسال المتوقع','Expédition prévue'),eta:t('4–16 يومًا','4–16 j')}] as const).map(({v,date,Icon,title,eta})=><button key={v} type="button" onClick={()=>{setCategory('all');setCollection('all');goProducts()}}><div className="tech-v4-dispatch-label"><Icon size={19}/><div><strong>{title}</strong><small>{dayLabel(date,ar)}</small></div></div><Countdown date={date} ar={ar}/><small>{eta} {t('بعد الشحن','après expédition')}</small></button>)}</section>}
 <CatalogHelp items={visiblePreviews} browse={browse}/><div className="tech5-search"><label className="tech-search"><Search size={20}/><input aria-label={t('بحث','Rechercher')} value={query} onChange={e=>setQuery(e.target.value)} placeholder={t('ابحث عن منتج…','Rechercher un produit…')} onKeyDown={e=>{if(e.key==='Enter')goProducts()}}/></label><button type="button" className="tech-primary" onClick={goProducts} aria-label={t('بحث','Rechercher')}><Search size={19}/></button></div>
 {!favoritesOnly&&<section className="tech-categories"><div className="tech-row"><h2>{t('الأقسام','Rayons')}</h2>{category!=='all'&&<button className="tech-secondary" type="button" onClick={()=>{clearFilters();goProducts()}}>{t('كل الأقسام','Tous les rayons')}</button>}</div><div className="tech16-department-grid" role="group" aria-label={t('الأقسام','Rayons')}>{departmentsV16.map(d=>{const Icon=categoryIcons[d.key as keyof typeof categoryIcons]??Package;return <button type="button" key={d.key} title={ar?d.ar:d.fr} aria-label={ar?d.ar:d.fr} aria-pressed={category===d.key} onClick={()=>{setSeasonOnly(false);setCategory(d.key);setCollection('all');setQuery('');setSizeFilter('');setColorFilter('');setMaxPrice('');goProducts()}}><span><Icon size={21} strokeWidth={1.9}/></span><strong>{ar?d.ar:d.fr}</strong></button>})}</div>
</section>}
 {!favoritesOnly&&category==='all'&&topSellers.length>0&&<section className="tech-panel"><h2>{t('الأكثر طلبًا','Les plus vendus')}</h2><div className="tech-grid">{topSellers.map(productCard)}</div></section>}
 {!favoritesOnly&&category==='all'&&!seasonOnly&&seasonRows.length>0&&<section><div className="tech21-season-hero" data-season={season}><h2>{seasonTitle56(season,ar)}</h2><button type="button" className="tech-secondary" onClick={()=>{setSeasonOnly(true);setLimit(24);goProducts()}}>{t('عرض الجميع','Tout voir')}</button></div><div className="tech-grid">{seasonRows.slice(0,8).map(r=>r.kind==='product'?productCard(r.p):previewCard(r.p))}</div></section>}
 {!favoritesOnly&&category==='all'&&!seasonOnly&&(items.length>0||featuredPreviews.length>0)&&<section className="tech-v4-featured"><div className="tech-row"><h2>{t('اختياراتنا لك','Notre sélection')}</h2><button className="tech-v4-link" onClick={()=>{setCategory('all');setCollection('all');goProducts()}}>{t('عرض الجميع','Tout voir')} <ChevronRight size={16}/></button></div><div className="tech-grid tech-v4-feature-grid">{[...visibleItems.slice(0,4).map(p=>productCard(p)),...featuredPreviews.slice(0,Math.max(0,4-visibleItems.length)).map(p=>previewCard(p))]}</div></section>}

 <section id="tech-products" className="tech-catalog-controls tech12-controls">{seasonOnly&&<button type="button" className="tech-secondary" onClick={()=>setSeasonOnly(false)}>{t('عرض كل المنتجات','Tous les articles')}</button>}{category!=='all'&&<div className="tech16-subnav" role="group" aria-label={t('الفئات الفرعية','Sous-catégories')}><button type="button" className="tech-secondary" aria-pressed={collection==='all'} onClick={()=>{setCollection('all');setSizeFilter('');setColorFilter('');goProducts()}}>{t('الكل','Tout')}</button>{subcategoriesOf(category).filter(([k])=>sections.has(k)).map(([k,fr,arabic])=><button type="button" className="tech-secondary" key={k} aria-pressed={collection===k} onClick={()=>{setCollection(k);setSizeFilter('');setColorFilter('');goProducts()}}>{ar?arabic:fr}</button>)}</div>}<div className="tech-row"><h2>{favoritesOnly?t('منتجاتي المفضلة','Mes favoris'):category==='all'?t('المنتجات','Produits'):collection==='all'?departmentLabel(category,ar):departmentLabel(category,ar)+' · '+subcategoryLabel(category,collection,ar)} ({catalogRows.length})</h2><div className="tech12-tools"><button className="tech-secondary" type="button" aria-expanded={filtersOpen} onClick={()=>setFiltersOpen(v=>!v)}><SlidersHorizontal size={17}/>{t('تصفية','Filtres')}{filterCount>0&&<b>{filterCount}</b>}</button><select aria-label={t('الترتيب','Tri')} value={sort} onChange={e=>setSort(e.target.value)}><option value="default">{t('مختاراتنا','Notre sélection')}</option><option value="price-up">{t('الأرخص','Prix croissant')}</option><option value="popular">{t('الأكثر مبيعًا','Meilleures ventes')}</option><option value="price-down">{t('الأغلى','Prix décroissant')}</option></select></div></div>{filtersOpen&&<div className="tech11-filters"><label>{t('المقاس','Taille')}<select value={sizeFilter} onChange={e=>setSizeFilter(e.target.value)}><option value="">{t('أي مقاس','Toutes tailles')}</option>{sizes.map(v=><option key={v}>{v}</option>)}</select></label><label>{t('اللون','Couleur')}<select value={colorFilter} onChange={e=>setColorFilter(e.target.value)}><option value="">{t('أي لون','Toutes couleurs')}</option>{colors.map(v=><option key={v}>{v}</option>)}</select></label><label>{t('السعر الأقصى · MRU','Prix max · MRU')}<input type="number" min="0" step="1" value={maxPrice} placeholder="—" onChange={e=>setMaxPrice(e.target.value)}/></label><div className="tech12-filter-actions">{filterCount>0&&<button type="button" className="tech-secondary" onClick={()=>{setSizeFilter('');setColorFilter('');setMaxPrice('')}}>{t('إعادة ضبط','Réinitialiser')}</button>}<button type="button" className="tech-primary" onClick={()=>setFiltersOpen(false)}>{t('عرض النتائج','Voir résultats')}</button></div></div>}{category!=='all'&&<button type="button" className="tech-v4-link" onClick={()=>setCategory('all')}>{t('جميع الأقسام','Toutes les catégories')}</button>}</section>
 {previewFailed&&<div className="tech-panel"><p>{t('تعذر تحميل بعض المنتجات.','Certains produits n’ont pas pu être chargés.')}</p><button className="tech-secondary" onClick={()=>setRefresh(v=>v+1)}>{t('إعادة المحاولة','Réessayer')}</button></div>}
 <div className="tech-grid">{catalogRows.slice(0,limit).map(r=>r.kind==='product'?productCard(r.p):previewCard(r.p))}</div>{catalogRows.length>limit&&<button className="tech5-more tech-secondary" onClick={()=>setLimit(n=>n+24)}>{t('عرض المزيد','Voir plus')} ({Math.min(limit,catalogRows.length)}/{catalogRows.length})</button>}{!catalogRows.length&&!previewFailed&&<div className="tech-panel tech-empty"><Package size={32}/><p>{category!=='all'&&!query&&!filterCount?t('لا توجد منتجات معروضة في هذا القسم حاليًا','Aucun article présenté dans ce rayon pour le moment'):t('لا توجد منتجات في هذا الاختيار','Aucun produit dans cette sélection')}</p>{(category!=='all'||query||filterCount>0)&&<button className="tech-secondary" onClick={clearFilters}>{t('عرض جميع المنتجات','Afficher tous les produits')}</button>}</div>}
 {favoritesOnly&&<Link className="tech-secondary" to="/tech">{t('متابعة التسوق','Continuer les achats')}</Link>}
 </>}
 </main>
}

function Preorder53({p,user,save,full,existing}:{save:(line:PreviewLine)=>void;full:boolean;existing?:PreviewLine;p:Preview;user:string|null|undefined}){
 const {ar,t}=useTechLanguage(),navigate=useNavigate()
 const [buy58,buyNow58]=useState(false)
 const [qty,setQty]=useState(String(existing?.qty??1)),ship=useShip56(),[size,setSize]=useState(()=>{try{return p.size_v9||sessionStorage.getItem('teo54-size-'+p.key)||''}catch{return p.size_v9??''}})
 useEffect(()=>{try{sessionStorage.setItem('teo54-size-'+p.key,size)}catch{}},[p.key,size])
 const [busy,setBusy]=useState(false),[error,setError]=useState('')
 const packs=p.size_v9?[]:declaredPackCounts(p.name_ar)
 const [pack,setPack]=useState(()=>{try{return Number(sessionStorage.getItem('teo54-pack-'+p.key))||0}catch{return 0}})
 const packMissing=packs.length>0&&!packs.includes(pack)
 const option=[packs.includes(pack)?packLabel(pack,false):'',size.trim()].filter(Boolean).join(' · ')
 const lock=useRef(false),request=useRef({body:'',id:''})
 const price=estimatedPrice(p),color=(ar?p.color_ar||p.color_fr:p.color_fr||p.color_ar)??''
 const n=Number(qty),valid=Number.isInteger(n)&&n>=1&&n<=100
 useEffect(()=>ship.setAccepted(false),[p.key,n,option,price])
 if(!price)return <p>{t('السعر غير مكتمل. الطلب والدفع غير متاحين.','Prix incomplet. Commande et paiement indisponibles.')}</p>
 if(user===undefined)return <p role="status">{t('جار التحميل…','Chargement…')}</p>
 const d=p.department_v16??'',sub=p.subcategory_v16??''
 const groups=sizeGroupsV21(d,sub)
 const sizeTitle=isPhoneModelV21(d,sub)?t('موديل الهاتف','Modèle du téléphone'):sub==='bedding'?t('أبعاد الفراش','Dimensions de lit'):sub.includes('shoes')||sub==='sandals'?t('مقاس الحذاء','Pointure'):t('المقاس المطلوب','Taille souhaitée')
 const options=<>{color&&<strong>{t('اللون','Couleur')} · {color}</strong>}
 {packs.length>0&&<div className="size54"><strong>{t('اختر العبوة المطلوبة','Choisissez le conditionnement')}</strong><div className="chips54">{packs.map(n=><button type="button" key={n} aria-pressed={pack===n} disabled={busy} onClick={()=>{setPack(n);try{sessionStorage.setItem('teo54-pack-'+p.key,String(n))}catch{}}}>{packLabel(n,ar)}</button>)}</div><small>{t('اختر العبوة المطابقة للسعر.','Sélectionnez le lot correspondant au prix.')}</small></div>}
 {p.size_v9?<strong>{sizeTitle} · <bdi>{p.size_v9}</bdi></strong>:p.size_required&&<div className="size54">
 <strong>{sizeTitle}</strong><small>{t('اختر مقاسًا لنتحقق منه أو اكتبه. الخيارات المقترحة لا تعني تأكيد التوفر.','Choisissez ou saisissez une taille à vérifier. Les suggestions ne garantissent pas la disponibilité.')}</small>
 {groups.map((g,i)=><details key={g.fr} open={i===0&&g.values.length<=16}><summary>{ar?g.ar:g.fr}</summary><div className="chips54">{g.values.map(v=><button type="button" dir="ltr" key={v} disabled={busy} aria-pressed={size===v} onClick={()=>setSize(v)}>{v}</button>)}</div></details>)}
 <input aria-label={sizeTitle} required disabled={busy} maxLength={80} value={size} placeholder={sizeTitle} onChange={e=>setSize(e.target.value)}/>
 </div>}</>
 const add56=<button type="button" className="tech-secondary" disabled={full||busy||packMissing||option.length>80||!valid||!!p.size_required&&!size.trim()} onClick={()=>save({key:p.key,qty:n,size:option,color,request:uid()})}>{full?t('السلة ممتلئة','Panier complet'):existing?t('تحديث السلة','Mettre à jour le panier'):t('أضف إلى السلة','Ajouter au panier')}</button>
 async function send(e:React.FormEvent){
  e.preventDefault()
  if(!buy58||!user||lock.current||packMissing||option.length>80||!valid||!price||!ship.valid||p.size_required&&!size.trim())return
  const args={p_lines:[{source:p.key,qty:n,size:option}],p_expected_total:Math.round((price*n+ship.fee)*100)/100,...ship.args}
  const body=JSON.stringify(args)
  if(request.current.body!==body)request.current={body,id:uid()}
  lock.current=true;setBusy(true);setError('')
  try{
   const r=await supabase.rpc('teo_tech_cart_create_v56',{...args,p_request:request.current.id})
   if(r.error||!r.data)throw r.error??Error()
   navigate('/tech/commande/'+r.data,{replace:true})
  }catch(err){setError(errorText(err,ar))}finally{lock.current=false;setBusy(false)}
 }
 return <form className="tech-form request54" onSubmit={send}>
 {options}
 {option.length>80&&<small role="alert">{t("اختصر المقاس أو الموديل.","Raccourcissez la taille ou le modèle.")}</small>}
 <label>{packs.length?t('عدد العبوات','Nombre de lots'):t('الكمية','Quantité')}</label>
 <div className="qty58" dir="ltr"><button type="button" disabled={busy||n<=1} onClick={()=>setQty(String(n-1))}>−</button><input aria-label={t('الكمية','Quantité')} type="number" min={1} max={100} required value={qty} inputMode="numeric" disabled={busy} onChange={e=>setQty(e.target.value)}/><button type="button" disabled={busy||n>=100} onClick={()=>setQty(String(n+1))}>+</button></div>

 {!buy58?<div className="buy58">{add56}<button className="tech-primary" type="button" disabled={!valid||packMissing||option.length>80||!!p.size_required&&!size.trim()} onClick={()=>buyNow58(true)}>{t('اشترِ الآن','Acheter maintenant')}</button></div>:<><button type="button" disabled={busy} className="tech-secondary" onClick={()=>buyNow58(false)}>{t('العودة للمنتج','Retour au produit')}</button>
 {!user?<TechLogin/>:<>{valid&&<><div className="tech-total"><span>{t('المنتجات','Articles')}</span><bdi>{money(price*n)}</bdi></div><Ship56 ship={ship} total={Math.round((price*n+ship.fee)*100)/100} disabled={busy}/></>}
 {error&&<p className="tech-error" role="alert">{error}</p>}
 <button type="submit" className="tech-primary" disabled={busy||packMissing||option.length>80||!valid||!ship.valid||!!p.size_required&&!size.trim()}>{busy?t('جار الإرسال…','Envoi…'):t('تسجيل الطلب والمتابعة للدفع','Commander et payer')}</button>
 <Link className="tech-secondary" to="/tech/commandes">{t('متابعة طلباتي','Mes commandes')}</Link></>}</>}
 </form>
}

function useShip56(){
 const {ar}=useTechLanguage()
 const [delivery,setDelivery]=useState('nouakchott'),[accepted,setAccepted]=useState(false),[opt,setOpt]=useState(false)
 const [data,setData]=useState({name:'',recipient:'',backup:'',phone:'',city:'',address:''})
 const change=(key:keyof typeof data,v:string)=>{setData(d=>({...d,[key]:v}));setAccepted(false)}
 const a=normalizeWhatsApp(data.recipient),b=normalizeWhatsApp(data.backup),phone=normalizeWhatsApp(data.phone)
 const city=delivery==='station'?data.city.trim():'Nouakchott'
 const pickup=delivery==='pickup',fee=pickup?0:100
 const valid=!!(accepted&&phone&&data.name.trim()&&(pickup||a&&b&&a!==b&&city&&data.address.trim().length>=3))
 return {pickup,fee,delivery,setDelivery,accepted,setAccepted,opt,setOpt,data,change,valid,a,b,args:{p_name:data.name.trim(),p_phone:phone,p_recipient:pickup?null:a,p_backup:pickup?null:b,p_address:pickup?'':data.address.trim(),p_city:city,p_delivery:delivery,p_accept:accepted,p_opt_in:opt,p_language:ar?'ar':'fr'}}
}
function Ship56({ship:s,total,disabled}:{ship:ReturnType<typeof useShip56>;total:number;disabled:boolean}){
 const {t}=useTechLanguage(),outside=s.delivery==='station'
 const field=(key:'recipient'|'backup'|'name'|'city'|'address',label:string,tel=false)=><label>{label}<input required type={tel?'tel':'text'} dir={tel?'ltr':'auto'} maxLength={tel?45:key==='address'?350:100} minLength={key==='address'?3:1} value={s.data[key]} onChange={e=>s.change(key,e.target.value)}/></label>
 return <fieldset className="ship56" disabled={disabled}><legend>{t('الاستلام والتتبع','Livraison et suivi')}</legend>
 <strong>{t('طريقة الاستلام','Mode de réception')}</strong>
 {([['pickup',t('استلام شخصي','Retrait sur place')],['nouakchott',t('داخل نواكشوط','Dans Nouakchott')],['station',t('خارج نواكشوط · إلى المحطة','Hors Nouakchott · Gare')]]).map(([code,label])=><label className="choice58" key={code}><input type="radio" name="delivery58" checked={s.delivery===code} onChange={()=>{s.setDelivery(code);s.setAccepted(false)}}/><span>{label}</span><bdi>{code==='pickup'?t('مجاني','Gratuit'):'100 MRU'}</bdi></label>)}
 {s.pickup&&<small>{t('ادفع ثمن المنتجات فقط. سنتواصل معك لتحديد مكان وموعد الاستلام عند الجاهزية.','Payez uniquement les articles. Nous vous contacterons pour convenir du lieu et du moment du retrait.')}</small>}
 {field('name',t('اسم المستلم','Nom du destinataire'))}
 {!s.pickup&&<>{outside&&field('city',t('مدينة الوصول','Ville de destination'))}
 {field('address',t('الحي والعنوان وأقرب معلم','Quartier, adresse et repère'))}
 {field('recipient',t('هاتف المستلم','Téléphone du destinataire'),true)}
 {field('backup',t('رقم إضافي مختلف','Autre numéro distinct'),true)}
 {(s.data.recipient&&!s.a||s.data.backup&&!s.b||s.a&&s.a===s.b)&&<small role="alert">{t('أدخل رقمين مختلفين من 8 أرقام أو مع رمز الدولة.','Deux numéros distincts à 8 chiffres ou avec indicatif.')}</small>}
 </>}
 <WhatsAppField value={s.data.phone} onChange={v=>s.change('phone',v)} disabled={disabled}/>
 <label className="tech-check"><input type="checkbox" checked={s.opt} onChange={e=>s.setOpt(e.target.checked)}/>{t('أرغب بتحديثات التتبع عبر واتساب','Recevoir le suivi par WhatsApp')}</label>
 <div className="tech-total"><span>{s.pickup?t('استلام شخصي','Retrait sur place'):outside?t('إلى المحطة فقط','Jusqu’à la gare uniquement'):t('التوصيل للعنوان','À domicile')}</span><bdi>{money(s.fee)}</bdi></div>
 <div className="tech-total"><strong>{t('المطلوب الآن','À payer maintenant')}</strong><bdi>{money(total)}</bdi></div>
 <p>{t('حسب الطلب فقط. التوصيل من 4 إلى 16 يومًا بعد الشحن. اختر وسيلة التحويل في الخطوة التالية وارفع لقطة الدفع للمراجعة.','Sur commande uniquement. Livraison sous 4 à 16 jours après expédition. Choisissez le transfert puis joignez une capture pour vérification.')}</p>
 <label className="tech-check"><input required type="checkbox" checked={s.accepted} onChange={e=>s.setAccepted(e.target.checked)}/>{s.pickup?t('أوافق على دفع ثمن المنتجات مسبقًا والاستلام بنفسي دون رسوم.','J’accepte le prépaiement des articles et le retrait gratuit sur place.'):outside?t('أوافق على الدفع المسبق. 100 MRU تغطي التوصيل للمحطة فقط. سيتصل بي المتجر ويرفق صور الطرد عند الإرسال وأدفع باقي أجرة النقل للناقل.','J’accepte le prépaiement. Les 100 MRU couvrent uniquement le trajet jusqu’à la gare. La boutique me contactera et joindra des photos du colis à l’envoi. Je paierai le solde au transporteur.'):t('أوافق على الدفع المسبق والتوصيل إلى عنواني داخل نواكشوط مقابل 100 MRU للطلب.','J’accepte le prépaiement et la livraison à mon adresse dans Nouakchott pour 100 MRU par commande.')}</label>
 </fieldset>
}
