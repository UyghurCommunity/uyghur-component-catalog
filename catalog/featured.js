import { icon } from './icons.js'

export function featured(t) {
  const words = [
    ['sun', 'قۇياش', 'quyash', 'Sun'],
    ['moon', 'ئاي', 'ay', 'Moon'],
    ['star', 'يۇلتۇز', 'yultuz', 'Star']
  ]
  return [
    {
      id: 'globe', category: 'motion', file: 'globe.js',
      names: ['Uyghur letters globe', 'ئۇيغۇرچە ھەرپلەر شارى'],
      keywords: '3D sphere globe motion animation creative rotating letters alphabet typography Uyghur text interactive ئۇيغۇر يېزىقى ئېلىپبە ھەرپ شار كارتون ھەرىكەت',
      usage: t('Drag the globe or use the rotation buttons. Pause to study a letter. The 32 letters in the static view supply the live globe. For manual control, call bindLetterGlobe(root, { autoplay: false }) instead of binding this example with bindUI.',
        'شارنى سۆرەڭ ياكى ئايلاندۇرۇش كۇنۇپكىلىرىنى ئىشلىتىڭ. ھەرپلەرنى كۆرۈش ئۈچۈن توختىتىڭ. شار مۇقىم كۆرۈنۈشتىكى 32 ھەرپنى ئىشلىتىدۇ. قولدا باشقۇرۇش ئۈچۈن bindUI نىڭ ئورنىغا ⁦bindLetterGlobe(root, { autoplay: false })⁩ نى چاقىرىڭ.'),
      html: `<div class="ug-globe" data-ug-globe>
  <div class="ug-sky" role="img"
    aria-label="${t('A sphere formed from the 32 letters of the Uyghur alphabet', 'ئۇيغۇر ئېلىپبەسىدىكى 32 ھەرپتىن تۈزۈلگەن شار')}">
    <div class="ug-still" lang="ug" dir="rtl">
      ا ە<br>
      ب پ ت ج<br>
      چ خ د ر ز ژ<br>
      س ش غ ف ق ك گ ڭ<br>
      ل م ن ھ و ۇ<br>
      ۆ ۈ ۋ ې<br>
      ى ي
    </div>
  </div>
  <div class="ug-globe-controls" hidden>
    <button type="button" data-motion=""
      data-play="${t('Play rotation', 'ئايلاندۇرۇش')}"
      data-pause="${t('Pause rotation','ئايلاندۇرۇشنى توختىتىش')}"></button>
    <button type="button" data-left aria-label="${t('Rotate left','سولغا ئايلاندۇرۇش')}">
      ${icon('orbitLeft')}
    </button>
    <button type="button" data-right aria-label="${t('Rotate right','ئوڭغا ئايلاندۇرۇش')}">
      ${icon('orbitRight')}
    </button>
    <span>${t('Drag to rotate','سۆرەپ ئايلاندۇرۇڭ')}</span>
  </div>
</div>`
    },
    {
      id: 'deck', category: 'language', file: 'deck.js',
      names: ['Uyghur word deck', 'ئۇيغۇرچە سۆز كارتىلىرى'],
      keywords: 'creative text flashcards word vocabulary study dictionary learning translation carousel slides sun moon star قۇياش ئاي يۇلتۇز لۇغەت ئۆگىنىش تەرجىمە سۆزلۈك',
      usage: t('Use the arrows to browse vocabulary. Add a data-word article for each word, with the Uyghur spelling, Latin reading and English meaning. Keep each language in its own direction. The sky illustrations are optional.',
        'يا ئوق كۇنۇپكىلىرى بىلەن سۆزلەرنى كۆرۈڭ. ھەر بىر سۆزگە data-word قوشۇپ، ئۇيغۇرچە يېزىلىشى، لاتىنچە ئوقۇلۇشى ۋە ئىنگلىزچە مەنىسىنى كىرگۈزۈڭ. ھەر بىر تىلنىڭ يېزىق يۆنىلىشىنى ساقلاڭ. ئاسمان رەسىملىرىنى تاللاپ ئىشلەتسىڭىز بولىدۇ.'),
      html: `<div class="ug-deck" data-ug-deck>
  <div aria-live="polite" aria-atomic="true">
${words.map(([scene, word, reading, meaning]) => `    <article data-word data-scene="${scene}">
      <div class="ug-landscape" aria-hidden="true"></div>
      <h3 lang="ug" dir="rtl">${word}</h3>
      <p dir="ltr"><span lang="ug-Latn">${reading}</span> · <span lang="en">${meaning}</span></p>
    </article>`).join('\n')}
  </div>
  <div class="ug-deck-controls" hidden>
    <button type="button" data-prev aria-label="${t('Previous word','ئالدىنقى سۆز')}">
      ${icon('left')}
    </button>
    <output dir="ltr" aria-live="off"></output>
    <button type="button" data-next aria-label="${t('Next word','كېيىنكى سۆز')}">
      ${icon('right')}
    </button>
  </div>
</div>`
    }
  ]
}
