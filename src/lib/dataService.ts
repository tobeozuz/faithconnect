// The one place the app reads and writes data. It uses Firebase when the
// VITE_FIREBASE_* values are set, and storage on this device when they are not.
import { mockBackend } from './mockBackend.js'

declare const __HASH_ROUTES__: boolean
const env = import.meta.env
export const isShared = !__HASH_ROUTES__ && Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID && env.VITE_FIREBASE_APP_ID)

type Backend = Record<string, (...args: any[]) => any>
let backend: Promise<Backend> | undefined
const getBackend = () => (backend ??= !__HASH_ROUTES__ && isShared ? import('./firestoreBackend.js').then(m => m.firestoreBackend as Backend) : Promise.resolve(mockBackend as Backend))

export const data = new Proxy({} as Record<string, (...args: any[]) => Promise<any>>, {
  get: (_t, method: string) => async (...args: any[]) => (await getBackend())[method](...args),
})
