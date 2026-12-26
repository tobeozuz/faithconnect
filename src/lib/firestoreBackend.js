// Real backend implementation, used once Firebase env vars are configured.
// Same method shapes as mockBackend.js so dataService.js can swap freely.

import { GoogleAuthProvider, onAuthStateChanged, signInWithPopup, signOut } from 'firebase/auth'
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  increment,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
} from 'firebase/firestore'
import { auth, db } from './firebase'

export const firestoreBackend = {
  // ---------- AUTH ----------
  // Creates the account the first time. The email stays in Firebase Auth and is
  // never copied into the public profile.
  async signInWithGoogle() {
    const { user } = await signInWithPopup(auth, new GoogleAuthProvider())
    const ref = doc(db, 'users', user.uid)
    if (!(await getDoc(ref)).exists()) {
      await setDoc(ref, { uid: user.uid, name: user.displayName || 'Friend', photo: user.photoURL || '', avatar: '', bio: '', church: '', createdAt: serverTimestamp() })
    }
    return (await getDoc(ref)).data()
  },

  async signOutUser() {
    await signOut(auth)
  },

  onAuthChange(cb) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (!fbUser) return cb(null)
      const snap = await getDoc(doc(db, 'users', fbUser.uid))
      cb(snap.exists() ? snap.data() : { uid: fbUser.uid, name: fbUser.displayName || 'Friend', photo: fbUser.photoURL || '' })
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
    const q = query(collection(db, 'posts'), orderBy('createdAt', 'desc'), limit(100))
    return onSnapshot(q, (snap) => {
      cb(snap.docs.map((d) => ({ id: d.id, ...d.data() })))
    })
  },

  async createPost({ uid, authorName, kind, anonymous, text, verse, imageUrl }) {
    await addDoc(collection(db, 'posts'), {
      uid,
      authorName: anonymous ? 'Anonymous' : authorName,
      kind: kind || 'word',
      anonymous: !!anonymous,
      answered: false,
      text,
      verse: verse || '',
      imageUrl: imageUrl || '',
      createdAt: serverTimestamp(),
      reactions: { praying: 0, onFire: 0, blessed: 0, amen: 0 },
      reactedBy: {},
    })
  },

  // One reaction per person: tapping again removes it, tapping another swaps it.
  async reactToPost(postId, reactionType, uid) {
    const ref = doc(db, 'posts', postId)
    await runTransaction(db, async (tx) => {
      const snap = await tx.get(ref)
      if (!snap.exists()) return
      const { reactions = {}, reactedBy = {} } = snap.data()
      const prev = reactedBy[uid]
      const counts = { ...reactions }
      const people = { ...reactedBy }
      if (prev) counts[prev] = Math.max(0, (counts[prev] || 0) - 1)
      if (prev === reactionType) delete people[uid]
      else {
        counts[reactionType] = (counts[reactionType] || 0) + 1
        people[uid] = reactionType
      }
      tx.update(ref, { reactions: counts, reactedBy: people })
    })
  },

  async markAnswered(postId) {
    await updateDoc(doc(db, 'posts', postId), { answered: true })
  },

  async deletePost(postId) {
    await deleteDoc(doc(db, 'posts', postId))
  },

  async reportPost(postId, uid) {
    await addDoc(collection(db, 'reports'), { postId, by: uid, createdAt: serverTimestamp() })
  },

  // ---------- DEVOTIONAL STREAK ----------
  async recordDevotionalOpen(uid) {
    const today = localDay()
    const ref = doc(db, 'devotionalOpens', uid)
    const snap = await getDoc(ref)
    const dates = snap.exists() ? snap.data().dates || [] : []
    if (!dates.includes(today)) {
      await setDoc(ref, { dates: arrayUnion(today) }, { merge: true })
      dates.push(today)
    }
    return { streak: computeStreak(dates), dates }
  },

  // ---------- PEOPLE DIRECTORY ----------
  async listUsers() {
    const snap = await getDocs(collection(db, 'users'))
    return snap.docs.map((d) => {
      const u = d.data()
      return { uid: u.uid, name: u.name, avatar: u.avatar || '', photo: u.photo || '', verifiedHost: !!u.verifiedHost }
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

  async startSession(sessionId) {
    await updateDoc(doc(db, 'liveSessions', sessionId), { status: 'live', startedAt: serverTimestamp() })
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
  const last = new Date(sorted[sorted.length - 1])
  const today = new Date(localDay())
  const gap = Math.round((today - last) / (1000 * 60 * 60 * 24))
  if (gap > 1) return 0
  return streak
}