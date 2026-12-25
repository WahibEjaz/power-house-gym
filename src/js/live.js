// The content of the site as it is now. It starts with the copy from the last visit or the last build,
// then asks the database once.
import { fill } from '../content.js'
import { CONTENT } from './address.js'
import { demoRole } from './member.js'

const FILE = 'gym-site'
const BUILT = process.env.BUILT_WITH
let saved = BUILT
if (demoRole()) saved = JSON.stringify((await import('./demo.js')).demo.now('site'))
else try { saved = localStorage.getItem(FILE) ?? BUILT } catch { /* private window */ }

export const isBuilt = () => saved === BUILT
export const content = () => fill(JSON.parse(saved))

// Says true when something is different now
export async function refresh() {
  if (demoRole()) return false
  try {
    const answer = await fetch(CONTENT, { signal: AbortSignal.timeout(4000) })
    if (!answer.ok) return false
    const now = JSON.stringify(await answer.json())
    try { localStorage.setItem(FILE, now) } catch { /* private window */ }
    if (now === saved) return false
    saved = now
    return true
  } catch { return false }
}
