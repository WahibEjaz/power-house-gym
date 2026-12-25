// The HTML files: the head, the menu and the footer around the views
import { rupees, safe } from './content.js'
import { icon } from './icons.js'
import { footer, views } from './views.js'

const SITE = 'https://power-house-gym-wahib.vercel.app'
const NAV = [['/services/', 'Services'], ['/timetable/', 'Timetable'], ['/memberships/', 'Memberships']]
const FOOT = `${NAV.map(([to, name]) => `<a href="${to}">${name}</a>`).join(' ')} <a href="/account/">Member area</a>`

function page(content, { path, title, about, view, body, hidden, script = 'site' }) {
  const here = `/${path}`.replace('index.html', '')
  const gym = safe(content.details.name)
  const heading = title ? `${safe(title)} | ${gym}` : `${gym} gym`
  return `<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${heading}</title>
  <meta name="description" content="${safe(about)}">${hidden ? '\n  <meta name="robots" content="noindex">' : ''}
  <meta property="og:type" content="website">
  <meta property="og:title" content="${heading}">
  <meta property="og:description" content="${safe(about)}">
  <meta property="og:url" content="${SITE}${here}">
  <meta property="og:image" content="${SITE}/images/share.jpg">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="canonical" href="${SITE}${here}">
  <link rel="icon" href="/favicon.svg" type="image/svg+xml">
  <link rel="preload" href="/fonts/archivo.woff2" as="font" type="font/woff2" crossorigin>
  <link rel="stylesheet" href="/style.css">
  <script type="module" src="/js/${script}.js"></script>
</head>
<body${view ? ` data-view="${view}"` : ''}>
  <a class="skip" href="#main">Skip to the page</a>
  <header class="top">
    <div class="wrap">
      <a class="brand" href="/"><i aria-hidden="true"></i><span data-gym>${gym}</span></a>
      <button class="menu" type="button" aria-expanded="false" aria-controls="nav">${icon.list}<span>Menu</span></button>
      <nav id="nav" aria-label="Main">
        ${NAV.map(([to, name]) => `<a href="${to}"${here.startsWith(to) ? ' aria-current="page"' : ''}>${name}</a>`).join('\n        ')}
        <a class="btn" href="/account/" data-account>Log in</a>
      </nav>
    </div>
  </header>
  <main id="main">${body}</main>
  <footer data-footer="${safe(FOOT)}">
    ${footer(content, FOOT)}
  </footer>
</body>
</html>
`
}

export function all(content) {
  const { plans, services } = content
  const open = (view, path, title, about) => page(content, { path, title, about, view, body: views[view.split(':')[0]](content, view.split(':')[1]) })
  return {
    'index.html': open('home', 'index.html', '', 'A gym with a weight room, boxing, yoga, conditioning and women\'s hours. See the classes and choose a membership.'),
    'services/index.html': open('services', 'services/index.html', 'Services', 'What you can train here, what is included and what to bring.'),
    ...Object.fromEntries(services.map(({ id, name, line }) => [`services/${id}/index.html`, open(`service:${id}`, `services/${id}/index.html`, name, line)])),
    'timetable/index.html': open('timetable', 'timetable/index.html', 'Timetable', 'The classes of every day of the week, with free places.'),
    'memberships/index.html': open('memberships', 'memberships/index.html', 'Memberships', `From ${rupees(plans[0].price)}. You pay at the desk.`),
    'account/index.html': page(content, { path: 'account/index.html', title: 'Member area', about: 'Log in to see your membership, book classes and keep track of your lifts.', script: 'account', body: '\n  <div class="wrap account" data-account-page><p class="soft" role="status">Loading…</p><noscript>The member area needs JavaScript.</noscript></div>' }),
    'desk/index.html': page(content, { path: 'desk/index.html', title: 'Front desk', about: 'For the team of the gym.', script: 'desk', hidden: true, body: '\n  <div class="wrap desk" data-desk><p class="soft" role="status">Loading…</p><noscript>This page needs JavaScript.</noscript></div>' }),
    '404.html': page(content, { path: '404.html', title: 'Page not found', about: 'This page does not exist.', hidden: true, body: '<div class="wrap head"><h1>This page is not here</h1><p class="lead">The address may have a typing mistake.</p><p class="actions"><a class="btn main" href="/">Go to the start</a></p></div>' }),
    'robots.txt': `User-agent: *\nAllow: /\nDisallow: /desk/\nSitemap: ${SITE}/sitemap.xml\n`,
    'sitemap.xml': `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${['/', '/services/', ...services.map(({ id }) => `/services/${id}/`), '/timetable/', '/memberships/'].map(path => `<url><loc>${SITE}${path}</loc></url>`).join('')}</urlset>\n`,
  }
}
