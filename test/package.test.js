import test from 'node:test'
import { createHash } from 'node:crypto'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'
import { bindUI, bindToggle, bindDialog, bindTabs, bindWordDeck, bindLetterGlobe, bindDemoCode, bindLanyard, bindParallaxCard } from 'uyghur-component-catalog'
import { examples, categories, matches, snippet, markup } from '../catalog/examples.js'
import { serve } from '../scripts/serve.js'
import { once } from 'node:events'

test('ESM entry is safe to import without a DOM and package assets resolve', async () => {
  for (const fn of [bindUI, bindToggle, bindDialog, bindTabs, bindWordDeck, bindLetterGlobe, bindDemoCode, bindLanyard, bindParallaxCard]) assert.equal(typeof fn, 'function')
  for (const path of ['styles.css','mountains.svg']) {
    const url = new URL(import.meta.resolve('uyghur-component-catalog/' + path))
    assert.ok((await readFile(url)).length > 0)
  }
})

test('the localized catalogs cover the same components and all categories', () => {
  const ids = (lang, basics = false) => examples(lang, basics).map(item => item.id)
  assert.deepEqual(ids('en', true), ids('ug', true))
  assert.deepEqual(ids('en'), ids('ug'))
  assert.deepEqual(ids('en'), ['globe', 'deck', 'map', 'lanyard', 'code', 'reading'])
  assert.deepEqual(ids('en', true), ['button', 'input', 'card', 'switch', 'dialog', 'badge', 'tabs', 'checkbox', 'accordion'])
  for (const category of Object.keys(categories)) {
    assert.ok([...examples('ug'), ...examples('ug', true)].some(item => matches(item, category, '')))
  }
})

test('the static globe supplies the full alphabet and both features are searchable', async () => {
  const letters = 'اەبپتجچخدرزژسشغفقكگڭلمنھوۇۆۈۋېىي'
  const readLetters = html => html.match(/class="ug-still"[^>]*>([\s\S]+?)<\/div>/)[1].replace(/<br>|\s/g, '')
  assert.equal(new Set(letters).size, 32)
  assert.equal(readLetters(await readFile(new URL('../index.html', import.meta.url), 'utf8')), letters)
  for (const lang of ['en', 'ug']) {
    const [globe, deck] = examples(lang)
    assert.equal(readLetters(globe.html), letters)
    for (const word of ['letters', 'ھەرپ', 'sphere', 'شار', 'alphabet']) assert.ok(matches(globe, 'motion', word))
    for (const word of ['vocabulary', 'قۇياش', 'يۇلتۇز', 'word deck']) assert.ok(matches(deck, 'language', word))
    assert.equal(matches(globe, 'forms', 'globe'), false)
  }
})

test('localized snippets contain the live markup and only import JS when needed', () => {
  for (const lang of ['en','ug']) {
    for (const item of [...examples(lang), ...examples(lang, true)]) {
      const code = snippet(item, lang)
      assert.ok(code.includes(markup(item, lang)))
      assert.ok(code.includes(lang === 'ug' ? 'lang="ug" dir="rtl"' : 'lang="en" dir="ltr"'))
      assert.equal(code.includes('bindUI(document)'), item.html.includes('data-ug-'))
      assert.doesNotMatch(code, /undefined|https?:\/\//)
    }
  }
})

test('the card uses the localized mountain name in the preview and copyable source', () => {
  for (const [lang, title] of [['en', 'Tengri Tagh Mountains'], ['ug', 'تەڭرىتاغ']]) {
    const card = examples(lang, true).find(item => item.id === 'card')
    const heading = `<h3>${title}</h3>`
    assert.ok(markup(card, lang).includes(heading))
    assert.ok(snippet(card, lang).includes(heading))
    assert.ok(matches(card, 'display', 'Tengri Tagh'))
    assert.ok(matches(card, 'display', 'تەڭرىتاغ'))
  }
})

test('search combines category, bilingual text, case and diacritics', () => {
  const find = (term, category = 'grid') => examples('en', true).filter(item => matches(item, category, term)).map(i => i.id)
  assert.deepEqual(find('  كۇنۇپكا  '), ['button'])
  assert.deepEqual(find('email', 'forms'), ['input','switch'])
  assert.deepEqual(find('EmaiL FIELD'), ['input'])
  assert.deepEqual(find('كـارْتا'), ['card'])
  assert.deepEqual(find('card', 'forms'), [])
  assert.deepEqual(find('dialog'), ['dialog'])
})

test('new bilingual examples expose local source and artwork', async () => {
  const css = await readFile(new URL('../src/styles.css', import.meta.url), 'utf8')
  for (const [, asset] of css.matchAll(/url\('(.+?)'\)/g)) {
    assert.ok(asset.startsWith('./'))
    assert.ok((await readFile(new URL('../src/' + asset, import.meta.url))).length)
  }
  for (const lang of ['en', 'ug']) {
    const [, , map, tag, code, story] = examples(lang)
    for (const term of ['Mahmud', 'Kashgari', 'parallax', 'خەرىتە', 'قەشقىرى']) assert.ok(matches(map, 'motion', term))
    for (const term of ['gilam', 'atlas', 'ikat', 'نان', 'دوپپا', 'گىلەم', 'ئەتلەس']) assert.ok(matches(tag, 'motion', term))
    assert.ok(matches(code, 'forms', 'phone'))
    assert.ok(matches(story, 'language', 'تەڭرىتاغ'))
    assert.ok(!code.html.includes('<form'))
    assert.equal(code.html.match(/<input/g).length, 6)
  }
})

test('loopback preview serves the catalog and refuses unrelated paths', async t => {
  const server = serve(0)
  t.after(() => server.close())
  await once(server, 'listening')
  assert.equal(server.address().address, '127.0.0.1')
  const base = 'http://127.0.0.1:' + server.address().port
  for (const path of ['/', '/catalog/app.js', '/src/styles.css', '/src/index.js', '/src/mountains.svg', '/src/hills.svg', '/src/stars.svg', '/src/globe.js', '/src/deck.js', '/catalog/featured.js']) {
    const response = await fetch(base + path)
    assert.equal(response.status, 200)
    assert.ok((await response.text()).length > 0)
  }
  const map = await fetch(base + '/catalog/kashgari-map.jpg')
  assert.equal(map.headers.get('Content-Type'), 'image/jpeg')
  const jpeg = Buffer.from(await map.arrayBuffer())
  assert.equal(jpeg.length, 131872)
  assert.equal(createHash('sha1').update(jpeg).digest('hex'), '3198ef48516b81835bbf263b3b732c64b500966d')
  for (const path of ['/package.json','/scripts/serve.js','/src/%2e%2e/package.json']) {
    assert.equal((await fetch(base + path)).status, 404)
  }
})
