// Keep the hit area flat. Only its child layers move, so their position
// never feeds back into pointer coordinates.
export function bindParallaxCard(root, { maxTilt = 9 } = {}) {
  const link = root.querySelector('.ug-tilt-link')
  const frame = link.querySelector('.ug-tilt-frame')
  const image = link.querySelector('img')
  const dialog = root.querySelector('dialog')
  const viewport = dialog.querySelector('.ug-image-viewport')
  const zoom = dialog.querySelector('[data-zoom]')
  const closeButton = dialog.querySelector('[data-dismiss]')
  const win = root.ownerDocument.defaultView
  const motion = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const on = (el, type, listener) => el.addEventListener(type, listener, { signal: events.signal })
  const limit = Number.isFinite(maxTilt) ? Math.min(15, Math.max(0, maxTilt)) : 9
  const clamp = n => Math.max(-1, Math.min(1, n))
  let x = 0, y = 0, raf = 0, touch, dragged = false
  const originalPopup = link.getAttribute('aria-haspopup')
  const viewer = image.cloneNode(false)
  viewer.removeAttribute('id')
  viewer.removeAttribute('loading')
  viewport.append(viewer)
  if (dialog.showModal) link.setAttribute('aria-haspopup', 'dialog')

  function draw() {
    raf = 0
    frame.style.setProperty('--ug-tilt-x', (-y * limit).toFixed(2) + 'deg')
    frame.style.setProperty('--ug-tilt-y', (x * limit).toFixed(2) + 'deg')
    frame.style.setProperty('--ug-light-x', (50 - x * 42) + '%')
    frame.style.setProperty('--ug-light-y', (50 - y * 42) + '%')
  }
  function tilt(horizontal, vertical) {
    if (motion.matches || !limit || events.signal.aborted || dialog.open) return
    x = clamp(horizontal)
    y = clamp(vertical)
    if (!raf) raf = win.requestAnimationFrame(draw)
  }
  function reset() {
    win.cancelAnimationFrame(raf)
    x = y = raf = 0
    for (const key of ['tilt-x', 'tilt-y', 'light-x', 'light-y']) frame.style.removeProperty('--ug-' + key)
  }
  function track(event) {
    if (!event.isPrimary || motion.matches || !limit) return
    if (event.pointerType === 'touch' && !touch) return
    if (touch && Math.hypot(event.clientX - touch.x, event.clientY - touch.y) > 8) dragged = true
    const rect = link.getBoundingClientRect()
    if (rect.width && rect.height) {
      tilt(2 * (event.clientX - rect.left) / rect.width - 1, 2 * (event.clientY - rect.top) / rect.height - 1)
    }
  }
  on(link, 'pointerdown', e => {
    if (!e.isPrimary) return
    dragged = false
    if (e.pointerType === 'touch') touch = { x:e.clientX, y:e.clientY }
    track(e)
  })
  on(link, 'pointermove', track)
  on(link, 'pointerup', () => {
    if (touch) reset()
    touch = null
  })
  for (const event of ['pointerleave','pointercancel','blur']) {
    on(link, event, () => { touch = null; reset() })
  }
  on(motion, 'change', reset)
  on(link, 'keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey) return
    if (e.key === ' ') {
      e.preventDefault()
      if (!e.repeat) link.click()
      return
    }
    if (motion.matches || !limit) return
    switch (e.key) {
      case 'ArrowRight': tilt(x + .5, y); break
      case 'ArrowLeft': tilt(x - .5, y); break
      case 'ArrowUp': tilt(x, y - .5); break
      case 'ArrowDown': tilt(x, y + .5); break
      case 'Home': reset(); break
      default: return
    }
    e.preventDefault()
  })

  function setZoom(value) {
    zoom.setAttribute('aria-pressed', String(value))
    viewport.toggleAttribute('data-actual', value)
    viewport.scrollLeft = viewport.scrollTop = 0
  }
  function open() {
    if (events.signal.aborted || dialog.open || !dialog.showModal) return
    reset()
    setZoom(false)
    dialog.showModal()
    closeButton.focus()
  }
  function close() { if (dialog.open) dialog.close() }
  on(link, 'click', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || e.shiftKey || !dialog.showModal) return
    e.preventDefault()
    if (!dragged || e.detail === 0) open()
    dragged = false
  })
  on(zoom, 'click', () => setZoom(!viewport.hasAttribute('data-actual')))
  on(closeButton, 'click', close)
  on(dialog, 'close', () => { if (!dialog.open) setZoom(false) })
  return {
    open, close, reset,
    destroy() {
      if (events.signal.aborted) return
      events.abort()
      close()
      reset()
      setZoom(false)
      viewer.remove()
      if (originalPopup === null) link.removeAttribute('aria-haspopup')
      else link.setAttribute('aria-haspopup', originalPopup)
    }
  }
}
