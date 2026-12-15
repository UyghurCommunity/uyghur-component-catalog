import { checkMap } from './map-test.js'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { examples, snippet, markup } from '../catalog/examples.js'

export async function checkFeatures({ evaluate, send, wait, resize }) {
  const check = async expr => assert.ok(await evaluate(expr), expr)
  const click = selector => evaluate(`q('${selector}').click()`)
  const focus = selector => evaluate(`q('${selector}').focus()`)
  const press = async (key, number) => {
    for (const type of ['keyDown','keyUp']) await send('Input.dispatchKeyEvent', {
      type, key, code: key, windowsVirtualKeyCode: number,
      text: key === 'Enter' && type === 'keyDown' ? '\r' : ''
    })
  }
  const close = async () => {
    await click('#close')
    await wait("!q('.sheet-body').children.length")
  }
  const paste = text => evaluate(`(() => {
    const clipboardData = new DataTransfer()
    clipboardData.setData('text/plain', ${JSON.stringify(text)})
    document.activeElement.dispatchEvent(new ClipboardEvent('paste', {clipboardData, bubbles:true, cancelable:true}))
  })()`)
  await evaluate(`
    window.q = s => document.querySelector(s)
    window.all = s => Array.from(document.querySelectorAll(s))
    window.errors = []
    addEventListener('error', e => errors.push(e.message))
    addEventListener('unhandledrejection', e => errors.push(String(e.reason)))
    window.digits = () => all('.ug-digits input').map(i=>i.value).join('')
    Object.defineProperty(navigator, 'clipboard', {value: {writeText: async text => window.copied = text}})
  `)
  await check("all('.tile').length === 6 && !q('#demo-button')")
  for (const lang of ['en','ug']) {
    if (await evaluate('document.documentElement.lang') !== lang) await click('#language')
    await check("all('button').every(b => b.textContent.trim() || b.getAttribute('aria-label'))")
    await check("all('input').every(i => i.labels.length || i.getAttribute('aria-label'))")
    for (const [term,id] of [['Kashgari','map'],['قەشقىرى','map'],['نان','lanyard'],['alphabet','globe'],['قۇياش','deck'],['phone','code'],['جىلغا','reading']]) {
      await focus('#search')
      await send('Input.insertText', {text:term})
      await check(`all('.tile:not([hidden])').length === 1 && !q('#demo-${id}').hidden`)
      await click('#clear')
    }
    await click('[data-category=motion]')
    await check("all('.tile:not([hidden])').length === 3")
    await click('[data-category=grid]')
    await checkMap({evaluate, send, wait, resize}, lang)
    await focus('[data-next]')
    if (lang === 'ug') await press('ArrowLeft',37)
    else await press('ArrowRight',39)
    await check("!q('[data-scene=moon]').hidden")
    await press('End',35)
    await check("!q('[data-scene=star]').hidden")
    await click('[data-next]')
    await check("!q('[data-scene=sun]').hidden")
    await click('.ug-pendant')
    await check("!q('[data-motif=nan]').hidden")
    await focus('[data-cycle]')
    await press('Enter',13)
    await check("!q('[data-motif=anar]').hidden")
    await click('[data-flip]')
    await check("!q('.ug-pass-back').hidden && q('[data-flip]').ariaPressed === 'true'")
    await click('[data-flip]')
    await click('[data-cycle]')
    await check("!q('[data-motif=doppa]').hidden")
    await focus('.ug-story summary')
    await press('Enter',13)
    await check("q('.ug-story').open && q('.ug-passage p').offsetHeight > 0")
    await click('.ug-story summary')
    await focus('.ug-digits input')
    await send('Input.insertText', {text:'1'})
    await check("document.activeElement === all('.ug-digits input')[1]")
    await press('Backspace',8)
    await check("document.activeElement === q('.ug-digits input') && !digits()")
    await paste('٩٨۷-۶ ٥٤')
    await click('[data-verify]')
    await check("digits() === '987654' && q('.ug-code').dataset.feedback === 'error'")
    await paste('123 456')
    await press('Enter',13)
    await check("digits() === '123456' && q('.ug-code').dataset.feedback === 'success'")
    await check("getComputedStyle(q('.ug-digits')).direction === 'ltr'")
    console.log('PASS',lang,'search, deck keyboard, nan, badge cycle/flip, reading, code entry, paste, feedback')
    for (const item of examples(lang)) {
      await click('#demo-' + item.id + ' [data-mode=source]')
      await click('.copy')
      assert.equal(await evaluate('window.copied'), snippet(item, lang))
      if (item.file) {
        await click('.files button:last-child')
        await wait("!q('.copy').disabled")
        await click('.copy')
        assert.equal(await evaluate('window.copied'), await readFile(new URL('../src/' + item.file, import.meta.url), 'utf8'))
      }
      await click('[data-view=preview]')
      await check("q('#sheet .ug-ui').offsetWidth > 0")
      if (item.id === 'code') await check("digits() === '123456'")
      await close()
      await check(`q('#demo-${item.id} .ug-ui').offsetWidth > 0`)
    }
    for (const width of [320,390,680,768,1081,1220,1440]) {
      await resize(width, 860)
      const overflow = await evaluate(`all('html,.tile,.ug-ui,.ug-sky,.toolbar,.stage').filter(n=>n.scrollWidth>n.clientWidth+1).map(n=>n.className || n.tagName)`)
      assert.deepEqual(overflow, [], lang + ' ' + width + ' ' + overflow)
      if (width === 320) {
        for (const id of ['globe','map','lanyard','deck','code','reading']) {
          await click('#demo-' + id + ' [data-mode=source]')
          await check("q('.sheet-body').scrollWidth <= q('.sheet-body').clientWidth + 1")
          await click('[data-view=preview]')
          await check("q('.sheet-body').scrollWidth <= q('.sheet-body').clientWidth + 1")
          await close()
        }
      }
    }
    console.log('PASS',lang,'source and preview, copy fidelity, 7 widths including narrow dialogs')
  }
  await send('Emulation.setEmulatedMedia',{features:[{name:'prefers-reduced-motion',value:'reduce'}]})
  await click('#language')
  await check("!!q('[data-motion=play]') && !q('.ug-hanger').getAnimations().length && !q('.ug-digits input').getAnimations().length && getComputedStyle(q('.ug-valley')).transitionDuration === '0s'")
  await check("getComputedStyle(q('.ug-tilt-frame')).transform==='none' && getComputedStyle(q('.ug-tilt-print')).transform==='none'")
  await focus('.ug-tilt-link')
  await press('ArrowRight',39)
  await press('Enter',13)
  await check("q('.ug-image-dialog').open && !q('.ug-tilt-frame').style.getPropertyValue('--ug-tilt-y')")
  await click('[data-dismiss]')
  await evaluate(`(async () => {
    const { bindUI, bindDemoCode, bindLetterGlobe } = await import('./src/index.js')
    const host = document.createElement('section')
    host.innerHTML = ${JSON.stringify(examples('en').map(item => markup(item, 'en')).join(''))}
    document.body.prepend(host)
    const sample = host.querySelector('.ug-code')
    const short = bindDemoCode(sample, {seconds:1})
    if (!sample.querySelector('[data-resend]').disabled) throw Error('expected countdown')
    await new Promise(resolve=>setTimeout(resolve,1200))
    sample.querySelector('[data-resend]').click()
    if (sample.querySelector('[data-sample]').textContent !== '246810') throw Error('resend did not change sample')
    short.destroy()
    const ui = bindUI(host)
    const find = s => host.querySelector(s)
    if (!find('canvas')) throw Error('unbound globe')
    find('[data-cycle]').click()
    find('[data-next]').click()
    ui.destroy()
    ui.destroy()
    find('[data-cycle]').click()
    find('[data-next]').click()
    find('[data-verify]').click()
    if (find('.ug-image-viewport img') || find('.ug-tilt-link').hasAttribute('aria-haspopup') || find('canvas') || find('.ug-still').hidden || !find('[data-motif=nan]').hidden ||
        find('[data-word][hidden]') || find('.ug-code').dataset.feedback) throw Error('listeners still active')
    await new Promise(resolve=>setTimeout(resolve,1100))
    if (find('[data-seconds]').textContent) throw Error('timer leaked')
    const original = HTMLCanvasElement.prototype.getContext
    try {
      HTMLCanvasElement.prototype.getContext = () => null
      const fallback = bindLetterGlobe(find('.ug-globe'))
      if (!find('.ug-still').offsetHeight || !find('.ug-globe-controls').hidden) throw Error('no fallback')
      fallback.destroy()
    } finally { HTMLCanvasElement.prototype.getContext = original }
    host.remove()
  })()`)
  assert.deepEqual(await evaluate('errors'),[])
  console.log('PASS resend countdown, reduced motion, canvas fallback, double teardown and timer cleanup')
}
