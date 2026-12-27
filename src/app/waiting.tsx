import { MessageCircle } from 'lucide-react'
import { isShared } from '../lib/dataService'
import { go } from '../router'
import { cast, Person } from '../components/Person'
import { btn, CopyButton, Mark } from '../components/ui'
import { useAuth, type User } from './kit'
import { DeleteAccount } from './settings'
import { parentLink, setPreviewCode } from './parentCode'

/** Where 13 to 17 year olds wait until a parent or guardian says yes. */
export function Waiting({ user }: { user: User }) {
  const { signOut } = useAuth()
  const link = parentLink(user.waiting!)
  const text = `Hi! I'd like to join Faith Connect, a social app for young Christians. I'm under 18, so I need your OK. Please open this link and read it: ${link}`
  return (
    <div className="grid min-h-svh bg-sun text-deep lg:grid-cols-2">
      <div className="flex flex-col justify-center px-6 py-10 sm:px-14">
        <Mark className="mb-7 size-14" />
        <h1 className="text-[clamp(44px,6vw,84px)]!">Almost there, {user.name}</h1>
        <p className="mt-5 max-w-lg text-xl">You're under 18, so a parent or guardian needs to say yes first. Send them this link. They'll use their own Google account.</p>
        {isShared ? <>
          <p className="mt-6 max-w-lg rounded-2xl bg-white px-5 py-4 font-semibold break-all">{link}</p>
          <div className="mt-4 flex flex-wrap gap-3"><a className={btn.deep} href={`https://wa.me/?text=${encodeURIComponent(text)}`} target="_blank" rel="noopener"><MessageCircle size={20} aria-hidden />Send on WhatsApp</a><CopyButton text={link} label="Copy link" /></div>
        </> : <div className="mt-6 max-w-lg rounded-2xl bg-white p-5"><p className="font-semibold">In the live app you get a link to send. In this preview you can open the parent's page yourself.</p><button type="button" onClick={() => { setPreviewCode(user.waiting!); go('parent') }} className={`${btn.deep} mt-4`}>See what a parent sees</button></div>}
        <p role="status" className="mt-6 max-w-lg font-semibold">Waiting for their yes. This page opens Faith Connect by itself when it comes.</p>
        <div className="mt-6 flex flex-wrap items-center gap-x-6"><button type="button" onClick={signOut} className="min-h-11 font-bold underline">Sign out</button><DeleteAccount user={user} plain /></div>
      </div>
      <div className="hidden overflow-hidden bg-blush lg:block"><Person wide {...cast.music} /></div>
    </div>
  )
}
