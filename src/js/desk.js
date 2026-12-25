// The Front desk: what the team of the gym works with. The owner also changes the website here.
import { byId, DAYS, fill, rupees, safe } from '../content.js'
import { icon } from '../icons.js'
import { ask, field } from './ask.js'
import { fromKey, key, long, short, weekday } from './dates.js'
import { content, refresh } from './live.js'
import { book, demoRole, isActive, leaveDemo, nowInside, runsUntil, watchLogin, without } from './member.js'
import { around } from './site.js'
import { toast } from './toast.js'
import { websitePart } from './website.js'

const DAY = 86400000
const METHODS = ['Cash', 'Bank transfer', 'Card', 'JazzCash or Easypaisa']
const TABS = [['today', 'Today'], ['members', 'Members'], ['payments', 'Payments'], ['classes', 'Timetable', true], ['website', 'Website', true], ['team', 'Team', true]] // true: only the owner
const root = document.querySelector('[data-desk]')
const $ = selector => root.querySelector(selector)

let who, staff, stops = []
const data = { members: {}, payments: {}, places: {}, staff: {}, site: null, came: {} }
let now = content()
let search = '', show = 'all', month = key(Date.now()).slice(0, 6), date = key(Date.now())

const isOwner = () => staff?.role === 'owner'
const plan = id => now.plans.find(found => found.id === id)
const people = () => Object.entries(data.members).map(([id, member]) => ({ id, ...member })).filter(({ name }) => name).sort((a, b) => a.name.localeCompare(b.name))
const waiting = () => people().filter(({ request }) => request).sort((a, b) => a.request.at - b.request.at)
const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 5)
const call = phone => (phone ? `<a href="tel:${safe(String(phone).replace(/[^\d+]/g, ''))}">${safe(phone)}</a>` : '<span class="soft">No phone</span>')

async function act(changes, done) {
  try { await who.store.update(changes); if (done) toast(done); return true } catch { toast('That was not saved. Check your connection and try again.') }
}

/* ---- Today ---- */

const classesOn = day => now.classes.filter(found => found.day === weekday(fromKey(day)))
const bookedIn = (day, id) => Object.entries(data.places?.[day]?.[id] ?? {}).filter(([, taken]) => taken).map(([place, taken]) => ({ place, id: taken.id, name: data.members[taken.id]?.name ?? 'Someone who left', phone: data.members[taken.id]?.phone }))

function todayPart() {
  const soon = people().filter(({ until }) => until > Date.now() && until < Date.now() + 7 * DAY).sort((a, b) => a.until - b.until)
  const list = classesOn(date)
  const inside = people().filter(isActive).length
  return `
    <p class="lead">${inside} active ${inside === 1 ? 'member' : 'members'}. ${waiting().length ? `${waiting().length} ${waiting().length === 1 ? 'person has' : 'people have'} reserved and not paid yet.` : 'Nobody is waiting to pay.'}</p>
    <div class="boards">
      <div class="stack">
        <section class="panel"><h2>To pay</h2>${waiting().length ? `<ul class="rowlist">${waiting().map(({ id, name, phone, request }) => `<li><div><b>${safe(name)}</b><span>${safe(plan(request.plan)?.name)}, ${rupees(plan(request.plan)?.price ?? 0)}. ${call(phone)}</span></div><button type="button" class="btn small main" data-pay="${id}" aria-label="Take payment from ${safe(name)}">Take payment</button></li>`).join('')}</ul>` : '<p class="soft">When someone reserves a membership on the website, they show up here.</p>'}</section>
        <section class="panel"><h2>Ending this week</h2>${soon.length ? `<ul class="rowlist">${soon.map(({ id, name, phone, until }) => `<li><div><button type="button" class="link" data-open="${id}">${safe(name)}</button><span>Until ${short(until)}. ${call(phone)}</span></div></li>`).join('')}</ul>` : '<p class="soft">No membership ends in the next seven days.</p>'}</section>
      </div>
      <section class="panel"><div class="side"><h2>Classes</h2><div class="field"><label for="date" class="hide">Day</label><select id="date" data-date>${Array.from({ length: 7 }, (_, i) => key(Date.now() + i * DAY)).map((day, i) => `<option value="${day}"${day === date ? ' selected' : ''}>${i === 0 ? 'Today' : i === 1 ? 'Tomorrow' : short(fromKey(day))}</option>`).join('')}</select></div></div>
        ${list.length ? list.map(found => { const taken = bookedIn(date, found.id); return `<details class="roll"${taken.length ? '' : ''} data-roll="${safe(found.id)}"><summary><time>${safe(found.time)}</time><span><b>${safe(found.name)}</b>${safe(found.coach)}</span><strong>${taken.length} of ${found.places}</strong>${icon.plus}</summary><ul class="rowlist">${taken.map(({ place, id, name, phone }) => `<li><label class="check"><input type="checkbox" data-came="${date}/${safe(found.id)}/${id}"${data.came?.[date]?.[found.id]?.[id] ? ' checked' : ''}><span><b>${safe(name)}</b><span>${call(phone)}</span></span></label><button type="button" class="link" data-free="${id}/${date}/${safe(found.id)}/${place}" aria-label="Take ${safe(name)} out of ${safe(found.name)}">Take out</button></li>`).join('')}</ul>${taken.length < found.places ? `<button type="button" class="btn small" data-add="${safe(found.id)}">Book for a member</button>` : ''}</details>` }).join('') : '<p class="soft">There are no classes on this day.</p>'}
      </section>
    </div>`
}

/* ---- Members ---- */

const stateOf = member => (isActive(member) ? 'active' : member.request ? 'waiting' : 'ended')
const STATES = { active: member => `Until ${long(member.until)}`, waiting: () => 'Has to pay', ended: member => (member.until ? `Ended on ${long(member.until)}` : 'Never paid') }

function memberRows() {
  const words = search.toLowerCase()
  const found = people().filter(member => (show === 'all' || (show === 'waiting' ? member.request : stateOf(member) === show)) && `${member.name} ${member.phone ?? ''} ${member.email ?? ''}`.toLowerCase().includes(words))
  if (!found.length) return `<p class="panel soft">${people().length ? 'Nobody fits this search.' : 'There are no members yet. They show up here when they join on the website, or when you add them.'}</p>`
  return `<ul class="rowlist cards">${found.map(member => `<li><button type="button" data-open="${member.id}"><b>${safe(member.name)}</b><span>${safe(member.phone ?? member.email ?? '')}</span><span>${safe(plan(member.plan ?? member.request?.plan)?.name)}</span><span class="state ${stateOf(member)}">${STATES[stateOf(member)](member)}</span></button></li>`).join('')}</ul>`
}
const membersPart = () => `
  <div class="tools"><div class="field search"><label for="search" class="hide">Search</label>${icon['magnifying-glass']}<input id="search" type="search" placeholder="Name, phone or email" value="${safe(search)}" data-search></div>
    <div class="field"><label for="show" class="hide">Show</label><select id="show" data-show>${[['all', 'Everyone'], ['active', 'Active'], ['waiting', 'Has to pay'], ['ended', 'Ended']].map(([id, name]) => `<option value="${id}"${id === show ? ' selected' : ''}>${name}</option>`).join('')}</select></div>
    <button type="button" class="btn main" data-new>Add a member</button></div>
  <div data-rows>${memberRows()}</div>`

const personFields = (member = {}) => field('Name', 'name', { value: safe(member.name), required: '', minlength: 2, maxlength: 60 }) + `<div class="pair">${field('Phone', 'phone', { type: 'tel', value: safe(member.phone), maxlength: 24 })}${field('Email', 'email', { type: 'email', value: safe(member.email), maxlength: 120 })}</div>`

async function addMember() {
  const given = await ask({ title: 'Add a member', body: `<p class="soft">For someone who joins at the desk and does not use the website.</p>${personFields()}`, submit: 'Add and take payment' })
  if (!given) return
  const id = `desk${newId()}`
  if (await act({ [`members/${id}/name`]: given.name.trim(), [`members/${id}/since`]: Date.now(), ...(given.phone.trim() && { [`members/${id}/phone`]: given.phone.trim() }), ...(given.email.trim() && { [`members/${id}/email`]: given.email.trim() }) })) takePayment(id, { name: given.name.trim() })
}

async function takePayment(id, member = data.members[id]) {
  const start = plan(member.request?.plan ?? member.plan) ?? now.plans[1]
  const given = await ask({
    title: `Payment of ${safe(member.name)}`, submit: 'Payment received',
    body: field('Membership', 'plan', { options: now.plans.map(({ id: of, name, price }) => [of, `${safe(name)}, ${rupees(price)}`]), value: start.id }) + `<div class="pair">${field('Amount in rupees', 'amount', { type: 'number', value: start.price, min: 0, max: 10000000, required: '', inputmode: 'numeric' })}${field('Paid by', 'method', { options: METHODS.map(name => [name, name]) })}</div><p class="note" data-runs></p>`,
    ready(form) {
      const draw = () => { form.querySelector('[data-runs]').textContent = `Runs until ${long(runsUntil(member, plan(form.plan.value)))}.` }
      form.plan.addEventListener('change', () => { form.amount.value = plan(form.plan.value).price; draw() })
      draw()
    },
  })
  if (!given) return
  const paid = { plan: given.plan, amount: Number(given.amount), at: Date.now(), method: given.method }
  const pid = newId()
  const until = runsUntil(member, plan(given.plan))
  act({
    [`members/${id}/plan`]: given.plan, [`members/${id}/until`]: until, [`members/${id}/request`]: null, [`members/${id}/paid/${pid}`]: paid,
    [`payments/${pid}`]: { ...paid, member: id, name: member.name, by: staff.name },
  }, `${member.name} is a member until ${long(until)}.`)
}

async function openMember(id) {
  const member = data.members[id]
  const today = key(Date.now())
  const booked = Object.entries(member.bookings ?? {}).filter(([day]) => day >= today).flatMap(([day, classes]) => Object.entries(classes).map(([classId, place]) => ({ day, classId, place, found: now.classes.find(item => item.id === classId) }))).filter(({ found }) => found).sort((a, b) => (a.day + a.found.time).localeCompare(b.day + b.found.time))
  const paid = Object.values(member.paid ?? {}).sort((a, b) => b.at - a.at)
  let next
  const given = await ask({
    title: safe(member.name), wide: true, submit: 'Save the details',
    body: `<p class="state ${stateOf(member)}">${safe(plan(member.plan ?? member.request?.plan)?.name ?? '')}. ${STATES[stateOf(member)](member)}</p>
      <p class="actions"><button type="button" class="btn small main" data-do="pay">Take payment</button>${member.until ? '<button type="button" class="btn small" data-do="days">Change the time</button>' : ''}<button type="button" class="btn small" data-do="remove">Delete member</button></p>
      ${personFields(member)}
      <div class="pair"><div><h3>Next classes</h3>${booked.length ? `<ul class="plain">${booked.map(({ day, found }) => `<li>${short(fromKey(day))}, ${safe(found.time)}: ${safe(found.name)}</li>`).join('')}</ul>` : '<p class="soft">Nothing booked.</p>'}</div>
      <div><h3>Paid</h3>${paid.length ? `<ul class="plain">${paid.map(({ plan: of, amount, at, method }) => `<li>${short(at)}: ${rupees(amount)}, ${safe(plan(of)?.name ?? of)}, ${safe(method)}</li>`).join('')}</ul>` : '<p class="soft">Nothing yet.</p>'}</div></div>`,
    ready: (form, box) => form.querySelectorAll('[data-do]').forEach(button => button.addEventListener('click', () => { next = button.dataset.do; box.close() })),
  })
  if (next === 'pay') return takePayment(id)
  if (next === 'days') return changeTime(id)
  if (next === 'remove') return removeMember(id, booked)
  if (given) act({ [`members/${id}/name`]: given.name.trim(), [`members/${id}/phone`]: given.phone.trim() || null, [`members/${id}/email`]: given.email.trim() || null }, 'The details are saved.')
}

async function changeTime(id) {
  const member = data.members[id]
  const given = await ask({ title: 'Change the time', body: `<p>${safe(member.name)}: until ${long(member.until)}.</p>${field('Days to add', 'days', { type: 'number', value: 7, min: -400, max: 400, step: 1, required: '', hint: 'For a pause or a gift. Write -7 to take a week away.' })}`, submit: 'Change it' })
  if (given) act({ [`members/${id}/until`]: member.until + Number(given.days) * DAY }, `${member.name} is a member until ${long(member.until + Number(given.days) * DAY)}.`)
}

async function removeMember(id, booked) {
  const member = data.members[id]
  const sure = await ask({ title: `Delete ${safe(member.name)}?`, danger: true, submit: 'Delete member', body: '<p>The membership, bookings and lifts are deleted. The payments stay in your list. This cannot be undone.</p>' })
  if (sure) act({ ...Object.fromEntries(booked.map(({ day, classId, place }) => [`places/${day}/${classId}/${place}`, null])), [`members/${id}`]: null }, `${member.name} is deleted.`)
}

/* ---- Payments ---- */

const allPayments = () => Object.entries(data.payments).map(([id, payment]) => ({ id, ...payment })).sort((a, b) => b.at - a.at)
function paymentsPart() {
  const all = allPayments()
  const months = [...new Set([key(Date.now()).slice(0, 6), ...all.map(({ at }) => key(at).slice(0, 6))])].sort().reverse()
  const list = all.filter(({ at }) => key(at).startsWith(month))
  const sum = items => items.reduce((total, { amount }) => total + amount, 0)
  return `
    <div class="tools"><div class="field"><label for="month" class="hide">Month</label><select id="month" data-month>${months.map(id => `<option value="${id}"${id === month ? ' selected' : ''}>${new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: 'UTC' }).format(Date.UTC(id.slice(0, 4), id.slice(4) - 1, 2))}</option>`).join('')}</select></div>
      <button type="button" class="btn" data-csv${list.length ? '' : ' disabled'}>${icon['download-simple']}Download for Excel</button></div>
    <div class="sums"><p><strong>${rupees(sum(list))}</strong>${list.length} ${list.length === 1 ? 'payment' : 'payments'}</p>${METHODS.map(method => [method, sum(list.filter(found => found.method === method))]).filter(([, total]) => total).map(([method, total]) => `<p><strong>${rupees(total)}</strong>${method}</p>`).join('')}</div>
    ${list.length ? `<div class="tablebox"><table><thead><tr><th>Day</th><th>Member</th><th>For</th><th>Paid by</th><th>Taken by</th><th class="num">Amount</th>${isOwner() ? '<th><span class="hide">Remove</span></th>' : ''}</tr></thead><tbody>${list.map(({ id, at, name, plan: of, method, by, amount }) => `<tr><td>${short(at)}</td><td>${safe(name)}</td><td>${safe(plan(of)?.name ?? of)}</td><td>${safe(method)}</td><td>${safe(by)}</td><td class="num">${rupees(amount)}</td>${isOwner() ? `<td><button type="button" class="round" data-unpay="${id}" aria-label="Remove the payment of ${safe(name)}">${icon.trash}</button></td>` : ''}</tr>`).join('')}</tbody></table></div>` : '<p class="panel soft">No payments in this month.</p>'}`
}
function saveTable() {
  const cell = value => { const text = String(value ?? ''); return `"${(/^[=+\-@]/.test(text) ? `'${text}` : text).replace(/"/g, '""')}"` } // a leading = would run as a formula in Excel
  const rows = [['Day', 'Member', 'For', 'Paid by', 'Taken by', 'Amount in rupees'], ...allPayments().filter(({ at }) => key(at).startsWith(month)).map(({ at, name, plan: of, method, by, amount }) => [long(at), name, plan(of)?.name ?? of, method, by, amount])]
  const link = document.createElement('a')
  link.href = URL.createObjectURL(new Blob([`\ufeff${rows.map(row => row.map(cell).join(',')).join('\r\n')}`], { type: 'text/csv' }))
  link.download = `payments-${month}.csv`
  link.click()
  URL.revokeObjectURL(link.href)
}

/* ---- Timetable ---- */

const classesPart = () => `
  <div class="tools"><button type="button" class="btn main" data-class-new>Add a class</button></div>
  <div class="week">${DAYS.map((day, i) => `<section><h2>${day}</h2><ul class="classes">${now.classes.filter(found => found.day === i + 1).map(({ id, time, name, minutes, coach, places }) => `<li class="class"><time>${safe(time)}</time><div><b>${safe(name)}</b><span>${minutes} minutes${coach ? ` with ${safe(coach)}` : ''}, ${places} places</span></div><button type="button" class="btn" data-class="${safe(id)}" aria-label="Change ${safe(name)} on ${day}">Change</button></li>`).join('') || '<li class="soft">No classes.</li>'}</ul></section>`).join('')}</div>`

const upcoming = id => Object.keys(data.places ?? {}).filter(day => day >= key(Date.now())).flatMap(day => bookedIn(day, id).map(person => ({ day, ...person })))
const freeAll = (id, list) => Object.assign({}, ...list.map(person => without(person.id, person.day, id, person.place)))
const names = list => [...new Set(list.map(({ name, phone }) => `${safe(name)}${phone ? ` (${safe(phone)})` : ''}`))].join(', ')

async function editClass(id) {
  const old = now.classes.find(found => found.id === id)
  let remove
  const given = await ask({
    title: old ? 'Change the class' : 'Add a class', submit: old ? 'Save' : 'Add it',
    body: field('Name', 'name', { value: safe(old?.name), required: '', maxlength: 60 })
      + `<div class="pair">${field('Day', 'day', { options: DAYS.map((day, i) => [i + 1, day]), value: old?.day ?? 1 })}${field('Time', 'time', { type: 'time', value: old?.time ?? '18:00', required: '' })}${field('Minutes', 'minutes', { type: 'number', value: old?.minutes ?? 60, min: 10, max: 240, required: '' })}${field('Places', 'places', { type: 'number', value: old?.places ?? 12, min: 1, max: 99, required: '' })}</div>`
      + `<div class="pair">${field('Part of', 'service', { options: now.services.map(found => [found.id, safe(found.name)]), value: old?.service })}${field('Coach', 'coach', { options: [['', 'Nobody yet'], ...now.coaches.map(({ name }) => [safe(name), safe(name)])], value: safe(old?.coach ?? '') })}</div>`
      + (old ? '<button type="button" class="link" data-remove>Delete this class</button>' : ''),
    ready: (form, box) => form.querySelector('[data-remove]')?.addEventListener('click', () => { remove = true; box.close() }),
  })
  if (!given && !remove) return
  const changed = given && { name: given.name.trim(), day: Number(given.day), time: given.time, minutes: Number(given.minutes), places: Number(given.places), service: given.service, coach: given.coach }
  // Bookings belong to a day, so a class that moves to another day starts empty
  const moved = remove || (old && changed.day !== old.day)
  const people = old && moved ? upcoming(id) : []
  if (remove || people.length) {
    const sure = await ask({ title: remove ? `Delete ${safe(old.name)}?` : 'Move it to another day?', danger: true, submit: remove ? 'Delete the class' : 'Move it', body: people.length ? `<p>${people.length === 1 ? 'One booking is' : `${people.length} bookings are`} cancelled. Tell these members: ${names(people)}.</p>` : '<p>Nobody has booked it.</p>' })
    if (!sure) return
  }
  const rest = now.classes.filter(found => found.id !== id)
  const next = remove ? rest : [...rest, { id: old && !moved ? id : `c${newId()}`, ...changed }]
  act({ ...freeAll(id, people), 'site/classes': byId(next) }, remove ? 'The class is deleted.' : 'The timetable is saved.')
}

/* ---- Team ---- */

const teamPart = () => `
  <div class="boards"><section class="panel"><h2>Your team</h2><ul class="rowlist">${Object.entries(data.staff).map(([id, { name, role }]) => `<li><div><b>${safe(name)}</b><span>${role === 'owner' ? 'Owner: can do everything' : 'Front desk: members, payments and bookings'}</span></div>${id === who.id ? '<span class="soft">You</span>' : `<button type="button" class="link" data-unstaff="${id}" aria-label="Take ${safe(name)} out of the team">Take out</button>`}</li>`).join('')}</ul></section>
  <form class="panel" data-staff><h2>Add someone</h2><p class="soft">They need an account first. Ask them to join on the website, then choose them here.</p>${field('Who', 'id', { options: people().filter(({ id }) => !data.staff[id] && !id.startsWith('desk')).map(({ id, name, email }) => [id, `${safe(name)}, ${safe(email)}`]) })}${field('What they can do', 'role', { options: [['desk', 'Front desk: members, payments and bookings'], ['owner', 'Owner: also the website, the timetable and the team']] })}<button class="btn main">Add to the team</button></form></div>`

/* ---- The page ---- */

const PARTS = { today: todayPart, members: membersPart, payments: paymentsPart, classes: classesPart, team: teamPart }
const tabs = () => TABS.filter(([, , owner]) => !owner || isOwner())
const tab = () => { const wanted = location.hash.slice(1); return tabs().some(([id]) => id === wanted) ? wanted : 'today' }
let drawn

function draw() {
  if (!staff) return
  const here = tab()
  const same = drawn === here
  if (!same || !$('[data-part]')) {
    root.innerHTML = `<div class="hello"><h1>Front desk</h1><p class="actions"><a class="btn small" href="/account/?mine">My membership</a><button type="button" class="btn small" data-out>${demoRole() ? 'Leave the demo' : 'Log out'}</button></p></div>
      ${isOwner() && !now.ready ? '<p class="note">The website still shows examples. Write down who and where you are under <a href="#website">Website</a>, and check the prices, the coaches and the timetable.</p>' : ''}
      <nav class="filters" aria-label="Front desk">${tabs().map(([id, name]) => `<a href="#${id}"${id === here ? ' aria-current="page"' : ''}>${name}${id === 'today' && waiting().length ? ` <i>${waiting().length}</i>` : ''}</a>`).join('')}</nav><div data-part></div>`
    $('[data-out]').addEventListener('click', leave)
  }
  const part = $('[data-part]')
  if (here === 'website') { if (!same) websitePart(part, now, save); drawn = here; return }
  // Keep what is open and where the cursor is while other people's changes come in
  const open = [...part.querySelectorAll('details[open]')].map(({ dataset }) => dataset.roll)
  const focus = document.activeElement?.id && part.contains(document.activeElement) ? document.activeElement : null
  if (here === 'members' && same) $('[data-rows]').innerHTML = memberRows()
  else {
    if (here === 'team' && same && focus) return
    part.innerHTML = PARTS[here]()
    open.forEach(id => part.querySelector(`[data-roll="${CSS.escape(id)}"]`)?.setAttribute('open', ''))
    if (focus) part.querySelector(`#${focus.id}`)?.focus()
  }
  drawn = here
}
addEventListener('hashchange', draw)

const save = (changes, done) => act(changes, done)

async function leave() {
  if (demoRole()) { leaveDemo(); location.href = '/account/' } else { await who.store.logOut(); location.href = '/account/' }
}

const CLICKS = {
  pay: id => takePayment(id), open: openMember, new: addMember, csv: saveTable, 'class-new': () => editClass(), class: editClass,
  free: place => { const [id, day, classId, slot] = place.split('/'); act(without(id, day, classId, slot), 'The place is free again.') },
  async add(classId) {
    const found = now.classes.find(({ id }) => id === classId)
    const free = people().filter(member => isActive(member) && !member.bookings?.[date]?.[classId])
    const given = await ask({ title: `Book ${safe(found.name)}`, submit: 'Book it', body: free.length ? field('Member', 'id', { options: free.map(({ id, name }) => [id, safe(name)]) }) : '<p>Every active member is already in this class.</p>' })
    if (given?.id) try { await book(who.store, given.id, data.places, found, date); toast(`${data.members[given.id].name} is in.`) } catch { toast('That did not work. The class may be full.') }
  },
  async unpay(id) {
    const { name, amount, member } = data.payments[id]
    const sure = await ask({ title: 'Remove this payment?', danger: true, submit: 'Remove it', body: `<p>${rupees(amount)} from ${safe(name)}. The membership keeps its time. If that is wrong too, change it on the member.</p>` })
    if (sure) act({ [`payments/${id}`]: null, ...(data.members[member]?.paid?.[id] && { [`members/${member}/paid/${id}`]: null }) }, 'The payment is removed.')
  },
  async unstaff(id) {
    const sure = await ask({ title: `Take ${safe(data.staff[id].name)} out of the team?`, danger: true, submit: 'Take out', body: '<p>They can no longer open the front desk. Their own membership stays.</p>' })
    if (sure) act({ [`staff/${id}`]: null }, 'The team is changed.')
  },
}
root.addEventListener('click', event => {
  const button = event.target.closest('button')
  if (!button || button.closest('dialog')) return
  for (const [name, run] of Object.entries(CLICKS)) { const value = button.getAttribute(`data-${name}`); if (value !== null) { run(value); return } }
})
root.addEventListener('input', event => { if (event.target.matches('[data-search]')) { search = event.target.value; $('[data-rows]').innerHTML = memberRows() } })
root.addEventListener('change', event => {
  const { target } = event
  if (target.matches('[data-show]')) { show = target.value; $('[data-rows]').innerHTML = memberRows() }
  if (target.matches('[data-date]')) { date = target.value; draw() }
  if (target.matches('[data-month]')) { month = target.value; draw() }
  if (target.matches('[data-came]')) act({ [`came/${target.dataset.came}`]: target.checked || null })
})
root.addEventListener('submit', event => {
  if (!event.target.matches('[data-staff]')) return
  event.preventDefault()
  const { id, role } = Object.fromEntries(new FormData(event.target))
  if (id) act({ [`staff/${id}`]: { name: data.members[id].name, role } }, `${data.members[id].name} is in the team.`)
})

function denied() {
  root.innerHTML = `<div class="stack"><h1>For the team</h1><p class="lead">This page is for the people who work at the gym. Ask the owner to add you to the team.</p>
    <p class="actions"><a class="btn main" href="/account/">Go to your membership</a></p>
    <details><summary>Is this your gym, and are you setting it up?${icon.plus}</summary><p>The first owner is added in the database, under <b>gym / staff</b>. Your account id is:</p><p><code>${safe(who.id)}</code></p></details></div>`
}

await refresh()
now = content()
around(now)
watchLogin(user => {
  stops.forEach(stop => stop()); stops = []; staff = null; drawn = null
  who = user
  if (!user) { location.href = '/account/'; return }
  stops.push(user.store.watch(`staff/${user.id}`, found => {
    const before = staff
    staff = found
    if (!found) { nowInside('member'); denied(); return }
    nowInside('staff')
    if (before) { drawn = null; draw(); return }
    const watch = (path, first) => stops.push(first ? user.store.watchFrom(path, first, value => { data[path] = value ?? {}; draw() }, () => {}) : user.store.watch(path, value => { data[path] = value ?? {}; if (path === 'site') { now = fill(value); around(now); if (now.ready) $(':scope > .note')?.remove() } draw() }, () => {}))
    watch('members'); watch('payments'); watch('staff'); watch('site'); watch('places', key(Date.now())); watch('came', key(Date.now()))
    draw()
  }, denied))
})
