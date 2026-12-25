// Which plates go on each side of the bar
const PLATES = [[25, 42, 160], [20, 36, 160], [15, 30, 160], [10, 25, 160], [5, 20, 120], [2.5, 17, 96], [1.25, 14, 74]]

export function load(total, bar) {
  let side = (total - bar) / 2
  const plates = []
  for (const [kilos] of PLATES) while (side >= kilos - 1e-9) { plates.push(kilos); side -= kilos }
  return { plates, rest: Math.round(side * 200) / 100 }
}

export function start() {
  const form = document.querySelector('[data-calc]')
  if (!form) return
  const draw = () => {
    const total = Number(form.weight.value)
    const bar = Number(form.bar.value)
    const { plates, rest } = load(total, bar)
    const drawing = form.querySelector('[data-loaded]')
    drawing.innerHTML = '<i class="collar"></i>' + plates.map(kilos => `<i class="k${kilos >= 5 ? kilos : 's'}">${kilos >= 5 ? kilos : ''}</i>`).join('')
    plates.forEach((kilos, i) => {
      const [, wide, high] = PLATES.find(([found]) => found === kilos)
      Object.assign(drawing.children[i + 1].style, { width: `${wide}px`, height: `${high}px` })
    })
    const count = [...new Set(plates)].map(kilos => { const many = plates.filter(found => found === kilos).length; return `${many > 1 ? `${many} x ` : ''}${kilos} kg` })
    const answer = form.querySelector('[data-answer]')
    if (!form.weight.value || !form.weight.checkValidity()) answer.textContent = 'Type a weight between 0 and 400 kg, in steps of half a kilo.'
    else if (total < bar) answer.textContent = `That is lighter than the empty bar. Take the ${bar > 10 ? 'lighter bar or ' : ''}dumbbells.`
    else if (total === bar) answer.textContent = 'Nothing. The empty bar is enough.'
    else answer.textContent = `On each side: ${count.join(', ') || 'nothing'}.${rest ? ` That is ${total - rest} kg, the closest you get with these plates.` : ''}`
  }
  form.addEventListener('input', draw)
  form.addEventListener('submit', event => event.preventDefault())
  draw()
}
