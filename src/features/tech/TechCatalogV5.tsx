import {previewEstimate27} from './previewPrices27'
import {previewChoices} from './catalogV32'
import './gallery371.css'
import {useRef,useState,type CSSProperties,type ReactNode} from 'react'
import {Link} from 'react-router-dom'
import {ArrowLeft,ChevronLeft,ChevronRight,Package} from 'lucide-react'
import {supabase} from '../../lib/supabase'
import {Asset,money,useTechLanguage,type Product} from './tech'
import {isPhoneModelV21,needsSizeV21} from './techSizingV21'
import {declaredPackCounts,packLabel} from './techPackV15'
import type {PricedPreview} from './TechQuotes'
export type Preview=Omit<PricedPreview,'price_mru'>&{department_v16?:string;subcategory_v16?:string;variant_group_v9?:string;size_v9?:string;price_mru:number|null;estimated_price_mru?:number|null;description_ar?:string;description_fr?:string;specs_ar?:string;specs_fr?:string;size_required?:boolean;color_fr?:string;color_ar?:string}
export async function fetchPreviews():Promise<Preview[]>{
 const {data,error}=await supabase.rpc('teo_tech_catalog_previews_v5')
 if(error)throw error
 const rows=((data??[]) as Preview[]).filter(p=>photosFor(p).length>=5)
 return import.meta.env.V27_PREVIEW?rows.map(p=>({...p,price_mru:null,estimated_price_mru:previewEstimate27(p.key,p.estimated_price_mru)})):rows
}
// Informational estimate only. The checkout price remains null for previews.
export function estimatedPrice(p:Preview):number|null{const n=p.estimated_price_mru;return typeof n==='number'&&Number.isFinite(n)&&n>0?n:null}
export function PreviewPrice({p,detail=false}:{p:Preview;detail?:boolean}){
 const {t}=useTechLanguage(),estimate=estimatedPrice(p)
 return <div className={'tech17-preview-price'+(detail?' tech17-preview-price-detail':'')}>{estimate!==null?<><strong><bdi>{money(estimate)}</bdi></strong><small>{t('سعر تقديري','Prix indicatif')}</small></>:<small>{t('السعر غير متوفر','Prix indisponible')}</small>}</div>
}
export function photosFor(p:Preview){return [...new Set((p.images??[]).filter(x=>x&&!/^https?:|^teo-tech-v[45]\//i.test(x)))].slice(0,8)}
// Keep compatibility with callers; product imagery is never watermarked.
export function TechBrandProvider({children}:{children:ReactNode}){return <>{children}</>}
export function BrandedAsset(props:{path?:string;alt?:string;fallbackPaths?:string[]}){return <Asset {...props}/>}
const palette:Record<string,string>={noir:'#17181a',rose:'#eca5b3',gris:'#99a0a7',blanc:'#f5f5f3',bleu:'#4774b8',vert:'#5d9274',beige:'#d4b694',rouge:'#c94040',pêche:'#f6bb9f',marron:'#815637',violet:'#9479b6'}
export function ColorSwatches({variant}:{variant:string}){
 const {t}=useTechLanguage();const colors=Object.keys(palette).filter(k=>variant.toLowerCase().includes(k))
 if(!variant.trim())return null
 return <div className="tech5-variant"><strong>{t('الموديل / اللون','Variante / couleur')}</strong><div>{colors.map(c=><span className="tech5-swatch" key={c} style={{background:palette[c]}} aria-label={c} title={c}/>)}<span>{variant}</span></div></div>
}
export function ProductGallery({images,name,indicative=false}:{images:string[];name:string;indicative?:boolean}){
 const {t}=useTechLanguage()
 const [photo,setPhoto]=useState(0)
 const [ratios,setRatios]=useState<Record<string,number>>({})
 const thumbs=useRef<HTMLDivElement>(null)
 const start=useRef<{x:number;y:number}|null>(null)
 const ignoreTapUntil=useRef(0)
 const index=Math.min(photo,Math.max(0,images.length-1)), selected=images[index]
 if(!selected)return <div className="tech12-unavailable"><Package size={20}/><small>{t('لا توجد صور قابلة للعرض لهذا المنتج حاليًا.','Aucune photo disponible pour cet article.')}</small></div>
 const go=(n:number)=>{
  const next=(n+images.length)%images.length
  setPhoto(next)
  const rail=thumbs.current,button=rail?.children[next]
  if(rail&&button){
   const b=button.getBoundingClientRect(),r=rail.getBoundingClientRect()
   if(b.left<r.left||b.right>r.right)rail.scrollBy({left:b.left+b.width/2-r.left-r.width/2})
  }
 }
 return <div className="tech5-gallery gallery371" role="region" aria-label={t('صور المنتج','Photos du produit')}>
  <div className="tech5-main-photo" dir="ltr" style={{'--photo-ratio':ratios[selected]??0.75} as CSSProperties}
   onLoadCapture={e=>{
    const el=e.target
    if(el instanceof HTMLImageElement&&el.naturalHeight&&el.classList.contains('tech-zoomable')){
     const ratio=el.naturalWidth/el.naturalHeight
     setRatios(old=>old[selected]===ratio?old:{...old,[selected]:ratio})
    }
   }}
   onTouchStart={e=>{const p=e.touches[0];start.current=e.touches.length===1?{x:p.clientX,y:p.clientY}:null}}
   onTouchCancel={()=>{start.current=null}}
   onTouchEnd={e=>{
    const first=start.current,last=e.changedTouches[0];start.current=null
    if(!first||!last||e.touches.length||images.length<2)return
    const dx=last.clientX-first.x,dy=last.clientY-first.y
    if(Math.abs(dx)>42&&Math.abs(dx)>Math.abs(dy)*1.5){
     ignoreTapUntil.current=Date.now()+300;go(index+(dx<0?1:-1))
    }
   }}
   onClickCapture={e=>{if(Date.now()<ignoreTapUntil.current){e.stopPropagation();e.preventDefault()}}}>
   <Asset key={selected} path={selected} alt={name} zoom/>
   {images.length>1&&<>
    <button type="button" className="tech5-prev" aria-label={t('الصورة السابقة','Photo précédente')} onClick={()=>go(index-1)}><ChevronLeft size={20}/></button>
    <button type="button" className="tech5-next" aria-label={t('الصورة التالية','Photo suivante')} onClick={()=>go(index+1)}><ChevronRight size={20}/></button>
    <span className="count371" aria-live="polite">{index+1} / {images.length}</span>
   </>}
  </div>
  {images.length>1&&<div ref={thumbs} className="tech-thumbs tech7-thumbs" dir="ltr" aria-label={indicative?t('صور المنتج','Photos du produit'):name}>
   {images.map((path,i)=><button type="button" key={path} aria-label={t('صورة','Photo')+' '+(i+1)} aria-pressed={i===index} onClick={()=>go(i)}><Asset path={path} alt={name}/></button>)}
  </div>}
 </div>
}
export function Variants({product,products}:{product:Product;products:Product[]}){
 const {ar,t}=useTechLanguage()
 const group=product.variant_group_v9
 const members=group?products.filter(p=>p.variant_group_v9===group&&p.active&&p.images.length>=5):[product]
 const all=[product,...members.filter(p=>p.id!==product.id)]
 const color=(p:Product)=>ar?(p.color_ar_v7||p.color_fr_v7):(p.color_fr_v7||p.color_ar_v7)
 const colors=[...new Set(all.map(color).filter((c):c is string=>!!c))]
 const inStock=(p:Product)=>p.max_qty>=(p.minimum_qty??1)
 const sameColor=all.filter(p=>color(p)===color(product)),sizes=[...new Set(sameColor.map(p=>p.size_v7).filter((v):v is string=>!!v))]
 return <div className="tech9-variants">{colors.length>0&&<div><strong>{t('اللون','Couleur')} · {color(product)}</strong><div className="tech9-color-list">{colors.map(c=>{const matches=all.filter(p=>color(p)===c),p=c===color(product)?product:matches.find(v=>v.size_v7===product.size_v7&&inStock(v))??matches.find(inStock)??matches[0];return <Link className="tech9-color" to={'/tech/produit/'+p.id} key={c} aria-current={c===color(product)?'page':undefined} title={c}><Asset path={p.images[0]} fallbackPaths={p.images.slice(1)} alt=""/><span>{c}</span><small><bdi>{p.size_v7} · {money(p.price_mru)}</bdi></small></Link>})}</div></div>}{sizes.length>0&&<div><strong>{declaredPackCounts(product.name_ar).length?t('كمية العبوة / الخيار','Conditionnement / option'):(isPhoneModelV21(product.department_v16??'',product.subcategory_v16??'')?t('موديل الهاتف','Modèle de téléphone'):t('المقاس','Taille'))}</strong><div className="tech9-size-list">{sizes.map(size=>{const p=sameColor.find(x=>x.size_v7===size&&inStock(x))??sameColor.find(x=>x.size_v7===size)!;return <Link className={p.max_qty<(p.minimum_qty??1)?'tech15-option-sold':undefined} to={'/tech/produit/'+p.id} key={size} aria-current={p.id===product.id?'page':undefined}><span dir="auto">{ar&&/^\d+\s+pièces?$/i.test(size)?packLabel(Number(size.split(' ')[0]),true):size}</span><small><bdi>{money(p.price_mru)}</bdi></small>{p.max_qty<(p.minimum_qty??1)&&<small>{t('نفد','Épuisé')}</small>}</Link>})}</div></div>}{sizes.length>1&&<small>{t('السعر والتوفر يخصان الخيار المحدد.','Prix et disponibilité propres à l’option choisie.')}</small>}</div>
}
const colorOptions=[
 ['noir','أسود','#18181b'],['blanc','أبيض','#f8f8f5'],['beige','بيج','#d4b694'],['marron','بني','#815637'],['gris','رمادي','#989da6'],['bleu','أزرق','#4774b8'],['vert','أخضر','#5d9274'],['rose','وردي','#eca5b3'],['rouge','أحمر','#c94040'],['violet','بنفسجي','#9479b6'],['kaki','كاكي','#a69b72'],['bordeaux','عنابي','#782f48'],['jaune','أصفر','#e1bd38'],['orange','برتقالي','#e88d47']
] as const
export function colorPaint(value:string){const words=value.toLowerCase(),colors=colorOptions.filter(([fr,ar])=>words.includes(fr)||words.includes(ar)).map(c=>c[2]);return colors.length>1?'linear-gradient(135deg,'+colors.map((c,i)=>c+' '+Math.round(i*100/colors.length)+'% '+Math.round((i+1)*100/colors.length)+'%').join(',')+')':colors[0]??'linear-gradient(135deg,#e2e8f0 50%,#94a3b8 50%)'}
export function PreviewDetail({p,previews,action}:{p:Preview;previews:Preview[];action?:ReactNode}){
 const {ar,t}=useTechLanguage(),name=ar?p.name_ar:p.name_fr
 const label=(v:Preview)=>ar?(v.color_ar||v.color_fr):(v.color_fr||v.color_ar)
 const {colors,sizes}=previewChoices(p,previews)
 const photos=photosFor(p),packCounts=declaredPackCounts(p.name_ar)
 return <><Link className="tech-back gallery371-back" to="/tech"><ArrowLeft size={17}/>{t('العودة إلى المنتجات','Retour aux produits')}</Link>
 <section className="tech-product-detail tech5-detail">
 {photos.length>0&&<ProductGallery key={p.key} images={photos} name={name} indicative/>}
 <div className="tech-panel tech-product-info"><h2>{name}</h2>
 <PreviewPrice p={p} detail/>{action}
 {packCounts.length>0&&<div className="tech15-options tech15-pending"><strong>{t('خيارات العبوة المذكورة في وصف المورد','Conditionnements annoncés par le fournisseur')}</strong><div className="tech15-option-list">{packCounts.map(n=><span key={n}>{packLabel(n,ar)}</span>)}</div><small>{t('السعر والتوفر لكل خيار قيد التحقق. هذه الخيارات ليست جاهزة للدفع.','Prix et disponibilité de chaque option à vérifier. Pas encore achetables.')}</small></div>}
 {colors.length>0&&<div className="tech9-variants"><strong>{t('اللون','Couleur')}</strong><div className="tech9-color-list">{colors.map(v=><Link className="tech9-color" key={v.key} to={'/tech?article='+encodeURIComponent(v.key)} aria-current={v.key===p.key?'page':undefined}><Asset path={photosFor(v)[0]} fallbackPaths={photosFor(v).slice(1)} alt={label(v)}/><span>{label(v)}</span><small><bdi>{v.size_v9}</bdi>{estimatedPrice(v)!=null&&<bdi> {money(estimatedPrice(v)!)}</bdi>}</small></Link>)}</div></div>}
 {sizes.length>0&&<div className="tech9-variants"><strong>{isPhoneModelV21(p.department_v16??'',p.subcategory_v16??'')?t('موديل الهاتف','Modèle de téléphone'):t('المقاس','Taille')}</strong><div className="tech9-size-list">{sizes.map(v=><Link key={v.key} to={'/tech?article='+encodeURIComponent(v.key)} aria-current={v.key===p.key?'page':undefined}><span dir="ltr">{v.size_v9}</span><small>{estimatedPrice(v)!=null&&<bdi>{money(estimatedPrice(v)!)} · </bdi>}{t('قيد التأكيد','À confirmer')}</small></Link>)}</div></div>}
 {!sizes.length&&needsSizeV21(p.department_v16??'',p.subcategory_v16??'')&&<p className="tech-text">{isPhoneModelV21(p.department_v16??'',p.subcategory_v16??'')?t('موديلات الهواتف قيد التأكيد.','Modèles de téléphone à confirmer.'):t('المقاسات قيد التأكيد.','Tailles à confirmer.')}</p>}
 <div className="tech12-unavailable" role="status"><Package size={19}/><div><strong>{t('قيد التحقق لدى المورد','Vérification fournisseur en cours')}</strong><small>{t('السعر المعروض تقديري؛ يُعتمد السعر النهائي والتوفر قبل فتح الطلب.','Le prix affiché est indicatif ; le prix final et le stock seront validés avant ouverture des commandes.')}</small></div></div>
 <div className="tech7-desc"><h3>{t('وصف المنتج','Description')}</h3><p>{(ar?p.description_ar:p.description_fr)||name}</p>{(ar?p.specs_ar:p.specs_fr)&&<p>{ar?p.specs_ar:p.specs_fr}</p>}</div>
 </div></section></>
}
