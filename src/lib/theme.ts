/** Colour themes and light or dark mode, remembered on this device. Light is the default. */
export const palettes = [
  { id: 'sunrise', name: 'Sunrise' }, { id: 'royal', name: 'Royal' }, { id: 'palm', name: 'Palm' },
  { id: 'hibiscus', name: 'Hibiscus' }, { id: 'ocean', name: 'Ocean' }, { id: 'clay', name: 'Clay' },
] as const
export type PaletteId = (typeof palettes)[number]['id']
export type Theme = { palette: PaletteId; dark: boolean }
const key = 'faithconnect_theme'

export function loadTheme(): Theme {
  try {
    const t = JSON.parse(localStorage.getItem(key) ?? 'null') as Theme | null
    if (t && palettes.some(p => p.id === t.palette)) return { palette: t.palette, dark: !!t.dark }
  } catch { /* blocked or unreadable */ }
  return { palette: 'sunrise', dark: false }
}
export function applyTheme(t: Theme) {
  const root = document.documentElement
  root.dataset.palette = t.palette
  root.dataset.mode = t.dark ? 'dark' : 'light'
  try { localStorage.setItem(key, JSON.stringify(t)) } catch { /* blocked */ }
}
