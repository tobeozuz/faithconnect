import { useEffect, useState } from 'react'
import { Menu, X } from 'lucide-react'
import { Link, type Route } from '../router'
import { config } from '../config'
import { Mark, Missing, OpenApp } from './ui'

const nav: [Route, string][] = [['about', 'About'], ['curious', 'Just curious?'], ['rise', 'Rise'], ['give', 'Give'], ['join', 'Get involved']]
const grounds: Partial<Record<Route, string>> = { about: 'bg-sky', curious: 'bg-blush', rise: 'bg-tomato', join: 'bg-sun', privacy: 'bg-sky', terms: 'bg-sky', parent: 'bg-sun' }

export function Header({ route }: { route: Route }) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    addEventListener('keydown', esc)
    return () => removeEventListener('keydown', esc)
  }, [])
  return (
    <header className={`relative z-20 text-deep ${grounds[route]}`}>
      <div className="wrap flex h-20 items-center justify-between gap-5">
        <Link to="about" onClick={() => setOpen(false)} className="flex min-h-11 items-center gap-2.5 font-display text-2xl font-extrabold tracking-tight whitespace-nowrap no-underline"><Mark onRed={route === 'rise'} />Faith Connect</Link>
        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {nav.map(([r, t]) => <Link key={r} to={r} aria-current={route === r ? 'page' : undefined} className={`flex min-h-11 items-center rounded-full px-4 font-bold no-underline ${route === r ? 'bg-white' : 'hover:bg-white/50'}`}>{t}</Link>)}
          <span className="ml-3"><OpenApp /></span>
        </nav>
        <button type="button" className="grid size-12 place-items-center rounded-full bg-white lg:hidden" aria-expanded={open} aria-controls="menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <X /> : <Menu />}</button>
      </div>
      {open && (
        <nav id="menu" aria-label="Main" className="absolute inset-x-3 top-full rounded-3xl bg-deep p-6 text-white shadow-2xl lg:hidden">
          {nav.map(([r, t]) => <Link key={r} to={r} onClick={() => setOpen(false)} aria-current={route === r ? 'page' : undefined} className={`block py-2 font-display text-[30px] font-extrabold no-underline ${route === r ? 'text-sun' : ''}`}>{t}</Link>)}
          <div className="mt-5 grid"><OpenApp style="sun" /></div>
        </nav>
      )}
    </header>
  )
}

export function Footer() {
  const social = config.social.filter(s => s.url)
  return (
    <footer className="bg-deep text-[#c9d6f3]">
      <div className="wrap grid gap-10 pt-16 pb-10 md:grid-cols-[1.6fr_1fr_1fr]">
        <div>
          <div className="flex items-center gap-2.5 font-display text-3xl font-extrabold text-white"><Mark className="size-12" />Faith Connect</div>
          <p className="mt-4 max-w-sm">The social app for young Christians. Built as a ministry, free for everyone.</p>
        </div>
        <nav aria-label="Footer" className="grid content-start">{nav.map(([r, t]) => <Link key={r} to={r} className="flex min-h-11 items-center font-semibold hover:text-white hover:underline">{t}</Link>)}<Link to="privacy" className="flex min-h-11 items-center font-semibold hover:text-white hover:underline">Privacy Policy</Link><Link to="terms" className="flex min-h-11 items-center font-semibold hover:text-white hover:underline">Terms of Use</Link></nav>
        <div className="grid content-start gap-3">
          <b className="pt-2 text-white">Find us</b>
          {social.length ? social.map(s => <a key={s.name} className="underline" href={s.url} target="_blank" rel="noopener">{s.name}</a>) : <span><Missing>Instagram and WhatsApp to be added</Missing></span>}
          {config.contactEmail ? <a className="underline" href={`mailto:${config.contactEmail}`}>{config.contactEmail}</a> : <span><Missing>Email address to be added</Missing></span>}
        </div>
      </div>
      <p className="wrap pb-8 text-sm">Bible verses are from the King James Version. The people pictured are illustrations.</p>
    </footer>
  )
}
