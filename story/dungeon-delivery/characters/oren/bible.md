# Oren Vale: character bible

> *Dungeon Delivery Service* · in progress (step 2b done) · style: Manhwa Style Illustrious

## Who he is
- **Role:** dungeon locksmith on the sixth landing
- **Age:** 48
- **Personality:** soft-spoken, stubborn, particular about hospitality; will finish pouring the tea during an argument
- **Want:** to keep his neighbors in the homes they've spent years making
- **Fear:** having to ask the town's permission to stay in his own home
- **Power:** sets one straight **amber bar** between two solid surfaces; it holds them apart until released or broken

## Approved design (step 2b, 2026-12-02)
- **Turnaround:** `refs/turnaround.png` (rendered by the user in Comfy Desktop, with the face fix)
- **Workflow:** `Panel Studio - character_turnaround_manhwa`
- **Model:** `ManhwaStyleSDXLillusrious_NSFW+_v2`, no LoRA · **seed 5101**

### Locked visual prompt
```
solo, 1boy, old man, mature male, tall, broad shoulders, burly, bald, shaved head, full beard, white beard, pale grey eyes, wide nose, long dark purple work apron, cream shirt, sleeves rolled up, brown trousers, house slippers
```
Prefix for this model: `masterpiece, best quality, webtoon,`. "Plum" rendered as green; "dark purple" works.

### Negative prompt
```
worst quality, low quality, 3d, realistic, lowres, bad anatomy, bad hands, extra fingers, blurry, jpeg artifacts, text, speech bubble, watermark, signature, logo, female, young, long hair, short hair, black hair, glasses, green apron, nsfw, nude
```

### Design notes from the sheet
- Long dark purple bib apron, straps crossed at the back; cream button shirt with sleeves rolled to the elbow; tan-brown trousers; pale grey-blue house slippers.
- Bald, full white beard and white brows, pale grey eyes, broad nose, heavy build.
- **Watch:** his neutral face reads stern (a frown). He's warm and soft-spoken, so soften it in panels ("gentle expression", "slight smile") unless the beat calls for stubborn.
- The sheet draws every character at the same height; his size next to Mara comes from the panel sketches.

## Face reference (step 2c, 2026-12-02)
- `refs/ref_face.png`: the automatic headshot from his seed-5101 run (sharp, colour-matched). Also at `T:\ComfyUI_Storage\input\oren_face.png`.
- Neutral face reads stern; kept as is (soften per panel when needed).
- **Retouched 2026-12-02:** a small white shine on his scalp was painted out (original kept as `refs/ref_face_before_retouch.png`). In the expression sheet that spot grew into a dent/hole, because each emotion repaints the headshot and reinterprets the spot, and the character files had learned it too. **Rule: face references must be clean; small flaws get copied and exaggerated.**
- Description for expressions/panels: add `smooth bald head`. Negatives: add `scar, wound, mole, blemish, dent, head injury`.
- Character files must be remade from the retouched face (step 2e again).

## Saved character files (step 2e, 2026-12-02)
- `refs/oren_pos.ipadpt`, `refs/oren_neg.ipadpt` (1.3 MB each), made by the user with `character_embed` from his headshot (`oren_headshot_00005_`, identical to `oren_face.png`). Live copies in `T:\ComfyUI_Storage\input\`.

## Expressions (step 2d, 2026-12-02)
- `refs/expressions_sheet.png`: **neutral · happy · sad · angry · surprised**, from `Panel Studio - character_expression_sheet` (tuned version: eye-specific emotion wording, repaint 0.72, face strength 0.3 easing off at 70%).
- Happy reads warm (smiling, crinkled eyes); use it as the reference for the tea scene. Neutral still reads a little stern.

## Status
Oren's bible is complete for prototyping (design, turnaround, clean face reference, character files, expressions).
