// A temporary Chrome profile accessed only over child-process pipes.
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'

export async function chrome() {
  const path = process.env.CHROME_BIN || '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  const profile = await mkdtemp(join(tmpdir(), 'ug-catalog-'))
  const child = spawn(path, [
    '--headless=new', '--no-first-run', '--no-default-browser-check', '--disable-background-networking',
    '--disable-component-update', '--disable-sync', '--disable-extensions', '--remote-debugging-pipe',
    '--user-data-dir=' + profile, 'about:blank'
  ], { stdio: ['ignore','ignore','ignore','pipe','pipe'] })
  let serial = 0, buffer = '', sessionId
  const pending = new Map()
  child.stdio[4].setEncoding('utf8').on('data', chunk => {
    const messages = (buffer + chunk).split('\0')
    buffer = messages.pop()
    for (const message of messages) {
      const { id, result, error } = JSON.parse(message)
      if (!pending.has(id)) continue
      const { resolve, reject } = pending.get(id)
      pending.delete(id)
      if (error) reject(new Error(error.message))
      else resolve(result)
    }
  })
  function send(method, params = {}) {
    return new Promise((resolve, reject) => {
      const id = ++serial
      const timer = setTimeout(() => reject(new Error('Timed out: ' + method)), 25000)
      pending.set(id, { resolve: value => { clearTimeout(timer); resolve(value) }, reject })
      child.stdio[3].write(JSON.stringify({ method, params, id, sessionId }) + '\0')
    })
  }
  async function close() {
    if (child.pid && child.exitCode === null && !child.signalCode) {
      const exit = once(child, 'exit')
      child.kill()
      await exit
    }
    await rm(profile, { recursive: true, force: true, maxRetries: 3 })
  }
  async function evaluate(expression) {
    const {result, exceptionDetails} = await send('Runtime.evaluate', { expression, returnByValue: true, awaitPromise: true })
    if (exceptionDetails) throw new Error(exceptionDetails.exception?.description || expression)
    return result.value
  }
  async function wait(condition) {
    for (let i = 0; i < 100; i++) {
      if (await evaluate(condition)) return
      await new Promise(resolve => setTimeout(resolve, 30))
    }
    throw new Error('Condition failed: ' + condition)
  }
  try {
    await once(child, 'spawn')
    const {targetId} = await send('Target.createTarget', {url:'about:blank'})
    sessionId = (await send('Target.attachToTarget', {targetId,flatten:true})).sessionId
    await send('Page.enable')
    return {
      send, evaluate, wait, close,
      async load(url) {
        await send('Page.navigate', {url})
        await wait("document.readyState === 'complete' && !!document.querySelector('#grid .tile')")
      },
      resize(width, height = 930) {
        return send('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor:1, mobile:false })
      },
      async screenshot(path) {
        const result = await send('Page.captureScreenshot')
        await writeFile(path, Buffer.from(result.data, 'base64'))
      }
    }
  } catch (error) {
    await close()
    throw error
  }
}
