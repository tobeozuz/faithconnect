// Ages. All we keep is the day someone turns 18, and only they can read it.
export const MIN_AGE = 13

const birthdayAt = (iso, age) => {
  const [y, m, d] = iso.split('-').map(Number)
  return Date.UTC(y + age, m - 1, d)
}
export const adultOn = (iso) => birthdayAt(iso, 18)
export const tooYoung = (iso) => birthdayAt(iso, MIN_AGE) > Date.now()
export const isAdult = (adultOnMs) => adultOnMs <= Date.now()
export const firstName = (name) => (name || 'Friend').trim().split(/\s+/)[0].slice(0, 40)
/** Hard to guess: whoever holds this code can ask to approve the teenager. */
export const newCode = () => [...crypto.getRandomValues(new Uint8Array(16))].map((b) => b.toString(16).padStart(2, '0')).join('')
