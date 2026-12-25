let box, timer
export function toast(text) {
  if (!box) { box = document.createElement('div'); box.setAttribute('role', 'status'); document.body.append(box) }
  box.innerHTML = ''
  const message = document.createElement('p')
  message.className = 'toast'
  message.textContent = text
  box.append(message)
  clearTimeout(timer)
  timer = setTimeout(() => { box.innerHTML = '' }, 4500)
}
