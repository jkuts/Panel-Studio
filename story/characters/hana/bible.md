# Hana

- **Role:** the note writer in *Margin Notes* (revealed at the end of episode 1)
- **Personality:** warm, playful, impatient; reads the last page first; writes in the margins of every book she loves
- **Voice / handwriting:** loose pencil scrawl, doodles, double question marks

## Design: built as Mira's visual opposite
| | Mira | Hana |
|---|---|---|
| Hair | black bob, blunt bangs | dark brown, long and wavy, swept bangs, forehead showing |
| Eyes | amber, sharp | brown, soft/droopy (`tareme`) |
| Face | narrow, cool | round, soft, **mole under the eye** (instant identifier) |
| Clothes | dark green hoodie, black pants | cream ribbed turtleneck, long beige skirt, brown boots, gold hoops |

## Locked visual prompt (Pony; prefix with `score_9, score_8_up, score_7_up, source_anime,`)
```
1girl, solo, long hair, wavy hair, dark brown hair, swept bangs, forehead, brown eyes, tareme, mole under eye, round face, soft features, gold hoop earrings, cream ribbed turtleneck sweater, long beige skirt, brown boots
```
"Turtleneck" must stay in: without it, the expressions drifted to an off-shoulder sweater.

## Negative additions (keep her from drifting toward Mira)
```
black hair, short hair, bob cut, blunt bangs, amber eyes, yellow eyes, hoodie, green clothes, blush stickers
```

## Palette
- Hair `#7A4A2E` · Eyes `#5A3A2A` · Sweater `#EFE6D2` · Skirt `#E3D3B5` · Boots `#6A4528` · Hoops gold `#C9A247`

## References (approved 2026-12-01)
- `refs/turnaround.png`: 3-view sheet, seed 3302, `character_turnaround`
- `refs/ref_face.png`: front-view face crop (also `T:\ComfyUI_Storage\input\hana_face.png`)
- `refs/hana_pos.ipadpt`, `refs/hana_neg.ipadpt`: saved embeds (also in `T:\ComfyUI_Storage\input\`)
- `refs/expressions/neutral.png`, `happy.png`: seed 4101 (`happy` is needed for ep 1, panel 24)
- First panel: `T:\ComfyUI_Storage\output\panelstudio\finals\hana_thoughtful_00001_.png`, from the user's pencil drawing (draft seed 8001, pencil mode 0.65)

## Notes
- Her look comes from the user's pencil drawing ("Thoughtful Girl in the Park"); that drawing renders well as Hana because its drawn long hair matches her design.
- For other panels, use **mannequin sketches** so hair, face and outfit come from this bible.
- The earlier `hana_*_00001.ipadpt` files on the T7 were Mira's face under Hana's name; they're set aside as `*_WRONG-was-mira.ipadpt.bak`.

## Margin Notes refresh (approved 2026-12-07)
- `refs/turnaround_v2.png`: soft slice-of-life manhwa style, GPT Image redraw of the Pony turnaround (also `T:\ComfyUI_Storage\input\hana_turnaround_v2.png`). **Current reference for panels.**
- The mole under her left eye is missing from this sheet: name it in every panel brief.
