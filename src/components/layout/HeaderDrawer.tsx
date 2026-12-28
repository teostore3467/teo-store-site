import { useEffect, useId, useRef, type ReactNode } from 'react'
import { createPortal } from 'react-dom'
import { X } from 'lucide-react'

export default function HeaderDrawer({ title, arabic, onClose, children, kind }: {
  title: string; arabic: boolean; onClose: () => void; children: ReactNode; kind: string
}) {
  const ref = useRef<HTMLDialogElement>(null)
  const titleId = useId()
  useEffect(() => {
    const dialog = ref.current
    if (!dialog) return
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null
    const old = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    const position = () => {
      if (kind !== 'account') return
      const trigger = document.querySelector('[data-teo-account-trigger]')
      const rect = trigger?.getBoundingClientRect()
      if (!rect) return
      dialog.style.setProperty('--teo-account-top', Math.max(8, Math.min(rect.bottom + 7, window.innerHeight - 160)) + 'px')
      dialog.style.setProperty('--teo-account-end', Math.max(8, arabic ? rect.left : window.innerWidth - rect.right) + 'px')
    }
    position()
    window.addEventListener('resize', position)
    if (!dialog.open) dialog.showModal()
    return () => {
      window.removeEventListener('resize', position)
      if (dialog.open) dialog.close()
      document.body.style.overflow = old
      if (previous?.isConnected) previous.focus({ preventScroll: true })
    }
  }, [kind, arabic])
  const requestClose = () => {
    if (ref.current?.querySelector('[data-teo-chat-busy="true"]')) return
    if (ref.current?.querySelector('[data-teo-chat-dirty="true"]') &&
      !window.confirm(arabic ? 'لديك رسالة غير مرسلة. هل تريد إغلاق المحادثة؟' : 'Message non envoyé. Fermer la conversation ?')) return
    onClose()
  }
  return createPortal(
    <dialog ref={ref} dir={arabic ? 'rtl' : 'ltr'} className={'teo-side-drawer teo-side-' + kind} aria-labelledby={titleId}
      onCancel={event => { event.preventDefault(); requestClose() }}
      onClick={event => { if (event.target === event.currentTarget) requestClose() }}>
      <div className="teo-drawer-frame">
        <div className="teo-drawer-top">
          <h2 id={titleId}>{title}</h2>
          <button type="button" className="teo-drawer-close" aria-label={arabic ? 'إغلاق' : 'Fermer'} onClick={requestClose}><X size={19}/></button>
        </div>
        <div className="teo-drawer-body">{children}</div>
      </div>
    </dialog>, document.body
  )
}
