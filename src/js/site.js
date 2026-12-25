// Runs on every page: the menu on phones, and the name of the login button
const button = document.querySelector('.menu')
const nav = document.querySelector('#nav')

const show = open => { nav.classList.toggle('open', open); button.setAttribute('aria-expanded', open) }
button.addEventListener('click', () => show(button.getAttribute('aria-expanded') !== 'true'))
addEventListener('keydown', event => { if (event.key === 'Escape' && nav.classList.contains('open')) { show(false); button.focus() } })

try { if (localStorage.getItem('gym-inside')) document.querySelector('[data-account]').textContent = 'My gym' } catch { /* private window */ }
