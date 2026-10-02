import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useEffect, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { getTodaysDevotional } from '../data/verses'

const MORE_LINKS = [
  { to: '/testimonies', icon: '✨', label: 'Testimonies' },
  { to: '/messages', icon: '💬', label: 'Messages' },
  { to: '/media', icon: '🎵', label: 'Music & Movies' },
  { to: '/live', icon: '📡', label: 'Live & Discovery' },
  { to: '/giving', icon: '🤲', label: 'Giving' },
]

export default function AppLayout() {
  const { user, signOutUser } = useAuth()
  const navigate = useNavigate()
  const [showDevotionalModal, setShowDevotionalModal] = useState(false)
  const [showMore, setShowMore] = useState(false)

  useEffect(() => {
    const dismissedToday = sessionStorage.getItem('fc_devotional_seen')
    if (!dismissedToday) setShowDevotionalModal(true)
  }, [])

  function dismissModal() {
    sessionStorage.setItem('fc_devotional_seen', '1')
    setShowDevotionalModal(false)
  }

  async function handleLogout() {
    await signOutUser()
    navigate('/login')
  }

  const devotional = getTodaysDevotional()

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand">
          <span className="brand-mark">✝</span> Faith Connect
        </div>
        <button className="icon-btn" onClick={handleLogout} title="Log out">
          ⎋
        </button>
      </header>

      <main className="app-content">
        <Outlet />
      </main>

      <nav className="bottom-nav">
        <NavLink to="/" end className="nav-item">
          <span className="nav-icon">🏠</span>
          <span>Feed</span>
        </NavLink>
        <NavLink to="/prayer-wall" className="nav-item">
          <span className="nav-icon">🙏</span>
          <span>Prayer</span>
        </NavLink>
        <NavLink to="/devotional" className="nav-item">
          <span className="nav-icon">📖</span>
          <span>Today</span>
        </NavLink>
        <button className="nav-item nav-item-button" onClick={() => setShowMore(true)}>
          <span className="nav-icon">☰</span>
          <span>More</span>
        </button>
        <NavLink to="/profile" className="nav-item">
          <span className="nav-icon">👤</span>
          <span>{user?.name?.split(' ')[0] || 'Profile'}</span>
        </NavLink>
      </nav>

      {showMore && (
        <div className="modal-overlay" onClick={() => setShowMore(false)}>
          <div className="modal-card more-sheet" onClick={(e) => e.stopPropagation()}>
            <div className="modal-eyebrow">More</div>
            <div className="more-links">
              {MORE_LINKS.map((link) => (
                <button
                  key={link.to}
                  className="more-link-row"
                  onClick={() => {
                    setShowMore(false)
                    navigate(link.to)
                  }}
                >
                  <span className="nav-icon">{link.icon}</span>
                  <span>{link.label}</span>
                  <span className="more-link-arrow">→</span>
                </button>
              ))}
            </div>
            <button className="btn btn-secondary btn-block" onClick={() => setShowMore(false)}>
              Close
            </button>
          </div>
        </div>
      )}

      {showDevotionalModal && (
        <div className="modal-overlay" onClick={dismissModal}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-eyebrow">Verse of the Day</div>
            <div className="modal-verse-ref">{devotional.verse}</div>
            <p className="modal-verse-text">{devotional.text}</p>
            <p className="modal-reflection">{devotional.reflection}</p>
            <div className="modal-actions">
              <button className="btn btn-secondary" onClick={dismissModal}>
                Close
              </button>
              <button
                className="btn btn-primary"
                onClick={() => {
                  dismissModal()
                  navigate('/devotional')
                }}
              >
                Open Today
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}