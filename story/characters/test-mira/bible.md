# Mira

> Started as the pipeline test character; now the protagonist of the *Margin Notes* pilot (`story/pilot/`).

- **Role:** protagonist of *Margin Notes*
- **Personality:** quiet, observant, a bit guarded; eats lunch alone on the same bench and reads; never reads the last page first ("that's cheating")
- **Handwriting:** small, neat, careful

## Locked visual prompt (Pony; prefix with `score_9, score_8_up, score_7_up, source_anime,`)
```
1girl, solo, black hair, short hair, bob cut, blunt bangs, amber eyes, fair skin, oversized dark green hoodie, black pants, brown shoes
```
Pony negatives for this character: `blue hair, purple hair, brown hair, blush stickers`.
Lessons: name colors precisely ("dark green", not "green") and weight the trait that drifts (hair went brown without `:1.3`). Spell out every garment ("black blazer", not "school uniform").

## Negative prompt
```
worst quality, low quality, lowres, bad anatomy, bad hands, extra fingers, blurry, jpeg artifacts, text, speech bubble, watermark, signature, logo, brown hair, grey skin
```

## Palette
- Hair `#141414` · Eyes `#F28C28` · Hoodie `#3E6B3A` · Pants `#1A1A1A` · Shoes `#7A4A2A`

## References (all regenerated on Prefect Pony, 2026-11-30)
- `refs/turnaround.png`: approved 3-view sheet (front / side / back), seed 3101, `character_turnaround` workflow
- `refs/expressions/*.png`: 8 expressions (neutral, happy, laughing, sad, angry, surprised, embarrassed, determined), seed 4001, `character_expression` workflow; overview in `refs/expressions_sheet.png`
- `refs/ref_face.png`: IPAdapter reference, cropped from the turnaround's front view
- `refs/test-mira_pos.ipadpt`, `refs/test-mira_neg.ipadpt`: saved IPAdapter embeds from `character_embed` (also in `T:\ComfyUI_Storage\input\`), used by `panel_draft`
- `refs/ref_portrait.png`, `refs/approved_bench_panel.png`: old Illustrious-era images, superseded

## Approved seeds
- 1001 portrait · 3101 turnaround · 4001 expressions

## Known drift
- On Pony the expression set is consistent (hair, eyes, hoodie color). Remaining: garments the sketch doesn't show clearly (pants) can drop out in panels.

## Margin Notes refresh (approved 2026-12-07)
- `refs/turnaround_v2.png`: soft slice-of-life manhwa style, GPT Image redraw of the Pony turnaround (also `T:\ComfyUI_Storage\input\mira_turnaround_v2.png`). **Current reference for panels.** Slim black trousers replace the leggings.
