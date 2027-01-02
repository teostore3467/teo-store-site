import {useEffect,useState} from 'react'
import {rpc,useTechLanguage} from './tech'
export function Mode25({sync}:{sync:(enabled:boolean)=>void}){
 const {t}=useTechLanguage()
 const [mode,set]=useState(''),[busy,wait]=useState(true),[err,error]=useState(false)
 useEffect(()=>{let live=true;void rpc<string>('mode25').then(v=>{if(live)set(v)}).catch(()=>{if(live)error(true)}).finally(()=>{if(live)wait(false)});return()=>{live=false}},[])
 const choices=[['browse',t('تصفح فقط','Consultation'),t('المنتجات ظاهرة دون شراء أو دفع','Catalogue sans achat ni paiement')],['maintenance',t('صيانة','Maintenance'),t('معاينة للإدارة فقط','Aperçu réservé aux admins')],['soon',t('قريبًا','Bientôt'),t('إخفاء الكتالوج','Masquer le catalogue')],['open',t('فتح البيع','Ouvrir les ventes'),t('طلب مسبق والدفع بعد التأكيد','Précommande et paiement après confirmation')]]
 async function change(key:string){
 if(busy||key===mode||!window.confirm(t('تغيير وضع المتجر إلى ','Passer au mode ')+choices.find(x=>x[0]===key)?.[1]+' ?'))return
 wait(true);error(false)
 try{const v=await rpc<string>('set25',{p_mode:key});if(v!==key)throw Error();set(v);sync(v==='open')}catch{error(true)}finally{wait(false)}
 }
 return <section className="tech-panel"><strong>{t('وضع المتجر','Mode de la boutique')}</strong>
 <div style={{display:'grid',gridTemplateColumns:'repeat(auto-fit,minmax(min(155px,100%),1fr))',gap:8,marginBlock:10}}>
 {choices.map(([key,title,desc])=><button type="button" key={key} aria-pressed={mode===key} disabled={busy} onClick={()=>void change(key)} style={{cursor:'pointer',font:'inherit',padding:12,textAlign:'start',borderRadius:14,border:'1px solid #6486bb',background:mode===key?'#174dc2':'transparent',color:mode===key?'white':'inherit'}}><b>{mode===key?'✓ ':''}{title}</b><small style={{display:'block',color:'inherit'}}>{desc}</small></button>)}</div>
 {err&&<p role="alert">{t('تعذّر تأكيد الحالة. حدّث الصفحة.','État non confirmé. Actualisez la page.')}</p>}
 <a className="tech-secondary" target="_blank" rel="noopener noreferrer" href="/tech?preview25=1">{t('معاينة المتجر','Aperçu de la boutique')} ↗</a></section>
}
