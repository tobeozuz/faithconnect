import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dataService } from '../lib/dataService'

export default function Testimonies() {
  const { user } = useAuth()
  const [testimonies, setTestimonies] = useState([])
  const [text, setText] = useState('')
  const [posting, setPosting] = useState(false)
  const [shareCard, setShareCard] = useState(null)
  const unsubRef = useRef(null)

  useEffect(() => {
    dataService.subscribeTestimonies(setTestimonies).then((unsub) => {
      unsubRef.current = unsub
    })
    return () => unsubRef.current && unsubRef.current()
  }, [])

  async function handlePost(e) {
    e.preventDefault()
    if (!text.trim()) return
    setPosting(true)
    try {
      await dataService.createTestimony({
        uid: user.uid,
        authorName: user.name,
        text: text.trim(),
        mediaType: 'text',
      })
      setText('')
    } finally {
      setPosting(false)
    }
  }

  async function handleEncourage(id) {
    await dataService.encourageTestimony(id, user.uid)
  }

  return (
    <div className="page">
      <h2 className="page-title">Testimonies</h2>
      <p className="muted" style={{ marginTop: -10, marginBottom: 14 }}>
        What has God done? Share it — this is often the most powerful thing a seeker will read.
      </p>

      <form onSubmit={handlePost} className="card form-card">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Tell us what God has done in your life…"
          rows={3}
        />
        <button className="btn btn-primary" type="submit" disabled={posting || !text.trim()}>
          {posting ? 'Sharing…' : 'Share Testimony'}
        </button>
      </form>

      <div className="post-list">
        {testimonies.map((t) => (
          <article className="card testimony-card" key={t.id}>
            <div className="post-header">
              <div className="avatar" style={{ background: '#e0b12e' }}>
                {t.authorName?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div>
                <div className="post-author">{t.authorName}</div>
                <div className="post-time">{timeAgo(t.createdAt)}</div>
              </div>
            </div>
            <p className="post-text">{t.text}</p>
            <div className="testimony-actions">
              <button
                className={`btn btn-secondary ${t.encouragedBy?.[user.uid] ? 'btn-active' : ''}`}
                onClick={() => handleEncourage(t.id)}
              >
                🙌 Amen ({t.encouragedCount || 0})
              </button>
              <button className="btn btn-ghost" onClick={() => setShareCard(t)}>
                📤 Shareable card
              </button>
            </div>
          </article>
        ))}
        {!testimonies.length && (
          <div className="empty-state">No testimonies yet. Be the first to share what God has done!</div>
        )}
      </div>

      {shareCard && (
        <div className="modal-overlay" onClick={() => setShareCard(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="share-card-preview">
              <div className="share-card-eyebrow">Testimony — Faith Connect</div>
              <p className="share-card-text">"{shareCard.text}"</p>
              <div className="share-card-author">— {shareCard.authorName}</div>
            </div>
            <p className="muted" style={{ marginTop: 14 }}>
              Image export for posting outside the app (Instagram, WhatsApp Status) is a
              follow-up build — for now, screenshot this card to share.
            </p>
            <div className="modal-actions">
              <button className="btn btn-primary" onClick={() => setShareCard(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function timeAgo(ts) {
  if (!ts) return 'just now'
  const date = ts.toDate ? ts.toDate() : new Date(ts)
  const seconds = Math.floor((Date.now() - date.getTime()) / 1000)
  if (seconds < 60) return 'just now'
  const minutes = Math.floor(seconds / 60)
  if (minutes < 60) return `${minutes}m ago`
  const hours = Math.floor(minutes / 60)
  if (hours < 24) return `${hours}h ago`
  const days = Math.floor(hours / 24)
  return `${days}d ago`
}