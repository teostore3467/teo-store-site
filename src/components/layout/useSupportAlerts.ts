import { useCallback, useEffect, useRef, useState } from 'react'
import { supabase } from '../../lib/supabase'

const soundKey = 'teo_support_sound_v1'
const soundPath = import.meta.env.BASE_URL + 'sounds/teo-message-v1.mp3'

type UnreadNotification = { id: string; conversation_id: string }

export default function useSupportAlerts(userId?: string) {
  const [snapshot, setSnapshot] = useState({ owner: '', count: 0 })
  const [soundEnabled, setSoundEnabled] = useState(() => {
    try { return localStorage.getItem(soundKey) !== 'off' } catch { return true }
  })
  const audio = useRef<HTMLAudioElement | null>(null)
  const enabled = useRef(soundEnabled)
  const lastSoundTime = useRef(0)
  const play = useCallback(() => {
    if (!enabled.current) return
    const now = Date.now()
    if (now - lastSoundTime.current < 1500) return
    lastSoundTime.current = now
    const a = audio.current ?? (audio.current = new Audio(soundPath))
    a.muted = false
    a.currentTime = 0
    void a.play().catch(() => { /* Browsers may require a user interaction. */ })
  }, [])
  const toggleSound = useCallback(() => {
    enabled.current = !enabled.current
    setSoundEnabled(enabled.current)
    try { localStorage.setItem(soundKey, enabled.current ? 'on' : 'off') } catch { /* optional */ }
    if (enabled.current) { lastSoundTime.current = 0; play() }
  }, [play])
  useEffect(() => {
    const unlock = () => {
      if (!enabled.current) return
      const a = audio.current ?? (audio.current = new Audio(soundPath))
      if (!a.paused) return
      a.muted = true
      void a.play().then(() => { a.pause(); a.currentTime = 0; a.muted = false }).catch(() => { a.muted = false })
    }
    window.addEventListener('pointerdown', unlock, { once: true })
    window.addEventListener('keydown', unlock, { once: true })
    return () => {
      window.removeEventListener('pointerdown', unlock)
      window.removeEventListener('keydown', unlock)
      audio.current?.pause()
    }
  }, [])
  useEffect(() => {
    if (!userId) return
    let live = true
    let running = false
    let pending = false
    let known: Set<string> | null = null
    async function refresh() {
      if (!live) return
      if (running) { pending = true; return }
      running = true
      try {
        const result = await supabase.from('teo_support_notifications')
          .select('id,conversation_id', { count: 'exact' })
          .eq('user_id', userId).eq('is_read', false)
          .order('created_at', { ascending: false }).order('id', { ascending: false })
          .limit(1000)
        if (!live || result.error) return
        const rows = (result.data ?? []) as UnreadNotification[]
        const ids = new Set(rows.map(row => row.id))
        // Initial load restores the badge silently. Only newly observed unread rows ring.
        if (known && rows.some(row => !known!.has(row.id))) play()
        known = ids
        setSnapshot({ owner: userId!, count: result.count ?? rows.length })
      } catch { /* preserve last successfully loaded count */ }
      finally {
        running = false
        if (pending && live) { pending = false; void refresh() }
      }
    }
    const channel = supabase.channel('teo-header-support-' + userId + '-' + Date.now())
      .on('postgres_changes', { event: '*', schema: 'public', table: 'teo_support_notifications', filter: 'user_id=eq.' + userId }, () => { void refresh() })
      .subscribe(() => { void refresh() })
    const onRefresh = () => { void refresh() }
    void refresh()
    const interval = window.setInterval(onRefresh, 8000)
    window.addEventListener('focus', onRefresh)
    window.addEventListener('teo-support-read', onRefresh)
    document.addEventListener('visibilitychange', onRefresh)
    return () => {
      live = false
      window.clearInterval(interval)
      window.removeEventListener('focus', onRefresh)
      window.removeEventListener('teo-support-read', onRefresh)
      document.removeEventListener('visibilitychange', onRefresh)
      void supabase.removeChannel(channel)
    }
  }, [userId, play])
  return { count: snapshot.owner === userId ? snapshot.count : 0, soundEnabled, toggleSound }
}
