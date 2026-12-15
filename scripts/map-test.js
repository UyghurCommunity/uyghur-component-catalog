import assert from 'node:assert/strict'

export async function checkMap({ evaluate, send, wait, resize }, lang) {
  const check = async expression => assert.ok(await evaluate(expression), expression)
  const key = async (key, number) => {
    for (const type of ['keyDown','keyUp']) {
      await send('Input.dispatchKeyEvent',{type, key, code:key, windowsVirtualKeyCode:number, text:key==='Enter' && type==='keyDown' ? '\r':''})
    }
  }
  const center = async () => {
    await evaluate("q('.ug-tilt-link').scrollIntoView({block:'center'})")
    return evaluate(`(() => {
      const r=q('.ug-tilt-link').getBoundingClientRect()
      return {x:r.left+r.width/2,y:r.top+r.height/2}
    })()`)
  }
  await check("q('.ug-tilt-print img').naturalWidth === 741 && q('.ug-tilt-print img').naturalHeight === 670")
  await check(`getComputedStyle(q('.ug-tilt-link')).direction === '${lang === 'ug' ? 'rtl' : 'ltr'}'`)
  const rotate = "q('.ug-tilt-frame').style.getPropertyValue('--ug-tilt-y')"
  const move = (x,y) => send('Input.dispatchMouseEvent', {type:'mouseMoved',x,y})
  for (const width of [1280, 840, 390, 320]) {
    await resize(width, 900)
    const {x,y} = await center()
    const [w,h] = await evaluate("[q('.ug-tilt-link').offsetWidth/2-11, q('.ug-tilt-link').offsetHeight/2-11]")
    // Check the corners that bring the near edge of the image toward the camera.
    for (const sign of [-1,1]) {
      await move(x + (lang === 'ug' ? -w : w),y + h*sign)
      await wait("Math.abs(parseFloat("+rotate+")) > 8")
      await new Promise(resolve=>setTimeout(resolve,290))
      const edges = await evaluate(`(() => {
        const r=q('.ug-tilt-print').getBoundingClientRect(), s=q('#demo-map .stage').getBoundingClientRect()
        return [r.left-s.left,r.top-s.top,s.right-r.right,s.bottom-r.bottom]
      })()`)
      assert.ok(edges.every(n=>n>0), JSON.stringify({lang,width,edges}))
    }
    await move(1,1)
    await wait('!'+rotate)
  }
  await evaluate("q('.ug-tilt-link').focus()")
  await key('ArrowLeft',37)
  await wait("parseFloat("+rotate+") < 0")
  await key('Home',36)
  await wait('!'+rotate)
  await key('Enter',13)
  await check("q('.ug-image-dialog').open && document.activeElement === q('[data-dismiss]')")
  await evaluate("q('[data-zoom]').click()")
  await check("q('.ug-image-viewport img').offsetWidth === 741 && q('.ug-image-viewport').scrollWidth > q('.ug-image-viewport').clientWidth")
  await key('Escape',27)
  await wait("!q('.ug-image-dialog').open && document.activeElement === q('.ug-tilt-link')")

  await send('Emulation.setTouchEmulationEnabled',{enabled:true})
  const {x,y} = await center()
  const touch = (type,dx=0) => send('Input.dispatchTouchEvent',{type,touchPoints:type==='touchEnd'?[]:[{x:x+dx,y}]})
  await touch('touchStart')
  await touch('touchMove',58)
  await wait("parseFloat("+rotate+") > 1")
  await touch('touchEnd')
  await wait('!'+rotate)
  await check("!q('.ug-image-dialog').open")
  await touch('touchStart')
  await touch('touchEnd')
  await wait("q('.ug-image-dialog').open")
  await evaluate("q('[data-dismiss]').click()")
  await send('Emulation.setTouchEmulationEnabled',{enabled:false})
  await resize(1440)
  await evaluate("q('#demo-map h2 button').click(); q('#sheet .ug-tilt-link').click()")
  await check("all('dialog[open]').length===2")
  await key('Escape',27)
  await check("q('#sheet').open && !q('.ug-image-dialog').open")
  await key('Escape',27)
  await wait("!!q('#demo-map .ug-tilt-link')")
  console.log('PASS',lang,'map size, tilt limits, touch drag/tap, keyboard, actual size, Escape and nested viewer')
}
