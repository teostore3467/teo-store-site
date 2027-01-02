import {useEffect,useState} from 'react'
import {Link} from 'react-router-dom'
import {supabase} from '../../lib/supabase'
import {money,short,statusLabel,useTechLanguage,useTechUser,type Order} from './tech'

type Zone={code:string;name_ar:string;name_fr:string;fee:number;expires_at:string}
export function useZones(){
 const [zones,set]=useState<Zone[]>([])
 useEffect(()=>{
  let live=true
  async function refresh(){
   const {data,error}=await supabase.rpc('tech_rates48')
   if(live)set(error?[]:data??[])
  }
  void refresh()
  const id=setInterval(refresh,60000)
  return ()=>{live=false;clearInterval(id)}
 },[])
 return zones
}
export function Delivery52(){
 const {t}=useTechLanguage()
 return <div><p>{t('حسب الطلب فقط · التوصيل من 4 إلى 16 يومًا بعد الشحن.','Sur commande uniquement · Livraison de 4 à 16 jours après expédition.')}</p>{t('100 MRU لكل طلب داخل نواكشوط أو حتى المحطة فقط لخارجها. نتصل بك ونرفق صور الطرد، وتدفع باقي النقل.','100 MRU par commande à Nouakchott ou jusqu’à la gare uniquement. Hors ville, nous vous appelons et joignons des photos. Le solde du transport reste à votre charge.')} <Link to="/assistance">{t('اسأل خدمة الزبائن','Contacter le support')}</Link></div>
}
export function MyOrders52(){
 const user=useTechUser(),login=useLoginText()
 if(user===undefined)return null
 return user?<Recent key={user} user={user}/>:<Link to="/tech/commandes">{login}</Link>
}
function useLoginText(){return useTechLanguage().t('تسجيل الدخول لمتابعة طلباتي','Connexion pour suivre mes commandes')}
function Recent({user}:{user:string}){
 const {ar,t}=useTechLanguage()
 const [rows,set]=useState<Pick<Order,'id'|'status'|'tracking_reference'>[]>()
 const [failed,fail]=useState(false)
 useEffect(()=>{
  let live=true
  void supabase.from('teo_tech_orders_v1').select('id,status,tracking_reference').eq('user_id',user).order('created_at',{ascending:false}).limit(3).then(r=>{
   if(live){fail(!!r.error);set(r.data??[])}
  })
  return ()=>{live=false}
 },[user])
 return <div>{failed?t('تعذّر جلب الطلبات','Lecture impossible'):!rows?'…':!rows.length?t('لا توجد طلبات مادية.','Aucune commande physique.'):rows.map(o=><p key={o.id}><Link to={'/tech/commande/'+o.id}>{short(o.id)} · {statusLabel(o.status,ar)} {o.tracking_reference}</Link></p>)}
 <Link to="/tech/commandes">{t('جميع طلباتي','Toutes mes commandes')}</Link></div>
}
const states:Record<string,[string,string]>={requested:['قيد المراجعة','En attente'],reviewing:['جارٍ الفحص','En cours'],accepted:['مقبول · راجع المبلغ المسترجع','Accepté · vérifier le montant remboursé'],declined:['مرفوض','Refusé']}
export function Return49({order}:{order:Order}){
 const {t,ar}=useTechLanguage()
 const [state,set]=useState('loading'),[busy,lock]=useState(false)
 useEffect(()=>{
  let live=true
  void supabase.from('tech_returns49').select('state').eq('order_id',order.id).maybeSingle().then(r=>{if(live)set(r.error?'error':r.data?.state??'')})
  return ()=>{live=false}
 },[order.id])
 return <details className="tech-panel"><summary>{t('طلب إرجاع أو استرداد','Demande de retour ou remboursement')}</summary>
 {state?state==='loading'?'…':states[state]?.[ar?0:1]??t('تعذر التحقق. تواصل مع الدعم.','Erreur de lecture. Contactez le support.'):
 <form className="tech-form" onSubmit={async e=>{
  e.preventDefault()
  if(busy)return
  const reason=String(new FormData(e.currentTarget).get('reason')).trim()
  if(reason.length<5){const field=e.currentTarget.querySelector('textarea');field?.setCustomValidity(t('أدخل خمسة أحرف على الأقل','Saisissez cinq caractères minimum'));field?.reportValidity();return}
  lock(true)
  const {error}=await supabase.from('tech_returns49').insert({order_id:order.id,reason})
  lock(false);set(error?'error':'requested')
 }}>
 <label>{t('سبب الطلب، 5 أحرف على الأقل. يخضع الاسترداد للمراجعة.','Motif, au moins 5 caractères. Remboursement soumis à validation.')}<textarea required onInput={e=>e.currentTarget.setCustomValidity('')} name="reason" minLength={5} maxLength={500}/></label>
 <button className="tech-primary" disabled={busy}>{t('إرسال الطلب','Envoyer')}</button></form>}
 <Link to="/assistance">{t('خدمة الزبائن','Assistance')}</Link></details>
}
type Health={checked_at:string;site_ok:boolean;empty_stock:number;price_errors:number;pending_payments:number;open_orders:number;failed_notifications:number;returns:number;unverified:number}
type Case={order_id:string;state:string;reason:string}
export function Operations52({select}:{select:(id:string)=>void}){
 const {ar,t}=useTechLanguage()
 const [health,set]=useState<Health>(),[zones,list]=useState<Zone[]>([]),[cases,queue]=useState<Case[]>([])
 const [revision,reload]=useState(0),[busy,lock]=useState(false),[failed,fail]=useState(false),[message,msg]=useState('')
 useEffect(()=>{
  let live=true
  async function read(){
   const [h,z,r]=await Promise.all([supabase.from('tech_health52').select('*').single(),supabase.from('tech_zones48').select('code,name_ar,name_fr,fee,expires_at').eq('active',true),supabase.from('tech_returns49').select('order_id,reason,state').in('state',['requested','reviewing']).order('created_at').limit(50)])
   if(!live)return
   fail(!!(h.error||z.error||r.error))
   set(h.data??undefined);list(z.data??[]);queue(r.data??[])
  }
  void read()
  const id=setInterval(read,60000)
  return ()=>{live=false;clearInterval(id)}
 },[revision])
 async function save(task:PromiseLike<{error:unknown;data:unknown}>,form?:HTMLFormElement){
  if(busy)return
  lock(true);msg('')
  try{
   const r=await task
   if(r.error||!r.data)throw Error()
   form?.reset();reload(x=>x+1);msg(t('تم الحفظ','Enregistré'))
  }catch{msg(t('فشل الحفظ. تحقق من البيانات والتكرار والصلاحيات.','Échec. Vérifiez les données, doublons et droits.'))}
  finally{lock(false)}
 }
 const h=health
 return <section className="tech-panel tech-form">
 <h2>{t('مراقبة التشغيل','Suivi opérationnel')}</h2>
 {failed&&<p role="alert">{t('فشل تحديث بيانات التشغيل','Actualisation impossible')}</p>}
 {h&&<div aria-live="polite">
 <small>{new Date(h.checked_at).toLocaleString(ar?'ar':'fr')}</small>
 <strong role="alert">{Date.now()-Date.parse(h.checked_at)>720000?t('تأخر الفحص','Contrôle en retard'):!h.site_ok?t('تعذّر فحص الموقع','Contrôle du site en échec'):t('صفحة المتجر تستجيب','Page boutique accessible')}</strong>
 <p role={h.pending_payments||h.failed_notifications||h.returns?'alert':undefined}>{t('طلبات مفتوحة','Commandes ouvertes')} {h.open_orders} · {t('مدفوعات للمراجعة','Paiements à vérifier')} {h.pending_payments} · {t('إشعارات فاشلة','Notifications échouées')} {h.failed_notifications}</p>
 <p>{t('تكلفة أو سعر غير مطابق','Anomalies tarifaires')} {h.price_errors} · {t('نفاد مخزون مؤكد','Ruptures confirmées')} {h.empty_stock} · {t('دون تأكيد المورد','Non confirmés')} {h.unverified}</p></div>}
 <p role="status">{message}</p>
 <details><summary>{t('تعرفات مرجعية لا تؤثر على الدفع','Tarifs de référence hors paiement')} ({zones.filter(z=>Date.parse(z.expires_at)>Date.now()).length})</summary>
 {!zones.some(z=>Date.parse(z.expires_at)>Date.now())&&<p>{t('التوصيل 100 MRU داخل نواكشوط أو إلى المحطة.','100 MRU dans Nouakchott ou jusqu’à la gare.')}</p>}
 {zones.map(z=><p key={z.code}>{ar?z.name_ar:z.name_fr} · {money(z.fee)} · {z.expires_at.slice(0,10)} {Date.parse(z.expires_at)<=Date.now()&&t("منتهية","Expiré")} <button type="button" disabled={busy} onClick={()=>void save(supabase.from('tech_zones48').update({active:false}).eq('code',z.code).select('code').single())}>{t('إيقاف','Désactiver')}</button></p>)}
 <form className="tech-form" onSubmit={e=>{
  e.preventDefault()
  const form=e.currentTarget,fields=new FormData(form)
  const expires_at=String(fields.get('end'))+'T23:59:59Z'
  if(Date.parse(expires_at)<=Date.now()){msg(t('تاريخ منتهٍ','Date expirée'));return}
  void save(supabase.from('tech_zones48').insert({name_ar:fields.get('ar'),name_fr:fields.get('fr'),fee:Number(fields.get('fee')),expires_at,evidence:fields.get('ref')}).select('code').single(),form)
 }}>
 <label>المنطقة<input name="ar" required minLength={2} maxLength={90}/></label>
 <label>Zone<input name="fr" required minLength={2} maxLength={90}/></label>
 <label>MRU<input name="fee" required type="number" min="0" max="1000000" step="0.01"/></label>
 <label>{t('الناقل ومرجع التعرفة','Transporteur et référence du tarif')}<input name="ref" required minLength={4} maxLength={250}/></label>
 <label>{t('صالح حتى','Valable jusqu’au')}<input name="end" required type="date"/></label>
 <label><input required type="checkbox"/>{t('تحققت من التعرفة والتغطية','Tarif et couverture vérifiés')}</label>
 <button disabled={busy} className="tech-primary">{t('اعتماد المنطقة','Activer la zone')}</button></form></details>
 {cases.length>0&&<h3>{t('طلبات الإرجاع','Demandes de retour')} ({cases.length})</h3>}
 {cases.map(c=><div key={c.order_id}><button onClick={()=>select(c.order_id)}>{short(c.order_id)} · {t('فتح الطلب','Ouvrir')}</button>
 <p>{c.reason}</p>{['reviewing','accepted','declined'].filter(s=>s!==c.state).map(s=><button key={s} disabled={busy} className="tech-secondary" onClick={()=>{if(confirm(t('تحديث حالة الطلب فقط دون تحويل مالي؟','Modifier le statut sans transfert de fonds ?')))void save(supabase.from('tech_returns49').update({state:s}).eq('order_id',c.order_id).eq('state',c.state).select('order_id').single())}}>{states[s][ar?0:1]}</button>)}</div>)}
 </section>
}
