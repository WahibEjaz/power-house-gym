// The inside of every public page, made from the content. The build writes them into HTML files,
// and the browser writes them again when the owner has changed something since the last build.
import { DAYS, rupees, safe } from './content.js'
import { icon } from './icons.js'

const picture = (name, alt, { width = 1200, height = 960, first } = {}) => `<img src="/images/${name}.webp" width="${width}" height="${height}" alt="${alt}"${first ? ' fetchpriority="high"' : ' loading="lazy"'}>`
const ALT = {
  strength: 'A squat rack with a loaded barbell on the hooks', cardio: 'A yellow jump rope between three training cones', coaching: 'A 16 kilo kettlebell with a stopwatch leaning on it',
  boxing: 'A black heavy bag on a chain with the words Power House', yoga: 'A yellow mat, half rolled up, with a foam roller and a block', women: 'Two yellow dumbbells and a white water bottle',
}
const ticks = items => `<ul class="ticks">${(items ?? []).map(item => `<li>${icon.check}${safe(item)}</li>`).join('')}</ul>`
const withCoach = ({ minutes, coach }) => `${minutes} minutes${coach ? ` with ${safe(coach)}` : ''}`

export const classCard = ({ id, time, minutes, name, coach, places, service }) => `<li class="class" data-class="${safe(id)}" data-service="${safe(service)}">
  <time>${safe(time)}</time><div><b>${safe(name)}</b><span>${withCoach({ minutes, coach })}</span></div><span class="places">${places} places</span>
</li>`

// 'Monday to Saturday', or 'Monday, Wednesday, Friday'
function someDays(days) {
  const all = [...new Set(days)].sort()
  const row = all.length > 2 && all.at(-1) - all[0] === all.length - 1
  return row ? `${DAYS[all[0] - 1]} to ${DAYS[all.at(-1) - 1]}` : all.map(day => DAYS[day - 1]).join(', ')
}

function home({ details, services, plans, classes }) {
  return `
  <section class="hero wrap">
    <div>
      <h1>Lift more than you think</h1>
      <p class="lead">${safe(details.intro)}</p>
      <p class="actions"><a class="btn main" href="/memberships/">See memberships</a><a class="btn" href="/timetable/">Look at the classes</a></p>
    </div>
    ${picture('hero', 'A barbell loaded with red, blue, yellow and green plates', { width: 1800, height: 1200, first: true })}
  </section>

  <section class="wrap part">
    <h2>What you can do here</h2>
    <ul class="tiles">
      ${services.map(({ id, name, line, image }) => `<li class="tile ${id}"><a href="/services/${id}/"><span><b>${safe(name)}</b>${safe(line)}</span>${picture(image, '')}</a></li>`).join('\n      ')}
    </ul>
  </section>

  <section class="part first">
    <div class="wrap"><h2>Your first week</h2></div>
    <div class="floor" aria-hidden="true">${picture('disc', '', { width: 900, height: 900 })}</div>
    <ol class="wrap">
      <li><b>Day one: look around</b><p>A coach shows you the floor, the showers and how the lockers work. You can train right after.</p></li>
      <li><b>Midweek: learn three lifts</b><p>Squat, press and pull, with an empty bar. You leave with a plan on paper.</p></li>
      <li><b>Weekend: try a class</b><p>Pick one from the timetable. By then you know if you want to stay.</p></li>
    </ol>
  </section>

  <section class="wrap part today" data-today>
    <div><h2 data-today-title>Classes on Monday</h2><p class="lead">Book in the member area, and cancel until the class starts.</p><p class="actions"><a class="btn" href="/timetable/">The whole week</a></p></div>
    <ul class="classes">${classes.filter(({ day }) => day === 1).map(classCard).join('')}</ul>
  </section>

  <section class="part call">
    <div class="wrap"><h2>${plans[0].days === 1 ? 'One day' : safe(plans[0].name)} costs ${rupees(plans[0].price)}</h2><p class="lead">Come once, use everything, and then decide.</p><p class="actions"><a class="btn main" href="/memberships/">See memberships</a></p></div>
  </section>`
}

const services = ({ services: all }) => `
  <div class="wrap head"><h1>Services</h1><p class="lead">What you can train here, and what is included.</p></div>
  <ul class="wrap rows">
    ${all.map(({ id, name, line, image, gets }) => `<li><a href="/services/${id}/">${picture(image, '')}<div><h2>${safe(name)}</h2><p class="lead">${safe(line)}</p><p>${(gets ?? []).slice(0, 2).map(safe).join('. ')}.</p></div>${icon['arrow-right']}</a></li>`).join('\n    ')}
  </ul>`

function service({ services: all, classes, coaches }, wanted) {
  const { id, name, line, text, gets, know, coach, image, tool } = all.find(found => found.id === wanted)
  const own = classes.filter(found => found.service === id)
  const others = all.filter(found => found.id !== id)
  const trainer = coaches.find(found => found.name === coach)
  return `
  <article class="wrap service">
    <header><p><a href="/services/">All services</a></p><h1>${safe(name)}</h1><p class="lead">${safe(line)}</p></header>
    ${picture(image, ALT[image], { first: true })}
    <div class="text">
      <p>${safe(text)}</p>
      <h2>What is included</h2>
      ${ticks(gets)}
      ${know ? `<h2>Before you come</h2><p>${safe(know)}</p>` : ''}
    </div>
    <aside>
      <h2>${own.length ? 'Classes' : 'How to start'}</h2>
      ${own.length ? `<ul class="when">${[...new Set(own.map(found => found.name))].map(title => { const same = own.filter(found => found.name === title); return `<li><b>${safe(title)}</b><span>${someDays(same.map(({ day }) => day))} at ${safe(same[0].time)}</span></li>` }).join('')}</ul><a class="btn" href="/timetable/#${id}">Open the timetable</a>` : '<p>Choose a membership and tell us at the desk. You meet your coach on the first visit.</p><a class="btn" href="/memberships/">See memberships</a>'}
      ${trainer ? `<p class="coach"><span aria-hidden="true">${safe(trainer.name[0])}</span><b>${safe(trainer.name)}</b>${safe(trainer.does)}</p>` : ''}
    </aside>
  </article>
  ${tool ? `<section class="wrap part" id="plates">
    <h2>What goes on the bar?</h2>
    <p class="lead">Type the weight you want to lift. The bar counts too.</p>
    <form class="calc" data-calc>
      <div class="field"><label for="weight">Total weight in kg</label><input id="weight" name="weight" type="number" inputmode="decimal" min="0" max="400" step="0.5" value="80"></div>
      <div class="field"><label for="bar">Bar</label><select id="bar" name="bar"><option value="20">20 kg bar</option><option value="15">15 kg bar</option><option value="10">10 kg training bar</option></select></div>
      <div class="loaded" data-loaded aria-hidden="true"></div>
      <p data-answer role="status"></p>
    </form>
  </section>` : ''}
  <nav class="wrap part more" aria-label="Other services"><h2>Also here</h2><ul>${others.map(other => `<li><a href="/services/${other.id}/">${safe(other.name)}</a></li>`).join('')}</ul></nav>`
}

const memberships = ({ plans, questions }) => `
  <div class="wrap head"><h1>Memberships</h1><p class="lead">The longer you stay, the more goes on the bar and the less a visit costs.</p></div>
  <form class="wrap picker" data-picker>
    <div class="bar" aria-hidden="true">${plans.map(({ id }) => `<img src="/images/${id}.webp" width="1300" height="780" alt="" data-bar="${id}"${id === 'quarter' ? '' : ' hidden'}>`).join('')}</div>
    <div class="often"><label for="visits">How often will you come? <b data-visits>3 times a week</b></label><input id="visits" name="visits" type="range" min="1" max="6" value="3"></div>
    <fieldset class="plans"><legend class="hide">Membership</legend>
      ${plans.map(({ id, name, price, plate, text }) => `<label class="plan p${plate}"><input type="radio" name="plan" value="${id}"${id === 'quarter' ? ' checked' : ''}><span><i aria-hidden="true"></i><b>${safe(name)}</b><strong>${rupees(price)}</strong><em data-each="${id}"></em><small>${safe(text)}</small></span></label>`).join('\n      ')}
    </fieldset>
    <div class="chosen">
      ${plans.map(({ id, name, perks }) => `<div data-perks="${id}"${id === 'quarter' ? '' : ' hidden'}><h2>${safe(name)}</h2>${ticks(perks)}</div>`).join('\n      ')}
      <p class="actions"><a class="btn main" href="/account/?plan=quarter" data-take>Reserve ${safe(plans[2].name.toLowerCase())}</a></p>
      <p class="small">You pay at the desk on your first visit. Nothing is charged here.</p>
    </div>
  </form>
  ${questions.length ? `<section class="wrap part questions"><h2>Questions</h2><div>${questions.map(({ question, answer }, i) => `<details${i ? '' : ' open'}><summary>${safe(question)}${icon.plus}</summary><p>${safe(answer)}</p></details>`).join('')}</div></section>` : ''}`

const timetable = ({ details, services: all, classes }) => `
  <div class="wrap head"><h1>Timetable</h1><p class="lead">${safe(details.hours)}. ${safe(details.note)}</p></div>
  <div class="wrap filters" role="group" aria-label="Show">
    <button type="button" data-filter="" aria-pressed="true">All classes</button>
    ${all.filter(({ id }) => classes.some(found => found.service === id)).map(({ id, name }) => `<button type="button" data-filter="${id}" aria-pressed="false">${safe(name)}</button>`).join('\n    ')}
  </div>
  <div class="wrap week" data-week>
    ${DAYS.map((day, i) => { const own = classes.filter(found => found.day === i + 1); return `<section data-day="${i + 1}"><h2>${day}<span data-date></span></h2><ul class="classes">${own.map(classCard).join('')}</ul><p class="none"${own.length ? ' hidden' : ''}>Nothing on this day.</p></section>` }).join('\n    ')}
  </div>`

const lines = text => safe(text).replace(/\n/g, '<br>')
export function footer({ ready, details, coaches }, links) {
  const { hours, address, map, phone, email } = details
  return `<div class="wrap">
      <p class="brand"><i aria-hidden="true"></i>${safe(details.name)}</p>
      <address>${address ? `<span>${/^https:/.test(map) ? `<a href="${safe(map)}">${lines(address)}</a>` : lines(address)}</span>` : ''}${phone ? `<a href="tel:${safe(phone.replace(/[^\d+]/g, ''))}">${safe(phone)}</a>` : ''}${email ? `<a href="mailto:${safe(email)}">${safe(email)}</a>` : ''}<span>${safe(hours)}</span></address>
      <nav aria-label="Footer">${links}</nav>
      <p class="small">${ready ? '' : `We open soon. ${coaches.length ? 'The coaches and prices' : 'The prices'} you see here are examples until then. `}Website by <a href="https://wahib-ejaz-portfolio.vercel.app">Wahib Ejaz</a></p>
    </div>`
}

export const views = { home, services, service, memberships, timetable }
