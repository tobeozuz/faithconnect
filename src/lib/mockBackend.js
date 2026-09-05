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
    if (raw) return JSON.parse(raw)
  } catch {
    /* ignore */
  }
  return seedDb()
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
const listeners = { posts: new Set(), prayers: new Set(), auth: new Set() }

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
