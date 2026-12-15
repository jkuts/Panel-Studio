# Panel quality control: Phase 1 report (inspection only)

> From the user's guide `Downloads\comfyui-manhwa-quality-control.md`, which asks for Phase 1 only: inspect the setup, report reusable parts and limits, change nothing. Inspected 2026-12-08. No files were changed or backed up yet.

## What can be reused

| Need | What exists | Notes |
|---|---|---|
| Whole-panel edit with references | **OpenAI GPT Image 2.6** (`OpenAIGPTImageNodeV3`) | Up to 16 reference images, size, quality, background. **No mask input.** Already used for Dungeon p08 and all Margin Notes renders. |
| Masked edit (localised correction) | **OpenAI GPT Image 2** (`OpenAIGPTImage1`) | Takes `image` + `mask`, so a defect region can be edited and the rest kept. Older model than 2.6. |
| Other masked editors | `FluxProFillNode` (image + mask), `RecraftImageInpaintingNode`, `IdeogramEditApi`, `QwenImageEditApi`, `FluxKontextProImageNode` (instruction edit, no mask) | Alternatives if GPT edits drift from the style. Not tested here. |
| Local, free masked repaint | `comfy/workflows/panel_fix_manhwa_api.json` (crop → inpaint → paste back, manhwa checkpoint) | Proven on Dungeon p03, p04, p15, p18. Weak on hands. |
| Vision inspector (automated) | **OpenAI ChatGPT** (`OpenAIChatNodeV2`) and **Google Gemini** (`GeminiNodeV3`) take images and return text; `GeminiDecisionScore` returns a score | Can be asked for the guide's JSON. Uses Comfy credits. |
| Vision inspector (manual, free) | Claude in this session can look at panels and crops | Good for the pilot. Not a headless loop. |
| Masks | Core mask nodes (`SolidMask`, `ImageCropToMask`, `GrowMask`, `FeatherMask`, `ImageCompositeMasked`) | Rectangular masks from the inspector's normalised boxes are easy. `SAM3_Detect` is installed but **no SAM3 model file is present**, so precise object masks need a download first. |
| Running workflows from scripts | `comfy/scripts/Invoke-ComfyWorkflow.ps1` (API format, `-Set` overrides) | The loop can be a script that calls the ComfyUI API. |
| Speech bubbles and real text | `story/margin-notes/preview/index.html`: fit-to-text SVG bubbles, 2 px outline, 115% line height, oval / rounded / compact shapes; handwriting, signs and titles fitted onto pages in perspective | Already matches the guide's section 8, except that dialogue is 23 rather than 24 (see decisions). |
| Dialogue metadata | Lives in the `panels` array in `index.html`; the script is `story/margin-notes/ep01-script.md` | No separate `dialogue.json` yet, which would make it easier to check the lettering against the script. |
| Publishing | `preview/build.ps1` → `dist/index.html` (images embedded as data URLs) → artifact | Only approved panels should be copied into `preview/web/`. |

Panels: `story/margin-notes/panels/m01–m27.png` plus `m23_v1.png`; web copies in `preview/web/` (900 px JPG). Filenames follow `mNN`. ComfyUI inputs and outputs are on the T7 (`T:\ComfyUI_Storage`).

## Limits to know before building

1. **Partner nodes need a signed-in Comfy account.** Today's panel 7 and 8 edits failed with "Unauthorized: Please login first to use this node". A browser session works once you sign in. A headless loop would need a Comfy API key passed with each request, kept in an environment variable. You would set that key up yourself; I never type credentials.
2. **GPT Image 2.6 can't take a mask.** Localised fixes mean either GPT Image 2 with a mask, or crop → edit with 2.6 → paste back with a feathered seam. The guide says never to fall back silently to a full-panel redraw, so this choice is made per panel and logged.
3. **No Python install.** Only the Microsoft Store stub exists. Node.js 26 and git are installed (CLAUDE.md still says they aren't). The loop can be written in Node or PowerShell, with no new install needed.
4. **No precise object masks yet.** Boxes from the inspector give rectangular masks; tighter masks need the SAM3 model downloaded (asked first).
5. **Vision models miss defects and invent some.** Scores are rough guides. The guide and our principles agree: a person approves every panel before it's published.
6. **Cost.** Each inspection and each edit uses credits. The guide's budget and three-attempt cap need actual numbers from you.
7. **No backups of panel originals yet.** Only `m23_v1.png` is kept as an alternate. Before any correction, copy originals to `panels/originals/` (copy only, nothing moved or deleted).

## Proposed structure (adapted to what exists)

```text
story/margin-notes/
  panels/            current panels (unchanged; the preview reads from here)
    originals/       untouched copies, made before any edit
    candidates/      mNN_attemptK.png from each correction
    rejected/
  references/        approved recurring objects, e.g. blue_book_cover.png (from m04)
  quality-control/
    reports/         mNN.json (inspector output, validated)
    masks/
    comparisons/     before/after images
  lettering/dialogue.json   (later: lift dialogue out of index.html)
comfy/workflows/panel_correct_gpt_api.json   (masked GPT Image 2 edit)
comfy/scripts/qc-loop.mjs                    (inspect → correct → re-inspect, max 3, budget cap)
```

## Already known defects (from this session's reviews)

m07 cream cover (should be blue), m08 hand in front of the cover, book cover colour slips in m12, m18, m22, and Hana's unclear chair nudge in m26. The guide's list (m04, m06, m08, m10, m11, m13, m17, m19, m21, m27) is still to be confirmed by inspection.

## Decisions (made by the user, 2026-12-08)

1. **Inspector:** Claude in session for the m06 pilot (free, every finding visible). The ChatGPT node may come later for batches.
2. **Correction engine:** GPT Image 2 (`OpenAIGPTImage1`) with a mask, so only the defect region changes.
3. **Budget:** at most 3 correction attempts per panel, then manual review; ask before any batch.
4. **Dialogue size:** 24 (guide value), applied to the preview.
5. **Still open:** sign in to Comfy in the browser pane (needed for any partner node, including the pending m07/m08 fixes).

Next, after approval: Phase 2–3, build the inspector and run it on m06 as the pilot.
