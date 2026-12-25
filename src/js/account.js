// The member area: log in, sign up, and your own page
import { DEMO } from '../config.js'
import { rupees, safe } from '../content.js'
import { ask, field } from './ask.js'
import { fromKey, key, long, short } from './dates.js'
import { content, refresh } from './live.js'
import { demoRole, enterDemo, isActive, leaveDemo, nowInside, watchLogin, without } from './member.js'
import { around } from './site.js'
import { toast } from './toast.js'

const root = document.querySelector('[data-account-page]')
const params = new URLSearchParams(location.search)
const LIFTS = ['Squat', 'Bench press', 'Deadlift', 'Overhead press', 'Barbell row', 'Pull-up with weight', 'Leg press']

await refresh()
let now = content()
around(now)
const plan = id => now.plans.find(found => found.id === id)
const options = () => now.plans.map(({ id, name, price }) => [id, `${safe(name)}, ${rupees(price)}`])
const classOf = id => now.classes.find(found => found.id === id)

let who, member, waiting = false, stop = () => {}, stopStaff = () => {}

/* ---- Before you are in ---- */

const DEMO_PART = `<div class="demo-part"><p><b>Demo account</b> A gym with sample members. Nothing you do there is real.</p><p class="actions"><button type="button" class="btn small" data-demo="member">Member</button><button type="button" class="btn small" data-demo="owner">Owner</button></p></div>`

function gate(mode = params.get('plan') ? 'signup' : 'login') {
  const signup = mode === 'signup'
  const reset = mode === 'reset'
  root.className = 'wrap account gate'
  root.innerHTML = `
    <div class="stack">
      <h1>${signup ? 'Join the gym' : reset ? 'Set a new password' : 'Member area'}</h1>
      <form class="panel" novalidate>
        <p class="note bad" role="alert" hidden></p>
        ${signup ? field('Your name', 'name', { autocomplete: 'name', maxlength: 60 }) + field('Phone', 'phone', { type: 'tel', autocomplete: 'tel', maxlength: 24, hint: 'So the desk can call you when a class is cancelled' }) : ''}
        ${field('Email', 'email', { type: 'email', autocomplete: 'email' })}
        ${reset ? '' : field('Password', 'password', { type: 'password', autocomplete: signup ? 'new-password' : 'current-password', hint: signup ? 'At least 8 characters' : undefined })}
        ${signup ? `${field('Membership', 'plan', { options: options(), value: params.get('plan') ?? 'month' })}<p class="small soft">You pay at the desk on your first visit, and your time starts then. Nothing is charged here.</p>` : ''}
        <button class="btn main">${signup ? 'Reserve and join' : reset ? 'Send me a link' : 'Log in'}</button>
      </form>
      <p>${signup ? 'Already a member?' : reset ? '' : 'New here?'} <button type="button" class="link" data-mode="${signup || reset ? 'login' : 'signup'}">${signup ? 'Log in' : reset ? 'Back to log in' : 'Join the gym'}</button>${mode === 'login' ? ' &nbsp; <button type="button" class="link" data-mode="reset">Forgot your password?</button>' : ''}</p>
      ${DEMO && mode === 'login' ? DEMO_PART : ''}
    </div>
    <img src="/images/women.webp" width="1200" height="960" alt="">`
  root.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => { gate(button.dataset.mode); root.querySelector('input').focus() }))
  root.querySelectorAll('[data-demo]').forEach(button => button.addEventListener('click', () => {
    enterDemo(button.dataset.demo)
    location.href = button.dataset.demo === 'owner' ? '/desk/' : params.get('next') === 'timetable' ? '/timetable/' : '/account/'
  }))
  root.querySelector('form').addEventListener('submit', event => send(event, mode))
}

const newMember = (id, { name, phone, plan: picked }, email) => ({
  [`members/${id}/name`]: name.trim(), [`members/${id}/email`]: email, [`members/${id}/since`]: Date.now(),
  ...(phone?.trim() && { [`members/${id}/phone`]: phone.trim() }), [`members/${id}/request`]: { plan: picked, at: Date.now() },
})

async function send(event, mode) {
  event.preventDefault()
  const form = event.target
  const problem = form.querySelector('.bad')
  const say = text => { problem.textContent = text; problem.hidden = !text }
  const given = Object.fromEntries(new FormData(form))
  const { name, email, password } = given
  if (mode === 'signup' && name.trim().length < 2) return say('Write your name.')
  if (!/\S+@\S+\.\S+/.test(email)) return say('Write your whole email address.')
  if (mode === 'signup' && password.length < 8) return say('Use at least 8 characters for the password.')
  if (mode === 'login' && !password) return say('Write your password.')
  say('')
  const button = form.querySelector('.btn.main')
  button.disabled = true
  const { online, explain } = await import('./online.js')
  try {
    if (mode === 'login') { await online.logIn(email.trim(), password); if (params.get('next') === 'timetable') location.href = '/timetable/' }
    else if (mode === 'reset') { await online.reset(email.trim()); form.innerHTML = `<p class="note">If there is an account for ${safe(email)}, a link is on its way. Look in the spam folder too.</p>` }
    else {
      waiting = true
      const user = await online.signUp(email.trim(), password)
      await online.update(newMember(user.uid, given, user.email))
    }
  } catch (error) { say(explain(error)); button.disabled = false } finally { waiting = false }
}

// Logged in, but not a member here yet
function finish() {
  root.className = 'wrap account'
  root.innerHTML = `<div class="stack" style="max-width:520px"><h1>Choose a membership</h1><form class="panel"><p class="soft">You are logged in as ${safe(who.email)}.</p>${field('Your name', 'name', { maxlength: 60, minlength: 2, required: '' })}${field('Phone', 'phone', { type: 'tel', maxlength: 24 })}${field('Membership', 'plan', { options: options(), value: params.get('plan') ?? 'month' })}<button class="btn main">Reserve</button><button type="button" class="link" data-out>Log out</button></form></div>`
  root.querySelector('form').addEventListener('submit', event => { event.preventDefault(); act(newMember(who.id, Object.fromEntries(new FormData(event.target)), who.email), 'Your membership is reserved.') })
  root.querySelector('[data-out]').addEventListener('click', leave)
}

/* ---- Your page ---- */

async function act(changes, done) {
  try { await who.store.update(changes); if (done) toast(done); return true } catch { toast('That was not saved. Check your connection and try again.') }
}
async function leave() {
  if (demoRole()) { leaveDemo(); location.href = '/account/' } else await who.store.logOut()
}

function status() {
  const { request, until } = member
  const kind = plan(member.plan) ?? plan(request?.plan) ?? now.plans[0]
  const left = Math.ceil(((until ?? 0) - Date.now()) / 86400000)
  const line = left > 0 ? `${left} ${left === 1 ? 'day' : 'days'} left, until ${long(until)}` : until ? `Ended on ${long(until)}` : 'Starts when you pay at the desk'
  const wanted = plan(request?.plan)
  return `
    <div class="card p${kind.plate}"><div><p>${safe(member.name)}</p><strong>${safe(kind.name)}</strong></div><p>${line}</p></div>
    ${wanted ? `<div class="panel"><h2>${until ? 'Reserved' : 'Pay at the desk'}</h2><p>${safe(wanted.name)} for ${rupees(wanted.price)}. ${left > 0 ? 'Pay at the desk, and it is added to your time.' : 'Pay at the desk on your next visit, and your time starts right then.'}</p><button type="button" class="link" data-unreserve>Take the reservation back</button></div>`
    : `<form class="panel" data-reserve><h2>${left > 0 ? 'Add more time' : 'Get a membership'}</h2>${field('Membership', 'plan', { options: options(), value: member.plan ?? 'month' })}<button class="btn${left > 0 ? '' : ' main'}">Reserve it</button><p class="small soft">You pay at the desk.${left > 0 ? ' The new time starts when the old one ends.' : ''}</p></form>`}`
}

function mine() {
  const today = key(Date.now())
  const booked = Object.entries(member.bookings ?? {}).filter(([date]) => date >= today).flatMap(([date, classes]) => Object.entries(classes).map(([id, place]) => ({ date, place, ...classOf(id) }))).filter(({ name }) => name).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const lifts = Object.entries(member.lifts ?? {}).map(([id, lift]) => ({ id, ...lift })).sort((a, b) => b.at - a.at)
  const best = [...new Set(lifts.map(({ lift }) => lift))].map(name => { const all = lifts.filter(({ lift }) => lift === name); return { name, top: all.reduce((a, b) => (b.kg > a.kg ? b : a)), first: all.at(-1) } })
  const paid = Object.values(member.paid ?? {}).sort((a, b) => b.at - a.at)
  const typing = root.querySelector('[data-lift]') && Object.fromEntries(new FormData(root.querySelector('[data-lift]')))

  root.className = 'wrap account'
  root.innerHTML = `
    <div class="hello"><h1>Hello, ${safe(member.name.split(' ')[0])}</h1><button type="button" class="btn" data-out>${demoRole() ? 'Leave the demo' : 'Log out'}</button></div>
    <div class="boards">
      <div class="stack">
        ${status()}
        <section class="panel"><h2>Your details</h2><dl class="facts"><div><dt>Email</dt><dd>${safe(member.email)}</dd></div><div><dt>Phone</dt><dd>${safe(member.phone) || 'Not given'}</dd></div></dl><p class="actions"><button type="button" class="link" data-edit>Change</button>${demoRole() ? '' : '<button type="button" class="link" data-password>New password</button>'}<button type="button" class="link" data-delete>Leave the gym</button></p></section>
        ${paid.length ? `<section class="panel"><h2>Paid</h2><ul class="lifts">${paid.map(({ plan: id, amount, at }) => `<li><b>${safe(plan(id)?.name ?? id)}</b><strong>${rupees(amount)}</strong><span>${long(at)}</span></li>`).join('')}</ul></section>` : ''}
      </div>
      <div class="stack">
        <section class="panel"><h2>Your classes</h2>${booked.length ? `<ul class="classes">${booked.map(({ date, time, name, coach, id, place }) => `<li class="class"><time>${safe(time)}</time><div><b>${safe(name)}</b><span>${date === today ? 'Today' : short(fromKey(date))}${coach ? ` with ${safe(coach)}` : ''}</span></div><button type="button" class="btn" data-cancel="${date}/${safe(id)}/${place}" aria-label="Cancel ${safe(name)}, ${short(fromKey(date))}">Cancel</button></li>`).join('')}</ul>` : `<p class="soft">${isActive(member) ? 'Nothing booked yet.' : 'You can book classes as soon as your membership is paid.'}</p>`}<p><a class="btn ${booked.length || !isActive(member) ? '' : 'main'}" href="/timetable/">${isActive(member) ? 'Book a class' : 'See the timetable'}</a></p></section>
        <section class="panel"><h2>Your lifts</h2>
          ${best.length ? `<ul class="lifts">${best.map(({ name, top, first }) => `<li><b>${safe(name)}</b><strong>${top.kg} kg x ${top.reps}</strong><button type="button" class="link" data-remove="${top.id}" aria-label="Remove ${safe(name)} ${top.kg} kg">Remove</button><span>${top.kg > first.kg ? `${Math.round((top.kg - first.kg) * 100) / 100} kg more than on ${short(first.at)}` : `Best, on ${short(top.at)}`}</span></li>`).join('')}</ul>` : '<p class="soft">Write down a lift, and see here how it grows.</p>'}
          <form class="stack" data-lift><div class="pair"><div class="field"><label for="lift">Lift</label><select id="lift" name="lift">${LIFTS.map(name => `<option>${name}</option>`).join('')}</select></div><div class="field"><label for="kg">Weight in kg</label><input id="kg" name="kg" type="number" inputmode="decimal" min="1" max="500" step="0.25" required></div><div class="field"><label for="reps">Repetitions</label><input id="reps" name="reps" type="number" inputmode="numeric" min="1" max="50" value="5" required></div></div><div><button class="btn">Save the lift</button></div></form>
        </section>
      </div>
    </div>`

  if (typing) for (const [name, value] of Object.entries(typing)) root.querySelector(`[data-lift] [name="${name}"]`).value = value
  const on = (selector, event, run) => root.querySelectorAll(selector).forEach(found => found.addEventListener(event, run))
  const mineAt = `members/${who.id}`
  on('[data-out]', 'click', leave)
  on('[data-cancel]', 'click', event => { const [date, id, place] = event.currentTarget.dataset.cancel.split('/'); act(without(who.id, date, id, place), `${classOf(id).name} is cancelled.`) })
  on('[data-remove]', 'click', event => act({ [`${mineAt}/lifts/${event.currentTarget.dataset.remove}`]: null }, 'The lift is removed.'))
  on('[data-unreserve]', 'click', () => act({ [`${mineAt}/request`]: null }, 'The reservation is gone.'))
  on('[data-reserve]', 'submit', event => { event.preventDefault(); const picked = new FormData(event.target).get('plan'); act({ [`${mineAt}/request`]: { plan: picked, at: Date.now() } }, 'Reserved. Pay at the desk on your next visit.') })
  on('[data-lift]', 'submit', event => {
    event.preventDefault()
    const { lift, kg, reps } = Object.fromEntries(new FormData(event.target))
    event.target.reset()
    act({ [`${mineAt}/lifts/${Date.now().toString(36)}`]: { lift, kg: Number(kg), reps: Number(reps), at: Date.now() } }, `${lift}: ${kg} kg is saved.`)
  })
  on('[data-edit]', 'click', async () => {
    const given = await ask({ title: 'Your details', body: field('Your name', 'name', { value: safe(member.name), required: '', minlength: 2, maxlength: 60 }) + field('Phone', 'phone', { type: 'tel', value: safe(member.phone), maxlength: 24 }) })
    if (given) act({ [`${mineAt}/name`]: given.name.trim(), [`${mineAt}/phone`]: given.phone.trim() || null }, 'Your details are saved.')
  })
  on('[data-password]', 'click', async () => { try { await who.store.reset(who.email); toast(`A link for a new password is on its way to ${who.email}.`) } catch { toast('The email could not be sent. Try again later.') } })
  on('[data-delete]', 'click', async () => {
    const sure = await ask({ title: 'Leave the gym?', danger: true, submit: 'Delete my membership', body: `<p>Your name, lifts and bookings are deleted.${isActive(member) ? ` You also lose the time until ${long(member.until)}, which you have paid for.` : ''} This cannot be undone.</p>` })
    if (!sure) return
    const freed = booked.reduce((all, { date, id, place }) => ({ ...all, [`places/${date}/${id}/${place}`]: null }), {})
    if (Object.keys(freed).length && !await act(freed)) return
    if (await act({ [mineAt]: null }, 'Your membership is deleted.')) leave()
  })
}

const closed = () => { root.className = 'wrap account'; root.innerHTML = '<div class="stack"><h1>This did not open</h1><p class="lead">The member area does not answer for this account. Try again in a moment, or ask at the desk.</p><p><button type="button" class="btn" data-out>Log out</button></p></div>'; root.querySelector('[data-out]').addEventListener('click', leave) }

watchLogin(user => {
  stop(); stopStaff()
  who = user
  if (!user) { gate(); return }
  let staff
  stopStaff = user.store.watch(`staff/${user.id}`, found => {
    staff = found
    nowInside(staff ? 'staff' : 'member')
    if (staff && !params.has('mine')) location.replace('/desk/')
  }, () => {})
  stop = user.store.watch(`members/${user.id}`, found => {
    member = found
    if (found?.name) mine()
    else if (!waiting) finish()
  }, closed)
})
