import { isShared } from '../lib/dataService'
let preview = ''
/** The single-page preview has no links to send, so the code is passed on here. */
export const setPreviewCode = (code: string) => { preview = code }
// After a #, so the code never reaches the web server's logs.
export const parentLink = (code: string) => `${location.origin}/parent#${code}`
export const parentCode = () => (isShared ? location.hash.slice(1) : preview)
