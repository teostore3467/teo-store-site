import { useEffect, useState, type ChangeEvent } from 'react'
import { Check, Copy, Upload, Wallet } from 'lucide-react'
import { SignedPaymentQr, useSignedPaymentAssets } from './SignedPaymentAssets'
import { copyText } from '../../../lib/copyText'
import { supabase } from '../../../lib/supabase'
import './SimpleCheckout.css'

type ContactUser={id:string;phone?:string|null;user_metadata?:Record<string,unknown>}
const clean=(v:unknown)=>typeof v==='string'?v.trim():''
export function readCheckoutContact(user:ContactUser|null|undefined){
 const metadata=user?.user_metadata
 return {name:clean(metadata?.full_name)||clean(metadata?.name),phone:clean(metadata?.phone)||clean(user?.phone)}
}
function normalizePhone(value:string){
 let phone=value.trim().replace(/[٠-٩]/g,d=>String('٠١٢٣٤٥٦٧٨٩'.indexOf(d))).replace(/[۰-۹]/g,d=>String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d))).replace(/[\s().-]/g,'')
 if(phone.startsWith('00'))phone='+'+phone.slice(2)
 if(/^\d{8}$/.test(phone))phone='+222'+phone
 return phone
}
// Only fill missing profile metadata, never replace saved contact details or login phone.
// A metadata write failure must not prevent recording an already-paid order.
export async function saveMissingCheckoutContact(user:ContactUser,name:string,phone:string){
 const saved=readCheckoutContact(user),data:Record<string,string>={}
 const normalized=normalizePhone(phone)
 if(!saved.name&&name.trim()&&name.trim().length<=100)data.full_name=name.trim()
 if(!saved.phone&&/^\+[1-9]\d{7,14}$/.test(normalized)&&(!normalized.startsWith('+222')||/^\+222\d{8}$/.test(normalized)))data.phone=normalized
 if(!Object.keys(data).length)return
 try{const r=await supabase.auth.updateUser({data});if(r.error)console.warn('Unable to retain missing contact metadata')}
 catch{console.warn('Unable to retain missing contact metadata')}
}
type ContactProps={ar:boolean;name:string;phone:string;onName:(v:string)=>void;onPhone:(v:string)=>void;disabled?:boolean}
export function MissingCheckoutContact({ar,name,phone,onName,onPhone,disabled}:ContactProps){
 const [nameMissing]=useState(()=>!name.trim()),[phoneMissing]=useState(()=>!phone.trim())
 if(!nameMissing&&!phoneMissing)return null
 return <section className="teo-simple-contact teo-simple-stack">
  <h2 className="teo-simple-heading">{ar?'أكمل بيانات حسابك':'Complétez votre compte'}</h2>
  {nameMissing&&<label className="teo-simple-field"><span>{ar?'الاسم':'Nom'}</span><input className="teo-simple-input" autoComplete="name" maxLength={100} value={name} disabled={disabled} required onChange={e=>onName(e.target.value)}/></label>}
  {phoneMissing&&<label className="teo-simple-field"><span>{ar?'رقم الهاتف':'Téléphone'}</span><input className="teo-simple-input" autoComplete="tel" type="tel" dir="ltr" maxLength={100} value={phone} disabled={disabled} required onChange={e=>onPhone(e.target.value)}/></label>}
 </section>
}
export type SimplePaymentMethod={
 code:string;name:string;name_ar?:string|null;name_fr?:string|null;image_path?:string|null;payment_number:string;
 beneficiary_name?:string|null;payment_network?:string|null;qr_image_path?:string|null;instructions_ar?:string|null;instructions_fr?:string|null;
 sender_label_ar?:string|null;sender_label_fr?:string|null;receiver_label_ar?:string|null;receiver_label_fr?:string|null;
}
type PickerProps<T extends SimplePaymentMethod>={ar:boolean;methods:T[];selectedCode:string;onChoose:(method:T)=>void;disabled?:boolean}
export function SimplePaymentPicker<T extends SimplePaymentMethod>({ar,methods,selectedCode,onChoose,disabled}:PickerProps<T>){
 const urls=useSignedPaymentAssets(methods.map(m=>m.image_path))
 const [broken,setBroken]=useState<Record<string,string>>({})
 if(!methods.length)return null
 return <div className="teo-simple-methods" role="group" aria-label={ar?'وسيلة الدفع':'Moyen de paiement'}>
 {methods.map(m=>{
  const url=m.image_path?urls[m.image_path]:'',chosen=m.code===selectedCode,label=(ar?m.name_ar:m.name_fr)||m.name
  return <button type="button" className="teo-simple-method" key={m.code} aria-pressed={chosen} disabled={disabled} onClick={()=>onChoose(m)}>
    <span className="teo-simple-payment-logo">{url&&broken[m.code]!==url?<img src={url} alt="" onError={()=>setBroken(old=>({...old,[m.code]:url}))}/>:<Wallet size={23} strokeWidth={1.8} aria-hidden="true"/>}</span>
    <span className="teo-simple-method-name">{label}</span>
    {chosen&&<span className="teo-simple-selected-icon" aria-hidden="true"><Check size={13}/></span>}
  </button>
 })}
 </div>
}
type TransferProps={ar:boolean;method:SimplePaymentMethod;amount:string;disabled?:boolean;onError:(message:string)=>void}
export function SimpleTransfer({ar,method,amount,disabled,onError}:TransferProps){
 const [copied,setCopied]=useState(false)
 useEffect(()=>{setCopied(false)},[method.code,method.payment_number])
 return <div className="teo-simple-transfer">
  <div className="teo-simple-transfer-total"><span>{ar?'المبلغ المطلوب':'Montant à transférer'}</span><b><bdi>{amount}</bdi></b></div>
  <div className="teo-simple-transfer-number">
    <div><span>{(ar?method.receiver_label_ar:method.receiver_label_fr)|| (ar?'رقم المستفيد':'Numéro du bénéficiaire')}</span><strong dir="ltr">{method.payment_number}</strong></div>
    <button type="button" disabled={disabled} className="teo-simple-copy" onClick={()=>void copyText(method.payment_number).then(()=>setCopied(true)).catch(()=>onError(ar?'تعذر النسخ. انسخ الرقم يدويًا.':'Copie impossible. Copiez le numéro manuellement.'))}>{copied?<Check size={16}/>:<Copy size={16}/>} {copied?(ar?'تم النسخ':'Copié'):(ar?'نسخ':'Copier')}</button>
  </div>
  {(method.beneficiary_name||method.payment_network)&&<p className="teo-simple-caption">{[method.beneficiary_name,method.payment_network].filter(Boolean).join(' · ')}</p>}
  {method.qr_image_path&&<SignedPaymentQr path={method.qr_image_path} className="teo-simple-qr"/>}
  <p className="teo-simple-caption">{(ar?method.instructions_ar:method.instructions_fr)?.trim()||(ar?'حوّل هذا المبلغ من تطبيق الدفع، ثم أرفق لقطة الشاشة.':'Effectuez ce transfert dans votre application, puis joignez la capture.')}</p>
 </div>
}
type ProofProps={ar:boolean;proof:File|null;onChange:(e:ChangeEvent<HTMLInputElement>)=>void;onRemove:()=>void;disabled?:boolean}
export function SimpleProof({ar,proof,onChange,onRemove,disabled}:ProofProps){
 return <div className="teo-simple-field">
  <span>{ar?'لقطة شاشة الدفع':'Capture du paiement'}</span>
  <label className={'teo-simple-upload'+(proof?' teo-simple-upload-ready':'')}>
   <input type="file" accept="image/png,image/jpeg,image/webp" disabled={disabled} onClick={e=>{e.currentTarget.value=''}} onChange={onChange} aria-label={ar?'إرفاق لقطة شاشة الدفع':'Joindre la capture du paiement'}/>
   {proof?<Check size={21}/>:<Upload size={21}/>}
   <span>{proof?proof.name:(ar?'إرفاق لقطة شاشة':'Joindre une capture')}<small>{proof?(ar?'اضغط للاستبدال':'Appuyez pour remplacer'):'JPG · PNG · WEBP · 5 MB'}</small></span>
  </label>
  {proof&&<button type="button" className="teo-simple-remove" disabled={disabled} onClick={onRemove}>{ar?'حذف الصورة':'Retirer la capture'}</button>}
 </div>
}
export function SimpleConsent({ar,accepted,onChange,disabled}:{ar:boolean;accepted:boolean;onChange:(checked:boolean)=>void;disabled?:boolean}){
 return <div className="teo-simple-consent">
  <label><input type="checkbox" required checked={accepted} disabled={disabled} onChange={e=>onChange(e.target.checked)}/><span>{ar?'قرأت شروط الطلب وأوافق عليها.':'J’ai lu et j’accepte les conditions de commande.'}</span></label>
  <details><summary>{ar?'شروط الإلغاء والاسترجاع':'Conditions d’annulation et de remboursement'}</summary><p>{ar?'بمجرد بدء تجهيز طلبك، لا يمكنك إلغاؤه أو طلب استرجاع المبلغ لمجرد تغيير رأيك. تبقى حقوقك المتعلقة بالضمان وعدم التسليم والخدمة المعيبة محفوظة.':'Dès le début de la préparation, vous ne pouvez plus annuler la commande ni demander un remboursement pour un simple changement d’avis. Vos droits liés à la garantie, à la non-livraison et à un service défectueux restent préservés.'}</p></details>
 </div>
}
