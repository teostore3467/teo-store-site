import { useCallback, useEffect, useState } from 'react'
import { supabase } from '../../lib/supabase'

// Functional notification chime, generated locally so it needs no media download.
// One shared context and preference for both customer and admin screens.
const soundKey = 'teo_support_sound_v1'
const soundEvent = 'teo-notification-sound-change'
type SoundKind = 'message' | 'order'
let context: AudioContext | null = null
let queuedSound: SoundKind | null = null
let lastPlayed = 0
let resuming: Promise<boolean> | null = null

function enabled() {
  try { return localStorage.getItem(soundKey) !== 'off' } catch { return true }
}
let preference = enabled()
function emitSoundState() { window.dispatchEvent(new Event(soundEvent)) }
function getContext() {
  if (context && context.state !== 'closed') return context
  const Constructor = window.AudioContext ?? (window as Window & { webkitAudioContext?: typeof AudioContext }).webkitAudioContext
  if (!Constructor) return null
  try { context = new Constructor(); return context } catch { return null }
}
function chime(kind: SoundKind, force = false): boolean {
  const audio = context
  if (!audio || audio.state !== 'running') return false
  const now = Date.now()
  if (!force && now - lastPlayed < 1200) return true
  try {
    const notes = kind === 'order' ? [660, 880] : [780, 1040]
    const t0 = audio.currentTime + 0.01
    notes.forEach((frequency,index) => {
      const oscillator = audio.createOscillator()
      const gain = audio.createGain()
      const start = t0 + index * 0.13
      oscillator.type = 'sine'
      oscillator.frequency.setValueAtTime(frequency,start)
      gain.gain.setValueAtTime(0.001,start)
      gain.gain.exponentialRampToValueAtTime(0.14,start + 0.025)
      gain.gain.exponentialRampToValueAtTime(0.001,start + 0.16)
      oscillator.connect(gain)
      gain.connect(audio.destination)
      oscillator.onended = () => { oscillator.disconnect(); gain.disconnect() }
      oscillator.start(start)
      oscillator.stop(start + 0.17)
    })
    lastPlayed = now
    return true
  } catch { return false }
}
async function unlockSound(): Promise<boolean> {
  const audio = getContext()
  if (!audio) return false
  if (audio.state === 'running') return true
  if (resuming) return resuming
  // Call resume inside a real user gesture; a blocked resume must not hang the test.
  try {
    const resume = audio.resume().then(() => audio.state === 'running', () => false)
    let timer = 0
    resuming = Promise.race([resume,new Promise<boolean>(resolve => { timer = window.setTimeout(() => resolve(false),1500) })])
    try { return await resuming }
    finally { window.clearTimeout(timer); resuming = null }
  } catch { resuming = null; return false }
}
export function playNotificationSound(kind: SoundKind = 'message') {
  if (!preference) return
  // If autoplay is blocked, play at most one pending alert after the next gesture.
  if (chime(kind)) { queuedSound = null; return }
  queuedSound = kind
}
export function useNotificationSound() {
  const [soundEnabled,setSoundEnabled] = useState(preference)
  const [testResult,setTestResult] = useState<'idle' | 'playing' | 'ok' | 'blocked'>('idle')
  useEffect(() => {
    const sync = () => setSoundEnabled(preference)
    const storage = (event: StorageEvent) => {
      if (event.key === soundKey || event.key === null) {
        preference = enabled()
        if (!preference) queuedSound = null
        emitSoundState()
      }
    }
    const unlock = () => {
      if (!preference) return
      void unlockSound().then(ready => {
        if (ready && preference && queuedSound) {
          const kind = queuedSound
          queuedSound = null
          chime(kind)
        }
      })
    }
    window.addEventListener(soundEvent,sync)
    window.addEventListener('storage',storage)
    // iOS Safari unlocks after a real tap / key, not a muted autoplay attempt.
    window.addEventListener('click',unlock)
    window.addEventListener('touchend',unlock)
    window.addEventListener('keydown',unlock)
    return () => {
      window.removeEventListener(soundEvent,sync)
      window.removeEventListener('storage',storage)
      window.removeEventListener('click',unlock)
      window.removeEventListener('touchend',unlock)
      window.removeEventListener('keydown',unlock)
    }
  },[])
  const testSound = useCallback(async () => {
    setTestResult('playing')
    const ready = await unlockSound()
    const ok = ready && chime('order',true)
    if (ok) queuedSound = null
    setTestResult(ok ? 'ok' : 'blocked')
  },[])
  const toggleSound = useCallback(() => {
    preference = !preference
    try { localStorage.setItem(soundKey,preference ? 'on' : 'off') } catch { /* optional */ }
    emitSoundState()
    if (preference) void testSound()
    else { queuedSound = null; setTestResult('idle') }
  },[testSound])
  return { soundEnabled,toggleSound,testSound,testResult }
}

type UnreadNotification = { id: string; conversation_id: string }

export default function useSupportAlerts(userId?: string) {
  const [snapshot, setSnapshot] = useState({ owner: '', count: 0 })
  const sound = useNotificationSound()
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
        if (known && rows.some(row => !known!.has(row.id))) playNotificationSound('message')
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
  }, [userId])
  return { count: snapshot.owner === userId ? snapshot.count : 0, ...sound }
}
