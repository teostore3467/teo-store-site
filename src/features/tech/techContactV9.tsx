import {MessageCircle} from 'lucide-react'
import {useTechLanguage} from './tech'

export function normalizeWhatsApp(value:string):string|null{
 let n=value.replace(/[٠-٩۰-۹]/g,d=>String(d.charCodeAt(0)-(d.charCodeAt(0)>=0x6f0?0x6f0:0x660))).trim().replace(/[\s()-]/g,'')
 if(/^00/.test(n))n='+'+n.slice(2)
 if(/^[1-9][0-9]{7}$/.test(n))n='+222'+n
 return /^\+[1-9][0-9]{7,14}$/.test(n)&&(!n.startsWith('+222')||n.length===12)?n:null
}
export function WhatsAppField({value,onChange,disabled=false}:{value:string;onChange:(v:string)=>void;disabled?:boolean}){
 const {t}=useTechLanguage(),invalid=!!value.trim()&&!normalizeWhatsApp(value)
 return <label className="tech9-contact"><span><MessageCircle size={18}/>{t('رقم واتساب للتتبع (إلزامي)','WhatsApp pour le suivi (obligatoire)')}</span><input type="tel" dir="ltr" autoComplete="tel" inputMode="tel" required value={value} maxLength={30} disabled={disabled} onChange={e=>onChange(e.target.value)} onBlur={()=>{const n=normalizeWhatsApp(value);if(n)onChange(n)}} placeholder="+222 XX XX XX XX" aria-invalid={invalid}/><small>{invalid?t('أدخل رقمًا موريتانيًا من 8 أرقام أو رقمًا دوليًا صحيحًا.','Saisissez 8 chiffres mauritaniens ou un numéro international valide.'):t('نستخدم هذا الرقم لإبلاغك بحالة طلبك حتى التسليم.','Ce numéro sert à vous informer du suivi jusqu’à la livraison.')}</small></label>
}
export function WhatsAppUpdate({phone,message}:{phone?:string|null;message:string}){
 const {t}=useTechLanguage(),n=normalizeWhatsApp(phone??'')
 if(!n)return <small>{t('لا يوجد رقم واتساب مؤكد لهذا الطلب القديم.','Aucun numéro WhatsApp valide pour cette ancienne commande.')}</small>
 return <a className="tech-secondary tech9-wa-link" href={'https://wa.me/'+n.slice(1)+'?text='+encodeURIComponent(message)} target="_blank" rel="noopener noreferrer"><MessageCircle size={18}/>{t('إرسال تحديث عبر واتساب','Envoyer le suivi sur WhatsApp')}</a>
}
