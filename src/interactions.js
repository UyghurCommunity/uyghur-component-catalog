// No form submission, external service, personal data, or secret values.
// Both sample sequences are deliberately visible.
export function bindDemoCode(root, { seconds = 30 } = {}) {
  const fields = [...root.querySelectorAll('.ug-digits input')]
  if (fields.length !== 6) throw new Error('Expected six demo fields.')
  const hint = root.querySelector('[data-sample]')
  const verify = root.querySelector('[data-verify]')
  const resend = root.querySelector('[data-resend]')
  const remaining = root.querySelector('[data-seconds]')
  const message = root.querySelector('[role=status]')
  const events = new AbortController()
  const options = { signal: events.signal }
  const samples = ['123456', '246810']
  let current = 0, timer
  const digits = text => text.replace(/[٠-٩۰-۹]/g, d => String(d.charCodeAt(0) & 15)).replace(/[^0-9]/g, '')
  function reset() {
    delete root.dataset.feedback
    message.textContent = ''
    for (const field of fields) field.removeAttribute('aria-invalid')
  }
  function countdown() {
    clearInterval(timer)
    const until = Date.now() + (Number.isFinite(seconds) ? Math.max(1, seconds) : 30) * 1000
    function update() {
      const left = Math.max(0, Math.ceil((until - Date.now()) / 1000))
      remaining.textContent = left ? ' (' + left + 's)' : ''
      resend.disabled = left > 0
      if (!left) clearInterval(timer)
    }
    update()
    timer = setInterval(update, 1000)
  }
  function put(start, text) {
    const value = digits(text)
    if (!value) return
    reset()
    if (value.length >= fields.length) start = 0
    const chars = value.slice(0, fields.length - start)
    for (let i = 0; i < chars.length; i++) fields[start + i].value = chars[i]
    fields[Math.min(fields.length - 1, start + chars.length)].focus()
  }
  function check() {
    const empty = fields.find(field => !field.value)
    const correct = fields.map(field => field.value).join('') === samples[current]
    root.dataset.feedback = correct ? 'success' : 'error'
    message.textContent = empty ? message.dataset.missing : correct ? message.dataset.success : message.dataset.error
    for (const field of fields) field.setAttribute('aria-invalid', String(empty ? !field.value : !correct))
    if (!correct) (empty || fields[0]).focus()
  }
  fields.forEach((field, i) => {
    field.addEventListener('focus', () => field.select(), options)
    field.addEventListener('click', () => field.select(), options)
    field.addEventListener('paste', e => {
      e.preventDefault()
      put(i, e.clipboardData.getData('text'))
    }, options)
    field.addEventListener('input', e => {
      reset()
      const value = digits(field.value)
      field.value = ''
      if (value) put(i, e.data?.length === 1 ? digits(e.data) || value : value)
    }, options)
    field.addEventListener('keydown', e => {
      if (e.metaKey || e.altKey || e.ctrlKey) return
      switch (e.key) {
        case 'ArrowLeft': fields[i - 1]?.focus(); break
        case 'ArrowRight': fields[i + 1]?.focus(); break
        case 'Home': fields[0].focus(); break
        case 'End': fields[5].focus(); break
        case 'Enter': check(); break
        case 'Backspace':
          if (field.value || !i) return
          fields[i - 1].value = ''
          fields[i - 1].focus()
          reset()
          break
        default: return
      }
      e.preventDefault()
    }, options)
  })
  verify.addEventListener('click', check, options)
  resend.addEventListener('click', () => {
    if (resend.disabled) return
    reset()
    current = 1 - current
    hint.textContent = samples[current]
    for (const field of fields) field.value = ''
    countdown()
    fields[0].focus()
    message.textContent = message.dataset.renewed
  }, options)
  hint.textContent = samples[0]
  countdown()
  return {
    destroy() {
      clearInterval(timer)
      events.abort()
      reset()
      remaining.textContent = ''
      resend.disabled = true
      hint.textContent = samples[0]
      for (const field of fields) field.value = ''
    }
  }
}

export function bindLanyard(root) {
  const pendant = root.querySelector('.ug-pendant')
  const faces = [...root.querySelectorAll('[data-motif]')]
  const back = root.querySelector('.ug-pass-back')
  const flip = root.querySelector('[data-flip]')
  const change = root.querySelector('[data-cycle]')
  const caption = root.querySelector('[role=status]')
  const events = new AbortController()
  let index = 0, reversed = false
  function render() {
    faces.forEach((face, i) => { face.hidden = reversed || i !== index })
    back.hidden = !reversed
    caption.textContent = reversed ? back.textContent.trim() : faces[index].textContent.trim()
    flip.setAttribute('aria-pressed', String(reversed))
    root.dataset.swing = String((index + Number(reversed)) % 2)
  }
  function next() {
    if (events.signal.aborted) return
    index = (index + 1) % faces.length
    reversed = false
    render()
  }
  function turn() {
    if (events.signal.aborted) return
    reversed = !reversed
    render()
  }
  for (const button of [pendant, change]) button.addEventListener('click', next, { signal: events.signal })
  flip.addEventListener('click', turn, { signal: events.signal })
  render()
  return {
    next, flip: turn,
    destroy() {
      events.abort()
      index = 0
      reversed = false
      render()
      delete root.dataset.swing
    }
  }
}
