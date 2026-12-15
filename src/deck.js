// Word cards stay in the document as readable content without a controller.
export function bindWordDeck(root) {
  const cards = [...root.querySelectorAll('[data-word]')]
  const controls = root.querySelector('.ug-deck-controls')
  const counter = controls.querySelector('output')
  const previous = controls.querySelector('[data-prev]')
  const next = controls.querySelector('[data-next]')
  if (!cards.length) throw new Error('A word deck needs at least one card.')
  let index = 0
  const events = new AbortController()
  const options = { signal: events.signal }
  function select(position) {
    if (events.signal.aborted || !Number.isInteger(position)) return
    index = ((position % cards.length) + cards.length) % cards.length
    cards.forEach((card, i) => { card.hidden = i !== index })
    counter.textContent = (index + 1) + ' / ' + cards.length
  }
  previous.addEventListener('click', () => select(index - 1), options)
  next.addEventListener('click', () => select(index + 1), options)
  controls.addEventListener('keydown', event => {
    if (event.altKey || event.ctrlKey || event.metaKey) return
    const step = getComputedStyle(controls).direction === 'rtl' ? -1 : 1
    switch (event.key) {
      case 'ArrowRight': select(index + step); break
      case 'ArrowLeft': select(index - step); break
      case 'Home': select(0); break
      case 'End': select(cards.length - 1); break
      default: return
    }
    event.preventDefault()
  }, options)
  select(0)
  controls.hidden = cards.length < 2
  return {
    select,
    getIndex() { return index },
    destroy() {
      events.abort()
      controls.hidden = true
      counter.textContent = ''
      cards.forEach(card => { card.hidden = false })
    }
  }
}
