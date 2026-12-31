// TEO_FINAL_EXPERIENCE_V1
import { validSocialField, socialFieldError, checkoutDeliveryHint } from '../utils/socialOrderFields'
import { MissingCheckoutContact, SimplePaymentPicker, SimpleTransfer, SimpleProof, SimpleConsent, readCheckoutContact, saveMissingCheckoutContact } from '../components/SimpleCheckout'
import { checkoutRequestId } from '../components/checkoutRequestId'
import { useEffect, useRef, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { ShoppingCart, Trash2, RefreshCw, ShieldCheck } from 'lucide-react'
import Container from '../../../components/layout/Container'
import { useLanguage } from '../../../i18n/LanguageContext'
import { supabase } from '../../../lib/supabase'
import { fetchPublicServiceBySlug, type PublicServiceCatalogItem, type PublicServiceGroup, type PublicServicePlan } from '../data/supabaseServiceCatalog'
import { getLocalizedServiceName,getLocalizedGroupShortName,getLocalizedPlanLabel,getLocalizedCustomerField,getLocalizedFulfillmentWarning } from '../data/serviceCatalogTranslations'
import { useCart,removeCartLine,removePurchasedCartLines,type CartLine } from '../utils/cartStore'
import './DigitalCartPage.css'
type Quote={plan_id:string;original_price:number;total_mru:number;currency:string;checkout_enabled:boolean;discount_type:string;coupon_code?:string|null}
type Loaded={line:CartLine;service:PublicServiceCatalogItem;group:PublicServiceGroup;plan:PublicServicePlan;quote:Quote|null;error?:string}
type Payment={code:string;name:string;image_path:string|null;receiver_label_ar:string|null;receiver_label_fr:string|null;name_ar:string|null;name_fr:string|null;payment_number:string;beneficiary_name:string|null;payment_network:string|null;payment_type:string|null;qr_image_path:string|null;instructions_ar:string|null;instructions_fr:string|null;sender_label_ar:string|null;sender_label_fr:string|null}
type FieldValues=Record<string,string|boolean>
type Pending={id:string;ids:string[]}
const validMime:Record<string,string>={'image/png':'png','image/jpeg':'jpg','image/webp':'webp'}
const termsVersion='2026-12-09-v1'
function validQuote(q:Quote|null,planId:string,price:number): q is Quote {
 return !!q&&q.plan_id===planId&&q.currency==='MRU'&&q.checkout_enabled===true&&Number(q.original_price)===Number(price)&&Number.isFinite(Number(q.total_mru))&&Number(q.total_mru)>0&&Number(q.total_mru)<=Number(q.original_price)
}
async function quoteFor(planId:string,coupon:string|null){
 const r=await supabase.rpc('teo_v6_checkout_quote',{p_plan_id:planId,p_coupon_code:coupon})
 if(r.error)throw r.error
 return r.data as Quote|null
}
function hasRequired(group:PublicServiceGroup,values:FieldValues,serviceSlug:string){
 return (group.fulfillment.customerFields??[]).every(f=>{const v=values[f.id];if(!validSocialField(f.id,v,serviceSlug))return false;if((f.type==='player_id'||f.id==='zone-id')&&(f.required||(typeof v==='string'&&v.trim()))&&(typeof v!=='string'||!(f.id==='zone-id'?/^[0-9]{1,12}$/:/^[0-9]{1,32}$/).test(v.trim())))return false;if(f.type==='email'&&typeof v==='string'&&v.trim()&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()))return false;return !f.required||(f.type==='checkbox'?v===true:typeof v==='string'&&v.trim().length>0)})
}
const pendingKey=(uid:string)=>'teo_cart_pending_v1:'+uid
function readPending(uid:string):Pending|null{try{const p=JSON.parse(sessionStorage.getItem(pendingKey(uid))||'null');return p&&typeof p.id==='string'&&Array.isArray(p.ids)?p:null}catch{return null}}
function savePending(uid:string,p:Pending|null){try{if(p)sessionStorage.setItem(pendingKey(uid),JSON.stringify(p));else sessionStorage.removeItem(pendingKey(uid))}catch{/* optional */}}
function errorText(e:unknown){return String((e as {message?:string})?.message||e).slice(0,180)}
export default function DigitalCartPage(){
 const {language,formatCurrencyText}=useLanguage();const ar=language==='ar';const t=(a:string,f:string)=>ar?a:f
 const navigate=useNavigate(),cart=useCart()
 const [uid,setUid]=useState(''),[authReady,setAuthReady]=useState(false),[email,setEmail]=useState(''),[name,setName]=useState(''),[phone,setPhone]=useState('')
 const [rows,setRows]=useState<Loaded[]>([]),[unavailable,setUnavailable]=useState<string[]>([]),[loading,setLoading]=useState(false),[revision,refresh]=useState(0)
 const [values,setValues]=useState<Record<string,FieldValues>>({}),[couponInput,setCouponInput]=useState<Record<string,string>>({}),[coupons,setCoupons]=useState<Record<string,string>>({})
 const [methods,setMethods]=useState<Payment[]>([]),[selected,setSelected]=useState<Payment|null>(null),[paymentError,setPaymentError]=useState(''),[sender,setSender]=useState(''),[proof,setProof]=useState<File|null>(null),[terms,setTerms]=useState(false)
 const [busy,setBusy]=useState(false),[error,setError]=useState(''),[pending,setPending]=useState<Pending|null>(null)
 const lock=useRef(false),authId=useRef('')
 useEffect(()=>{
  let live=true
  const sync=(u:{id:string;email?:string;phone?:string;user_metadata?:Record<string,unknown>}|null)=>{
   if(!live)return
   const next=u?.id||''
   if(authId.current!==next){authId.current=next;setValues({});setCoupons({});setCouponInput({});setSender('');setProof(null);setSelected(null);setTerms(false);setError('');setPending(next?readPending(next):null);const contact=readCheckoutContact(u);setPhone(contact.phone);setName(contact.name)}
   setUid(next);setEmail(u?.email||'');setAuthReady(true)
  }
  const sub=supabase.auth.onAuthStateChange((_e,s)=>sync(s?.user??null))
  void supabase.auth.getUser().then(r=>{if(live)sync(r.data.user)})
  return()=>{live=false;sub.data.subscription.unsubscribe()}
 },[])
 useEffect(()=>{
  let live=true;setLoading(true);setRows([]);setUnavailable([])
  if(!uid||!cart.length){setLoading(false);return}
  void (async()=>{
   const result=await Promise.all(cart.map(async line=>{
    try{
     const service=await fetchPublicServiceBySlug(line.slug)
     const group=service?.groups.find(g=>g.databaseId===line.groupId)
     const plan=group?.plans.find(p=>p.databaseId===line.planId)
     if(!service||!group||!plan||service.availability!=='available'||group.availability!=='available'||plan.availability!=='available'||group.fulfillment.type==='coming_soon'||group.fulfillment.giftActivation==='snapchat')return {line,loaded:null}
     try{const quote=await quoteFor(line.planId,coupons[line.id]||null);return {line,loaded:{line,service,group,plan,quote,error:validQuote(quote,line.planId,plan.price)?undefined:'QUOTE_INVALID'} as Loaded}}
     catch(e){return {line,loaded:{line,service,group,plan,quote:null,error:errorText(e)} as Loaded}}
    }catch{return {line,loaded:null}}
   }))
   if(live){setRows(result.flatMap(x=>x.loaded?[x.loaded]:[]));setUnavailable(result.filter(x=>!x.loaded).map(x=>x.line.id));setLoading(false)}
  })()
  return()=>{live=false}
 },[cart,uid,coupons,revision])
 useEffect(()=>{
  let live=true;setMethods([]);setPaymentError('')
  if(!uid)return
  void supabase.from('teo_checkout_payment_methods_v1').select('code,name,name_ar,name_fr,image_path,receiver_label_ar,receiver_label_fr,payment_number,beneficiary_name,payment_network,payment_type,qr_image_path,instructions_ar,instructions_fr,sender_label_ar,sender_label_fr').eq('is_active',true).eq('payment_currency','MRU').order('sort_order').then(r=>{if(!live)return;if(r.error){setPaymentError(t('تعذر تحميل طرق الدفع','Moyens de paiement indisponibles'));return}setMethods((r.data??[]) as Payment[])})
  return()=>{live=false}
 },[uid,revision])
 const total=rows.reduce((s,r)=>s+Math.round(Number(r.quote?.total_mru||0)*100),0)/100
 const ready=!!uid&&!loading&&cart.length>0&&rows.length===cart.length&&unavailable.length===0&&rows.every(r=>!r.error&&validQuote(r.quote,r.line.planId,r.plan.price))
 const allFields=ready&&rows.every(r=>hasRequired(r.group,values[r.line.id]||{},r.service.slug))
 const money=(n:number)=>formatCurrencyText(n.toLocaleString(ar?'ar-MR-u-nu-latn':'fr-FR',{maximumFractionDigits:2})+' MRU')
 const canSubmit=allFields&&!!name.trim()&&!!phone.trim()&&!!email&&!!selected&&!!sender.trim()&&!!proof&&terms&&!busy&&!pending
 function changeField(id:string,field:string,v:string|boolean){const normalized=typeof v==='string'&&(field==='player-id'||field==='zone-id')?v.replace(/[٠-٩۰-۹]/g,c=>String(c.charCodeAt(0)&15)):v;setValues(old=>({...old,[id]:{...old[id],[field]:normalized}}))}
 function changeCoupon(id:string,clear=false){setCoupons(prev=>({...prev,[id]:clear?'':(couponInput[id]||'').trim().toUpperCase()}));setSelected(null);setProof(null);setSender('')}
 async function checkPending(){
  if(!pending||lock.current)return
  lock.current=true;setBusy(true);setError('')
  try{
   const r=await supabase.from('teo_checkout_batches_v1').select('id').eq('id',pending.id).eq('user_id',uid).maybeSingle()
   if(r.error)throw r.error
   if(r.data){removePurchasedCartLines(pending.ids);savePending(uid,null);setPending(null);navigate('/panier/commande/'+r.data.id,{replace:true})}
   else setError(t('لم نجد السلة بعد. انتظر وأعد التحقق، أو تواصل مع الدعم قبل أي محاولة دفع أخرى.','Panier introuvable pour le moment. Attendez et revérifiez ou contactez le support avant tout autre paiement.'))
  }catch{setError(t('تعذر فحص الطلب. لا تعاود الدفع.','Vérification indisponible. Ne repayez pas.'))}
  finally{lock.current=false;setBusy(false)}
 }
 async function submit(){
  if(lock.current||!canSubmit||!proof||!selected)return
  if(!validMime[proof.type]||proof.size<1||proof.size>5*1024*1024){setError(t('الصورة يجب أن تكون PNG أو JPEG أو WebP وأقل من 5 MB.','Image PNG, JPEG ou WebP de 5 Mo maximum.'));return}
  lock.current=true;setBusy(true);setError('')
  let submitted:Pending|null=null
  try{
   const auth=await supabase.auth.getUser();if(auth.error||auth.data.user?.id!==uid)throw new Error('AUTH_CHANGED')
   await saveMissingCheckoutContact(auth.data.user,name,phone)
   const m=await supabase.from('teo_checkout_payment_methods_v1').select('code,payment_number,beneficiary_name,payment_network,payment_type,qr_image_path').eq('code',selected.code).eq('is_active',true).eq('payment_currency','MRU').maybeSingle()
   if(m.error||!m.data||m.data.payment_number!==selected.payment_number||m.data.beneficiary_name!==selected.beneficiary_name||m.data.payment_network!==selected.payment_network||m.data.payment_type!==selected.payment_type||m.data.qr_image_path!==selected.qr_image_path)throw new Error('PAYMENT_METHOD_CHANGED')
   const items=[]
   for(const r of rows){
    const service=await fetchPublicServiceBySlug(r.line.slug),group=service?.groups.find(g=>g.databaseId===r.line.groupId),plan=group?.plans.find(p=>p.databaseId===r.line.planId)
    if(!service||!group||!plan||service.availability!=='available'||group.availability!=='available'||plan.availability!=='available'||group.fulfillment.giftActivation==='snapchat'||!hasRequired(group,values[r.line.id]||{},service.slug))throw new Error('PRODUCT_CHANGED')
    const q=await quoteFor(r.line.planId,coupons[r.line.id]||null)
    if(!validQuote(q,r.line.planId,plan.price)||Number(q.total_mru)!==Number(r.quote?.total_mru)||q.discount_type!==r.quote?.discount_type)throw new Error('CART_PRICE_CHANGED')
    const clean:FieldValues={}
    for(const f of group.fulfillment.customerFields??[]){const v=values[r.line.id]?.[f.id];if(typeof v==='string')clean[f.id]=v.trim();else if(typeof v==='boolean')clean[f.id]=v}
    const emailField=group.fulfillment.customerFields?.find(f=>f.type==='email'),ownEmail=emailField?clean[emailField.id]:undefined
    items.push({service_slug:r.line.slug,group_id:r.line.groupId,plan_id:r.line.planId,customer_values:clean,customer_email:typeof ownEmail==='string'&&ownEmail?ownEmail:email,expected_total:Number(q.total_mru),coupon_code:coupons[r.line.id]||null})
   }
   if(authId.current!==uid)throw new Error('AUTH_CHANGED')
   const id=checkoutRequestId(),path=uid+'/CART-'+id+'.'+validMime[proof.type]
   const upload=await supabase.storage.from('payment-proofs').upload(path,proof,{cacheControl:'3600',contentType:proof.type,upsert:false})
   if(upload.error)throw upload.error
   submitted={id,ids:rows.map(r=>r.line.id)};savePending(uid,submitted);setPending(submitted)
   const result=await supabase.rpc('teo_customer_checkout_cart_v1',{p_request_id:id,p_items:items,p_customer_name:name.trim(),p_customer_phone:phone.trim(),p_customer_email:email,p_payment_method:selected.code,p_payment_sender_number:sender.trim(),p_payment_proof_path:path,p_payment_snapshot:{payment_number:selected.payment_number,beneficiary_name:selected.beneficiary_name,payment_network:selected.payment_network,payment_type:selected.payment_type,qr_image_path:selected.qr_image_path},p_expected_total:total,p_terms_accepted:terms,p_terms_version:termsVersion,p_terms_language:language})
   if(result.error){
    if(result.status>=400&&result.status<500&&result.status!==408){savePending(uid,null);setPending(null);submitted=null}
    throw result.error
   }
   if(result.data!==id)throw new Error('CART_RESPONSE_UNCERTAIN')
   removePurchasedCartLines(submitted.ids);savePending(uid,null);setPending(null);navigate('/panier/commande/'+id,{replace:true})
  }catch(e){console.error('Cart checkout failed',e);setError(t('تعذر إرسال السلة. إذا حولت المبلغ بالفعل فلا تدفع مرة أخرى؛ تحقق من الطلب أو تواصل مع الدعم.','Impossible d’envoyer le panier. Si le montant est déjà transféré, ne repayez pas ; vérifiez la commande ou contactez le support.'));if(!submitted){setSelected(null);setTerms(false);refresh(v=>v+1)}}
  finally{lock.current=false;setBusy(false)}
 }
 const disabled=busy||!!pending
 const contactReady=!!name.trim()&&!!phone.trim()&&!!email
 const transferReady=ready&&allFields&&contactReady&&terms&&!pending
 const nextHint=!ready?t('تحقق من الباقات أولًا.','Vérifiez les offres.'):!allFields?t('أكمل البيانات المطلوبة للباقات.','Complétez les informations requises des offres.'):!contactReady?t('أكمل الاسم ورقم الهاتف.','Complétez votre nom et votre téléphone.'):!terms?t('وافق على الشروط للمتابعة.','Acceptez les conditions pour continuer.'):!selected?t('اختر وسيلة الدفع.','Choisissez le moyen de paiement.'):!sender.trim()?t('أدخل رقم المرسل أو معرّفه.','Indiquez le numéro ou l’identifiant de l’expéditeur.'):!proof?t('أضف صورة إثبات الدفع.','Ajoutez la capture du paiement.'):''
 function chooseProof(file:File|undefined){
  if(!file)return
  if(!validMime[file.type]||file.size<1||file.size>5*1024*1024){
   setProof(null)
   setError(t('اختر صورة PNG أو JPG أو WEBP (5 MB كحد أقصى).','Choisissez une image PNG, JPG ou WEBP (5 Mo max).'))
   return
  }
  setProof(file);setError('')
 }
 function clearProof(){setProof(null)}
 return <main dir={ar?'rtl':'ltr'} className="teo-cart-page min-h-[65vh] py-5 sm:py-8"><Container>
  <div className="mx-auto max-w-xl space-y-3">
   <div className="flex items-center justify-between gap-3"><div><h1 className="flex items-center gap-2 text-xl font-black sm:text-2xl"><ShoppingCart size={23}/>{t('سلتي','Mon panier')}</h1><p className="mt-1 text-sm opacity-70">{cart.length} {t('باقات','offres')}</p></div><Link className="text-sm font-bold text-blue-400" to="/services-numeriques">{t('متابعة التسوق','Continuer mes achats')}</Link></div>
   {!authReady?<p>{t('جار التحميل…','Chargement…')}</p>:!uid?<div className="tc-panel p-5 space-y-3"><p>{t('سجل الدخول لمراجعة الباقات والدفع. تبقى اختياراتك محفوظة في السلة.','Connectez-vous pour vérifier les offres et payer. Votre sélection reste dans le panier.')}</p><Link className="tc-primary inline-flex" to="/connexion?redirect=%2Fpanier">{t('تسجيل الدخول','Connexion')}</Link></div>:null}
   {pending&&<div className="tc-panel space-y-3 p-4 border-amber-500/50"><p className="font-bold">{t('عملية قيد التحقق. لا تدفع مرة أخرى.','Paiement en cours de vérification. Ne repayez pas.')}</p><button className="tc-primary" type="button" disabled={busy} onClick={()=>void checkPending()}>{t('التحقق من السلة المرسلة','Vérifier le panier envoyé')}</button><Link to="/assistance?inbox=1" className="block text-sm text-blue-400">{t('التواصل مع الدعم','Contacter le support')}</Link></div>}
   {error&&<p role="alert" className="tc-panel p-4 text-sm text-rose-400">{error}</p>}
   {cart.length===0&&!pending?<div className="tc-panel space-y-3 p-6 text-center"><p>{t('سلتك فارغة','Votre panier est vide')}</p><Link to="/services-numeriques" className="tc-primary inline-flex">{t('تصفح الخدمات','Voir les services')}</Link></div>:uid&&<div className="grid gap-4 mx-auto max-w-xl">
    <div className="space-y-3">
     {loading&&<p className="tc-panel p-4">{t('جار التحقق من الأسعار والتوفر…','Vérification des prix et des offres…')}</p>}
     {unavailable.map(id=><div key={id} className="tc-panel flex items-center justify-between gap-2 p-4 text-sm"><p>{t('هذه الباقة لم تعد متاحة في السلة.','Cette offre n’est plus disponible dans le panier.')}</p><button type="button" disabled={disabled||!!selected} onClick={()=>removeCartLine(id)} aria-label={t('حذف','Supprimer')} className="text-rose-400"><Trash2 size={18}/></button></div>)}
     {rows.map(r=>{const warning=getLocalizedFulfillmentWarning(r.service.slug,r.group,language);const deliveryHint=checkoutDeliveryHint(r.group.fulfillment.type,r.group.fulfillment.customerFields.map(f=>f.id),language==='ar');const renderField = (f:NonNullable<PublicServiceGroup['fulfillment']['customerFields']>[number])=>{const lf=getLocalizedCustomerField(r.service.slug,r.group.id,f,language),v=values[r.line.id]?.[f.id];return f.type==='checkbox'?<label key={f.id} className="flex items-center gap-2 text-sm"><input type="checkbox" disabled={disabled} checked={v===true} onChange={e=>changeField(r.line.id,f.id,e.target.checked)}/>{lf.label}{f.required?' *':''}</label>:<label key={f.id} className="block text-sm"><span>{lf.label}{f.required?' *':''}</span><input className="tc-input mt-1" disabled={disabled} type={f.type==='email'?'email':'text'} inputMode={f.type==='player_id'||f.id==='zone-id'?'numeric':undefined} value={typeof v==='string'?v:''} maxLength={f.id==='zone-id'?12:f.type==='player_id'?32:1000} placeholder={lf.placeholder} onChange={e=>changeField(r.line.id,f.id,e.target.value)}/>{socialFieldError(f.id,v,language==='ar',r.service.slug)&&<small role="alert" className="block text-rose-600">{socialFieldError(f.id,v,language==='ar',r.service.slug)}</small>}{lf.helpText&&<small className="opacity-70">{lf.helpText}</small>}</label>};return <section key={r.line.id} className="tc-panel space-y-3 p-4">
       <div className="flex items-start justify-between gap-3"><div className="min-w-0"><h2 className="font-black"><Link to={'/services-numeriques/'+encodeURIComponent(r.line.slug)}>{getLocalizedServiceName(r.service,language)}</Link></h2><p className="text-sm opacity-80">{getLocalizedGroupShortName(r.group,language)} · {getLocalizedPlanLabel(r.plan,language)}</p></div><div className="shrink-0 text-end"><b>{r.quote&&validQuote(r.quote,r.line.planId,r.plan.price)?money(Number(r.quote.total_mru)):t('غير متاح','Indisponible')}</b><button type="button" className="ms-2 align-middle text-rose-400" disabled={disabled||!!selected} onClick={()=>removeCartLine(r.line.id)} aria-label={t('حذف الباقة','Supprimer l’offre')}><Trash2 size={18}/></button></div></div>
       {deliveryHint&&<p className="rounded-xl border border-slate-400/30 p-3 text-xs leading-5 opacity-90">{deliveryHint}</p>}{warning&&<p className="text-xs leading-5 text-amber-500">{warning}</p>}
       {(r.group.fulfillment.customerFields??[]).filter(f=>f.required).map(renderField)}
       {(r.group.fulfillment.customerFields??[]).some(f=>!f.required)&&<details><summary className="cursor-pointer text-xs text-blue-400">{t('معلومات اختيارية','Informations facultatives')}</summary><div className="mt-2 space-y-2">{(r.group.fulfillment.customerFields??[]).filter(f=>!f.required).map(renderField)}</div></details>}
       {(r.quote?.discount_type!=='flash_sale'||coupons[r.line.id]||r.error)&&<details open={coupons[r.line.id]||r.error?true:undefined}><summary className="cursor-pointer text-xs font-semibold text-blue-400">{t('لديك كوبون؟','Code promo ?')}</summary><div className="mt-2 flex gap-2"><input aria-label={t('كوبون','Code promo')} className="tc-input min-w-0" disabled={disabled||!!selected} value={couponInput[r.line.id]??coupons[r.line.id]??''} onChange={e=>setCouponInput(v=>({...v,[r.line.id]:e.target.value}))} maxLength={40} placeholder={t('كوبون (اختياري)','Code promo (facultatif)')}/><button type="button" disabled={disabled||!!selected||loading||!(couponInput[r.line.id]||'').trim()} className="tc-small" onClick={()=>changeCoupon(r.line.id)}>{t('تطبيق','Appliquer')}</button>{coupons[r.line.id]&&<button type="button" disabled={disabled||!!selected} className="tc-small" onClick={()=>{setCouponInput(v=>({...v,[r.line.id]:''}));changeCoupon(r.line.id,true)}}>{t('إزالة','Retirer')}</button>}</div></details>}
       {r.error&&<p role="alert" className="text-xs text-rose-400">{t('السعر أو الكوبون غير صالح للسلة. الكوبونات المجانية تُستخدم منفردة.','Prix ou code non valable dans le panier. Les coupons gratuits s’utilisent séparément.')}</p>}
     </section>})}
     {!!cart.length&&!ready&&!loading&&!selected&&<button type="button" disabled={disabled} className="tc-small inline-flex items-center gap-2" onClick={()=>{setSelected(null);setSender('');setProof(null);refresh(v=>v+1)}}><RefreshCw size={15}/>{t('تحديث الأسعار','Actualiser les prix')}</button>}
     <MissingCheckoutContact key={uid} ar={ar} name={name} phone={phone} onName={setName} onPhone={setPhone} disabled={disabled}/>
    </div>
    <aside className="space-y-3">
      <section className="tc-panel tc-summary">
        <div className="tc-total"><h2>{t('المجموع','Total à payer')}</h2><strong dir="ltr">{ready?money(total):'—'}</strong></div>
        <p className="tc-caption">{t('دفعة واحدة لجميع الباقات.','Un seul transfert pour toutes les offres.')}</p>
      </section>
      <section className="tc-panel tc-payment" aria-labelledby="tc-payment-title">
        <h2 id="tc-payment-title" className="tc-payment-title"><ShieldCheck size={19}/>{t('الدفع','Paiement')}</h2>
        {paymentError&&<p role="alert" className="tc-error">{paymentError}</p>}
        {pending?<p role="status" className="tc-caption">{t('الطلب قيد التحقق. لا تدفع مرة أخرى.','Commande en cours de vérification. Ne repayez pas.')}</p>:!ready?<p className="tc-caption">{nextHint}</p>:<>
          {methods.length>0?<SimplePaymentPicker ar={ar} methods={methods} selectedCode={selected?.code||''} disabled={disabled} onChoose={m=>{
            if(selected?.code===m.code)return
            if(selected&&(transferReady||proof||sender.trim())&&!window.confirm(t('إذا دفعت بالفعل، لا تغير وسيلة الدفع. هل أنت متأكد أنك لم تدفع؟','Si vous avez déjà payé, ne changez pas de moyen. Confirmez-vous ne pas avoir payé ?')))return
            setSelected(m);setSender('');clearProof()
          }}/>:<p className="tc-caption">{t('لا توجد طريقة دفع متاحة','Aucun moyen de paiement disponible')}</p>}
          <SimpleConsent ar={ar} accepted={terms} onChange={setTerms} disabled={disabled}/>
          {selected&&!transferReady&&<p role="status" className="tc-caption">{nextHint}</p>}
          {!selected&&methods.length>0&&terms&&<p className="tc-caption">{nextHint}</p>}
          {selected&&transferReady&&<>
            <SimpleTransfer ar={ar} method={selected} amount={money(total)} disabled={disabled} onError={setError}/>
            <label className="teo-simple-field"><span>{(ar?selected.sender_label_ar:selected.sender_label_fr)||t('رقم المرسل','Numéro de l’expéditeur')}</span><input dir="ltr" className="teo-simple-input" inputMode={selected.payment_type==='phone_number'?'tel':'text'} autoComplete="off" disabled={disabled} required value={sender} onChange={e=>{setSender(e.target.value);setError('')}} maxLength={100} placeholder={t('رقم الحساب الذي دفعت منه','Compte ayant effectué le transfert')}/></label>
            <SimpleProof ar={ar} proof={proof} disabled={disabled} onChange={e=>chooseProof(e.currentTarget.files?.[0])} onRemove={clearProof}/>
            {error&&!pending&&<p role="alert" className="tc-error">{error}</p>}
            {!canSubmit&&!busy&&nextHint&&<p role="status" className="tc-caption">{nextHint}</p>}
            <button type="button" className="tc-primary tc-submit" disabled={!canSubmit} onClick={()=>void submit()}>{busy?t('جار إرسال الطلب…','Envoi…'):t('إرسال الطلب','Envoyer la commande')}</button>
            <p className="tc-caption tc-center">{t('بعد تأكيد الدفع، تابع استلام الخدمات من طلباتك.','Après validation du paiement, retrouvez vos services dans Mes commandes.')}</p>
          </>}
          {selected&&<button type="button" disabled={disabled} className="tc-change" onClick={()=>{if(!window.confirm(t('هل أنت متأكد أنك لم تحول أي مبلغ؟','Confirmez-vous ne pas avoir effectué de transfert ?')))return;setSelected(null);clearProof();setSender('')}}>{t('تعديل السلة قبل الدفع','Modifier le panier avant paiement')}</button>}
        </>}
      </section>
    </aside>
   </div>}
  </div>
 </Container></main>
}

// TEO DIGITAL REPAIR V7
