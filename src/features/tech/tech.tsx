import { useEffect, useRef, useState } from 'react'
import { ImageOff, Package, ArrowRight } from 'lucide-react'
import { Link, useLocation } from 'react-router-dom'
import { supabase } from '../../lib/supabase'
import { useLanguage } from '../../i18n/LanguageContext'
import './tech.css'
export type Product = {department_v16?:string;subcategory_v16?:string;archived_v13?:boolean;regular_price_mru?:number;promo_active?:boolean;sales_count?:number;review_count?:number;rating?:number|null;variant_group_v9?:string;size_v7?:string;color_fr_v7?:string;color_ar_v7?:string;size_required_v7?:boolean;shein_v6?:boolean;quantity_price_mru?:number;id:string;name_fr:string;name_ar:string;category:string;variant:string;description_fr:string;description_ar:string;specs_fr:string;specs_ar:string;images:string[];mode:'stock'|'preorder';max_qty:number;price_mru:number;delivery_mru:number;deposit_percent:number;delivery_days:number;warranty_fr:string;warranty_ar:string;stock:number;active:boolean;updated_at:string;sales_channel?:'legacy'|'stock'|'retail'|'wholesale';minimum_qty?:number;dispatch_on?:string|null}
export type Cost={product_id:string;cost_usd:number;freight_usd:number;extra_mru:number;markup_percent:number;exchange_rate:number;unit_cost_mru:number;supplier_platform?:string;supplier_name?:string;supplier_url?:string;supplier_sku?:string;weight_g?:number;verified?:boolean;price_buffer_usd?:number;preview_enabled?:boolean}
export type Order={invoice58?:number;photo58?:string;delivery58?:string;specs_ar58?:string;specs_fr58?:string;payment_policy_v11?:'legacy_installments'|'full';size_snapshot_v11?:string|null;color_fr_snapshot_v11?:string|null;color_ar_snapshot_v11?:string|null;promotion_v11?:boolean;id:string;user_id:string;product_id:string;product_fr:string;product_ar:string;variant:string;mode:Product['mode'];qty:number;unit_price:number;delivery_mru:number;total_mru:number;deposit_mru:number;paid_mru:number;refunded_mru:number;customer_name:string;phone:string;city:string;address:string;delivery_days:number;warranty_fr:string;warranty_ar:string;status:string;tracking_reference:string|null;tracking_note:string|null;created_at:string;cart_id?:string|null;sales_channel?:string;dispatch_on?:string|null}
export type Payment={id:string;order_id:string;amount_mru:number;method_code:string;method_name:string;recipient:string;beneficiary:string;status:string;sender:string|null;proof_path:string|null;review_note:string|null;created_at:string;reviewed_at?:string|null}
export type Review={id:string;order_id:string;rating:number;comment:string;images:string[];moderation:string;created_at:string}
export type EventRow={id:string;kind:string;text_fr:string;text_ar:string;created_at:string}
export const categories=[['fashion','Mode','الأزياء'],['accessories','Accessoires','الإكسسوارات'],['beauty','Beauté & soins','الجمال والعناية'],['home','Maison & quotidien','المنزل واليوميات'],['kids','Enfants','الأطفال'],['school','École','المدرسة'],['travel','Voyage','السفر'],['other','Autres','أخرى']]
export const unitPrice=(p:{price_mru:number|null;quantity_price_mru?:number|null},qty:number)=>Number(qty>=10&&p.quantity_price_mru!=null?p.quantity_price_mru:p.price_mru)
const statusLabels:Record<string,[string,string]>={awaiting_payment:['En attente du paiement','في انتظار الدفع'],confirmed:['Paiement confirmé','تم تأكيد الدفع'],preparing:['Préparation','قيد التجهيز'],shipped:['Expédié','تم الشحن'],arrived:['Arrivé','وصل المنتج'],out_for_delivery:['En livraison','قيد التوصيل'],delivered:['Livré','تم التسليم'],cancelled:['Annulé','ملغى'],awaiting_proof:['Justificatif attendu','في انتظار الإثبات'],submitted:['En vérification','قيد التحقق'],rejected:['À corriger','يحتاج تصحيحًا'],void:['Annulé','ملغى'],approved:['Publié','منشور'],pending:['À vérifier','قيد المراجعة'],hidden:['Masqué','مخفي']}
export const statusLabel=(s:string,ar:boolean)=>statusLabels[s]?.[ar?1:0]??s
export const steps=(mode:Product['mode'])=>['awaiting_payment','confirmed','preparing',...(mode==='preorder'?['shipped','arrived']:[]),'out_for_delivery','delivered']
export const money=(v:number)=>String(Math.round(Number(v)*100)/100)+' MRU'
export const short=(id:string)=>'TECH-'+id.slice(0,8).toUpperCase()
export const when=(s:string)=>new Date(s).toLocaleDateString('fr-FR')
export function uid(){const x=crypto.getRandomValues(new Uint8Array(16));x[6]=(x[6]&15)|64;x[8]=(x[8]&63)|128;const h=Array.from(x,b=>b.toString(16).padStart(2,'0')).join('');return [h.slice(0,8),h.slice(8,12),h.slice(12,16),h.slice(16,20),h.slice(20)].join('-')}
export async function rpc<T>(name:string,args:Record<string,unknown>={}):Promise<T>{const {data,error}=await supabase.rpc('teo_tech_'+name+'_v1',args);if(error)throw error;return data as T}
export async function fetchAll(table:string,columns='*',key='id'){
 const data:unknown[]=[];for(let from=0;;from+=500){const r=await supabase.from(table).select(columns).order(key,{ascending:true}).range(from,from+499);if(r.error)return {data,error:r.error};const rows=r.data??[];data.push(...rows);if(rows.length<500)return {data,error:null}}
}
export async function rpc2<T>(name:string,args:Record<string,unknown>={}):Promise<T>{const {data,error}=await supabase.rpc('teo_tech_'+name+'_v2',args);if(error)throw error;return data as T}
export async function upload(bucket:string,prefix:string,file:File){const ext:Record<string,string>={'image/jpeg':'jpg','image/png':'png','image/webp':'webp'};if(!ext[file.type]||file.size>5242880)throw Error('INVALID_FILE');const path=prefix+'/'+uid()+'.'+ext[file.type];const {error}=await supabase.storage.from(bucket).upload(path,file,{contentType:file.type,upsert:false});if(error)throw error;return path}
export const errorText=(e:unknown,ar:boolean)=>{const m=String((e as {message?:string})?.message??e);const map:Record<string,[string,string]>={WHATSAPP_REQUIRED:['Numéro WhatsApp obligatoire et valide.','رقم واتساب صحيح وإلزامي.'],VARIANT_CHANGED:['Les options ont changé. Choisissez à nouveau.','تغيرت خيارات المنتج. اختر من جديد.'],SUPPLIER_REQUIRED:['Vérifiez le vendeur, la référence, le poids et le lien exact.','تحقق من المورد والمرجع والوزن والرابط الفعلي.'],MIN_MARGIN:['Marge minimale : 10 % sur coût.','أقل هامش على التكلفة 10%.'],BATCH_REQUIRED:['Enregistrez l’achat fournisseur avant expédition.','سجل شراء المورد قبل الشحن.'],BATCH_CHANGED:['Le panier a changé. Actualisez.','تغيرت السلة، حدّث الصفحة.'],SOURCE_ALREADY_USED:['Source déjà utilisée.','تم استخدام المصدر بالفعل.'],USE_NEW_CART:['Actualisez la boutique.','حدث المتجر.'],CONTACT_SUPPORT:['Contactez le service client.','تواصل مع خدمة العملاء.'],INVALID_PRICE:['Vérifiez le prix.','تحقق من السعر.'],INVALID_DETAILS:['Vérifiez les informations.','تحقق من البيانات.'],PRODUCT_CHANGED:['Produit modifié. Rechargez avant de modifier le stock.','تغير المنتج. أعد تحميله قبل تعديل المخزون.'],PRICE_CHANGED:['Prix modifié. Revenez au produit.','تغير السعر. ارجع إلى المنتج.'],UNAVAILABLE:['Produit indisponible.','المنتج غير متاح.'],TOO_MANY_UNPAID:['Annulez une commande non payée avant de continuer.','ألغِ طلبًا غير مدفوع قبل المتابعة.'],INVALID_FILE:['JPG, PNG ou WebP, 5 Mo maximum.','JPG أو PNG أو WebP، حتى 5 ميغابايت.'],IMAGE_REQUIRED:['Ajoutez 5 à 8 photos réelles différentes avant publication.','أضف من 5 إلى 8 صور حقيقية مختلفة قبل نشر المنتج.'],CANCEL_OTHER_LINES_FIRST:['Annulez les autres lignes avant la ligne principale.','ألغِ المنتجات الأخرى من الطلب قبل المنتج الرئيسي.'],INVALID_TRANSITION_OR_BALANCE:['Vérifiez le solde et la prochaine étape.','تحقق من الرصيد والمرحلة التالية.'],NOTE_REQUIRED:['Indiquez le motif.','أدخل سبب الرفض.'],PAYMENT_UNDER_REVIEW:['Paiement en vérification.','الدفع قيد المراجعة.'],CONFIRM_REFUND_FIRST:['Confirmez le remboursement effectué.','أكد أن الاسترجاع تم فعليًا.'],OPEN_ORDERS:['Des commandes sont encore ouvertes.','هناك طلبات لا تزال مفتوحة.'],TECH_CLOSED:['Boutique bientôt disponible.','القسم غير مفتوح حاليًا.'],AUTH_REQUIRED:['Connectez-vous.','سجل الدخول.']};const key=Object.keys(map).find(k=>m.includes(k));return key?map[key][ar?1:0]:ar?'تعذر إتمام العملية. تحقق من البيانات وأعد المحاولة.':'Action impossible. Vérifiez les informations et réessayez.'}
export const useTechLanguage=()=>{const {language}=useLanguage();const ar=language==='ar';return {ar,t:(a:string,f:string)=>ar?a:f}}
export function useTechUser(){
 const [user,setUser]=useState<string|null|undefined>(undefined)
 useEffect(()=>{
  let live=true,revision=0
  const {data}=supabase.auth.onAuthStateChange((event,session)=>{
   if(event==='INITIAL_SESSION'||!live)return
   revision++
   setUser(session?.user&&!session.user.is_anonymous?session.user.id:null)
  })
  void supabase.auth.getUser().then(({data,error})=>{
   if(live&&!revision)setUser(!error&&data.user&&!data.user.is_anonymous?data.user.id:null)
  }).catch(()=>{if(live&&!revision)setUser(null)})
  return()=>{live=false;data.subscription.unsubscribe()}
 },[])
 return user
}
// Larger URLs are attempted, not labelled 4K unless decoded dimensions prove it.
function sourceCandidates(path:string,large:boolean){
 if(!/^https:\/\/img\.ltwebstatic\.com\/[^\s<>]+$/.test(path))return [path]
 const stem=path.replace(/_thumbnail_[^./]+(?=\.[^.]+$)/,'').replace(/\.[^.]+$/,'')
 return [...new Set(large?[stem+'.jpg',stem+'.webp',stem+'_thumbnail_900x.webp',path]:[stem+'_thumbnail_900x.webp',path,stem+'.jpg',stem+'.webp'])]
}
// Only product photos are cached. Never persist signed order/payment photos.
type SignedEntry={url:string;expires:number}
const signedProducts=new Map<string,SignedEntry>()
const pendingProducts=new Map<string,Promise<string>>()
let batchQueue=new Map<string,(url:string)=>void>(),batchTimer:number|undefined
function signProduct(path:string):Promise<string>{
 const cached=signedProducts.get(path)
 if(cached&&cached.expires>Date.now())return Promise.resolve(cached.url)
 const prior=pendingProducts.get(path);if(prior)return prior
 const promise=new Promise<string>(resolve=>{batchQueue.set(path,resolve)})
 pendingProducts.set(path,promise)
 if(batchTimer===undefined)batchTimer=window.setTimeout(()=>{batchTimer=undefined;const jobs=[...batchQueue];batchQueue=new Map();void (async()=>{
  for(let i=0;i<jobs.length;i+=60){const chunk=jobs.slice(i,i+60);const result:Record<string,string>={};let batchFailed=false
   try{const {data,error}=await supabase.storage.from('teo-tech-products').createSignedUrls(chunk.map(([p])=>p),900)
    if(error)batchFailed=true;else for(const row of data??[]){if(row.path&&row.signedUrl)result[row.path]=row.signedUrl}
   }catch{batchFailed=true}
   if(batchFailed)for(let j=0;j<chunk.length;j+=6){await Promise.all(chunk.slice(j,j+6).map(async([p])=>{try{const {data,error}=await supabase.storage.from('teo-tech-products').createSignedUrl(p,900);if(!error&&data?.signedUrl)result[p]=data.signedUrl}catch{/* retry manually */}}))}
   for(const [p,resolve] of chunk){const url=result[p]??'';if(url)signedProducts.set(p,{url,expires:Date.now()+780000});pendingProducts.delete(p);resolve(url)}
  }
  if(signedProducts.size>2500)for(const [k,v] of signedProducts){if(v.expires<Date.now())signedProducts.delete(k)}
 })()},10)
 return promise
}
async function resolveOne(bucket:string,path:string,zoom:boolean):Promise<string[]>{
 if(bucket==='teo-tech-products'&&/^https:\/\/img\.ltwebstatic\.com\/[^\s<>]+$/.test(path))return sourceCandidates(path,zoom)
 if(bucket==='teo-tech-products'&&(/^teo-tech-v8\/photos\/[a-f0-9-]+\.(?:jpg|png|webp)$/.test(path)||/^teo-tech-v5\/[a-z0-9-]+\.webp$/.test(path)||/^teo-tech-v4\/(?:shein-(?:1|4|6|8|9|10|11|13|14)|ali-(?:stand|usb-a|heatless))\.webp$/.test(path)))return ['/'+path]
 try{if(bucket==='teo-tech-products'){const url=await signProduct(path);return url?[url]:[]}
  const {data,error}=await supabase.storage.from(bucket).createSignedUrl(path,900);return !error&&data?.signedUrl?[data.signedUrl]:[]
 }catch{return []}
}
export function Asset({bucket='teo-tech-products',path,alt='',zoom=false,fallbackPaths=[],onUnavailable}:{bucket?:string;path?:string;alt?:string;zoom?:boolean;brandLogo?:string;fallbackPaths?:string[];onUnavailable?:()=>void}){
 const {t}=useTechLanguage(),host=useRef<HTMLSpanElement>(null)
 const [visible,setVisible]=useState(zoom),[urls,setUrls]=useState<string[]>([]),[attempt,setAttempt]=useState(0),[open,setOpen]=useState(false),[resolved,setResolved]=useState(false),[photoIndex,setPhotoIndex]=useState(0),[retry,setRetry]=useState(0)
 const fallbackKey=fallbackPaths.join('\n'),paths=[...new Set([path,...fallbackKey.split('\n')].filter((p):p is string=>!!p))]
 const target=paths[photoIndex]
 useEffect(()=>{setPhotoIndex(0);setOpen(false);setUrls([]);setAttempt(0);setResolved(false)},[bucket,path,fallbackKey])
 useEffect(()=>{if(visible)return;if(zoom||typeof IntersectionObserver==='undefined'){setVisible(true);return}const el=host.current;if(!el)return
  const observer=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){setVisible(true);observer.disconnect()}},{rootMargin:'240px'})
  observer.observe(el);return()=>observer.disconnect()
 },[visible,zoom])
 useEffect(()=>{if(!visible)return;let live=true;setUrls([]);setAttempt(0);setResolved(false)
  if(!target){setResolved(true);return}
  void resolveOne(bucket,target,zoom).then(v=>{if(!live)return;if(v.length){setUrls(v);setResolved(true)}else if(photoIndex+1<paths.length)setPhotoIndex(i=>i+1);else setResolved(true)})
  return()=>{live=false}
 },[bucket,target,zoom,photoIndex,retry,visible,paths.length])
 const url=urls[attempt]??''
 const retryImage=()=>{if(bucket==='teo-tech-products')for(const p of paths)signedProducts.delete(p);setPhotoIndex(0);setUrls([]);setAttempt(0);setResolved(false);setRetry(i=>i+1)}
 useEffect(()=>{if(resolved&&!url)onUnavailable?.()},[resolved,url,onUnavailable])
 const picture=(light=false)=><img key={url} src={url} alt={alt} fetchPriority={zoom&&bucket==='teo-tech-products'?'high':'auto'} loading={zoom?'eager':'lazy'} decoding="async" referrerPolicy="no-referrer" onError={()=>{if(light){setOpen(false);return}if(attempt+1<urls.length)setAttempt(i=>i+1);else if(photoIndex+1<paths.length){setResolved(false);setPhotoIndex(i=>i+1)}else setAttempt(i=>i+1)}} className={zoom&&!light?'tech-zoomable':''} onClick={zoom&&!light?()=>setOpen(true):undefined}/>
 return <><span ref={host} style={{display:'block',width:'100%',height:'100%'}}>{url?picture():resolved?<span className="tech15-asset-retry" onClick={e=>{e.preventDefault();e.stopPropagation();retryImage()}}><ImageOff size={20}/><small>{t('إعادة تحميل الصورة','Recharger la photo')}</small></span>:<span className="tech12-photo-loading" aria-label={t('تحميل الصورة','Chargement de la photo')}/>}</span>
 {open&&url&&<div role="dialog" aria-modal="true" className="tech-lightbox" onClick={()=>setOpen(false)}><button type="button" aria-label={t('إغلاق','Fermer')} onClick={()=>setOpen(false)}>×</button>{picture(true)}</div>}</>
}
export function TechEntry(){const [open,setOpen]=useState(false);const {t}=useTechLanguage();useEffect(()=>{let live=true;void rpc<boolean>('visible25').then(v=>{if(live)setOpen(v)}).catch(()=>{});return()=>{live=false}},[]);return <Link to="/tech" className="tech-entry"><span className="tech-entry-icon"><Package size={24}/></span><span><strong>TEO TECH</strong><small>{t('التقنية والتسوق','Tech & shopping')}</small></span><span className="tech-entry-action">{open?t('اكتشف','Découvrir'):t('قريبًا','Bientôt')}<ArrowRight size={17}/></span></Link>}
export function TechLogin(){const {t}=useTechLanguage(),location=useLocation();return <div className="tech-panel tech-empty"><Package size={34}/><h2>{t('سجل الدخول للمتابعة','Connectez-vous pour continuer')}</h2><Link className="tech-primary" to={"/connexion?redirect="+encodeURIComponent(location.pathname+location.search)}>{t('تسجيل الدخول','Connexion')}</Link></div>}
export function Status({value}:{value:string}){const {ar}=useTechLanguage();return <span className="tech-status" data-status={value}>{statusLabel(value,ar)}</span>}
export function ReviewCard({review}:{review:Review}){const {t}=useTechLanguage();return <article className="tech-review"><div className="tech-row"><span className="tech-stars" aria-label={String(review.rating)+'/5'}>{'★'.repeat(review.rating)}{'☆'.repeat(5-review.rating)}</span><small>{t('شراء موثق','Achat vérifié')} · {when(review.created_at)}</small></div>{review.comment&&<p className="tech-text">{review.comment}</p>}{review.images.length>0&&<div className="tech-thumbs">{review.images.map(p=><div key={p}><Asset bucket="teo-tech-reviews" path={p} zoom/></div>)}</div>}</article>}
