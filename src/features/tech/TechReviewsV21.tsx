import {useState} from 'react'
import {ReviewCard,useTechLanguage,type Review} from './tech'
export function RatingSummaryV21({rating,count,sold}:{rating?:number|null;count?:number;sold?:number}){
 const {t}=useTechLanguage(),n=Number(count??0),value=Number(rating),sales=Number(sold??0),valid=n>0&&Number.isFinite(value)&&value>=1&&value<=5
 if(!valid&&!(sales>0))return null
 return <div className="tech21-ratings">{valid&&<><span className="tech21-gold-stars" aria-hidden="true">{'★'.repeat(Math.round(value))}{'☆'.repeat(5-Math.round(value))}</span><bdi>{value.toFixed(1)}/5</bdi><small>({n} {t('تقييم','avis')})</small></>}{sales>0&&<small>· {sales} {t('مبيع','vendus')}</small>}</div>
}
export function ProductReviewsV21({reviews,rating,count}:{reviews:Review[];rating?:number|null;count?:number}){
 const {t}=useTechLanguage(),[stars,setStars]=useState(0),[photos,setPhotos]=useState(false)
 const approved=reviews.filter(r=>!r.moderation||r.moderation==='approved'),shown=approved.filter(r=>(!stars||r.rating===stars)&&(!photos||r.images?.length>0))
 return <section className="tech-panel"><div className="tech21-review-head"><h2>{t('تقييمات الزبناء','Avis clients')}</h2><RatingSummaryV21 rating={rating} count={count}/></div>
 {approved.length>0?<><div className="tech21-rating-filters"><button type="button" className="tech-secondary" aria-pressed={stars===0} onClick={()=>setStars(0)}>{t('كل التقييمات','Tous les avis')}</button>{[5,4,3,2,1].map(n=><button key={n} type="button" className="tech-secondary" aria-pressed={stars===n} onClick={()=>setStars(n)}>{n} ★</button>)}<button type="button" className="tech-secondary" aria-pressed={photos} onClick={()=>setPhotos(v=>!v)}>{t('مع صور','Avec photos')}</button></div>{shown.map(r=><ReviewCard key={r.id} review={r}/>)}{!shown.length&&<p>{t('لا توجد تقييمات بهذا الاختيار.','Aucun avis pour ce filtre.')}</p>}</>:<p>{t('لا توجد تقييمات منشورة بعد.','Aucun avis publié pour le moment.')}</p>}</section>
}
