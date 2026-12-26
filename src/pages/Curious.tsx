import { Link } from '../router'
import { cast, Person } from '../components/Person'
import { btn, Mark } from '../components/ui'

/* Draft answers. Have whoever leads the ministry read these before launch. */
const thread: { q: string; a: string[]; verse?: string; ref?: string }[] = [
  { q: 'Do I have to be religious to be here?', a: ['No. Come as you are, believing all of it, some of it or none of it.', 'This page needs no account and nobody will message you because you read it.'] },
  { q: 'So who is Jesus, really?', a: ['Christians believe he is God who came close: a real person, in a real town, with friends, a job and bad days.', 'He sat with people everyone else avoided. He also claimed that knowing him is knowing God, which is why people still argue about him.'], verse: 'I am come that they might have life, and that they might have it more abundantly.', ref: 'John 10:10' },
  { q: 'Why is the cross such a big deal?', a: ['Because Christians believe it was for us. Everything that separates people from God, Jesus took on himself.', 'And it did not end there. His friends said they met him alive three days later, and they never took it back.'], verse: 'While we were yet sinners, Christ died for us.', ref: 'Romans 5:8' },
  { q: "What if I've done things I'm not proud of?", a: ['Then you are in the same position as everyone else here.', 'You do not clean yourself up first and come second. You come first.'], verse: 'If we confess our sins, he is faithful and just to forgive us our sins, and to cleanse us from all unrighteousness.', ref: '1 John 1:9' },
  { q: 'Does God mind my doubts?', a: ['The Bible is full of people who doubted out loud. One man asked Jesus for help and admitted his doubt in the same breath, and Jesus helped him.'], verse: 'Lord, I believe; help thou mine unbelief.', ref: 'Mark 9:24' },
  { q: 'How do I actually pray?', a: ['Talk. That is most of it. Out loud, in your head or in your notes app.', 'If you want somewhere to start: say thank you for one thing, sorry for one thing and please for one thing.'] },
  { q: 'OK. I want to go further. What now?', a: ['Tell God that, in your own words. Then tell one person you trust.', 'Read the Gospel of Mark. It is the shortest story of Jesus’ life. And find a local church, because faith was never meant to be a solo thing, or only an app.'] },
]

export function Curious() {
  return (
    <>
      <section className="overflow-hidden bg-blush text-deep">
        <div className="wrap grid gap-x-12 md:grid-cols-[1.35fr_1fr]">
          <div className="self-center py-12 md:py-20"><h1>Just curious? Good.</h1><p className="mt-6 max-w-lg text-xl leading-normal font-medium">The questions people really ask about Jesus, answered the way a friend would. Short, and no church words.</p></div>
          <div className="h-80 md:-mr-[clamp(18px,4vw,48px)] md:h-[430px]"><Person wide {...cast.read} /></div>
        </div>
      </section>
      <section className="bg-mist band">
        <div className="mx-auto w-full max-w-4xl px-[clamp(18px,4vw,48px)]">
          {thread.map((t, i) => (
            <div key={t.q} id={`q${i}`} className="scroll-mt-6 pb-12">
              <h2 className="ml-auto w-fit max-w-[88%] rounded-[28px] rounded-br-md bg-pop px-6 py-4 text-[clamp(22px,2.8vw,30px)]! leading-tight text-onpop">{t.q}</h2>
              <div className="mt-4 grid grid-cols-[44px_1fr] items-end gap-3">
                <Mark className="size-11" />
                <div className="grid justify-items-start gap-2 text-lg">
                  {t.a.map(a => <p key={a} className="max-w-[60ch] rounded-[24px] rounded-bl-md bg-card px-5 py-3.5">{a}</p>)}
                  {t.verse && <blockquote className="max-w-[60ch] rounded-[24px] rounded-bl-md bg-sun px-5 py-4 text-deep"><p className="font-display text-2xl leading-tight font-bold">{t.verse}</p><cite className="mt-1.5 block font-bold not-italic">{t.ref}</cite></blockquote>}
                </div>
              </div>
            </div>
          ))}
        </div>
      </section>
      <section className="bg-tomato text-deep band">
        <div className="wrap grid items-end gap-x-14 gap-y-7 md:grid-cols-[1.4fr_1fr]">
          <h2>Got a question we missed?</h2>
          <div className="flex flex-wrap gap-3 md:justify-end"><Link to="join" section="question" className={btn.deep}>Ask it</Link><Link to="home" className={btn.white}>See the feed</Link></div>
        </div>
      </section>
    </>
  )
}
