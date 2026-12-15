import { servePages, prefix } from './pages-preview.js'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import { readFile } from 'node:fs/promises'
import { serve } from './serve.js'
import { chrome } from './chrome.js'
import { checkGlobe } from './globe-test.js'
import { checkFeatures } from './feature-test.js'
import { examples, snippet } from '../catalog/examples.js'

// Standalone pages avoid inheriting the catalog's CSP for inline module scripts.
const fixtures = new Map()
for (const lang of ['en','ug']) {
  for (const item of [...examples(lang), ...examples(lang, true)]) {
    fixtures.set('/example-' + lang + '-' + item.id, '<!doctype html><meta charset="utf-8">' + snippet(item, lang))
  }
}
const pages = process.argv.includes('--pages')
const server = pages ? await servePages(0, fixtures) : serve(0, fixtures)
await once(server, 'listening')
let browser
try {
  browser = await chrome()
  const { send, evaluate, wait, resize } = browser
  const base = 'http://127.0.0.1:' + server.address().port + (pages ? prefix : '/')
  if (pages) {
    const review = JSON.parse(await readFile(new URL('../release/review.json',import.meta.url),'utf8'))
    for (const [name,sha] of Object.entries(review.pages)) {
      if (name==='.nojekyll') continue
      const response = await fetch(base+name)
      assert.equal(response.status,200,name)
      const { createHash } = await import('node:crypto')
      assert.equal(createHash('sha256').update(Buffer.from(await response.arrayBuffer())).digest('hex'),sha,name)
    }
    assert.equal((await fetch(new URL('/src/styles.css', base))).status,404)
    console.log('PASS staged file hashes, strict project subpath',prefix)
  }
  await resize(1440)
  await browser.load(base)
  await checkGlobe(browser)
  await checkFeatures(browser)
  await browser.load(base + '?collection=basics')
  await wait("!!document.querySelector('#demo-button')")
  await evaluate(`
    window.q = s => document.querySelector(s)
    window.all = s => Array.from(document.querySelectorAll(s))
    window.isActive = s => q(s) === document.activeElement
    window.errors = []
    addEventListener('error', e => errors.push(e.message))
    addEventListener('unhandledrejection', e => errors.push(String(e.reason)))
    if (document.documentElement.lang !== 'en') q('#language').click()
  `)
  const check = async expression => assert.ok(await evaluate(expression), expression)
  const click = selector => evaluate(`q('${selector}').click()`)
  const focus = selector => evaluate(`q('${selector}').focus()`)
  const key = async (key, code, number) => {
    for (const type of ['keyDown','keyUp']) {
      await send('Input.dispatchKeyEvent', { type, key, code, windowsVirtualKeyCode: number, text: key === 'Enter' && type === 'keyDown' ? '\r' : '' })
    }
  }
  const space = () => key(' ', 'Space', 32)
  const enter = () => key('Enter','Enter',13)
  const escape = () => key('Escape','Escape',27)
  const tab = () => key('Tab','Tab',9)
  const closeSheet = async () => {
    await escape()
    await wait("!q('#sheet').open && !q('.sheet-body').children.length")
  }

  await check("all('.tile:not([hidden])').length === 9 && q('.ug-card img').naturalWidth > 0")
  await check("all('button').every(b => b.textContent.trim() || b.getAttribute('aria-label'))")
  await check("all('input').every(i => i.labels.length || i.getAttribute('aria-label'))")
  await check("all('[id]').length === new Set(all('[id]').map(el => el.id)).size")
  await key('/', 'Slash', 191)
  await check("isActive('#search')")
  await send('Input.insertText', {text:'كۇنۇپكا'})
  await check("all('.tile:not([hidden])').length === 1 && !q('#demo-button').hidden")
  await click('[data-category=forms]')
  await check("!q('#empty').hidden")
  await click('#reset')
  await click('[data-category=forms]')
  await check("all('.tile:not([hidden])').length === 3")
  await click('[data-category=grid]')
  console.log('PASS bilingual search, filters, empty state, reset, labels and unique IDs')

  await focus('#demo-button .ug-button')
  await space()
  await check("q('#demo-button .ug-button').ariaPressed === 'true' && q('.ug-on').offsetWidth > 0")
  await tab()
  await check("isActive('#demo-button .ug-square')")
  await enter()
  await check("q('#demo-button .ug-square').ariaPressed === 'true'")
  await tab()
  await check("isActive('#demo-button h2 button')")
  await focus('.ug-input input')
  await send('Input.insertText', {text:'invalid'})
  await check("!q('.ug-input input').validity.valid")
  await send('Input.insertText', {text:'@example.org'})
  await check("q('.ug-input input').validity.valid")
  await click('.ug-card button')
  await check("q('.ug-card button').ariaPressed === 'true'")
  await focus('[role=switch]')
  await space()
  await check("!q('[role=switch]').checked")
  await focus('#demo-checkbox input')
  await space()
  await check("!q('#demo-checkbox input').checked")
  await focus('summary')
  await enter()
  await check("q('details').open")
  await check("all('.ug-badge').length === 3")
  console.log('PASS native controls, validation, pressed states, disclosure and badges')

  await focus('[data-ug-open]')
  await enter()
  await check("q('#welcome').open && isActive('[data-ug-close]')")
  await escape()
  await wait("!q('#welcome').open && isActive('[data-ug-open]')")
  await focus('#demo-dialog h2 button')
  await enter()
  await check("isActive('#close')")
  await focus('#sheet [data-ug-open]')
  await enter()
  await check("all('dialog[open]').length === 2")
  await enter()
  await wait("isActive('#sheet [data-ug-open]') && !q('#welcome').open")
  await closeSheet()
  await check("isActive('#demo-dialog h2 button')")
  console.log('PASS native dialogs, nested previews, Escape, focus return')

  await focus('#books')
  await key('ArrowRight','ArrowRight',39)
  await check("isActive('#articles') && !q('#article-count').hidden")
  await key('End','End',35)
  await check("isActive('#audio')")
  await key('Home','Home',36)
  await check("isActive('#books')")
  await click('#language')
  await check("document.documentElement.dir === 'rtl' && document.documentElement.lang === 'ug'")
  await focus('#books')
  await key('ArrowRight','ArrowRight',39)
  await check("isActive('#audio') && !q('#audio-count').hidden")
  await evaluate("q('#articles').disabled = true")
  await key('ArrowRight','ArrowRight',39)
  await check("isActive('#books')")
  await check("getComputedStyle(q('.ug-input input')).direction === 'ltr'")
  console.log('PASS RTL and LTR keyboard navigation, disabled tabs, mixed text direction')

  // Keep clipboard checks inside the disposable profile.
  await evaluate("Object.defineProperty(navigator,'clipboard',{value:{writeText: async text => window.copied = text}}); void 0")
  for (const lang of ['ug','en']) {
    if (lang === 'en') await click('#language')
    for (const item of examples(lang, true)) {
      await click('#demo-' + item.id + ' [data-mode=source]')
      await click('.copy')
      assert.equal(await evaluate('window.copied'), snippet(item, lang))
      await click('[data-view=preview]')
      await check("q('#sheet .ug-ui').offsetWidth > 0")
      await closeSheet()
      await check(`q('#demo-${item.id} .ug-ui').offsetWidth > 0`)
    }
  }
  await click('#demo-input [data-mode=source]')
  for (const [index, file] of [[2,'styles.css'], [3,'index.js']]) {
    await click('.files button:nth-child(' + index + ')')
    await wait("!q('.copy').disabled")
    await click('.copy')
    assert.equal(await evaluate('window.copied'), await readFile(new URL('../src/' + file, import.meta.url),'utf8'))
  }
  await evaluate("navigator.clipboard.writeText = async () => {throw Error('denied')}; void 0")
  await click('.copy')
  await check("window.getSelection().toString().trimEnd() === q('code').textContent.trimEnd()")
  await click('.guide-link')
  await check("q('#heading').textContent === 'Getting started' && q('#sheet').open")
  await closeSheet()
  console.log('PASS 18 basic preview/source pairs, CSS and JS, simulated clipboard and denial fallback, usage guide')

  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await check("getComputedStyle(q('[role=switch]'),'::before').transitionDuration === '0s'")
  await click('#theme')
  await check("document.documentElement.dataset.ugTheme === 'dark'")
  for (const locale of ['en','ug']) {
    if (locale === 'ug') await click('#language')
    for (const width of [320,375,393,600,680,768,1024,1081,1230,1440]) {
      await resize(width, 800)
      const overflowing = await evaluate(`all('html, .bar, .tile, .stage, #categories, .ug-ui, .toolbar').filter(el => el.scrollWidth > el.clientWidth + 1).map(el => el.className || el.tagName)`)
      assert.deepEqual(overflowing, [], locale + ' overflow at ' + width + ': ' + overflowing)
      await click('#demo-card [data-mode=source]')
      await check("q('.sheet-body').scrollWidth <= q('.sheet-body').clientWidth + 1")
      await closeSheet()
    }
  }
  console.log('PASS reduced motion, dark theme and basic layouts at 10 widths in both locales')

  for (const lang of ['ug','en']) {
    for (const item of [...examples(lang), ...examples(lang, true)]) {
      await evaluate(`new Promise(resolve => {
        const frame = document.createElement('iframe')
        frame.id = 'fixture'
        frame.onload = () => resolve(true)
        frame.src = './example-${lang}-${item.id}'
        document.body.append(frame)
      })`)
      await check(`getComputedStyle(q('#fixture').contentDocument.querySelector('.ug-ui')).getPropertyValue('--ug-blue') !== ''`)
      await check(`getComputedStyle(q('#fixture').contentDocument.querySelector('.ug-ui')).direction === '${lang==='ug'?'rtl':'ltr'}'`)
      await check("Array.from(q('#fixture').contentDocument.querySelectorAll('[hidden]')).every(el => !el.getClientRects().length)")
      if (item.id === 'button') await check(`(() => {
        const b = q('#fixture').contentDocument.querySelector('button')
        b.click()
        return b.ariaPressed === 'true'
      })()`)
      if (item.id === 'map') await check("q('#fixture').contentDocument.querySelector('.ug-tilt-print img').naturalWidth === 741")
      if (item.id === 'globe') await check("!!q('#fixture').contentDocument.querySelector('.ug-sky canvas')")
      await evaluate("q('#fixture').remove()")
    }
  }
  await check(`(async () => {
    const { bindToggle } = await import('./src/index.js')
    const button = document.createElement('button')
    const binding = bindToggle(button)
    button.click()
    binding.destroy()
    button.click()
    return button.ariaPressed === 'true'
  })()`)
  assert.deepEqual(await evaluate('errors'), [])
  console.log('PASS all 30 isolated bilingual snippets and toggle teardown')
} finally {
  server.close()
  await browser?.close()
}
