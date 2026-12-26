import { useState, type ReactNode } from 'react'
import { ArrowRight, Check, Copy } from 'lucide-react'
import { Link } from '../router'

const base = 'inline-flex min-h-13 items-center justify-center gap-2 rounded-full px-7 py-3 text-lg font-bold no-underline transition-transform hover:-translate-y-0.5 active:translate-y-0'
export const btn = {
  deep: `${base} bg-deep text-white`,
  pop: `${base} bg-pop text-onpop`,
  sun: `${base} bg-sun text-deep`,
  white: `${base} bg-white text-deep`,
  tomato: `${base} bg-tomato text-deep`,
  line: `${base} border-2 border-current`,
}
export const OpenApp = ({ style = 'deep', children = 'Open the app' }: { style?: keyof typeof btn; children?: ReactNode }) => (
  <Link to="home" className={btn[style]}>{children}<ArrowRight size={21} aria-hidden /></Link>
)
export function CopyButton({ text, label, style = 'line' }: { text: string; label: string; style?: keyof typeof btn }) {
  const [state, set] = useState<'idle' | 'done' | 'failed'>('idle')
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); set('done') } catch { set('failed') }
    setTimeout(() => set('idle'), 2400)
  }
  return (
    <button type="button" onClick={copy} className={btn[style]}>
      {state === 'done' ? <Check size={20} aria-hidden /> : <Copy size={20} aria-hidden />}
      <span aria-live="polite">{state === 'done' ? 'Copied' : state === 'failed' ? 'Could not copy' : label}</span>
    </button>
  )
}
export const Missing = ({ children }: { children: ReactNode }) => <span className="rounded-md border border-dashed border-current px-2 py-0.5 text-sm">{children}</span>
export const Mark = ({ className = 'size-10', onRed = false }: { className?: string; onRed?: boolean }) => (
  <svg viewBox="0 0 40 40" aria-hidden className={className}><path d="M20 2C9 2 2 9.500 2 19s7 16.500 18 16.500c1.600 0 3-.1 4.400-.4L34 39l-1.800-8.600C36 27.500 38 23.500 38 19 38 9.500 31 2 20 2z" fill={onRed ? '#FFD534' : '#FF5233'} /><path d="M20 8.500v21M12.500 15.500h15" stroke={onRed ? '#0E1B3D' : '#fff'} strokeWidth="5" strokeLinecap="round" /></svg>
)
