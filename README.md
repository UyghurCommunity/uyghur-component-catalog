# Uyghur UI component catalog

A standalone, framework-independent prototype for Uyghur and English projects. The main gallery features six interactive examples. The [basic collection](http://127.0.0.1:4173/?collection=basics) keeps the nine original examples separately. The local package contains scoped CSS, DOM controllers, TypeScript declarations and original SVG artwork. Neither requires a build step or runtime dependencies.

## يەرلىكتە ئىشلىتىش

تۈر مۇندەرىجىسىدە `npm start` نى ئىجرا قىلىپ، [زاپچاسلار ئامبىرىنى ئېچىڭ](http://127.0.0.1:4173). ئۈستىدىكى تىل كۇنۇپكىسىدىن ئۇيغۇرچىنى تاللاڭ. زاپچاس نامىنى ئۇيغۇرچە ياكى ئىنگلىزچە ئىزدىيەلەيسىز.

`src` مۇندەرىجىسىنى HTML ھۆججىتىڭىزنىڭ يېنىغا كۆچۈرۈڭ. زاپچاسنىڭ «كود» بېتىدىن «مىسال» نى كۆچۈرۈپ، بېتىڭىزگە چاپلاڭ. ئۇيغۇرچە مەزمۇنغا `lang="ug" dir="rtl"` نى ئىشلىتىڭ. بىر بەتتە بىر نەچچە مىسال بولسا، ئۇسلۇب ھۆججىتىنى بىر قېتىم كىرگۈزۈپ، `bindUI(document)` نى بىرلا قېتىم چاقىرىڭ.

باش بەتتە ئۇيغۇرچە ھەرپلەر شارى، سۆز كارتىلىرى، مەھمۇد قەشقىرىنىڭ خەرىتىسى، گىلەم ۋە ئەتلەس بويۇنلۇقى، دومىنو كودى ۋە ئوقۇش كارتىسى بار. «باشلاش» بېتىدىكى «ئاساسىي مىساللار» ئۇلانمىسىدىن بۇرۇنقى توققۇز مىسالنى كۆرەلەيسىز. دومىنو كودى يەرلىك مىسال بولۇپ، ئۇچۇر ئەۋەتمەيدۇ.

## Run the catalog from the project directory

Use a recent Node.js release (tested with Node 22). No install step is needed.

```sh
npm start
```

Open [the local preview](http://127.0.0.1:4173). The server listens on the loopback interface only. Use `PORT=4174 npm start` for a different port. Stop it with Ctrl+C. Use HTTP because the page loads ES modules and reads local source files.

- Select a category and search in either language. Press **/** outside a field to focus search.
- Each tile has a live example, an expand button and a **</>** source button. The title also opens the larger preview. The source view shows the initial example markup, the shared stylesheet and the JavaScript module. Copy works on localhost in supported browsers. If access is denied, copy the selected text manually.
- Use Tab or Shift+Tab to move between controls. Use Enter or Space on buttons, Space on checkboxes and switches, and Escape to dismiss the top dialog. Within tabs, use horizontal arrows, Home and End. Horizontal arrows reverse in RTL.
- The language switch changes the whole page, including the example code. A Uyghur browser locale starts in Uyghur, other locales start in English. Only language and theme preferences are stored, when available. Changing languages rebuilds the examples and resets their transient state. The demo input never submits data.
- The catalog and package respect reduced motion. The package uses local system fonts with Uyghur fallbacks. Font files are not included.

## Featured examples

Use the **Source** button on each preview for its complete starting HTML and the shared package files. The separate controller tab shows the implementation for that example. Copy the entire `src/` directory so that relative imports and CSS images resolve. Keep `bindUI(document)` once, or initialize specific controllers individually after mounting. Call `destroy()` on each binding before unmounting. Do not bind the same subtree twice.

### Uyghur letters globe

The static markup supplies all 32 letters. The globe projects repeated letters onto a tilted sphere, drawing each glyph upright in a locally available font. The drawing loop is capped at about 30 frames per second, suspends offscreen with IntersectionObserver, and pauses when the document is hidden. The canvas bitmap is capped at 1,400 pixels per side. The visible square keeps a margin for the outer glyphs independently of pixel density. Set `--ug-font-ug` for a local Uyghur typeface and `--ug-globe-height` for a different desktop height.

Drag the sphere or use the two rotation buttons. Reduced motion starts with a stationary frame and the user may choose Play. The alphabet remains readable without scripts or a 2D drawing context. The motion controller removes the canvas and restores the original letters on teardown.

```js
import { bindLetterGlobe } from './src/index.js'

const globe = bindLetterGlobe(document.querySelector('[data-ug-globe]'), { autoplay: false })
globe.rotate(20) // degrees, positive to the right
// globe.play(), globe.pause(), globe.destroy()
```

### Uyghur word deck

Each `[data-word]` article contains an RTL word, Latin reading and English meaning. The optional scenes are `sun`, `moon` and `star`. Both buttons support the arrow keys in the current reading direction, Home and End. `bindWordDeck(root)` provides `select(zeroBasedIndex)`, `getIndex()` and `destroy()`. Without the binding the words appear together.

### Parallax map card

Search for **Kashgari** or **قەشقىرى** in the main gallery. Move the pointer over the card or drag horizontally on a touch screen. Focus the card and use the arrow keys for physical tilt in both text directions. Home or leaving the card restores its position. Enter, Space or a tap opens the image. Toggle Actual size and scroll the image to read details. Escape closes the viewer. Reduced motion leaves the frame stationary and retains the image viewer. Without JavaScript the image link still works.

The source and static gallery contain the exact historical JPEG at `catalog/kashgari-map.jpg`. See [the source and rights record](./MAP-SOURCE.md) for the Commons file, provenance, checksums and the missing explicit U.S. public-domain tag. For a packaged project, supply your own cleared image and set both the link destination and the image source. Update its dimensions, alternative text, date, title, description, action label and dialog label to match. Use `--ug-frame`, `--ug-gold` and `--ug-paper` on `.ug-parallax` to customize the mount.

```js
import { bindParallaxCard } from './src/index.js'

const card = bindParallaxCard(document.querySelector('[data-ug-parallax]'), { maxTilt: 7 })
// card.open(), card.close(), card.reset(), card.destroy()
```

The maximum tilt defaults to 9 degrees and is bounded between 0 and 15. For the standard behavior just use the example's `bindUI(document)` once. The image is never mirrored when switching to RTL.

### Gilam and atlas lanyard

Two original textile-inspired straps meet at a buckle and ring. The red geometric band draws on gilam designs and the multicolored band draws on atlas ikat. The pendant and Change motif button cycle through a doppa, nan bread and pomegranate. Edit each `[data-motif]` caption and the `.ug-pass-back` text to customize the two faces. Artwork lives beside the CSS as `straps.svg`, `doppa.svg`, `nan.svg` and `anar.svg`. The short swing is disabled with reduced motion. `bindLanyard(root)` exposes `next()`, `flip()` and `destroy()`.

### Domino code

This is a local interaction study. Both six-digit samples are public dummy data. There is no phone number, network request, form submission, authentication or storage of typed values. Enter the displayed digits or paste them into any field. Arabic, Persian and ASCII digits are accepted. The fields stay left-to-right in both languages. Use arrows, Backspace, Home, End or Enter. After the countdown the Resend button changes the displayed sample locally. `bindDemoCode(root, { seconds: 30 })` starts the timer and `destroy()` clears the timer, listeners and entered values.

### Valley reading card

The cover compresses into a header to reveal an original Uyghur passage with an English translation. Edit the text inside the native `details` element and replace `valley.svg` to use another story. It works without JavaScript and opens immediately with reduced motion.

## Use in a plain HTML project

Copy the entire `src/` directory beside your HTML page. Serve both over HTTP. The following sample is complete. For another component, copy **Source → Example** from the catalog. Move the module script into its own local JS file if your content security policy restricts inline code.

```html
<!doctype html>
<html lang="ug" dir="rtl">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>مىسال</title>
  <link rel="stylesheet" href="./src/styles.css">
</head>
<body>
  <main class="ug-ui">
    <button class="ug-button" type="button" data-ug-open
      aria-haspopup="dialog" aria-controls="info">ئېچىش</button>
    <dialog id="info" class="ug-dialog" aria-labelledby="info-title">
      <h3 id="info-title">خۇش كەلدىڭىز</h3>
      <button class="ug-button" type="button" data-ug-close>تاقاش</button>
    </dialog>
  </main>
  <script type="module">
    import { bindUI } from './src/index.js'
    const ui = bindUI(document)
  </script>
</body>
</html>
```

For English, use `lang="en" dir="ltr"` and translate labels and content. When combining examples, load CSS once and initialize the containing root once after insertion. Make IDs unique and update all corresponding ARIA references. The card uses `./src/mountains.svg`. Substitute your own image or use the exported asset path in a bundler.

| Example | Markup | Behavior |
| --- | --- | --- |
| Button | `.ug-button`, optional `.ug-secondary` or `.ug-square` | Native button. Add `data-ug-toggle` and `aria-pressed` for a two-state action. |
| Input | `label.ug-field` containing `.ug-input` and an input | Native value, validity and autocomplete. Email addresses use LTR. |
| Card | `article.ug-card`, `.ug-card-body` | Content and an optional bookmark toggle. The host app owns persistence. |
| Switch | `label.ug-choice`, checkbox with `role="switch"` | Read `.checked` or listen to `change`. |
| Dialog | `data-ug-open`, `aria-controls`, `dialog.ug-dialog` | Native modal, focus return, Escape and `data-ug-close`. |
| Badge | `.ug-badge` with optional `data-tone="green"` or `"amber"` | Informational text, with optional decorative icon. |
| Tabs | `.ug-tabs[data-ug-tabs]` with tablist, tab and tabpanel roles | Automatic activation, wrapping arrow keys and one tab stop in the tablist. |
| Checkbox | `label.ug-choice` and a checkbox | Native multi-selection. |
| Accordion | `.ug-disclosures` with native details and summary | Independent expandable sections. |

## Local package

The source manifest remains private to prevent accidentally publishing the checkout. Run `npm run release:prepare` for the separate, unscoped package candidate. Its release manifest declares public access and UNLICENSED. No open-source license has been granted. The archive contains a consumer README, the map source note, `examples.json` with six bilingual templates, the release manifest and `src/`. The JPEG stays out of npm. Use a local package reference in a project that supports ESM and CSS imports.

```js
import 'uyghur-component-catalog/styles.css'
import { bindUI } from 'uyghur-component-catalog'

const ui = bindUI(document)
// When unmounting the view, call ui.destroy().
```

The root export includes TypeScript declarations. `uyghur-component-catalog/mountains.svg` resolves to the example asset. For a custom design, override tokens on the container after loading the package stylesheet.

```css
.ug-ui.my-project {
  --ug-blue: #1b56b8;
  --ug-radius: 12px;
  --ug-font-ug: "UKIJ Tuz", "Geeza Pro", sans-serif;
}
```

Use `data-ug-theme="dark"` on the container or an ancestor for dark colors. Keep a single stylesheet implementation per scope because this prototype shares the existing Uyghur UI project's `ug-` conventions. This is a separate package with its own API.

### Controllers

All controllers are importable without a global document. Bind only after mounting the markup. Call `destroy()` when removing a view to remove listeners. Current toggle and tab state remains in the DOM.

- `bindUI(root)` initializes descendant toggles, tabs and dialog triggers. The root can be an element or document. Bind once per subtree. For dynamic content, initialize the newly mounted subtree separately.
- `bindToggle(button)` returns `toggle()`, `setPressed(boolean)` and `destroy()`. Give icon-only buttons an accessible name.
- `bindDialog(dialog, { trigger, initialFocus })` returns `open()`, `close(value?)` and `destroy()`. Both options are optional. Provide a visible close control and label the dialog. Requires native modal dialog support.
- `bindTabs(group)` returns `select(tab, focus?)` and `destroy()`. Give each enabled tab a distinct panel inside the group. Disabled tabs are skipped. Vertical groups use Up and Down.

## Checks from the checkout

```sh
npm test
npm run test:browser
npm run release:prepare
npm run test:pages
```

The Node tests cover exports, all 32 letters, bilingual search, local assets, example consistency and serving. Browser tests check controls, high-density globe bounds, responsive layouts, reduced motion, fallback rendering, teardown and the standalone snippets for both languages. Browser checks launch an already installed Chrome using a disposable profile and a local pipe. The default path targets macOS. Set `CHROME_BIN` to an existing Chrome or Chromium executable on another system. Clipboard writes are simulated so the system clipboard is untouched. Automated checks do not establish screen reader compatibility or translation quality.


## Local release review

Run `npm run release:prepare` from a clean project directory. This stages an allowlisted source snapshot in `release/source/`, a static site in `release/pages/` and a verified npm tarball in `release/`. It also records checksums and contents in `release/review.json`. The command runs locally using npm’s offline packing mode with lifecycle scripts disabled. It performs no upload, Git operation or deployment.

After staging, use `npm run preview:pages` and open [the local project-site preview](http://127.0.0.1:4174/uyghur-component-catalog/). The subpath test runs the browser checks against the staged site and verifies the packed templates separately. Static URLs are relative to the project directory. The static snapshot includes `.nojekyll` and requires no build step on the host.

## Artwork and licensing

The lettering renderer, deck, reading illustration, textile motifs, ornaments, icons, mountain scene and interactions were created for this catalog. The textile designs are contemporary interpretations. No external font, reference implementation or JavaScript library is bundled. See [the map record](./MAP-SOURCE.md) for the sole third-party image, the Wikimedia Commons credit, the archived source limitation and the missing U.S. tag. Original code and artwork remain UNLICENSED pending a licensing decision.
