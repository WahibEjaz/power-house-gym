// The part of the Front desk where the owner writes the website
import { byId, rupees, safe } from '../content.js'
import { icon } from '../icons.js'
import { field } from './ask.js'

const lines = text => String(text ?? '').split('\n').map(line => line.trim()).filter(Boolean)
const own = ({ name, line, text, gets, know, coach }) => ({ name, line, text, gets, know, coach })

export function websitePart(root, start, save) {
  let now = structuredClone(start)
  const { details } = now
  const coachOptions = chosen => [['', 'Nobody'], ...now.coaches.map(({ name }) => [safe(name), safe(name)])].map(([id, name]) => `<option value="${id}"${id === safe(chosen ?? '') ? ' selected' : ''}>${name}</option>`).join('')
  const coachRow = ({ id = '', name = '', does = '' } = {}) => `<li class="edit-row" data-id="${safe(id)}"><div class="field"><label>Name<input name="name" value="${safe(name)}" maxlength="40" required></label></div><div class="field"><label>What they teach<input name="does" value="${safe(does)}" maxlength="60"></label></div><button type="button" class="round" data-drop aria-label="Remove ${safe(name) || 'this coach'}">${icon.trash}</button></li>`
  const questionRow = ({ question = '', answer = '' } = {}) => `<li class="edit-row"><div class="stack"><div class="field"><label>Question<input name="question" value="${safe(question)}" maxlength="140" required></label></div><div class="field"><label>Answer<textarea name="answer" rows="2" maxlength="600" required>${safe(answer)}</textarea></label></div></div><button type="button" class="round" data-drop aria-label="Remove this question">${icon.trash}</button></li>`

  root.innerHTML = `<div class="site-edit">
    <form class="panel" data-save="details"><h2>The gym</h2>
      <div class="pair">${field('Name', 'name', { value: safe(details.name), required: '', maxlength: 40 })}${field('Phone', 'phone', { type: 'tel', value: safe(details.phone), maxlength: 24 })}${field('Email', 'email', { type: 'email', value: safe(details.email), maxlength: 120 })}</div>
      <div class="pair">${field('Address', 'address', { value: safe(details.address), rows: 3, maxlength: 200 })}${field('Link to the map', 'map', { type: 'url', value: safe(details.map), maxlength: 300, hint: 'Copy it from Google Maps' })}</div>
      ${field('Opening hours', 'hours', { value: safe(details.hours), required: '', maxlength: 120 })}
      ${field('First lines on the home page', 'intro', { value: safe(details.intro), rows: 2, required: '', maxlength: 220 })}
      ${field('Note above the timetable', 'note', { value: safe(details.note), maxlength: 200 })}
      <div><button class="btn main">Save the gym</button></div></form>
    <form class="panel" data-save="plans"><h2>Memberships</h2>${now.plans.map(plan => `<fieldset class="edit-box" data-id="${plan.id}"><legend>${safe(plan.name)}, ${rupees(plan.price)}</legend><div class="pair"><div class="field"><label>Name<input name="name" value="${safe(plan.name)}" maxlength="30" required></label></div><div class="field"><label>Price in rupees<input name="price" type="number" min="0" max="10000000" value="${plan.price}" required></label></div><div class="field"><label>Days<input name="days" type="number" min="1" max="1100" value="${plan.days}" required></label></div></div><div class="field"><label>One line about it<input name="text" value="${safe(plan.text)}" maxlength="90"></label></div><div class="field"><label>What is included, one on each line<textarea name="perks" rows="4" maxlength="600">${safe((plan.perks ?? []).join('\n'))}</textarea></label></div></fieldset>`).join('')}<div><button class="btn main">Save the memberships</button></div></form>
    <form class="panel" data-save="coaches"><h2>Coaches</h2><ul class="stack" data-list>${now.coaches.map(coachRow).join('')}</ul><p class="actions"><button type="button" class="btn" data-more="coach">Add a coach</button><button class="btn main">Save the coaches</button></p></form>
    <form class="panel" data-save="services"><h2>Services</h2>${now.services.map(service => `<details class="edit-box" data-id="${service.id}"><summary>${safe(service.name)}${icon.plus}</summary><div class="stack"><div class="pair"><div class="field"><label>Name<input name="name" value="${safe(service.name)}" maxlength="40" required></label></div><div class="field"><label>Coach<select name="coach">${coachOptions(service.coach)}</select></label></div></div><div class="field"><label>One line about it<input name="line" value="${safe(service.line)}" maxlength="120" required></label></div><div class="field"><label>Text<textarea name="text" rows="4" maxlength="900">${safe(service.text)}</textarea></label></div><div class="field"><label>What is included, one on each line<textarea name="gets" rows="4" maxlength="600">${safe((service.gets ?? []).join('\n'))}</textarea></label></div><div class="field"><label>What to know before coming<textarea name="know" rows="2" maxlength="400">${safe(service.know)}</textarea></label></div></div></details>`).join('')}<div><button class="btn main">Save the services</button></div></form>
    <form class="panel" data-save="questions"><h2>Questions and answers</h2><ul class="stack" data-list>${now.questions.map(questionRow).join('')}</ul><p class="actions"><button type="button" class="btn" data-more="question">Add a question</button><button class="btn main">Save the questions</button></p></form>
  </div>`

  const read = (box, ...names) => Object.fromEntries(names.map(name => [name, box.querySelector(`[name="${name}"]`).value.trim()]))
  const SAVE = {
    details: form => { now.details = read(form, 'name', 'phone', 'email', 'address', 'map', 'hours', 'intro', 'note'); return [{ 'site/details': now.details }, 'The details of the gym are saved.'] },
    plans(form) {
      const plans = Object.fromEntries([...form.querySelectorAll('[data-id]')].map(box => { const given = read(box, 'name', 'price', 'days', 'text', 'perks'); return [box.dataset.id, { ...given, price: Number(given.price), days: Number(given.days), perks: lines(given.perks) }] }))
      now.plans = now.plans.map(plan => ({ ...plan, ...plans[plan.id] }))
      return [{ 'site/plans': plans }, 'The memberships are saved.']
    },
    coaches(form) {
      const before = now.coaches
      const coaches = [...form.querySelectorAll('li')].map((row, i) => ({ id: row.dataset.id || `c${Date.now().toString(36)}${i}`, ...read(row, 'name', 'does') }))
      // Classes and services know their coach by name, so a new name or a goodbye goes there too
      const named = Object.fromEntries(before.map(({ id, name }) => [name, coaches.find(coach => coach.id === id)?.name ?? '']))
      const rename = item => ({ ...item, coach: named[item.coach] ?? item.coach })
      now = { ...now, coaches, classes: now.classes.map(rename), services: now.services.map(rename) }
      return [{ 'site/coaches': byId(coaches), 'site/classes': byId(now.classes), 'site/services': Object.fromEntries(now.services.map(service => [service.id, own(service)])) }, 'The coaches are saved.']
    },
    services(form) {
      const services = Object.fromEntries([...form.querySelectorAll('[data-id]')].map(box => { const given = read(box, 'name', 'coach', 'line', 'text', 'gets', 'know'); return [box.dataset.id, { ...given, gets: lines(given.gets) }] }))
      now.services = now.services.map(service => ({ ...service, ...services[service.id] }))
      return [{ 'site/services': services }, 'The services are saved.']
    },
    questions(form) { const all = [...form.querySelectorAll('li')].map(row => read(row, 'question', 'answer')); return [{ 'site/questions': byId(all.map((item, i) => ({ id: `q${String(i).padStart(2, '0')}`, ...item }))) }, 'The questions are saved.'] },
  }

  root.querySelectorAll('form').forEach(form => form.addEventListener('submit', async event => {
    event.preventDefault()
    const button = form.querySelector('.btn.main')
    button.disabled = true
    const coach = form.dataset.save === 'coaches'
    if (await save(...SAVE[form.dataset.save](form)) && coach) {
      form.querySelector('[data-list]').innerHTML = now.coaches.map(coachRow).join('')
      root.querySelectorAll('[data-save="services"] [data-id]').forEach(box => { box.querySelector('[name="coach"]').innerHTML = coachOptions(now.services.find(({ id }) => id === box.dataset.id).coach) })
    }
    button.disabled = false
  }))
  // A closed part with an empty field has to open, or the browser cannot show what is missing
  root.addEventListener('invalid', event => event.target.closest('details')?.setAttribute('open', ''), true)
  root.addEventListener('click', event => {
    const button = event.target.closest('button')
    if (button?.dataset.more) { const list = button.closest('form').querySelector('[data-list]'); list.insertAdjacentHTML('beforeend', button.dataset.more === 'coach' ? coachRow() : questionRow()); list.lastElementChild.querySelector('input').focus() }
    else if (button?.hasAttribute('data-drop')) button.closest('li').remove()
  })
}
