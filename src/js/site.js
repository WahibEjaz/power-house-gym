// Runs on every public page: the menu on phones, the login button, and the newest content
import { footer, views } from '../views.js'
import { content, isBuilt, refresh } from './live.js'
import { demoRole, wasInside } from './member.js'

const button = document.querySelector('.menu')
const nav = document.querySelector('#nav')
const show = open => { nav.classList.toggle('open', open); button.setAttribute('aria-expanded', open) }
button.addEventListener('click', () => show(button.getAttribute('aria-expanded') !== 'true'))
addEventListener('keydown', event => { if (event.key === 'Escape' && nav.classList.contains('open')) { show(false); button.focus() } })

const inside = wasInside()
if (inside) {
  const link = document.querySelector('[data-account]')
  link.textContent = inside === 'staff' ? 'Front desk' : 'My gym'
  if (inside === 'staff') link.href = '/desk/'
}
if (demoRole()) document.querySelector('.top').insertAdjacentHTML('beforebegin', '<aside class="demo-bar" aria-label="Demo">Demo account. What you change stays in this browser.</aside>')

// The name of the gym and the footer, which every page has
export function around(now) {
  document.querySelector('[data-gym]').textContent = now.details.name
  const foot = document.querySelector('footer')
  foot.innerHTML = footer(now, foot.dataset.footer)
}

const [view, id] = (document.body.dataset.view ?? '').split(':')
const scripts = { home: () => import('./timetable.js'), timetable: () => import('./timetable.js'), memberships: () => import('./memberships.js'), service: () => import('./plates.js') }

async function start(write) {
  const now = content()
  if (write) { around(now); document.querySelector('main').innerHTML = views[view](now, id); document.title = document.title.replace(/[^|]+$/, part => (document.title.includes('|') ? ` ${now.details.name}` : part)) }
  await (await scripts[view]?.())?.start(now)
}
if (view) {
  await start(!isBuilt())
  if (await refresh()) start(true)
}

