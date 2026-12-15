import { icon } from './icons.js'

export function expressive(t) {
  return [
    {
      id: 'map', category: 'motion', file: 'parallax.js',
      names: ['Parallax map card', 'قاتلاملىق خەرىتە كارتىسى'],
      keywords: 'Mahmud Kashgari Diwan world map history manuscript cartography tilt parallax 3D hover heritage مەھمۇد قەشقىرى خەرىتە دىۋان تارىخ دۇنيا قوليازما',
      usage: t('Move the pointer, drag sideways or focus the card and use the arrow keys. Home resets the tilt. Open the map to inspect the full image. To reuse, update the link, image, alt text and captions. The gallery includes catalog/kashgari-map.jpg. Supply your own image when using the npm package.',
        'مائۇسنى يۆتكەڭ، يانغا سۆرەڭ ياكى كارتىنى تاللاپ يا ئوق كۇنۇپكىلىرىنى ئىشلىتىڭ. Home بىلەن ئەسلىگە قايتۇرۇڭ. رەسىمنى چوڭايتىپ كۆرۈش ئۈچۈن خەرىتىنى ئېچىڭ. باشقا تۈردە ئۇلانما، رەسىم، چۈشەندۈرۈش ۋە ماۋزۇنى ئۆزگەرتىڭ. رەسىم زاپچاسلار ئامبىرىدا بار. npm بوغچىسىنى ئىشلەتكەندە ئۆز رەسىمىڭىزنى قوشۇڭ.'),
      html: `<div class="ug-parallax" data-ug-parallax>
  <a class="ug-tilt-link" href="./catalog/kashgari-map.jpg" draggable="false">
    <span class="ug-tilt-frame">
      <span class="ug-tilt-print">
        <img src="./catalog/kashgari-map.jpg" width="741" height="670" draggable="false"
          alt="${t('Circular manuscript map with red lines and handwritten labels on gold paper', 'سېرىق قەغەزگە قىزىل سىزىق ۋە قوليازما بىلەن سىزىلغان چەمبەر شەكىللىك خەرىتە')}">
      </span>
      <span class="ug-tilt-copy">
        <span class="ug-tilt-era">${t('11th century', '11-ئەسىر')}</span>
        <strong>${t('Mahmud Kashgari’s map', 'مەھمۇد قەشقىرىنىڭ خەرىتىسى')}</strong>
        <span>${t('A circular world map from the Diwan, a dictionary of Turkic languages.', '«تۈركىي تىللار دىۋانى»دىكى چەمبەر شەكىللىك دۇنيا خەرىتىسى.')}</span>
        <span class="ug-tilt-action">${icon('expand')} ${t('View map', 'خەرىتىنى كۆرۈش')}</span>
      </span>
    </span>
  </a>
  <dialog class="ug-image-dialog" aria-label="${t('Mahmud Kashgari’s map','مەھمۇد قەشقىرىنىڭ خەرىتىسى')}">
    <div class="ug-row">
      <button type="button" class="ug-button ug-secondary" data-zoom aria-pressed="false">${t('Actual size', 'ئەسلى چوڭلۇقى')}</button>
      <button type="button" class="ug-button" data-dismiss>${t('Close', 'تاقاش')}</button>
    </div>
    <div class="ug-image-viewport" dir="ltr" tabindex="0"></div>
  </dialog>
</div>`
    },
    {
      id: 'lanyard', category: 'motion', file: 'interactions.js',
      names: ['Gilam & atlas lanyard', 'گىلەم ۋە ئەتلەس بويۇنلۇقى'],
      keywords: 'lanyard textile carpet gilam atlas ikat badge pendant buckle ring doppa nan bread pomegranate anar نان دوپپا ئانار گىلەم ئەتلەس نەقىش كارتا',
      usage: t('Click the pendant or choose Change motif to cycle through a doppa, nan and pomegranate. Flip the pendant to see the reverse. Edit the data-motif labels and ug-pass-back text for your project. Both straps are original textile illustrations.',
        'ئاسمىنى ياكى «نەقىش ئالماشتۇرۇش» نى بېسىپ دوپپا، نان ۋە ئانارنى كۆرۈڭ. كەينىنى كۆرۈش ئۈچۈن ئۆرۈڭ. ئالدى ۋە كەينىدىكى تېكىستنى تۈرىڭىزگە ماسلاپ ئۆزگەرتىڭ.'),
      html: `<div class="ug-lanyard" data-ug-lanyard>
  <div class="ug-hanger">
    <div class="ug-straps" role="img" aria-label="${t('Gilam carpet and atlas ikat straps joined by a silver buckle and ring','كۈمۈش توقا ۋە ھالقا بىلەن تۇتاشتۇرۇلغان گىلەم ۋە ئەتلەس باغ')}"></div>
    <button class="ug-pendant" type="button" aria-label="${t('Cycle badge motif','ئاسما نەقىشىنى ئالماشتۇرۇش')}">
      <span data-motif="doppa">${t('Doppa','دوپپا')}</span>
      <span data-motif="nan" hidden>${t('Nan bread','نان')}</span>
      <span data-motif="anar" hidden>${t('Pomegranate','ئانار')}</span>
      <span class="ug-pass-back" lang="ug" dir="rtl" hidden>خۇش كەلدىڭىز</span>
    </button>
  </div>
  <span role="status" class="ug-visually-hidden"></span>
  <div class="ug-row">
    <button class="ug-button" type="button" data-cycle>${icon('change')} ${t('Change motif','نەقىش ئالماشتۇرۇش')}</button>
    <button class="ug-button ug-secondary" type="button" data-flip aria-pressed="false">${icon('flip')} ${t('Flip','ئۆرۈش')}</button>
  </div>
</div>`
    },
    {
      id: 'code', category: 'forms', file: 'interactions.js',
      names: ['Domino code', 'دومىنو كودى'],
      keywords: 'check your phone digit segmented input verification resend countdown paste demo تەكشۈرۈش تېلېفون رەقەم كود',
      usage: t('Type or paste the six displayed digits. Use Backspace to move back and Enter to verify. Resend changes the sample after 30 seconds. This demo uses no phone number, messages, network or authentication.',
        'كۆرسىتىلگەن ئالتە رەقەمنى كىرگۈزۈڭ ياكى چاپلاڭ. Backspace بىلەن چېكىنىڭ، Enter بىلەن تەكشۈرۈڭ. 30 سېكۇنتتىن كېيىن مىسال كودىنى يېڭىلىيالايسىز. بۇ مىسالدا تېلېفون نومۇرى، ئۇچۇر ياكى تور ئىشلىتىلمەيدۇ.'),
      html: `<div class="ug-code" data-ug-demo-code>
  <div class="ug-phone">${icon('phone')}</div>
  <h3>${t('Check your phone','تېلېفونىڭىزنى تەكشۈرۈڭ')}</h3>
  <p>${t('Demo only · Enter','پەقەت مىسال · كود')} <bdi data-sample dir="ltr">123456</bdi></p>
  <div class="ug-digits" dir="ltr" role="group" aria-label="${t('Six demo digits','ئالتە خانىلىق مىسال كودى')}">
${Array.from({length:6}, (_,i) => `    <input type="text" inputmode="numeric" autocomplete="off" aria-label="${t('Digit '+(i+1)+' of 6', (i+1)+'-خانا')}">`).join('\n')}
  </div>
  <p role="status" data-missing="${t('Enter all six digits.','ئالتە رەقەمنى تولۇق كىرگۈزۈڭ.')}"
    data-success="${t('Demo code matched.','مىسال كودى توغرا.')}"
    data-error="${t('Try the code shown above.','ئۈستىدىكى كودنى سىناڭ.')}"
    data-renewed="${t('New sample ready.','يېڭى مىسال تەييار.')}"></p>
  <button type="button" class="ug-button" data-verify>${t('Verify','تەكشۈرۈش')}</button>
  <button type="button" data-resend disabled>${t('Resend','قايتا ئەۋەتىش')}<bdi dir="ltr" data-seconds></bdi></button>
</div>`
    },
    {
      id: 'reading', category: 'language',
      names: ['Valley reading card', 'جىلغا ئوقۇش كارتىسى'],
      keywords: 'reading morph article story landscape mountain valley Tengri Tagh تەڭرىتاغ جىلغا ھېكايە كىتاب ئوقۇش',
      usage: t('Open the picture to read a short Uyghur passage and its English translation. Replace the heading and paragraphs with your own text. Native details and summary work without JavaScript.',
        'رەسىمنى ئېچىپ ئۇيغۇرچە قىسقا تېكىست ۋە ئىنگلىزچە تەرجىمىسىنى ئوقۇڭ. ماۋزۇ ۋە ئابزاسلارنى ئۆزگەرتەلەيسىز. بۇ كارتا JavaScript بولمىسىمۇ ئىشلەيدۇ.'),
      html: `<details class="ug-story">
  <summary>
    <span class="ug-valley"></span>
    <span class="ug-story-title" lang="ug" dir="rtl">جىلغىدىكى تاڭ</span>
    <span class="ug-story-action">${icon('book')}
      <span>${t('Read story','ھېكايىنى ئوقۇش')}</span>
      <span>${t('Close story','ھېكايىنى تاقاش')}</span>
    </span>
  </summary>
  <div class="ug-passage">
    <p lang="ug" dir="rtl">تاڭ ئاتتى. قۇياش نۇرى تەڭرىتاغنىڭ قارلىق چوققىلىرىغا چۈشتى. جىلغىدا سۇنىڭ شىلدىرلىشى بىلەن قۇشلارنىڭ سايرىشى بىر كونا كۈيگە ئوخشايتتى.</p>
    <p lang="en" dir="ltr">Dawn broke. Sunlight touched the snowy peaks of Tengri Tagh. In the valley, the stream and the birds sounded like an old melody.</p>
  </div>
</details>`
    }
  ]
}
