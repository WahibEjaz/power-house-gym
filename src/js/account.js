// The member area: log in, sign up, and your own page
import { CLASSES, PLANS, rupees } from '../data.js'
import { fromKey, key, long, short } from './dates.js'
import { cancel, enterDemo, isDemo, leaveDemo, newMember, renew, watchLogin } from './member.js'
import { toast } from './toast.js'

const root = document.querySelector('[data-account-page]')
const params = new URLSearchParams(location.search)
const byId = Object.fromEntries(CLASSES.map(found => [found.id, found]))
const LIFTS = ['Squat', 'Bench press', 'Deadlift', 'Overhead press', 'Barbell row', 'Pull-up with weight', 'Leg press']
const safe = text => String(text).replace(/[&<>"']/g, sign => `&#${sign.charCodeAt()};`)
const plan = id => PLANS.find(found => found.id === id) ?? PLANS[1]
const options = chosen => PLANS.map(({ id, name, price }) => `<option value="${id}"${id === chosen ? ' selected' : ''}>${name}, ${rupees(price)}</option>`).join('')

let who, member, stop = () => {}

/* ---- Before you are in ---- */

function gate(mode = params.get('plan') ? 'signup' : 'login') {
  const signup = mode === 'signup'
  const reset = mode === 'reset'
  root.className = 'wrap account gate'
  root.innerHTML = `
    <div class="stack">
      <h1>${signup ? 'Join the gym' : reset ? 'Set a new password' : 'Member area'}</h1>
      <form class="panel" novalidate>
        <p class="note bad" role="alert" hidden></p>
        ${signup ? '<div class="field"><label for="name">Your name</label><input id="name" name="name" autocomplete="name" maxlength="60" required></div>' : ''}
        <div class="field"><label for="email">Email</label><input id="email" name="email" type="email" autocomplete="email" required></div>
        ${reset ? '' : `<div class="field"><label for="password">Password</label><input id="password" name="password" type="password" autocomplete="${signup ? 'new-password' : 'current-password'}" required${signup ? ' aria-describedby="rule"' : ''}>${signup ? '<span class="hint" id="rule">At least 8 characters</span>' : ''}</div>`}
        ${signup ? `<div class="field"><label for="plan">Membership</label><select id="plan" name="plan">${options(params.get('plan') ?? 'month')}</select></div><p class="small soft">You pay at the desk on your first visit. Nothing is charged here.</p>` : ''}
        <button class="btn main">${signup ? 'Reserve and join' : reset ? 'Send me a link' : 'Log in'}</button>
      </form>
      <p>${signup ? 'Already a member?' : reset ? '' : 'New here?'} <button type="button" class="link" data-mode="${signup || reset ? 'login' : 'signup'}">${signup ? 'Log in' : reset ? 'Back to log in' : 'Join the gym'}</button>${mode === 'login' ? ' &nbsp; <button type="button" class="link" data-mode="reset">Forgot your password?</button>' : ''}</p>
      <p><button type="button" class="btn" data-demo>Look around as a sample member</button></p>
    </div>
    <img src="/images/women.webp" width="1200" height="960" alt="">`
  root.querySelectorAll('[data-mode]').forEach(button => button.addEventListener('click', () => { gate(button.dataset.mode); root.querySelector('input').focus() }))
  root.querySelector('[data-demo]').addEventListener('click', async () => { await enterDemo(); location.href = params.get('next') === 'timetable' ? '/timetable/' : '/account/' })
  root.querySelector('form').addEventListener('submit', event => send(event, mode))
}

async function send(event, mode) {
  event.preventDefault()
  const form = event.target
  const problem = form.querySelector('.bad')
  const say = text => { problem.textContent = text; problem.hidden = !text }
  const { name, email, password, plan: picked } = Object.fromEntries(new FormData(form))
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
      waitingFor = newMember(name.trim(), picked)
      const user = await online.signUp(email.trim(), password)
      await online.update({ [`members/${user.uid}`]: waitingFor })
    }
  } catch (error) { say(explain(error)); button.disabled = false } finally { waitingFor = null }
}
let waitingFor = null // a new member whose details are being saved

// A login from another app, without a membership here
function finish() {
  root.className = 'wrap account'
  root.innerHTML = `<div class="stack" style="max-width:520px"><h1>Choose a membership</h1><form class="panel"><p class="soft">You are logged in as ${safe(who.email)}.</p><div class="field"><label for="name">Your name</label><input id="name" name="name" maxlength="60" minlength="2" required></div><div class="field"><label for="plan">Membership</label><select id="plan" name="plan">${options(params.get('plan') ?? 'month')}</select></div><button class="btn main">Reserve</button><button type="button" class="link" data-out>Log out</button></form></div>`
  root.querySelector('form').addEventListener('submit', event => { event.preventDefault(); const { name, plan: picked } = Object.fromEntries(new FormData(event.target)); act({ [`members/${who.id}`]: newMember(name.trim(), picked) }, 'Your membership is reserved.') })
  root.querySelector('[data-out]').addEventListener('click', leave)
}

/* ---- Your page ---- */

async function act(changes, done) {
  try { await who.store.update(changes); if (done) toast(done) } catch { toast('That was not saved. Check your connection and try again.') }
}
async function leave() {
  if (isDemo()) { leaveDemo(); location.href = '/account/' } else await who.store.logOut()
}

function mine() {
  const kind = plan(member.plan)
  const left = Math.ceil((member.until - Date.now()) / 86400000)
  const today = key(Date.now())
  const booked = Object.entries(member.bookings ?? {}).filter(([date]) => date >= today).flatMap(([date, classes]) => Object.entries(classes).map(([id, place]) => ({ date, place, ...byId[id] }))).filter(({ name }) => name).sort((a, b) => (a.date + a.time).localeCompare(b.date + b.time))
  const lifts = Object.entries(member.lifts ?? {}).map(([id, lift]) => ({ id, ...lift })).sort((a, b) => b.at - a.at)
  const best = [...new Set(lifts.map(({ lift }) => lift))].map(name => { const all = lifts.filter(({ lift }) => lift === name); return { name, top: all.reduce((a, b) => (b.kg > a.kg ? b : a)), first: all.at(-1) } })
  const typing = root.querySelector('[data-lift]') && Object.fromEntries(new FormData(root.querySelector('[data-lift]')))

  root.className = 'wrap account'
  root.innerHTML = `
    <div class="hello"><h1>Hello, ${safe(member.name.split(' ')[0])}</h1><button type="button" class="btn" data-out>${isDemo() ? 'Leave the sample' : 'Log out'}</button></div>
    ${isDemo() ? '<p class="note" style="margin-top:20px">This is a sample member. What you change stays in this browser.</p>' : ''}
    <div class="boards">
      <div class="stack">
        <div class="card p${kind.plate}"><div><p>${safe(member.name)}</p><strong>${kind.name}</strong></div><p>${left > 0 ? `${left} ${left === 1 ? 'day' : 'days'} left, until ${long(member.until)}` : `Ended on ${long(member.until)}`}</p></div>
        <form class="panel" data-renew><h2>${left > 0 ? 'Add more time' : 'Renew'}</h2><div class="field"><label for="more">Membership</label><select id="more" name="plan">${options(member.plan)}</select></div><button class="btn">Reserve it</button><p class="small soft">You pay at the desk. The new time starts when the old one ends.</p></form>
      </div>
      <div class="stack">
        <section class="panel"><h2>Your classes</h2>${booked.length ? `<ul class="classes">${booked.map(({ date, time, name, coach, id, place }) => `<li class="class"><time>${time}</time><div><b>${name}</b><span>${date === today ? 'Today' : short(fromKey(date))} with ${coach}</span></div><button type="button" class="btn" data-cancel="${date}/${id}/${place}" aria-label="Cancel ${name}, ${short(fromKey(date))}">Cancel</button></li>`).join('')}</ul>` : '<p class="soft">Nothing booked yet.</p>'}<p><a class="btn ${booked.length ? '' : 'main'}" href="/timetable/">Book a class</a></p></section>
        <section class="panel"><h2>Your lifts</h2>
          ${best.length ? `<ul class="lifts">${best.map(({ name, top, first }) => `<li><b>${safe(name)}</b><strong>${top.kg} kg x ${top.reps}</strong><button type="button" class="link" data-remove="${top.id}" aria-label="Remove ${safe(name)} ${top.kg} kg">Remove</button><span>${top.kg > first.kg ? `${Math.round((top.kg - first.kg) * 100) / 100} kg more than on ${short(first.at)}` : `Best, on ${short(top.at)}`}</span></li>`).join('')}</ul>` : '<p class="soft">Write down a lift, and see here how it grows.</p>'}
          <form class="stack" data-lift><div class="pair"><div class="field"><label for="lift">Lift</label><select id="lift" name="lift">${LIFTS.map(name => `<option>${name}</option>`).join('')}</select></div><div class="field"><label for="kg">Weight in kg</label><input id="kg" name="kg" type="number" inputmode="decimal" min="1" max="500" step="0.25" required></div><div class="field"><label for="reps">Repetitions</label><input id="reps" name="reps" type="number" inputmode="numeric" min="1" max="50" value="5" required></div></div><div><button class="btn">Save the lift</button></div></form>
        </section>
      </div>
    </div>`

  if (typing) for (const [name, value] of Object.entries(typing)) root.querySelector(`[data-lift] [name="${name}"]`).value = value
  root.querySelector('[data-out]').addEventListener('click', leave)
  root.querySelectorAll('[data-cancel]').forEach(button => button.addEventListener('click', async () => {
    const [date, id, place] = button.dataset.cancel.split('/')
    try { await cancel(who, date, id, place); toast(`${byId[id].name} is cancelled.`) } catch { toast('That did not work. Try again in a moment.') }
  }))
  root.querySelectorAll('[data-remove]').forEach(button => button.addEventListener('click', () => act({ [`members/${who.id}/lifts/${button.dataset.remove}`]: null }, 'The lift is removed.')))
  root.querySelector('[data-renew]').addEventListener('submit', event => {
    event.preventDefault()
    const more = renew(member, new FormData(event.target).get('plan'))
    act({ [`members/${who.id}/plan`]: more.plan, [`members/${who.id}/until`]: more.until }, `Reserved until ${long(more.until)}.`)
  })
  root.querySelector('[data-lift]').addEventListener('submit', event => {
    event.preventDefault()
    const { lift, kg, reps } = Object.fromEntries(new FormData(event.target))
    event.target.reset()
    act({ [`members/${who.id}/lifts/${Date.now().toString(36)}`]: { lift, kg: Number(kg), reps: Number(reps), at: Date.now() } }, `${lift}: ${kg} kg is saved.`)
  })
}

watchLogin(user => {
  stop()
  who = user
  if (!user) { gate(); return }
  stop = user.store.watch(`members/${user.id}`, found => {
    member = found
    if (found) mine()
    else if (!waitingFor) finish()
  }, () => { root.className = 'wrap account'; root.innerHTML = '<div class="stack"><h1>Not open yet</h1><p class="lead">The member area does not answer for this account. Try again later, or look around as a sample member.</p></div>' })
})
