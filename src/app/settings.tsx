import { useEffect, useState, type ChangeEvent, type FormEvent } from 'react'
import { ArrowRight, Camera, Check, LogOut, Moon, Sun } from 'lucide-react'
import { data } from '../lib/dataService'
import { applyTheme, loadTheme, palettes, type Theme } from '../lib/theme'
import { Link, type Route } from '../router'
import { cast, Person } from '../components/Person'
import { btn } from '../components/ui'
import { Avatar, card, Dialog, field, pill, useAuth, type User } from './kit'
import { shrink } from './photo'

function Account({ user }: { user: User }) {
  const { people, refresh, signOut } = useAuth()
  const me = people[user.uid] ?? user
  const [name, setName] = useState(user.name)
  const [bio, setBio] = useState(user.bio ?? '')
  const [pic, setPic] = useState({ photo: me.photo ?? '', avatar: me.avatar ?? '' })
  const [dm, setDm] = useState(user.dm !== false)
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)
  useEffect(() => { setPic({ photo: me.photo ?? '', avatar: me.avatar ?? '' }) }, [me.photo, me.avatar])
  const pick = async (e: ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0]; e.target.value = ''
    if (f) try { setPic({ photo: await shrink(f, 320, true), avatar: '' }); setMsg('') } catch { setMsg('That photo could not be opened. Try a JPG or PNG.') }
  }
  const save = async (e: FormEvent) => {
    e.preventDefault()
    if (!name.trim()) { setMsg('Please add a name.'); return }
    setBusy(true)
    try { await data.updateProfile(user.uid, { name: name.trim(), bio: bio.trim(), ...pic, ...(user.teen ? {} : { dm }) }); await refresh(); setMsg('Saved') } catch { setMsg('That did not save. Please try again.') } finally { setBusy(false) }
  }
  const initial = !pic.photo && !pic.avatar
  return (
    <form onSubmit={save} className={`${card} grid gap-5`}>
      <h2 className="text-[30px]!">Your profile</h2>
      <div className="flex flex-wrap items-center gap-5">
        {pic.photo ? <img src={pic.photo} alt="Your profile picture" className="size-28 rounded-full object-cover" /> : pic.avatar && cast[pic.avatar] ? <span className="block size-28 overflow-hidden rounded-full"><Person face {...cast[pic.avatar]} /></span> : <span className="grid size-28 place-items-center rounded-full bg-sky font-display text-5xl font-extrabold text-deep">{name.trim().charAt(0).toUpperCase() || '?'}</span>}
        <label className={`${pill(false)} relative min-h-12! cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-tomato`}><Camera size={20} aria-hidden />Upload a photo<input id="me-photo" type="file" accept="image/*" onChange={pick} className="sr-only" /></label>
      </div>
      <fieldset><legend className="mb-2 font-bold">Or pick a picture</legend><div className="flex flex-wrap gap-2.5">
        <button type="button" aria-label="Use my initial" aria-pressed={initial} onClick={() => setPic({ photo: '', avatar: '' })} className={`grid size-15 place-items-center rounded-full border-4 bg-sky font-display text-xl font-extrabold text-deep ${initial ? 'border-tomato' : 'border-transparent'}`}>{name.trim().charAt(0).toUpperCase() || '?'}</button>
        {Object.entries(cast).map(([k, p], i) => <button key={k} type="button" aria-label={`Picture ${i + 1}`} aria-pressed={pic.avatar === k} onClick={() => setPic({ photo: '', avatar: k })} className={`size-15 overflow-hidden rounded-full border-4 ${pic.avatar === k ? 'border-tomato' : 'border-transparent'}`}><Person face {...p} className="block size-full rounded-full" /></button>)}</div></fieldset>
      <label className="font-bold" htmlFor="me-name">Name<input id="me-name" maxLength={80} value={name} onChange={e => { setName(e.target.value); setMsg('') }} className={`${field} mt-1.5`} /></label>
      <label className="font-bold" htmlFor="me-bio">About you<textarea id="me-bio" maxLength={500} rows={2} value={bio} onChange={e => { setBio(e.target.value); setMsg('') }} className={`${field} mt-1.5`} /></label>
      {!user.teen && <label className="flex min-h-11 cursor-pointer items-center gap-3 font-bold"><input id="me-dm" type="checkbox" checked={dm} onChange={e => { setDm(e.target.checked); setMsg('') }} className="size-6 accent-tomato" />Members can start a chat with me</label>}
      <div className="flex flex-wrap items-center gap-4"><button disabled={busy} className={btn.tomato}>{busy ? 'Saving' : 'Save profile'}</button><span role="status" className="font-bold">{msg}</span>
        <button type="button" onClick={signOut} className="ml-auto flex min-h-11 items-center gap-2 font-bold"><LogOut size={20} aria-hidden />Sign out</button></div>
    </form>
  )
}

function Appearance() {
  const [t, set] = useState<Theme>(loadTheme)
  const put = (next: Theme) => { set(next); applyTheme(next) }
  return (
    <section className={`${card} content-start`}>
      <h2 className="text-[30px]!">Appearance</h2>
      <div role="group" aria-label="Light or dark" className="mt-5 grid grid-cols-2 gap-2 rounded-[20px] bg-mist p-2">{([[false, 'Light', Sun], [true, 'Dark', Moon]] as const).map(([dark, n, Icon]) => <button key={n} type="button" aria-pressed={t.dark === dark} onClick={() => put({ ...t, dark })} className={`flex min-h-13 items-center justify-center gap-2 rounded-2xl text-lg font-bold ${t.dark === dark ? 'bg-pop text-onpop' : ''}`}><Icon size={21} aria-hidden />{n}</button>)}</div>
      <p className="mt-6 mb-3 font-bold">Colour theme</p>
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">{palettes.map(p => { const on = p.id === t.palette; return (
        <button key={p.id} type="button" aria-pressed={on} onClick={() => put({ ...t, palette: p.id })} className={`overflow-hidden rounded-2xl border-4 text-left ${on ? 'border-pop' : 'border-line'}`}>
          <span data-palette={p.id} className="grid h-16 grid-cols-4" aria-hidden><span style={{ background: 'var(--color-sky)' }} /><span style={{ background: 'var(--color-tomato)' }} /><span style={{ background: 'var(--color-sun)' }} /><span style={{ background: 'var(--color-deep)' }} /></span>
          <span className="flex min-h-11 items-center justify-between bg-card px-3 font-bold">{p.name}{on && <Check size={19} strokeWidth={3} aria-hidden />}</span></button>) })}</div>
    </section>
  )
}

const links: [Route, string][] = [['about', 'About Faith Connect'], ['curious', 'Just curious about faith?'], ['rise', 'Rise: our music and films'], ['join', 'Get involved or contact us'], ['privacy', 'Privacy Policy'], ['terms', 'Terms of Use']]

export function DeleteAccount({ user, plain }: { user: User; plain?: boolean }) {
  const { signOut } = useAuth()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const remove = async () => {
    setBusy(true); setError('')
    try { await data.deleteAccount(user.uid); await signOut() } catch { setError('Your account was not fully deleted. Please try again.'); setBusy(false) }
  }
  return (
    <>
      <button type="button" onClick={() => setOpen(true)} className={`min-h-11 justify-self-start font-bold underline ${plain ? '' : 'px-2 text-link'}`}>Delete my account</button>
      {open && <Dialog title="Delete your account?" close={() => setOpen(false)}>
        <p className="text-lg">This removes your profile, posts, prayers, testimonies, streak and live rooms for good. Messages you sent stay with the people you sent them to.</p>
        <button type="button" disabled={busy} onClick={remove} className={`${btn.tomato} mt-6 w-full`}>{busy ? 'Deleting' : 'Delete everything'}</button>
        <p role="alert" className="mt-4 font-bold text-link empty:hidden">{error}</p>
      </Dialog>}
    </>
  )
}
export function Settings() {
  const { user, need } = useAuth()
  return (
    <div className="mx-auto grid max-w-[1120px] items-start gap-5 px-[clamp(16px,3vw,40px)] pt-6 lg:grid-cols-2">
      {user ? <Account key={user.uid} user={user} /> : <section className="flex min-h-80 flex-col justify-between gap-8 rounded-[28px] bg-sun p-7 text-deep"><Avatar name="?" size="size-16" /><div><h2 className="text-[36px]!">Make it yours</h2><p className="mt-3 max-w-md text-lg font-medium">Sign in to add your name and picture, post, chat and join live services.</p><button type="button" onClick={() => need('Join Faith Connect', () => {})} className={`${btn.deep} mt-6`}>Sign in</button></div></section>}
      <div className="grid gap-5"><Appearance />
        <nav aria-label="More" className={`${card} py-2!`}>{links.map(([to, n]) => <Link key={to} to={to} className="flex min-h-15 items-center justify-between border-b border-line text-lg font-bold no-underline last:border-0">{n}<ArrowRight size={20} aria-hidden /></Link>)}</nav>{user && <DeleteAccount user={user} />}</div>
    </div>
  )
}
