import { useEffect, useId, useRef } from 'react'
import { createPortal } from 'react-dom'
import { ChevronLeft, ChevronRight, MessageCircle, Star, UserRound, X } from 'lucide-react'
import type { DigitalServiceReview } from '../data/supabaseServiceCatalog'
import './ProductReviews.css'

type RatingProps = { average: number; count: number; ar: boolean; open: boolean; onOpen: () => void }

function Stars({ rating, size = 16 }: { rating: number; size?: number }) {
  return <span className="teo-review-stars" dir="ltr" aria-hidden="true">
    {Array.from({ length: 5 }, (_, i) => <Star key={i} size={size} fill="currentColor" strokeWidth={1.5} className={i < Math.round(rating) ? 'teo-review-gold' : 'teo-review-gray'}/>)}
  </span>
}

function countLabel(count: number, ar: boolean) {
  return ar ? count + ' تقييم' : count + ' avis'
}

export function ProductRatingButton({ average, count, ar, open, onOpen }: RatingProps) {
  return <button type="button" className="teo-review-rating-button" aria-haspopup="dialog" aria-expanded={open}
    aria-label={ar ? 'عرض التقييمات: ' + average.toFixed(1) + ' من 5، ' + countLabel(count, ar) : 'Voir les avis : ' + average.toFixed(1) + '/5, ' + countLabel(count, ar)} onClick={onOpen}>
    <Stars rating={average}/><strong dir="ltr">{average.toFixed(1)}/5</strong><span className="teo-review-count">({countLabel(count, ar)})</span>
  </button>
}

export function ProductReviewRow({ count, ar, open, onOpen }: Omit<RatingProps, 'average'>) {
  const Chevron = ar ? ChevronLeft : ChevronRight
  return <button type="button" className="teo-review-row" aria-haspopup="dialog" aria-expanded={open} onClick={onOpen}>
    <MessageCircle size={19} className="teo-review-row-icon" aria-hidden="true"/>
    <strong>{ar ? 'آراء العملاء' : 'Avis des clients'}</strong>
    <span className="teo-review-count">{countLabel(count, ar)}</span>
    <Chevron size={17} className="teo-review-row-chevron" aria-hidden="true"/>
  </button>
}

function reviewDate(value: string, ar: boolean) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? '' : new Intl.DateTimeFormat(ar ? 'ar-MR-u-nu-latn' : 'fr-FR', { day: 'numeric', month: 'short', year: 'numeric' }).format(date)
}

export function ProductReviewsDrawer({ average, reviews, ar, onClose }: { average: number; reviews: DigitalServiceReview[]; ar: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previousFocus = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const previousOverflow = document.body.style.overflow
    if (!dialog.open) dialog.showModal()
    document.body.style.overflow = 'hidden'
    return () => {
      if (dialog.open) dialog.close()
      document.body.style.overflow = previousOverflow
      if (previousFocus?.isConnected) previousFocus.focus({ preventScroll: true })
    }
  }, [])

  return createPortal(<dialog ref={ref} className="teo-review-drawer" dir={ar ? 'rtl' : 'ltr'} aria-labelledby={titleId}
    onCancel={event => { event.preventDefault(); onClose() }}
    onClick={event => { if (event.target === event.currentTarget) onClose() }}>
    <div className="teo-review-sheet">
      <header className="teo-review-header">
        <h2 id={titleId}>{ar ? 'آراء العملاء' : 'Avis des clients'}</h2>
        <button type="button" onClick={onClose} autoFocus aria-label={ar ? 'إغلاق' : 'Fermer'}><X size={22}/></button>
      </header>
      <div className="teo-review-scroll">
        <div className="teo-review-summary">
          <div className="teo-review-score" dir="ltr">{average.toFixed(1)}<span>/5</span></div>
          <Stars rating={average} size={23}/>
          <span className="teo-review-count">{countLabel(reviews.length, ar)}</span>
        </div>
        <div className="teo-review-list">
          {reviews.map(review => <article key={review.id} className="teo-review-item">
            <div className="teo-review-item-head">
              <span className="teo-review-avatar" aria-hidden="true"><UserRound size={18}/></span>
              <div className="teo-review-item-person"><strong>{ar ? 'عميل TEO STORE' : 'Client TEO STORE'}</strong><time dateTime={review.created_at}>{reviewDate(review.created_at, ar)}</time></div>
              <span className="teo-review-item-rating" dir="ltr"><Stars rating={Number(review.rating)} size={13}/><span>{Number(review.rating)}/5</span></span>
            </div>
            {review.comment?.trim() && <p dir="auto">{review.comment.trim()}</p>}
          </article>)}
        </div>
      </div>
    </div>
  </dialog>, document.body)
}
