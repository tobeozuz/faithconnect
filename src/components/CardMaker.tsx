import { useEffect, useMemo, useRef, useState } from 'react'
import { Download, MessageCircle, Share2 } from 'lucide-react'
import { btn } from './ui'

declare const __HASH_ROUTES__: boolean

/** King James Version, public domain. */
export const verses = [
  { ref: 'Matthew 6:33', text: 'But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.' },
  { ref: 'Psalm 119:105', text: 'Thy word is a lamp unto my feet, and a light unto my path.' },
  { ref: 'Isaiah 40:31', text: 'They that wait upon the LORD shall renew their strength; they shall mount up with wings as eagles.' },
  { ref: '1 Timothy 4:12', text: 'Let no man despise thy youth; but be thou an example of the believers.' },
  { ref: 'Psalm 46:1', text: 'God is our refuge and strength, a very present help in trouble.' },
  { ref: 'Matthew 11:28', text: 'Come unto me, all ye that labour and are heavy laden, and I will give you rest.' },
  { ref: 'Philippians 4:13', text: 'I can do all things through Christ which strengtheneth me.' },
]
export const looks = [
  { name: 'Sunrise', bg: '#a6dcff', art: '#ffd534', art2: '#ff5233', ink: '#0e1b3d' },
  { name: 'Rays', bg: '#ff5233', art: '#ff7355', art2: '#ffd534', ink: '#0e1b3d' },
  { name: 'Waves', bg: '#ffd534', art: '#ffc2d4', art2: '#ff5233', ink: '#0e1b3d' },
  { name: 'Night', bg: '#0e1b3d', art: '#1c3a9e', art2: '#ffd534', ink: '#ffffff' },
]
type Look = (typeof looks)[number]
const F = (px: number, w = 800) => `${w} ${px}px 'Gabarito Variable', sans-serif`

function lines(c: CanvasRenderingContext2D, text: string, max: number) {
  const out: string[] = []
  let line = ''
  for (const word of text.split(/\s+/)) {
    const next = line ? `${line} ${word}` : word
    if (line && c.measureText(next).width > max) { out.push(line); line = word } else line = next
  }
  return line ? [...out, line] : out
}

export function draw(cv: HTMLCanvasElement, look: Look, text: string, ref: string, tall: boolean) {
  const W = 1080, H = tall ? 1920 : 1080
  cv.width = W; cv.height = H
  const c = cv.getContext('2d')!
  c.fillStyle = look.bg; c.fillRect(0, 0, W, H)
  const base = tall ? 1500 : 850
  const disc = (x: number, y: number, r: number, f: string) => { c.fillStyle = f; c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.fill() }
  if (look.name === 'Sunrise') { disc(W / 2, H + 40, tall ? 520 : 330, look.art); disc(W / 2, H + 40, tall ? 340 : 215, look.art2) }
  if (look.name === 'Rays') {
    c.fillStyle = look.art
    for (let i = 0; i < 13; i++) { const a = Math.PI + (i * Math.PI) / 12; c.beginPath(); c.moveTo(W / 2, H); c.lineTo(W / 2 + Math.cos(a - .065) * 2400, H + Math.sin(a - .065) * 2400); c.lineTo(W / 2 + Math.cos(a + .065) * 2400, H + Math.sin(a + .065) * 2400); c.fill() }
    disc(W / 2, H, tall ? 300 : 170, look.art2)
  }
  if (look.name === 'Waves') for (let i = 0; i < 4; i++) {
    c.fillStyle = [look.art, look.art2, look.art, look.art2][i]; const y = base + 40 + i * (tall ? 100 : 60)
    c.beginPath(); c.moveTo(0, H); c.lineTo(0, y); for (let x = 0; x <= W; x += 12) c.lineTo(x, y + Math.sin(x / 86 + i * 1.7) * 34); c.lineTo(W, H); c.fill()
  }
  if (look.name === 'Night') {
    disc(W * .5, H + 420, tall ? 900 : 700, look.art); disc(830, tall ? 210 : 130, tall ? 92 : 58, look.art2); disc(790, tall ? 185 : 113, tall ? 82 : 52, look.bg)
    for (let i = 0; i < 26; i++) disc((i * 397) % 1060 + 10, (i * 211) % (base - 100) * .32 + 30, i % 4 ? 4 : 7, '#fff')
  }
  const max = W - 180, room = base - (tall ? 420 : 250)
  let size = tall ? 136 : 112, ls: string[] = []
  for (; size > 40; size -= 4) { c.font = F(size); ls = lines(c, text, max); if (ls.length * size * 1.08 <= room && ls.every(l => c.measureText(l).width <= max)) break }
  c.fillStyle = look.ink; c.textBaseline = 'alphabetic'
  const top = (tall ? 300 : 130) + (room - ls.length * size * 1.08) / 2
  ls.forEach((l, i) => c.fillText(l, 90, top + size * .82 + i * size * 1.08))
  c.font = F(48, 700); c.fillText(ref, 92, top + ls.length * size * 1.08 + 62)
  c.font = F(38, 800); c.fillStyle = look.name === 'Night' ? '#fff' : '#0e1b3d'; c.textAlign = 'center'; c.fillText('Faith Connect', W / 2, H - (tall ? 90 : 44)); c.textAlign = 'left'
}

export type Saver = { save: (f: { filename: string; data: Blob }) => Promise<unknown> }
export type Host = { claude?: { use?: (n: string) => Promise<unknown> } }

export function CardMaker() {
  const cv = useRef<HTMLCanvasElement>(null)
  const saver = useRef<Saver | null>(null)
  const [pick, setPick] = useState(0)
  const [look, setLook] = useState(0)
  const [tall, setTall] = useState(true)
  const [own, setOwn] = useState({ text: '', ref: '' })
  const [msg, setMsg] = useState('')
  const mine = pick === -1
  const text = mine ? own.text.trim() || 'Type your verse or testimony' : verses[pick].text
  const ref = mine ? own.ref.trim() : verses[pick].ref
  const canShare = useMemo(() => !__HASH_ROUTES__ && !!navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] }), [])

  useEffect(() => { (window as unknown as Host).claude?.use?.('downloads').then(s => { saver.current = s as Saver | null }, () => {}) }, [])
  useEffect(() => {
    let on = true
    const go = () => { if (on && cv.current) draw(cv.current, looks[look], text, ref, tall) }
    go(); document.fonts.load(F(60)).then(go, () => {}); setMsg('')
    return () => { on = false }
  }, [text, ref, look, tall])

  const name = `faith-connect-${(ref || 'card').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}.png`
  const blob = () => new Promise<Blob>((ok, no) => cv.current!.toBlob(b => (b ? ok(b) : no(new Error('no image'))), 'image/png'))
  const save = async () => {
    try {
      const data = await blob()
      if (saver.current) await saver.current.save({ filename: name, data })
      else if (__HASH_ROUTES__) { setMsg('Saving is not available here. Press and hold, or right-click, the card to save it.'); return }
      else { const a = document.createElement('a'); a.href = URL.createObjectURL(data); a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 4000) }
      setMsg('Card saved. Now post it.')
    } catch { setMsg('The card was not saved. You can try again.') }
  }
  const share = async () => { try { await navigator.share({ files: [new File([await blob()], name, { type: 'image/png' })] }) } catch { /* closed by the person */ } }

  const chip = (on: boolean) => `min-h-11 rounded-full px-4 font-bold ${on ? 'bg-pop text-onpop' : 'bg-mist text-ink hover:bg-sky hover:text-deep'}`
  const field = 'mt-1 block w-full rounded-2xl border-2 border-line bg-card px-4 py-3 text-base font-medium text-ink'
  return (
    <div className="grid items-center gap-x-16 gap-y-10 md:grid-cols-[minmax(0,1fr)_minmax(0,1.25fr)]">
      <div className="mx-auto grid h-[min(560px,130vw)] place-items-center">
        <canvas ref={cv} role="img" aria-label={`Card preview: ${text} ${ref}`} className={`max-w-full rounded-2xl shadow-xl shadow-deep/25 ${tall ? 'h-[min(560px,130vw)] w-auto' : 'h-auto w-[min(440px,84vw)]'}`} />
      </div>
      <div>
        <h2>Make a verse card</h2>
        <p className="mt-4 max-w-xl text-lg">Pick a verse, choose a look and save it for your WhatsApp Status or Instagram. No account needed.</p>
        <fieldset className="mt-7"><legend className="mb-2 font-bold">Verse</legend>
          <div className="flex flex-wrap gap-2">
            {verses.map((v, i) => <button key={v.ref} type="button" aria-pressed={pick === i} onClick={() => setPick(i)} className={chip(pick === i)}>{v.ref}</button>)}
            <button type="button" aria-pressed={mine} onClick={() => setPick(-1)} className={chip(mine)}>Write my own</button>
          </div>
        </fieldset>
        {mine && <div className="mt-4 grid gap-3 sm:grid-cols-[2fr_1fr]">
          <label className="font-bold" htmlFor="card-text">Your words<textarea id="card-text" rows={2} maxLength={220} value={own.text} onChange={e => setOwn({ ...own, text: e.target.value })} className={field} /></label>
          <label className="font-bold" htmlFor="card-ref">Verse or name<input id="card-ref" maxLength={36} value={own.ref} onChange={e => setOwn({ ...own, ref: e.target.value })} className={field} /></label>
        </div>}
        <div className="mt-6 flex flex-wrap gap-x-10 gap-y-5">
          <fieldset><legend className="mb-2 font-bold">Look</legend><div className="flex gap-2.5">{looks.map((l, i) => (
            <button key={l.name} type="button" aria-label={l.name} aria-pressed={look === i} onClick={() => setLook(i)} style={{ background: `linear-gradient(${l.bg} 58%, ${l.art2} 58%)` }} className={`size-12 rounded-full border-4 ${look === i ? 'border-ink' : 'border-ground'} ring-1 ring-line`} />))}</div></fieldset>
          <fieldset><legend className="mb-2 font-bold">Size</legend><div className="flex gap-2"><button type="button" aria-pressed={tall} onClick={() => setTall(true)} className={chip(tall)}>Status or story</button><button type="button" aria-pressed={!tall} onClick={() => setTall(false)} className={chip(!tall)}>Square post</button></div></fieldset>
        </div>
        <div className="mt-8 flex flex-wrap gap-3">
          <button type="button" onClick={save} className={btn.tomato}><Download size={21} aria-hidden />Save card</button>
          {canShare && <button type="button" onClick={share} className={btn.line}><Share2 size={20} aria-hidden />Share</button>}
          <a className={btn.line} target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(`${text}${ref ? `\n${ref}` : ''}`)}`}><MessageCircle size={20} aria-hidden />Send the words on WhatsApp</a>
        </div>
        <p role="status" className="mt-3 min-h-7 font-bold">{msg}</p>
      </div>
    </div>
  )
}
