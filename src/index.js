import { bindParallaxCard } from './parallax.js'
import { bindLetterGlobe } from './globe.js'
import { bindWordDeck } from './deck.js'
import { bindDemoCode, bindLanyard } from './interactions.js'
export { bindParallaxCard, bindLetterGlobe, bindWordDeck, bindDemoCode, bindLanyard }

// All controllers bind to caller-owned DOM. No work runs at import time.
export function bindToggle(button) {
  const pressed = () => button.getAttribute('aria-pressed') === 'true'
  function setPressed(value) {
    button.setAttribute('aria-pressed', String(Boolean(value)))
  }
  function toggle() { setPressed(!pressed()) }
  setPressed(pressed())
  button.addEventListener('click', toggle)
  return {
    setPressed, toggle,
    destroy() { button.removeEventListener('click', toggle) }
  }
}

export function bindDialog(dialog, { trigger, initialFocus } = {}) {
  let previous
  function open() {
    if (dialog.open) return
    previous = dialog.ownerDocument.activeElement
    dialog.showModal()
    initialFocus?.focus()
  }
  function close(value = '') {
    if (dialog.open) dialog.close(value)
  }
  function dismiss(event) {
    const button = event.target.closest('[data-ug-close]')
    if (button?.closest('dialog') === dialog) close(button.value)
  }
  function restore() {
    if (dialog.open) return
    const doc = dialog.ownerDocument
    // Native dialogs usually restore focus themselves.
    if (doc.activeElement === doc.body && previous?.isConnected) previous.focus()
    previous = null
  }
  trigger?.addEventListener('click', open)
  dialog.addEventListener('click', dismiss)
  dialog.addEventListener('close', restore)
  return {
    open, close,
    destroy() {
      close()
      restore()
      trigger?.removeEventListener('click', open)
      dialog.removeEventListener('click', dismiss)
      dialog.removeEventListener('close', restore)
    }
  }
}

export function bindTabs(root) {
  const list = root.querySelector('[role="tablist"]')
  const tabs = [...list.querySelectorAll('[role="tab"]')]
    .filter(tab => tab.closest('[role="tablist"]') === list)
  const panels = tabs.map(tab => root.ownerDocument.getElementById(tab.getAttribute('aria-controls')))
  if (panels.some(panel => !panel || !root.contains(panel)) || new Set(panels).size !== tabs.length) {
    throw new Error('Each tab needs its own panel inside the group.')
  }
  function enabled(tab) {
    return !tab.disabled && !tab.hidden && tab.getAttribute('aria-disabled') !== 'true'
  }
  function select(tab, focus = false) {
    if (!tabs.includes(tab) || !enabled(tab)) return
    tabs.forEach((item, i) => {
      item.tabIndex = item === tab ? 0 : -1
      item.setAttribute('aria-selected', String(item === tab))
      panels[i].hidden = item !== tab
    })
    if (focus) tab.focus()
  }
  function click(event) { select(event.target.closest('[role="tab"]')) }
  function keydown(event) {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const items = tabs.filter(enabled)
    const i = items.indexOf(event.target)
    if (i < 0) return
    const vertical = list.getAttribute('aria-orientation') === 'vertical'
    const step = !vertical && getComputedStyle(list).direction === 'rtl' ? -1 : 1
    let next
    switch (event.key) {
      case 'Home': next = 0; break
      case 'End': next = items.length - 1; break
      case vertical ? 'ArrowDown' : 'ArrowRight': next = i + step; break
      case vertical ? 'ArrowUp' : 'ArrowLeft': next = i - step; break
      default: return
    }
    event.preventDefault()
    select(items[(next + items.length) % items.length], true)
  }
  select(tabs.find(tab => enabled(tab) && tab.getAttribute('aria-selected') === 'true') || tabs.find(enabled))
  list.addEventListener('click', click)
  list.addEventListener('keydown', keydown)
  return {
    select,
    destroy() {
      list.removeEventListener('click', click)
      list.removeEventListener('keydown', keydown)
    }
  }
}

// Optional convention for initializing a page of examples in one call.
export function bindUI(root) {
  const all = selector => [...root.querySelectorAll(selector)]
  const bindings = []
  try {
    for (const card of all('[data-ug-parallax]')) bindings.push(bindParallaxCard(card))
    for (const code of all('[data-ug-demo-code]')) bindings.push(bindDemoCode(code))
    for (const tag of all('[data-ug-lanyard]')) bindings.push(bindLanyard(tag))
    for (const globe of all('[data-ug-globe]')) bindings.push(bindLetterGlobe(globe))
    for (const deck of all('[data-ug-deck]')) bindings.push(bindWordDeck(deck))
    for (const button of all('[data-ug-toggle]')) bindings.push(bindToggle(button))
    for (const group of all('[data-ug-tabs]')) bindings.push(bindTabs(group))
    for (const trigger of all('[data-ug-open]')) {
      const dialog = (root.ownerDocument || root).getElementById(trigger.getAttribute('aria-controls'))
      if (!dialog || !root.contains(dialog) || dialog.localName !== 'dialog') {
        throw new Error('Expected a dialog identified by aria-controls.')
      }
      bindings.push(bindDialog(dialog, { trigger }))
    }
  } catch (error) {
    bindings.forEach(binding => binding.destroy())
    throw error
  }
  return { destroy() { bindings.forEach(binding => binding.destroy()) } }
}
