const $ = selector => document.querySelector(selector)
const nav = $('#nav')
const menu = $('.menu')
function setNav(open) {
  nav.classList.toggle('open', open)
  menu.setAttribute('aria-expanded', String(open))
}
menu.addEventListener('click', () => setNav(!nav.classList.contains('open')))
document.addEventListener('click', event => {
  if (!menu.contains(event.target)) setNav(false)
})
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && nav.classList.contains('open')) {
    setNav(false)
    menu.focus()
  }
})
document.addEventListener('focusin', event => {
  if (!event.target.closest('header')) setNav(false)
})
matchMedia('(max-width:930px)').addEventListener('change', () => setNav(false))

const links = Array.from(nav.children)
const sections = links.map(link => $(link.hash))
function updateNav() {
  const bottom = window.scrollY + innerHeight >= document.documentElement.scrollHeight - 2
  const active = bottom ? sections.at(-1) : sections.findLast(section =>
    section.getBoundingClientRect().top <= Math.max(100, innerHeight * 0.34))
  links.forEach((link, i) => {
    if (sections[i] === active) link.setAttribute('aria-current', 'location')
    else link.removeAttribute('aria-current')
  })
}
window.addEventListener('scroll', updateNav, {passive:true})
window.addEventListener('resize', updateNav)
updateNav()

const observer = new IntersectionObserver(entries => {
  for (const {target, isIntersecting} of entries) {
    if (!isIntersecting) continue
    target.classList.add('reveal')
    observer.unobserve(target)
  }
})
document.querySelectorAll('.section h2, .photo, blockquote').forEach(el => observer.observe(el))

const motion = matchMedia('(prefers-reduced-motion: reduce)')
const slides = document.querySelectorAll('.slide')
const stamps = document.querySelectorAll('.stamp')
const art = $('.art')
let current = 0
let manualNavigation = false
let visible = false
let timer

function schedule() {
  clearTimeout(timer)
  const active = !motion.matches && !manualNavigation && visible && !document.hidden &&
    !art.matches(':hover, :focus-within') && !$('#tca').open
  $('#slides').setAttribute('aria-live', active ? 'off' : 'polite')
  if (active) timer = setTimeout(() => showArtwork(1), 6500)
}
function showArtwork(direction, manual = false) {
  if (manual) manualNavigation = true
  slides[current].hidden = true
  stamps[current].hidden = true
  current = (current + slides.length + direction) % slides.length
  const slide = slides[current]
  slide.hidden = false
  stamps[current].hidden = false
  $('.counter b').textContent = String(current+1).padStart(2,'0')
  schedule()
}
motion.addEventListener('change', schedule)
new IntersectionObserver(([entry]) => {
  visible = entry.isIntersecting
  schedule()
}).observe(art)
document.addEventListener('visibilitychange', schedule)
$('.previous').onclick = () => showArtwork(-1, true)
$('.next').onclick = () => showArtwork(1, true)
for (const event of ['mouseenter','mouseleave','focusin']) {
  art.addEventListener(event, schedule)
}
art.addEventListener("focusout", () => requestAnimationFrame(schedule))
$('#tca').addEventListener('close', schedule)
let touch
art.addEventListener('touchstart', e => { touch = e.touches[0] }, {passive:true})
art.addEventListener('touchend', e => {
  if (!touch || $('#tca').open || e.target.closest('a,button,dialog')) return
  const dx = e.changedTouches[0].clientX - touch.clientX
  const dy = e.changedTouches[0].clientY - touch.clientY
  if (Math.abs(dx) > Math.max(50,Math.abs(dy))) showArtwork(dx < 0 ? 1 : -1, true)
})

const form = $('form')
const success = $('.success')
function resetView() {
  form.hidden = false
  success.hidden = true
}

const viewer = $('#viewer')
const viewerImage = viewer.querySelector('img')
let campaignImages, campaignIndex
function showCampaignImage(step) {
  campaignIndex = (campaignIndex + step + campaignImages.length) % campaignImages.length
  const thumbnail = campaignImages[campaignIndex]
  viewerImage.src = thumbnail.getAttribute('src')
  viewerImage.alt = thumbnail.alt
  const name = thumbnail.closest('.campaign').querySelector('h3').textContent
  viewer.querySelector('span').textContent = `${name} · ${campaignIndex + 1} of ${campaignImages.length}`
}
$('.viewer-controls button:first-child').onclick = () => showCampaignImage(-1)
$('.viewer-controls button:last-child').onclick = () => showCampaignImage(1)
viewer.addEventListener('keydown', event => {
  if (event.key === 'ArrowLeft') showCampaignImage(-1)
  if (event.key === 'ArrowRight') showCampaignImage(1)
})
document.querySelectorAll('[aria-haspopup="dialog"]').forEach(button => {
  const dialog = document.getElementById(button.getAttribute('aria-controls'))
  button.onclick = () => {
    if (dialog === viewer) {
      campaignImages = [...button.closest('.campaign').querySelectorAll('.portfolio img')]
      campaignIndex = Math.max(0, campaignImages.indexOf(button.querySelector('img')))
      showCampaignImage(0)
    }
    dialog.showModal()
    schedule()
  }
})
document.querySelectorAll('dialog').forEach(dialog => {
  dialog.querySelector('.close').onclick = () => dialog.close()
  dialog.addEventListener('click', e => {
    const box = dialog.getBoundingClientRect()
    if (e.target === dialog && (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)) dialog.close()
  })
})
document.querySelectorAll('[data-service]').forEach(link => {
  link.onclick = () => {
    link.closest('dialog')?.close()
    resetView()
    form.elements.service.value = link.dataset.service
    if (form.elements.service.hasAttribute('aria-invalid')) clearErrors()
  }
})

$('.success button').onclick = () => {
  resetView()
  form.elements.name.focus()
}
const error = $('.form-error')
const send = form.querySelector('button')
function clearErrors() {
  const field = form.querySelector('[aria-invalid]')
  field?.removeAttribute('aria-invalid')
  field?.removeAttribute('aria-describedby')
  form.querySelector('#field-error')?.remove()
  error.textContent = ''
}
form.addEventListener('input', e => {
  if (e.target.hasAttribute('aria-invalid')) clearErrors()
  else error.textContent = ''
})
form.onsubmit = async event => {
  event.preventDefault()
  if (send.disabled) return
  const data = Object.fromEntries(new FormData(form))
  clearErrors()
  send.disabled = true
  const original = send.innerHTML
  send.textContent = 'Sending…'
  try {
    const response = await fetch(form.action, {
      method:'POST', headers:{'Content-Type':'application/json'}, body:JSON.stringify(data),
      signal: AbortSignal.timeout(15000)
    })
    const result = await response.json()
    if (!response.ok || !result.saved) {
      const field = form.elements.namedItem(result.field)
      if (field) {
        const message = document.createElement('span')
        message.id = 'field-error'
        message.className = 'form-error'
        message.textContent = result.error
        field.after(message)
        field.setAttribute('aria-invalid','true')
        field.setAttribute('aria-describedby',message.id)
        field.focus()
        return
      }
      error.textContent = result.error || 'Unable to send your inquiry. Please try again.'
      return
    }
    form.reset()
    form.hidden = true
    success.hidden = false
    success.focus()
  } catch {
    error.textContent = 'We couldn’t confirm delivery. Please check your connection and try again.'
  } finally {
    send.innerHTML = original
    send.disabled = false
  }
}

const clientToggle = $('.client-toggle')
clientToggle.onclick = () => {
  const paused = $('#client-rows').classList.toggle('paused')
  clientToggle.setAttribute('aria-label', paused ? 'Play company logos' : 'Pause company logos')
}

const filters = $('.filters')
filters.hidden = false
function filterProjects(category) {
  for (const button of filters.children) {
    button.setAttribute('aria-pressed', String(button.dataset.filter === category))
  }
  for (const project of document.querySelectorAll('.campaign')) {
    project.hidden = category !== 'all' && project.dataset.category !== category
  }
}
for (const control of document.querySelectorAll('[data-filter], a[href="#work"]')) {
  control.addEventListener('click', () => filterProjects(control.dataset.filter || 'all'))
}
