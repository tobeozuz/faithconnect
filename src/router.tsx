import { useEffect, useState, type AnchorHTMLAttributes, type MouseEvent } from 'react'
import { flushSync } from 'react-dom'

declare const __HASH_ROUTES__: boolean
const hash = __HASH_ROUTES__

export type AppRoute = 'home' | 'churches' | 'chats' | 'movies' | 'settings' | 'live' | 'give' | 'testimonies' | 'verse' | 'streak'
export type SiteRoute = 'about' | 'curious' | 'rise' | 'join' | 'privacy' | 'terms' | 'parent'
export type Route = AppRoute | SiteRoute
const titles: Record<Route, string> = {
  home: 'Faith Connect: the social app for young Christians',
  churches: 'Churches | Faith Connect',
  chats: 'Chats | Faith Connect',
  movies: 'Watch a Christian movie | Faith Connect',
  settings: 'Settings | Faith Connect',
  live: 'Live | Faith Connect',
  give: 'Give | Faith Connect',
  testimonies: 'Testimonies | Faith Connect',
  verse: 'Verse of the day | Faith Connect',
  streak: 'My daily streak | Faith Connect',
  about: 'About Faith Connect',
  curious: 'Just curious? | Faith Connect',
  rise: 'Rise: original music and film | Faith Connect',
  join: 'Get involved | Faith Connect',
  privacy: 'Privacy Policy | Faith Connect',
  terms: 'Terms of Use | Faith Connect',
  parent: 'For parents and guardians | Faith Connect',
}
/** Addresses from the first version of the app, so old links keep working. */
const moved: Record<string, Route> = { app: 'home', login: 'home', signup: 'home', inside: 'about', 'prayer-wall': 'home', 'app-prayer': 'home', devotional: 'verse', 'app-today': 'verse', 'app-testimonies': 'testimonies', messages: 'chats', 'app-messages': 'chats', media: 'movies', 'app-media': 'movies', 'app-live': 'live', giving: 'give', profile: 'settings', 'app-profile': 'settings' }
const isRoute = (s: string): s is Route => s in titles

const read = (): Route => {
  const s = hash ? location.hash.slice(1) : location.pathname.replace(/^\/|\/$/g, '')
  return isRoute(s) ? s : moved[s.split('/')[0]] ?? 'home'
}
export const hrefFor = (r: Route) => (hash ? `#${r}` : r === 'home' ? '/' : `/${r}`)

let pendingSection: string | undefined
let lastSection: string | undefined
/** For pages that open on a particular tab: which one the clicked link asked for. */
export const takeSection = () => lastSection

export function useRoute() {
  const [route, setRoute] = useState<Route>(read)
  useEffect(() => {
    const land = () => {
      const target = pendingSection && document.getElementById(pendingSection)
      pendingSection = undefined
      if (target) target.scrollIntoView({ block: 'start' })
      else window.scrollTo(0, 0)
      document.querySelector<HTMLElement>('main')?.focus({ preventScroll: true })
    }
    const go = () => {
      if (!pendingSection) lastSection = undefined
      const next = read()
      const apply = () => { flushSync(() => setRoute(next)); land() }
      if (document.startViewTransition) document.startViewTransition(apply)
      else apply()
    }
    const ev = hash ? 'hashchange' : 'popstate'
    addEventListener(ev, go)
    return () => removeEventListener(ev, go)
  }, [])
  useEffect(() => { document.title = titles[route] }, [route])
  return route
}

type LinkProps = AnchorHTMLAttributes<HTMLAnchorElement> & { to: Route; section?: string }
export function Link({ to, section, onClick, ...rest }: LinkProps) {
  const click = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.button) return
    e.preventDefault()
    pendingSection = lastSection = section
    if (hash) {
      if (location.hash === hrefFor(to)) dispatchEvent(new Event('hashchange'))
      else location.hash = to
    } else {
      history.pushState(null, '', hrefFor(to))
      dispatchEvent(new Event('popstate'))
    }
  }
  return <a href={hrefFor(to)} onClick={click} {...rest} />
}

export function go(to: Route) {
  if (hash) location.hash = to
  else { history.pushState(null, '', hrefFor(to)); dispatchEvent(new Event('popstate')) }
}
