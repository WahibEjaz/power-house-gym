// A sample member, saved only in this browser
import { CLASSES } from '../data.js'
import { nextTime } from './dates.js'

const FILE = 'gym-demo'
const DAY = 86400000

function sample() {
  const now = Date.now()
  const places = {}
  CLASSES.forEach((found, i) => {
    const { date } = nextTime(found)
    const taken = i === 6 ? found.places : (i * 7 + 3) % found.places
    places[date] = { ...places[date], [found.id]: Object.fromEntries(Array.from({ length: taken }, (_, slot) => [slot + 1, `guest${slot}`])) }
  })
  const lift = (name, kg, reps, days) => ({ lift: name, kg, reps, at: now - days * DAY })
  return {
    members: { me: { name: 'Zain Abbas', plan: 'quarter', since: now - 33 * DAY, until: now + 58 * DAY, lifts: { a: lift('Squat', 60, 5, 30), b: lift('Squat', 72.5, 5, 9), c: lift('Bench press', 50, 5, 28), d: lift('Bench press', 55, 6, 7), e: lift('Deadlift', 80, 5, 26), f: lift('Deadlift', 100, 3, 5) } } },
    places,
  }
}

let tree
try { tree = JSON.parse(localStorage.getItem(FILE)) } catch { /* private window */ }
tree ??= sample()
const watchers = new Set()
const read = path => path.split('/').reduce((node, part) => node?.[part], tree) ?? null

function watch(path, onChange) {
  const watcher = () => onChange(structuredClone(read(path)))
  watchers.add(watcher)
  queueMicrotask(() => { if (watchers.has(watcher)) watcher() })
  return () => watchers.delete(watcher)
}

export const demo = {
  watch,
  watchFrom: (path, first, onChange) => watch(path, all => onChange(Object.fromEntries(Object.entries(all ?? {}).filter(([part]) => part >= first)))),
  async update(changes) {
    for (const [path, value] of Object.entries(changes)) {
      const parts = path.split('/')
      const last = parts.pop()
      let node = tree
      for (const part of parts) node = node[part] ??= {}
      if (value === null) delete node[last]
      else node[last] = value
    }
    try { localStorage.setItem(FILE, JSON.stringify(tree)) } catch { /* private window */ }
    watchers.forEach(tell => tell())
  },
}
