import {useEffect,useState} from 'react'
import {supabase} from '../../lib/supabase'
import {money,useTechLanguage} from './tech'
import {departmentLabel,subcategoryLabel} from './techTaxonomyV16'
import {wholesaleQuoteV20} from './AlibabaPricingV20'
type Lead={reference:string;department:string;subcategory:string;name_ar:string;name_fr:string;supplier:string;sku_note:string;price_low_usd:number;price_high_usd:number;weight_g:number;supplier_moq:number;minimum_qty:number;order_step:number;delivery_limit_days:number;note_ar:string;note_fr:string;supplier_url:string}
function LeadCard({lead,rate}:{lead:Lead;rate:number}){
 const {ar,t}=useTechLanguage()
 const [qty,setQty]=useState(lead.minimum_qty),[extra,setExtra]=useState(0),[usd,setUsd]=useState(lead.price_high_usd),[grams,setGrams]=useState(lead.weight_g)
 const quote=wholesaleQuoteV20(usd,rate,grams,extra,qty,lead.minimum_qty,lead.order_step)
 return <article className="tech-panel tech-form">
  <h3>{ar?lead.name_ar:lead.name_fr}</h3>
  <small>{departmentLabel(lead.department,ar)} · {subcategoryLabel(lead.department,lead.subcategory,ar)}</small>
  <a href={lead.supplier_url} target="_blank" rel="noopener noreferrer">{lead.supplier} · {lead.reference}</a>
  <small>{lead.sku_note} · USD {lead.price_low_usd}–{lead.price_high_usd} · {t('حد أدنى للمورد','MOQ fournisseur')}: {lead.supplier_moq}</small>
  <p>{ar?lead.note_ar:lead.note_fr}</p>
  <div className="tech-field-grid">
   <label>{t('الكمية','Quantité')}<input type="number" min={lead.minimum_qty} max={100000} step={lead.order_step} value={qty} onChange={e=>setQty(Number(e.target.value))}/></label>
   <label>{t('تكلفة الشراء بالدولار للقطعة','Achat USD/unité')}<input type="number" min="0.01" step="0.01" value={usd} onChange={e=>setUsd(Number(e.target.value))}/></label>
   <label>{t('الوزن المحاسب عليه للقطعة (غ)','Poids facturé/unité (g)')}<input type="number" min="1" step="1" value={grams} onChange={e=>setGrams(Number(e.target.value))}/></label>
   <label>{t('الرسوم والتكاليف الأخرى للقطعة (MRU)','Autres frais/unité (MRU)')}<input type="number" min="0" step="0.01" value={extra} onChange={e=>setExtra(Number(e.target.value))}/></label>
  </div>
  {quote?<div className="tech-field-grid">
   <p>{t('تكلفة الشحن للقطعة','Fret/unité')}: <bdi>{money(quote.freight)}</bdi></p>
   <p>{t('تكلفة القطعة التقديرية','Coût estimé/unité')}: <bdi>{money(quote.cost)}</bdi></p>
   <p>{t('سعر البيع المقترح للقطعة','Vente indicative/unité')}: <strong><bdi>{money(quote.price)}</bdi></strong></p>
   <p>{t('هامش الربح المقترح','Marge proposée')}: <bdi>{money(quote.margin)}</bdi></p>
   <p>{t('إجمالي البيع','Total vente')}: <bdi>{money(quote.total)}</bdi></p>
  </div>:<p>{t('تحقق من الكمية والحد الأدنى ومضاعفات العبوة والتكاليف.','Vérifiez quantité, MOQ, multiples et coûts.')}</p>}
  <small>{t('مرشح للشراء فقط؛ الصور ومدة الوصول والسعر النهائي غير مؤكدة. لا يقبل الدفع.','Référence à vérifier : photos, arrivée et prix non confirmés. Aucun paiement.')}</small>
 </article>
}
export function AlibabaSourcingV20({rate}:{rate:number}){
 const {t}=useTechLanguage(),[leads,setLeads]=useState<Lead[]>([]),[loading,setLoading]=useState(true),[failed,setFailed]=useState(false)
 useEffect(()=>{let live=true;void supabase.rpc('teo_tech_alibaba_leads_admin_v20').then(({data,error})=>{if(!live)return;setFailed(!!error);setLeads(Array.isArray(data)?data as Lead[]:[]);setLoading(false)},()=>{if(live){setFailed(true);setLoading(false)}});return()=>{live=false}},[])
 return <section className="tech-panel" style={{marginBottom:16}}>
  <h2>Alibaba · {t('منتجات الجملة المرشحة','Références de gros')}</h2>
  <p>{t('10 قطع على الأقل حسب المورد والعبوة. فوق 50 قطعة من نفس المرجع: 20 MRU هامش للقطعة. الشحن التقديري 550 MRU/كغ. لا تعتمد طلبًا قبل ضمان الوصول خلال 25 يومًا وتأكيد التكاليف والصور.','10 unités minimum selon MOQ et lot. Plus de 50 unités de même référence : marge 20 MRU/unité. Fret indicatif 550 MRU/kg. Confirmer arrivée sous 25 jours, coûts et photos avant commande.')}</p>
  {loading?<p>{t('جار التحميل…','Chargement…')}</p>:failed?<p>{t('نفّذ ملف SQL الخاص بـ Alibaba أولًا.','Installez d’abord le SQL Alibaba.')}</p>:<div className="tech-field-grid">{leads.map(lead=><LeadCard key={lead.reference} lead={lead} rate={rate}/>)}</div>}
 </section>
}
