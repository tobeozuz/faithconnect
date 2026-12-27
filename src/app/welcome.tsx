import { useEffect, useState } from 'react'
import { ArrowLeft, MessageCircle, Share2, X } from 'lucide-react'
import { data, isShared } from '../lib/dataService'
import { adultOn, isAdult, tooYoung } from '../lib/age.js'
import { getTodaysDevotional } from '../lib/verses.js'
import { Link, type Route } from '../router'
import { cast, Person } from '../components/Person'
import { btn, Mark } from '../components/ui'
import { CardDialog, field, type User } from './kit'

export type Joining = { adultOn: number } | null
export const googleProblem = (e: unknown) => {
  const code = (e as { code?: string }).code
  return code === 'app/no-account' ? 'There is no Faith Connect account for that Google address yet. Choose Create account.' : code === 'auth/popup-closed-by-user' || code === 'auth/cancelled-popup-request' ? 'The Google window was closed before you finished.' : code === 'auth/popup-blocked' ? 'Your browser blocked the Google window. Allow pop-ups for this site and try again.' : code === 'auth/network-request-failed' ? 'No connection. Check your internet and try again.' : 'Sign-in did not work. Please try again.'
}

/** The first thing anyone sees: today's verse, to share or to close. */
export function VerseScreen({ close }: { close: () => void }) {
  const [share, setShare] = useState(false)
  const v = getTodaysDevotional()
  useEffect(() => {
    if (share) return
    const key = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    addEventListener('keydown', key)
    return () => removeEventListener('keydown', key)
  }, [share, close])
  return (
    <section aria-labelledby="verse-h" className="relative flex min-h-svh flex-col overflow-hidden bg-tomato text-deep">
      <div className="absolute inset-x-0 bottom-0 h-[34svh] mask-t-from-90% lg:mask-t-from-100% lg:mask-l-from-88% lg:inset-y-0 lg:left-auto lg:h-auto lg:w-[46%]"><Person wide {...cast.raise} bg="transparent" mark="#ffffff22" /></div>
      <header className="relative flex items-center justify-between gap-4 p-4 sm:p-7">
        <h1 id="verse-h" className="flex items-center gap-3 text-[clamp(22px,3vw,30px)]!"><Mark onRed className="size-10 shrink-0" />Verse of the day</h1>
        <button type="button" onClick={close} aria-label="Close and continue" className="grid size-14 shrink-0 place-items-center rounded-full bg-deep text-white transition-transform hover:scale-105"><X size={28} strokeWidth={2.6} aria-hidden /></button>
      </header>
      <div className="relative flex flex-1 flex-col px-5 pb-[36svh] sm:px-10 lg:w-[58%] lg:justify-center lg:px-16 lg:pb-20">
        <p className={`font-display leading-[1.02] font-extrabold tracking-tight ${v.text.length > 110 ? 'text-[clamp(30px,min(4.4vw,6.8svh),70px)]' : 'text-[clamp(36px,min(5.6vw,9svh),88px)]'}`}>{v.text}</p>
        <p className="mt-4 text-xl font-bold sm:mt-6">{v.verse} (NIV)</p>
        <div className="mt-6 flex flex-wrap gap-3 sm:mt-9">
          <button type="button" onClick={() => setShare(true)} className={btn.deep}><Share2 size={20} aria-hidden />Share</button>
          <a className={btn.white} target="_blank" rel="noopener" href={`https://wa.me/?text=${encodeURIComponent(`${v.text}\n${v.verse}`)}`}><MessageCircle size={20} aria-hidden />WhatsApp</a>
        </div>
      </div>
      {share && <CardDialog text={v.text} by={v.verse} close={() => setShare(false)} />}
    </section>
  )
}

const links: [Route, string][] = [['about', 'About'], ['curious', 'Just curious?'], ['rise', 'Rise'], ['join', 'Get involved'], ['privacy', 'Privacy'], ['terms', 'Terms']]
const youngKey = 'faithconnect_too_young'
const recentlyTooYoung = () => { try { return Date.now() - Number(localStorage.getItem(youngKey) ?? 0) < 86400000 } catch { return false } }

/** The front door: a huge logo on one side, a short way in on the other. */
export function Gate({ ask, enter }: { ask: (why: string, joining: Joining) => void; enter: (u: User) => void }) {
  const [joining, setJoining] = useState(false)
  const [born, setBorn] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [young, setYoung] = useState(recentlyTooYoung)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const today = new Date().toLocaleDateString('en-CA')
  const known = /^(19|20)\d\d-\d\d-\d\d$/.test(born) && born <= today
  const teen = known && !tooYoung(born) && !isAdult(adultOn(born))
  const start = async (why: string, j: Joining) => {
    if (!isShared) { ask(why, j); return }
    setBusy(true); setError('')
    try { enter((await data.signInWithGoogle(j)) as User) } catch (e) { setError(googleProblem(e)); setBusy(false) }
  }
  const join = () => {
    if (!known) { setError('Please add your date of birth.'); return }
    if (tooYoung(born)) { setYoung(true); try { localStorage.setItem(youngKey, String(Date.now())) } catch { /* blocked */ } return }
    if (!agreed) { setError('Please tick the box to join.'); return }
    void start('Create your account', { adultOn: adultOn(born) })
  }
  const step = (on: boolean) => { setJoining(on); setError(''); scrollTo(0, 0) }
  return (
    <div className="flex min-h-svh flex-col bg-ground text-ink">
      <div className="grid flex-1 content-start lg:grid-cols-2 lg:content-stretch">
        <div className="hidden place-items-center bg-sky lg:grid"><Mark className="w-[min(72%,560px)]" /></div>
        <div className="flex flex-col justify-center px-6 py-10 sm:px-14 lg:px-[clamp(48px,5vw,96px)]">
          <Mark className="mb-8 size-20 lg:hidden" />
          {!joining ? <>
            <h1 className="text-[clamp(64px,min(8.2vw,15svh),132px)]! leading-[.86]!">Faith<br />Connect</h1>
            <p className="mt-6 max-w-md text-xl leading-snug sm:text-2xl">Share, pray and worship with young Christians.</p>
            <div className="mt-9 grid w-full max-w-sm gap-3">
              <h2 className="mb-1 text-[30px]!">Join today</h2>
              <button type="button" disabled={busy} onClick={() => step(true)} className={`${btn.pop} w-full`}>Create account</button>
              <h2 className="mt-6 mb-1 text-[20px]!">Already have an account?</h2>
              <button type="button" disabled={busy} onClick={() => start('Welcome back', null)} className={`${btn.line} w-full`}>{busy ? 'Waiting for Google' : 'Sign in with Google'}</button>
              <p role="alert" className="font-bold text-link empty:hidden">{error}</p>
            </div>
          </> : <div className="w-full max-w-md">
            <button type="button" onClick={() => step(false)} className="mb-5 flex min-h-11 items-center gap-2 font-bold"><ArrowLeft size={20} aria-hidden />Back</button>
            <h1 className="text-[clamp(44px,5vw,72px)]!">Create your account</h1>
            {young ? <p role="status" className="mt-7 rounded-2xl bg-sun px-5 py-4 text-lg font-semibold text-deep">Sorry, you can't join Faith Connect yet. You're still welcome to read <Link to="curious" className="underline">Just curious?</Link></p> : <>
              <label className="mt-7 block font-bold" htmlFor="born">Date of birth<input id="born" type="date" min="1905-01-01" max={today} autoComplete="bday" value={born} onChange={e => { setBorn(e.target.value); setAgreed(false); setError('') }} className={`${field} mt-1.5 min-h-13`} /></label>
              <p className="mt-2 text-soft">Other members never see this.</p>
              {teen && <p className="mt-5 rounded-2xl bg-sun px-5 py-4 font-semibold text-deep">You're under 18, so a parent or guardian needs to say yes before you can come in. After you sign up, we'll give you a link to send them.</p>}
              <label className="mt-5 flex cursor-pointer items-start gap-3 leading-snug"><input id="agree" type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); setError('') }} className="mt-0.5 size-6 shrink-0 accent-tomato" /><span>I agree to the <Link to="terms" className="font-bold underline">Terms</Link>, and to Faith Connect using what I share about my faith as the <Link to="privacy" className="font-bold underline">Privacy Policy</Link> says.</span></label>
              <button type="button" disabled={busy} onClick={join} className={`${btn.pop} mt-6 w-full`}>{busy ? 'Waiting for Google' : 'Sign up with Google'}</button>
              <p role="alert" className="mt-3 font-bold text-link empty:hidden">{error}</p></>}
          </div>}
        </div>
      </div>
      <nav aria-label="More about Faith Connect" className="flex flex-wrap justify-center gap-x-6 px-5 pb-[max(12px,env(safe-area-inset-bottom))] pt-3 text-[15px] text-soft">{links.map(([to, n]) => <Link key={to} to={to} className="flex min-h-11 items-center no-underline hover:underline">{n}</Link>)}</nav>
    </div>
  )
}
