import { useEffect, useState } from 'react'
import { Sun, Moon, Monitor } from 'lucide-react'
import './Theme-switch.css'

export type Mode = 'light' | 'dark' | 'system'
const key = 'teo-premium-theme'
const mediaQuery = '(prefers-color-scheme: dark)'
const changeEvent = 'teo-theme-change'
let temporaryMode: Mode | undefined

function stored(): Mode {
  if (temporaryMode) return temporaryMode
  try {
    const value = localStorage.getItem(key)
    return value === 'light' || value === 'dark' || value === 'system' ? value : 'dark'
  } catch { return 'dark' }
}
export function readTheme(): boolean {
  const mode = stored()
  return mode === 'dark' || (mode === 'system' && window.matchMedia(mediaQuery).matches)
}
export function applyTheme() {
  document.documentElement.dataset.teoTheme = readTheme() ? 'dark' : 'light'
}
export function setThemeMode(mode: Mode) {
  try { localStorage.setItem(key, mode); temporaryMode = undefined }
  catch { temporaryMode = mode }
  applyTheme()
  window.dispatchEvent(new Event(changeEvent))
}
export function toggleTheme() { setThemeMode(readTheme() ? 'light' : 'dark') }

function useTheme() {
  const [state, setState] = useState(() => ({ mode: stored(), dark: readTheme() }))
  useEffect(() => {
    const sync = () => {
      applyTheme()
      setState({ mode: stored(), dark: readTheme() })
    }
    const media = window.matchMedia(mediaQuery)
    sync()
    media.addEventListener('change', sync)
    window.addEventListener(changeEvent, sync)
    window.addEventListener('storage', sync)
    return () => {
      media.removeEventListener('change', sync)
      window.removeEventListener(changeEvent, sync)
      window.removeEventListener('storage', sync)
    }
  }, [])
  return state
}

export default function ThemeSwitch({ arabic = false }: { arabic?: boolean } = {}) {
  const { dark } = useTheme()
  const Icon = dark ? Moon : Sun
  const label = arabic ? 'الوضع الليلي' : 'Mode sombre'
  // One tap, immediate switch; no select, overlay or intermediary popup.
  return <button type="button" className="teo-premium-theme" aria-label={label} aria-pressed={dark}
    onClick={toggleTheme}><Icon size={19} aria-hidden="true" /></button>
}

// The optional device-following preference remains available in account settings.
export function ThemePreference({ arabic = false }: { arabic?: boolean }) {
  const { mode } = useTheme()
  return <div className="teo-theme-preference border-b border-slate-100 px-4 py-3 sm:px-5">
    <p className="mb-2 flex items-center gap-2 text-sm font-black text-slate-950"><Monitor size={18} aria-hidden="true" />{arabic ? 'المظهر' : 'Apparence'}</p>
    <div className="grid grid-cols-3 gap-2" role="group" aria-label={arabic ? 'المظهر' : 'Apparence'}>
      {(['light', 'dark', 'system'] as const).map(value => <button key={value} type="button" aria-pressed={mode === value}
        onClick={() => setThemeMode(value)}
        className={'rounded-xl border px-2 py-2 text-xs font-semibold ' + (mode === value ? 'border-blue-600 bg-blue-600 text-white' : 'border-slate-200 bg-slate-50 text-slate-700')}>
        {value === 'light' ? (arabic ? 'نهاري' : 'Clair') : value === 'dark' ? (arabic ? 'ليلي' : 'Sombre') : (arabic ? 'تلقائي' : 'Auto')}
      </button>)}
    </div>
  </div>
}
