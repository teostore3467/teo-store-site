import './Theme-switch.css'

// TEO permanent dark theme V3.
export function readTheme(): boolean { return true }
if (typeof document !== 'undefined') { document.documentElement.dataset.teoTheme = 'dark' }
export default function ThemeSwitch(_props: { arabic?: boolean } = {}) { return null }
