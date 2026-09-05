import { useEffect, useRef, useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { dataService } from '../lib/dataService'

const REACTIONS = [
  { key: 'praying', emoji: '🙏', label: 'Praying' },
  { key: 'onFire', emoji: '🔥', label: 'On Fire' },
  { key: 'blessed', emoji: '❤️', label: 'Blessed' },
  { key: 'amen', emoji: '🙌', label: 'Amen' },
]

export default function Feed() {
  const { user } = useAuth()
  const [posts, setPosts] = useState([])
  const [text, setText] = useState('')
  const [verse, setVerse] = useState('')
  const [posting, setPosting] = useState(false)
  const [openVerse, setOpenVerse] = useState(null)
  const unsubRef = useRef(null)

  useEffect(() => {
    dataService.subscribePosts(setPosts).then((unsub) => {
      unsubRef.current = unsub
    })
    return () => unsubRef.current && unsubRef.current()
  }, [])

  async function handlePost(e) {
    e.preventDefault()
    if (!text.trim()) return
    setPosting(true)
    try {
      await dataService.createPost({
        uid: user.uid,
        authorName: user.name,
        text: text.trim(),
        verse: verse.trim(),
      })
      setText('')
      setVerse('')
    } finally {
      setPosting(false)
    }
  }

  async function react(postId, key) {
    await dataService.reactToPost(postId, key, user.uid)
  }

  return (
    <div className="page">
      <h2 className="page-title">Feed</h2>

      <form onSubmit={handlePost} className="card form-card">
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Share what God is doing in your life…"
          rows={3}
        />
        <input
          value={verse}
          onChange={(e) => setVerse(e.target.value)}
          placeholder="Tag a verse (e.g. Psalm 23:1) — optional"
        />
        <button className="btn btn-primary" type="submit" disabled={posting || !text.trim()}>
          {posting ? 'Posting…' : 'Post'}
        </button>
      </form>

      <div className="post-list">
        {posts.map((post) => (
          <article className="card post-card" key={post.id}>
            <div className="post-header">
              <div className="avatar" style={{ background: '#7c5cff' }}>
                {post.authorName?.charAt(0)?.toUpperCase() || '?'}
              </div>
              <div>
                <div className="post-author">{post.authorName}</div>
                <div className="post-time">{timeAgo(post.createdAt)}</div>
              </div>
            </div>
            <p className="post-text">{post.text}</p>
            {post.verse && (
              <button className="verse-chip" onClick={() => setOpenVerse(post.verse)}>
                📖 {post.verse}
              </button>
            )}
            <div className="reaction-row">
              {REACTIONS.map((r) => {
                const active = post.reactedBy?.[user.uid] === r.key
                return (
                  <button
                    key={r.key}
                    className={`reaction-btn ${active ? 'reaction-active' : ''}`}
                    onClick={() => react(post.id, r.key)}
                    title={r.label}
                  >
                    <span>{r.emoji}</span>
                    <span className="reaction-count">{post.reactions?.[r.key] || 0}</span>
                  </button>
                )
              })}
            </div>
          </article>
        ))}
        {!posts.length && <div className="empty-state">No posts yet. Be the first to share!</div>}
      </div>

      {openVerse && (
        <div className="modal-overlay" onClick={() => setOpenVerse(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-eyebrow">Tagged Verse</div>
            <div className="modal-verse-ref">{openVerse}</div>
            <p className="modal-reflection">
              Full scripture lookup connects to a Bible API in a future build — for now, tagged
              references are shown as a quick reference so readers know exactly where to go.
            </p>
            <div className="modal-actions">
              <button className="btn btn-primary" onClick={() => setOpenVerse(null)}>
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
