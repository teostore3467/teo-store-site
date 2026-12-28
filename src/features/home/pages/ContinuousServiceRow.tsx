import { useLayoutEffect, useRef, useState, type ReactNode } from 'react'

import './continuousServiceRow.css'

export const wrapLoop = (value: number, span: number) => ((value % span) + span) % span
export const loopPosition = (index: number, offset: number, step: number, count: number) =>
  wrapLoop(index * step - offset + step, step * count) - step

type Props<T> = {
  items: readonly T[]
  renderCard: (item: T, index: number) => ReactNode
  itemKey: (item: T) => string
  rtl: boolean
  reverse?: boolean
  label: string
  action?: ReactNode
}

// Wrap offscreen. A second, non-tabbable buffer is only displayed when the
// real cards just fill the row; it makes a three-card row loop without resizing the cards.
export default function ContinuousServiceRow<T>({ items, renderCard, itemKey, rtl, reverse = false, label, action }: Props<T>) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const controlRef = useRef<(paused: boolean) => void>(() => {})
  const pausedPreference = useRef<boolean | null>(null)
  const savedOffset = useRef(0)
  const [moving, setMoving] = useState(false)
  const [paused, setPaused] = useState(false)
  const count = items.length
  const signature = JSON.stringify(items.map(itemKey))

  useLayoutEffect(() => {
    const viewport = viewportRef.current
    const track = trackRef.current
    if (!viewport || !track || !count) return
    const cells = Array.from(track.children) as HTMLElement[]
    let activeCells = cells
    // TEO_FAST_RESPONSE_V2: animate one common layer; update only wrap offsets.
    const lastWrap = new Map<HTMLElement, number>()
    // Keep buffer cards usable by touch/mouse but never duplicate keyboard stops.
    const copySelector = 'a,button,input,select,textarea,[tabindex]'
    cells.filter(cell => cell.classList.contains('teo-loop-copy')).forEach(cell => {
      cell.querySelectorAll<HTMLElement>(copySelector).forEach(el => { el.tabIndex = -1 })
    })
    const preference = window.matchMedia('(prefers-reduced-motion: reduce)')
    let manualPause = pausedPreference.current ?? preference.matches
    let offset = savedOffset.current, step = 0, width = 0, viewportWidth = 0, span = 0
    let canLoop = false, visible = false, hovering = false, keyboardFocus = false
    let resumeAt = 0, frame = 0, timer = 0, previous = 0, suppressClick = false
    let drag: { id: number; x: number; y: number; start: number; active: boolean } | null = null
    const direction = rtl ? -1 : 1
    const speed = (reverse ? -1 : 1) * 27 // CSS pixels per second; alternate by section
    const paint = () => {
      if (!canLoop || !span) return
      offset = wrapLoop(offset, span)
      track.style.transform = 'translate3d(' + (-direction * offset).toFixed(3) + 'px,0,0)'
      for (let i = 0; i < activeCells.length; i++) {
        const cell = activeCells[i]
        const wraps = Math.round((loopPosition(i, offset, step, activeCells.length) - i * step + offset) / span)
        const shift = direction * wraps * span
        if (lastWrap.get(cell) !== shift) {
          cell.style.transform = shift ? 'translate3d(' + shift.toFixed(3) + 'px,0,0)' : ''
          lastWrap.set(cell, shift)
        }
      }
    }
    const stop = () => {
      if (frame) cancelAnimationFrame(frame)
      if (timer) window.clearTimeout(timer)
      frame = timer = previous = 0
    }
    const eligible = () => canLoop && visible && !document.hidden && !manualPause && !drag && !hovering && !keyboardFocus
    const tick = (now: number) => {
      frame = 0
      if (!eligible()) { previous = 0; return }
      if (previous) {
        offset += speed * Math.min(now - previous, 48) / 1000
        paint()
      }
      previous = now
      frame = requestAnimationFrame(tick)
    }
    const wake = () => {
      stop()
      if (!eligible()) return
      const wait = resumeAt - performance.now()
      if (wait > 0) timer = window.setTimeout(wake, wait + 5)
      else frame = requestAnimationFrame(tick)
    }
    const measure = () => {
      const first = cells[0]
      const oldStep = step
      width = first.getBoundingClientRect().width
      viewportWidth = viewport.getBoundingClientRect().width
      const gap = parseFloat(getComputedStyle(track).columnGap) || 0
      step = width + gap
      activeCells = cells.filter(cell => getComputedStyle(cell).display !== 'none')
      lastWrap.clear()
      cells.filter(cell => !activeCells.includes(cell)).forEach(cell => { cell.style.transform = '' })
      span = step * activeCells.length
      // 1–2 services stay static. The buffer provides a safe offscreen seam
      // when exactly three (or more at larger breakpoints) fit the available width.
      canLoop = count >= 3 && width > 0 && viewportWidth > 0 && span - step >= viewportWidth - .25 && span - gap > viewportWidth + 1
      setMoving(canLoop)
      if (canLoop) {
        if (oldStep > 0 && oldStep !== step) offset = offset / oldStep * step
        paint()
      } else {
        offset = 0
        track.style.transform = ''
        lastWrap.clear()
        cells.forEach(cell => { cell.style.transform = '' })
      }
      wake()
    }
    const settle = () => { resumeAt = performance.now() + 1800; wake() }
    const onDown = (event: PointerEvent) => {
      if (!canLoop || !event.isPrimary || event.button !== 0) return
      suppressClick = false
      drag = { id: event.pointerId, x: event.clientX, y: event.clientY, start: offset, active: false }
      stop()
    }
    const onMove = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId || !canLoop) return
      const dx = event.clientX - drag.x, dy = event.clientY - drag.y
      if (!drag.active) {
        if (Math.abs(dy) > 8 && Math.abs(dy) > Math.abs(dx)) { drag = null; settle(); return }
        if (Math.abs(dx) < (event.pointerType === 'touch' ? 12 : 7) || Math.abs(dx) <= Math.abs(dy)) return
        drag.active = true
        suppressClick = true
        viewport.classList.add('teo-loop-dragging')
        try { viewport.setPointerCapture(event.pointerId) } catch { /* pointer may have left */ }
      }
      if (event.cancelable) event.preventDefault()
      offset = drag.start - dx * direction
      paint()
    }
    const onEnd = (event: PointerEvent) => {
      if (!drag || drag.id !== event.pointerId) return
      if (drag.active) {
        suppressClick = true
        window.setTimeout(() => { suppressClick = false }, 400)
      }
      if (viewport.hasPointerCapture(event.pointerId)) viewport.releasePointerCapture(event.pointerId)
      drag = null
      viewport.classList.remove('teo-loop-dragging')
      settle()
    }
    const onClick = (event: MouseEvent) => {
      if (suppressClick && event.detail !== 0) { event.preventDefault(); event.stopPropagation(); suppressClick = false }
    }
    const onWheel = (event: WheelEvent) => {
      if (!canLoop || event.ctrlKey) return
      const x = event.shiftKey && !event.deltaX ? event.deltaY : event.deltaX
      if (!x || (!event.shiftKey && Math.abs(x) <= Math.abs(event.deltaY))) return
      if (event.cancelable) event.preventDefault()
      offset += direction * x * (event.deltaMode === 1 ? 16 : event.deltaMode === 2 ? viewportWidth : 1)
      paint(); settle()
    }
    const onEnter = (event: PointerEvent) => { if (event.pointerType === 'mouse') { hovering = true; wake() } }
    const onLeave = (event: PointerEvent) => { if (event.pointerType === 'mouse') { hovering = false; wake() } }
    const onFocus = (event: FocusEvent) => {
      if (!(event.target instanceof HTMLElement)) return
      // A pointer-tapped copy must not retain accessibility focus.
      if (event.target.closest('.teo-loop-copy')) { if (event.target.matches(':focus-visible')) event.target.blur(); return }
      if (!event.target.matches(':focus-visible')) return
      keyboardFocus = true
      if (canLoop) {
        const cell = event.target.closest('.teo-loop-cell')
        const i = activeCells.indexOf(cell as HTMLElement)
        if (i >= 0) {
          const position = loopPosition(i, offset, step, activeCells.length)
          if (position < 0) offset += position
          else if (position + width > viewportWidth) offset += position + width - viewportWidth
          paint()
        }
      }
      wake()
    }
    const onBlur = (event: FocusEvent) => {
      if (!(event.relatedTarget instanceof Node) || !viewport.contains(event.relatedTarget)) {
        keyboardFocus = false; wake()
      }
    }
    const onMouseDown = (event: MouseEvent) => {
      if (window.matchMedia('(hover: hover) and (pointer: fine)').matches && event.target instanceof Element && event.target.closest('.teo-loop-copy')) event.preventDefault()
    }
    const onNativeDrag = (event: DragEvent) => { if (canLoop) event.preventDefault() }
    const onNativeScroll = () => { if (viewport.scrollLeft || viewport.scrollTop) viewport.scrollTo(0, 0) }
    const onPreference = () => {
      if (preference.matches) { manualPause = true; pausedPreference.current = true; setPaused(true); wake() }
    }
    setPaused(manualPause)
    controlRef.current = value => { manualPause = value; pausedPreference.current = value; setPaused(value); resumeAt = 0; wake() }

    const resize = new ResizeObserver(measure)
    resize.observe(viewport); if (cells[0]) resize.observe(cells[0])
    const intersection = new IntersectionObserver(entries => {
      visible = entries[0]?.isIntersecting ?? false
      wake()
    })
    intersection.observe(viewport)
    viewport.addEventListener('pointerdown', onDown)
    window.addEventListener('pointermove', onMove, { passive: false })
    window.addEventListener('pointerup', onEnd)
    window.addEventListener('pointercancel', onEnd)
    viewport.addEventListener('click', onClick, true)
    viewport.addEventListener('wheel', onWheel, { passive: false })
    viewport.addEventListener('pointerenter', onEnter)
    viewport.addEventListener('pointerleave', onLeave)
    viewport.addEventListener('focusin', onFocus)
    viewport.addEventListener('focusout', onBlur)
    viewport.addEventListener('mousedown', onMouseDown)
    viewport.addEventListener('dragstart', onNativeDrag)
    viewport.addEventListener('scroll', onNativeScroll)
    preference.addEventListener('change', onPreference)
    document.addEventListener('visibilitychange', wake)
    measure()
    return () => {
      savedOffset.current = offset
      stop(); resize.disconnect(); intersection.disconnect()
      viewport.removeEventListener('pointerdown', onDown)
      window.removeEventListener('pointermove', onMove)
      window.removeEventListener('pointerup', onEnd)
      window.removeEventListener('pointercancel', onEnd)
      viewport.removeEventListener('click', onClick, true)
      viewport.removeEventListener('wheel', onWheel)
      viewport.removeEventListener('pointerenter', onEnter)
      viewport.removeEventListener('pointerleave', onLeave)
      viewport.removeEventListener('focusin', onFocus)
      viewport.removeEventListener('focusout', onBlur)
      viewport.removeEventListener('mousedown', onMouseDown)
      viewport.removeEventListener('dragstart', onNativeDrag)
      viewport.removeEventListener('scroll', onNativeScroll)
      preference.removeEventListener('change', onPreference)
      document.removeEventListener('visibilitychange', wake)
      viewport.classList.remove('teo-loop-dragging')
      track.style.transform = ''
      lastWrap.clear()
      cells.forEach(cell => { cell.style.transform = '' })
      controlRef.current = () => {}
    }
  }, [count, signature, rtl, reverse])

  const toggleLabel = paused ? (rtl ? 'تشغيل حركة البطاقات' : 'Reprendre le défilement') : (rtl ? 'إيقاف حركة البطاقات' : 'Mettre le défilement en pause')
  return <>
    <div className="teo-premium-section-title">
      <h2>{moving?<button type="button" className="teo-loop-heading-toggle" aria-label={toggleLabel + " : " + label} title={toggleLabel} onClick={() => controlRef.current(!paused)}>{label}</button>:label}</h2>
      <div className="teo-loop-actions">
        
        {action}
      </div>
    </div>
    <div ref={viewportRef} dir={rtl ? 'rtl' : 'ltr'} data-count={count} data-loop-direction={reverse ? 'reverse' : 'forward'} className={'teo-loop-row' + (moving ? ' teo-loop-moving' : '')}>
      <div ref={trackRef} className="teo-loop-track">
        {items.map((item, index) => <div className="teo-loop-cell" key={itemKey(item)}>{renderCard(item, index)}</div>)}
        {count >= 3 && count <= 6 && items.map((item, index) => <div className="teo-loop-cell teo-loop-copy" aria-hidden="true" key={'teo-copy:' + itemKey(item)}>{renderCard(item, count + index + 6)}</div>)}
      </div>
    </div>
  </>
}
