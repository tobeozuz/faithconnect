import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dataService } from '../lib/dataService'

export default function PrayerWall() {
  const { user } = useAuth()
  const [prayers, setPrayers] = useState([])
  const [text, setText] = useState('')
  const [anonymous, setAnonymous] = useState(false)
  const [posting, setPosting] = useState(false)
  const unsubRef = useRef(null)

  useEffect(() => {
    dataService.subscribePrayers(setPrayers).then((unsub) => {
      unsubRef.current = unsub
    })
    return () => unsubRef.current && unsubRef.current()
  }, [])

  async function handlePost(e) {
    e.preventDefault()
    if (!text.trim()) return
    setPosting(true)
    try {
      await dataService.createPrayer({
        uid: user.uid,
        authorName: user.name,
        text: text.trim(),
        anonymous,
      })
      setText('')
      setAnonymous(false)
    } finally {
      setPosting(false)
    }
  }

  async function handlePray(id) {
    await dataService.prayForRequest(id, user.uid)
  }

  async function handleAnswered(id) {
    await dataService.markAnswered(id)
  }

  const active = prayers.filter((p) => !p.answered)
  const answered = prayers.filter((p) => p.answered)

  return (
    <div className="page">
      <h2 className="page-title">Prayer Wall</h2>

      <form onSubmit={handlePost} className="card form-card">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="What would you like the community to pray about?"
          rows={3}
        />
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={anonymous}
            onChange={(e) => setAnonymous(e.target.checked)}
          />
          Post anonymously
        </label>
        <button className="btn btn-primary" type="submit" disabled={posting || !text.trim()}>
          {posting ? 'Posting…' : 'Post Prayer Request'}
        </button>
      </form>

      <div className="post-list">
        {active.map((p) => (
          <article className="card prayer-card" key={p.id}>
            <div className="post-header">
              <div className="avatar" style={{ background: '#3fb27f' }}>
                {p.anonymous ? '🙏' : p.authorName?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div>
                <div className="post-author">{p.anonymous ? 'Anonymous' : p.authorName}</div>
                <div className="post-time">{timeAgo(p.createdAt)}</div>
              </div>
            </div>
            <p className="post-text">{p.text}</p>
            <div className="prayer-actions">
              <button
                className={`btn btn-secondary ${p.prayedBy?.[user.uid] ? 'btn-active' : ''}`}
                onClick={() => handlePray(p.id)}
              >
                🙏 Praying ({p.prayingCount || 0})
              </button>
              {p.uid === user.uid && (
                <button className="btn btn-ghost" onClick={() => handleAnswered(p.id)}>
                  Mark Answered ✅
                </button>
              )}
            </div>
          </article>
        ))}
        {!active.length && <div className="empty-state">No active prayer requests right now.</div>}

        {answered.length > 0 && (
          <>
            <h3 className="section-heading">Answered Prayers 🎉</h3>
            {answered.map((p) => (
              <article className="card prayer-card prayer-answered" key={p.id}>
                <div className="post-header">
                  <div className="avatar" style={{ background: '#e0b12e' }}>
                    ✅
                  </div>
                  <div>
                    <div className="post-author">{p.anonymous ? 'Anonymous' : p.authorName}</div>
                    <div className="post-time">{timeAgo(p.createdAt)}</div>
                  </div>
                </div>
                <p className="post-text">{p.text}</p>
                <div className="answered-badge">Answered — praise God! 🎉</div>
              </article>
            ))}
          </>
        )}
      </div>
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
