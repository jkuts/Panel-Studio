# ComfyUI tuning log

## 2026-12-02: character bible lessons (Mara, Oren)
| Problem | Cause | Fix |
|---|---|---|
| Wonky eyes on turnaround sheets | Faces are ~60 px on a full-body sheet | Face-fix pass: re-render front/side heads at 1024, colour-match, paste back with a feathered mask |
| Muted headshots → washed-out expressions | Re-rendered headshot drifts toward grey; everything built from it inherits that | `ColorTransfer` (reinhard_lab) from the original crop |
| A scalp mark growing into a "hole" across Oren's emotions | A white shine spot in the face reference, reinterpreted by every repaint and learned by the character files | Retouch the reference, remake the files. **Face references must be clean.** |
| Eyes identical across emotions | Stern base face + repaint 0.6 + face strength 0.4 to 90% locked the eye shapes; emotion words described mostly the mouth | Repaint 0.72, face strength 0.3 easing off at 70%, emotion text that names the **eyes and brows** |
| Local repaint of tiny areas (door ring ~70 px, cup row ~200 px) smeared into blur | Too few pixels for the model at full-panel size | **Cut → enlarge to 1024 → repaint → shrink → paste** (`Panel Studio - panel_fix`); fixed both in ~40 s each |
| Repainted mugs came back with flowers, cream and steam | "mismatched mugs" invites decoration | Say "empty, plain" and ban flowers/food/steam |
| Local 3-subject panel swapped colours between subjects | One prompt can't bind colours to the right subject | Panels moved to GPT Image with references (decision 2026-12-07) |
| "Plum" apron rendered green | Model doesn't know the colour word | "dark purple" + `green apron` in negatives |
| Face repaint "eyes looking down at the teacup he is **pouring**" put a tea-coloured streak on Oren's forehead (p15) | Action words leak into the masked area as the thing itself | Describe only what is inside the mask ("eyes looking down"); ban `liquid, stain, streak` |
| "Rosy cheeks" in a grin repaint gave heavy anime blush (p03) | Small colour cues get exaggerated | Leave them out; `blush, red cheeks` in negatives |
| Local repaint of "a step lifted, black gap underneath" drew a broken hole (p04) | Local model can't invent a precise shape from words | Paint a rough black band where the gap goes, then repaint at 0.4 to blend it in |
| p11 got double doors (the kitchen has one) | The brace effect sheet shows double doors; GPT Image copied the setting along with the effect | Feed effect sheets only to close-ups of the effect; in wider panels describe the effect in words |
| GPT Image "edit image 1, change only X" fixed a hand (p08) but ignored a door change (p11) | Edit mode keeps the structure, so small changes to a figure work and layout changes don't | Re-render for layout changes; local repaint for small areas |

## 2026-12-02: style bake-off #1, Mara turnaround (Dungeon Delivery Service)
Same pose template, character prompt and seeds (5101, 5102); `story/dungeon-delivery/characters/mara/bakeoff/bakeoff_compare.png`.

| Setup | Look | Design fit | View consistency | Time |
|---|---|---|---|---|
| A: Prefect Pony | Saturated, glossy anime; bright yellow; capes billow heroically | Cape reads as a superhero cape, not a rain cape; 5102 drifted to short sleeves and added swatches | Medium | 47–73 s |
| B: Manhwa Style Illustrious | Flat colors, clean thick outlines, muted mustard; calmer | **5101 nails the hip-length rain cape**, satchel and boots | **High** | 63–69 s |
| C: B + manhwa-style LoRA 0.8 | Nearly identical to B; slightly bolder outlines | Same as B | High | 43–73 s |

- The LoRA (trained on ~10 images) adds little on top of the manhwa checkpoint.
- No setup drew the chipped tooth; too small at turnaround scale. Handle it in close-ups/expressions or drop it.
- The turnaround tests design and line style only; the action test (ep 1 panel 9) decides whether B's flatter look holds up in motion.

Technical findings from pipeline tests. Source material for the case study's "how it works" section.

## 2026-11-30: sketch → render, first pass

**Setup:** Illustrious-XL v0.1, xinsir ControlNet Union ProMax, IPAdapter Plus SDXL (ViT-H), RTX 2070 8 GB. 832×1216, 28 steps, euler_a, CFG 6.

**Test sketches:** synthetic, made by extracting lines from a generated image (`comfy/test-sketches/`): one rough scribble, one clean line art. Not hand-drawn.

| Test | Result |
|---|---|
| Base model, text only | 37 s. Usable webtoon look, slightly harsh/saturated (base v0.1) |
| Rough sketch, scribble mode, strength 0.8 | Composition fully preserved (pose, bench, crossed legs, book, camera angle). Cleanest result |
| Clean line art, lineart mode, strength 0.8 | Composition preserved, but dense hatching turned into scratchy texture. Use ~0.65 for detailed line art |
| + IPAdapter, full portrait ref, 0.6, steps 0–80% | Face more on-model, but reference's colors/lighting bled in (magenta cast) |
| + IPAdapter, face-crop ref, 0.5, 0–70% | Identity better, still dark color cast + wavy background texture |
| + IPAdapter, face-crop ref, 0.35, 0–70% | Still muddy colors |
| **+ IPAdapter, face-crop ref, 0.6, steps 30–90%** | **Best.** On-model face and outfit, natural colors, sketch preserved. Minor swirl texture in background foliage |

**Takeaways**
1. Rough sketches render better than detailed line art at the same strength. The tool should pick strength by sketch type (product: "rough / clean" toggle, not a raw number).
2. IPAdapter must start late (~30% of steps) so the prompt sets colors first and the reference only steers identity.
3. References should be face/character crops on plain backgrounds. Product implication: character-bible reference sheets should be generated on plain backgrounds.
4. ~50–60 s per panel with IPAdapter on 8 GB. App must queue renders and never block the creator.

**Open issues**
- ~~Background swirl artifact with IPAdapter~~ → fixed with `attn_mask` (see below).
- Base v0.1 model is harsh; evaluate an Illustrious fine-tune for a softer webtoon palette.

## 2026-11-30: first real artist-style sketch (detailed pencil)

The user ran `sketch_to_render` on a detailed pencil drawing ("Thoughtful Girl in the Park"). Result was grainy with a green cast. Causes:
1. Prompt, face reference and mask were still Mira's (bob, hoodie, bench mask) and conflicted with the drawing (long wavy hair, sweater).
2. Pencil hatching + scribble mode at 0.8 turned shading into grain.
3. Center crop to 832×1216 cut a near-square drawing.

| Fix | Result |
|---|---|
| Prompt describing the drawing, no IPAdapter, `LineArtPreprocessor` to clean pencil → lineart mode 0.6, end 0.8, 960×1024 to match aspect | Clean and faithful: pose, hand on chin, hoop earrings, ribbed cuff, bench, skyline all kept → `sketch_to_render_pencil` |

**Product implications**
- The prompt, reference and mask are per-panel inputs, not workflow defaults. The app must fill them from the panel's characters, never leave the last-used ones in place.
- Three sketch types need different handling: rough (scribble 0.8), clean lines (lineart ~0.65), detailed pencil (clean with LineArtPreprocessor first, lineart 0.6).
- Canvas size should follow the sketch's aspect ratio.

**Style gap vs target look:** the target image (Civitai showcase) was made with **Prefect Pony XL v2 "cleaned style"** (Pony family), at 1664×2432 (likely with an upscale pass), using Pony quality tags and clip skip 2. Our base Illustrious v0.1 can't match that polish.

## 2026-12-01: mannequin pose sketch (found by the user)

**Test:** the user rendered from a *mannequin* sketch: a blank, featureless figure (construction lines, no hair or face) reading a book on a bench, with a detailed park background. Prompt: Mira's bible (black bob, amber eyes, dark green top, black pants, brown shoes), "reading a book, legs crossed".

**Result:** a clean, correct panel on the first try. Book held properly in both hands, crossed legs, bench, tree, lamp post and skyline all match the sketch, and Mira is on-model (bob, bangs, amber eyes).

**Why it works:** the sketch only defines what the artist drew. The head is blank, so hair and face come from the prompt and the bible. Contrast with the pencil sketch, where drawn long hair overrode "bob cut".

**Product insight: sketch detail levels.**
| Sketch | Artist controls | Bible/prompt controls |
|---|---|---|
| Full character sketch | pose, hair, clothes, face | colors, lighting, style |
| **Mannequin / pose sketch** | pose, props, framing, background | hair, face, outfit details: the character |
| Rough scribble | composition, silhouettes | nearly everything else |

- Panel Studio can let creators choose the level, and should teach it: draw a mannequin when you want the bible to dress the character; draw the hair when the hair matters.
- Mannequin sketches also open the tool to non-drawers and storyboard artists: pose figures can come from posing apps or a template library, while the composition stays human-made.

## 2026-12-01: region repaint (`panel_repaint`) and the "floating book"

**What the user saw:** a finished panel from their pencil sketch had a book floating next to the hand on her chin.
**Cause:** the prompt was still Mira's bench-test default ("reading a book, full body, bob cut"). The draft had no book; **the finish pass (denoise 0.45) painted it in** from the prompt. The sketch's pose (hand on chin, long hair) won everything else.

| Repaint test | Result |
|---|---|
| Final size, mask crossing below the eyes, "reading, looking down at book" | Hand and floating book removed, everything outside the mask untouched; but book held upright over the face, a **third eye** and a halo at the mask edge |
| Mask kept below the mouth, "open book resting in her lap" | Face perfect; book still large and upright over the chest. First attempt stalled at 17.7 GB RAM → `/free` → 259 s |
| Draft size + computer-drawn guide scribble (scribble 0.7) | 83 s; the model followed the crude lines literally: a box with knobs. Hand on chin (outside mask) remained |

**Takeaways**
1. Masked composite works: the creator-approved pixels are never touched. That's the provenance promise, enforced in the graph.
2. Moving or adding an object (pose change) needs the creator's guide scribble, not a longer prompt. Text-only repaint is fine for small fixes (hands, props, expressions in place).
3. Repaint belongs at the draft stage (fast, fits in 8 GB), then finish.
4. Product: "Fix this area" = lasso + one-line instruction + optional quick scribble. Prompts must be per panel and visible; stale prompts silently change art (the floating book).

## 2026-12-01: split workflow (character_embed → panel_draft → panel_finish)

Goal: stop paying for the refine pass on drafts the creator will reject, and stop loading CLIP vision on every panel.

| Test | Result |
|---|---|
| character_embed for Mira | 66 s once; two 1.3 MB `.ipadpt` files replace the 3.7 GB CLIP vision model at render time |
| panel_draft (detailed sketch + Mira, cold) | 325 s (ControlNet + line-art models read from T7 over USB 2.0) |
| panel_draft (warm) | **96 s** vs ~200 s for panel_render. On-model, faithful composition |
| panel_finish with ControlNet | 56 s/step → ~20 min. Pony + ControlNet + 1.5× latent overflow 8 GB VRAM and weights stream every step |
| panel_finish without ControlNet | 12 s/step, 262 s. Composition identical to the draft, sharper detail → **ControlNet removed from finish** |
| panel_finish 1.3× / 12 steps | 29 s/step, *slower*: proves the bottleneck was system memory state, not image size |

**Root cause of the slow steps:** about 8 GB of RAM was held by other apps (Chrome 2.4, Claude app 2.4, Comfy Desktop window 1.1, Brave, LifeAt, Copilot), and ComfyUI held 17 GB of cached models (9 GB after `/free`). Under that pressure Windows evicts memory-mapped model pages, and ComfyUI re-reads them from the T7 at USB 2.0 speed during sampling. The same refine was fast earlier when models were on the internal NVMe.

**Fixes, in order of impact:** core models on internal NVMe (or a USB 3 cable for the T7) · close browsers while rendering · `POST /free` between workflow switches.

**Resolved with a new USB-C cable (T7 38 → ~385 MB/s):**

| | Old cable | New cable |
|---|---|---|
| panel_draft, cold start | 325 s | **79 s** |
| panel_finish | 262 s (12 s/step) to ~20 min | **89 s** (3 s/step) |
| Draft + finish for one panel | — | **~170 s**; extra drafts ~80 s each |

Iterating 4 drafts + 1 finish now takes ~6.5 min, vs ~13 min for 4 full panel_render runs.

**Product implications**
- Draft → pick → finish is a natural creator flow: drafts are proposals, finishing is an explicit "accept". The finish pass is the expensive, deliberate step.
- Approving a character produces a reusable asset (the embed): the bible step pays off in every later panel.

## 2026-11-30: combined panel workflow (`panel_render`)

Goal: one panel workflow that handles any sketch type *and* keeps bible characters on-model.

| Test | Result |
|---|---|
| Hypothesis: run every sketch through LineArtPreprocessor (no switch) | **Failed.** Rough strokes got outlined on both edges; model drew black tube outlines over the scene |
| Switch, rough branch (invert + scribble, 0.8) + Mira ref + mask | Same quality as the dedicated workflow; auto-sized from sketch |
| Switch, pencil branch (lineart cleanup, 0.6) on user's pencil drawing, no character | Excellent; whole drawing kept (no crop); 145 s |
| Pencil branch + Mira ref + mask (detailed line-art sketch) | On-model, faithful; old tree-hatching grain gone. 360 s |
| Same, refine pass without IPAdapter | Practically identical, **203 s** (−44%) → default |

**Product insights**
- Sketch type is a real, user-facing choice ("does your sketch have shading?"), not something one pipeline can absorb.
- The sketch controls silhouette over the prompt: Mira's pants never appear because the sketch draws bare legs. That's the "creator stays the author" principle working; the fix is in the drawing, not the prompt. The app could flag prompt/sketch conflicts ("bible says pants; sketch shows legs").
- Render time depends on features: ~145 s without a bible character, ~200 s with one. Worth showing per-panel time estimates in the UI.

## 2026-11-30: whole pipeline moved to Prefect Pony

| Test | Result |
|---|---|
| Turnaround (3-view template) on Pony | Clean front/side/back, consistent outfit; model added color-swatch chips (accepted) |
| Expressions, IPAdapter 0.6 / start 0.3 (old ref) | Polished, but hair navy, orange blush circles, tight crop |
| New face ref from Pony turnaround, plain `black hair` + neg `blue/purple hair`, 896×1152 | Hair black, framing good; **glossy eye-colored circles on cheeks remain** |
| Same, IPAdapter off | Circles gone, clean → IPAdapter at 0.6 causes the artifact on Pony |
| IPAdapter 0.3, start 0.5, end 0.85 | Clean, no circles, reference still steers hoodie color |
| Full 8-expression set at those settings | Consistent hair, eyes, bangs **and** hoodie color across all 8. Better than Illustrious (which drifted sage↔lime). Minor: manga emphasis marks on "surprised" → neg `emphasis lines, symbols` |
| Sketch → render (rough bench sketch, mask, IPAdapter 0.3, 1.5× refine) | Big quality jump, faithful composition, on-model; pants dropped (sketch legs read as bare) → neg `bare legs`. 191 s |

## 2026-11-30: Prefect Pony vs Illustrious on the pencil sketch

Comparison image: `comfy/out/compare_pencil_models.png`

| | Illustrious v0.1 (pencil fix) | Prefect Pony + 1.5× refine |
|---|---|---|
| Faithfulness | Pose, earrings, cuff, bench, skyline | Same, plus tree trunk, bushes, background walkers from the sketch |
| Look | Clean but flatter, warm haze | Crisp lines, soft natural light, polished hair/skin: matches the target reference |
| Resolution / time | 960×1024, ~60 s | 1440×1536, ~160 s |

**Decision pending (user):** which model becomes the default for final renders. Possible product split: Illustrious for fast drafts, Pony for finals.

## 2026-11-30: background artifact fix

| Test | Result |
|---|---|
| IPAdapter + `attn_mask` (ellipse over character area) | Swirl texture gone; background as clean as the no-IPAdapter render; character still on-model |

**Product implication:** the creator marks "where the character is" with a loose lasso. One more act of creator direction, and it improves quality.

## 2026-11-30: character sheet flow

**Turnaround**

| Test | Result |
|---|---|
| Prompt only ("reference sheet, multiple views…"), 2 seeds | Character consistent, plain background. **Layout varies per seed** (3002: 5 clean views; 3001: cluttered extra views) |
| + 5-view OpenPose template (extracted from 3002) | Layout locked, but model drew 3 back views. Skeletons without face points are ambiguous front/back. Second character got 6 figures and an inconsistent outfit (vague prompt "school uniform") |
| 3-view template (front / side / back) + precise outfit prompt | Correct front/side/back for both characters; outfit consistent once spelled out ("black blazer, white collared shirt…") |
| Larger template figures + negative "extra figures, head only…" | Clean 3 full-body views; 2 small face studies in a gap (accepted, common on real ref sheets) |

**Expressions** (IPAdapter face ref, start 0.3, fixed seed, 8 expressions, ~30 s each)

| Test | Result |
|---|---|
| Plain bible prompt + expression | Expressions read clearly, identity mostly held. Hair drifted brown in 4/8, top of head cropped, grey skin on 3/8 |
| `(black hair:1.3)`, "full head visible", negatives `brown hair, grey skin, cropped head` | Hair black 8/8, full head 8/8, natural skin, laughing closed eyes. Remaining: hoodie green varies sage↔lime |

**Takeaways**
1. A fixed pose template makes every character's bible look the same. That's good for the app UI (predictable crops: front view is always the left third).
2. Bible prompts must be specific: precise colors, every garment named, drifting traits weighted. The app's bible editor should push for this (e.g. warn on vague words like "uniform", "green").
3. Same seed + IPAdapter keeps a set coherent; a per-character LoRA trained on the approved refs is the next step for color-exact consistency.
