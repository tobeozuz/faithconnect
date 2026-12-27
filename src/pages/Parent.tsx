import { useCallback, useEffect, useState } from 'react'
import { Check } from 'lucide-react'
import { data, isShared } from '../lib/dataService'
import { googleProblem } from '../app/welcome'
import { parentCode } from '../app/parentCode'
import { go, Link } from '../router'
import { btn } from '../components/ui'

type Look = { state: 'signedOut' | 'gone' | 'same' | 'taken' } | { state: 'open' | 'approved'; name: string; uid: string }
const facts = [
  'They can read and share posts, prayers and testimonies, watch services and films, and join live rooms. Other members can see their name and what they post.',
  'Private chats are off until they turn 18. Adults cannot find or message them privately.',
  'We never show other members that they are under 18.',
  'What they share can show their faith, and a prayer can be personal. We use it only to run Faith Connect.',
  'You can take your permission back at any time with this same link.',
]

export function Parent() {
  const [code] = useState(parentCode)
  const [look, setLook] = useState<Look | null>(null)
  const [agreed, setAgreed] = useState(false)
  const [sure, setSure] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const load = useCallback(async () => { try { setLook(code ? ((await data.parentLook(code)) as Look) : { state: 'gone' }) } catch { setLook({ state: 'gone' }) } }, [code])
  useEffect(() => { void load() }, [load])
  const run = async (job: () => Promise<unknown>, problem?: (e: unknown) => string) => {
    setBusy(true); setError('')
    try { await job(); await load() } catch (e) { setError(problem ? problem(e) : 'That did not work. Please try again.') } finally { setBusy(false) }
  }
  const google = <button type="button" disabled={busy} onClick={() => run(() => data.parentSignIn(), googleProblem)} className={btn.pop}>{busy ? 'Waiting for Google' : 'Continue with your Google account'}</button>
  const name = look && 'name' in look ? look.name : ''
  return (
    <>
      <section className="bg-sun text-deep"><div className="mx-auto w-full max-w-3xl px-[clamp(18px,4vw,48px)] pt-8 pb-14"><h1 className="text-[clamp(42px,7vw,80px)]!">{name ? `${name} would like to join` : 'For parents and guardians'}</h1><p className="mt-5 text-xl font-medium">Faith Connect is a free social app for young Christians. Anyone aged 13 to 17 needs a parent or guardian to say yes.</p></div></section>
      <section className="mx-auto w-full max-w-3xl px-[clamp(18px,4vw,48px)] py-12 text-lg">
        {!look && <p role="status">Opening the request</p>}
        {look?.state === 'gone' && <p className="text-xl font-semibold">This link isn't working. Ask your teenager to open Faith Connect and send you a new one.</p>}
        {look && look.state !== 'gone' && <>
          <h2 className="text-[34px]!">What to know first</h2>
          <ul className="mt-5 grid gap-4">{facts.map(f => <li key={f} className="flex gap-3"><Check className="mt-0.5 shrink-0 text-link" strokeWidth={3} aria-hidden />{f}</li>)}</ul>
          <p className="mt-5">Read the <Link to="privacy" className="font-bold underline">Privacy Policy</Link> and <Link to="terms" className="font-bold underline">Terms</Link>.</p>
          <div className="mt-9 rounded-3xl bg-mist p-6 sm:p-8">
            {look.state === 'signedOut' && <><p className="mb-5">Sign in so we know an adult with a separate account said yes. This does not create a Faith Connect profile for you.</p>{google}</>}
            {look.state === 'same' && <><p className="mb-5 font-semibold">You're signed in with the teenager's own account. A parent or guardian needs to use theirs.</p>{google}</>}
            {look.state === 'taken' && <p className="font-semibold">Another parent or guardian has already said yes to this request.</p>}
            {look.state === 'open' && <>
              <label className="flex cursor-pointer items-start gap-3 leading-snug"><input id="parent-ok" type="checkbox" checked={agreed} onChange={e => { setAgreed(e.target.checked); setError('') }} className="mt-0.5 size-6 shrink-0 accent-tomato" /><span>I'm 18 or over and I'm {name}'s parent or legal guardian. I agree to the Terms for them, and to Faith Connect using what they share, including about their faith, as the Privacy Policy says.</span></label>
              <button type="button" disabled={busy} onClick={() => agreed ? run(() => data.parentApprove(code)) : setError('Please tick the box first.')} className={`${btn.tomato} mt-6`}>{busy ? 'Saving' : `Let ${name} join`}</button></>}
            {look.state === 'approved' && <>
              <p className="text-2xl font-bold">Thank you. {name} can use Faith Connect now.</p><p className="mt-2">Keep this link. It's how you take your permission back.</p>
              <div className="mt-6 flex flex-wrap items-center gap-3">
                <button type="button" onClick={async () => { if (isShared) await data.signOutUser(); go(isShared ? 'about' : 'home') }} className={btn.pop}>{isShared ? 'Sign out and finish' : 'Back to the app'}</button>
                {sure ? <button type="button" disabled={busy} onClick={() => run(() => data.parentWithdraw(code)).then(() => { setSure(false); setAgreed(false) })} className={btn.tomato}>Yes, stop {name}'s access</button> : <button type="button" onClick={() => setSure(true)} className="min-h-11 px-2 font-bold underline">Take permission back</button>}
              </div>
              {sure && <p className="mt-4">{name} won't be able to open the app. To have their posts deleted too, they can choose Delete my account, or you can write to us.</p>}</>}
            <p role="alert" className="mt-4 font-bold text-link empty:hidden">{error}</p>
          </div></>}
      </section>
    </>
  )
}
