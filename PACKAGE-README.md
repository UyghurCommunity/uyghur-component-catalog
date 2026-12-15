# Uyghur component catalog

Framework-independent ES modules, CSS, type declarations and six bilingual HTML templates for Uyghur and English interfaces. Requires a modern browser. No runtime dependencies.

## Use

For plain HTML, copy the package’s `src/` directory, link `./src/styles.css` and load `./src/index.js` as a module. Choose a fragment from `examples.json` and place it in the page. Include the stylesheet once and call `bindUI(document)` once after mounting.

For bundlers with CSS and JSON support the package exports the following entry points.

```js
import 'uyghur-component-catalog/styles.css'
import { bindUI } from 'uyghur-component-catalog'
import examples from 'uyghur-component-catalog/examples.json'

const host = document.querySelector('#demo')
host.innerHTML = examples.ug.globe
const ui = bindUI(host)
// Call ui.destroy() before replacing the view.
```

Only use trusted packaged markup in this example. Insert user text with textContent. The `ug` set uses RTL and the `en` set uses LTR. Preserve the directions of individual words and the numeric inputs. The CSS uses system fonts. Set `--ug-font-ug` on `.ug-ui` to supply a preferred local typeface.

## Templates and controllers

To use a controller directly, bind the relevant element once instead of also applying bindUI to it. Every binding has a destroy method.

| Key | Behavior |
| --- | --- |
| globe | `bindLetterGlobe(root, { autoplay: false })` supports play, pause and rotate in degrees. It reads 32 letters from the static fallback. |
| deck | `bindWordDeck(root)` supports select and getIndex. Use the directional arrows, Home and End. |
| map | `bindParallaxCard(root, { maxTilt: 9 })` supports open, close and reset. Supply a local image as described below. |
| lanyard | `bindLanyard(root)` supports next and flip. Customize the motif captions and the reverse side. |
| code | `bindDemoCode(root, { seconds: 30 })` runs a local six-digit interaction with public sample numbers. No authentication, network or messages. |
| reading | Native details and summary show the bilingual passage with a CSS transition. No controller required. |

The map template references `./catalog/kashgari-map.jpg`. The historical JPEG is excluded. Provide a cleared local file and update both href and src, the image dimensions, captions, alt text and dialog label for your content. See MAP-SOURCE.md for the original example’s provenance and rights caveat.

The package also exports bindToggle, bindDialog and bindTabs. CSS image paths are relative to the stylesheet. Preserve the SVG files next to it when copying manually. Reduced-motion preferences keep the globe still initially and disable animated transitions in the expressive examples.

## Rights

UNLICENSED. No open-source license has been granted for the original code or artwork. The source record documents the historical image separately.
