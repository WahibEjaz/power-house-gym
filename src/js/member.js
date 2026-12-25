// Who is here: nobody, a demo account or a real one. And what a member can do.
import { DEMO } from '../config.js'
import { nextTime } from './dates.js'

const get = (box, key) => { try { return box.getItem(key) } catch { return null } }
const set = (box, key, value) => { try { value ? box.setItem(key, value) : box.removeItem(key) } catch { /* private window */ } }

// 'member', 'owner' or nothing
export const demoRole = () => (DEMO ? get(sessionStorage, 'gym-as') : null)
export const enterDemo = role => set(sessionStorage, 'gym-as', role)
export const leaveDemo = () => set(sessionStorage, 'gym-as', null)

// The menu shows a different button to members and to the team before Firebase has answered
export const wasInside = () => { const role = demoRole(); return role ? (role === 'owner' ? 'staff' : 'member') : get(localStorage, 'gym-inside') }
export const nowInside = as => { if (!demoRole()) set(localStorage, 'gym-inside', as) }

// Calls onChange with null, or with { id, email, store }
export async function watchLogin(onChange) {
  const role = demoRole()
  if (role) { const { demo, DEMO_IDS } = await import('./demo.js'); onChange({ id: DEMO_IDS[role], email: `${role}@example.com`, store: demo }); return }
  const { online } = await import('./online.js')
  online.watchLogin(user => { if (!user) nowInside(null); onChange(user && { id: user.uid, email: user.email, store: online }) })
}

const DAY = 86400000
export const isActive = member => (member?.until ?? 0) > Date.now()
// Time that is paid now starts when the old time ends
export const runsUntil = (member, plan) => Math.max(Date.now(), member?.until ?? 0) + plan.days * DAY

export const bookingOf = (member, found) => member?.bookings?.[nextTime(found).date]?.[found.id]
export const taken = (places, date, id) => Object.values(places?.[date]?.[id] ?? {}).filter(Boolean)

// The first free place in a class. The rules let one person have one place, and nobody take a taken one.
export async function book(store, id, places, found, date = nextTime(found).date) {
  const used = places?.[date]?.[found.id] ?? {}
  const free = Array.from({ length: found.places }, (_, i) => i + 1).find(place => !used[place])
  if (!free) throw new Error('full')
  await store.update({ [`places/${date}/${found.id}/${free}`]: { id, n: free }, [`members/${id}/bookings/${date}/${found.id}`]: String(free) })
}
export const without = (id, date, classId, place) => ({ [`places/${date}/${classId}/${place}`]: null, [`members/${id}/bookings/${date}/${classId}`]: null })
