# Mara Venn: character bible

> *Dungeon Delivery Service* · in progress (step 2b done) · style: Manhwa Style Illustrious

## Who she is
- **Role:** dungeon courier, protagonist
- **Age:** 24
- **Personality:** brisk, observant, funny when cornered; counts her change twice
- **Want:** a delivery route steady enough to live on without taking jobs from adventuring crews
- **Fear:** promising she'll come back and leaving someone waiting
- **Power:** a single cobalt-blue J-shaped hook that appears in her hand and catches ledges, handles, anything a real hook could grab

## Approved design (step 2b, 2026-12-02)
- **Turnaround:** `refs/turnaround.png` (rendered by the user in Comfy Desktop)
- **Workflow:** `Panel Studio - character_turnaround_manhwa` (`comfy/workflows/character_turnaround_manhwa_api.json`)
- **Model:** `ManhwaStyleSDXLillusrious_NSFW+_v2`, no LoRA · **seed 5101**

### Locked visual prompt
```
solo, 1girl, petite, slim, black hair, short hair, bob cut, blunt bangs, dark brown eyes, pointed chin, mustard yellow rain cape, hood down, dark shirt, narrow dark brown trousers, brown ankle boots, canvas messenger bag, crossbody strap
```
Prefix for this model: `masterpiece, best quality, webtoon,`

### Negative prompt
```
worst quality, low quality, 3d, realistic, lowres, bad anatomy, bad hands, extra fingers, blurry, jpeg artifacts, text, speech bubble, watermark, signature, logo, long hair, amber eyes, yellow eyes, nsfw, nude
```

### Design notes from the sheet
- Hip-length mustard rain cape (poncho cut) with a wooden toggle at the collar; hood hangs behind.
- Black long-sleeve shirt, taupe-brown narrow trousers, laced brown ankle boots.
- Brown canvas satchel on a strap from her right shoulder to her left hip.
- **Watch:** the side view shows a small line by her eye that could read as glasses; she doesn't wear glasses (add `glasses` to negatives if it shows up).
- The chipped front tooth doesn't show at this scale; handle it in face close-ups or drop it.

## Face reference (step 2c, 2026-12-02)
- `refs/ref_face.png`: the automatic 1024 px headshot from `character_turnaround_manhwa` (front-view head cut from the sheet, enlarged, re-rendered at denoise 0.45). Also at `T:\ComfyUI_Storage\input\mara_face.png`.
- Colors are slightly softer than the sheet; the face shape, bangs, bob and eyes are what matter for the reference.

## Saved character files (step 2e, 2026-12-02)
- `refs/mara_pos.ipadpt`, `refs/mara_neg.ipadpt` (1.3 MB each), made by the user with `character_embed` from `mara_face.png`. Live copies in `T:\ComfyUI_Storage\input\` (where `IPAdapterLoadEmbeds` reads them). In panel workflows, pick these in the two "Character embed" nodes.

## Expressions (step 2d, 2026-12-02)
- `refs/expressions_sheet.png`: one strip of five headshots, left to right **neutral · happy · sad · angry · surprised**, from `Panel Studio - character_expression_sheet` (seed 6201). **Redone 2026-12-02 with the tuned settings** (eye-specific wording, repaint 0.72): the eyes now carry each emotion.
- In expression/panel prompts call the cape a **"hooded poncho"**: at higher repaint, "rain cape" painted yellow rain streaks into the background (also keep `rain, raindrops, dripping` in negatives).
- How it's made: starts from the approved headshot (so every emotion keeps the same framing and identity), colours matched to the turnaround, face files at strength 0.4, each emotion repainted at denoise 0.6.
- Story-specific looks (practiced smile, deadpan, holding breath…) can be added by changing the emotion boxes.
- Note: hair reads very dark brown-black; the sheet's hair has brown highlights too.

## Status
Mara's bible is complete for prototyping (design, turnaround, face reference, character files, expressions).
