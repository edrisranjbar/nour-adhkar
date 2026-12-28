const menu = document.querySelector('.menu')
const header = menu.closest('header')
menu.hidden = false
function toggleMenu(open) {
  menu.setAttribute('aria-expanded', String(open))
}
menu.onclick = () => toggleMenu(menu.getAttribute('aria-expanded') !== 'true')
document.addEventListener('click', e => {
  if (!menu.contains(e.target)) toggleMenu(false)
})
document.addEventListener('focusin', e => {
  if (!header.contains(e.target)) toggleMenu(false)
})
document.addEventListener('keydown', e => {
  if (e.key === 'Escape' && menu.getAttribute('aria-expanded') === 'true') {
    toggleMenu(false)
    menu.focus()
  }
})

const digits = new Intl.NumberFormat('fa-IR', { minimumIntegerDigits: 2, useGrouping: false })
function clock(seconds) {
  const t = Math.floor(seconds)
  const parts = [Math.floor(t / 60) % 60, t % 60]
  if (t >= 3600) parts.unshift(Math.floor(t / 3600))
  return parts.map(n => digits.format(n)).join(':')
}
for (const audio of document.querySelectorAll('audio')) {
  const ui = document.querySelector('#controls').content.firstElementChild.cloneNode(true)
  ui.setAttribute('aria-label', audio.getAttribute('aria-label'))
  const play = ui.querySelector('.play')
  const error = ui.querySelector('[role=alert]')
  const seek = ui.querySelector('input')
  const skips = ui.querySelectorAll('[data-skip]')
  const speed = ui.querySelector('select')
  const [elapsed, total] = ui.querySelectorAll('.times span')
  function sync() {
    const ready = Number.isFinite(audio.duration) && audio.duration > 0
    seek.disabled = !ready
    for (const button of skips) button.disabled = !ready
    seek.max = ready ? Math.ceil(audio.duration) : 0
    seek.value = audio.currentTime
    elapsed.textContent = clock(audio.currentTime)
    total.textContent = ready ? clock(audio.duration) : '–:–'
    seek.setAttribute('aria-valuetext', elapsed.textContent + ' از ' + total.textContent)
    seek.style.setProperty('--played', (ready ? audio.currentTime / audio.duration * 100 : 0) + '%')
    play.classList.toggle('playing', !audio.paused)
    play.setAttribute('aria-label', audio.paused ? 'پخش' : 'مکث')
    if (audio.paused) play.classList.remove('waiting')
  }
  for (const event of ['timeupdate','durationchange','play','pause','ended']) audio.addEventListener(event, sync)
  audio.onwaiting = () => play.classList.toggle('waiting', !audio.paused)
  audio.onplaying = () => play.classList.remove('waiting')
  audio.onerror = () => {
    error.hidden = false
    play.classList.remove('waiting')
    sync()
  }
  play.onclick = async () => {
    if (!audio.paused) return audio.pause()
    error.hidden = true
    if (audio.error) audio.load()
    play.classList.add('waiting')
    try { await audio.play() }
    catch (e) {
      if (e.name !== 'AbortError') audio.onerror()
    }
  }
  seek.oninput = () => { audio.currentTime = Number(seek.value); sync() }
  for (const button of skips) button.onclick = () => {
    audio.currentTime = Math.max(0, Math.min(audio.duration, audio.currentTime + Number(button.dataset.skip)))
    sync()
  }
  speed.onchange = () => {
    audio.defaultPlaybackRate = audio.playbackRate = Number(speed.value)
  }
  sync()
  audio.after(ui)
  audio.controls = false
  audio.hidden = true
}
