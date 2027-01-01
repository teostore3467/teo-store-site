import {Shipping47} from './Shipping47'
import {useMemo} from 'react'
import {watch42} from './monitor42'
import type {Product,Cost,Order} from './tech'

export function Monitor42({products,costs,orders,profits,ar,pending,error}:{
 products:Product[];costs:Cost[];orders:Order[];profits:{order_id:string;product_profit_mru:number}[]
 ar:boolean;pending:number;error:boolean
}){
 const t=(a:string,f:string)=>ar?a:f
 const s=useMemo(()=>watch42(products,costs),[products,costs])
 const done=new Set(orders.filter(o=>o.status==='delivered').map(o=>o.id))
 const total=profits.reduce((sum,p)=>sum+(done.has(p.order_id)?Number(p.product_profit_mru):0),0)
 return <section className="tech-panel">
 <h2>{t('مراقبة المتجر','Suivi boutique')}</h2>
 <div role="status" aria-live="polite">
 {t('تنبيهات تلقائية عند تحديث البيانات','Alertes à chaque actualisation')} · {t('أخطاء التكلفة أو السعر','Anomalies coût ou prix')} {s.errors} · {t('دفعات للمراجعة','Paiements à vérifier')} {pending}
 {error&&<strong> · {t('خطأ في العملية','Erreur opération')}</strong>}
 <p>{t('دون تأكيد المورد','Non confirmés')} {s.missing} · {t('بلا مخزون مسجل','Sans stock enregistré')} {s.empty} · {t('أقل من 5 صور','Moins de 5 photos')} {s.photos}</p>
 </div>
 <p>{t('طلبات مفتوحة','Commandes ouvertes')} {orders.filter(o=>!['cancelled','delivered'].includes(o.status)).length} · {t('ربح المنتجات المسلّمة حسب السجلات','Marge enregistrée des livraisons')} <bdi>{total.toFixed(2)} MRU</bdi></p>
 <small>{t('أسعار مطابقة','Prix conformes')} {s.matched}/{s.shown} · <bdi>15% (20–100) MRU</bdi></small>
 <Shipping47 products={products} costs={costs} ar={ar}/>
 </section>
}
