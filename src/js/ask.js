// A question in a window: resolves to the answers of its form, or to null
import { icon } from '../icons.js'

export function ask({ title, body = '', submit = 'Save', danger, wide, check, ready }) {
  return new Promise(resolve => {
    const box = document.createElement('dialog')
    box.className = `ask${wide ? ' wide' : ''}`
    box.setAttribute('aria-labelledby', 'ask-title')
    box.innerHTML = `<form method="dialog" novalidate><div class="ask-top"><h2 id="ask-title">${title}</h2><button type="button" class="round" data-close aria-label="Close">${icon.x}</button></div><p class="note bad" role="alert" hidden></p>${body}<div class="actions">${submit ? `<button class="btn ${danger ? 'danger' : 'main'}">${submit}</button>` : ''}<button type="button" class="btn" data-close>${submit ? 'Go back' : 'Close'}</button></div></form>`
    document.body.append(box)
    const form = box.querySelector('form')
    let answer = null
    box.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => box.close()))
    form.addEventListener('submit', async event => {
      event.preventDefault()
      const given = Object.fromEntries(new FormData(form))
      const wrong = [...form.elements].find(field => !field.checkValidity?.())
      const problem = wrong ? `${form.querySelector(`label[for="${wrong.id}"]`)?.firstChild.textContent.trim() ?? 'This field'}: ${wrong.validationMessage}` : check?.(given)
      if (problem) { const note = form.querySelector('.bad'); note.textContent = problem; note.hidden = false; wrong?.focus(); return }
      answer = given
      box.close()
    })
    box.addEventListener('close', () => { box.remove(); resolve(answer) })
    box.showModal()
    ready?.(form, box)
  })
}
export const field = (label, name, { type = 'text', value = '', hint, options, rows, ...rest } = {}) => {
  const id = `f-${name}`
  const more = Object.entries(rest).filter(([, given]) => given !== undefined && given !== false).map(([key, given]) => ` ${key}="${given}"`).join('')
  const input = options ? `<select id="${id}" name="${name}"${more}>${options.map(([key, text]) => `<option value="${key}"${String(key) === String(value) ? ' selected' : ''}>${text}</option>`).join('')}</select>`
    : rows ? `<textarea id="${id}" name="${name}" rows="${rows}"${more}>${value}</textarea>`
      : `<input id="${id}" name="${name}" type="${type}" value="${value}"${more}>`
  return `<div class="field"><label for="${id}">${label}</label>${input}${hint ? `<span class="hint">${hint}</span>` : ''}</div>`
}
