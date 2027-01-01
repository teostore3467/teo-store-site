import {useEffect,useRef,useState} from 'react'
import {supabase} from '../../lib/supabase'
import {errorText,useTechLanguage} from './tech'
export type ShopV11={enabled:boolean;starts_at:string|null;ends_at:string|null;delivery_fee:number;active:boolean;server_now:string}
export function CampaignV11({shop,eligible,onBoundary}:{shop:ShopV11;eligible:number;onBoundary:()=>void}){
 const {t}=useTechLanguage(),[remaining,setRemaining]=useState(0),[active,setActive]=useState(shop.active),[ended,setEnded]=useState(false)
 const callback=useRef(onBoundary);callback.current=onBoundary
 useEffect(()=>{
  if(!shop.enabled||!shop.starts_at||!shop.ends_at)return
  const start=Date.parse(shop.starts_at),end=Date.parse(shop.ends_at),offset=Date.parse(shop.server_now)-Date.now()
  let last=shop.active
  const tick=()=>{const now=Date.now()+offset,isActive=now>=start&&now<end;setActive(isActive);setEnded(now>=end);setRemaining(Math.max(0,Math.ceil(((isActive?end:start)-now)/1000)));if(last!==isActive){last=isActive;callback.current()}}
  tick();const timer=window.setInterval(tick,1000);return()=>window.clearInterval(timer)
 },[shop.enabled,shop.starts_at,shop.ends_at,shop.server_now,shop.active])
 if(!shop.enabled||!shop.starts_at||!shop.ends_at||ended)return null
 const parts=[Math.floor(remaining/86400),Math.floor(remaining/3600)%24,Math.floor(remaining/60)%60,remaining%60]
 return <aside className="tech11-campaign"><div><strong>TEO DAY</strong><p>{active?(eligible>0?t('أسعار خاصة على المنتجات المؤكدة','Prix spéciaux sur les articles confirmés'):t('تظهر التخفيضات على المنتجات المؤكدة عند توفرها','Les offres s’affichent sur les articles confirmés disponibles')):t('ترقبوا يوم عروض TEO','Préparez-vous aux offres TEO')}</p></div><div><small>{active?t('ينتهي خلال','Se termine dans'):t('يبدأ خلال','Commence dans')}</small><bdi>{parts.map(n=>String(n).padStart(2,'0')).join(' : ')}</bdi><small>{t('يوم : ساعة : دقيقة : ثانية','J : H : MIN : SEC')}</small></div></aside>
}
export function TechDaySettingsV11(){
 const {ar,t}=useTechLanguage(),[config,setConfig]=useState<ShopV11|null>(null),[enabled,setEnabled]=useState(false),[start,setStart]=useState(''),[end,setEnd]=useState(''),[fee,setFee]=useState('100'),[busy,setBusy]=useState(false),[message,setMessage]=useState(''),[failed,setFailed]=useState(false)
 const load=async()=>{setBusy(true);setMessage('');setFailed(false);try{const {data,error}=await supabase.rpc('teo_tech_shop_public_v11');if(error)throw error;const s=data as ShopV11;if(!s)throw Error('Unavailable');setConfig(s);setEnabled(s.enabled);setStart(s.starts_at?new Date(s.starts_at).toISOString().slice(0,16):'');setEnd(s.ends_at?new Date(s.ends_at).toISOString().slice(0,16):'');setFee(String(s.delivery_fee))}catch(e){setFailed(true);setMessage(errorText(e,ar))}finally{setBusy(false)}}
 useEffect(()=>{void load()},[])
 const save=async(e:React.FormEvent)=>{e.preventDefault();if(busy||!config)return;if((enabled&&(!start||!end))||Boolean(start)!==Boolean(end)||(start&&end&&start>=end)||fee.trim()===''||!Number.isInteger(Number(fee))||Number(fee)<0||Number(fee)>100000){setFailed(true);setMessage(t('راجع التاريخ والرسوم','Vérifiez les dates et les frais'));return}setBusy(true);setMessage('');setFailed(false);try{const {error}=await supabase.rpc('teo_tech_shop_save_v11',{p_enabled:enabled,p_starts:start?start+':00Z':null,p_ends:end?end+':00Z':null,p_fee:Number(fee)});if(error)throw error;setMessage(t('تم الحفظ','Enregistré'))}catch(e){setFailed(true);setMessage(errorText(e,ar))}finally{setBusy(false)}}
 return <form className="tech-panel tech-form tech11-settings" onSubmit={save}><h2>TEO DAY · {t('الجدولة','Programmation')}</h2><p>{t('تبقى أسعار المنتجات وفق هامش 15٪ بين 20 و100 MRU.','Marge inchangée de 15 % entre 20 et 100 MRU.')}</p><label className="tech-check"><input type="checkbox" checked={enabled} disabled={!config||busy} onChange={e=>setEnabled(e.target.checked)}/>{t('تشغيل العرض في الموعد المحدد','Activer aux dates prévues')}</label><label>{t('بداية العرض (توقيت موريتانيا)','Début (heure mauritanienne)')}<input type="datetime-local" dir="ltr" value={start} disabled={busy||!config} required={enabled} onChange={e=>setStart(e.target.value)}/></label><label>{t('نهاية العرض (توقيت موريتانيا)','Fin (heure mauritanienne)')}<input type="datetime-local" dir="ltr" value={end} disabled={busy||!config} required={enabled} onChange={e=>setEnd(e.target.value)}/></label>{message&&<p role="status" className={failed?'tech-error':'tech-success'}>{message}</p>}<div className="tech-row"><button className="tech-primary" disabled={!config||busy}>{t('حفظ','Enregistrer')}</button><button type="button" className="tech-secondary" disabled={busy} onClick={()=>void load()}>{t('تحديث','Actualiser')}</button></div></form>
}
