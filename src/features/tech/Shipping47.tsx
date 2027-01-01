import {useMemo,useState} from 'react'
import {money,type Product,type Cost} from './tech'
import {priceForCostV21} from './techPricingV21'
import {needsSizeV21} from './techSizingV21'

export function Shipping47({products,costs,ar}:{products:Product[];costs:Cost[];ar:boolean}){
 const [q,query]=useState(''),[rate,setRate]=useState('')
 const t=(a:string,f:string)=>ar?a:f
 const byId=useMemo(()=>new Map(costs.map(c=>[c.product_id,c])),[costs])
 const matches=products.filter(p=>[p.name_ar,p.name_fr,p.size_v7,p.color_ar_v7,p.color_fr_v7,byId.get(p.id)?.supplier_sku].join(' ').toLowerCase().includes(q.trim().toLowerCase()))
 return <details className="tech-form">
 <summary>{t('مراجعة الخيارات والشحن','Variantes et transport')} ({matches.length})</summary>
 <label>{t('منتج أو لون أو مقاس أو SKU','Produit, couleur, taille ou SKU')}<input type="search" value={q} onChange={e=>query(e.target.value)}/></label>
 <label>{t('محاكاة تعرفة الكيلو بالأوقية','Simulation du tarif MRU/kg')}<input type="number" min="0" step="0.01" value={rate} onChange={e=>setRate(e.target.value)}/></label>
 <small>{t('تقدير الشحن منفصل ولا يضاف للسعر. تظهر أول 20 نتيجة.','Transport indicatif, sans modification du prix. 20 premiers résultats.')}</small>
 {matches.slice(0,20).map(p=>{
  const c=byId.get(p.id),g=Number(c?.weight_g),cost=Number(c?.unit_cost_mru)
  const ship=g>0&&rate!==''&&Number(rate)>=0&&Number.isFinite(Number(rate))?money(g*Number(rate)/1000):'—'
  const size=p.size_v7||(needsSizeV21(p.department_v16??'',p.subcategory_v16??'')?t('المقاس غير مؤكد','Taille à confirmer'):'—')
  return <div key={p.id} style={{overflowWrap:'anywhere'}}>
   <strong>{ar?p.name_ar:p.name_fr}</strong> · <bdi>{c?.supplier_sku||'—'}</bdi>
   <p>{(ar?p.color_ar_v7:p.color_fr_v7)||'—'} · {size} · {t('المخزون','Stock')} {c?.verified?p.stock:t('غير مؤكد','à confirmer')}</p>
   <p>{g>0?g+' g':'—'} · {t('الشحن','Transport')} {ship} · {t('التكلفة','Coût')} {cost>0?money(cost):'—'} · {t('السعر','Prix')} {priceForCostV21(cost)?money(priceForCostV21(cost)):'—'}</p>
  </div>
 })}
 </details>
}
