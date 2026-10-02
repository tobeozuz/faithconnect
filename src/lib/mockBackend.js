// In-memory + localStorage-backed mock backend.
//
// Used automatically whenever Firebase env vars aren't set (see firebase.js),
// so the app is fully usable out of the box. Mirrors the same shape as the
// real Firestore-backed service in firestoreBackend.js — swap happens
// transparently in dataService.js.

const STORAGE_KEY = 'faithconnect_mock_db_v1'
const SESSION_KEY = 'faithconnect_mock_session_v1'

function loadDb() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (raw) return migrateDb(JSON.parse(raw))
  } catch {
    /* ignore */
  }
  return seedDb()
}

// Fills in any new collections for people who already have an older copy of
// the mock DB saved in their browser (from before steps 4-8 were added).
function migrateDb(db) {
  let changed = false
  if (!db.testimonies) {
    db.testimonies = []
    changed = true
  }
  if (!db.conversations) {
    db.conversations = {}
    changed = true
  }
  if (!db.messages) {
    db.messages = {}
    changed = true
  }
  if (!db.liveSessions) {
    db.liveSessions = []
    changed = true
  }
  if (changed) saveDb(db)
  return db
}

function seedDb() {
  const now = Date.now()
  const db = {
    users: {
      'seed-user-1': {
        uid: 'seed-user-1',
        email: 'grace@example.com',
        password: 'password123',
        name: 'Grace Adeyemi',
        bio: 'Following Jesus one day at a time. Lagos 🇳🇬',
        avatarColor: '#7c5cff',
        createdAt: now - 1000 * 60 * 60 * 24 * 10,
        verifiedHost: false,
      },
      'seed-user-2': {
        uid: 'seed-user-2',
        email: 'pastor.daniel@example.com',
        password: 'password123',
        name: 'Pastor Daniel Okafor',
        bio: 'Teaching the Word, one session at a time. Lead Pastor, Rivers of Life.',
        avatarColor: '#3fb27f',
        createdAt: now - 1000 * 60 * 60 * 24 * 30,
        verifiedHost: true,
      },
    },
    posts: [
      {
        id: 'post-1',
        uid: 'seed-user-1',
        authorName: 'Grace Adeyemi',
        text: "Woke up grateful today. God's mercies really are new every morning.",
        verse: 'Lamentations 3:22-23',
        imageUrl: '',
        createdAt: now - 1000 * 60 * 60 * 3,
        reactions: { praying: 2, onFire: 5, blessed: 8, amen: 3 },
        reactedBy: {},
      },
    ],
    prayers: [
      {
        id: 'prayer-1',
        uid: 'seed-user-1',
        authorName: 'Grace Adeyemi',
        anonymous: false,
        text: 'Please pray for my job interview this Friday — asking God for favor.',
        createdAt: now - 1000 * 60 * 60 * 20,
        prayingCount: 4,
        prayedBy: {},
        answered: false,
      },
    ],
    testimonies: [
      {
        id: 'testimony-1',
        uid: 'seed-user-2',
        authorName: 'Pastor Daniel Okafor',
        text: 'Three months ago our church believed God for a new building. This week we signed the papers — debt free. God is faithful!',
        mediaType: 'text',
        mediaUrl: '',
        createdAt: now - 1000 * 60 * 60 * 48,
        encouragedBy: {},
        encouragedCount: 12,
      },
    ],
    conversations: {},
    messages: {},
    liveSessions: [
      {
        id: 'live-1',
        hostUid: 'seed-user-2',
        hostName: 'Pastor Daniel Okafor',
        title: 'Walking in Faith: A Study in Hebrews 11',
        category: 'discovery',
        status: 'scheduled',
        scheduledFor: now + 1000 * 60 * 60 * 24,
        startedAt: null,
        endedAt: null,
        replayUrl: '',
        chat: [],
      },
      {
        id: 'live-2',
        hostUid: 'seed-user-2',
        hostName: 'Pastor Daniel Okafor',
        title: 'Sunday Replay: The Power of Gratitude',
        category: 'discovery',
        status: 'ended',
        scheduledFor: now - 1000 * 60 * 60 * 72,
        startedAt: now - 1000 * 60 * 60 * 72,
        endedAt: now - 1000 * 60 * 60 * 71,
        replayUrl: 'https://www.youtube.com/embed/2vGOm6_8vjw',
        chat: [
          {
            id: 'chatmsg-1',
            uid: 'seed-user-1',
            authorName: 'Grace Adeyemi',
            text: 'This blessed me so much 🙌',
            createdAt: now - 1000 * 60 * 60 * 71,
          },
        ],
      },
    ],
    devotionalOpens: {},
  }
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
  return db
}

function saveDb(db) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

function uid() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

// ---- fake pub/sub so pages can "subscribe" like Firestore onSnapshot ----
const listeners = {
  posts: new Set(),
  prayers: new Set(),
  auth: new Set(),
  testimonies: new Set(),
  conversations: new Set(),
  messages: new Set(),
  liveSessions: new Set(),
}

function notify(key) {
  listeners[key].forEach((cb) => cb())
}

function getSession() {
  try {
    return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null')
  } catch {
    return null
  }
}
function setSession(uidValue) {
  if (uidValue) localStorage.setItem(SESSION_KEY, JSON.stringify(uidValue))
  else localStorage.removeItem(SESSION_KEY)
  notify('auth')
}

export const mockBackend = {
  // ---------- AUTH ----------
  async signUp(email, password, name) {
    const db = loadDb()
    const exists = Object.values(db.users).find((u) => u.email === email)
    if (exists) throw new Error('An account with that email already exists.')
    const id = uid()
    db.users[id] = {
      uid: id,
      email,
      password,
      name,
      bio: '',
      avatarColor: randomColor(),
      createdAt: Date.now(),
    }
    saveDb(db)
    setSession(id)
    return db.users[id]
  },

  async signIn(email, password) {
    const db = loadDb()
    const user = Object.values(db.users).find((u) => u.email === email)
    if (!user || user.password !== password) {
      throw new Error('Invalid email or password.')
    }
    setSession(user.uid)
    return user
  },

  async signOutUser() {
    setSession(null)
  },

  onAuthChange(cb) {
    const handler = () => {
      const session = getSession()
      if (!session) return cb(null)
      const db = loadDb()
      cb(db.users[session] || null)
    }
    listeners.auth.add(handler)
    handler()
    return () => listeners.auth.delete(handler)
  },

  getCurrentUser() {
    const session = getSession()
    if (!session) return null
    const db = loadDb()
    return db.users[session] || null
  },

  // ---------- PROFILE ----------
  async updateProfile(userUid, data) {
    const db = loadDb()
    if (!db.users[userUid]) throw new Error('User not found')
    db.users[userUid] = { ...db.users[userUid], ...data }
    saveDb(db)
    notify('auth')
    // Keep author names on existing posts/prayers roughly in sync
    if (data.name) {
      db.posts.forEach((p) => {
        if (p.uid === userUid) p.authorName = data.name
      })
      db.prayers.forEach((p) => {
        if (p.uid === userUid) p.authorName = data.name
      })
      saveDb(db)
      notify('posts')
      notify('prayers')
    }
    return db.users[userUid]
  },

  getProfile(userUid) {
    const db = loadDb()
    return db.users[userUid] || null
  },

  // ---------- FEED ----------
  subscribePosts(cb) {
    const handler = () => cb(loadDb().posts.slice().sort((a, b) => b.createdAt - a.createdAt))
    listeners.posts.add(handler)
    handler()
    return () => listeners.posts.delete(handler)
  },

  async createPost({ uid: userUid, authorName, text, verse, imageUrl }) {
    const db = loadDb()
    const post = {
      id: uid(),
      uid: userUid,
      authorName,
      text,
      verse: verse || '',
      imageUrl: imageUrl || '',
      createdAt: Date.now(),
      reactions: { praying: 0, onFire: 0, blessed: 0, amen: 0 },
      reactedBy: {},
    }
    db.posts.push(post)
    saveDb(db)
    notify('posts')
    return post
  },

  async reactToPost(postId, reactionType, userUid) {
    const db = loadDb()
    const post = db.posts.find((p) => p.id === postId)
    if (!post) return
    post.reactedBy = post.reactedBy || {}
    const prev = post.reactedBy[userUid]
    if (prev === reactionType) {
      // toggle off
      post.reactions[reactionType] = Math.max(0, (post.reactions[reactionType] || 0) - 1)
      delete post.reactedBy[userUid]
    } else {
      if (prev) post.reactions[prev] = Math.max(0, (post.reactions[prev] || 0) - 1)
      post.reactions[reactionType] = (post.reactions[reactionType] || 0) + 1
      post.reactedBy[userUid] = reactionType
    }
    saveDb(db)
    notify('posts')
  },

  // ---------- PRAYER WALL ----------
  subscribePrayers(cb) {
    const handler = () =>
      cb(loadDb().prayers.slice().sort((a, b) => b.createdAt - a.createdAt))
    listeners.prayers.add(handler)
    handler()
    return () => listeners.prayers.delete(handler)
  },

  async createPrayer({ uid: userUid, authorName, text, anonymous }) {
    const db = loadDb()
    const prayer = {
      id: uid(),
      uid: userUid,
      authorName,
      anonymous: !!anonymous,
      text,
      createdAt: Date.now(),
      prayingCount: 0,
      prayedBy: {},
      answered: false,
    }
    db.prayers.push(prayer)
    saveDb(db)
    notify('prayers')
    return prayer
  },

  async prayForRequest(prayerId, userUid) {
    const db = loadDb()
    const prayer = db.prayers.find((p) => p.id === prayerId)
    if (!prayer) return
    prayer.prayedBy = prayer.prayedBy || {}
    if (prayer.prayedBy[userUid]) return // already prayed
    prayer.prayedBy[userUid] = true
    prayer.prayingCount = (prayer.prayingCount || 0) + 1
    saveDb(db)
    notify('prayers')
  },

  async markAnswered(prayerId) {
    const db = loadDb()
    const prayer = db.prayers.find((p) => p.id === prayerId)
    if (!prayer) return
    prayer.answered = true
    saveDb(db)
    notify('prayers')
  },

  // ---------- DEVOTIONAL STREAK ----------
  recordDevotionalOpen(userUid) {
    const db = loadDb()
    db.devotionalOpens = db.devotionalOpens || {}
    const dates = db.devotionalOpens[userUid] || []
    const today = new Date().toISOString().slice(0, 10)
    if (!dates.includes(today)) {
      dates.push(today)
      db.devotionalOpens[userUid] = dates
      saveDb(db)
    }
    return computeStreak(dates)
  },

  getDevotionalStreak(userUid) {
    const db = loadDb()
    const dates = (db.devotionalOpens && db.devotionalOpens[userUid]) || []
    return computeStreak(dates)
  },

  // ---------- PEOPLE DIRECTORY (for starting DMs) ----------
  listUsers() {
    const db = loadDb()
    return Object.values(db.users).map((u) => ({
      uid: u.uid,
      name: u.name,
      avatarColor: u.avatarColor,
      verifiedHost: !!u.verifiedHost,
    }))
  },

  // ---------- TESTIMONIES ----------
  subscribeTestimonies(cb) {
    const handler = () =>
      cb(loadDb().testimonies.slice().sort((a, b) => b.createdAt - a.createdAt))
    listeners.testimonies.add(handler)
    handler()
    return () => listeners.testimonies.delete(handler)
  },

  async createTestimony({ uid: userUid, authorName, text, mediaType, mediaUrl }) {
    const db = loadDb()
    const testimony = {
      id: uid(),
      uid: userUid,
      authorName,
      text,
      mediaType: mediaType || 'text',
      mediaUrl: mediaUrl || '',
      createdAt: Date.now(),
      encouragedBy: {},
      encouragedCount: 0,
    }
    db.testimonies.push(testimony)
    saveDb(db)
    notify('testimonies')
    return testimony
  },

  async encourageTestimony(testimonyId, userUid) {
    const db = loadDb()
    const t = db.testimonies.find((x) => x.id === testimonyId)
    if (!t) return
    t.encouragedBy = t.encouragedBy || {}
    if (t.encouragedBy[userUid]) return
    t.encouragedBy[userUid] = true
    t.encouragedCount = (t.encouragedCount || 0) + 1
    saveDb(db)
    notify('testimonies')
  },

  // ---------- DIRECT MESSAGES ----------
  subscribeConversations(userUid, cb) {
    const handler = () => {
      const db = loadDb()
      const list = Object.values(db.conversations)
        .filter((c) => c.participantUids.includes(userUid))
        .sort((a, b) => (b.lastMessageAt || 0) - (a.lastMessageAt || 0))
      cb(list)
    }
    listeners.conversations.add(handler)
    handler()
    return () => listeners.conversations.delete(handler)
  },

  async getOrCreateConversation(userAUid, userAName, userBUid, userBName) {
    const db = loadDb()
    const existing = Object.values(db.conversations).find(
      (c) =>
        c.participantUids.length === 2 &&
        c.participantUids.includes(userAUid) &&
        c.participantUids.includes(userBUid)
    )
    if (existing) return existing
    const id = uid()
    const convo = {
      id,
      participantUids: [userAUid, userBUid],
      participantNames: { [userAUid]: userAName, [userBUid]: userBName },
      lastMessage: '',
      lastMessageAt: Date.now(),
    }
    db.conversations[id] = convo
    db.messages[id] = []
    saveDb(db)
    notify('conversations')
    return convo
  },

  subscribeMessages(conversationId, cb) {
    const handler = () => {
      const db = loadDb()
      cb((db.messages[conversationId] || []).slice().sort((a, b) => a.createdAt - b.createdAt))
    }
    listeners.messages.add(handler)
    handler()
    return () => listeners.messages.delete(handler)
  },

  async sendMessage(conversationId, { uid: userUid, authorName, text, isPrayerRequest }) {
    const db = loadDb()
    if (!db.messages[conversationId]) db.messages[conversationId] = []
    const message = {
      id: uid(),
      uid: userUid,
      authorName,
      text,
      isPrayerRequest: !!isPrayerRequest,
      createdAt: Date.now(),
    }
    db.messages[conversationId].push(message)
    if (db.conversations[conversationId]) {
      db.conversations[conversationId].lastMessage = isPrayerRequest ? '🙏 Pray for me' : text
      db.conversations[conversationId].lastMessageAt = message.createdAt
    }
    saveDb(db)
    notify('messages')
    notify('conversations')
    return message
  },

  // ---------- LIVE + DISCOVERY ----------
  subscribeLiveSessions(cb) {
    const handler = () =>
      cb(
        loadDb()
          .liveSessions.slice()
          .sort((a, b) => (b.startedAt || b.scheduledFor || 0) - (a.startedAt || a.scheduledFor || 0))
      )
    listeners.liveSessions.add(handler)
    handler()
    return () => listeners.liveSessions.delete(handler)
  },

  async goLive({ uid: userUid, hostName, title, category }) {
    const db = loadDb()
    const session = {
      id: uid(),
      hostUid: userUid,
      hostName,
      title,
      category: category || 'live', // 'live' = spontaneous, 'discovery' = scheduled teaching
      status: 'live',
      scheduledFor: null,
      startedAt: Date.now(),
      endedAt: null,
      replayUrl: '',
      chat: [],
    }
    db.liveSessions.push(session)
    saveDb(db)
    notify('liveSessions')
    return session
  },

  async scheduleSession({ uid: userUid, hostName, title, scheduledFor }) {
    const db = loadDb()
    const session = {
      id: uid(),
      hostUid: userUid,
      hostName,
      title,
      category: 'discovery',
      status: 'scheduled',
      scheduledFor,
      startedAt: null,
      endedAt: null,
      replayUrl: '',
      chat: [],
    }
    db.liveSessions.push(session)
    saveDb(db)
    notify('liveSessions')
    return session
  },

  async endSession(sessionId) {
    const db = loadDb()
    const session = db.liveSessions.find((s) => s.id === sessionId)
    if (!session) return
    session.status = 'ended'
    session.endedAt = Date.now()
    saveDb(db)
    notify('liveSessions')
  },

  async sendLiveChatMessage(sessionId, { uid: userUid, authorName, text }) {
    const db = loadDb()
    const session = db.liveSessions.find((s) => s.id === sessionId)
    if (!session) return
    session.chat = session.chat || []
    session.chat.push({ id: uid(), uid: userUid, authorName, text, createdAt: Date.now() })
    saveDb(db)
    notify('liveSessions')
  },
}

function computeStreak(dateStrings) {
  if (!dateStrings.length) return 0
  const sorted = [...new Set(dateStrings)].sort()
  let streak = 1
  for (let i = sorted.length - 1; i > 0; i--) {
    const cur = new Date(sorted[i])
    const prev = new Date(sorted[i - 1])
    const diffDays = Math.round((cur - prev) / (1000 * 60 * 60 * 24))
    if (diffDays === 1) streak++
    else break
  }
  // verify the streak actually reaches "today" or "yesterday"
  const last = new Date(sorted[sorted.length - 1])
  const today = new Date(new Date().toISOString().slice(0, 10))
  const gap = Math.round((today - last) / (1000 * 60 * 60 * 24))
  if (gap > 1) return 0
  return streak
}

function randomColor() {
  const colors = ['#7c5cff', '#ff8a5c', '#3fb27f', '#ff5c8a', '#5c9dff', '#e0b12e']
  return colors[Math.floor(Math.random() * colors.length)]
}