import { expressive } from './expressive.js'
import { featured } from './featured.js'
import { icon } from './icons.js'

export const categories = {
  grid: ['All', 'ھەممىسى'],
  motion: ['Motion','ھەرىكەت'],
  language: ['Language','تىل'],
  actions: ['Actions', 'مەشغۇلات'],
  forms: ['Forms', 'فورما'],
  display: ['Display', 'كۆرسىتىش'],
  overlays: ['Overlays', 'لەيلىمە كۆزنەك'],
  navigation: ['Navigation', 'يولباشلاش']
}

export function examples(lang, basics = false) {
  const t = (en, ug) => lang === 'ug' ? ug : en
  return basics ? foundations(lang) : [...featured(t), ...expressive(t)]
}

function foundations(lang) {
  const t = (en, ug) => lang === 'ug' ? ug : en
  return [
    {
      id: 'button', category: 'actions', names: ['Button', 'كۇنۇپكا'],
      keywords: 'add item favorite star toggle قوشۇش ياقتۇرۇش',
      usage: t('Use a button for an action. For a toggle, give it a stable accessible name and expose its state with aria-pressed.', 'مەشغۇلات ئۈچۈن كۇنۇپكا ئىشلىتىڭ. ئالماشتۇرغۇچقا مۇقىم نام بېرىپ، ھالىتىنى aria-pressed ئارقىلىق بىلدۈرۈڭ.'),
      html: `<div class="ug-row">
  <button type="button" class="ug-button" data-ug-toggle
    aria-label="${t('Add item','تۈر قوشۇش')}" aria-pressed="false">
    <span class="ug-row ug-off">${icon('plus')} ${t('Add item','تۈر قوشۇش')}</span>
    <span class="ug-row ug-on">${icon('check')} ${t('Added','قوشۇلدى')}</span>
  </button>
  <button type="button" class="ug-button ug-secondary ug-square"
    aria-label="${t('Favorite','ياقتۇرۇش')}" data-ug-toggle aria-pressed="false">
    ${icon('star')}
  </button>
</div>`
    },
    {
      id: 'input', category: 'forms', names: ['Input', 'كىرگۈزۈش رامكىسى'],
      keywords: 'field text email address ئېلخەت',
      usage: t('Wrap the input in a visible label. Keep email addresses left-to-right in either language and use native email validation.', 'كىرگۈزۈش رامكىسىغا كۆرۈنەرلىك بەلگە قويۇڭ. ئېلخەت ئادرېسىنى سولدىن ئوڭغا يېزىڭ.'),
      html: `<label class="ug-field">
  ${t('Email address','ئېلخەت ئادرېسى')}
  <span class="ug-input">
    ${icon('mail')}
    <input type="email" name="email" dir="ltr"
      autocomplete="email" placeholder="you@example.com">
  </span>
</label>`
    },
    {
      id: 'card', category: 'display', names: ['Card', 'كارتا'],
      keywords: 'image bookmark mountain Tengri Tagh تەڭرىتاغ',
      usage: t('Group an image, title and action in an article. Replace the sample image path and provide alt text if the image adds information.', 'رەسىم، ماۋزۇ ۋە مەشغۇلاتنى بىر كارتىغا توپلاڭ. رەسىم يولىنى ئالماشتۇرۇڭ. رەسىمدە قوشۇمچە ئۇچۇر بولسا، چۈشەندۈرۈش يېزىڭ.'),
      html: `<article class="ug-card">
  <img src="./src/mountains.svg" alt="">
  <div class="ug-card-body">
    <div>
      <h3>${t('Tengri Tagh Mountains','تەڭرىتاغ')}</h3>
      <p>${icon('pin')} ${t('Central Asia','ئوتتۇرا ئاسىيا')}</p>
    </div>
    <button type="button" data-ug-toggle aria-pressed="false"
      aria-label="${t('Bookmark','خەتكۈچ قوشۇش')}"
      class="ug-button ug-secondary ug-square">
      ${icon('bookmark')}
    </button>
  </div>
</article>`
    },
    {
      id: 'switch', category: 'forms', names: ['Switch', 'ئالماشتۇرغۇچ'],
      keywords: 'toggle notifications settings email ئۇقتۇرۇش تەڭشەك',
      usage: t('Use labeled switches for independent settings. Read the checkbox’s checked property to get the current value.', 'ئايرىم تەڭشەكلەرگە نام قويۇلغان ئالماشتۇرغۇچ ئىشلىتىڭ. ھازىرقى ھالەتنى checked خاسلىقىدىن ئوقۇڭ.'),
      html: `<div class="ug-options">
  <label class="ug-choice">
    ${icon('bell')} ${t('Notifications','ئۇقتۇرۇش')}
    <input type="checkbox" role="switch" name="notifications" checked>
  </label>
  <label class="ug-choice">
    ${icon('mail')} ${t('Email updates','ئېلخەت خەۋەرلىرى')}
    <input type="checkbox" role="switch" name="updates">
  </label>
</div>`
    },
    {
      id: 'dialog', category: 'overlays', names: ['Dialog', 'سۆزلىشىش كۆزنىكى'],
      keywords: 'modal popup overlay كۆزنەك',
      usage: t('Connect a trigger to a named dialog with aria-controls. Escape and the close button dismiss it and return focus to the trigger.', 'aria-controls بىلەن كۇنۇپكىنى نام قويۇلغان كۆزنەككە ئۇلاڭ. Escape ياكى تاقاش كۇنۇپكىسى ئارقىلىق كۆزنەكنى تاقاڭ.'),
      html: `<button type="button" class="ug-button ug-secondary"
  data-ug-open aria-haspopup="dialog" aria-controls="welcome">
  ${icon('window')} ${t('Open dialog','كۆزنەكنى ئېچىش')}
</button>
<dialog class="ug-dialog" id="welcome" aria-labelledby="welcome-title">
  <h3 id="welcome-title">${t('Welcome','خۇش كەلدىڭىز')}</h3>
  <p>${t('This is a native dialog. Press Escape or use the button below to close it.','بۇ ئەسلى سۆزلىشىش كۆزنىكى. تاقاش ئۈچۈن Escape ياكى تۆۋەندىكى كۇنۇپكىنى بېسىڭ.')}</p>
  <div class="ug-row">
    <button type="button" class="ug-button" data-ug-close>${t('Close','تاقاش')}</button>
  </div>
</dialog>`
    },
    {
      id: 'badge', category: 'display', names: ['Badge', 'بەلگە'],
      keywords: 'status label tag pill active new pending ھالەت',
      usage: t('Use short text to communicate status. Color and icons reinforce each label. These badges are informational.', 'ھالەتنى قىسقا تېكىست بىلەن بىلدۈرۈڭ. رەڭ ۋە سىنبەلگە تېكىستنى تولۇقلايدۇ.'),
      html: `<div class="ug-row">
  <span class="ug-badge" data-tone="green">
    <span class="ug-dot"></span>${t('Active','ئاكتىپ')}
  </span>
  <span class="ug-badge">${icon('spark')} ${t('New','يېڭى')}</span>
  <span class="ug-badge" data-tone="amber">
    ${icon('clock')} ${t('Pending','كۈتۈۋاتىدۇ')}
  </span>
</div>`
    },
    {
      id: 'tabs', category: 'navigation', names: ['Tabs', 'بەتكۈچ'],
      keywords: 'panels tablist overview',
      usage: t('Supply distinct IDs for each tab and panel. Arrow keys follow the reading direction. Home and End jump to the first and last tabs.', 'ھەر بىر بەتكۈچ ۋە مەزمۇنغا پەرقلىق ID بېرىڭ. يا ئوق كۇنۇپكىلىرى يېزىق يۆنىلىشىگە ماسلىشىدۇ. Home ۋە End بىلەن باش ۋە ئاخىرقى بەتكۈچكە يۆتكىلەلەيسىز.'),
      html: `<div class="ug-tabs" data-ug-tabs>
  <div role="tablist" aria-label="${t('Library','كۈتۈپخانا')}">
    <button type="button" role="tab" id="books" aria-controls="book-count" aria-selected="true">${t('Books','كىتاب')}</button>
    <button type="button" role="tab" id="articles" aria-controls="article-count" aria-selected="false" tabindex="-1">${t('Articles','ماقالە')}</button>
    <button type="button" role="tab" id="audio" aria-controls="audio-count" aria-selected="false" tabindex="-1">${t('Audio','ئاۋاز')}</button>
  </div>
  <div role="tabpanel" tabindex="0" id="book-count" aria-labelledby="books">${t('12 books','12 پارچە كىتاب')}</div>
  <div role="tabpanel" tabindex="0" id="article-count" aria-labelledby="articles" hidden>${t('8 articles','8 پارچە ماقالە')}</div>
  <div role="tabpanel" tabindex="0" id="audio-count" aria-labelledby="audio" hidden>${t('5 recordings','5 ئاۋازلىق خاتىرە')}</div>
</div>`
    },
    {
      id: 'checkbox', category: 'forms', names: ['Checkbox', 'تاللاش رامكىسى'],
      keywords: 'multiple check box languages options',
      usage: t('Use checkboxes when people can pick more than one option. Group related choices under a descriptive name.', 'بىردىن كۆپ تۈر تاللاشقا بولغاندا تاللاش رامكىسى ئىشلىتىڭ. مۇناسىۋەتلىك تاللاشلارنى بىر گۇرۇپپىغا بۆلۈڭ.'),
      html: `<div role="group" aria-label="${t('Reading list','ئوقۇش تىزىملىكى')}">
  <div class="ug-options">
    <label class="ug-choice">
      <input type="checkbox" name="reading" value="poems" checked> ${t('Poetry','شېئىر')}
    </label>
    <label class="ug-choice">
      <input type="checkbox" name="reading" value="stories"> ${t('Short stories','ھېكايە')}
    </label>
  </div>
</div>`
    },
    {
      id: 'accordion', category: 'display', names: ['Accordion', 'قاتلانما تىزىملىك'],
      keywords: 'disclosure faq details summary',
      usage: t('Use details and summary for expandable sections. Each section works independently with the keyboard, even without JavaScript.', 'قاتلانما مەزمۇنغا details ۋە summary ئىشلىتىڭ. ھەر بىر بۆلەك JavaScript بولمىسىمۇ كۇنۇپكا تاختىسىدا مۇستەقىل ئىشلەيدۇ.'),
      html: `<div class="ug-disclosures">
  <details>
    <summary>${t('Which languages?','قايسى تىللار بار؟')} ${icon('down')}</summary>
    <p>${t('Uyghur and English.','ئۇيغۇرچە ۋە ئىنگلىزچە.')}</p>
  </details>
  <details>
    <summary>${t('Is a framework required?','رامكا لازىممۇ؟')} ${icon('down')}</summary>
    <p>${t('No. Use native HTML and CSS.','ياق. HTML ۋە CSS ئىشلىتىڭ.')}</p>
  </details>
</div>`
    }
  ]
}

export function markup(item, lang) {
  return `<div class="ug-ui" lang="${lang}" dir="${lang === 'ug' ? 'rtl' : 'ltr'}">
${item.html.replace(/^/gm,'  ')}
</div>`
}

export function snippet(item, lang) {
  const js = item.html.includes('data-ug-') ? `
<script type="module">
  import { bindUI } from './src/index.js'
  bindUI(document)
</script>` : ''
  return `<link rel="stylesheet" href="./src/styles.css">

${markup(item, lang)}${js}`
}

export function matches(item, category, term) {
  const normalize = str => str.normalize('NFKC').toLowerCase().replace(/[\u0640\u064b-\u065f]/g, '')
  const text = normalize([...item.names, ...categories[item.category], item.keywords].join(' '))
  return (category === 'grid' || item.category === category)
    && normalize(term.trim()).split(/\s+/).every(word => text.includes(word))
}
