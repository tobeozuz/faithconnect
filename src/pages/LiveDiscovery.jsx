import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { dataService } from '../lib/dataService'

export default function LiveDiscovery() {
  const { sessionId } = useParams()
  if (sessionId) return <SessionRoom sessionId={sessionId} />
  return <LiveDiscoveryHome />
}

function LiveDiscoveryHome() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [tab, setTab] = useState('discovery')
  const [sessions, setSessions] = useState([])
  const [showGoLive, setShowGoLive] = useState(false)
  const [showSchedule, setShowSchedule] = useState(false)
  const unsubRef = useRef(null)

  useEffect(() => {
    dataService.subscribeLiveSessions(setSessions).then((unsub) => {
      unsubRef.current = unsub
    })
    return () => unsubRef.current && unsubRef.current()
  }, [])

  const discoverySessions = sessions.filter((s) => s.category === 'discovery')
  const liveSessions = sessions.filter((s) => s.category === 'live' || s.category === undefined)

  return (
    <div className="page">
      <h2 className="page-title">Live &amp; Discovery</h2>

      <div className="segmented-control">
        <button
          className={`segmented-btn ${tab === 'discovery' ? 'segmented-active' : ''}`}
          onClick={() => setTab('discovery')}
        >
          📚 Discovery
        </button>
        <button
          className={`segmented-btn ${tab === 'live' ? 'segmented-active' : ''}`}
          onClick={() => setTab('live')}
        >
          📡 Live
        </button>
      </div>

      {tab === 'discovery' ? (
        <>
          <p className="muted" style={{ margin: '14px 0' }}>
            Curated Bible teaching from verified hosts — pastors, teachers, and ministries.
          </p>
          <button className="btn btn-secondary btn-block" onClick={() => setShowSchedule(true)}>
            + Schedule a teaching session
          </button>
          <div className="post-list" style={{ marginTop: 14 }}>
            {discoverySessions.map((s) => (
              <SessionCard key={s.id} session={s} onOpen={() => navigate(`/live/${s.id}`)} />
            ))}
            {!discoverySessions.length && (
              <div className="empty-state">No teaching sessions scheduled yet.</div>
            )}
          </div>
        </>
      ) : (
        <>
          <p className="muted" style={{ margin: '14px 0' }}>
            Spontaneous worship, testimony, or hangout — anyone you follow can go live.
          </p>
          <button className="btn btn-primary btn-block" onClick={() => setShowGoLive(true)}>
            🔴 Go Live
          </button>
          <div className="post-list" style={{ marginTop: 14 }}>
            {liveSessions.map((s) => (
              <SessionCard key={s.id} session={s} onOpen={() => navigate(`/live/${s.id}`)} />
            ))}
            {!liveSessions.length && <div className="empty-state">No one is live right now.</div>}
          </div>
        </>
      )}

      {showGoLive && (
        <GoLiveModal
          user={user}
          onClose={() => setShowGoLive(false)}
          onStarted={(session) => {
            setShowGoLive(false)
            navigate(`/live/${session.id}`)
          }}
        />
      )}
      {showSchedule && (
        <ScheduleModal user={user} onClose={() => setShowSchedule(false)} />
      )}
    </div>
  )
}

function SessionCard({ session, onOpen }) {
  const isLive = session.status === 'live'
  const isScheduled = session.status === 'scheduled'
  return (
    <button className="card session-card" onClick={onOpen}>
      <div className="post-header">
        <div className="avatar" style={{ background: '#d84545' }}>
          {session.hostName?.charAt(0)?.toUpperCase() || '?'}
        </div>
        <div style={{ flex: 1 }}>
          <div className="post-author">{session.hostName}</div>
          <div className="muted">{session.title}</div>
        </div>
        {isLive && <span className="live-badge">● LIVE</span>}
        {isScheduled && <span className="scheduled-badge">Scheduled</span>}
        {session.status === 'ended' && <span className="replay-badge">Replay</span>}
      </div>
      {isScheduled && session.scheduledFor && (
        <div className="muted">{new Date(session.scheduledFor).toLocaleString()}</div>
      )}
    </button>
  )
}

function GoLiveModal({ user, onClose, onStarted }) {
  const [title, setTitle] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleGoLive(e) {
    e.preventDefault()
    setBusy(true)
    try {
      const session = await dataService.goLive({
        uid: user.uid,
        hostName: user.name,
        title: title.trim() || `${user.name}'s Live Session`,
        category: 'live',
      })
      onStarted(session)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-eyebrow">Go Live</div>
        <form onSubmit={handleGoLive} className="form-card">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="What's this session about?"
          />
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? 'Starting…' : '🔴 Start Live Session'}
          </button>
          <button type="button" className="btn btn-secondary btn-block" onClick={onClose}>
            Cancel
          </button>
        </form>
      </div>
    </div>
  )
}

function ScheduleModal({ user, onClose }) {
  const [title, setTitle] = useState('')
  const [when, setWhen] = useState('')
  const [busy, setBusy] = useState(false)

  async function handleSchedule(e) {
    e.preventDefault()
    if (!title.trim() || !when) return
    setBusy(true)
    try {
      await dataService.scheduleSession({
        uid: user.uid,
        hostName: user.name,
        title: title.trim(),
        scheduledFor: new Date(when).getTime(),
      })
      onClose()
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <div className="modal-eyebrow">Schedule a Teaching Session</div>
        <form onSubmit={handleSchedule} className="form-card">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Session title"
            required
          />
          <input
            type="datetime-local"
            value={when}
            onChange={(e) => setWhen(e.target.value)}
            required
          />
          <button className="btn btn-primary btn-block" type="submit" disabled={busy}>
            {busy ? 'Scheduling…' : 'Schedule'}
          </button>
          <button type="button" className="btn btn-secondary btn-block" onClick={onClose}>
            Cancel
          </button>
        </form>
      </div>
    </div>
  )
}

function SessionRoom({ sessionId }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [sessions, setSessions] = useState([])
  const [chatText, setChatText] = useState('')
  const unsubRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    dataService.subscribeLiveSessions(setSessions).then((unsub) => {
      unsubRef.current = unsub
    })
    return () => unsubRef.current && unsubRef.current()
  }, [])

  const session = sessions.find((s) => s.id === sessionId)

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [session?.chat?.length])

  if (!session) {
    return (
      <div className="page">
        <button className="icon-btn-light" onClick={() => navigate('/live')}>
          ← Back
        </button>
        <div className="empty-state">Session not found.</div>
      </div>
    )
  }

  const isHost = session.hostUid === user.uid
  const isLive = session.status === 'live'

  async function sendChat(e) {
    e.preventDefault()
    if (!chatText.trim()) return
    await dataService.sendLiveChatMessage(sessionId, {
      uid: user.uid,
      authorName: user.name,
      text: chatText.trim(),
    })
    setChatText('')
  }

  async function handleEnd() {
    await dataService.endSession(sessionId)
  }

  return (
    <div className="page chat-page">
      <div className="page-header-row">
        <button className="icon-btn-light" onClick={() => navigate('/live')}>
          ←
        </button>
        <h2 className="page-title" style={{ marginBottom: 0 }}>
          {session.title}
        </h2>
      </div>

      <div className="video-stage">
        {session.replayUrl ? (
          <iframe
            src={session.replayUrl}
            title={session.title}
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
            allowFullScreen
          />
        ) : (
          <div className="video-placeholder">
            {isLive ? (
              <>
                <span className="live-badge">● LIVE</span>
                <p>Video streaming connects to a provider (e.g. Mux, Agora, LiveKit) in a future build.</p>
                <p className="muted">Chat below is fully live right now.</p>
              </>
            ) : (
              <p className="muted">
                {session.status === 'scheduled'
                  ? `Starts ${new Date(session.scheduledFor).toLocaleString()}`
                  : 'This session has ended.'}
              </p>
            )}
          </div>
        )}
      </div>

      <div className="post-header" style={{ padding: '0 16px' }}>
        <div className="avatar" style={{ background: '#d84545' }}>
          {session.hostName?.charAt(0)?.toUpperCase()}
        </div>
        <div style={{ flex: 1 }}>
          <div className="post-author">{session.hostName}</div>
          <div className="muted">
            {session.status === 'ended'
              ? 'Ended'
              : session.status === 'scheduled'
                ? 'Scheduled'
                : session.category === 'discovery'
                  ? 'Discovery — Live'
                  : 'Live'}
          </div>
        </div>
        {isHost && isLive && (
          <button className="btn btn-ghost" onClick={handleEnd}>
            End Session
          </button>
        )}
      </div>

      <div className="chat-scroll chat-scroll-live">
        {(session.chat || []).map((m, idx) => (
          <div key={m.id || idx} className="chat-bubble-row">
            <div className="chat-bubble">
              <strong>{m.authorName}: </strong>
              {m.text}
            </div>
          </div>
        ))}
        {!session.chat?.length && <div className="empty-state">No chat messages yet.</div>}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input-row" onSubmit={sendChat}>
        <input
          value={chatText}
          onChange={(e) => setChatText(e.target.value)}
          placeholder="Say something…"
        />
        <button className="btn btn-primary" type="submit" disabled={!chatText.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}