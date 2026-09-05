// Single entry point the rest of the app talks to. Picks the real
// Firestore backend when Firebase env vars are present, otherwise falls
// back to the local mock backend so the app works with zero setup.

import { isFirebaseConfigured } from './firebase'
import { mockBackend } from './mockBackend'

let backendPromise = null

async function getBackend() {
  if (!isFirebaseConfigured) return mockBackend
  if (!backendPromise) {
    backendPromise = import('./firestoreBackend').then((m) => m.firestoreBackend)
  }
  return backendPromise
}

// A thin synchronous-looking proxy: every method returns a promise that
// resolves once the correct backend is picked. Subscriptions (onSnapshot
// style) resolve to an unsubscribe function.
export const dataService = new Proxy(
  {},
  {
    get(_target, prop) {
      return async (...args) => {
        const backend = await getBackend()
        return backend[prop](...args)
      }
    },
  }
)

export { isFirebaseConfigured }
