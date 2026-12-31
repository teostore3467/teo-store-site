// Uses the existing fulfillment types and configured customerFields JSON.
export const socialPresets = [
 {id:'social-profile',type:'automatic_chat',fr:'Abonnés · lien du profil ou @pseudo',ar:'المتابعون · رابط الحساب أو اسم المستخدم',field:{id:'social-profile',label:'Lien du profil ou nom d’utilisateur',type:'text',required:true,placeholder:'https://… ou @pseudo',helpText:'Indiquez le profil public à traiter. Aucun mot de passe.'}},
 {id:'social-post',type:'automatic_chat',fr:'J’aime / vues · lien de la publication',ar:'الإعجابات / المشاهدات · رابط المنشور',field:{id:'social-post',label:'Lien de la publication ou vidéo',type:'text',required:true,placeholder:'https://…',helpText:'Collez le lien public exact de la publication ou vidéo.'}},
 {id:'social-coins-email',type:'customer_email',fr:'Recharge sur e-mail · assistance après paiement',ar:'شحن العملات بالبريد · تواصل بعد الدفع',field:{id:'social-email',label:'E-mail du compte à recharger',type:'email',required:true,placeholder:'adresse@exemple.com',helpText:'Utilisez votre e-mail. Contactez l’équipe après confirmation du paiement.'}},
 {id:'social-verification',type:'automatic_chat',fr:'Vérification du compte · assistance après paiement',ar:'التوثيق · تواصل بعد الدفع',field:{id:'social-verification',label:'Lien public du compte à vérifier ou @pseudo',type:'text',required:true,placeholder:'https://… ou @pseudo',helpText:'Indiquez le compte concerné. La faisabilité de la vérification dépend de la plateforme.'}},
] as const
// Supplier fields are independent from the older admin presets.
const supplierLinkFields = ['teo-supplier-profile','teo-supplier-post','teo-supplier-channel']
export const directTargetFieldIds: readonly string[] = ['social-profile','social-post',...supplierLinkFields,'teo-supplier-username','teo-supplier-id']
const platformDomains: Record<string,readonly string[]> = {
 'instagram-engagement':['instagram.com'],
 'facebook-engagement':['facebook.com','fb.com','fb.watch'],
 'tiktok-engagement':['tiktok.com'],
 'youtube-engagement':['youtube.com','youtu.be'],
 'telegram-engagement':['t.me','telegram.me'],
}
export function validSocialField(id:string,value:unknown,serviceSlug?:string|null):boolean{
 if(id==='teo-assist-username')return typeof value==='string'&&/^@?[A-Za-z0-9][A-Za-z0-9._-]{0,29}$/.test(value.trim())
 if(id==='player-id'||id==='zone-id'||id==='teo-supplier-zone')return typeof value==='string'&&(id==='player-id'?/^[0-9]{1,32}$/:/^[0-9]{1,12}$/).test(value.trim())
 if(id==='teo-supplier-username')return typeof value==='string'&&/^@?[A-Za-z0-9_]{1,80}$/.test(value.trim())
 if(id==='teo-supplier-id')return typeof value==='string'&&/^[A-Za-z0-9][A-Za-z0-9_.-]{0,79}$/.test(value.trim())
 const supplierLink=supplierLinkFields.includes(id)
 if(!supplierLink&&!['social-profile','social-post','social-verification'].includes(id))return true
 if(typeof value!=='string')return false
 const input=value.trim()
 if(input.length===0||input.length>1000)return false
 if(!supplierLink&&id!=='social-post'&&/^@?[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,79}$/.test(input))return true
 if(supplierLink&&!/^https:\/\/[A-Za-z0-9][A-Za-z0-9.-]*\.[A-Za-z0-9-]+\/[^\s?#][^\s]*$/i.test(input))return false
 try{
  const url=new URL(input)
  if(url.protocol!=='https:'||!url.hostname.includes('.')||url.username||url.password||url.pathname==='/')return false
  const domains=supplierLink&&serviceSlug?platformDomains[serviceSlug]:undefined
  return !domains||domains.some(domain=>url.hostname===domain||url.hostname.endsWith('.'+domain))
 }catch{return false}
}
export function socialFieldError(id:string,value:unknown,arabic:boolean,serviceSlug?:string|null):string{
 if(typeof value!=='string'||!value.trim()||validSocialField(id,value,serviceSlug))return ''
 if(id==='teo-assist-username')return arabic?'أدخل اسم المستخدم فقط، دون رابط أو مسافات.':'Saisissez le nom d’utilisateur exact, sans lien ni espace.'
 if(id==='player-id'||id==='zone-id'||id==='teo-supplier-zone')return arabic?'أدخل المعرّف بالأرقام فقط وتحقق من صحته.':'Saisissez uniquement les chiffres de l’identifiant.'
 if(id==='teo-supplier-username')return arabic?'أدخل اسم المستخدم الصحيح بالأحرف اللاتينية والأرقام أو الشرطة السفلية، وليس رابطًا.':'Saisissez le nom d’utilisateur exact (lettres latines, chiffres, tiret bas), pas un lien.'
 if(id==='teo-supplier-id')return arabic?'أدخل معرّف الحساب كما يظهر في التطبيق، دون مسافات أو روابط.':'Saisissez l’identifiant exact du compte, sans espace ni lien.'
 if(supplierLinkFields.includes(id))return arabic?'أدخل رابط https:// صالحًا من المنصة المطلوبة، للحساب أو المنشور أو المجموعة المحددة.':'Saisissez un lien https:// valide de la plateforme demandée, vers le profil, la publication ou le groupe concerné.'
 return id==='social-post'?(arabic?'أدخل رابط المنشور أو الفيديو بصيغة https://.':'Indiquez le lien https:// de la publication ou de la vidéo.'):(arabic?'أدخل رابط الحساب أو اسم المستخدم الصحيح.':'Indiquez un lien https:// ou un nom d’utilisateur valide.')
}
export function checkoutDeliveryHint(type:string,fieldIds:readonly string[],arabic:boolean):string{
 const t=(a:string,f:string)=>arabic?a:f
 if(type==='automatic_chat'&&fieldIds.includes('teo-assist-username'))return t('بعد تأكيد الدفع، افتح محادثة الطلب أو زر التواصل مع خدمة الزبناء. سجل الدخول بنفسك على جهازك، ولا تشارك كلمة المرور أو رمز التحقق.','Après validation du paiement, ouvrez la conversation de commande ou le bouton de contact. Connectez-vous vous-même sur votre appareil. Ne partagez ni mot de passe ni code de vérification.')
 if(type==='automatic_chat'&&!fieldIds.includes('social-email')&&!fieldIds.includes('social-verification')&&fieldIds.some(id=>directTargetFieldIds.includes(id)))return t('يرجى التأكد من الرابط أو الحساب؛ سننفذ الخدمة عليه بعد تأكيد الدفع.','Vérifiez la cible : le traitement sera effectué après validation du paiement.')
 if(type==='player_id_verification')return t('سيتم الشحن إلى معرّف اللاعب المسجّل بعد تأكيد الدفع. تحقق منه؛ لا نطلب كلمة مرور.','La recharge sera effectuée sur l’identifiant saisi après validation du paiement. Vérifiez-le. Aucun mot de passe requis.')
 if(type==='customer_email'||type==='automatic_chat')return t('بعد تأكيد الدفع، افتح طلبك واضغط زر واتساب المخصص لإكمال الخدمة. لا ترسل كلمة المرور أو رمز التحقق.','Après validation du paiement, ouvrez votre commande et utilisez le bouton WhatsApp de livraison. Ne communiquez ni mot de passe ni code de vérification.')
 return ''
}
