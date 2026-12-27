import { ArrowUpRight } from 'lucide-react'
import { config } from '../config'
import { Link } from '../router'
import { btn } from '../components/ui'
import { useAuth } from './kit'

const uses = [['Hosting', 'Servers, storage and, later, live video. This is what grows as more people join.', 'bg-sun'], ['Content', 'Devotionals, and good things to read, watch and sing.', 'bg-blush'], ['Outreach', 'Getting the app to young people who have never heard of it.', 'bg-tomato']]

export function GivePage() {
  const { user } = useAuth()
  const ways = config.giving.filter(g => g.url)
  return (
    <>
      <div className="mx-auto max-w-[1120px] px-[clamp(16px,3vw,40px)] pt-6"><p className="relative max-w-2xl text-xl leading-normal font-medium">Every part of Faith Connect is free and always open. If you'd like to help keep it that way for someone else, thank you.</p></div>
      <section className="py-10">
        <div className="mx-auto max-w-[1120px] px-[clamp(16px,3vw,40px)]">
          <h2>What giving supports</h2>
          <ul className="mt-10 grid gap-4 text-deep md:grid-cols-3">{uses.map(([t, d, c]) => <li key={t} className={`${c} flex min-h-60 flex-col justify-between gap-8 rounded-3xl p-7`}><h3 className="text-[40px]!">{t}</h3><p className="text-lg font-medium">{d}</p></li>)}</ul>
          <p className="mt-7 max-w-2xl text-lg">Later you may be able to choose a Film Fund or a Music Fund. For now, all giving supports the app.</p>
        </div>
      </section>
      <section className="bg-sun text-deep band">
        <div className="wrap grid gap-x-16 gap-y-12 md:grid-cols-2">
          <div>
            <h2>Ways to give</h2>
            {user?.teen ? <p className="mt-5 max-w-md text-lg font-medium">Giving money is for people 18 and over. You already help by praying and showing up.</p> : ways.length
              ? <div className="mt-7 grid max-w-sm gap-3">{ways.map(w => <a key={w.name} href={w.url} target="_blank" rel="noopener" className={btn.deep}>{w.name}<ArrowUpRight size={20} aria-hidden /></a>)}</div>
              : <p className="mt-5 max-w-md text-lg font-medium">Online giving isn't open yet. When it is, the links will be right here, through a provider such as Stripe, PayPal or Tithe.ly. We will never ask for card details in a message.</p>}
          </div>
          <div>
            <h2>Or give nothing at all</h2>
            <p className="mt-5 max-w-md text-lg font-medium">Pray for the people using it. Invite one friend. Post one verse card today.</p>
            <div className="mt-7 flex flex-wrap gap-3"><Link to="about" section="card" className={btn.white}>Make a verse card</Link></div>
          </div>
        </div>
      </section>
      <section className="bg-deep text-white band"><figure className="wrap"><blockquote className="max-w-5xl font-display text-[clamp(30px,5vw,64px)] leading-[1.02] font-extrabold tracking-tight">But seek ye first the kingdom of God, and his righteousness; and all these things shall be added unto you.</blockquote><figcaption className="mt-6 text-lg font-bold text-sun">Matthew 6:33. The verse we build by.</figcaption></figure></section>
    </>
  )
}
