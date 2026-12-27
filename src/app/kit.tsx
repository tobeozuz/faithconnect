import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode } from 'react'
import { Download, X } from 'lucide-react'
import { data } from '../lib/dataService'
import { draw, looks, verses, type Host, type Saver } from '../components/CardMaker'
import { cast, Person } from '../components/Person'
import { reaction } from '../components/reactions'
import { btn, CopyButton } from '../components/ui'

declare const __HASH_ROUTES__: boolean

export type User = { uid: string; name: string; bio?: string; avatar?: string; photo?: string; church?: string; verifiedHost?: boolean; dm?: boolean; /** Under 18, with a parent's yes. */ teen?: boolean; /** Under 18 and not approved yet: the code in the parent's link. */ waiting?: string }
type Auth = {
  /** Null while someone is just looking around. */
  user: User | null
  people: Record<string, User>
  refresh: () => Promise<void>
  signOut: () => Promise<void>
  /** Runs the action if signed in; otherwise asks them to sign in, then runs it. */
  need: (why: string, run: (u: User) => void) => void
}
export const AuthContext = createContext<Auth | null>(null)
export const useAuth = () => useContext(AuthContext)!

/** Live list from the data service. */
export function useList<T>(method: string, ...args: string[]) {
  const [list, set] = useState<T[] | null>(null)
  const key = args.join('|')
  useEffect(() => {
    let off: unknown, done = false
    set(null)
    data[method](...args, (x: T[]) => { if (!done) set(x) }).then(u => { off = u; if (done && typeof u === 'function') u() }, () => { if (!done) set([]) })
    return () => { done = true; if (typeof off === 'function') off() }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [method, key])
  return list
}

/** Text that survives a refresh until it is posted. */
export function useDraft(id: string) {
  const k = `faithconnect_draft_${id}`
  const [v, set] = useState(() => { try { return localStorage.getItem(k) ?? '' } catch { return '' } })
  const put = useCallback((t: string) => { set(t); try { if (t) localStorage.setItem(k, t); else localStorage.removeItem(k) } catch { /* blocked */ } }, [k])
  return [v, put] as const
}

export type Stamp = number | { toMillis?: () => number } | null | undefined
export const ms = (t: Stamp) => (typeof t === 'number' ? t : t?.toMillis?.() ?? Date.now())
export function ago(t: Stamp) {
  const m = Math.floor((Date.now() - ms(t)) / 60000)
  return m < 1 ? 'Just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.floor(m / 60)} h ago` : m < 2880 ? 'Yesterday' : m < 20160 ? `${Math.floor(m / 1440)} days ago` : new Date(ms(t)).toLocaleDateString(undefined, { day: 'numeric', month: 'short', year: 'numeric' })
}
export const when = (t: Stamp) => new Date(ms(t)).toLocaleString(undefined, { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })

const tones = ['bg-sun', 'bg-tomato', 'bg-blush', 'bg-sky']
export function Avatar({ uid, name, size = 'size-12', anonymous }: { uid?: string; name?: string; size?: string; anonymous?: boolean }) {
  const { people } = useAuth()
  const who = !anonymous && uid ? people[uid] : undefined
  const face = who?.avatar
  if (who?.photo) return <img src={who.photo} alt="" className={`${size} shrink-0 rounded-full object-cover`} />
  if (anonymous) { const { Icon } = reaction('praying'); return <span aria-hidden className={`${size} grid shrink-0 place-items-center rounded-full bg-deep text-white`}><Icon className="size-1/2" /></span> }
  if (face && cast[face]) return <span aria-hidden className={`${size} block shrink-0 overflow-hidden rounded-full`}><Person face {...cast[face]} /></span>
  const t = tones[[...(uid ?? name ?? '')].reduce((n, c) => n + c.charCodeAt(0), 0) % 4]
  return <span aria-hidden className={`${size} ${t} grid shrink-0 place-items-center rounded-full font-display text-xl font-extrabold text-deep`}>{(name ?? '?').trim().charAt(0).toUpperCase() || '?'}</span>
}

export const card = 'rounded-3xl bg-card p-5 sm:p-6'
export const field = 'block w-full rounded-2xl border-2 border-line bg-ground px-4 py-3 text-base font-medium text-ink placeholder:text-soft'
export const pill = (on: boolean) => `inline-flex min-h-11 items-center justify-center gap-2 rounded-full px-4 text-[15px] font-bold ${on ? 'bg-pop text-onpop' : 'bg-mist text-ink hover:bg-sky hover:text-deep'}`
export const Empty = ({ children }: { children: ReactNode }) => <p className="rounded-3xl border-2 border-dashed border-line p-8 text-center text-lg font-medium text-soft">{children}</p>
export const Tabs = <T extends string>({ value, set, items, label }: { value: T; set: (v: T) => void; items: [T, string][]; label: string }) => (
  <div role="group" aria-label={label} className="flex flex-wrap gap-2">{items.map(([v, t]) => <button key={v} type="button" aria-pressed={v === value} onClick={() => set(v)} className={`min-h-12 rounded-full px-6 text-lg font-bold ${v === value ? 'bg-pop text-onpop' : 'bg-card hover:bg-sky hover:text-deep'}`}>{t}</button>)}</div>
)

export function Dialog({ title, close, children }: { title: string; close: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => { const d = ref.current; if (d && !d.open) d.showModal() }, [])
  return (
    <dialog ref={ref} onClose={close} onClick={e => e.target === ref.current && ref.current?.close()} aria-label={title}
      className="m-auto max-h-[92vh] w-[min(520px,calc(100vw-24px))] overflow-y-auto rounded-[32px] bg-ground p-0 text-ink backdrop:bg-deep/70">
      <div className="p-6 sm:p-8">
        <div className="mb-5 flex items-start justify-between gap-4"><h2 className="text-[32px]!">{title}</h2><button type="button" aria-label="Close" onClick={() => ref.current?.close()} className="grid size-11 shrink-0 place-items-center rounded-full bg-mist"><X size={20} /></button></div>
        {children}
      </div>
    </dialog>
  )
}

/** Turns any words into an image for WhatsApp Status or Instagram. */
export function CardDialog({ text, by, close }: { text: string; by: string; close: () => void }) {
  const cv = useRef<HTMLCanvasElement>(null)
  const saver = useRef<Saver | null>(null)
  const [look, set] = useState(0)
  const [msg, setMsg] = useState('')
  useEffect(() => { (window as unknown as Host).claude?.use?.('downloads').then(s => { saver.current = s as Saver | null }, () => {}) }, [])
  useEffect(() => {
    let on = true
    const paint = () => { if (on && cv.current) draw(cv.current, looks[look], text, by, true) }
    paint(); document.fonts.load("800 60px 'Gabarito Variable'").then(paint, () => {})
    return () => { on = false }
  }, [look, text, by])
  const save = () => cv.current!.toBlob(async b => {
    if (!b) { setMsg('The card was not saved. You can try again.'); return }
    try {
      const filename = 'faith-connect-card.png'
      if (saver.current) await saver.current.save({ filename, data: b })
      else if (__HASH_ROUTES__) { setMsg('Press and hold, or right-click, the card to save it.'); return }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(b); a.download = filename; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
      setMsg('Card saved.')
    } catch { setMsg('The card was not saved. You can try again.') }
  }, 'image/png')
  return (
    <Dialog title="Share as a card" close={close}>
      <canvas ref={cv} role="img" aria-label={`Card: ${text}`} className="mx-auto h-[min(440px,52vh)] w-auto rounded-2xl" />
      <div className="mt-5 flex justify-center gap-3">{looks.map((l, i) => <button key={l.name} type="button" aria-label={l.name} aria-pressed={i === look} onClick={() => set(i)} style={{ background: `linear-gradient(${l.bg} 58%, ${l.art2} 58%)` }} className={`size-12 rounded-full border-4 ring-1 ring-line ${i === look ? 'border-ink' : 'border-ground'}`} />)}</div>
      <div className="mt-5 flex flex-wrap justify-center gap-3"><button type="button" onClick={save} className={btn.tomato}><Download size={20} aria-hidden />Save card</button><CopyButton label="Copy words" text={`${text}\n${by}`} /></div>
      <p role="status" className="mt-3 min-h-6 text-center font-bold">{msg}</p>
    </Dialog>
  )
}

/** Verses the app can show itself. King James Version. Others open on Bible Gateway. */
const bible: Record<string, string> = {
  ...Object.fromEntries(verses.map(v => [v.ref, v.text])),
  'Isaiah 40:31': 'But they that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles; they shall run, and not be weary; and they shall walk, and not faint.',
  'Lamentations 3:22-23': "It is of the LORD's mercies that we are not consumed, because his compassions fail not. They are new every morning: great is thy faithfulness.",
  'Psalm 23:1': 'The LORD is my shepherd; I shall not want.',
  'Psalm 150:6': 'Let every thing that hath breath praise the LORD. Praise ye the LORD.',
  'John 3:16': 'For God so loved the world, that he gave his only begotten Son, that whosoever believeth in him should not perish, but have everlasting life.',
}
const tidy = (r: string) => r.trim().replace(/[–—]/g, '-').replace(/^psalms\b/i, 'Psalm').toLowerCase()
export function VerseDialog({ reference, close }: { reference: string; close: () => void }) {
  const text = Object.entries(bible).find(([k]) => tidy(k) === tidy(reference))?.[1]
  return (
    <Dialog title={reference} close={close}>
      {text ? <p className="font-display text-[26px] leading-snug font-bold">{text}</p> : <p className="text-lg">Read this one on Bible Gateway.</p>}
      <a className={`${btn.line} mt-6`} target="_blank" rel="noopener" href={`https://www.biblegateway.com/passage/?search=${encodeURIComponent(reference)}&version=KJV`}>{text ? 'Read the whole chapter' : 'Open the verse'}</a>
    </Dialog>
  )
}
