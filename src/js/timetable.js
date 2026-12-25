// The timetable page, and the list of today's classes on the home page
import { DAYS, safe } from '../content.js'
import { clock, key, nextTime, weekday } from './dates.js'
import { book, bookingOf, isActive, taken, wasInside, watchLogin, without } from './member.js'
import { toast } from './toast.js'

/* ---- Home: today's classes ---- */

function today(home, classes) {
  const now = Date.now()
  const day = weekday(now)
  const left = classes.filter(found => found.day === day && found.time > clock(now))
  const shown = classes.filter(found => found.day === (left.length ? day : (day % 7) + 1))
  home.querySelector('[data-today-title]').textContent = left.length ? 'Classes today' : 'Classes tomorrow'
  home.querySelector('.classes').innerHTML = shown.map(({ time, name, minutes, coach, places, id }) => {
    const gone = left.length && !left.some(found => found.id === id)
    const next = left.length && left[0].id === id
    return `<li class="class ${gone ? 'gone' : next ? 'next' : ''}"><time>${safe(time)}</time><div><b>${safe(name)}</b><span>${minutes} minutes${coach ? ` with ${safe(coach)}` : ''}</span></div><span class="places">${gone ? 'Over' : next ? 'Next' : `${places} places`}</span></li>`
  }).join('') || '<li class="soft">There are no classes on this day.</li>'
}

/* ---- Timetable ---- */

let who = null // the member who is logged in, kept when the page is written again
let member, places, draw, watching

function timetable(week, classes) {
  const now = Date.now()
  const today = weekday(now)
  const byId = Object.fromEntries(classes.map(found => [found.id, found]))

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

  const items = [...week.querySelectorAll('.class')]
  draw = () => {
    for (const item of items) {
      const found = byId[item.dataset.class]
      const cell = item.lastElementChild
      const { date, label } = nextTime(found, now)
      const what = safe(`${found.name}, ${DAYS[found.day - 1]} ${found.time}`)
      const over = found.day === today && label !== 'Today'
      item.classList.toggle('gone', over)
      if (over) { cell.outerHTML = '<span class="places">Over</span>'; continue }
      if (!who) { cell.outerHTML = `<a class="btn" href="/account/?next=timetable" aria-label="Book ${what}">Book</a>`; continue }
      if (!member) continue
      const mine = bookingOf(member, found)
      const free = found.places - taken(places, date, found.id).length
      cell.outerHTML = mine || free > 0
        ? `<button type="button" class="btn ${mine ? '' : 'main'}" data-date="${date}" aria-label="${mine ? 'Cancel' : 'Book'} ${what}">${mine ? 'Cancel' : `Book (${free} left)`}</button>`
        : '<span class="places">Full</span>'
    }
  }
  draw()

  week.addEventListener('click', async event => {
    const button = event.target.closest('button[data-date]')
    if (!button) return
    const found = byId[button.closest('.class').dataset.class]
    const place = bookingOf(member, found)
    if (!place && !isActive(member)) { toast(member.request ? 'You can book as soon as your membership is paid at the desk.' : 'You need a membership to book. Reserve one in the member area.'); return }
    button.disabled = true
    try {
      if (place) await who.store.update(without(who.id, button.dataset.date, found.id, place))
      else await book(who.store, who.id, places, found)
      toast(place ? `${found.name} is cancelled.` : `You are in: ${found.name}, ${nextTime(found).label} at ${found.time}.`)
      week.querySelector(`[data-class="${found.id}"] button`)?.focus()
    } catch { toast('That did not work. Someone may have taken the last place.'); draw() }
  })

  if (wasInside() && !watching) {
    watching = true
    watchLogin(user => {
      who = user; member = null
      if (!user) { draw(); return }
      user.store.watch(`members/${user.id}`, found => { if (!found) who = null; else member = found; draw() }, () => {})
      user.store.watchFrom('places', key(now), found => { places = found ?? {}; draw() }, () => {})
    })
  }
}

export function start({ classes }) {
  const home = document.querySelector('[data-today]')
  if (home) today(home, classes)
  const week = document.querySelector('[data-week]')
  if (week) timetable(week, classes)
}
