// The timetable page, and the list of today's classes on the home page
import { CLASSES, DAYS } from '../data.js'
import { clock, key, nextTime, weekday } from './dates.js'
import { book, bookingOf, cancel, taken, wasInside, watchLogin } from './member.js'
import { toast } from './toast.js'

const byId = Object.fromEntries(CLASSES.map(found => [found.id, found]))
const now = Date.now()
const today = weekday(now)

/* ---- Home: today's classes ---- */

const home = document.querySelector('[data-today]')
if (home) {
  const left = CLASSES.filter(({ day, time }) => day === today && time > clock(now))
  const day = left.length ? today : (today % 7) + 1
  const shown = CLASSES.filter(found => found.day === day)
  home.querySelector('[data-today-title]').textContent = left.length ? 'Classes today' : `Classes tomorrow`
  home.querySelector('.classes').innerHTML = shown.map(({ time, name, minutes, coach, places, id }) => {
    const gone = left.length && !left.some(found => found.id === id)
    const next = left.length && left[0].id === id
    return `<li class="class ${gone ? 'gone' : next ? 'next' : ''}"><time>${time}</time><div><b>${name}</b><span>${minutes} minutes with ${coach}</span></div><span class="places">${gone ? 'Over' : next ? 'Next' : `${places} places`}</span></li>`
  }).join('')
}

/* ---- Timetable ---- */

const week = document.querySelector('[data-week]')
if (week) {
  // Start with today, then the six days after it
  const days = [...week.querySelectorAll('[data-day]')]
  days.sort((a, b) => ((a.dataset.day - today + 7) % 7) - ((b.dataset.day - today + 7) % 7)).forEach(day => {
    week.append(day)
    const ahead = (day.dataset.day - today + 7) % 7
    day.querySelector('[data-date]').textContent = ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Karachi', day: 'numeric', month: 'short' }).format(now + ahead * 86400000)
  })

  const filters = [...document.querySelectorAll('[data-filter]')]
  const filter = service => {
    filters.forEach(button => button.setAttribute('aria-pressed', button.dataset.filter === service))
    for (const day of days) {
      const items = [...day.querySelectorAll('.class')]
      items.forEach(item => { item.hidden = Boolean(service) && item.dataset.service !== service })
      day.querySelector('.none').hidden = items.some(item => !item.hidden)
    }
  }
  filters.forEach(button => button.addEventListener('click', () => { filter(button.dataset.filter); history.replaceState(null, '', button.dataset.filter ? `#${button.dataset.filter}` : location.pathname) }))
  const wanted = location.hash.slice(1)
  if (filters.some(button => button.dataset.filter === wanted)) filter(wanted)

  let who, member, places
  const items = [...week.querySelectorAll('.class')]

  function draw() {
    for (const item of items) {
      const found = byId[item.dataset.class]
      const cell = item.lastElementChild
      const { date, label } = nextTime(found, now)
      const over = found.day === today && label !== 'Today'
      item.classList.toggle('gone', over)
      if (over) { cell.outerHTML = '<span class="places">Over</span>'; continue }
      if (!who) { cell.outerHTML = `<a class="btn" href="/account/?next=timetable" aria-label="Book ${found.name}, ${DAYS[found.day - 1]} ${found.time}">Book</a>`; continue }
      if (!member) continue
      const mine = bookingOf(member, found)
      const free = found.places - taken(places, found)
      cell.outerHTML = mine || free > 0
        ? `<button type="button" class="btn ${mine ? '' : 'main'}" data-date="${date}" aria-label="${mine ? 'Cancel' : 'Book'} ${found.name}, ${DAYS[found.day - 1]} ${found.time}">${mine ? 'Cancel' : `Book (${free} left)`}</button>`
        : '<span class="places">Full</span>'
    }
  }
  draw()

  week.addEventListener('click', async event => {
    const button = event.target.closest('button[data-date]')
    if (!button) return
    const found = byId[button.closest('.class').dataset.class]
    const place = bookingOf(member, found)
    if (!place && member.until < Date.now()) { toast('Your membership has ended. Renew it in the member area first.'); return }
    button.disabled = true
    try {
      if (place) await cancel(who, button.dataset.date, found.id, place)
      else await book(who, places, found)
      toast(place ? `${found.name} is cancelled.` : `You are in: ${found.name}, ${nextTime(found).label} at ${found.time}.`)
      week.querySelector(`[data-class="${found.id}"] button`)?.focus()
    } catch { toast('That did not work. Someone may have taken the last place.'); draw() }
  })

  if (wasInside()) watchLogin(user => {
    who = user; member = null
    if (!user) { draw(); return }
    user.store.watch(`members/${user.id}`, found => { if (!found) { who = null } else member = found; draw() }, () => {})
    user.store.watchFrom('places', key(now), found => { places = found ?? {}; draw() }, () => {})
  })
}
