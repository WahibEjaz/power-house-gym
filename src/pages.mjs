import { readFile } from 'node:fs/promises'
import { CLASSES, COACHES, DAYS, HOURS, PLANS, QUESTIONS, rupees, SERVICES } from './data.js'

const SITE = 'https://power-house-gym-wahib.vercel.app'
const icons = {}
async function loadIcons(...names) {
  for (const name of names) icons[name] = (await readFile(`node_modules/@phosphor-icons/core/assets/bold/${name}-bold.svg`, 'utf8')).replace('<svg ', '<svg class="icon" aria-hidden="true" ')
}

const NAV = [['/services/', 'Services'], ['/timetable/', 'Timetable'], ['/memberships/', 'Memberships']]

function page({ path, title, about, body, scripts = [] }) {
  const here = `/${path}`.replace('index.html', '')
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${title}</title>
  <meta name="description" content="${about}">
  <meta property="og:type" content="website">
  <meta property="og:title" content="${title}">
  <meta property="og:description" content="${about}">
  <meta property="og:url" content="${SITE}${here}">
  <meta property="og:image" content="${SITE}/images/share.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${SITE}${here}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">
  ${['site', ...scripts].map(name => `<script type="module" src="/js/${name}.js"></script>`).join('\n  ')}
</head>
<body>
  <a class="skip" href="#main">Skip to the page</a>
  <header class="top">
    <div class="wrap">
      <a class="brand" href="/"><i aria-hidden="true"></i>Power House</a>
      <button class="menu" type="button" aria-expanded="false" aria-controls="nav">${icons.list}<span>Menu</span></button>
      <nav id="nav" aria-label="Main">
        ${NAV.map(([to, name]) => `<a href="${to}"${here.startsWith(to) ? ' aria-current="page"' : ''}>${name}</a>`).join('\n        ')}
        <a class="btn" href="/account/" data-account>Log in</a>
      </nav>
    </div>
  </header>
  <main id="main">${body}</main>
  <footer>
    <div class="wrap">
      <p class="brand"><i aria-hidden="true"></i>Power House</p>
      <p>${HOURS}</p>
      <nav aria-label="Footer">${NAV.map(([to, name]) => `<a href="${to}">${name}</a>`).join(' ')} <a href="/account/">Member area</a></nav>
      <p class="small">A student project by <a href="https://wahibejaz.vercel.app">Wahib Ejaz</a>. The gym, its coaches and its prices are invented. <a href="https://github.com/WahibEjaz/power-house-gym">Code on GitHub</a></p>
    </div>
  </footer>
</body>
</html>
`
}

const picture = (name, alt, { width = 1200, height = 960, first, className = '' } = {}) => `<img src="/images/${name}.webp" width="${width}" height="${height}" alt="${alt}"${className && ` class="${className}"`}${first ? ' fetchpriority="high"' : ' loading="lazy"'}>`
const ALT = {
  strength: 'A squat rack with a loaded barbell on the hooks', cardio: 'A yellow jump rope between three training cones', coaching: 'A 16 kilo kettlebell with a stopwatch leaning on it',
  boxing: 'A black heavy bag on a chain with the words Power House', yoga: 'A yellow mat, half rolled up, with a foam roller and a block', women: 'Two yellow dumbbells and a white water bottle',
}

const classCard = ({ id, time, minutes, name, coach, places, service }) => `<li class="class" data-class="${id}" data-service="${service}">
  <time>${time}</time><div><b>${name}</b><span>${minutes} minutes with ${coach}</span></div><span class="places" data-places="${places}">${places} places</span>
</li>`

/* ---- Home ---- */

const home = () => page({
  path: 'index.html', title: 'Power House Gym', scripts: ['timetable'],
  about: 'A gym with a weight room, boxing, yoga, conditioning and women\'s hours. See the classes and choose a membership.',
  body: `
  <section class="hero wrap">
    <div>
      <h1>Lift more than you think</h1>
      <p class="lead">Weights, boxing, yoga, and coaches who show you how. Open every day from 6 in the morning.</p>
      <p class="actions"><a class="btn main" href="/memberships/">See memberships</a><a class="btn" href="/timetable/">Look at the classes</a></p>
    </div>
    ${picture('hero', 'A barbell loaded with red, blue, yellow and green plates', { width: 1800, height: 1200, first: true })}
  </section>

  <section class="wrap part">
    <h2>What you can do here</h2>
    <ul class="tiles">
      ${SERVICES.map(({ id, name, line, image }) => `<li class="tile ${id}"><a href="/services/${id}/"><span><b>${name}</b>${line}</span>${picture(image, '')}</a></li>`).join('\n      ')}
    </ul>
  </section>

  <section class="part first">
    <div class="wrap"><h2>Your first week</h2></div>
    <div class="floor" aria-hidden="true">${picture('disc', '', { width: 900, height: 900 })}</div>
    <ol class="wrap">
      <li><b>Day one: look around</b><p>A coach shows you the floor, the showers and how the lockers work. You can train right after.</p></li>
      <li><b>Midweek: learn three lifts</b><p>Squat, press and pull, with an empty bar. You leave with a plan on paper.</p></li>
      <li><b>Weekend: try a class</b><p>Boxing, yoga or the Sunday circuit. By then you know if you want to stay.</p></li>
    </ol>
  </section>

  <section class="wrap part today" data-today>
    <div><h2 data-today-title>Classes on Monday</h2><p class="lead">Book in the member area, and cancel until the class starts.</p><p class="actions"><a class="btn" href="/timetable/">The whole week</a></p></div>
    <ul class="classes">${CLASSES.filter(({ day }) => day === 1).map(classCard).join('')}</ul>
  </section>

  <section class="part call">
    <div class="wrap"><h2>One day costs ${rupees(PLANS[0].price)}</h2><p class="lead">Come once, use everything, and then decide.</p><p class="actions"><a class="btn main" href="/memberships/">See memberships</a></p></div>
  </section>`,
})

/* ---- Services ---- */

const services = () => page({
  path: 'services/index.html', title: 'Services | Power House Gym',
  about: 'Weight room, conditioning, personal training, boxing, yoga and women\'s hours. What is included and what to bring.',
  body: `
  <div class="wrap head"><h1>Services</h1><p class="lead">All six are part of every membership. Only personal training has a limit.</p></div>
  <ul class="wrap rows">
    ${SERVICES.map(({ id, name, line, image, gets }) => `<li><a href="/services/${id}/">${picture(image, '')}<div><h2>${name}</h2><p class="lead">${line}</p><p>${gets.slice(0, 2).join('. ')}.</p></div>${icons['arrow-right']}</a></li>`).join('\n    ')}
  </ul>`,
})

const service = ({ id, name, line, text, gets, know, coach, image, tool }) => {
  const own = CLASSES.filter(found => found.service === id)
  const others = SERVICES.filter(found => found.id !== id)
  return page({
    path: `services/${id}/index.html`, title: `${name} | Power House Gym`, about: line, scripts: tool ? ['plates'] : [],
    body: `
  <article class="wrap service">
    <header><p><a href="/services/">All services</a></p><h1>${name}</h1><p class="lead">${line}</p></header>
    ${picture(image, ALT[image], { first: true })}
    <div class="text">
      <p>${text}</p>
      <h2>What is included</h2>
      <ul class="ticks">${gets.map(item => `<li>${icons.check}${item}</li>`).join('')}</ul>
      <h2>Before you come</h2>
      <p>${know}</p>
    </div>
    <aside>
      <h2>${own.length ? 'Classes' : 'How to start'}</h2>
      ${own.length ? `<ul class="when">${[...new Set(own.map(found => found.name))].map(title => { const all = own.filter(found => found.name === title); return `<li><b>${title}</b><span>${all.length > 5 ? 'Monday to Saturday' : all.map(({ day }) => DAYS[day - 1]).join(', ')} at ${all[0].time}</span></li>` }).join('')}</ul><a class="btn" href="/timetable/#${id}">Open the timetable</a>` : '<p>Choose a membership and tell us at the desk. You meet your coach on the first visit.</p><a class="btn" href="/memberships/">See memberships</a>'}
      <p class="coach"><span aria-hidden="true">${coach[0]}</span><b>${coach}</b>${COACHES[coach]}</p>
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
  <nav class="wrap part more" aria-label="Other services"><h2>Also here</h2><ul>${others.map(other => `<li><a href="/services/${other.id}/">${other.name}</a></li>`).join('')}</ul></nav>`,
  })
}

/* ---- Memberships ---- */

const memberships = () => page({
  path: 'memberships/index.html', title: 'Memberships | Power House Gym', scripts: ['memberships'],
  about: `From ${rupees(PLANS[0].price)} for a day to ${rupees(PLANS[3].price)} for a year. All classes included, and you pay at the desk.`,
  body: `
  <div class="wrap head"><h1>Memberships</h1><p class="lead">The longer you stay, the more goes on the bar and the less a visit costs.</p></div>
  <form class="wrap picker" data-picker>
    <div class="bar" aria-hidden="true">${PLANS.map(({ id }) => `<img src="/images/${id}.webp" width="1300" height="780" alt="" data-bar="${id}"${id === 'quarter' ? '' : ' hidden'}>`).join('')}</div>
    <div class="often"><label for="visits">How often will you come? <b data-visits>3 times a week</b></label><input id="visits" name="visits" type="range" min="1" max="6" value="3"></div>
    <fieldset class="plans"><legend class="hide">Membership</legend>
      ${PLANS.map(({ id, name, price, plate, text }) => `<label class="plan p${plate}"><input type="radio" name="plan" value="${id}"${id === 'quarter' ? ' checked' : ''}><span><i aria-hidden="true"></i><b>${name}</b><strong>${rupees(price)}</strong><em data-each="${id}"></em><small>${text}</small></span></label>`).join('\n      ')}
    </fieldset>
    <div class="chosen">
      ${PLANS.map(({ id, name, perks }) => `<div data-perks="${id}"${id === 'quarter' ? '' : ' hidden'}><h2>${name}</h2><ul class="ticks">${perks.map(perk => `<li>${icons.check}${perk}</li>`).join('')}</ul></div>`).join('\n      ')}
      <p class="actions"><a class="btn main" href="/account/?plan=quarter" data-take>Reserve three months</a></p>
      <p class="small">You pay at the desk on your first visit. Nothing is charged here.</p>
    </div>
  </form>
  <section class="wrap part questions"><h2>Questions</h2><div>${QUESTIONS.map(([question, answer], i) => `<details${i ? '' : ' open'}><summary>${question}${icons.plus}</summary><p>${answer}</p></details>`).join('')}</div></section>`,
})

/* ---- Timetable ---- */

const timetable = () => page({
  path: 'timetable/index.html', title: 'Timetable | Power House Gym', scripts: ['timetable'],
  about: 'Boxing, yoga, circuits and strength classes for every day of the week, with free places.',
  body: `
  <div class="wrap head"><h1>Timetable</h1><p class="lead">${HOURS}. The upper floor is for women only from Monday to Saturday, 10 to 1 and 4 to 6.</p></div>
  <div class="wrap filters" role="group" aria-label="Show">
    <button type="button" data-filter="" aria-pressed="true">All classes</button>
    ${SERVICES.filter(({ id }) => CLASSES.some(found => found.service === id)).map(({ id, name }) => `<button type="button" data-filter="${id}" aria-pressed="false">${name}</button>`).join('\n    ')}
  </div>
  <div class="wrap week" data-week>
    ${DAYS.map((day, i) => `<section data-day="${i + 1}"><h2>${day}<span data-date></span></h2><ul class="classes">${CLASSES.filter(found => found.day === i + 1).map(classCard).join('')}</ul><p class="none" hidden>Nothing on this day.</p></section>`).join('\n    ')}
  </div>`,
})

/* ---- Account ---- */

const account = () => page({
  path: 'account/index.html', title: 'Member area | Power House Gym', scripts: ['account'],
  about: 'Log in to see your membership, book classes and keep track of your lifts.',
  body: `
  <div class="wrap account" data-account-page><p class="soft" role="status">Loading…</p><noscript>The member area needs JavaScript.</noscript></div>`,
})

const missing = () => page({ path: '404.html', title: 'Page not found | Power House Gym', about: 'This page does not exist.', body: '<div class="wrap head"><h1>This page is not here</h1><p class="lead">The address may have a typing mistake.</p><p class="actions"><a class="btn main" href="/">Go to the start</a></p></div>' })

export async function all() {
  await loadIcons('list', 'check', 'plus', 'arrow-right')
  return {
    'index.html': home(), 'services/index.html': services(), 'memberships/index.html': memberships(), 'timetable/index.html': timetable(), 'account/index.html': account(), '404.html': missing(),
    ...Object.fromEntries(SERVICES.map(found => [`services/${found.id}/index.html`, service(found)])),
    'robots.txt': `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/services/', ...SERVICES.map(({ id }) => `/services/${id}/`), '/timetable/', '/memberships/'].map(path => `<url><loc>${SITE}${path}</loc></url>`).join('')}</urlset>\n`,
  }
}
