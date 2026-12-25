// The demo accounts: a member and an owner of a gym with sample people, saved only in this browser
import { fill } from '../content.js'
import { key, nextTime } from './dates.js'

const FILE = 'gym-demo-2'
const DAY = 86400000
export const DEMO_IDS = { member: 'm1', owner: 'o1' }

const NAMES = ['Zain Abbas', 'Hira Saleem', 'Usman Tariq', 'Maryam Khalid', 'Danish Iqbal', 'Ayesha Noor', 'Bilal Mirza', 'Sana Javed', 'Omar Farooq', 'Rabia Aslam', 'Hassan Raza', 'Kiran Shah', 'Fahad Malik', 'Nimra Yousaf', 'Saad Qureshi', 'Iqra Hameed']
const PLANS = ['quarter', 'month', 'year', 'month', 'quarter', 'month', 'month', 'year', 'quarter', 'month', 'month', 'quarter', 'month', 'month', 'month', 'month']

function sample() {
  const now = Date.now()
  const { plans, classes } = fill(null)
  const members = {}
  const payments = {}
  NAMES.forEach((name, i) => {
    const id = `m${i + 1}`
    const plan = plans.find(found => found.id === PLANS[i])
    const paid = now - ((i * 11 + 4) % (plan.days - 1)) * DAY - (i === 12 ? 26 * DAY : 0)
    const member = { name, email: `${name.split(' ')[0].toLowerCase()}@example.com`, phone: `0300 55501${String(i + 10)}`, since: paid }
    if (i > 13) Object.assign(member, { since: now - (i - 13) * 5400000, request: { plan: plan.id, at: now - (i - 13) * 5400000 } })
    else {
      const payment = { plan: plan.id, amount: plan.price, at: paid, method: ['Cash', 'Bank transfer', 'Cash', 'JazzCash or Easypaisa'][i % 4] }
      Object.assign(member, { plan: plan.id, until: paid + plan.days * DAY, paid: { [`p${i}`]: payment } })
      payments[`p${i}`] = { ...payment, member: id, name, by: 'Nadia Karim' }
    }
    members[id] = member
  })
  const lift = (name, kg, reps, days) => ({ lift: name, kg, reps, at: now - days * DAY })
  members.m1.lifts = { a: lift('Squat', 60, 5, 30), b: lift('Squat', 72.5, 5, 9), c: lift('Bench press', 50, 5, 28), d: lift('Bench press', 55, 6, 7), e: lift('Deadlift', 80, 5, 26), f: lift('Deadlift', 100, 3, 5) }
  const places = {}
  classes.forEach((found, i) => {
    const { date } = nextTime(found)
    const people = NAMES.map((_, k) => `m${k + 1}`).slice(1, 13).filter((_, k) => (k * 5 + i * 3) % 7 < 3 + (i % 3))
    if (i === 6) people.push(...people)
    people.slice(0, found.places).forEach((id, slot) => {
      ;((places[date] ??= {})[found.id] ??= {})[slot + 1] = { id, n: slot + 1 }
      ;((members[id].bookings ??= {})[date] ??= {})[found.id] = String(slot + 1)
    })
  })
  return { members, payments, places, staff: { o1: { name: 'Nadia Karim', role: 'owner' } }, site: null, day: key(now) }
}

let tree
try { tree = JSON.parse(localStorage.getItem(FILE)) } catch { /* private window */ }
if (!tree || tree.day !== key(Date.now())) tree = sample() // a new day, a fresh week of classes
const watchers = new Set()
const read = path => path.split('/').reduce((node, part) => node?.[part], tree) ?? null

function watch(path, onChange) {
  const watcher = () => onChange(structuredClone(read(path)))
  watchers.add(watcher)
  queueMicrotask(() => { if (watchers.has(watcher)) watcher() })
  return () => watchers.delete(watcher)
}

export const demo = {
  now: path => read(path),
  watch,
  watchFrom: (path, first, onChange) => watch(path, all => onChange(Object.fromEntries(Object.entries(all ?? {}).filter(([part]) => part >= first)))),
  async update(changes) {
    for (const [path, value] of Object.entries(changes)) {
      const parts = path.split('/')
      const last = parts.pop()
      let node = tree
      for (const part of parts) node = node[part] ??= {}
      if (value === null) delete node[last]
      else node[last] = structuredClone(value)
    }
    try { localStorage.setItem(FILE, JSON.stringify(tree)) } catch { /* private window */ }
    watchers.forEach(tell => tell())
  },
  reset() { try { localStorage.removeItem(FILE) } catch { /* private window */ } },
}
