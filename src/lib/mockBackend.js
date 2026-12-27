import { firstName, isAdult, newCode } from './age.js'
// In-memory + localStorage-backed mock backend.
//
// Used automatically whenever Firebase env vars aren't set (see firebase.js),
// so the app is fully usable out of the box. Mirrors the same shape as the
// real Firestore-backed service in firestoreBackend.js — swap happens
// transparently in dataService.js.

// Private windows and some embedded previews block localStorage. Fall back to memory.
const memory = {}
const localStorage = {
  getItem(k) {
    try { return window.localStorage.getItem(k) ?? memory[k] ?? null } catch { return memory[k] ?? null }
  },
  setItem(k, v) {
    try { window.localStorage.setItem(k, v); delete memory[k] }
    catch (e) {
      if (e?.name === 'QuotaExceededError') throw new Error('This device is out of space for more posts. Try a smaller photo.')
      memory[k] = v
    }
  },
  removeItem(k) {
    delete memory[k]
    try { window.localStorage.removeItem(k) } catch { /* blocked */ }
  },
}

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
  if (db.users['seed-user-2']?.avatar === 'read') { db.users['seed-user-2'].avatar = 'guitar'; changed = true }
  // Prayer requests now live in the feed.
  if (db.prayers) {
    for (const p of db.prayers) {
      if (p.id === 'prayer-1') continue
      db.posts.push({ id: p.id, uid: p.uid, authorName: p.authorName, kind: 'prayer', anonymous: !!p.anonymous, answered: !!p.answered, text: p.text, verse: '', imageUrl: '', createdAt: p.createdAt, reactions: { praying: p.prayingCount || 0, onFire: 0, blessed: 0, amen: 0 }, reactedBy: Object.fromEntries(Object.keys(p.prayedBy || {}).map((u) => [u, 'praying'])) })
    }
    delete db.prayers
    db.posts.push(...samplePosts(Date.now()))
    changed = true
  }
  // Older copies of the demo data: give the sample people their new faces and
  // drop a replay video that no longer exists.
  const faces = { 'seed-user-1': 'pray', 'seed-user-2': 'guitar' }
  for (const id in faces) {
    if (db.users?.[id] && db.users[id].avatar === undefined) { db.users[id].avatar = faces[id]; changed = true }
  }
  for (const s of db.liveSessions || []) {
    if (s.replayUrl?.includes('2vGOm6_8vjw')) { s.replayUrl = ''; changed = true }
  }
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

function samplePosts(now) {
  const h = 1000 * 60 * 60
  const base = { verse: '', imageUrl: '', reactedBy: {}, anonymous: false, answered: false }
  return [
    { ...base, id: 'post-2', uid: 'seed-user-2', authorName: 'Pastor Daniel Okafor', kind: 'word', text: "You don't need the whole map this week. Take the next faithful step, then look up again.", verse: 'Psalm 119:105', createdAt: now - 7 * h, reactions: { praying: 1, onFire: 9, blessed: 6, amen: 14 } },
    { ...base, id: 'post-3', uid: 'seed-user-1', authorName: 'Grace Adeyemi', kind: 'prayer', text: 'Please pray for my job interview this Friday. Asking God for favour.', createdAt: now - 20 * h, reactions: { praying: 4, onFire: 0, blessed: 1, amen: 3 } },
    { ...base, id: 'post-4', uid: 'seed-user-2', authorName: 'Pastor Daniel Okafor', kind: 'story', text: 'A young man told me he only came to church for the rice. That was two years ago. Last Sunday he led the opening prayer.', createdAt: now - 30 * h, reactions: { praying: 0, onFire: 11, blessed: 17, amen: 8 } },
  ]
}

function seedDb() {
  const now = Date.now()
  const db = {
    users: {
      'seed-user-1': {
        uid: 'seed-user-1',
        name: 'Grace Adeyemi',
        bio: 'Following Jesus one day at a time. Lagos 🇳🇬',
        avatar: 'pray',
        createdAt: now - 1000 * 60 * 60 * 24 * 10,
        verifiedHost: false,
      },
      'seed-user-2': {
        uid: 'seed-user-2',
        name: 'Pastor Daniel Okafor',
        bio: 'Teaching the Word, one session at a time. Lead Pastor, Rivers of Life.',
        avatar: 'guitar',
        createdAt: now - 1000 * 60 * 60 * 24 * 30,
        verifiedHost: true,
      },
    },
    posts: [
      {
        id: 'post-1',
        uid: 'seed-user-1',
        authorName: 'Grace Adeyemi',
        kind: 'thanks',
        text: "Woke up grateful today. God's mercies really are new every morning.",
        verse: 'Lamentations 3:22-23',
        imageUrl: '',
        createdAt: now - 1000 * 60 * 60 * 3,
        reactions: { praying: 2, onFire: 5, blessed: 8, amen: 3 },
        reactedBy: {},
      },
      ...samplePosts(now),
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
        replayUrl: '',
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

function account(db, id) {
  const user = db.users[id]
  if (!user) return null
  const teen = !!db.ages?.[id] && !isAdult(db.ages[id])
  if (teen && !db.guardians?.[id]) return { uid: id, name: firstName(user.name), waiting: Object.keys(db.requests).find((c) => db.requests[c] === id) }
  return { ...user, teen }
}

export const mockBackend = {
  // ---------- AUTH ----------
  // Stands in for Google in the preview. Nothing leaves this device.
  async signInPreview(name, joining) {
    const db = loadDb()
    let user = Object.values(db.users).find((u) => u.preview && u.name === name)
    if (!user) {
      const id = uid()
      const adult = !joining || isAdult(joining.adultOn)
      user = { uid: id, preview: true, name, bio: '', avatar: '', photo: '', church: '', dm: adult, createdAt: Date.now() }
      db.users[id] = user
      if (!adult) {
        db.ages = { ...db.ages, [id]: joining.adultOn }
        db.requests = { ...db.requests, [newCode()]: id }
      }
      saveDb(db)
    }
    setSession(user.uid)
    return account(db, user.uid)
  },

  async currentAccount() {
    return account(loadDb(), getSession())
  },

  watchApproval(userUid, cb) {
    cb(!!loadDb().guardians?.[userUid])
    return () => {}
  },

  async parentSignIn() {},

  async parentLook(code) {
    const db = loadDb()
    const id = db.requests?.[code]
    if (!id || !db.users[id]) return { state: 'gone' }
    return { state: db.guardians?.[id] ? 'approved' : 'open', name: firstName(db.users[id].name), uid: id }
  },

  async parentApprove(code) {
    const db = loadDb()
    db.guardians = { ...db.guardians, [db.requests[code]]: true }
    saveDb(db)
  },

  async parentWithdraw(code) {
    const db = loadDb()
    delete db.guardians[db.requests[code]]
    saveDb(db)
  },

  async deleteAccount(userUid) {
    const db = loadDb()
    const owners = db.postOwners || {}
    db.posts = db.posts.filter((p) => p.uid !== userUid && owners[p.id] !== userUid)
    db.testimonies = db.testimonies.filter((t) => t.uid !== userUid)
    db.liveSessions = db.liveSessions.filter((x) => x.hostUid !== userUid)
    db.postOwners = Object.fromEntries(Object.entries(owners).filter(([, u]) => u !== userUid))
    delete db.users[userUid]
    if (db.ages) delete db.ages[userUid]
    if (db.guardians) delete db.guardians[userUid]
    db.requests = Object.fromEntries(Object.entries(db.requests || {}).filter(([, u]) => u !== userUid))
    if (db.devotionalOpens) delete db.devotionalOpens[userUid]
    saveDb(db)
    setSession(null)
  },

  async signOutUser() {
    setSession(null)
  },

  onAuthChange(cb) {
    const handler = () => {
      const session = getSession()
      if (!session) return cb(null)
      const db = loadDb()
      cb(account(db, session))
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
        if (p.uid === userUid && !p.anonymous) p.authorName = data.name
      })
      saveDb(db)
      notify('posts')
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

  async createPost({ uid: userUid, authorName, kind, anonymous, text, verse, imageUrl }) {
    const db = loadDb()
    const post = {
      id: uid(),
      uid: anonymous ? '' : userUid,
      authorName: anonymous ? 'Anonymous' : authorName,
      kind: kind || 'word',
      anonymous: !!anonymous,
      answered: false,
      text,
      verse: verse || '',
      imageUrl: imageUrl || '',
      createdAt: Date.now(),
      reactions: { praying: 0, onFire: 0, blessed: 0, amen: 0 },
      reactedBy: {},
    }
    db.posts.push(post)
    if (anonymous) db.postOwners = { ...db.postOwners, [post.id]: userUid }
    saveDb(db)
    notify('posts')
    return post
  },

  // Which anonymous prayers this person wrote. Nobody else can ask.
  async myAnonymousPosts(userUid) {
    return Object.entries(loadDb().postOwners || {}).filter(([, u]) => u === userUid).map(([id]) => id)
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

  async markAnswered(postId) {
    const db = loadDb()
    const post = db.posts.find((p) => p.id === postId)
    if (!post) return
    post.answered = true
    saveDb(db)
    notify('posts')
  },

  async deletePost(postId) {
    const db = loadDb()
    db.posts = db.posts.filter((p) => p.id !== postId)
    saveDb(db)
    notify('posts')
  },

  async reportPost(postId, userUid) {
    const db = loadDb()
    db.reports = [...(db.reports || []), { postId, by: userUid, createdAt: Date.now() }]
    saveDb(db)
  },

  // ---------- DEVOTIONAL STREAK ----------
  recordDevotionalOpen(userUid) {
    const db = loadDb()
    db.devotionalOpens = db.devotionalOpens || {}
    const dates = db.devotionalOpens[userUid] || []
    const today = localDay()
    if (!dates.includes(today)) {
      dates.push(today)
      db.devotionalOpens[userUid] = dates
      saveDb(db)
    }
    return { streak: computeStreak(dates), dates }
  },

  // ---------- PEOPLE DIRECTORY (for starting DMs) ----------
  listUsers() {
    const db = loadDb()
    return Object.values(db.users).map((u) => ({
      uid: u.uid,
      name: u.name,
      avatar: u.avatar || '',
      photo: u.photo || '',
      verifiedHost: !!u.verifiedHost,
      dm: u.dm !== false,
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

  async startSession(sessionId) {
    const db = loadDb()
    const session = db.liveSessions.find((s) => s.id === sessionId)
    if (!session) return
    session.status = 'live'
    session.startedAt = Date.now()
    saveDb(db)
    notify('liveSessions')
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

// The day where the person is, not the day in London.
function localDay() {
  return new Date().toLocaleDateString('en-CA')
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
  const today = new Date(localDay())
  const gap = Math.round((today - last) / (1000 * 60 * 60 * 24))
  if (gap > 1) return 0
  return streak
}

