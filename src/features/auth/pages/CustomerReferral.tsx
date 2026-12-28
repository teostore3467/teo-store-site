import './CustomerLoyaltyCompact.css'
import { copyText } from '../../../lib/copyText'
import { useEffect, useRef, useState } from 'react'
import { supabase } from '../../../lib/supabase'
import { useLanguage } from '../../../i18n/LanguageContext'
import { Users, Copy } from 'lucide-react'
type Referral = {code:string; referral_url:string; active:boolean; terms_accepted:boolean; program_enabled:boolean; can_earn:boolean}
export default function CustomerReferral({userId}:{userId:string}) {
 const {language}=useLanguage(),ar=language==='ar',t=(a:string,f:string)=>ar?a:f
 const [info,setInfo]=useState<Referral|null>(null),[error,setError]=useState(false),[busy,setBusy]=useState(false),[accepted,setAccepted]=useState(false),[notice,setNotice]=useState(''),[revision,setRevision]=useState(0)
 const joining=useRef(false)
 useEffect(()=>{let live=true;setInfo(null);setError(false);void Promise.resolve(supabase.rpc('teo_v5_my_referral_link')).then(({data,error})=>{if(!live)return;if(error||!data)setError(true);else setInfo(data as Referral)}).catch(()=>{if(live)setError(true)});return()=>{live=false}},[userId,revision])
 async function join(){if(joining.current||!accepted||!info?.program_enabled||info.terms_accepted)return;joining.current=true;setBusy(true);setError(false);try{const {error}=await supabase.rpc('teo_v5_join_referral',{p_terms_version:'TEO-POINTS-V1'});if(error)throw error;setAccepted(false);setRevision(v=>v+1)}catch{setError(true)}finally{joining.current=false;setBusy(false)}}
 async function copy(){if(!info)return;try{await copyText(info.referral_url);setNotice(t('تم نسخ الرابط','Lien copié'))}catch{setNotice(t('انسخ الرابط يدويًا','Copiez le lien manuellement'))}}
 return <section dir={ar?'rtl':'ltr'} className="teo-loyalty-card teo-referral-card">
 <div className="teo-referral-head"><h2><Users size={19}/>{t('إحالة الأصدقاء','Parrainage')}</h2>{info&&<span className="teo-referral-status" data-active={info.program_enabled&&info.can_earn}>{!info.program_enabled?t('غير متاح','Indisponible'):info.can_earn?t('مفعّل','Actif'):info.terms_accepted?t('بانتظار الموافقة','En attente'):t('انضم الآن','À activer')}</span>}</div>
 <p className="teo-loyalty-muted">{t('احصل على نقطة إضافية لكل 100 MRU من مشتريات صديقك المؤهلة.','1 point supplémentaire par 100 MRU d’achats éligibles d’un ami.')}</p>
 {info?<>{info.can_earn&&<><label className="teo-referral-link-label">{t('رابطك الشخصي','Votre lien personnel')}<input readOnly dir="ltr" value={info.referral_url} onFocus={e=>e.target.select()}/></label><div className="teo-referral-actions"><button type="button" onClick={()=>void copy()} className="teo-referral-primary"><Copy size={15}/>{t('نسخ','Copier')}</button><a href={'https://wa.me/?text='+encodeURIComponent(info.referral_url)} target="_blank" rel="noopener noreferrer">WhatsApp</a></div></>}
 <details className="teo-loyalty-details" open={!info.terms_accepted}><summary>{t('قواعد البرنامج','Règles du programme')}</summary><p className="teo-loyalty-muted">{t('للزبائن الجدد: تسجيل الإحالة خلال 24 ساعة من إنشاء الحساب وقبل أول طلب. لا إحالة ذاتية. تُحتسب المشتريات المؤهلة المدفوعة والمكتملة فقط. يحصل صديقك أيضًا على نقاط مشترياته. النقاط الجديدة ليست نقدًا ولا تُسحب.','Pour les nouveaux clients : parrainage enregistré dans les 24 h suivant l’inscription et avant la première commande. Pas d’auto-parrainage. Achats éligibles payés et terminés uniquement. Votre ami cumule également ses propres points. Les nouveaux points ne sont pas retirables en argent.')}</p></details>
 {info.program_enabled&&!info.terms_accepted&&<><label className="teo-referral-consent"><input type="checkbox" checked={accepted} onChange={e=>setAccepted(e.target.checked)}/>{t('أوافق على القواعد','J’accepte les règles')}</label><button type="button" disabled={!accepted||busy} onClick={()=>void join()} className="teo-referral-primary">{busy?t('جاري الإرسال…','Envoi…'):t('طلب الانضمام','Demander à participer')}</button></>}
 {info.terms_accepted&&!info.can_earn&&<button type="button" className="teo-referral-refresh" onClick={()=>setRevision(v=>v+1)}>{t('تحديث الحالة','Actualiser le statut')}</button>}
 </>:!error&&<p className="teo-loyalty-muted">{t('جاري التحميل…','Chargement…')}</p>}
 {notice&&<p role="status" className="teo-loyalty-muted">{notice}</p>}{error&&<p role="alert" className="text-red-500">{t('تعذر إتمام العملية.','Opération indisponible.')} <button type="button" className="underline" onClick={()=>setRevision(v=>v+1)}>{t('إعادة المحاولة','Réessayer')}</button></p>}
 </section>
}
