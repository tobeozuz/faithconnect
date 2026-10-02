import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { dataService } from '../lib/dataService'

export default function Messages() {
  const { conversationId } = useParams()
  if (conversationId) return <ChatThread conversationId={conversationId} />
  return <ConversationList />
}

function ConversationList() {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [conversations, setConversations] = useState([])
  const [people, setPeople] = useState([])
  const [showPicker, setShowPicker] = useState(false)
  const unsubRef = useRef(null)

  useEffect(() => {
    dataService.subscribeConversations(user.uid, setConversations).then((unsub) => {
      unsubRef.current = unsub
    })
    return () => unsubRef.current && unsubRef.current()
  }, [user.uid])

  async function openPicker() {
    const all = await dataService.listUsers()
    setPeople(all.filter((p) => p.uid !== user.uid))
    setShowPicker(true)
  }

  async function startConversation(person) {
    const convo = await dataService.getOrCreateConversation(
      user.uid,
      user.name,
      person.uid,
      person.name
    )
    setShowPicker(false)
    navigate(`/messages/${convo.id}`)
  }

  return (
    <div className="page">
      <div className="page-header-row">
        <h2 className="page-title" style={{ marginBottom: 0 }}>
          Messages
        </h2>
        <button className="btn btn-primary btn-sm" onClick={openPicker}>
          + New
        </button>
      </div>

      <div className="post-list" style={{ marginTop: 14 }}>
        {conversations.map((c) => {
          const otherUid = c.participantUids.find((id) => id !== user.uid)
          const otherName = c.participantNames?.[otherUid] || 'Unknown'
          return (
            <button
              key={c.id}
              className="card conversation-row"
              onClick={() => navigate(`/messages/${c.id}`)}
            >
              <div className="avatar" style={{ background: '#5c9dff' }}>
                {otherName.charAt(0).toUpperCase()}
              </div>
              <div className="conversation-info">
                <div className="post-author">{otherName}</div>
                <div className="muted conversation-preview">{c.lastMessage || 'Say hello 👋'}</div>
              </div>
            </button>
          )
        })}
        {!conversations.length && (
          <div className="empty-state">No conversations yet. Tap "+ New" to message someone.</div>
        )}
      </div>

      {showPicker && (
        <div className="modal-overlay" onClick={() => setShowPicker(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-eyebrow">Start a conversation</div>
            <div className="people-list">
              {people.map((p) => (
                <button key={p.uid} className="person-row" onClick={() => startConversation(p)}>
                  <div className="avatar" style={{ background: p.avatarColor || '#5c9dff' }}>
                    {p.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div className="post-author">{p.name}</div>
                    {p.verifiedHost && <div className="muted">Verified host</div>}
                  </div>
                </button>
              ))}
              {!people.length && <div className="empty-state">No one else has joined yet.</div>}
            </div>
            <div className="modal-actions">
              <button className="btn btn-secondary btn-block" onClick={() => setShowPicker(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function ChatThread({ conversationId }) {
  const { user } = useAuth()
  const navigate = useNavigate()
  const [messages, setMessages] = useState([])
  const [text, setText] = useState('')
  const unsubRef = useRef(null)
  const bottomRef = useRef(null)

  useEffect(() => {
    dataService.subscribeMessages(conversationId, setMessages).then((unsub) => {
      unsubRef.current = unsub
    })
    return () => unsubRef.current && unsubRef.current()
  }, [conversationId])

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [messages])

  async function send(e, isPrayerRequest = false) {
    e?.preventDefault()
    const value = isPrayerRequest ? 'Pray for me 🙏' : text
    if (!value.trim()) return
    await dataService.sendMessage(conversationId, {
      uid: user.uid,
      authorName: user.name,
      text: value.trim(),
      isPrayerRequest,
    })
    if (!isPrayerRequest) setText('')
  }

  return (
    <div className="page chat-page">
      <div className="page-header-row">
        <button className="icon-btn-light" onClick={() => navigate('/messages')}>
          ←
        </button>
        <h2 className="page-title" style={{ marginBottom: 0 }}>
          Chat
        </h2>
      </div>

      <div className="chat-scroll">
        {messages.map((m) => (
          <div
            key={m.id}
            className={`chat-bubble-row ${m.uid === user.uid ? 'chat-bubble-row-me' : ''}`}
          >
            <div className={`chat-bubble ${m.uid === user.uid ? 'chat-bubble-me' : ''} ${m.isPrayerRequest ? 'chat-bubble-prayer' : ''}`}>
              {m.isPrayerRequest && <span className="chat-prayer-tag">🙏 Prayer request</span>}
              {m.text}
            </div>
          </div>
        ))}
        {!messages.length && <div className="empty-state">Say hello 👋</div>}
        <div ref={bottomRef} />
      </div>

      <form className="chat-input-row" onSubmit={send}>
        <button type="button" className="btn btn-secondary chat-pray-btn" onClick={() => send(null, true)}>
          🙏
        </button>
        <input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="Type a message…"
        />
        <button className="btn btn-primary" type="submit" disabled={!text.trim()}>
          Send
        </button>
      </form>
    </div>
  )
}