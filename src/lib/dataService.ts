// The one place the app reads and writes data. The live site uses Firebase; the
// single-page preview keeps everything on the device.
import { mockBackend } from './mockBackend.js'

declare const __HASH_ROUTES__: boolean
export const isShared = !__HASH_ROUTES__

type Backend = Record<string, (...args: any[]) => any>
let backend: Promise<Backend> | undefined
const getBackend = () => (backend ??= !__HASH_ROUTES__ && isShared ? import('./firestoreBackend.js').then(m => m.firestoreBackend as Backend) : Promise.resolve(mockBackend as Backend))

export const data = new Proxy({} as Record<string, (...args: any[]) => Promise<any>>, {
  get: (_t, method: string) => async (...args: any[]) => (await getBackend())[method](...args),
})
