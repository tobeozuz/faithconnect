import { Link } from '../router'
import { cast, Person } from '../components/Person'
import { btn } from '../components/ui'

const ideas = [
  ['Song of the Month', 'Unsigned gospel artists send in a song, and the community votes.', 'bg-sun'],
  ['Lyric mode', 'Lyrics that scroll as you sing, and clips you can share.', 'bg-sky'],
  ['A song for the verse', "Each day's verse, paired with one worship song.", 'bg-blush'],
  ['Your covers', 'Sing it your way and post it.', 'bg-tomato'],
]

export function Rise() {
  return (
    <>
      <section className="overflow-hidden bg-tomato text-deep">
        <div className="wrap grid gap-x-12 md:grid-cols-[1.25fr_1fr]">
          <div className="self-center py-12 md:py-20">
            <h1>Rise: music and films of our own</h1>
            <p className="mt-6 max-w-lg text-xl leading-normal font-medium">The app starts with playlists of music and films we love. Next, we want to make some: original worship songs, and faith-based Nigerian films.</p>
            <div className="mt-8 flex flex-wrap gap-3"><Link to="join" section="artist" className={btn.deep}>I make music</Link><Link to="join" section="film" className={btn.white}>I make films</Link></div>
          </div>
          <div className="h-96 md:-mr-[clamp(18px,4vw,48px)] md:h-[540px]"><Person wide {...cast.guitar} bg="#ff5233" mark="#ff7355" /></div>
        </div>
      </section>
      <section className="band">
        <div className="wrap">
          <h2>How a release will work</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {[['See the trailer', 'It shows up inside Faith Connect first.'], ['Press “Watch now”', 'The full film or song opens on YouTube, free to watch.'], ['Talk about it', 'Come back and share what it stirred in you.']].map(([t, d], i) => (
              <li key={t} className="border-t-8 border-sun pt-5"><h3 className="text-[30px]!">{t}</h3><p className="mt-2 max-w-sm text-lg text-soft">{d}</p><span className="sr-only">Step {i + 1}</span></li>
            ))}
          </ol>
          <p className="mt-10 text-lg font-bold">Nothing has been released yet. We'll say so here when it is.</p>
        </div>
      </section>
      <section className="bg-mist band">
        <div className="wrap">
          <div className="grid items-end gap-x-14 gap-y-4 md:grid-cols-[1.3fr_1fr]"><h2>Ideas we want to try</h2><p className="max-w-md text-lg">None of these are promised. Tell us which one you would use.</p></div>
          <ul className="mt-10 grid gap-4 text-deep sm:grid-cols-2">{ideas.map(([t, d, c]) => <li key={t} className={`${c} flex min-h-56 flex-col justify-between gap-8 rounded-3xl p-7`}><h3 className="text-[clamp(30px,3.6vw,44px)]!">{t}</h3><p className="max-w-sm text-lg font-medium">{d}</p></li>)}</ul>
        </div>
      </section>
      <section className="overflow-hidden bg-deep text-white">
        <div className="wrap grid items-center gap-x-12 md:grid-cols-[1fr_1.35fr]">
          <div className="order-2 h-80 md:order-1 md:-ml-[clamp(18px,4vw,48px)] md:h-[440px]"><Person wide {...cast.mic} /></div>
          <div className="order-1 pt-16 pb-6 md:order-2 md:py-16"><h2>You don't need a label or a studio</h2><p className="mt-5 max-w-lg text-lg text-[#c9d6f3]">If you sing, write, act, shoot or edit, and you want to do it for God, we'd love to know you now.</p><Link to="join" section="artist" className={`${btn.sun} mt-7`}>Tell us what you do</Link></div>
        </div>
      </section>
    </>
  )
}
