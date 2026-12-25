// Who is here: nobody, the sample member or a real one. And what a member can do.
import { PLANS } from '../data.js'
import { nextTime } from './dates.js'

const get = (box, key) => { try { return box.getItem(key) } catch { return null } }
const set = (box, key, value) => { try { value ? box.setItem(key, value) : box.removeItem(key) } catch { /* private window */ } }

export const isDemo = () => get(sessionStorage, 'gym-as') === 'demo'
export const wasInside = () => Boolean(get(localStorage, 'gym-inside')) || isDemo()

export async function enterDemo() { set(sessionStorage, 'gym-as', 'demo') }
export function leaveDemo() { set(sessionStorage, 'gym-as', null) }

// Calls onChange with null, or with { id, email, store }
export async function watchLogin(onChange) {
  if (isDemo()) { const { demo } = await import('./demo.js'); onChange({ id: 'me', email: 'zain@example.com', store: demo }); return }
  const { online } = await import('./online.js')
  online.watchLogin(user => { set(localStorage, 'gym-inside', user ? 'yes' : null); onChange(user && { id: user.uid, email: user.email, store: online }) })
}

const DAY = 86400000
export const newMember = (name, planId) => {
  const plan = PLANS.find(({ id }) => id === planId) ?? PLANS[1]
  return { name, plan: plan.id, since: Date.now(), until: Date.now() + plan.days * DAY }
}
export const renew = (member, planId) => {
  const plan = PLANS.find(({ id }) => id === planId)
  const from = Math.max(Date.now(), member.until)
  return { plan: plan.id, until: from + plan.days * DAY }
}

export const bookingOf = (member, found) => member?.bookings?.[nextTime(found).date]?.[found.id]
export const taken = (places, found) => Object.keys(places?.[nextTime(found).date]?.[found.id] ?? {}).length

export async function book({ id, store }, places, found) {
  const { date } = nextTime(found)
  const used = places?.[date]?.[found.id] ?? {}
  const free = Array.from({ length: found.places }, (_, i) => i + 1).find(place => !used[place])
  if (!free) throw new Error('full')
  await store.update({ [`places/${date}/${found.id}/${free}`]: id, [`members/${id}/bookings/${date}/${found.id}`]: free })
}
export const cancel = ({ id, store }, date, classId, place) => store.update({ [`places/${date}/${classId}/${place}`]: null, [`members/${id}/bookings/${date}/${classId}`]: null })
