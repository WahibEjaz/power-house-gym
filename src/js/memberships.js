import { perVisit, rupees } from '../content.js'

export function start({ plans }) {
  const form = document.querySelector('[data-picker]')
  function draw() {
    const chosen = form.plan.value
    const visits = Number(form.visits.value)
    form.querySelector('[data-visits]').textContent = visits === 1 ? 'Once a week' : `${visits} times a week`
    for (const plan of plans) form.querySelector(`[data-each="${plan.id}"]`).textContent = `${rupees(perVisit(plan, visits))} a visit`
    for (const part of form.querySelectorAll('[data-bar]')) part.hidden = part.dataset.bar !== chosen
    for (const part of form.querySelectorAll('[data-perks]')) part.hidden = part.dataset.perks !== chosen
    const take = form.querySelector('[data-take]')
    take.textContent = `Reserve ${plans.find(({ id }) => id === chosen).name.toLowerCase()}`
    take.href = `/account/?plan=${chosen}`
  }
  form.addEventListener('input', draw)
  form.addEventListener('submit', event => event.preventDefault())
  draw()
}
