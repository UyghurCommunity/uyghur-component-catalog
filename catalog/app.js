import { bindUI } from '../src/index.js'
import { icon } from './icons.js'
import { categories, examples, markup, matches, snippet } from './examples.js'

const $ = (selector, root = document) => root.querySelector(selector)
const html = document.documentElement
const search = $('#search')
const sheet = $('#sheet')
const body = $('.sheet-body')
const grid = $('#grid')
const basics = new URLSearchParams(location.search).get('collection') === 'basics'
document.body.classList.toggle('creative', !basics)
const stored = key => { try { return localStorage.getItem('catalog.' + key) } catch { return null } }
function remember(key, value) {
  try { localStorage.setItem('catalog.' + key, value) } catch { /* Optional preferences. */ }
}
const preference = stored('locale') || navigator.language
let lang = preference.startsWith('ug') ? 'ug' : 'en'
let dark = stored('theme') === 'dark'
let category = 'grid'
let items, bindings
const t = (en, ug) => lang === 'ug' ? ug : en
const name = item => t(...item.names)
const copyText = () => t('Copy', 'كۆچۈرۈش')
const sourceLabel = () => t('View source', 'كودنى كۆرۈش')
const previewLabel = () => t('Expand preview', 'ئالدىن كۆرۈشنى چوڭايتىش')
function label(element, text) {
  element.title = text
  element.setAttribute('aria-label', text)
}
function theme() {
  html.dataset.ugTheme = dark ? 'dark' : 'light'
  $('#theme').innerHTML = icon(dark ? 'sun' : 'moon')
  label($('#theme'), dark ? t('Light mode','يورۇق ھالەت') : t('Dark mode','قاراڭغۇ ھالەت'))
}

function render() {
  bindings?.destroy()
  const rtl = lang === 'ug'
  html.lang = lang
  html.dir = rtl ? 'rtl' : 'ltr'
  theme()
  $('.skip').textContent = t('Skip to search','ئىزدەشكە ئۆتۈش')
  $('#library').textContent = t('Components','زاپچاسلار')
  $('#guide').textContent = t('Getting started','باشلاش')
  $('#language').innerHTML = icon('lang') + t('<span lang="ug">ئۇيغۇرچە</span>', '<span lang="en">English</span>')
  $('h1').textContent = basics ? t('Basic components','ئاساسىي زاپچاسلار') : t('Uyghur components','ئۇيغۇرچە زاپچاسلار')
  document.title = $('h1').textContent + ' · Uyghur UI'
  $('.hero p').textContent = t('Reusable, accessible components for Uyghur and English interfaces.', 'ئۇيغۇرچە ۋە ئىنگلىزچە كۆرۈنمە يۈزلەرگە ماس، قايتا ئىشلىتىشكە قولايلىق زاپچاسلار.')
  if (!basics) $('.hero p').textContent = t('Interactive lettering, stories and textile patterns for Uyghur projects.', 'ئۇيغۇرچە تۈرلەر ئۈچۈن جانلىق ھەرپلەر، ھېكايىلەر ۋە رەخت نەقىشلىرى.')
  $('#magnifier').innerHTML = icon('search')
  search.placeholder = t('Search components…','زاپچاس ئىزدەڭ…')
  search.setAttribute('aria-label', t('Search components','زاپچاس ئىزدەش'))
  for (const id of ['clear', 'close']) {
    $('#' + id).innerHTML = icon('close')
    label($('#' + id), id === 'clear' ? t('Clear search','ئىزدەشنى تازىلاش') : t('Close','تاقاش'))
  }
  $('#categories').setAttribute('aria-label', t('Categories','تۈرلەر'))
  items = examples(lang, basics)
  $('#categories').innerHTML = Object.entries(categories)
    .filter(([key]) => key === 'grid' || items.some(item => item.category === key)).map(([key, names]) =>
    `<button data-category="${key}">${icon(key)}${t(...names)}</button>`).join('')
  $('#empty h2').textContent = t('No matching components','ماس زاپچاس تېپىلمىدى')
  $('#empty p').textContent = t('Try another name or category.','باشقا نام ياكى تۈرنى سىناپ بېقىڭ.')
  $('#reset').textContent = t('Show all components','بارلىق زاپچاسلارنى كۆرۈش')
  grid.innerHTML = items.map(item => `
    <section class="tile" id="demo-${item.id}" aria-labelledby="title-${item.id}">
      <div class="stage">${markup(item, lang)}</div>
      <div class="caption">
        <h2 id="title-${item.id}"><button data-mode="preview" aria-haspopup="dialog">${name(item)}</button></h2>
        <button class="symbol" data-mode="preview" aria-haspopup="dialog"
          aria-label="${previewLabel()} · ${name(item)}" title="${previewLabel()}">${icon('expand')}</button>
        <span class="divider"></span>
        <button class="symbol" data-mode="source" aria-haspopup="dialog"
          aria-label="${sourceLabel()} · ${name(item)}" title="${sourceLabel()}">${icon('code')}</button>
      </div>
    </section>`).join('')
  bindings = bindUI(grid)
  filter()
}

function filter() {
  let count = 0
  for (const item of items) {
    const show = matches(item, category, search.value)
    $('#demo-' + item.id).hidden = !show
    if (show) count++
  }
  for (const button of $('#categories').children) {
    button.setAttribute('aria-pressed', String(button.dataset.category === category))
  }
  $('#count').textContent = t(`${count} results`, `${count} نەتىجە`)
  $('#clear').hidden = !search.value
  $('kbd').hidden = !!search.value
  $('#empty').hidden = count > 0
}

function reset(clearCategory) {
  search.value = ''
  if (clearCategory) category = 'grid'
  filter()
  search.focus()
}
search.oninput = filter
$('#reset').onclick = () => reset(true)
$('#clear').onclick = () => reset(false)
$('#categories').onclick = event => {
  const button = event.target.closest('button')
  if (!button) return
  category = button.dataset.category
  filter()
}
document.addEventListener('keydown', event => {
  if (event.defaultPrevented || event.isComposing || event.metaKey || event.ctrlKey || event.altKey ||
      $('dialog[open]') || event.target.matches('input, textarea, [contenteditable]')) return
  if (event.key === '/') {
    event.preventDefault()
    search.focus()
    search.select()
  }
})
$('#language').onclick = () => {
  lang = t('ug', 'en')
  remember('locale', lang)
  render()
}
$('#theme').onclick = () => {
  dark = !dark
  theme()
  remember('theme', html.dataset.ugTheme)
}

// Source and preview share the same markup. Move the live node so IDs and
// form state stay unique even while a second dialog is opened inside the sheet.
let returnDemo
function showSheet(title) {
  $('#heading').textContent = title
  sheet.showModal()
  body.scrollTop = 0
}
$('#close').onclick = () => sheet.close()
sheet.addEventListener('close', () => {
  returnDemo?.()
  returnDemo = null
  body.replaceChildren()
})
sheet.addEventListener('click', event => {
  if (event.target !== sheet) return
  const r = sheet.getBoundingClientRect()
  if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) sheet.close()
})

// Highlight a few common tokens using text nodes only. Copy the original
// textContent, including indentation and all Uyghur characters.
function highlight(code, text) {
  const tokens = /(\/\*[\s\S]*?\*\/|\/\/[^\n]*)|("[^"\n]*"|'[^'\n]*')|(<\/?[a-z][\w-]*|\b(?:import|from|function|export|const|let|return|if|else|for|new|true|false)\b)|(--ug-[\w-]+|[\w-]+(?=[:=]))/gi
  const fragment = document.createDocumentFragment()
  let offset = 0
  for (const match of text.matchAll(tokens)) {
    const span = document.createElement('span')
    span.className = match[1] ? 'comment' : match[2] ? 'string' : match[3] ? 'keyword' : 'property'
    span.textContent = match[0]
    fragment.append(text.slice(offset, match.index), span)
    offset = match.index + match[0].length
  }
  fragment.append(text.slice(offset))
  code.replaceChildren(fragment)
}

function codeBlock(text) {
  const panel = document.createElement('div')
  panel.className = 'code-block'
  panel.innerHTML = `<div class="code-head">
    <div class="files"></div>
    <button class="copy">${icon('copy')}<span aria-live="polite">${copyText()}</span></button>
    </div><pre tabindex="0" dir="ltr"><code></code></pre>`
  const code = $('code', panel)
  highlight(code, text)
  const copy = $('.copy', panel)
  let timer
  copy.onclick = async () => {
    clearTimeout(timer)
    try {
      await navigator.clipboard.writeText(code.textContent)
      $('span', copy).textContent = t('Copied','كۆچۈرۈلدى')
    } catch {
      const selection = window.getSelection()
      selection.selectAllChildren(code)
      $('span', copy).textContent = t('Press ⌘C or Ctrl+C','⌘C ياكى Ctrl+C نى بېسىڭ')
    }
    timer = setTimeout(() => $('span', copy).textContent = copyText(), 2400)
  }
  return panel
}

function showExample(item, mode) {
  const stage = $('#demo-' + item.id + ' .stage')
  const demo = stage.firstElementChild
  body.innerHTML = `
    <div class="modes">
      <button data-view="preview">${icon('expand')}${t('Preview','ئالدىن كۆرۈش')}</button>
      <button data-view="source">${icon('code')}${t('Source','كود')}</button>
    </div>
    <div class="stage"></div>
    <div class="source"></div>
    <h3>${t('Usage','ئىشلىتىش')}</h3>
    <p>${item.usage}</p>
    <button class="guide-link">${icon('book')}${t('Getting started','باشلاش')}</button>`
  if (item.id === 'map') {
    const credit = document.createElement('p')
    credit.className = 'image-credit'
    const record = document.createElement('a')
    record.href = 'https://commons.wikimedia.org/wiki/File:Kashgari_map.jpg'
    record.rel = 'noreferrer noopener'
    record.target = '_blank'
    record.textContent = t('Wikimedia Commons file record', 'ۋىكىپېدىيە ئورتاق ھۆججەت ئامبىرىدىكى مەنبە')
    credit.append(t('Mahmud al-Kashgari, Diwan. Commons cites the Linden-Museum and marks the map public domain in life-plus-70 jurisdictions. Its file page requests a separate U.S. public-domain tag. ',
      'مەھمۇد قەشقىرى، «تۈركىي تىللار دىۋانى». مەنبەدە لىندېن مۇزېيى كۆرسىتىلگەن. ئاپتور ۋاپاتىدىن كېيىنكى قوغداش مۇددىتى 70 يىل ياكى ئۇنىڭدىن قىسقا بولغان جايلاردا ئاممىۋى مۈلۈك دەپ بەلگە قويۇلغان. ئامېرىكىغا خاس بەلگە كەم. '), record)
    $('.guide-link', body).before(credit)
  }
  $('.stage', body).append(demo)
  returnDemo = () => stage.append(demo)
  $('.guide-link', body).onclick = () => {
    returnDemo()
    returnDemo = null
    guide()
  }
  const panel = codeBlock('')
  $('.source', body).append(panel)
  const files = [t('Example','مىسال'), 'styles.css', 'index.js']
  if (item.file) files.push(item.file)
  const tabs = $('.files', panel)
  tabs.innerHTML = files.map(file => `<button>${file}</button>`).join('')
  async function showFile(index) {
    const button = tabs.children[index]
    for (const file of tabs.children) file.setAttribute('aria-pressed', String(file === button))
    const code = $('code', panel)
    const copy = $('.copy', panel)
    copy.disabled = true
    $('span', copy).textContent = copyText()
    code.textContent = t('Loading…','يۈكلىنىۋاتىدۇ…')
    $('pre', panel).scrollTop = 0
    try {
      let text = snippet(item, lang)
      if (index) {
        const response = await fetch('./src/' + files[index])
        if (!response.ok) throw new Error()
        text = await response.text()
      }
      if (button.getAttribute('aria-pressed') !== 'true') return
      highlight(code, text)
      copy.disabled = false
    } catch {
      if (button.getAttribute('aria-pressed') === 'true') code.textContent = t('Could not read this file. Try again.', 'ھۆججەتنى ئوقۇيالمىدى. قايتا سىناپ بېقىڭ.')
    }
  }
  Array.from(tabs.children).forEach((button, i) => button.onclick = () => showFile(i))
  showFile(0)
  function select(view) {
    for (const button of body.querySelectorAll('[data-view]')) {
      button.setAttribute('aria-pressed', String(button.dataset.view === view))
    }
    $('.stage', body).hidden = view !== 'preview'
    $('.source', body).hidden = view !== 'source'
  }
  for (const button of body.querySelectorAll('[data-view]')) button.onclick = () => select(button.dataset.view)
  select(mode)
  showSheet(name(item))
}

grid.addEventListener('click', event => {
  const button = event.target.closest('[data-mode]')
  if (!button) return
  showExample(items.find(item => 'demo-' + item.id === button.closest('.tile').id), button.dataset.mode)
})

function guide() {
  body.innerHTML = `
    <h3>${t('Plain HTML','ئاددىي HTML')}</h3>
    <p>${t('Copy the src folder beside your HTML file and serve it over local HTTP. Open any component’s Source view and copy Example into your page.','src مۇندەرىجىسىنى HTML ھۆججىتىڭىزنىڭ يېنىغا كۆچۈرۈپ، يەرلىك HTTP مۇلازىمېتىرىدا ئېچىڭ. زاپچاسنىڭ كود بېتىدىن مىسالنى كۆچۈرۈڭ.')}</p>
    <p>${t('When combining examples, include the stylesheet and call bindUI(document) once. Give repeated IDs unique names and update their references.','بىر نەچچە مىسالنى قوشقاندا ئۇسلۇب ھۆججىتىنى بىر قېتىم كىرگۈزۈپ، bindUI(document) نى بىرلا قېتىم چاقىرىڭ. تەكرارلانغان ID ۋە ئۇلارنىڭ پايدىلىنىشلىرىنى يېڭىلاڭ.')}</p>
    <h3>${t('Local package','يەرلىك بوغچا')}</h3>
    <p>${t('Run npm run release:prepare in the checkout to build the review archive. In a project that resolves the package and supports CSS imports, use these imports instead of the relative paths.','تۈر مۇندەرىجىسىدە npm run release:prepare نى ئىجرا قىلىپ يەرلىك بوغچا قۇرۇڭ. بوغچا ۋە CSS نى قوللايدىغان تۈردە نىسپىي يولنىڭ ئورنىغا تۆۋەندىكىنى ئىشلىتىڭ.')}</p>`
  body.append(codeBlock(`import 'uyghur-component-catalog/styles.css'
import { bindUI } from 'uyghur-component-catalog'

const ui = bindUI(document)`))
  const p = document.createElement('p')
  p.textContent = t('For Uyghur, use lang="ug" dir="rtl" on the container. For English, use lang="en" dir="ltr". Call ui.destroy() before removing a bound view.', 'ئۇيغۇرچە ئۈچۈن lang="ug" dir="rtl" نى، ئىنگلىزچە ئۈچۈن lang="en" dir="ltr" نى ئىشلىتىڭ. كۆرۈنۈشنى چىقىرىۋېتىشتىن بۇرۇن ui.destroy() نى چاقىرىڭ.')
  body.append(p)
  const collection = document.createElement('a')
  collection.className = 'guide-link'
  collection.href = basics ? './' : '?collection=basics'
  collection.textContent = basics ? t('Uyghur components', 'ئۇيغۇرچە زاپچاسلار') : t('Basic examples', 'ئاساسىي مىساللار')
  body.append(collection)
  showSheet($('#guide').textContent)
  $('#close').focus()
}
$('#guide').onclick = guide
render()
