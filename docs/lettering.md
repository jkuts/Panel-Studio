# Lettering standard

> Panel Studio's default lettering for prototype previews. Adapted 2026-12-08 from the user's guide (`Downloads\express-lettering`, written for another project; its character notes are mapped to our stories below). Implemented in `story/margin-notes/preview/index.html`.

## Fonts (in `assets/fonts/`, SIL Open Font License 1.1, commercial use allowed)
| Use | Font | Files |
|---|---|---|
| Dialogue, thoughts, captions | **Comic Neue** Bold (Bold Italic for emphasis) | `ComicNeue-Bold.ttf`, `ComicNeue-BoldItalic.ttf`, `ComicNeue-Regular.ttf`, `ComicNeue-Italic.ttf` |
| Sound effects, big reactions | **Bangers** | `Bangers-Regular.ttf` |

Licences: `OFL-ComicNeue.txt`, `OFL-Bangers.txt`. Downloaded from the Google Fonts repository (github.com/google/fonts). CC Wild Words (the guide's first choice) is paid; buy it before a commercial release if wanted.

## Compact bubbles (from the user's `manhwa-speech-bubble-guide.md`, adopted 2026-12-08)
**Core principle: the text sets the bubble's size.** Bubbles are `width: max-content`, capped at 40% of the panel (`w` overrides); padding is added and the outline is drawn in real pixels around the measured box (`drawBubble()`), so there are no fixed bubble sizes and no minimums. Keep text size up (22–24); save space with tight padding and the right shape, not smaller type.

| Shape | When (auto) | Padding (y / x) |
|---|---|---|
| Oval | normal lines (≤ 34 chars); text wraps at ~212 units so it stays an oval, not a flat pill | 16 / 24 (room for the curve) |
| Rounded rectangle | longer lines (> 34 chars), radius 22 | 12 / 14 |
| Compact oval | one word ("ALWAYS.") | 10 / 18 |

Override with `shape`, and padding per bubble with `pad: [y, x]` (Margin Notes panel 26 uses `[7, 9]` at the user's request, 2026-12-08). Tails are short (about 30 units, never closer than 8 to the speaker) and aim at the speaker's point `sx, sy` (% of the panel). Position with `x` (left edge) or `r` (right edge), and `y`, all in % of the panel.

**Bubbles never cover a face** or key art. The final check is the guide's: fits the text, compact but comfortable padding, tail toward the right speaker, faces visible, short replies small, readable on a phone.

**Publishing:** images in artifact pages must be embedded as `data:` URLs: the claude.ai frame blocks plain image files, and fetching them as blobs failed live too (2026-12-08). Edit `index.html`, run `build.ps1`, and publish `dist/index.html` as the page.

## Sizes (px at an 800 px-wide strip)

The strip is a CSS size container and sets `--u: calc(100cqw / 800)`; every size is `calc(var(--u) * N)`, so proportions hold on any phone. **Don't compute `--u` once in a load-time script:** the artifact viewer loads pages in a frame that can be zero-wide at first, which collapsed all lettering (fixed 2026-12-08).

| Element | Size | Notes |
|---|---:|---|
| Normal dialogue | 24 (user chose the guide value, 2026-12-08) | bold, uppercase, centred, line height 115%, letter spacing 0 |
| Internal thoughts | 22 | same bubble as speech, slightly smaller text |
| Whisper | 19 | dashed outline |
| Shouting | 34 | jagged bubble, 3 px outline (`k: 'shout'`) |
| Narration caption | 24 | rectangular box, 3 px outline, 12/18 padding |
| Sound effects | 48 (range 40–80) | Bangers, white fill, 3 px dark stroke, slight rotation |
| Bubble outline | 2 | rounded joins (was 3 before the compact guide) |
| Bubble padding | see shapes above | |

Colours: fill `#FFFFFF`, outline `#111111`, text `#111111`. Emphasis (bold italic, `em: true`) is used sparingly.

## Not lettering
In-world handwriting (Hana's and Mira's notes), signs and book titles keep their own fonts: they belong to the story world, not the lettering layer. They still live on the text layer.

**Handwriting on a page (`k: 'ink'`, 2026-12-08).** A note must look written on the paper, never float over it:
- `q` gives the page area's four corners (top-left, top-right, bottom-right, bottom-left) in pixels of the panel image; pick a blank part of the page (margin, under a drawing, on ruled lines).
- `fitInk()` grows the font until the wrapped text fills that area, then maps it onto the corners with a perspective transform (CSS `matrix3d`), so it tilts and recedes with the page and can't spill off it.
- `mix-blend-mode: multiply` lets the art's light and leaf shadows show through the ink.
- Hands: Hana `hand: 'h'` = Caveat, pencil grey; Mira `hand: 'm'` = Kalam Light, blue-black ink. Both load from Google Fonts (allowed on artifact pages).
- Book titles use `hand: 'title'`: cream foil-style serif capitals, centred, placed in the upper-middle of the cover (panel 4). On a dark cover it isn't multiplied, or it would vanish.
- Signs use the same fitting with `hand: 'sign'` (Georgia bold, brown), e.g. the café's OPEN sign in panel 25.
- Words never break mid-word (`overflow-wrap: normal`), so a word too wide for its area shrinks the text instead of splitting ("OPE / N").
- It stays editable, translatable text: the art is untouched.

## Our characters
- **Mira, Hana, Oren:** standard dialogue; Hana may get bold italic for energetic lines.
- **Mara:** standard; jagged shout bubbles for real shouts only.
- **The Stairback:** no dialogue; impacts get Bangers sound effects (KRAK, DONG).

## Checks before publishing
Preview at phone width (375 px), check line breaks and padding, and keep bubbles off faces and key action.
