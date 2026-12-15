import assert from 'node:assert/strict'

// Run on the live catalog page in a disposable browser profile.
export async function checkGlobe(browser) {
  const { send, evaluate, wait } = browser
  const click = selector => evaluate(`document.querySelector('${selector}').click()`)
  await evaluate(`
    window.globe = () => document.querySelector('.ug-sky canvas')
    window.draws = 0
    window.outside = 0
    window.letters = new Set()
    const originalFill = CanvasRenderingContext2D.prototype.fillText
    CanvasRenderingContext2D.prototype.fillText = function (letter, x, y, ...rest) {
      if (this.canvas === globe()) {
        letters.add(letter)
        draws++
        const size = this.canvas.width
        const m = this.measureText(letter)
        const matrix = this.getTransform()
        for (const dx of [-m.actualBoundingBoxLeft, m.actualBoundingBoxRight]) {
          for (const dy of [-m.actualBoundingBoxAscent, m.actualBoundingBoxDescent]) {
            const point = matrix.transformPoint({ x: x + dx, y: y + dy })
            if (Math.hypot(point.x - size / 2, point.y - size / 2) > size * .42) outside++
          }
        }
      }
      return originalFill.call(this, letter, x, y, ...rest)
    }
    document.querySelector('#demo-globe').scrollIntoView()
  `)
  const media = value => send('Emulation.setEmulatedMedia', {features: [{name:'prefers-reduced-motion',value}]})
  await media('no-preference')
  if (await evaluate("!!document.querySelector('[data-motion=play]')")) await click('[data-motion=play]')
  await wait("draws >= 448 && letters.size === 32")
  await evaluate("document.querySelector('[data-motion]').focus()")
  for (const type of ['keyDown','keyUp']) await send('Input.dispatchKeyEvent', {type,key:' ',code:'Space',windowsVirtualKeyCode:32})
  await wait("!!document.querySelector('[data-motion=play]')")
  const idle = async () => {
    const count = await evaluate('draws')
    await new Promise(resolve=>setTimeout(resolve,180))
    assert.equal(await evaluate('draws'), count)
  }
  await idle()
  await evaluate('window.stillFrame = globe().toDataURL(); void 0')
  await click('[data-right]')
  assert.ok(await evaluate('globe().toDataURL() !== stillFrame'))
  await click('[data-left]')
  const coords = await evaluate(`(() => {
    const r = globe().getBoundingClientRect()
    stillFrame = globe().toDataURL()
    return { x: Math.round(r.x + r.width / 2), y: Math.round(r.y + r.height / 2) }
  })()`)
  for (const type of ['mousePressed','mouseMoved','mouseReleased']) {
    await send('Input.dispatchMouseEvent',{ type, x:coords.x + (type==='mousePressed'?0:62), y:coords.y + (type==='mousePressed'?0:40),button:'left',buttons:type==='mouseReleased'?0:1,clickCount:1 })
  }
  assert.ok(await evaluate('globe().toDataURL() !== stillFrame'))
  await click('[data-motion]')
  await wait("!!document.querySelector('[data-motion=pause]')")
  await browser.resize(1440, 480)
  await evaluate('window.prev = draws; window.scrollTo(0, document.body.scrollHeight)')
  await new Promise(resolve=>setTimeout(resolve,180))
  await idle()
  await evaluate("document.querySelector('#demo-globe').scrollIntoView()")
  await wait('draws > prev')
  await media('reduce')
  await wait("!!document.querySelector('[data-motion=play]')")
  await idle()
  console.log('PASS globe play, keyboard pause, both steps, drag, offscreen suspension and reduced motion')
  for (const [width,scale] of [[1360,2],[1024,1],[768,2],[390,3],[320,1]]) {
    await send('Emulation.setDeviceMetricsOverride',{width,height:930,deviceScaleFactor:scale,mobile:width < 500})
    for (const mode of ['gallery','expanded']) {
      if (mode === 'expanded') await click('#demo-globe h2 button')
      await wait('Math.abs(globe().width - Math.round(globe().parentElement.clientHeight * Math.min(2.5,devicePixelRatio))) <= 1')
      const geometry = await evaluate(`(() => {
        const rect = globe().getBoundingClientRect()
        const sky = globe().parentElement.getBoundingClientRect()
        for(let i=0; i<18; i++) document.querySelector('[data-right]').click()
        return [Math.abs(rect.width-rect.height),sky.height-rect.height,rect.left-sky.left,sky.right-rect.right,
          rect.top-sky.top, sky.bottom-rect.bottom, outside]
      })()`)
      assert.ok(geometry[0] < 1 && geometry.slice(1).every(x => x >= -1) && geometry.at(-1) === 0,
        JSON.stringify({width,scale,mode,geometry}))
      if (mode === 'expanded') {
        await click('#close')
        await wait("!!document.querySelector('#demo-globe canvas')")
      }
    }
  }
  await evaluate('CanvasRenderingContext2D.prototype.fillText = originalFill; void 0')
  await browser.resize(1440)
  await media('no-preference')
  console.log('PASS full rotations in gallery and dialog at 5 widths and 1×, 2×, 3× pixel ratios, all ink inside the sphere')
}
