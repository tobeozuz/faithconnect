// Real backend implementation, used once Firebase env vars are configured.
// Same method shapes as mockBackend.js so dataService.js can swap freely.

import {
  createUserWithEmailAndPassword,
  onAuthStateChanged,
  signInWithEmailAndPassword,
  signOut,
  updateProfile as updateAuthProfile,
} from 'firebase/auth'
import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDoc,
  getDocs,
  increment,
  onSnapshot,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { auth, db } from './firebase'

export const firestoreBackend = {
  // ---------- AUTH ----------
  async signUp(email, password, name) {
    const cred = await createUserWithEmailAndPassword(auth, email, password)
    await updateAuthProfile(cred.user, { displayName: name })
    await setDoc(doc(db, 'users', cred.user.uid), {
      uid: cred.user.uid,
      email,
      name,
      bio: '',
      avatarColor: '#7c5cff',
      createdAt: serverTimestamp(),
    })
    return { uid: cred.user.uid, email, name }
  },

  async signIn(email, password) {
    const cred = await signInWithEmailAndPassword(auth, email, password)
    return cred.user
  },

  async signOutUser() {
    await signOut(auth)
  },

  onAuthChange(cb) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return cb(null)
      const snap = await getDoc(doc(db, 'users', fbUser.uid))
      cb(snap.exists() ? snap.data() : { uid: fbUser.uid, email: fbUser.email, name: fbUser.displayName })
    })
  },

  getCurrentUser() {
    return auth.currentUser
  },

  // ---------- PROFILE ----------
  async updateProfile(uid, data) {
    await updateDoc(doc(db, 'users', uid), data)
    const snap = await getDoc(doc(db, 'users', uid))
    return snap.data()
  },

  async getProfile(uid) {
    const snap = await getDoc(doc(db, 'users', uid))
    return snap.exists() ? snap.data() : null
  },

  // ---------- FEED ----------
  subscribePosts(cb) {
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'))
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  },

  async createPost({ uid, authorName, text, verse, imageUrl }) {
    await addDoc(collection(db, 'posts'), {
      uid,
      authorName,
      text,
      verse: verse || '',
      imageUrl: imageUrl || '',
      createdAt: serverTimestamp(),
      reactions: { praying: 0, onFire: 0, blessed: 0, amen: 0 },
      reactedBy: {},
    })
  },

  async reactToPost(postId, reactionType, uid) {
    const ref = doc(db, 'posts', postId)
    await updateDoc(ref, {
      [`reactions.${reactionType}`]: increment(1),
      [`reactedBy.${uid}`]: reactionType,
    })
  },

  // ---------- PRAYER WALL ----------
  subscribePrayers(cb) {
    const q = query(collection(db, 'prayers'), orderBy('createdAt', 'desc'))
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  },

  async createPrayer({ uid, authorName, text, anonymous }) {
    await addDoc(collection(db, 'prayers'), {
      uid,
      authorName,
      anonymous: !!anonymous,
      text,
      createdAt: serverTimestamp(),
      prayingCount: 0,
      prayedBy: {},
      answered: false,
    })
  },

  async prayForRequest(prayerId, uid) {
    const ref = doc(db, 'prayers', prayerId)
    await updateDoc(ref, {
      prayingCount: increment(1),
      [`prayedBy.${uid}`]: true,
    })
  },

  async markAnswered(prayerId) {
    await updateDoc(doc(db, 'prayers', prayerId), { answered: true })
  },

  // ---------- DEVOTIONAL STREAK ----------
  async recordDevotionalOpen(uid) {
    const today = new Date().toISOString().slice(0, 10)
    const ref = doc(db, 'devotionalOpens', uid)
    const snap = await getDoc(ref)
    const dates = snap.exists() ? snap.data().dates || [] : []
    if (!dates.includes(today)) {
      await setDoc(ref, { dates: arrayUnion(today) }, { merge: true })
      dates.push(today)
    }
    return computeStreak(dates)
  },

  async getDevotionalStreak(uid) {
    const snap = await getDoc(doc(db, 'devotionalOpens', uid))
    const dates = snap.exists() ? snap.data().dates || [] : []
    return computeStreak(dates)
  },

  // ---------- PEOPLE DIRECTORY ----------
  async listUsers() {
    const snap = await getDocs(collection(db, 'users'))
    return snap.docs.map((d) => {
      const u = d.data()
      return { uid: u.uid, name: u.name, avatarColor: u.avatarColor, verifiedHost: !!u.verifiedHost }
    })
  },

  // ---------- TESTIMONIES ----------
  subscribeTestimonies(cb) {
    const q = query(collection(db, 'testimonies'), orderBy('createdAt', 'desc'))
    return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
  },

  async createTestimony({ uid, authorName, text, mediaType, mediaUrl }) {
    await addDoc(collection(db, 'testimonies'), {
      uid,
      authorName,
      text,
      mediaType: mediaType || 'text',
      mediaUrl: mediaUrl || '',
      createdAt: serverTimestamp(),
      encouragedBy: {},
      encouragedCount: 0,
    })
  },

  async encourageTestimony(testimonyId, uid) {
    await updateDoc(doc(db, 'testimonies', testimonyId), {
      encouragedCount: increment(1),
      [`encouragedBy.${uid}`]: true,
    })
  },

  // ---------- DIRECT MESSAGES ----------
  subscribeConversations(userUid, cb) {
    const q = query(
      collection(db, 'conversations'),
      where('participantUids', 'array-contains', userUid)
    )
    return onSnapshot(q, (snap) => {
      const list = snap.docs
        .map((d) => ({ id: d.id, ...d.data() }))
        .sort((a, b) => (b.lastMessageAt?.toMillis?.() || 0) - (a.lastMessageAt?.toMillis?.() || 0))
      cb(list)
    })
  },

  async getOrCreateConversation(userAUid, userAName, userBUid, userBName) {
    const q = query(
      collection(db, 'conversations'),
      where('participantUids', 'array-contains', userAUid)
    )
    const snap = await getDocs(q)
    const existing = snap.docs.find((d) => d.data().participantUids.includes(userBUid))
    if (existing) return { id: existing.id, ...existing.data() }
    const ref = await addDoc(collection(db, 'conversations'), {
      participantUids: [userAUid, userBUid],
      participantNames: { [userAUid]: userAName, [userBUid]: userBName },
      lastMessage: '',
      lastMessageAt: serverTimestamp(),
    })
    return { id: ref.id, participantUids: [userAUid, userBUid] }
  },

  subscribeMessages(conversationId, cb) {
    const q = query(
      collection(db, 'conversations', conversationId, 'messages'),
      orderBy('createdAt', 'asc')
    )
    return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
  },

  async sendMessage(conversationId, { uid, authorName, text, isPrayerRequest }) {
    await addDoc(collection(db, 'conversations', conversationId, 'messages'), {
      uid,
      authorName,
      text,
      isPrayerRequest: !!isPrayerRequest,
      createdAt: serverTimestamp(),
    })
    await updateDoc(doc(db, 'conversations', conversationId), {
      lastMessage: isPrayerRequest ? '🙏 Pray for me' : text,
      lastMessageAt: serverTimestamp(),
    })
  },

  // ---------- LIVE + DISCOVERY ----------
  subscribeLiveSessions(cb) {
    const q = query(collection(db, 'liveSessions'), orderBy('startedAt', 'desc'))
    return onSnapshot(q, (snap) => cb(snap.docs.map((d) => ({ id: d.id, ...d.data() }))))
  },

  async goLive({ uid, hostName, title, category }) {
    const ref = await addDoc(collection(db, 'liveSessions'), {
      hostUid: uid,
      hostName,
      title,
      category: category || 'live',
      status: 'live',
      scheduledFor: null,
      startedAt: serverTimestamp(),
      endedAt: null,
      replayUrl: '',
      chat: [],
    })
    return { id: ref.id }
  },

  async scheduleSession({ uid, hostName, title, scheduledFor }) {
    const ref = await addDoc(collection(db, 'liveSessions'), {
      hostUid: uid,
      hostName,
      title,
      category: 'discovery',
      status: 'scheduled',
      scheduledFor,
      startedAt: null,
      endedAt: null,
      replayUrl: '',
      chat: [],
    })
    return { id: ref.id }
  },

  async endSession(sessionId) {
    await updateDoc(doc(db, 'liveSessions', sessionId), {
      status: 'ended',
      endedAt: serverTimestamp(),
    })
  },

  async sendLiveChatMessage(sessionId, { uid, authorName, text }) {
    await updateDoc(doc(db, 'liveSessions', sessionId), {
      chat: arrayUnion({ uid, authorName, text, createdAt: Date.now() }),
    })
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
  const last = new Date(sorted[sorted.length - 1])
  const today = new Date(new Date().toISOString().slice(0, 10))
  const gap = Math.round((today - last) / (1000 * 60 * 60 * 24))
  if (gap > 1) return 0
  return streak
}