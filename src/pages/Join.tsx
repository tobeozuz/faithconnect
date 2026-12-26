import { useEffect, useRef, useState, type FormEvent } from 'react'
import { Check, Plus } from 'lucide-react'
import { config } from '../config'
import { takeSection } from '../router'
import { btn, CopyButton } from '../components/ui'

const roles = [
  { id: 'test', name: 'Test the app', text: 'Use it for a week with your friends and tell us what is annoying.', prompt: 'What phone do you use, and who would you try it with?' },
  { id: 'story', name: 'Share a testimony', text: 'Big or small. We are gathering the first real stories.', prompt: 'What happened? A few lines is plenty.' },
  { id: 'host', name: 'Host a Bible study', text: 'For pastors, teachers and youth leaders who want to teach live.', prompt: 'Which church or ministry are you part of, and what would you teach?' },
  { id: 'artist', name: 'Make music', text: 'Gospel and worship artists, signed or not.', prompt: 'What do you play or sing? Add a link if you have one.' },
  { id: 'film', name: 'Make films', text: 'Actors, writers, directors, editors.', prompt: 'What do you do, and where can we see it?' },
  { id: 'question', name: 'Ask a question', text: 'About faith, the app or anything else.', prompt: 'What would you like to know?' },
]
const faqs = [
  ['Is it really free?', 'Yes, all of it. There are no ads, no premium tier and nothing to unlock.'],
  ['Is it on the App Store or Google Play?', 'Not yet. For now it runs in the browser on your phone or computer.'],
  ['Can I ask for prayer without my name?', 'Yes. Choose anonymous when you share a prayer and your name is not shown with it.'],
  ['Can I use it if I am not a Christian?', 'Yes, you are welcome. The Just curious? page is a good first stop.'],
  ['Who can teach live?', 'Bible studies are for verified hosts such as pastors and teachers. Anyone can open a more relaxed live room.'],
]

type Form = { name: string; email: string; message: string }
type Hot = { data?: { form?: Form; role?: string }; snapshot?: (f: () => unknown) => void }
const hot = () => (window as unknown as { claude?: { hot?: Hot } }).claude?.hot

export function Join() {
  const [role, setRole] = useState(() => hot()?.data?.role ?? 'test')
  const [f, set] = useState<Form>(() => hot()?.data?.form ?? { name: '', email: '', message: '' })
  const [bad, setBad] = useState<Partial<Form>>({})
  const [state, setState] = useState<'edit' | 'ready' | 'sending' | 'sent' | 'failed'>('edit')
  const live = useRef({ form: f, role })
  live.current = { form: f, role }
  useEffect(() => {
    hot()?.snapshot?.(() => live.current)
    const s = takeSection()
    if (roles.some(r => r.id === s)) setRole(s!)
  }, [])
  const r = roles.find(x => x.id === role)!
  const message = `${r.name}\n\n${f.message.trim()}\n\n${f.name.trim()}\n${f.email.trim()}`

  const submit = async (e: FormEvent) => {
    e.preventDefault()
    const b: Partial<Form> = {}
    if (!f.name.trim()) b.name = 'Please tell us your name.'
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(f.email.trim())) b.email = 'Please enter an email like name@example.com.'
    if (f.message.trim().length < 10) b.message = 'Please write a sentence or two.'
    setBad(b)
    const first = Object.keys(b)[0]
    if (first) { document.getElementById(`j-${first}`)?.focus(); return }
    if (!config.formEndpoint) { setState('ready'); return }
    setState('sending')
    try {
      const res = await fetch(config.formEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ ...f, role: r.name }) })
      if (!res.ok) throw new Error(String(res.status))
      setState('sent'); set({ name: '', email: '', message: '' })
    } catch { setState('failed') }
  }
  const bind = (k: keyof Form) => ({
    id: `j-${k}`, name: k, value: f[k], 'aria-invalid': !!bad[k], 'aria-describedby': bad[k] ? `x-${k}` : undefined,
    onChange: (e: { target: { value: string } }) => { set({ ...f, [k]: e.target.value }); setBad({ ...bad, [k]: undefined }); setState('edit') },
    className: 'mt-1.5 block w-full rounded-2xl border-2 border-line bg-card px-4 py-3.5 text-base font-medium text-ink',
  })
  const err = (k: keyof Form) => bad[k] && <span id={`x-${k}`} className="mt-1.5 block text-sm font-bold text-link">{bad[k]}</span>

  return (
    <>
      <section className="bg-sun text-deep">
        <div className="wrap pt-10 pb-14">
          <div className="grid items-end gap-x-14 gap-y-4 md:grid-cols-[1.4fr_1fr]"><h1>Build this with us</h1><p className="max-w-md text-xl font-medium">Faith Connect is just getting started. Pick the thing that sounds like you.</p></div>
          <div role="radiogroup" aria-label="How would you like to be involved?" className="mt-10 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {roles.map(x => <label key={x.id} className={`relative cursor-pointer rounded-3xl p-6 has-focus-visible:outline-3 has-focus-visible:outline-deep ${x.id === role ? 'bg-deep text-white' : 'bg-white hover:bg-sky'}`}>
              <input type="radio" name="role" value={x.id} checked={x.id === role} onChange={() => { setRole(x.id); setState('edit') }} className="sr-only" />
              <span className="flex items-start justify-between gap-3 font-display text-[27px] leading-none font-extrabold">{x.name}{x.id === role && <Check className="shrink-0 text-sun" strokeWidth={3.5} aria-hidden />}</span><span className="mt-2.5 block leading-snug font-medium">{x.text}</span></label>)}
          </div>
        </div>
      </section>
      <section className="bg-mist band">
        <form noValidate onSubmit={submit} className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.5fr]">
          <div><h2>{r.name}</h2><p className="mt-4 max-w-md text-lg">{r.prompt}</p>{role === 'story' && <p className="mt-4 max-w-md text-soft">We'd ask you before sharing it with anyone. Please leave out other people's private details.</p>}</div>
          <div className="grid gap-5">
            <div className="grid gap-5 sm:grid-cols-2"><label className="font-bold">Your name<input autoComplete="name" {...bind('name')} />{err('name')}</label><label className="font-bold">Email<input type="email" autoComplete="email" {...bind('email')} />{err('email')}</label></div>
            <label className="font-bold">Your message<textarea rows={5} {...bind('message')} />{err('message')}</label>
            <div><button type="submit" disabled={state === 'sending'} className={btn.tomato}>{config.formEndpoint ? (state === 'sending' ? 'Sending' : 'Send') : 'Prepare message'}</button></div>
            <div role="status">
              {state === 'sent' && <p className="rounded-3xl bg-sun p-6 text-lg font-bold text-deep">Sent. Thank you. We'll reply by email.</p>}
              {state === 'failed' && <p className="rounded-3xl bg-blush p-6 text-lg font-bold text-deep">That did not send. Your message is still here, so please try again.</p>}
              {state === 'ready' && <div className="rounded-3xl bg-sun p-6 text-deep"><p className="text-xl font-extrabold">Your message is ready, but not sent.</p>
                <p className="mt-1">{config.contactEmail ? `Send it to ${config.contactEmail}.` : 'This site has no inbox connected yet. Copy your message to keep it.'}</p>
                <div className="mt-4 flex flex-wrap gap-3">{config.contactEmail && <a className={btn.deep} href={`mailto:${config.contactEmail}?subject=${encodeURIComponent(r.name)}&body=${encodeURIComponent(message)}`}>Open email</a>}<CopyButton style="deep" text={message} label="Copy message" /></div></div>}
            </div>
          </div>
        </form>
      </section>
      <section className="band">
        <div className="wrap grid gap-x-16 gap-y-8 lg:grid-cols-[1fr_1.5fr]">
          <h2>Quick answers</h2>
          <div className="grid gap-3">{faqs.map(([q, a], i) => <details key={q} open={i === 0} className="group rounded-3xl bg-mist px-6"><summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-5 py-3 font-display text-[22px] leading-tight font-bold [&::-webkit-details-marker]:hidden">{q}<Plus className="shrink-0 transition-transform group-open:rotate-45" aria-hidden /></summary><p className="max-w-2xl pb-6 text-lg">{a}</p></details>)}</div>
        </div>
      </section>
    </>
  )
}
