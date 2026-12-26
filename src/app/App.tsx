import { useCallback, useEffect, useMemo, useState, type FormEvent } from 'react'
import { ArrowLeft, Church, Clapperboard, Home as HomeIcon, MessageCircle, Settings as Gear } from 'lucide-react'
import { data, isShared } from '../lib/dataService'
import { Link, type AppRoute } from '../router'
import { btn, Mark } from '../components/ui'
import { AuthContext, Avatar, Dialog, field, type User } from './kit'
import { Home, Streak, Testimonies, Verse } from './community'
import { Churches } from './churches'
import { Chats, Live, Movies } from './together'
import { GivePage } from './give'
import { Settings } from './settings'

const pages: Record<AppRoute, { title: string; Page: () => React.ReactNode; band: string }> = {
  home: { title: '', Page: Home, band: 'bg-sky' },
  churches: { title: 'Churches', Page: Churches, band: 'bg-sun' },
  chats: { title: 'Chats', Page: Chats, band: 'bg-blush' },
  movies: { title: 'Watch a Christian movie', Page: Movies, band: 'bg-tomato' },
  settings: { title: 'Settings', Page: Settings, band: 'bg-sky' },
  live: { title: 'Live', Page: Live, band: 'bg-tomato' },
  give: { title: 'Give', Page: GivePage, band: 'bg-sun' },
  testimonies: { title: 'Testimonies', Page: Testimonies, band: 'bg-blush' },
  verse: { title: 'Verse of the day', Page: Verse, band: 'bg-tomato' },
  streak: { title: 'My daily streak', Page: Streak, band: 'bg-sun' },
}
const dock: [AppRoute, string, typeof HomeIcon][] = [['home', 'Home', HomeIcon], ['churches', 'Churches', Church], ['chats', 'Chats', MessageCircle], ['movies', 'Movies', Clapperboard], ['settings', 'Settings', Gear]]

function SignIn({ why, enter, close }: { why: string; enter: (u: User) => void; close: () => void }) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const run = async (job: () => Promise<User>) => {
    setBusy(true); setError('')
    try { enter(await job()) } catch (e) {
      const code = (e as { code?: string }).code
      setError(code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' ? 'The Google window was closed before you finished.' : code === 'auth/popup-blocked' ? 'Your browser blocked the Google window. Allow pop-ups for this site and try again.' : code === 'auth/network-request-failed' ? 'No connection. Check your internet and try again.' : 'Sign-in did not work. Please try again.')
      setBusy(false)
    }
  }
  const preview = (e: FormEvent) => { e.preventDefault(); if (!name.trim()) { setError('Please add your name.'); return } void run(() => data.signInPreview(name.trim())) }
  return (
    <Dialog title={why} close={close}>
      {isShared ? <>
        <p className="text-lg">Use your Google account to create your Faith Connect account. It's free, and you can keep looking around without one.</p>
        <button type="button" disabled={busy} onClick={() => run(() => data.signInWithGoogle())} className={`${btn.pop} mt-6 w-full`}>{busy ? 'Waiting for Google' : 'Continue with Google'}</button>
      </> : <form noValidate onSubmit={preview}>
        <p className="rounded-2xl bg-sun px-5 py-4 leading-snug font-semibold text-deep">Google sign-in switches on when the app is connected to Firebase. In this preview, just add a name. It stays on this device.</p>
        <label className="mt-5 block font-bold" htmlFor="who-name">Your name<input id="who-name" autoComplete="name" value={name} onChange={e => { setName(e.target.value); setError('') }} className={`${field} mt-1.5`} /></label>
        <button disabled={busy} className={`${btn.pop} mt-5 w-full`}>Continue</button>
      </form>}
      <p role="alert" className="mt-4 font-bold text-link empty:hidden">{error}</p>
    </Dialog>
  )
}

export function App({ route }: { route: AppRoute }) {
  const [user, setUser] = useState<User | null | undefined>(undefined)
  const [people, setPeople] = useState<Record<string, User>>({})
  const [ask, setAsk] = useState<{ why: string; run: (u: User) => void } | null>(null)

  useEffect(() => {
    let off: unknown, done = false
    data.onAuthChange((u: User | null) => { if (!done) setUser(u) }).then(f => { off = f; if (done && typeof f === 'function') f() }, () => setUser(null))
    return () => { done = true; if (typeof off === 'function') off() }
  }, [])
  const refresh = useCallback(async () => {
    const all = (await data.listUsers()) as User[]
    setPeople(Object.fromEntries(all.map(p => [p.uid, p])))
  }, [])
  useEffect(() => { refresh().catch(() => {}) }, [user?.uid, refresh])

  const auth = useMemo(() => ({
    user: user ?? null, people, refresh,
    signOut: async () => { await data.signOutUser(); setUser(null) },
    need: (why: string, run: (u: User) => void) => { if (user) run(user); else setAsk({ why, run }) },
  }), [user, people, refresh])
  const enter = (u: User) => { const next = ask?.run; setUser(u); setAsk(null); next?.(u) }

  if (user === undefined) return <div className="grid min-h-screen place-items-center bg-sky text-deep"><p role="status" className="flex items-center gap-3 text-xl font-bold"><Mark />Opening Faith Connect</p></div>
  const { title, Page, band } = pages[route]
  const inDock = dock.some(d => d[0] === route)
  return (
    <AuthContext.Provider value={auth}>
      <div className="min-h-screen bg-mist pb-32">
        <header className={`${band} text-deep`}>
          <div className="mx-auto max-w-[1120px] px-[clamp(16px,3vw,40px)]">
            <div className="flex h-19 items-center justify-between gap-3">
              <Link to="home" className="flex min-h-11 items-center gap-2.5 font-display text-[22px] font-extrabold tracking-tight whitespace-nowrap no-underline"><Mark onRed={band === 'bg-tomato'} className="size-9" />Faith Connect</Link>
              {user ? <Link to="settings" aria-label="Your profile" className="rounded-full ring-3 ring-white"><Avatar uid={user.uid} name={user.name} size="size-11" /></Link>
                : <button type="button" onClick={() => setAsk({ why: 'Join Faith Connect', run: () => {} })} className="min-h-11 rounded-full bg-deep px-5 font-bold text-white">Sign in</button>}
            </div>
            {title && <div className="pt-3 pb-9">{!inDock && <Link to="home" className="mb-2 flex min-h-11 w-fit items-center gap-2 font-bold no-underline"><ArrowLeft size={20} aria-hidden />Home</Link>}<h1 className="text-[clamp(38px,5.4vw,64px)]!">{title}</h1></div>}
          </div>
        </header>
        <div key={route}><Page /></div>
      </div>
      <nav aria-label="Main" className="fixed inset-x-0 bottom-0 z-30 bg-deep text-white sm:inset-x-auto sm:bottom-4 sm:left-1/2 sm:-translate-x-1/2 sm:rounded-[28px] sm:shadow-2xl sm:shadow-black/40 sm:ring-1 sm:ring-white/25">
        <div className="grid grid-cols-5 gap-1 p-2 pb-[max(8px,env(safe-area-inset-bottom))] sm:w-[560px]">
          {dock.map(([to, name, Icon]) => { const on = to === route || (to === 'home' && !inDock); return <Link key={to} to={to} aria-current={to === route ? 'page' : undefined} className={`flex min-h-15 flex-col items-center justify-center gap-0.5 rounded-[20px] text-[13px] font-bold no-underline ${on ? 'bg-sun text-deep' : 'hover:bg-white/12'}`}><Icon size={24} aria-hidden />{name}</Link> })}
        </div>
      </nav>
      {ask && <SignIn why={ask.why} enter={enter} close={() => setAsk(null)} />}
    </AuthContext.Provider>
  )
}
