import { useEffect, useRef, useState, type ChangeEvent, type FormEvent } from 'react'
import { BookOpen, Check, Ellipsis, Flame, Heart, ImagePlus, MessageCircle, Mic, Radio, Share2, X } from 'lucide-react'
import { data, isShared } from '../lib/dataService'
import { churches } from '../lib/churches'
import { getTodaysDevotional } from '../lib/verses.js'
import { Link } from '../router'
import { cast, Person } from '../components/Person'
import { reaction, reactions } from '../components/reactions'
import { btn } from '../components/ui'
import { useLiveInfo } from './churches'
import { ago, Avatar, card, CardDialog, Empty, field, pill, useAuth, useDraft, useList, VerseDialog, type Stamp } from './kit'
import { shrink } from './photo'

type Kind = 'word' | 'story' | 'thanks' | 'prayer'
type Post = { id: string; uid: string; authorName: string; kind?: Kind; anonymous?: boolean; answered?: boolean; text: string; verse?: string; imageUrl?: string; createdAt: Stamp; reactions?: Record<string, number>; reactedBy?: Record<string, string> }
type Testimony = { id: string; uid: string; authorName: string; text: string; createdAt: Stamp; encouragedBy?: Record<string, boolean>; encouragedCount?: number }

export const wrap = 'mx-auto max-w-[1120px] px-[clamp(16px,3vw,40px)] pt-6'
const cols = 'grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]'
const Side = ({ children }: { children: React.ReactNode }) => <aside className="hidden content-start gap-5 xl:grid">{children}</aside>
const By = ({ uid, name, at, anonymous }: { uid: string; name: string; at: Stamp; anonymous?: boolean }) => (
  <div className="flex items-center gap-3"><Avatar uid={uid} name={name} anonymous={anonymous} /><div className="leading-tight"><b className="text-lg">{anonymous ? 'Anonymous' : name}</b><div className="text-[15px] text-soft">{ago(at)}</div></div></div>
)
/** Runs a save, and keeps the words if it fails. */
function useSend() {
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const send = async (job: () => Promise<unknown>, done: () => void) => {
    setBusy(true); setError('')
    try { await job(); done() } catch (e) { setError((e as { code?: string }).code ? 'That did not send. Your words are still here, so try again.' : (e as Error).message) } finally { setBusy(false) }
  }
  return { busy, error, send, note: error && <p role="alert" className="font-bold text-link">{error}</p> }
}


const kinds: { id: Kind; name: string; tone: string; hint: string }[] = [
  { id: 'word', name: 'Encouragement', tone: 'bg-sky', hint: 'Share a word that could lift someone today' },
  { id: 'story', name: 'Story', tone: 'bg-blush', hint: 'Tell a story worth hearing' },
  { id: 'thanks', name: 'Thanksgiving', tone: 'bg-sun', hint: 'What are you thanking God for?' },
  { id: 'prayer', name: 'Prayer', tone: 'bg-tomato', hint: 'What can we pray about with you?' },
]

/** Marks today as opened, once someone is signed in. */
function useStreak() {
  const { user } = useAuth()
  const [s, set] = useState<{ streak: number; dates: string[] } | null>(null)
  const uid = user?.uid
  useEffect(() => {
    if (!uid) { set(null); return }
    let on = true
    data.recordDevotionalOpen(uid).then(x => { if (on) set(x) }, () => {})
    return () => { on = false }
  }, [uid])
  return s
}
const day = (d: Date) => d.toLocaleDateString('en-CA')

const tile = 'group relative flex min-h-42 flex-col overflow-hidden rounded-[28px] p-5 text-deep no-underline transition-transform hover:-translate-y-1 sm:p-6'
const Name = ({ children }: { children: React.ReactNode }) => <span className="font-display text-[clamp(23px,2.6vw,32px)] leading-none font-extrabold tracking-tight">{children}</span>

function Tiles() {
  const { need } = useAuth()
  const s = useStreak()
  const v = getTodaysDevotional()
  const info = useLiveInfo()
  const live = churches.find(c => info[c.channel]?.live)
  const week = Array.from({ length: 7 }, (_, i) => { const d = new Date(); d.setDate(d.getDate() - 6 + i); return d })
  const streak = <>
    <span className="flex items-center gap-3"><Flame className="size-11 shrink-0 text-tomato" fill="currentColor" aria-hidden /><span><Name>My daily streak</Name><span className="mt-1 block font-semibold">{s ? `${s.streak} ${s.streak === 1 ? 'day' : 'days in a row'}` : 'Sign in to start yours'}</span></span></span>
    <span className="mt-4 grid grid-cols-7 gap-1.5 text-center text-[13px] font-bold sm:mt-auto" aria-hidden>{week.map(d => <span key={d.getTime()} className={`rounded-full py-2 ${s?.dates.includes(day(d)) ? 'bg-deep text-white' : 'bg-deep/10'}`}>{d.toLocaleDateString('en-GB', { weekday: 'narrow' })}</span>)}</span>
  </>
  return (
    <section aria-label="Start here" className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
      <Link to="live" className={`${tile} bg-tomato lg:col-span-2 lg:min-h-60`}>
        <span className="absolute inset-y-0 right-0 hidden w-3/5 sm:block"><Person wide {...cast.raise} bg="transparent" mark="#ffffff22" /></span>
        <Radio className="relative size-9" aria-hidden /><span className="relative mt-auto pt-3 sm:max-w-1/2"><Name>Live</Name><span className="mt-1.5 block leading-snug font-semibold">{live ? `${live.name} is on now` : 'Join a service'}</span></span>
      </Link>
      <Link to="give" className={`${tile} bg-sun`}><Heart className="size-9" fill="currentColor" aria-hidden /><span className="mt-auto"><Name>Give</Name><span className="mt-1.5 block leading-snug font-semibold">Always your choice</span></span></Link>
      <Link to="testimonies" className={`${tile} bg-blush`}><Mic className="size-9" aria-hidden /><span className="mt-auto"><Name>Testimonies</Name><span className="mt-1.5 block leading-snug font-semibold">What God has done</span></span></Link>
      <Link to="verse" className={`${tile} bg-deep text-white! lg:col-span-2 lg:min-h-52`}><span className="font-bold text-sun">Verse of the day</span><span className="mt-2 line-clamp-4 font-display text-[clamp(17px,2.3vw,26px)] leading-[1.15] font-bold lg:line-clamp-3">{v.text}</span><span className="mt-auto pt-2 font-bold text-sun">{v.verse}</span></Link>
      {s ? <Link to="streak" className={`${tile} col-span-2 bg-white`}>{streak}</Link> : <button type="button" onClick={() => need('Sign in to start your streak', () => {})} className={`${tile} col-span-2 bg-white text-left`}>{streak}</button>}
    </section>
  )
}

const hiddenKey = 'faithconnect_hidden_posts'
const loadHidden = (): string[] => { try { return JSON.parse(localStorage.getItem(hiddenKey) ?? '[]') } catch { return [] } }

function PostCard({ p, own, openVerse, hide }: { p: Post; own: boolean; openVerse: (v: string) => void; hide: (id: string) => void }) {
  const { user, need } = useAuth()
  const [menu, setMenu] = useState(false)
  const [sure, setSure] = useState<'' | 'delete' | 'answered'>('')
  const mine = own || (!!user && p.uid === user.uid)
  const on = user ? p.reactedBy?.[user.uid] : undefined
  const kind = kinds.find(k => k.id === (p.kind ?? 'word'))!
  const badge = <span className={`${p.answered ? 'bg-deep text-white' : `${kind.tone} text-deep`} flex w-fit items-center gap-1 rounded-full whitespace-nowrap px-3 py-1.5 text-sm font-bold`}>{p.answered && <Check size={15} strokeWidth={3} aria-hidden />}{p.answered ? 'Answered' : kind.name}</span>
  return (
    <article className={card}>
      <div className="flex items-start justify-between gap-3">
        <By uid={p.uid} name={p.authorName} at={p.createdAt} anonymous={p.anonymous} />
        <div className="flex items-center gap-1"><span className="hidden sm:block">{badge}</span>
          <button type="button" aria-label="Post options" aria-expanded={menu} onClick={() => setMenu(!menu)} className="grid size-11 place-items-center rounded-full hover:bg-mist"><Ellipsis aria-hidden /></button></div>
      </div>
      {menu && <div className="mt-3 flex flex-wrap items-center gap-2 rounded-2xl bg-mist p-3 font-bold">
        {mine ? sure === 'delete'
          ? <>Delete this for good?<button type="button" className={pill(true)} onClick={() => void data.deletePost(p.id)}>Delete</button><button type="button" className={pill(false)} onClick={() => setSure('')}>Keep it</button></>
          : <button type="button" className={pill(false)} onClick={() => setSure('delete')}>Delete post</button>
          : <button type="button" className={pill(false)} onClick={() => need('Sign in to report this post', u => { void data.reportPost(p.id, u.uid); hide(p.id) })}>Report and hide</button>}
      </div>}
      <div className="mt-4 sm:hidden">{badge}</div>
      {p.text && <p className="mt-4 text-xl leading-snug whitespace-pre-wrap">{p.text}</p>}
      {p.imageUrl && <img src={p.imageUrl} alt={`Photo from ${p.authorName}`} className="mt-4 max-h-[560px] w-full rounded-2xl object-cover" />}
      {p.verse && <button type="button" onClick={() => openVerse(p.verse!)} className="mt-4 inline-flex min-h-11 items-center gap-2 rounded-full bg-sun px-4 font-bold text-deep"><BookOpen size={18} aria-hidden />{p.verse}</button>}
      {mine && p.kind === 'prayer' && !p.answered && <div className="mt-4 flex flex-wrap items-center gap-2 font-bold">{sure === 'answered' ? <>Has God answered this?<button type="button" className={pill(true)} onClick={() => { setSure(''); void data.markAnswered(p.id) }}>Yes, mark it</button><button type="button" className={pill(false)} onClick={() => setSure('')}>Not yet</button></> : <button type="button" onClick={() => setSure('answered')} className="min-h-11 underline">Mark as answered</button>}</div>}
      <div className="mt-5 grid grid-cols-4 gap-2">{reactions.map(r => {
        const key = r.id === 'fire' ? 'onFire' : r.id, sel = on === key, n = p.reactions?.[key] ?? 0
        return <button key={r.id} type="button" aria-pressed={sel} aria-label={`${r.name}, ${n}`} onClick={() => need(`Sign in to react`, u => void data.reactToPost(p.id, key, u.uid))} className={`flex min-h-14 flex-col items-center justify-center gap-0.5 rounded-2xl text-sm font-bold sm:flex-row sm:gap-2 ${sel ? 'bg-tomato text-deep' : 'bg-mist hover:bg-sky hover:text-deep'}`}><r.Icon className="size-6" /><span className="hidden sm:inline">{r.name}</span><span>{n}</span></button>
      })}</div>
    </article>
  )
}

function Composer() {
  const { user, need } = useAuth()
  const [kind, setKind] = useState<Kind>('word')
  const [text, setText] = useDraft('post')
  const [verse, setVerse] = useDraft('post_verse')
  const [photo, setPhoto] = useState('')
  const [anonymous, setAnon] = useState(false)
  const [bad, setBad] = useState('')
  const box = useRef<HTMLTextAreaElement>(null)
  const { busy, note, send } = useSend()
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; e.target.value = ''
    if (!file) return
    setBad('')
    try { setPhoto(await shrink(file)) } catch { setBad('That photo could not be opened. Try a JPG or PNG.') }
  }
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (!text.trim() && !photo) return
    need('Sign in to post', u => void send(() => data.createPost({ uid: u.uid, authorName: u.name, kind, anonymous: kind === 'prayer' && anonymous, text: text.trim(), verse: verse.trim(), imageUrl: photo }), () => { setText(''); setVerse(''); setPhoto(''); setAnon(false) }))
  }
  if (!user && !text) return (
    <button type="button" onClick={() => need('Sign in to post', () => setTimeout(() => box.current?.focus(), 50))} className={`${card} flex w-full items-center gap-4 text-left text-lg text-soft`}><span className="grid size-12 shrink-0 place-items-center rounded-full bg-sun text-deep"><Heart size={22} aria-hidden /></span>Share something that could lift someone today</button>
  )
  return (
    <form onSubmit={submit} className={`${card} grid gap-3`}>
      <div role="group" aria-label="What are you sharing?" className="flex flex-wrap gap-2">{kinds.map(k => <button key={k.id} type="button" aria-pressed={kind === k.id} onClick={() => setKind(k.id)} className={pill(kind === k.id)}>{k.name}</button>)}</div>
      <textarea ref={box} id="post-text" maxLength={5000} aria-label="Your post" rows={3} value={text} onChange={e => setText(e.target.value)} placeholder={kinds.find(k => k.id === kind)!.hint} className={field} />
      {photo && <div className="relative w-fit"><img src={photo} alt="Your photo, ready to post" className="max-h-60 max-w-full rounded-2xl" /><button type="button" aria-label="Remove photo" onClick={() => setPhoto('')} className="absolute top-2 right-2 grid size-11 place-items-center rounded-full bg-deep text-white"><X size={18} /></button></div>}
      {kind === 'prayer' && <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold"><input id="post-anon" type="checkbox" checked={anonymous} onChange={e => setAnon(e.target.checked)} className="size-6 accent-tomato" />Don't show my name</label>}
      <div className="flex flex-wrap items-center gap-2">
        <label className={`${pill(false)} relative cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-tomato`}><ImagePlus size={20} aria-hidden />Photo<input type="file" accept="image/*" onChange={pick} className="sr-only" /></label>
        <input id="post-verse" aria-label="Tag a verse" value={verse} onChange={e => setVerse(e.target.value)} placeholder="Tag a verse" className={`${field} min-h-11 min-w-0 flex-1 basis-24 px-4! rounded-full! py-2!`} />
        <button disabled={busy || (!text.trim() && !photo)} className={`${btn.tomato} min-h-11! py-2! disabled:opacity-45`}>{busy ? 'Posting' : 'Post'}</button>
      </div>
      {note}{bad && <p role="alert" className="font-bold text-link">{bad}</p>}
    </form>
  )
}

export function Home() {
  const { user } = useAuth()
  const posts = useList<Post>('subscribePosts')
  const [show, setShow] = useState<Kind | 'all'>('all')
  const [verse, openVerse] = useState('')
  const [hidden, setHidden] = useState(loadHidden)
  const [own, setOwn] = useState<string[]>([])
  const uid = user?.uid, count = posts?.length
  useEffect(() => { if (uid) data.myAnonymousPosts(uid).then(setOwn, () => {}) }, [uid, count])
  const hide = (id: string) => { const next = [...hidden, id]; setHidden(next); try { localStorage.setItem(hiddenKey, JSON.stringify(next)) } catch { /* blocked */ } }
  const list = posts?.filter(p => !hidden.includes(p.id) && (show === 'all' || (p.kind ?? 'word') === show))
  const h = new Date().getHours()
  const hello = h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening'
  const mine = churches.find(c => c.id === user?.church)
  return (
    <>
      <div className="bg-sky pb-8 text-deep"><div className={`${wrap} pt-1!`}><h1 className="mb-5 text-[clamp(32px,4.6vw,54px)]!">{hello}{user ? `, ${user.name.split(' ')[0]}` : ''}</h1><Tiles /></div></div>
      <div className={`${wrap} ${cols}`}>
        <section aria-labelledby="feed-h" className="grid gap-5">
          <h2 id="feed-h" className="text-[clamp(32px,4vw,46px)]!">Feed</h2>
          <Composer />
          <div role="group" aria-label="Show" className="no-bar -mx-4 flex gap-2 overflow-x-auto px-4 py-1">{([['all', 'Everything'], ...kinds.map(k => [k.id, k.name])] as [Kind | 'all', string][]).map(([id, n]) => <button key={id} type="button" aria-pressed={show === id} onClick={() => setShow(id)} className={`min-h-11 shrink-0 rounded-full px-5 font-bold ${show === id ? 'bg-pop text-onpop' : 'bg-card hover:bg-sky hover:text-deep'}`}>{n}</button>)}</div>
          {!isShared && <p className="text-[15px] font-semibold text-soft">Preview: Grace and Pastor Daniel are sample people. What you post stays on this device.</p>}
          {list?.map(p => <PostCard key={p.id} p={p} own={own.includes(p.id)} openVerse={openVerse} hide={hide} />)}
          {list?.length === 0 && <Empty>Nothing here yet. You could be the first.</Empty>}
        </section>
        <Side>
          <Link to="churches" className="block rounded-3xl bg-sun p-6 text-deep no-underline xl:mt-16"><b>{mine ? 'Your church' : 'Churches'}</b><p className="mt-2 font-display text-[28px] leading-tight font-extrabold">{mine ? mine.name : 'Hear the word from churches across Nigeria'}</p><p className="mt-3 font-semibold">{mine ? `Latest: ${mine.past[0].title}` : 'Pick yours'}</p></Link>
          <Link to="about" className="block overflow-hidden rounded-3xl bg-deep text-white no-underline"><div className="h-44"><Person wide {...cast.mic} /></div><p className="p-6 font-display text-2xl leading-tight font-extrabold">New here? See what Faith Connect is about</p></Link>
        </Side>
      </div>
      {verse && <VerseDialog reference={verse} close={() => openVerse('')} />}
    </>
  )
}

export function Streak() {
  const { user, need } = useAuth()
  const s = useStreak()
  const now = new Date(), y = now.getFullYear(), m = now.getMonth()
  const blanks = (new Date(y, m, 1).getDay() + 6) % 7, total = new Date(y, m + 1, 0).getDate()
  return (
    <div className={`${wrap} grid gap-5 lg:grid-cols-2`}>
      <div className="flex min-h-72 flex-col justify-between rounded-[32px] bg-tomato p-8 text-deep"><Flame className="size-20" fill="currentColor" aria-hidden />
        <div>{user ? <><p className="font-display text-[clamp(60px,10vw,112px)] leading-none font-extrabold">{s?.streak ?? 1}</p><p className="mt-2 text-xl font-bold">{(s?.streak ?? 1) === 1 ? 'day. Good start, see you tomorrow.' : 'days in a row. Keep going.'}</p></>
          : <><p className="font-display text-4xl leading-tight font-extrabold">Come back each day and watch it grow</p><button type="button" onClick={() => need('Sign in to start your streak', () => {})} className={`${btn.deep} mt-6`}>Start my streak</button></>}</div></div>
      <div className={card}><h2 className="text-[30px]!">{now.toLocaleDateString('en-GB', { month: 'long', year: 'numeric' })}</h2>
        <div className="mt-5 grid grid-cols-7 gap-2 text-center font-bold">{['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((d, i) => <span key={i} className="text-sm text-soft">{d}</span>)}{Array.from({ length: blanks }, (_, i) => <span key={`b${i}`} />)}
          {Array.from({ length: total }, (_, i) => { const d = day(new Date(y, m, i + 1)), on = s?.dates.includes(d); return <span key={d} aria-label={`${i + 1}${on ? ', opened' : ''}`} className={`grid aspect-square place-items-center rounded-full ${on ? 'bg-sun text-deep' : i + 1 === now.getDate() ? 'ring-2 ring-line' : 'text-soft'}`}>{i + 1}</span> })}</div>
        <p className="mt-6 text-soft">Miss a day? Nobody is keeping score but you. Just open the app again.</p></div>
    </div>
  )
}

export function Verse() {
  const [share, setShare] = useState(false)
  const v = getTodaysDevotional()
  const words = `${v.text}\n${v.verse}`
  return (
    <div className={`${wrap} grid gap-5 lg:grid-cols-[1.6fr_1fr]`}>
      <article className="rounded-[32px] bg-tomato p-7 text-deep sm:p-10">
        <p className="font-display text-[clamp(30px,4.4vw,50px)] leading-[1.04] font-extrabold tracking-tight">{v.text}</p>
        <p className="mt-5 text-lg font-bold">{v.verse} (NIV)</p>
        <div className="mt-8 flex flex-wrap gap-3"><button type="button" onClick={() => setShare(true)} className={btn.deep}><Share2 size={20} aria-hidden />Share as a card</button><a className={btn.white} target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(words)}`}><MessageCircle size={20} aria-hidden />WhatsApp</a></div>
      </article>
      <div className="grid content-start gap-5">
        <div className={card}><h2 className="text-[28px]!">To think about</h2><p className="mt-3 text-lg">{v.reflection}</p></div>
        <Link to="streak" className="flex min-h-20 items-center gap-4 rounded-3xl bg-sun p-6 text-xl font-bold text-deep"><Flame size={36} fill="currentColor" aria-hidden />See my daily streak</Link>
      </div>
      {share && <CardDialog text={v.text} by={v.verse} close={() => setShare(false)} />}
    </div>
  )
}

export function Testimonies() {
  const { user, need } = useAuth()
  const list = useList<Testimony>('subscribeTestimonies')
  const [text, setText] = useDraft('testimony')
  const [share, setShare] = useState<Testimony | null>(null)
  const { busy, note, send } = useSend()
  const { Icon } = reaction('amen')
  const submit = (e: FormEvent) => { e.preventDefault(); if (text.trim()) need('Sign in to share your story', u => void send(() => data.createTestimony({ uid: u.uid, authorName: u.name, text: text.trim(), mediaType: 'text' }), () => setText(''))) }
  return (
    <div className={`${wrap} ${cols}`}>
      <div className="grid gap-5">
        <form onSubmit={submit} className={`${card} grid gap-3`}>
          <textarea maxLength={5000} id="testimony-text" aria-label="Your testimony" rows={3} value={text} onChange={e => setText(e.target.value)} placeholder="What has God done? Tell it your way." className={field} />
          <button disabled={busy || !text.trim()} className={`${btn.tomato} min-h-11! justify-self-end py-2! disabled:opacity-45`}>{busy ? 'Sharing' : 'Share my story'}</button>{note}
        </form>
        {list?.map(t => {
          const on = !!(user && t.encouragedBy?.[user.uid])
          return (
            <article key={t.id} className={card}>
              <By uid={t.uid} name={t.authorName} at={t.createdAt} />
              <p className="mt-4 font-display text-[26px] leading-tight font-bold whitespace-pre-wrap">{t.text}</p>
              <div className="mt-5 flex flex-wrap gap-3">
                <button type="button" disabled={on} onClick={() => need('Sign in to say Amen', u => void data.encourageTestimony(t.id, u.uid))} className={`inline-flex min-h-12 items-center gap-2 rounded-full px-5 font-bold ${on ? 'bg-pop text-onpop' : 'bg-blush text-deep'}`}><Icon className="size-6" />Amen {t.encouragedCount ?? 0}</button>
                <button type="button" onClick={() => setShare(t)} className={`${pill(false)} min-h-12!`}><Share2 size={18} aria-hidden />Make a card</button>
              </div>
            </article>
          )
        })}
        {list?.length === 0 && <Empty>No stories yet. Yours could be the first.</Empty>}
      </div>
      <Side><div className="overflow-hidden rounded-3xl bg-deep text-white"><div className="h-56"><Person wide {...cast.mic} /></div><p className="p-6 font-display text-2xl leading-tight font-extrabold">Small stories count too.</p></div></Side>
      {share && <CardDialog text={share.text} by={share.authorName} close={() => setShare(null)} />}
    </div>
  )
}
