// Sample the surface at equal-area intervals. Letters face the viewer even
// at the limb, where size and contrast fall off with depth.
const tau = Math.PI * 2
const palette = ['#f2fbff', '#98efff', '#d2dfff', '#77d6ff', '#f0f6ff', '#a2bcff']

function surface(letters) {
  const count = 224
  return Array.from({ length: count }, (_, i) => {
    const y = 1 - (2 * i + 1) / count
    const r = Math.sqrt(1 - y * y)
    const longitude = i * Math.PI * (3 - Math.sqrt(5))
    return {
      x: Math.sin(longitude) * r, y, z: Math.cos(longitude) * r,
      letter: letters[i % letters.length], color: palette[i % palette.length]
    }
  })
}

function measure(ctx, points, family) {
  ctx.font = '48px ' + family
  ctx.direction = 'rtl'
  ctx.textAlign = 'center'
  ctx.textBaseline = 'alphabetic'
  const metrics = new Map()
  for (const point of points) {
    if (!metrics.has(point.letter)) {
      const m = ctx.measureText(point.letter)
      const height = m.actualBoundingBoxAscent + m.actualBoundingBoxDescent
      const width = m.actualBoundingBoxLeft + m.actualBoundingBoxRight
      metrics.set(point.letter, {
        x: (m.actualBoundingBoxLeft - m.actualBoundingBoxRight) / 2 || 0,
        y: (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2 || 12,
        size: Math.max(26, width || 0, height || 0)
      })
    }
    point.metrics = metrics.get(point.letter)
  }
}

function paint(ctx, points, yaw, pitch) {
  const { width, height } = ctx.canvas
  // The halo spans 84% of the CSS square. Reserve the space between
  // the projected centres and its edge for the ink, including diacritics.
  const edge = Math.min(width, height) * .42
  const radius = edge * .93
  const cy = Math.cos(yaw), sy = Math.sin(yaw)
  const cp = Math.cos(pitch), sp = Math.sin(pitch)
  ctx.setTransform(1, 0, 0, 1, 0, 0)
  ctx.clearRect(0, 0, width, height)
  for (const p of points) {
    const x = p.x * cy + p.z * sy
    const z = p.z * cy - p.x * sy
    const y = p.y * cp - z * sp
    p.depth = z * cp + p.y * sp
    // A small axial tilt, with the same orientation in RTL and LTR.
    p.left = width / 2 + radius * (.96 * x - .28 * y)
    p.top = height / 2 + radius * (.28 * x + .96 * y)
  }
  points.sort((a, b) => a.depth - b.depth)
  for (const p of points) {
    const front = Math.max(0, p.depth)
    const inkSize = radius * (.071 + .088 * front)
    const room = edge - Math.hypot(p.left - width / 2, p.top - height / 2) - 2
    // A centred square of side s fits inside a circle of radius s / sqrt(2).
    const scale = Math.min(inkSize, Math.max(0, room) * Math.SQRT2) / p.metrics.size
    ctx.setTransform(scale, 0, 0, scale, p.left, p.top)
    ctx.globalAlpha = p.depth < 0 ? .28 + .20 * p.depth : .28 + .72 * Math.sqrt(front)
    ctx.fillStyle = p.color
    ctx.fillText(p.letter, p.metrics.x, p.metrics.y)
  }
}

export function bindLetterGlobe(root, { autoplay = true } = {}) {
  const doc = root.ownerDocument
  const win = doc.defaultView
  const sky = root.querySelector('.ug-sky')
  const still = sky.querySelector('.ug-still')
  const controls = root.querySelector('.ug-globe-controls')
  const motion = controls.querySelector('[data-motion]')
  const letters = Array.from(still.textContent.replace(/\s/g, '')).slice(0, 64)
  const canvas = doc.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!ctx || !letters.length || !win.requestAnimationFrame) {
    const noop = () => {}
    return { play: noop, pause: noop, rotate: noop, destroy: noop }
  }
  const points = surface(letters)
  const media = win.matchMedia('(prefers-reduced-motion: reduce)')
  const events = new win.AbortController()
  const on = (target, event, fn) => target.addEventListener(event, fn, { signal: events.signal })
  let playing = autoplay && !media.matches
  let visible = !win.IntersectionObserver
  let frame = 0, last = 0, yaw = .3, pitch = .24, drag
  const alive = () => !events.signal.aborted
  const active = () => alive() && visible && !doc.hidden && playing && !drag
  function draw() { paint(ctx, points, yaw, pitch) }
  function tick(time) {
    frame = 0
    if (!active()) return
    if (!last || time - last >= 32) {
      if (last) yaw = (yaw + Math.min(time - last, 80) * tau / 52000) % tau
      last = time
      draw()
    }
    frame = win.requestAnimationFrame(tick)
  }
  function sync() {
    if (!alive()) return
    motion.dataset.motion = playing ? 'pause' : 'play'
    motion.setAttribute('aria-label', playing ? motion.dataset.pause : motion.dataset.play)
    motion.title = motion.getAttribute('aria-label')
    if (active()) {
      if (!frame) frame = win.requestAnimationFrame(tick)
    } else {
      win.cancelAnimationFrame(frame)
      frame = last = 0
    }
  }
  function resize() {
    if (!alive()) return
    const size = Math.min(sky.clientWidth, sky.clientHeight)
    if (!size) return
    const pixels = Math.min(1400, Math.ceil(size * Math.min(2.5, win.devicePixelRatio || 1)))
    if (canvas.width !== pixels || canvas.height !== pixels) canvas.width = canvas.height = pixels
    measure(ctx, points, win.getComputedStyle(still).fontFamily)
    draw()
  }
  function play() { playing = true; sync() }
  function pause() { playing = false; sync() }
  function rotate(degrees) {
    if (!alive() || !Number.isFinite(degrees)) return
    yaw += (degrees % 360) * tau / 360
    draw()
  }
  on(motion, 'click', () => playing ? pause() : play())
  on(controls.querySelector('[data-left]'), 'click', () => rotate(-20))
  on(controls.querySelector('[data-right]'), 'click', () => rotate(20))
  on(media, 'change', () => { if (media.matches) pause() })
  on(doc, 'visibilitychange', sync)
  on(sky, 'pointerdown', e => {
    if (drag || e.button !== 0 || !e.isPrimary) return
    sky.setPointerCapture(e.pointerId)
    drag = { id: e.pointerId, x: e.clientX, y: e.clientY, yaw, pitch }
    sync()
  })
  on(sky, 'pointermove', e => {
    if (e.pointerId !== drag?.id) return
    const ratio = 3 / Math.max(1, sky.clientHeight)
    yaw = drag.yaw + (e.clientX - drag.x) * ratio
    pitch = Math.max(-1.4, Math.min(1.4, drag.pitch - (e.clientY - drag.y) * ratio))
    draw()
  })
  function release(e) {
    if (e.pointerId !== drag?.id) return
    drag = null
    sync()
  }
  for (const type of ['pointerup', 'pointercancel', 'lostpointercapture']) on(sky, type, release)

  canvas.setAttribute('aria-hidden', 'true')
  sky.append(canvas)
  still.hidden = true
  controls.hidden = false
  const resizeObserver = win.ResizeObserver && new win.ResizeObserver(resize)
  if (resizeObserver) resizeObserver.observe(sky)
  else on(win, 'resize', resize)
  const observer = win.IntersectionObserver && new win.IntersectionObserver(entries => {
    visible = entries[entries.length - 1].isIntersecting
    sync()
  })
  observer?.observe(sky)
  resize()
  doc.fonts?.ready.then(resize)
  sync()
  return {
    play, pause, rotate,
    destroy() {
      if (!alive()) return
      events.abort()
      if (drag && sky.hasPointerCapture(drag.id)) sky.releasePointerCapture(drag.id)
      win.cancelAnimationFrame(frame)
      observer?.disconnect()
      resizeObserver?.disconnect()
      canvas.remove()
      controls.hidden = true
      still.hidden = false
      motion.removeAttribute('aria-label')
      motion.removeAttribute('title')
      motion.dataset.motion = ''
    }
  }
}
