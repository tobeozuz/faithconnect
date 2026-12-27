// Real backend implementation, used once Firebase env vars are configured.
// Same method shapes as mockBackend.js so dataService.js can swap freely.

import { deleteUser, GoogleAuthProvider, onAuthStateChanged, reauthenticateWithPopup, signInWithPopup, signOut } from 'firebase/auth'
import {
  addDoc,
  arrayUnion,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  onSnapshot,
  orderBy,
  query,
  runTransaction,
  serverTimestamp,
  setDoc,
  Timestamp,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore'
import { auth, db } from './firebase'
import { firstName, isAdult, newCode } from './age.js'

let signingIn = false

const google = () => {
  const p = new GoogleAuthProvider()
  p.setCustomParameters({ prompt: 'select_account' })
  return p
}

// Who is signed in: null without an account, { waiting } for a teenager whose
// parent has not said yes, otherwise their profile, made on the first visit.
async function account(fb) {
  const a = await getDoc(doc(db, 'ages', fb.uid))
  if (!a.exists()) return null
  const adult = isAdult(a.data().adultOn.toMillis())
  if (!adult && !(await getDoc(doc(db, 'guardians', fb.uid))).exists()) {
    const mine = (await getDocs(query(collection(db, 'requests'), where('uid', '==', fb.uid)))).docs[0]
    return { uid: fb.uid, name: mine?.data().name || firstName(fb.displayName), waiting: mine?.id || '' }
  }
  const ref = doc(db, 'users', fb.uid)
  let me = await getDoc(ref)
  if (!me.exists()) {
    // Teenagers start with a first name and no photo. They can add more themselves.
    await setDoc(ref, { uid: fb.uid, name: adult ? (fb.displayName || 'Friend').slice(0, 80) : firstName(fb.displayName), photo: adult ? fb.photoURL || '' : '', avatar: '', bio: '', church: '', dm: adult, createdAt: serverTimestamp() })
    me = await getDoc(ref)
  }
  return { ...me.data(), teen: !adult }
}

export const firestoreBackend = {
  // ---------- AUTH ----------
  // joining is { adultOn } from the sign-up form, or null for a plain sign-in.
  // The email stays in Firebase Auth and is never in the profile.
  async signInWithGoogle(joining) {
    signingIn = true
    try {
      const { user } = await signInWithPopup(auth, google())
      if (!(await getDoc(doc(db, 'ages', user.uid))).exists()) {
        if (!joining) {
          await signOut(auth)
          throw Object.assign(new Error('No account yet'), { code: 'app/no-account' })
        }
        const batch = writeBatch(db)
        batch.set(doc(db, 'ages', user.uid), { uid: user.uid, adultOn: Timestamp.fromMillis(joining.adultOn), agreedAt: serverTimestamp() })
        if (!isAdult(joining.adultOn)) batch.set(doc(db, 'requests', newCode()), { uid: user.uid, name: firstName(user.displayName) })
        await batch.commit()
      }
      return await account(user)
    } finally {
      signingIn = false
    }
  },

  async currentAccount() {
    return auth.currentUser ? account(auth.currentUser) : null
  },

  watchApproval(uid, cb) {
    return onSnapshot(doc(db, 'guardians', uid), (d) => cb(d.exists()), () => {})
  },

  // ---------- PARENTS AND GUARDIANS ----------
  async parentSignIn() {
    await signInWithPopup(auth, google())
  },

  async parentLook(code) {
    await auth.authStateReady()
    const me = auth.currentUser
    if (!me) return { state: 'signedOut' }
    const r = await getDoc(doc(db, 'requests', code))
    if (!r.exists()) return { state: 'gone' }
    const { uid, name } = r.data()
    if (uid === me.uid) return { state: 'same' }
    try {
      return { state: (await getDoc(doc(db, 'guardians', uid))).exists() ? 'approved' : 'open', name, uid }
    } catch {
      return { state: 'taken' } // the rules only show an approval to whoever gave it
    }
  },

  async parentApprove(code) {
    const { uid } = (await getDoc(doc(db, 'requests', code))).data()
    await setDoc(doc(db, 'guardians', uid), { uid, parentUid: auth.currentUser.uid, code, approvedAt: serverTimestamp() })
  },

  async parentWithdraw(code) {
    const { uid } = (await getDoc(doc(db, 'requests', code))).data()
    await deleteDoc(doc(db, 'guardians', uid))
  },

  // Google asks them to confirm first. Their data goes before the sign-in does,
  // because the rules only let the owner delete it.
  async deleteAccount(uid) {
    await reauthenticateWithPopup(auth.currentUser, new GoogleAuthProvider())
    const find = async (name, field) => (await getDocs(query(collection(db, name), where(field, '==', uid)))).docs
    for (const o of await find('postOwners', 'uid')) {
      const both = writeBatch(db)
      both.delete(doc(db, 'posts', o.id))
      both.delete(o.ref)
      await both.commit()
    }
    const rest = [...(await find('posts', 'uid')), ...(await find('testimonies', 'uid')), ...(await find('liveSessions', 'hostUid'))]
    await Promise.all(rest.map((d) => deleteDoc(d.ref)))
    await deleteDoc(doc(db, 'devotionalOpens', uid))
    await deleteDoc(doc(db, 'users', uid))
    await deleteDoc(doc(db, 'guardians', uid))
    await Promise.all((await find('requests', 'uid')).map((d) => deleteDoc(d.ref)))
    await deleteDoc(doc(db, 'ages', uid))
    await deleteUser(auth.currentUser)
  },

  async signOutUser() {
    await signOut(auth)
  },

  onAuthChange(cb) {
    return onAuthStateChanged(auth, async (fbUser) => {
      if (signingIn) return // signInWithGoogle hands the person over itself
      if (!fbUser) return cb(null)
      try {
        cb(await account(fbUser))
      } catch {
        cb(null)
      }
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
    const ref = doc(collection(db, 'posts'))
    const batch = writeBatch(db)
    // Who wrote an anonymous prayer is kept where only they can read it.
    if (anonymous) batch.set(doc(db, 'postOwners', ref.id), { uid })
    batch.set(ref, {
      uid: anonymous ? '' : uid,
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
    await batch.commit()
  },

  async myAnonymousPosts(uid) {
    return (await getDocs(query(collection(db, 'postOwners'), where('uid', '==', uid)))).docs.map((d) => d.id)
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
      return { uid: u.uid, name: u.name, avatar: u.avatar || '', photo: u.photo || '', verifiedHost: !!u.verifiedHost, dm: u.dm === true }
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
    const ref = doc(db, 'testimonies', testimonyId)
    await runTransaction(db, async (tx) => {
      const t = (await tx.get(ref)).data()
      if (!t || t.encouragedBy?.[uid]) return
      tx.update(ref, { encouragedCount: (t.encouragedCount || 0) + 1, [`encouragedBy.${uid}`]: true })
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