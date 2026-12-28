// Uses the existing fulfillment types and configured customerFields JSON.
export const socialPresets = [
 {id:'social-profile',type:'automatic_chat',fr:'Abonnés · lien du profil ou @pseudo',ar:'المتابعون · رابط الحساب أو اسم المستخدم',field:{id:'social-profile',label:'Lien du profil ou nom d’utilisateur',type:'text',required:true,placeholder:'https://… ou @pseudo',helpText:'Indiquez le profil public à traiter. Aucun mot de passe.'}},
 {id:'social-post',type:'automatic_chat',fr:'J’aime / vues · lien de la publication',ar:'الإعجابات / المشاهدات · رابط المنشور',field:{id:'social-post',label:'Lien de la publication ou vidéo',type:'text',required:true,placeholder:'https://…',helpText:'Collez le lien public exact de la publication ou vidéo.'}},
 {id:'social-coins-email',type:'customer_email',fr:'Recharge sur e-mail · assistance après paiement',ar:'شحن العملات بالبريد · تواصل بعد الدفع',field:{id:'social-email',label:'E-mail du compte à recharger',type:'email',required:true,placeholder:'adresse@exemple.com',helpText:'Utilisez votre e-mail. Contactez l’équipe après confirmation du paiement.'}},
 {id:'social-verification',type:'automatic_chat',fr:'Vérification du compte · assistance après paiement',ar:'التوثيق · تواصل بعد الدفع',field:{id:'social-verification',label:'Lien public du compte à vérifier ou @pseudo',type:'text',required:true,placeholder:'https://… ou @pseudo',helpText:'Indiquez le compte concerné. La faisabilité de la vérification dépend de la plateforme.'}},
] as const
export function validSocialField(id:string,value:unknown):boolean{
 if(!['social-profile','social-post','social-verification'].includes(id))return true
 if(typeof value!=='string')return false
 const input=value.trim()
 if(input.length===0||input.length>1000)return false
 if(id!=='social-post'&&/^@?[a-zA-Z0-9_][a-zA-Z0-9_.-]{0,79}$/.test(input))return true
 try{const url=new URL(input);return url.protocol==='https:'&&!!url.hostname&&url.hostname.includes('.')&&!url.username&&!url.password&&url.pathname!=='/'}catch{return false}
}
export function socialFieldError(id:string,value:unknown,arabic:boolean):string{
 if(typeof value!=='string'||!value.trim()||validSocialField(id,value))return ''
 return id==='social-post'?(arabic?'أدخل رابط المنشور أو الفيديو بصيغة https://.':'Indiquez le lien https:// de la publication ou de la vidéo.'):(arabic?'أدخل رابط الحساب أو اسم المستخدم الصحيح.':'Indiquez un lien https:// ou un nom d’utilisateur valide.')
}
export function checkoutDeliveryHint(type:string,fieldIds:readonly string[],arabic:boolean):string{
 const t=(a:string,f:string)=>arabic?a:f
 if(fieldIds.includes('social-post')||fieldIds.includes('social-profile'))return t('يرجى التأكد من الرابط أو الحساب؛ سننفذ الخدمة عليه بعد تأكيد الدفع.','Vérifiez la cible : le traitement sera effectué après validation du paiement.')
 if(type==='customer_email'||type==='automatic_chat')return t('بعد تأكيد الدفع، افتح طلبك واضغط زر واتساب المخصص لإكمال الخدمة. لا ترسل كلمة المرور أو رمز التحقق.','Après validation du paiement, ouvrez votre commande et utilisez le bouton WhatsApp de livraison. Ne communiquez ni mot de passe ni code de vérification.')
 return ''
}
