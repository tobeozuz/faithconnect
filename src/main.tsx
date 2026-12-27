import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import { applyTheme, loadTheme } from './lib/theme'
import { useRoute, type AppRoute, type SiteRoute } from './router'
import { Header, Footer } from './components/Layout'
import { App } from './app/App'
import { About } from './pages/About'
import { Curious } from './pages/Curious'
import { Rise } from './pages/Rise'
import { Privacy, Terms } from './pages/Legal'
import { Parent } from './pages/Parent'
import { Join } from './pages/Join'

applyTheme(loadTheme())
const pages: Record<SiteRoute, () => React.ReactNode> = { about: About, curious: Curious, rise: Rise, join: Join, privacy: Privacy, terms: Terms, parent: Parent }

function Site() {
  const route = useRoute()
  if (route in pages) {
    const Page = pages[route as SiteRoute]
    return <><Header route={route} /><main tabIndex={-1} className="outline-none"><Page /></main><Footer /></>
  }
  return <main tabIndex={-1} className="outline-none"><App route={route as AppRoute} /></main>
}
createRoot(document.getElementById('root')!).render(<StrictMode><Site /></StrictMode>)
