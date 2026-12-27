import { useEffect, useRef, useState, type FormEvent } from 'react'
import { ArrowLeft, Play, Plus, Radio, Send } from 'lucide-react'
import { data } from '../lib/dataService'
import { media, type Video } from '../lib/media'
import { Link } from '../router'
import { cast, Person } from '../components/Person'
import { reaction } from '../components/reactions'
import { btn } from '../components/ui'
import { Player, video, type Watching, useLiveInfo, merge } from './churches'
import { churches } from '../lib/churches'
import { ago, Avatar, card, Dialog, Empty, field, Tabs, useAuth, useList, when, type Stamp } from './kit'

declare const __HASH_ROUTES__: boolean
type Convo = { id: string; participantUids: string[]; participantNames?: Record<string, string>; lastMessage?: string; lastMessageAt: Stamp }
type Msg = { id?: string; uid: string; authorName: string; text: string; isPrayerRequest?: boolean; createdAt: Stamp }
type Session = { id: string; hostUid: string; hostName: string; title: string; category?: string; status: 'live' | 'scheduled' | 'ended'; scheduledFor?: Stamp; startedAt?: Stamp; replayUrl?: string; chat?: Msg[] }

const wrap = 'mx-auto max-w-[1120px] px-[clamp(16px,3vw,40px)] pt-6'
const Back = ({ onClick, children }: { onClick: () => void; children: string }) => <button type="button" onClick={onClick} className="flex min-h-11 items-center gap-2 font-bold"><ArrowLeft size={20} aria-hidden />{children}</button>

function Say({ send, placeholder }: { send: (t: string) => Promise<unknown>; placeholder: string }) {
  const [t, set] = useState('')
  const [bad, setBad] = useState(false)
  const submit = async (e: FormEvent) => { e.preventDefault(); const v = t.trim(); if (!v) return; set(''); setBad(false); try { await send(v) } catch { set(v); setBad(true) } }
  return <form onSubmit={submit} className="flex flex-1 flex-wrap gap-2"><input id="say" aria-label={placeholder} autoComplete="off" value={t} onChange={e => set(e.target.value)} placeholder={placeholder} className={`${field} min-h-12 flex-1 rounded-full! py-2!`} /><button aria-label="Send" disabled={!t.trim()} className="grid size-12 shrink-0 place-items-center rounded-full bg-tomato text-deep disabled:opacity-45"><Send size={20} /></button>{bad && <p role="alert" className="w-full px-4 font-bold text-link">That did not send. Try again.</p>}</form>
}
function useBottom(n: number) {
  const ref = useRef<HTMLDivElement>(null)
  useEffect(() => { const b = ref.current; if (b) b.scrollTop = b.scrollHeight }, [n])
  return ref
}

function Thread({ convo, back }: { convo: Convo; back: () => void }) {
  const { people } = useAuth()
  const user = useAuth().user!
  const msgs = useList<Msg>('subscribeMessages', convo.id)
  const box = useBottom(msgs?.length ?? 0)
  const other = convo.participantUids.find(u => u !== user.uid) ?? ''
  const name = people[other]?.name ?? convo.participantNames?.[other] ?? 'Chat'
  const send = (text: string, isPrayerRequest = false) => data.sendMessage(convo.id, { uid: user.uid, authorName: user.name, text, isPrayerRequest })
  const { Icon } = reaction('praying')
  return (
    <div className="mx-auto max-w-2xl"><Back onClick={back}>All chats</Back>
      <div className={`${card} mt-3 flex h-[min(620px,64vh)] flex-col`}>
        <div className="flex items-center gap-3 border-b-2 border-line pb-4"><Avatar uid={other} name={name} /><b className="text-xl">{name}</b></div>
        <div ref={box} className="flex flex-1 flex-col gap-2 overflow-y-auto py-4">
          {msgs?.map((m, i) => { const me = m.uid === user.uid; return m.isPrayerRequest
            ? <div key={m.id ?? i} className={`flex items-center gap-3 rounded-3xl bg-sun p-4 font-display text-2xl font-extrabold text-deep ${me ? 'self-end' : 'self-start'}`}>Pray for me<Icon className="size-10 text-[#d53a1d]" /></div>
            : <p key={m.id ?? i} className={`max-w-[80%] rounded-3xl px-4 py-2.5 break-words whitespace-pre-wrap ${me ? 'self-end rounded-br-md bg-pop text-onpop' : 'self-start rounded-bl-md bg-mist'}`}>{m.text}</p> })}
          {msgs?.length === 0 && <p className="m-auto text-soft">Say hello to {name.split(' ')[0]}.</p>}
        </div>
        <div className="flex flex-wrap gap-2 border-t-2 border-line pt-4"><button type="button" aria-label="Send Pray for me" onClick={() => send('Pray for me', true)} className="inline-flex min-h-12 items-center gap-2 rounded-full bg-sun px-4 font-bold text-deep"><Icon className="size-6" /><span className="hidden sm:inline">Pray for me</span></button><Say send={t => send(t)} placeholder="Message" /></div>
      </div>
    </div>
  )
}

function ChatList() {
  const { people } = useAuth()
  const user = useAuth().user!
  const list = useList<Convo>('subscribeConversations', user.uid)
  const [open, setOpen] = useState<Convo | null>(null)
  const [picking, setPicking] = useState(false)
  const [error, setError] = useState('')
  const start = async (uid: string, name: string) => { try { const c = (await data.getOrCreateConversation(user.uid, user.name, uid, name)) as Convo; setPicking(false); setOpen(c) } catch { setError(`${name} isn't taking messages right now.`) } }
  if (open) return <Thread convo={open} back={() => setOpen(null)} />
  const others = Object.values(people).filter(p => p.uid !== user.uid && p.dm)
  return (
    <div className="grid max-w-2xl gap-4">
      <button type="button" onClick={() => { setError(''); setPicking(true) }} className={`${btn.tomato} justify-self-start`}><Plus size={21} aria-hidden />New chat</button>
      {list?.map(c => { const o = c.participantUids.find(u => u !== user.uid) ?? '', name = people[o]?.name ?? c.participantNames?.[o] ?? 'Someone'; return <button key={c.id} type="button" onClick={() => setOpen(c)} className={`${card} flex items-center gap-4 text-left`}><Avatar uid={o} name={name} /><span className="flex-1"><b className="text-lg">{name}</b><span className="block truncate text-soft">{c.lastMessage?.replace('🙏 ', '') || 'Say hello'}</span></span><span className="shrink-0 text-sm text-soft">{ago(c.lastMessageAt)}</span></button> })}
      {list?.length === 0 && <Empty>No messages yet. Check on somebody.</Empty>}
      {picking && <Dialog title="Who to?" close={() => setPicking(false)}><div className="grid gap-2">{others.map(p => <button key={p.uid} type="button" onClick={() => start(p.uid, p.name)} className="flex min-h-16 items-center gap-4 rounded-2xl bg-mist p-3 text-left"><Avatar uid={p.uid} name={p.name} /><span><b className="text-lg">{p.name}</b>{p.verifiedHost && <span className="block text-sm text-soft">Verified host</span>}</span></button>)}{!others.length && <Empty>Nobody is open to messages yet.</Empty>}<p role="alert" className="font-bold text-link empty:hidden">{error}</p></div></Dialog>}
    </div>
  )
}

export function Chats() {
  const { user, need } = useAuth()
  if (user?.teen) return <div className={wrap}><div className="rounded-[32px] bg-deep p-8 text-white sm:p-10"><h2>Private chats open when you turn 18</h2><p className="mt-4 max-w-lg text-lg text-white/85">Until then, nobody can message you privately. You can still talk with everyone in the feed and in live rooms.</p><div className="mt-7 flex flex-wrap gap-3"><Link to="home" className={btn.sun}>Go to the feed</Link><Link to="live" className={btn.white}>Find a live room</Link></div></div></div>
  return <div className={wrap}>{user ? <ChatList key={user.uid} /> : (
    <div className="grid overflow-hidden rounded-[32px] bg-deep text-white md:grid-cols-2"><div className="self-center p-8 sm:p-10"><h2>Talk to someone who gets it</h2><p className="mt-4 text-lg text-white/85">Message other members, and send “Pray for me” when words are hard.</p><button type="button" onClick={() => need('Sign in to chat', () => {})} className={`${btn.sun} mt-7`}>Start a chat</button></div><div className="h-72 md:h-[430px]"><Person wide {...cast.music} /></div></div>)}</div>
}

const covers = [cast.read, cast.raise, cast.mic, cast.pray, cast.guitar, cast.music]
export function Movies() {
  const { need } = useAuth()
  const [tab, set] = useState<'movies' | 'music'>('movies')
  const [now, setNow] = useState<Watching | null>(null)
  const play = (v: Video) => need('Sign in to watch', () => setNow({ ...video(v.id, v.title), title: `${v.title}, ${v.by}` }))
  return (
    <div className={wrap}>
      <div className="mb-6"><Tabs label="Movies or music" value={tab} set={t => { set(t); setNow(null) }} items={[['movies', 'Movies'], ['music', 'Worship music']]} /></div>
      {now && <Player w={now} />}
      {media.filter(m => m.tab === tab).map((g, k) => <section key={g.group} className="mt-8"><h2 className="text-[34px]!">{g.group}</h2><ul className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{g.items.map((v, i) => (
        <li key={v.id}><button type="button" onClick={() => play(v)} aria-label={`Watch ${v.title}`} className="flex h-full w-full flex-col overflow-hidden rounded-3xl bg-card text-left hover:ring-3 hover:ring-tomato">
          <span className="relative block aspect-video w-full overflow-hidden bg-deep"><Person wide {...covers[(i + k * 2) % covers.length]} className="absolute inset-0 size-full" />{!__HASH_ROUTES__ && <img src={`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`} alt="" loading="lazy" onError={e => { e.currentTarget.hidden = true }} className="absolute inset-0 size-full object-cover" />}<span className="absolute inset-0 grid place-items-center"><span className="grid size-16 place-items-center rounded-full bg-white text-deep shadow-lg"><Play fill="currentColor" size={28} className="ml-1" aria-hidden /></span></span></span>
          <span className="p-5"><b className="text-xl leading-tight">{v.title}</b><span className="mt-1 block text-soft">{v.by}</span></span></button></li>))}</ul></section>)}
      <p className="mt-8 text-soft">Everything here plays from YouTube. Our own films and songs are on the way. <Link to="rise" className="font-bold underline">See Rise</Link></p>
    </div>
  )
}

function Room({ s, back }: { s: Session; back: () => void }) {
  const user = useAuth().user!
  const box = useBottom(s.chat?.length ?? 0)
  const host = s.hostUid === user.uid
  return (
    <div className={wrap}><Back onClick={back}>Back to Live</Back>
      <div className="mt-3 grid gap-5 lg:grid-cols-[1.5fr_1fr]">
        <div className="overflow-hidden rounded-3xl bg-deep text-white">
          {s.replayUrl && !__HASH_ROUTES__ ? <iframe className="aspect-video w-full" src={s.replayUrl} title={s.title} allowFullScreen /> : <div className="relative h-72 sm:h-96"><Person wide {...(s.category === 'discovery' ? cast.read : cast.raise)} />{s.status === 'live' && <span className="absolute top-4 left-4 flex items-center gap-2 rounded-full bg-tomato px-4 py-2 font-extrabold text-deep"><Radio size={18} aria-hidden />Live chat</span>}</div>}
          <div className="p-6"><h2 className="text-[32px]!">{s.title}</h2><p className="mt-2 text-lg">{s.hostName}</p>
            <p className="mt-3 text-[#c9d6f3]">{s.status === 'scheduled' ? `Starts ${when(s.scheduledFor)}` : s.status === 'ended' ? 'This session has ended. The chat is still open.' : "The chat is live. Video isn't ready yet, so talk to each other here."}</p>
            {host && s.status === 'live' && <button type="button" onClick={() => data.endSession(s.id)} className={`${btn.white} mt-5`}>End session</button>}
            {host && s.status === 'scheduled' && <button type="button" onClick={() => data.startSession(s.id)} className={`${btn.sun} mt-5`}>Start now</button>}
          </div>
        </div>
        <div className={`${card} flex h-[min(560px,64vh)] flex-col`}><h3>Chat</h3>
          <div ref={box} className="flex flex-1 flex-col gap-3 overflow-y-auto py-4">{s.chat?.map((m, i) => <div key={m.id ?? i} className="flex gap-3"><Avatar uid={m.uid} name={m.authorName} size="size-9" /><p className="rounded-2xl rounded-tl-md bg-mist px-4 py-2 break-words"><b>{m.authorName}</b><br />{m.text}</p></div>)}{!s.chat?.length && <p className="m-auto text-soft">Say hello.</p>}</div>
          <div className="flex"><Say placeholder="Join the chat" send={text => data.sendLiveChatMessage(s.id, { uid: user.uid, authorName: user.name, text })} /></div>
        </div>
      </div>
    </div>
  )
}

export function Live() {
  const { user, need } = useAuth()
  const info = useLiveInfo()
  const list = useList<Session>('subscribeLiveSessions')
  const [tab, set] = useState<'discovery' | 'live'>('discovery')
  const [open, setOpen] = useState('')
  const [making, setMaking] = useState(false)
  const [title, setTitle] = useState('')
  const [at, setAt] = useState('')
  const [bad, setBad] = useState('')
  const room = list?.find(s => s.id === open)
  if (room && user) return <Room s={room} back={() => setOpen('')} />
  const study = tab === 'discovery'
  const shown = list?.filter(s => (study ? s.category === 'discovery' : s.category !== 'discovery'))
  const create = async (e: FormEvent) => {
    e.preventDefault()
    if (!user) return
    const t = title.trim()
    if (study && !t) { setBad('Give it a title.'); return }
    if (study && !(new Date(at).getTime() > Date.now())) { setBad('Pick a time that is still to come.'); return }
    try {
      if (study) await data.scheduleSession({ uid: user.uid, hostName: user.name, title: t, scheduledFor: new Date(at).getTime() })
      else setOpen(((await data.goLive({ uid: user.uid, hostName: user.name, title: t || `${user.name.split(' ')[0]}'s room`, category: 'live' })) as { id: string }).id)
      setMaking(false); setTitle(''); setAt(''); setBad('')
    } catch { setBad('That did not work. Try again.') }
  }
  const label = { live: 'Live now', scheduled: 'Coming up', ended: 'Past' }
  const rows = churches.map(c => ({ c, m: merge(c, info[c.channel]) }))
  const on = rows.filter(r => r.m.live), soon = rows.flatMap(r => r.m.coming.map(x => ({ c: r.c, x })))
  return (
    <div className={`${wrap} grid gap-5`}>
      <section className="rounded-[32px] bg-deep p-7 text-white sm:p-9"><h2 className="text-[clamp(30px,4vw,46px)]!">Church services</h2>
        <ul className="mt-5 grid gap-2">{on.map(({ c, m }) => <li key={c.id} className="flex flex-wrap items-center gap-3 text-lg"><span className="rounded-full bg-tomato px-3 py-1 text-sm font-extrabold text-deep">Live now</span><b>{c.name}</b>{m.live!.title}</li>)}
          {soon.map(({ c, x }) => <li key={x.id} className="flex flex-wrap items-center gap-3 text-lg"><span className="rounded-full bg-sun px-3 py-1 text-sm font-extrabold text-deep">{when(new Date(x.at).getTime())}</span><b>{c.name}</b>{x.title}</li>)}</ul>
        {!on.length && !soon.length && <p className="max-w-lg text-lg text-white/85">Pick your church to join its service, or catch up on last Sunday.</p>}
        <Link to="churches" className={`${btn.sun} mt-6`}>Go to churches</Link></section>
      <h2 className="mt-4 text-[clamp(30px,4vw,42px)]!">On Faith Connect</h2>
      <Tabs label="Kind of session" value={tab} set={set} items={[['discovery', 'Bible study'], ['live', 'Hang out']]} />
      <div className="flex flex-wrap items-center justify-between gap-4"><p className="max-w-lg text-lg">{study ? 'Teaching from verified hosts, with room for your questions.' : 'Open a room to worship, talk or pray together.'}</p>
        {study && !user?.verifiedHost ? <Link to="join" section="host" className={btn.line}>Teach on Faith Connect</Link> : <button type="button" onClick={() => need('Sign in to open a room', () => setMaking(true))} className={btn.tomato}><Plus size={21} aria-hidden />{study ? 'Schedule a study' : 'Open a room'}</button>}</div>
      <ul className="grid gap-4 sm:grid-cols-2">{shown?.map(s => <li key={s.id}><button type="button" onClick={() => need('Sign in to join', () => setOpen(s.id))} className={`flex h-full min-h-52 w-full flex-col items-start rounded-3xl p-6 text-left text-deep ${s.status === 'live' ? 'bg-tomato' : s.status === 'scheduled' ? 'bg-sun' : 'bg-sky'}`}><span className="rounded-full bg-white px-3 py-1 text-sm font-extrabold">{label[s.status]}</span><b className="mt-4 mb-6 font-display text-[27px] leading-tight font-extrabold">{s.title}</b><span className="mt-auto flex items-center gap-3"><Avatar uid={s.hostUid} name={s.hostName} size="size-10" /><span className="leading-tight font-bold">{s.hostName}<span className="block font-medium">{when(s.status === 'scheduled' ? s.scheduledFor : s.startedAt)}</span></span></span></button></li>)}</ul>
      {shown?.length === 0 && <Empty>{study ? 'No studies planned yet.' : 'No rooms are open right now. Start one.'}</Empty>}
      {making && <Dialog title={study ? 'Schedule a study' : 'Open a room'} close={() => setMaking(false)}><form noValidate onSubmit={create} className="grid gap-4"><label className="font-bold" htmlFor="room-title">What is it about?<input id="room-title" value={title} onChange={e => { setTitle(e.target.value); setBad('') }} className={`${field} mt-1.5`} /></label>{study && <label className="font-bold" htmlFor="room-at">When?<input id="room-at" type="datetime-local" value={at} onChange={e => { setAt(e.target.value); setBad('') }} className={`${field} mt-1.5`} /></label>}{bad && <p role="alert" className="font-bold text-link">{bad}</p>}<button className={btn.tomato}>{study ? 'Schedule it' : 'Open the room'}</button></form></Dialog>}
    </div>
  )
}
