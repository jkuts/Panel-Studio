---
name: webtoon-art
description: Generate and manage webtoon art through the local ComfyUI server for Panel Studio: character reference sheets, expression sets, sketch-to-render panels, pose-to-render panels, backgrounds. Use whenever a task touches ComfyUI, workflows, models, characters, panels, or keeping art consistent and on-model.
---

# Webtoon art pipeline (ComfyUI)

The product principle drives every choice here: **the creator's sketch and character bible are the source of truth; AI renders, it does not invent.**

## Server
- ComfyUI Desktop at `http://127.0.0.1:8188`. Check it is up with `GET /system_stats` before any work. If it's down, ask the user to open Comfy Desktop. Don't try to start it yourself.
- API:
  - Queue: `POST /prompt` with body `{"prompt": <API-format graph>}` and get back `prompt_id`
  - Poll: `GET /history/{prompt_id}` until it's present; check `status.status_str == "success"`
  - Fetch output: `GET /view?filename=<f>&subfolder=<s>&type=output`
  - Upload sketch/reference: `POST /upload/image` (multipart field `image`, optional `overwrite=true`); use the returned name in a `LoadImage` node
  - Inspect nodes/models: `GET /object_info/<NodeClass>`
- In PowerShell, write `${p}` not `$p:` inside strings (the colon breaks parsing).

## Hardware limits (RTX 2070, 8 GB VRAM, 16 GB RAM)
- SDXL is the ceiling. No Flux / large DiT models.
- Batch size 1–2. Typical render takes 30–60 s at SDXL resolution.
- Stack at most: checkpoint + 1 ControlNet + IPAdapter + 1–2 LoRAs. More than that, expect out-of-memory errors.
- Generate at the model's native size, then scale to webtoon width (800 px) as a separate step.

## Models
Check what's installed with `/object_info/CheckpointLoaderSimple`, `/object_info/ControlNetLoader`, `/object_info/LoraLoader`. Never assume. If a needed model is missing, tell the user what to download and where. Don't download it yourself.

| Purpose | Target model | Status |
|---|---|---|
| **Base for ALL workflows** (decided 2026-11-30) | `prefect_pony_v6.fp16.safetensors` (Prefect Pony XL) | installed |
| Retired (kept on disk, don't use) | `Illustrious-XL-v0.1.safetensors` | installed |
| Sketch + pose → render | `controlnetxlCNXL_xinsirCnUnionPromax.safetensors` (one model; pick mode with `SetUnionControlNetType`) | installed |
| Character consistency | IPAdapter Plus node + `ip-adapter-plus_sdxl_vit-h.safetensors` + CLIP vision `model.safetensors` (ViT-H, not renamed, so use `CLIPVisionLoader` + `IPAdapterModelLoader`, not the Unified Loader) | installed |

| Style LoRA (Pony, optional, untested) | `CakeStylePony.safetensors` | installed |

**Pony family rules** (`sketch_to_render_pony` workflow): clip skip 2 (`CLIPSetLastLayer -2`); prompt starts `score_9, score_8_up, score_7_up, source_anime`; negative starts `score_6, score_5, score_4, source_pony, source_furry, source_cartoon, 3d, realistic`; render ~1 MP then `LatentUpscaleBy 1.5` + second KSampler at denoise 0.45 (same ControlNet conditioning) + `VAEDecodeTiled`. ~160 s per panel on the 2070. Only Pony LoRAs work with it; Illustrious/SDXL LoRAs don't transfer reliably.

**Sketch detail decides who controls what:** whatever the artist draws wins over the prompt (drawn long hair beats "bob cut"). For a bible character, a **mannequin/pose sketch** (blank head, construction lines, plus props and background) works best: the pose, props and framing come from the sketch, while hair, face and outfit come from the bible prompt and embeds. Tested: a mannequin reading on a bench rendered Mira correctly on the first try.

**Sketch types:** rough → scribble 0.8 · clean lines → lineart ~0.65 · detailed pencil → `LineArtPreprocessor` first, then lineart 0.6, end 0.8 (`sketch_to_render_pencil` / `_pony`). Set the canvas to the sketch's aspect ratio. Prompt, reference and mask are per panel: never reuse Mira's test values on another drawing.

**Model storage (since 2026-11-30): all models live on the Samsung T7 at `T:\ComfyUI_Storage\models\<type>\`**; input images in `T:\ComfyUI_Storage\input`, outputs in `T:\ComfyUI_Storage\output`. See `COMFYUI_STORAGE_SETUP.md`.
- The IPAdapter model goes in `models\ipadapter\` (singular). `ipadapters\` isn't read by the IPAdapter node.
- Uploads via `POST /upload/image` land in `T:\ComfyUI_Storage\input`.
- If T: is missing, ComfyUI has no models. Ask the user to connect the T7; don't try to fix paths.
- First load of a big model is slow while the T7 is on a USB 2.0 adapter (~37 MB/s, ~3 min for Pony). After that, renders are normal speed. Allow long timeouts on the first run after a restart.
- After moving a file into a model folder, restart ComfyUI: on exFAT the model-list cache may not notice.

**Tuned defaults** (see `docs/research/comfy-tuning-log.md`):
- ControlNet: rough sketch → type `hed/pidi/scribble/ted`, strength 0.8; clean line art → `canny/lineart/anime_lineart/mlsd`, strength ~0.65; end 0.9. Sketch is black-on-white, so `ImageInvert` it first.
- IPAdapter **on Pony: weight 0.3, start_at 0.5, end_at 0.85**. Higher weights (0.6) on Pony paint glossy eye-colored circles on the cheeks. (On Illustrious it was 0.6 / 0.3 / 0.9.) Face reference = crop of the front view of the character's Pony turnaround, upscaled to ~448 px.
- Pony prompts: plain `black hair` (no weighting) + negative `blue hair, purple hair`, or Pony renders black hair as navy. Add `blush stickers` to negatives. Expressions: 896×1152 canvas, `head and shoulders`, negative `emphasis lines, symbols`. Panels: if the sketch's legs read as bare, add `bare legs` to negatives to keep garments.
- Runner script: `comfy/scripts/Invoke-ComfyWorkflow.ps1 -Workflow <api.json> -Set @{"node.input"=value}`
| Placeholder only | `sd15\juggernaut_reborn.safetensors` (photoreal SD1.5) | installed |

Preprocessors already installed (controlnet_aux): `AnimeLineArtPreprocessor`, `LineArtPreprocessor`, `Manga2Anime_LineArt_Preprocessor`, `ScribblePreprocessor`, `FakeScribblePreprocessor`, `OpenposePreprocessor`, `CannyEdgePreprocessor`.

## Pipelines
Keep each as a pair in `comfy/workflows/`: `<name>.json` (UI format, for the user to open in the desktop app) and `<name>_api.json` (API format, for the app/Claude). Keep them in sync:
- Edit the `_api.json`, then regenerate the UI file with `comfy/scripts/ConvertTo-ComfyUiWorkflow.ps1 -ApiWorkflow <api.json> -Titles @{ "id" = "Artist-language title" }`. (`sketch_to_render.json` is hand-laid-out with groups; edit it by hand.)
- Publish to the desktop app's Workflows sidebar: `POST /api/userdata/workflows%2FPanel%20Studio%20-%20<name>.json?overwrite=true` with the UI JSON as body.
- Verify a UI file by loading it in the ComfyUI front end (browser pane at the server URL, `app.loadGraphData`) and checking for missing node types.

0. **panel_render** = THE panel workflow (combines everything below; use this for every panel, and it's what the app calls). Built + tested on rough, pencil, and pencil + bible character.
   - Inputs the caller sets: `10.image` sketch · `50.value` pencil shading? (true → `LineArtPreprocessor` + lineart mode; false → invert + scribble mode, for rough and clean lines) · `15.strength` (rough 0.8, pencil 0.6; pencil also `15.end_percent` 0.8) · `6.text` score tags + bible prompt + shot · `7.text` · `42.image` character face ref · `44.image` character-area mask · `43.weight` (0.3 with a bible character, 0 without).
   - Auto-sizes from the sketch (`ImageScaleToTotalPixels` 1 MP, steps of 64 → `GetImageSize` → latent + mask size). No cropping; never hardcode sizes.
   - Two `ComfySwitchNode`s driven by one `PrimitiveBoolean` pick the sketch path and ControlNet mode (lazy: only the chosen branch runs).
   - Refine pass uses the model *without* IPAdapter (`31.model = ["20",0]`): same look, 203 s vs 360 s.
   - Do NOT run rough sketches through `LineArtPreprocessor`: it traces both edges of thick strokes and the model draws them as black tubes.

   **Split version (preferred for iterating):** draft → creator picks → finish.
   - **character_embed** (once per approved character): face ref → `IPAdapterEncoder` → two `IPAdapterSaveEmbeds` (pos + neg). Files land in `output\` as `<id>_pos_00001.ipadpt`; copy them to `T:\ComfyUI_Storage\input\<id>_pos.ipadpt` / `_neg.ipadpt` (`IPAdapterLoadEmbeds` lists the input folder) and into `story/characters/<id>/refs/`. 1.3 MB each; replaces loading the 3.7 GB CLIP vision model in every panel.
   - **panel_draft**: panel_render without the refine pass; IPAdapter via `IPAdapterLoadEmbeds` (63 pos, 64 neg) → `IPAdapterEmbeds` (43, same 0.3/0.5/0.85 + mask). No CLIP vision. Saves to `output\panelstudio\drafts\`. Warm: ~96 s vs ~200 s for panel_render. Same caller inputs as panel_render, except `63.embeds`/`64.embeds` replace `42.image`.
   - **panel_finish**: chosen draft (`70.image`, copy it into input) → `VAEEncode` → `LatentUpscaleBy` 1.5 → KSampler denoise 0.45 with **plain prompt conditioning, no ControlNet** → `VAEDecodeTiled`. Use the draft's prompt and seed. ControlNet isn't needed (the draft already fixes the composition), and including it pushes Pony + ControlNet + the 1.5× latent past 8 GB VRAM: steps went from ~1 s to 56 s.
   - **panel_repaint** (fix one region, keep the rest): `80` LoadImage (image + painted MASK; in the desktop app right-click → Open in MaskEditor; via API, transparent pixels = mask) → `GrowMask` 16 → `InpaintModelConditioning` (noise_mask) → KSampler denoise 0.9 (0.5 for subtle) with IPAdapter embeds → `ImageCompositeMasked` with a blurred mask, so **pixels outside the mask are byte-for-byte the original**. Optional guide scribble (`93` true → `90` LoadImage, invert, Union scribble 0.7, end 0.8). Run it on the **draft** (1 MP, ~85 s), then panel_finish; at final size with ControlNet it overflows 8 GB.
     - Keep the mask off the face unless the face must change: a mask edge across the eyes made the model paint a third eye and a halo.
     - Without a guide, "reading" in a tall mask gives a big upright book every time; the prompt can't place an object's pose. A guide must be readable: crude geometric lines were taken literally (a diamond became a box, hand circles became knobs).
   - **The finish pass changes content too:** at denoise 0.45 it painted a floating book because the prompt still said "reading a book". Always give panel_finish the prompt that matches the draft.
   - **Memory:** ComfyUI keeps every model it has used in RAM. `Invoke-ComfyWorkflow.ps1 -FreeFirst` releases it before queuing. After switching between workflows, or if renders suddenly crawl, call `POST /free` with `{"unload_models": true, "free_memory": true}`. With models on the T7 behind the USB 2.0 adapter, RAM pressure is what makes steps slow (evicted model pages are re-read from the T7 mid-sampling). Ask the user to close Chrome/Brave before long batches.

1. **sketch_to_render** (older single-path version; superseded by panel_render)
   LoadImage(sketch) → ImageScale → ImageInvert → ControlNet Union (scribble or lineart mode) + character prompt from bible + IPAdapter(face ref) **with `attn_mask` = character area** → KSampler → VAEDecode → Save.
   - Higher ControlNet strength = more faithful to the artist. Default to faithful (0.8). The artist's composition wins over prettiness.
   - The character-area mask (white = character, same size as the latent) stops IPAdapter from smearing texture into backgrounds. In the app, the creator lassos the character.
2. **pose_to_render**: OpenPose image (from a reference photo/image or posed skeleton) → ControlNet Union type `openpose` → same as above.
3a. **character_turnaround_manhwa** (Dungeon Delivery, Manhwa Style Illustrious): same as below, plus (1) one shared character description (`50` PrimitiveStringMultiline → `StringConcatenate` into both the sheet prompt and the headshot prompt), and (2) **an automatic high-res headshot**: `ImageCrop` of the front-view head (x 162, y 0, 196×196: the pose template always puts the front view there) → `ImageScale` 1024 → `VAEEncode` → KSampler **denoise 0.45** (keeps the face, adds detail) → save `<id>_headshot`. The headshot is the face reference for `character_embed`. A `ColorTransfer` (reinhard_lab, target = re-rendered headshot, ref = the crop) restores the sheet's colours (without it, headshots come out muted, and everything built from them inherits the dull colours).
   **Face fix (sheet faces):** full-body sheets draw faces ~60 px wide, so eyes come out wonky. The workflow shrinks the sharp headshot back to 196 px and pastes it over the front face (`ImageCompositeMasked` with a `SolidMask` → `FeatherMask` 40 px), and does the same for the side view (crop x 550, re-render with "from side, profile", colour-match, paste). Without colour matching, the patches show as beige boxes. Note: the converter drops `ColorTransfer`'s `source_stats` widget, so set `widgets_values` to `["reinhard_lab","per_frame",1.0]` after converting.
3. **character_turnaround** (built + tested): bible prompt + "reference sheet, three views, from front, from side, from behind" + ControlNet `openpose` with `comfy/templates/turnaround_3view_pose.png` (strength 0.75, end 0.8), 1344×768, plain background. The pose template locks the layout so every character's sheet has the same format. Use 3 views: a 5-view template confused front vs back.
4. **character_expression** (built + tested): 1024×1024 head-and-shoulders, bible prompt + one expression term, IPAdapter(face ref) start 0.3, same seed for the whole set so only the expression changes. Standard set: neutral, happy, laughing, sad, angry, surprised, embarrassed, determined. Put drifting traits in the negative (e.g. `brown hair`, `grey skin`) and add `full head visible`, `cropped head` (neg) for framing.
5. **background**: environment-only render (no characters), reusable across panels; store per location in `story/locations/`.
6. **text_to_panel**: fallback only, for storyboard thumbnails and rough blocking. Never presented as the main path.

## Test sketches (the user doesn't draw)
To test sketch → render without hand drawings:
- Generate a rough image, run `AnimeLineArtPreprocessor`/`FakeScribblePreprocessor` on it, save that as the "sketch", then render from it.
- Or use simple sketches drawn in the app's sketch pad (later phase).
Store test sketches in `comfy/test-sketches/`. Label them as synthetic in the case study. Don't pass them off as hand-drawn.

## Character bible
One folder per character: `story/characters/<id>/`
- `bible.md`: name, role, personality (one line), **locked visual prompt** (hair, eyes, build, outfit, distinguishing marks), negative prompt, palette hex codes, approved seed(s)
- `refs/`: approved reference sheet and expressions (the IPAdapter inputs)
Always build a character's prompt from `bible.md` verbatim. Never rewrite the locked visual prompt per panel; add only pose/expression/shot terms.

## Output rules
- Never put text, speech bubbles, or SFX in a generated image. Add `text, speech bubble, watermark, signature` to every negative prompt. Lettering is a separate layer.
- Filename prefix: `<project>/<episode>/<panel>` e.g. `pilot/ep01/p012`.
- Write a sidecar `<file>.json` with workflow name, seed, models, ControlNet strength, source sketch, character ids. This is the provenance record the app shows the creator.
- Webtoon export spec: 800 px wide, long vertical strip, sliced at ≤ 1280 px high per image for upload.

## Verify
After any generation, fetch the image and look at it (Read the PNG) before reporting success. Check: matches the sketch composition, character on-model vs refs, no text artifacts.
