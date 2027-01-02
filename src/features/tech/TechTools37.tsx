import {MyOrders52,Delivery52} from './Service52'
import {useMemo,useState} from 'react'
import {Link} from 'react-router-dom'
import {money,useTechLanguage,type Product,type Cost} from './tech'
import {estimatedPrice,type Preview} from './TechCatalogV5'
import {catalogMatcher,distinctOptions} from './catalogV32'
import {estimateCart,inspectProduct,interpret} from './commerce37'
import {priceForCostV21,unitCostV27} from './techPricingV21'
import './tools37.css'

const detail=(key:string)=>'/tech?article='+encodeURIComponent(key)
export function CatalogHelp({items,browse}:{items:Preview[];browse:boolean}){
 const {ar,t}=useTechLanguage()
 const [question,setQuestion]=useState(''),[asked,ask]=useState('')
 const intent=interpret(asked)
 const results=useMemo(()=>{
  const request=interpret(asked)
  if(request.intent!=='catalog'||(!request.query&&request.max===null))return []
  const matches=catalogMatcher(request.query)
  return distinctOptions(items.filter(p=>matches(p)&&(request.max===null||(estimatedPrice(p)??Infinity)<=request.max)),p=>p.variant_group_v9).slice(0,5)
 },[asked,items])
 const payment=browse?t('الشراء والدفع متوقفان. الأسعار تقديرية ولا تثبت التوفر.','Achats et paiements suspendus. Les prix indicatifs ne garantissent pas la disponibilité.'):t('أرسل طلبًا مسبقًا، وبعد التأكيد اختر وسيلة التحويل وأرفق لقطة الشاشة.','Précommandez puis, après confirmation, choisissez le moyen de paiement et joignez une capture.')
 return <details className="tech-panel tools37">
  <summary>{t('مساعد التسوق','Assistant shopping')}</summary>
  <p>{t('ابحث باسم المنتج أو بميزانيتك، أو اسأل عن طلباتك.','Recherchez par article ou budget, ou consultez vos commandes.')}</p>
  <form onSubmit={e=>{e.preventDefault();ask(question.trim())}}>
   <input aria-label={t('سؤالك','Votre question')} placeholder={t('سروال أقل من 1200','Pantalon moins de 1200')} maxLength={160} value={question} onChange={e=>setQuestion(e.target.value)}/>
   <button className="tech-primary" type="submit">{t('اسأل','Demander')}</button>
  </form>
  <div className="tools37-row">{[t('أقل من 1000','Moins de 1000'),t('الدفع','Paiement'),t('طلباتي','Mes commandes'),t('التوصيل','Livraison'),t('الدعم','Assistance')].map(q=><button type="button" className="tech-secondary" key={q} onClick={()=>{setQuestion(q);ask(q)}}>{q}</button>)}</div>
  {asked&&<div aria-live="polite">{intent.intent==='orders'?<MyOrders52/>:
   intent.intent==='support'?<Link to="/assistance">{t('التواصل مع خدمة الزبائن','Contacter le service client')}</Link>:intent.intent==='payment'?payment:intent.intent==='cart'?<Link to="/tech?cart=1">{t('فتح السلة','Ouvrir le panier')}</Link>:
   intent.intent==='delivery'?<Delivery52/>:
   !results.length?t('لم أجد تطابقًا. جرّب اسمًا أقصر أو ميزانية أخرى.','Aucun résultat. Essayez un nom plus court ou un autre budget.'):
   <><p>{payment}</p>{results.map(p=><Link className="tools37-result" key={p.key} to={detail(p.key)}>{ar?p.name_ar:p.name_fr}<bdi>{estimatedPrice(p)?money(estimatedPrice(p)!):'—'}</bdi></Link>)}</>}</div>}
 </details>
}

export type SavedLine={key:string;qty:number;size:string;color:string;request:string}
export function SavedCart({lines,change}:{lines:(SavedLine&{p?:Preview})[];change:(index:number,qty:number)=>void}){
 const {ar,t}=useTechLanguage()
 const total=estimateCart(lines.map(l=>({qty:l.qty,price:l.p?estimatedPrice(l.p):null})))
 return <section className="tech-panel tools37">
  <h2>{t('سلة تقديرية','Panier estimatif')}</h2>
  <p>{t('للتخطيط فقط. لا يتم حجز المخزون أو إنشاء طلب. الإجمالي لا يشمل التوصيل.','Pour préparer vos achats, sans réservation ni commande. Total hors livraison.')}</p>
  {!lines.length&&<p>{t('احفظ المنتجات من صفحات التفاصيل لمقارنتها هنا.','Enregistrez des articles depuis leurs fiches pour les comparer ici.')}</p>}
  {lines.map(({p,key,qty,size,color,request},i)=><article key={key+i}>
   {p?<Link to={detail(key)}>{ar?p.name_ar:p.name_fr}</Link>:t('غير متاح','Indisponible')}
   <small>{[p?(ar?p.color_ar:p.color_fr)||color:color,size,request].filter(Boolean).join(' · ')}</small>
   <div className="tools37-row">
    <button className="tech-secondary" aria-label={t('إنقاص الكمية','Réduire')} disabled={qty===1} onClick={()=>change(i,qty-1)}>−</button>
    <bdi>{qty}</bdi>
    <button className="tech-secondary" aria-label={t('زيادة الكمية','Augmenter')} disabled={qty>=100||!p} onClick={()=>change(i,qty+1)}>+</button>
    <bdi>{p&&estimatedPrice(p)?money(estimatedPrice(p)!*qty):'—'}</bdi>
    <button className="tech-secondary" onClick={()=>change(i,0)}>{t('إزالة','Retirer')}</button>
   </div></article>)}
  {lines.length>0&&<p role="status">{t('المجموع التقديري','Total estimatif')} <bdi>{total===null?t('غير متاح','Indisponible'):money(total)}</bdi></p>}
  <Link className="tech-secondary" to="/tech">{t('متابعة التصفح','Continuer la visite')}</Link>
 </section>
}

export function Readiness({products,costs,edit}:{products:Product[];costs:Cost[];edit:(p:Product)=>void}){
 const {ar,t}=useTechLanguage()
 const [reason,setReason]=useState('supplier'),[limit,setLimit]=useState(10)
 const rows=useMemo(()=>{
  const byId=new Map(costs.map(c=>[c.product_id,c]))
  return products.map(p=>{
   const c=byId.get(p.id)
   const cost=c?unitCostV27(Number(c.cost_usd),Number(c.exchange_rate),Number(c.extra_mru)):0
   const valid=cost>0&&cost===Number(c?.unit_cost_mru)&&priceForCostV21(cost)===Number(p.price_mru)
   return {p,issues:inspectProduct(p,c,valid)}
  })
 },[products,costs])
 const filtered=rows.filter(r=>r.issues.includes(reason))
 const labels:Record<string,string>={supplier:t('تأكيد المورد','Fournisseur'),stock:t('المخزون','Stock'),price:t('السعر','Prix'),size:t('المقاس أو الموديل','Taille ou modèle'),photos:t('الصور','Photos'),weight:t('الوزن','Poids')}
 return <details className="tech-panel tools37">
  <summary>{t('مراجعة جاهزية البيع','Contrôle avant vente')} · {rows.filter(r=>r.issues.length).length} / {rows.length}</summary>
  <p>{t('منتجات المحرر التي تحتاج مراجعة. الفحص لا يفعّل الدفع.','Fiches à contrôler dans l’éditeur. Ce contrôle n’active aucun paiement.')}</p>
  <label>{t('سبب المراجعة','Motif')} <select value={reason} onChange={e=>{setReason(e.target.value);setLimit(10)}}>{Object.entries(labels).map(([k,v])=><option key={k} value={k}>{v} ({rows.filter(r=>r.issues.includes(k)).length})</option>)}</select></label>
  {filtered.slice(0,limit).map(({p,issues})=><button className="tools37-result tech-secondary" key={p.id} type="button" onClick={()=>edit(p)}>{ar?p.name_ar:p.name_fr}<small>{issues.map(i=>labels[i]).join(' · ')}</small></button>)}
  {filtered.length>limit&&<button className="tech-secondary" onClick={()=>setLimit(limit+10)}>{t('المزيد','Voir plus')}</button>}
 </details>
}
