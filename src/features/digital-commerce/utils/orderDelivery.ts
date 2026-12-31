// TEO_FINAL_EXPERIENCE_V1
import { directTargetFieldIds, validSocialField } from './socialOrderFields'
export function hasDirectSocialTarget(values?:Record<string,unknown>|null,serviceSlug?:string|null){
 if(!values||values['social-email']||values['social-verification'])return false
 const ids=directTargetFieldIds.filter(id=>typeof values[id]==='string'&&String(values[id]).trim())
 return ids.length>0&&ids.every(id=>validSocialField(id,values[id],serviceSlug))
}
export const manualFulfillmentTypes = ['customer_email','automatic_chat'] as const

export function needsOrderContact(type: string | null, status: string, serviceSlug?: string | null, values?:Record<string,unknown>|null) {
  return serviceSlug !== 'esim' && !(type==='automatic_chat'&&hasDirectSocialTarget(values,serviceSlug)) && manualFulfillmentTypes.some(item=>item===type) && (status==='payment_confirmed'||status==='processing')
}

export function normalizeOrderWhatsAppNumber(value: unknown): string {
  if(typeof value!=='string'||!/^[+0-9 ()-]+$/.test(value.trim()))return ''
  const digits=value.replace(/[^0-9]/g,'')
  const normalized=digits.length===8?'222'+digits:digits.replace(/^00/,'')
  return /^222[0-9]{8}$/.test(normalized)?normalized:''
}

export function safeDeliveryLink(value: string | null): string {
  if(!value)return ''
  try{
    const url=new URL(value.trim())
    return (url.protocol==='https:'||url.protocol==='http:')&&url.hostname&&!url.username&&!url.password?url.href:''
  }catch{return ''}
}

export type OrderContactSummary = {
  reference:string
  service:string
  group:string
  plan:string
  duration:string
  quantity:number|null
  status:'payment_confirmed'|'processing'
}

// An explicit whitelist: never attach customer fields, payment proof,
// credentials, codes, activation URLs, or arbitrary order metadata.
export function orderContactMessage(summary:OrderContactSummary,ar:boolean):string {
  const t=(a:string,f:string)=>ar?a:f
  const clean=(s:string)=>s.replace(/[\r\n\u0000-\u001f\u007f]/g,' ').trim().slice(0,180)
  const line=(label:string,value:string)=>value.trim()?label+' : '+clean(value):''
  return [
    t('مرحبًا TEO STORE، أريد إكمال تنفيذ طلبي المدفوع.','Bonjour TEO STORE, je souhaite finaliser ma commande payée.'),
    line(t('رقم الطلب','Commande'),summary.reference),
    line(t('الخدمة','Service'),summary.service),
    line(t('النوع','Type'),summary.group),
    line(t('الباقة','Forfait'),summary.plan),
    line(t('المدة','Durée'),summary.duration),
    Number.isFinite(summary.quantity)&&Number(summary.quantity)>0?line(t('الكمية','Quantité'),String(summary.quantity)):'',
    line(t('الحالة','État'),summary.status==='payment_confirmed'?t('تم تأكيد الدفع','Paiement confirmé'):t('قيد التجهيز','En préparation')),
  ].filter(Boolean).join('\n')
}

export function deliveryMethod(type:string|null,ar:boolean){
 const t=(a:string,f:string)=>ar?a:f
 switch(type){
  case 'account_credentials':return {title:t('حساب جاهز','Compte prêt'),waiting:t('ستجد بيانات الدخول هنا بعد تجهيز الطلب.','Les identifiants seront disponibles ici après préparation.')}
  case 'activation_code':return {title:t('مفتاح التفعيل','Clé d’activation'),waiting:t('سيظهر مفتاح التفعيل هنا عند إرسال الخدمة.','La clé d’activation apparaîtra ici après envoi.')}
  case 'activation_link':return {title:t('رابط التفعيل','Lien d’activation'),waiting:t('سيظهر رابط التفعيل هنا عند إرسال الخدمة.','Le lien d’activation apparaîtra ici après envoi.')}
  case 'activation_code_or_link':return {title:t('رمز أو رابط التفعيل','Code ou lien d’activation'),waiting:t('سيظهر رمز أو رابط التفعيل هنا.','Le code ou lien d’activation apparaîtra ici.')}
  case 'customer_email':return {title:t('تفعيل على حسابك','Activation sur votre compte'),waiting:t('أكمل الطلب من زر واتساب بعد تأكيد الدفع.','Finalisez via le bouton WhatsApp après validation du paiement.')}
  case 'automatic_chat':return {title:t('تنفيذ مع فريق المتجر','Traitement avec notre équipe'),waiting:t('أكمل الطلب من زر واتساب بعد تأكيد الدفع.','Finalisez via le bouton WhatsApp après validation du paiement.')}
  case 'player_id_verification':return {title:t('شحن بمعرف اللاعب','Recharge par ID joueur'),waiting:t('سيتم شحن حساب اللاعب المسجل في الطلب.','La recharge sera effectuée sur l’identifiant enregistré dans la commande.')}
  default:return {title:t('استلام الخدمة','Réception du service'),waiting:t('ستجد تفاصيل الاستلام هنا عندما يصبح الطلب جاهزًا.','Les détails de réception seront disponibles ici lorsque la commande sera prête.')}
 }
}
