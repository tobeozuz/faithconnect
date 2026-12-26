import { useRef, useState, type CSSProperties } from 'react'
import { ArrowLeft, ArrowRight, Check, Clapperboard, Church, MessageCircle, Mic, Radio, Sunrise } from 'lucide-react'
import { Link, type Route } from '../router'
import { cast, Person, type CastName } from '../components/Person'
import { reaction, reactions, type ReactionId } from '../components/reactions'
import { CardMaker } from '../components/CardMaker'
import { btn, OpenApp } from '../components/ui'

const stories: { who: CastName; r: ReactionId; text: string }[] = [
  { who: 'pray', r: 'praying', text: 'Pray for each other' },
  { who: 'music', r: 'blessed', text: 'Play worship' },
  { who: 'raise', r: 'fire', text: 'Share the moment' },
  { who: 'read', r: 'amen', text: 'Open the Bible' },
  { who: 'guitar', r: 'fire', text: 'Make music' },
  { who: 'mic', r: 'amen', text: 'Tell your story' },
]

function Story({ who, r, text }: (typeof stories)[number]) {
  const { Icon, name } = reaction(r)
  const [on, set] = useState(false)
  const [burst, setBurst] = useState(0)
  const tap = () => { if (!on) setBurst(b => b + 1); set(!on) }
  return (
    <li className="relative w-[62vw] max-w-64 shrink-0 snap-center overflow-hidden sm:w-[34vw] lg:w-auto lg:max-w-none lg:flex-1">
      <div className="h-[clamp(300px,46vh,430px)]"><Person {...cast[who]} /></div>
      {burst > 0 && on && <div key={burst} aria-hidden className="pointer-events-none absolute inset-x-0 bottom-20 grid place-items-center text-white">
        {[-70, -34, 4, 38, 72].map((dx, i) => <Icon key={dx} className="float col-start-1 row-start-1 size-11 drop-shadow" style={{ '--dx': `${dx}px`, '--r': `${dx / 4}deg`, animationDelay: `${i * 70}ms` } as CSSProperties} />)}
      </div>}
      <button type="button" aria-pressed={on} aria-label={`${text}. React with ${name}`} onClick={tap}
        className={`absolute inset-x-3 bottom-3 flex min-h-13 items-center justify-between gap-2 rounded-full py-1.5 pr-1.5 pl-4 text-left text-[15px] leading-tight font-bold text-deep ${on ? 'bg-sun' : 'bg-white'}`}>
        {on ? name : text}<span className={`grid size-10 shrink-0 place-items-center rounded-full ${on ? 'bg-tomato' : 'bg-sky'}`}><Icon className="size-6" /></span>
      </button>
    </li>
  )
}

function Hero() {
  const strip = useRef<HTMLUListElement>(null)
  const go = (d: number) => strip.current?.scrollBy({ left: d * strip.current.clientWidth * .7, behavior: 'smooth' })
  return (
    <section className="bg-sky text-deep">
      <div className="wrap grid items-end gap-x-14 gap-y-6 pt-8 pb-10 lg:grid-cols-[1.45fr_1fr] lg:pt-10">
        <h1>The social app for young Christians</h1>
        <div>
          <p className="max-w-md text-xl leading-normal font-medium">Post, pray, worship and open the Bible with your friends, as easily as you scroll. It's free, with no ads.</p>
          <div className="mt-6 flex flex-wrap gap-3"><OpenApp /><Link to="curious" className={btn.white}>Just curious?</Link></div>
        </div>
      </div>
      <div className="wrap flex justify-end gap-2 pb-4 lg:hidden">
        <button type="button" aria-label="Previous" onClick={() => go(-1)} className="grid size-12 place-items-center rounded-full bg-white"><ArrowLeft /></button>
        <button type="button" aria-label="Next" onClick={() => go(1)} className="grid size-12 place-items-center rounded-full bg-white"><ArrowRight /></button>
      </div>
      <ul ref={strip} className="no-bar flex snap-x snap-mandatory overflow-x-auto" aria-label="What people do on Faith Connect">{stories.map(s => <Story key={s.who} {...s} />)}</ul>
    </section>
  )
}

function MoreThanALike() {
  return (
    <section className="bg-sun text-deep band">
      <div className="wrap">
        <div className="grid items-end gap-x-14 gap-y-4 md:grid-cols-[1.3fr_1fr]">
          <h2>Some posts need more than a like</h2>
          <p className="max-w-md text-lg font-medium">So we built four reactions that say what you mean.</p>
        </div>
        <ul className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {reactions.map(r => (
            <li key={r.id} className={`${r.bg} flex flex-col rounded-3xl p-6 lg:min-h-84`}>
              <r.Icon className="size-20 lg:size-24" />
              <h3 className="mt-6 text-[32px]! lg:mt-auto">{r.name}</h3>
              <p className="mt-2 leading-snug font-medium">{r.when}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

const steps = [
  { tab: 'Ask', who: 'Anonymous', text: 'My sister goes in for surgery on Thursday. I am trying not to be scared.', act: 'Praying for this' },
  { tab: 'Pray', who: 'Anonymous', text: 'My sister goes in for surgery on Thursday. I am trying not to be scared.', act: 'You are praying' },
  { tab: 'Answered', who: 'Update', text: 'She is awake and asking for jollof rice. Thank you, Jesus. Thank you, everyone.', act: 'Amen' },
]
function PrayerStory() {
  const [i, set] = useState(0)
  const s = steps[i]
  const { Icon } = reaction(i === 2 ? 'amen' : 'praying')
  return (
    <section className="bg-deep text-white band">
      <div className="wrap grid items-center gap-x-16 gap-y-10 md:grid-cols-2">
        <div>
          <h2>Say it once. Be prayed for by many.</h2>
          <p className="mt-5 max-w-lg text-lg text-[#c9d6f3]">Share a prayer in the feed with your name, or without it. You'll see how many people are praying. When God answers, mark it, and your request becomes a small testimony for the next person who is waiting.</p>
          <ol className="mt-8 grid max-w-lg grid-cols-3 gap-2">{steps.map((x, n) => <li key={x.tab}><button type="button" aria-pressed={n === i} onClick={() => set(n)} className={`min-h-12 w-full rounded-full font-bold ${n === i ? 'bg-sun text-deep' : 'bg-white/15 hover:bg-white/25'}`}>{x.tab}</button></li>)}</ol>
        </div>
        <div>
          <div aria-live="polite" className={`flex min-h-88 flex-col rounded-[36px] p-7 text-deep sm:p-10 ${['bg-white', 'bg-sky', 'bg-sun'][i]}`}>
            <div className="flex items-center gap-2 font-bold">{i === 2 && <Check strokeWidth={3} aria-hidden />}{i === 2 ? 'Answered' : s.who}</div>
            <p className="mt-4 mb-8 font-display text-[clamp(25px,3vw,35px)] leading-[1.12] font-bold">{s.text}</p>
            <button type="button" onClick={() => set((i + 1) % 3)} className={`mt-auto ${btn.deep}`}><Icon className="size-6" />{s.act}</button>
          </div>
          <p className="mt-3 text-sm text-[#c9d6f3]">A made-up example. Tap through it.</p>
        </div>
      </div>
    </section>
  )
}

const rooms: { to: Route; Icon: typeof Mic; name: string; text: string; c: string }[] = [
  { to: 'verse', Icon: Sunrise, name: 'Verse of the day', text: 'A verse and a short thought when you open the app.', c: 'bg-tomato' },
  { to: 'testimonies', Icon: Mic, name: 'Testimonies', text: 'Real stories of what God has done.', c: 'bg-sky' },
  { to: 'churches', Icon: Church, name: 'Churches', text: 'Services from churches across Nigeria.', c: 'bg-sun' },
  { to: 'movies', Icon: Clapperboard, name: 'Movies', text: 'African and Western faith films.', c: 'bg-blush' },
  { to: 'live', Icon: Radio, name: 'Live', text: 'Services, Bible study and open rooms.', c: 'bg-sky' },
  { to: 'chats', Icon: MessageCircle, name: 'Chats', text: 'With a “Pray for me” sticker.', c: 'bg-tomato' },
]

export function About() {
  return (
    <>
      <Hero />
      <section id="card" className="band"><div className="wrap"><CardMaker /></div></section>
      <MoreThanALike />
      <PrayerStory />

      <section className="bg-mist band">
        <div className="wrap">
          <h2>There's more to open</h2>
          <ul className="mt-10 grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3">
            {rooms.map(r => (
              <li key={r.name}><Link to={r.to} className="group grid grid-cols-[72px_1fr] items-center gap-5 py-4 no-underline">
                <span className={`${r.c} grid size-18 place-items-center rounded-3xl text-deep transition-transform group-hover:-rotate-6`}><r.Icon size={34} aria-hidden /></span>
                <span><b className="font-display text-2xl leading-tight font-extrabold group-hover:underline">{r.name}</b><span className="block leading-snug text-soft">{r.text}</span></span>
              </Link></li>
            ))}
          </ul>
        </div>
      </section>

      <section className="overflow-hidden bg-blush text-deep">
        <div className="wrap grid gap-x-12 md:grid-cols-[1.35fr_1fr]">
          <div className="band">
            <h2>Not a Christian? You can still sit with us.</h2>
            <p className="mt-5 max-w-lg text-lg font-medium">Nobody will quiz you. Ask the awkward questions, read the answers, look around, and leave whenever you like.</p>
            <ul className="mt-7 grid justify-items-start gap-3 font-bold">
              {['So who is Jesus, really?', 'Does God mind my doubts?', 'How do I actually pray?'].map((q, i) => <li key={q}><Link to="curious" section={`q${[1, 4, 5][i]}`} className="flex min-h-12 items-center rounded-3xl rounded-bl-md bg-white px-5 py-2 text-lg no-underline hover:bg-sun">{q}</Link></li>)}
            </ul>
          </div>
          <div className="-mr-[clamp(18px,4vw,48px)] hidden self-stretch md:block"><Person wide {...cast.music} bg="#ffc2d4" mark="#ffaac2" /></div>
        </div>
      </section>

      <section className="bg-tomato text-deep band">
        <div className="wrap">
          <p className="font-display text-[clamp(44px,9.4vw,124px)] leading-[.9] font-extrabold tracking-tight">No ads. No premium. Nothing locked.</p>
          <div className="mt-10 grid items-end gap-x-14 gap-y-7 md:grid-cols-[1.3fr_1fr]">
            <p className="max-w-xl text-xl leading-normal font-medium">Faith Connect is a ministry, not a business. It runs on free-will giving, and giving never unlocks a thing.</p>
            <div className="flex flex-wrap gap-3 md:justify-end"><OpenApp /><Link to="give" className={btn.white}>How giving works</Link></div>
          </div>
        </div>
      </section>
    </>
  )
}
