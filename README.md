# Tabcraft

Voices, songs, pictures and movies made by AI inside the visitor's own browser. No server, no account, no build step.

## Publish on GitHub Pages
1. Create a repository and upload everything in this folder, keeping the folders as they are.
2. Settings > Pages > Deploy from a branch > main, / (root).
3. Open the address in Chrome or Edge on a computer.

Opening index.html by double click does not work. Browsers need a web address for this kind of page.

## Change things
| What | Where |
|---|---|
| All text, six languages | `js/i18n.js`, one line per sentence, in the order en, ko, es, ja, zh, fr |
| Site name | `index.html` and `js/app.js` (search for Tabcraft), `icon.svg` |
| Colors | the `:root` line in `css/style.css` |
| Henry's poses | pictures in `img/`, chosen in `js/app.js` (search for henry) |
| Song moods | `MOODS` in `js/song.js` |
| Picture styles, blocked words | `STYLES` and `NO` in `js/picture.js` |
| AI models | `js/engines.js`, `js/voice-worker.js`, `js/clone-worker.js` |

Link straight to a language with `?lang=ko`. English is the default.

## Good to know
- `sw.js` adds two headers that let the voice AI use several processor cores.
- Results are kept in the visitor's browser only.
- Reading voices do not cover Chinese. Songs do.
- The picture tool has a short word check, not a complete safety filter.
