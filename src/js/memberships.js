import { PLANS, perVisit, rupees } from '../data.js'

const form = document.querySelector('[data-picker]')
const names = { day: 'Reserve a day', month: 'Reserve one month', quarter: 'Reserve three months', year: 'Reserve one year' }

function draw() {
  const plan = form.plan.value
  const visits = Number(form.visits.value)
  form.querySelector('[data-visits]').textContent = visits === 1 ? 'Once a week' : `${visits} times a week`
  for (const found of PLANS) form.querySelector(`[data-each="${found.id}"]`).textContent = `${rupees(perVisit(found, visits))} a visit`
  for (const part of form.querySelectorAll('[data-bar]')) part.hidden = part.dataset.bar !== plan
  for (const part of form.querySelectorAll('[data-perks]')) part.hidden = part.dataset.perks !== plan
  const take = form.querySelector('[data-take]')
  take.textContent = names[plan]
  take.href = `/account/?plan=${plan}`
}

form.addEventListener('input', draw)
form.addEventListener('submit', event => event.preventDefault())
draw()
