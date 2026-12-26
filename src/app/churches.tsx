import { useEffect, useRef, useState } from 'react'
import { ArrowLeft, ArrowUpRight, CalendarClock, Church as ChurchIcon, Play, Radio, Star } from 'lucide-react'
import { data } from '../lib/dataService'
import { churches, type Church, type LiveInfo } from '../lib/churches'
import { btn } from '../components/ui'
import { card, useAuth, when } from './kit'

declare const __HASH_ROUTES__: boolean

let cache: { at: number; job: Promise<Record<string, LiveInfo>> } | undefined
/** Who is live now, and the newest services. Empty until a YouTube key is set on the server. */
export function useLiveInfo() {
  const [info, set] = useState<Record<string, LiveInfo>>({})
  useEffect(() => {
    if (__HASH_ROUTES__) return
    let on = true
    const load = () => {
      if (!cache || Date.now() - cache.at > 280000) cache = { at: Date.now(), job: fetch(`/api/churches?channels=${churches.map(c => c.channel).join(',')}`).then(r => (r.ok ? r.json() : {})).then((j: { churches?: Record<string, LiveInfo> }) => j.churches ?? {}).catch(() => ({})) }
      cache.job.then(x => { if (on) set(x) })
    }
    load()
    const t = setInterval(load, 300000)
    return () => { on = false; clearInterval(t) }
  }, [])
  return info
}
/** A church's details, with fresh ones from YouTube in place of the saved list when there are any. */
export const merge = (c: Church, i?: LiveInfo) => ({
  live: i?.live ?? null,
  // A listed service stays joinable for three hours after it starts.
  coming: (i?.coming ?? c.coming ?? []).filter(x => new Date(x.at).getTime() + 3 * 3600000 > Date.now()),
  past: i?.past?.length ? i.past : c.past,
})
const showDate = (d?: string) => { if (!d) return ''; const [y, m, x] = d.split('-').map(Number); return new Date(y, m - 1, x).toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' }) }

export type Watching = { title: string; src: string; link: string }
export const video = (id: string, title: string): Watching => ({ title, src: `https://www.youtube-nocookie.com/embed/${id}?autoplay=1`, link: `https://www.youtube.com/watch?v=${id}` })
const liveNow = (c: Church): Watching => ({ title: `${c.name}, live`, src: `https://www.youtube.com/embed/live_stream?channel=${c.channel}&autoplay=1`, link: `https://www.youtube.com/@${c.handle}/live` })

export function Player({ w, note }: { w: Watching; note?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { ref.current?.scrollIntoView({ block: 'nearest', behavior: 'smooth' }) }, [w.src])
  return (
    <div ref={ref} className="scroll-mt-4 overflow-hidden rounded-[28px] bg-deep text-white">
      {__HASH_ROUTES__
        ? <div className="grid aspect-video max-h-[420px] w-full place-items-center p-6 text-center"><div><p className="mx-auto max-w-md text-lg">This preview can't play YouTube inside the page. On your live site the video plays right here.</p><a href={w.link} target="_blank" rel="noopener" className={`${btn.sun} mt-5`}>Watch on YouTube<ArrowUpRight size={20} aria-hidden /></a></div></div>
        : <iframe className="aspect-video w-full" src={w.src} title={w.title} allow="autoplay; encrypted-media; picture-in-picture; fullscreen" allowFullScreen />}
      <div className="flex flex-wrap items-center justify-between gap-3 p-5"><div><b className="text-xl">{w.title}</b>{note && <p className="text-white/80">{note}</p>}</div>{!__HASH_ROUTES__ && <a href={w.link} target="_blank" rel="noopener" className="flex min-h-11 items-center gap-1 font-bold underline">YouTube<ArrowUpRight size={18} aria-hidden /></a>}</div>
    </div>
  )
}

const pastors = import.meta.glob<string>('../assets/pastors/*.{jpg,jpeg,png,webp}', { eager: true, query: '?url', import: 'default' })
const pastorOf = (c: Church) => Object.entries(pastors).find(([path]) => path.split('/').pop()!.replace(/\.\w+$/, '') === c.id)?.[1]
const Logo = ({ c, className }: { c: Church; className: string }) => <span className={`${className} block shrink-0 overflow-hidden rounded-full bg-white p-1`}><img src={c.logo} alt={`${c.name} logo`} className="size-full rounded-full" /></span>
/** The logo, or the pastor's picture and the logo as one image when there is a picture in assets/pastors. */
const Picture = ({ c, size, wide }: { c: Church; size: string; wide: string }) => {
  const photo = pastorOf(c)
  if (!photo) return <Logo c={c} className={size} />
  return <span className={`${wide} relative block shrink-0 overflow-hidden rounded-[22px] bg-white`}><img src={photo} alt={`Lead pastor of ${c.name}`} className="absolute inset-0 size-full object-cover object-top" /><Logo c={c} className="absolute bottom-2.5 left-2.5 size-18 shadow-lg" /></span>
}

export function Churches() {
  const { user, need, refresh } = useAuth()
  const info = useLiveInfo()
  const [open, setOpen] = useState('')
  const [now, setNow] = useState<Watching | null>(null)
  const [own, setOwn] = useState(user?.church ?? '')
  useEffect(() => setOwn(user?.church ?? ''), [user?.uid, user?.church])
  const show = (id: string) => { setOpen(id); setNow(null); window.scrollTo(0, 0) }
  const choose = (c: Church) => need(`Sign in to make this your church`, u => { const next = own === c.id ? '' : c.id; setOwn(next); void data.updateProfile(u.uid, { church: next }).then(refresh, () => setOwn(own)) })
  const box = 'mx-auto max-w-[1120px] px-[clamp(16px,3vw,40px)] pt-6'
  const c = churches.find(x => x.id === open)

  if (c) {
    const { live, coming, past } = merge(c, info[c.channel])
    const watch = (w: Watching) => need('Sign in to watch', () => setNow(w))
    return (
      <div className={`${box} grid gap-6`}>
        <button type="button" onClick={() => show('')} className="flex min-h-11 w-fit items-center gap-2 font-bold"><ArrowLeft size={20} aria-hidden />All churches</button>
        <div className={`${c.tone} flex flex-wrap items-end justify-between gap-5 rounded-[32px] p-7 text-deep sm:p-9`}><div className="flex flex-wrap items-center gap-5"><Picture c={c} size="size-28" wide="h-44 w-64 max-w-full" /><div><h2>{c.name}</h2><p className="mt-3 text-lg font-semibold">{c.place}</p></div></div>
          <button type="button" aria-pressed={own === c.id} onClick={() => choose(c)} className={own === c.id ? btn.deep : btn.white}><Star size={20} fill={own === c.id ? 'currentColor' : 'none'} aria-hidden />{own === c.id ? 'My church' : 'Make this my church'}</button></div>
        {now && <Player w={now} />}
        <section className={`${card} flex flex-wrap items-center justify-between gap-4`}>
          {live ? <><p className="flex items-center gap-3 text-xl font-bold"><span className="flex items-center gap-2 rounded-full bg-tomato px-3 py-1.5 text-base font-extrabold text-deep"><Radio size={18} aria-hidden />Live now</span>{live.title}</p><button type="button" onClick={() => watch(video(live.id, live.title))} className={btn.tomato}>Join live</button></>
            : <><p className="max-w-lg text-lg"><b>Are they live now?</b> If a service is on, you'll join it. If not, you'll see their channel's message.</p><button type="button" onClick={() => watch(liveNow(c))} className={btn.tomato}><Radio size={20} aria-hidden />Join live service</button></>}
        </section>
        {coming.map(x => <section key={x.id} className="flex flex-wrap items-center justify-between gap-4 rounded-3xl bg-sun p-6 text-deep"><p className="flex items-center gap-4 text-lg"><CalendarClock size={30} aria-hidden /><span><b>{x.title}</b><span className="block">{new Date(x.at).getTime() > Date.now() ? 'Starts' : 'Started'} {when(new Date(x.at).getTime())}</span></span></p><button type="button" onClick={() => watch(video(x.id, x.title))} className={btn.deep}>{new Date(x.at).getTime() > Date.now() ? 'Go to the waiting room' : 'Join'}</button></section>)}
        <section><h2 className="text-[36px]!">Past services and events</h2>
          <ul className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{past.map(s => <li key={s.id}><button type="button" onClick={() => watch(video(s.id, s.title))} className="flex h-full w-full flex-col overflow-hidden rounded-3xl bg-card text-left hover:ring-3 hover:ring-tomato">
            <span className={`${c.tone} relative grid aspect-video w-full place-items-center overflow-hidden text-deep`}><ChurchIcon className="absolute -right-5 -bottom-6 size-40 opacity-15" strokeWidth={1.4} aria-hidden />{!__HASH_ROUTES__ && <img src={`https://i.ytimg.com/vi/${s.id}/hqdefault.jpg`} alt="" loading="lazy" onError={e => { e.currentTarget.hidden = true }} className="absolute inset-0 size-full object-cover" />}<span className="relative grid size-15 place-items-center rounded-full bg-white shadow-lg"><Play fill="currentColor" size={26} className="ml-1" aria-hidden /></span>{s.length && <span className="absolute right-3 bottom-3 rounded-lg bg-deep px-2 py-0.5 text-sm font-bold text-white">{s.length.replace(':', 'h ')}m</span>}</span>
            <span className="p-5"><b className="text-lg leading-tight">{s.title}</b><span className="mt-1 block text-soft">{showDate(s.date)}</span></span></button></li>)}</ul>
          <a href={`https://www.youtube.com/@${c.handle}/streams`} target="_blank" rel="noopener" className="mt-6 inline-flex min-h-11 items-center gap-1 font-bold underline">Older services on their channel<ArrowUpRight size={18} aria-hidden /></a></section>
      </div>
    )
  }
  const sorted = [...churches].sort((a, b) => Number(b.id === own) - Number(a.id === own) || Number(!!info[b.channel]?.live) - Number(!!info[a.channel]?.live))
  return (
    <div className={box}>
      <p className="max-w-2xl text-lg">Choose your church to join a live service or catch up on past ones. We list churches; we don't speak for them.</p>
      <ul className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">{sorted.map(x => { const m = merge(x, info[x.channel]); return (
        <li key={x.id}><button type="button" onClick={() => show(x.id)} className={`${x.tone} relative flex min-h-60 w-full flex-col overflow-hidden rounded-[28px] p-6 text-left text-deep transition-transform hover:-translate-y-1`}>
          <ChurchIcon className="absolute -right-6 -bottom-8 size-44 opacity-15" strokeWidth={1.3} aria-hidden />
          <span className="relative flex items-start justify-between gap-3"><Picture c={x} size="size-22" wide="h-44 w-full" /><span className={`${pastorOf(x) ? 'absolute top-2.5 right-2.5' : ''} flex flex-col items-end gap-2 text-sm font-extrabold`}>{m.live && <span className="flex items-center gap-1.5 rounded-full bg-white px-3 py-1"><Radio size={15} aria-hidden />Live now</span>}{x.id === own && <span className="flex items-center gap-1.5 rounded-full bg-deep px-3 py-1 text-white"><Star size={14} fill="currentColor" aria-hidden />My church</span>}</span></span>
          <span className="mt-4 font-display text-[27px] leading-[1.05] font-extrabold tracking-tight">{x.name}</span><span className="mt-2 font-semibold">{x.place}</span>
          <span className="relative mt-auto pt-5 leading-snug"><b>Latest:</b> {m.past[0].title}, {showDate(m.past[0].date).replace(/^\w+,? /, '')}</span></button></li>) })}</ul>
      <p className="mt-7 text-soft">Services come from each church's official YouTube channel. Is yours missing? It can be added.</p>
    </div>
  )
}
